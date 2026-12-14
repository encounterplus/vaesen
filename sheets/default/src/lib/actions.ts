// What the sheet's rolls do: roll a pool of d6 through the app (EP.roll, in the shared log; every
// six is a success, config.json's dice outcomes label the count), then show the outcome with what
// may follow (lib/outcome): pushing the roll for a Condition, the damage after a hit, a critical
// injury once Broken.
import type { Character, CharacterData } from './character'
import { set } from './change'
import { injuryFor, copyKeys } from './library'
import { label, t, tf, testName } from './labels'
import { during, report } from './notice.svelte'
import { show, outcome, type OutcomeAction } from './outcome.svelte'
import { advantageFor, brokenKey, conditionKind, conditions, isBroken, lesser, pushable, weaponOf, type ConditionKind, type TestSpec } from './rules'

/** A test as the roll dialog sends it. */
export interface TestRoll {
  spec: TestSpec
  label: string
  dice: number
  /** Successes needed: 1, 2 for a challenging action, 3 for a difficult one; a Fear test's Fear value. */
  needed: number
  /** The Advantage was added: it is spent. */
  advantage: boolean
}

/** A rolled test, as the outcome card shows it and a push changes it. */
interface Rolled extends TestRoll {
  faces: number[]
  successes: number
  pushed: boolean
  kept: number
  /** Broken by the push's Condition. */
  brokenBy?: ConditionKind
}

const now = (character: Character): CharacterData => character.model.data ?? {}

/**
 * A pool of d6 counting sixes: `5d6cs>=6`. Sixes kept from before a push are added (`3d6cs>=6+2`),
 * and a test needing more than one success, or a Fear test, has the count as its target
 * (`5d6cs>=6 >= 2`), so the log says whether it was made.
 */
export function poolFormula(dice: number, needed: number, kept = 0, target = false) {
  return `${dice}d6cs>=6${kept ? `+${kept}` : ''}${target || needed > 1 ? ` >= ${needed}` : ''}`
}

async function roll(formula: string, name: string, type?: EPRollType) {
  return during(tf('Sheet.RollingName', { name }), () => EP.roll(formula, { label: name, type }).catch((error) => {
    report(tf('Sheet.RollFailed', { reason: error.message }))
    return null
  }))
}

/** The faces of a pool roll's dice, in throw order. */
function facesOf(rolled: EPRoll) {
  return (rolled.dice[0]?.rolls ?? []).map((die) => die.value)
}

/** Rolls a test from the roll dialog and shows what it came to. */
export async function rollTest(character: Character, test: TestRoll) {
  if (test.dice < 1) {
    report(t('Sheet.NoDice'))
    return
  }
  if (test.advantage) {
    set(character, 'data.advantageUsed', true)
  }
  const rolled = await roll(poolFormula(test.dice, test.needed, 0, test.spec.kind === 'fear'), test.label, 'check')
  if (!rolled) return
  const faces = facesOf(rolled)
  showTest(character, { ...test, faces, successes: rolled.result ?? faces.filter((face) => face === 6).length, pushed: false, kept: 0 })
}

/** Pushes a test: the Condition is marked, then every die but the sixes is rolled again. */
async function push(character: Character, test: Rolled, kind: ConditionKind, key: string) {
  const data = now(character)
  const advantage = outcome.advantage && !test.advantage && advantageFor(test.spec, data)
  set(character, `data.conditions.${key}`, true)
  if (advantage) {
    set(character, 'data.advantageUsed', true)
  }
  const kept = test.faces.filter((face) => face === 6).length
  const dice = test.faces.length - kept + (advantage ? 2 : 0)
  const name = `${test.label} (${t('Sheet.Pushed')})`
  const rolled = await roll(poolFormula(dice, test.needed, kept, test.spec.kind === 'fear'), name, 'check')
  if (!rolled) return
  const faces = [...Array(kept).fill(6), ...facesOf(rolled)]
  showTest(character, {
    ...test,
    advantage: test.advantage || advantage,
    faces,
    successes: rolled.result ?? faces.filter((face) => face === 6).length,
    pushed: true,
    kept,
    brokenBy: key === brokenKey(kind) ? kind : undefined
  })
}

function showTest(character: Character, test: Rolled) {
  const data = now(character)
  const { spec, successes, needed } = test
  const made = successes >= needed
  const lines: string[] = []
  const actions: OutcomeAction[] = []
  const kind = conditionKind(spec, data)

  if (kind && isBroken(data, kind) && !test.brokenBy) {
    lines.push(t(kind === 'physical' ? 'Sheet.BrokenPhysicalFails' : 'Sheet.BrokenMentalFails'))
  }
  if (needed > 1 && spec.kind !== 'fear') {
    lines.push(tf('Sheet.SuccessesNeeded', { count: needed }))
  }

  switch (spec.kind) {
    case 'attack': {
      const weapon = weaponOf(data, spec.weaponId)
      if (made && weapon) {
        const damage = weapon.damage ?? 0
        const extra = successes - needed
        lines.push(extra > 0
          ? tf('Sheet.HitDamageExtra', { damage, extra, most: damage + extra })
          : tf('Sheet.HitDamage', { damage }))
      }
      break
    }
    case 'fear':
      lines.push(t(made ? 'Sheet.FearHeld' : 'Sheet.Terrified'))
      break
    case 'resources':
      lines.push(tf('Sheet.ResourcesSuccesses', { count: successes }))
      break
    case 'protection':
      lines.push(tf('Sheet.DamageReduced', { count: successes }))
      break
    default:
      if (made && successes > needed) {
        lines.push(tf('Sheet.ExtraSuccesses', { count: successes - needed }))
      }
  }

  if (test.pushed) {
    lines.push(t('Sheet.PushedOnce'))
  }
  if (test.brokenBy) {
    lines.push(t('Sheet.BrokenByPush'))
    actions.push({ label: tf('Sheet.RollCriticalInjury', { kind: label('InjuryKind', test.brokenBy) }), run: () => rollInjury(character, test.brokenBy!) })
  }

  // a push costs a Condition of the test's kind: one not yet marked, or Broken once all three are
  const rerolled = test.faces.filter((face) => face !== 6).length
  if (kind && pushable(spec) && !test.pushed && rerolled > 0 && !isBroken(data, kind)) {
    const open = lesser(kind).filter(({ key }) => !data.conditions?.[key])
    const choices = open.length ? open : conditions[kind].slice(3)
    for (const { key, label: name } of choices) {
      actions.push({ label: tf('Sheet.PushWith', { condition: t(name) }), push: true, run: () => push(character, test, kind, key) })
    }
  }

  const title = spec.kind === 'fear'
    ? `${test.label}: ${t(made ? 'Roll.Success' : 'Roll.Failure')}`
    : `${test.label}: ${successes === 1 ? t('Sheet.OneSuccess') : tf('Sheet.Successes', { count: successes })}`

  show({
    title,
    tone: spec.kind === 'resources' || spec.kind === 'protection' ? 'neutral' : made ? 'success' : 'failure',
    faces: test.faces,
    kept: test.kept,
    lines,
    actions,
    advantage: !test.pushed && !test.advantage && advantageFor(spec, data) && actions.some((action) => action.push)
  })
}

/**
 * Rolls D66 on the critical injuries of a kind and adds the library's injury for the result to the
 * character; without one in the library, says so.
 */
export async function rollInjury(character: Character, kind: ConditionKind) {
  const name = tf('Sheet.CriticalInjuryOf', { kind: label('InjuryKind', kind) })
  const rolled = await roll('1d6[Tens]*10+1d6[Ones]', name)
  if (!rolled?.result) return
  const entry = await injuryFor(kind, rolled.result)
  if (!entry) {
    show({ title: `${name}: ${rolled.result}`, tone: 'neutral', lines: [t('Sheet.InjuryNotInLibrary')] })
    return
  }
  await character.embed('data.criticalInjuries', entry, copyKeys.injury).catch(() => {})
  const injury = (now(character).criticalInjuries ?? []).filter((item) => item.reference === entry.reference).pop()
  const lines: string[] = []
  if (injury?.effect?.name) {
    const bonus = injury.effect.bonus
    lines.push(`${label('InjuryEffect', injury.effect.type)}: ${injury.effect.name}${bonus?.test ? ` (${testName(bonus.test)} ${bonus.value && bonus.value > 0 ? '+' : ''}${bonus.value ?? 0})` : ''}`)
  }
  if (injury?.deadly) {
    lines.push(tf(kind === 'physical' ? 'Sheet.FatalWithin' : 'Sheet.ChronicWithin', { time: injury.timeLimit || '?' }))
  }
  show({
    title: `${rolled.result}: ${entry.name}`,
    tone: injury?.deadly ? 'failure' : 'neutral',
    lines,
    actions: [{ label: t('Sheet.OpenEntry'), run: () => EP.open(entry.reference) }]
  })
}
