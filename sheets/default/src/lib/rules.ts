// The Vaesen rules the sheet applies: dice pools, Conditions, what modifies a test. Game rules
// belong to the system, never to the SDK; rules text stays in the library (the module's entries).
import type { Attribute, CharacterData, Skill, Test, Weapon } from './character'

export const attributes: Attribute[] = ['physique', 'precision', 'logic', 'empathy']

/** The skills of each attribute, in the character sheet's order (types.json `SkillAttribute`). */
export const skillsOf: Record<Attribute, Skill[]> = {
  physique: ['agility', 'closeCombat', 'force'],
  precision: ['medicine', 'rangedCombat', 'stealth'],
  logic: ['investigation', 'learning', 'vigilance'],
  empathy: ['inspiration', 'manipulation', 'observation']
}

export function attributeOf(skill: Skill): Attribute {
  return attributes.find((attribute) => skillsOf[attribute].includes(skill)) ?? 'physique'
}

/** Physical Conditions go with Physique and Precision, mental ones with Logic and Empathy. */
export type ConditionKind = 'physical' | 'mental'

export function kindOf(attribute: Attribute): ConditionKind {
  return attribute === 'physique' || attribute === 'precision' ? 'physical' : 'mental'
}

type ConditionKey = keyof NonNullable<CharacterData['conditions']>

/** Three Conditions of each kind, then Broken: the character sheet's boxes. */
export const conditions: Record<ConditionKind, { key: ConditionKey, label: string }[]> = {
  physical: [
    { key: 'exhausted', label: 'Condition.Exhausted' },
    { key: 'battered', label: 'Condition.Battered' },
    { key: 'wounded', label: 'Condition.Wounded' },
    { key: 'physicalBroken', label: 'Condition.Broken' }
  ],
  mental: [
    { key: 'angry', label: 'Condition.Angry' },
    { key: 'frightened', label: 'Condition.Frightened' },
    { key: 'hopeless', label: 'Condition.Hopeless' },
    { key: 'mentalBroken', label: 'Condition.Broken' }
  ]
}

/** The three Conditions of a kind, Broken left out. */
export function lesser(kind: ConditionKind) {
  return conditions[kind].slice(0, 3)
}

export function brokenKey(kind: ConditionKind): ConditionKey {
  return kind === 'physical' ? 'physicalBroken' : 'mentalBroken'
}

/** One die fewer for each Condition of the kind (Broken aside). */
export function penalty(data: CharacterData, kind: ConditionKind) {
  return lesser(kind).filter(({ key }) => data.conditions?.[key]).length
}

export function isBroken(data: CharacterData, kind: ConditionKind) {
  return !!data.conditions?.[brokenKey(kind)]
}

/** The skill a weapon attacks with: its own, else Close or Ranged Combat by its category. */
export function weaponSkills(weapon: Weapon): Skill[] {
  const own = (weapon.skills ?? []).filter((skill): skill is Skill => typeof skill === 'string' && attributes.some((a) => skillsOf[a].includes(skill as Skill)))
  if (own.length) return own
  return [weapon.category === 'ranged' ? 'rangedCombat' : 'closeCombat']
}

/** Zones as the book prints a range: `0`, `0-1`, `1-3`. */
export function rangeText(range: { min?: number, max?: number } | undefined) {
  if (!range || (range.min === undefined && range.max === undefined)) return ''
  const min = range.min ?? 0
  const max = range.max ?? min
  return min === max ? String(min) : `${min}–${max}`
}

/** Experience boxes on the character sheet, and what an Advance costs. */
export const experienceBoxes = 15
export const advanceCost = 5

/** What a roll is: a skill or attribute test, an attack, a Fear test, or a roll of a plain value. */
export type TestKind = 'skill' | 'attribute' | 'attack' | 'fear' | 'magic' | 'resources' | 'protection'

export interface TestSpec {
  kind: TestKind
  skill?: Skill
  attribute?: Attribute
  /** The weapon an attack is made with, by its id. */
  weaponId?: string
}

/**
 * One line of a dice pool. Fixed lines always count (the attribute, Conditions, armor); the others
 * are offered, on when `on`. `group` places it in the roll dialog.
 */
export interface Modifier {
  id: string
  label: string
  value: number
  fixed: boolean
  on: boolean
  group: 'base' | 'penalty' | 'bonus' | 'advantage'
  /** When it applies: a talent's "when looking for clues in books". */
  note?: string
}

/** The test a spec rolls for bonuses (`Test`): the skill, `fear`, `magic`, or none. */
export function testOf(spec: TestSpec, data: CharacterData): Test | undefined {
  if (spec.kind === 'fear') return 'fear'
  if (spec.kind === 'magic') return 'magic'
  if (spec.kind === 'attack') return attackSkill(spec, data)
  return spec.skill
}

export function weaponOf(data: CharacterData, id?: string) {
  return id ? data.weapons?.find((weapon) => weapon.id === id) : undefined
}

function attackSkill(spec: TestSpec, data: CharacterData): Skill {
  const weapon = weaponOf(data, spec.weaponId)
  return spec.skill ?? (weapon ? weaponSkills(weapon)[0] : 'closeCombat')
}

/** The attribute a test adds: the skill's, the chosen one (Fear: Logic or Empathy), none for a plain value. */
export function attributeFor(spec: TestSpec, data: CharacterData): Attribute | undefined {
  if (spec.kind === 'skill') return spec.skill && attributeOf(spec.skill)
  if (spec.kind === 'attack') return attributeOf(attackSkill(spec, data))
  if (spec.kind === 'attribute' || spec.kind === 'fear') return spec.attribute
  return undefined
}

/** Whether Conditions take dice from the test, and pushing it costs one. */
export function conditionKind(spec: TestSpec, data: CharacterData): ConditionKind | undefined {
  if (spec.kind === 'magic') return 'mental'
  const attribute = attributeFor(spec, data)
  return attribute && kindOf(attribute)
}

/** Whether a failed roll of this kind may be pushed: not armor, Resources or a passive roll. */
export function pushable(spec: TestSpec) {
  return spec.kind !== 'protection' && spec.kind !== 'resources'
}

/**
 * The lines of a test's dice pool, for the roll dialog: the base (attribute and skill, or the
 * value rolled), the penalties that always count (Conditions, armor on AGILITY), then what may be
 * added: a weapon's bonus, talents, Insights and Afflictions, gear for the skill, the Advantage.
 */
export function modifiers(spec: TestSpec, data: CharacterData, t: (key: string) => string, label: (name: string, value: unknown) => string): Modifier[] {
  const lines: Modifier[] = []
  const attribute = attributeFor(spec, data)
  const test = testOf(spec, data)
  const skill = spec.kind === 'skill' || spec.kind === 'attack' ? (test as Skill) : undefined

  // the base
  if (spec.kind === 'resources') {
    lines.push({ id: 'base', label: t('Common.Resources'), value: data.resources ?? 0, fixed: true, on: true, group: 'base' })
  } else if (spec.kind === 'protection') {
    lines.push({ id: 'base', label: t('Common.Protection'), value: data.armor?.protection ?? 0, fixed: true, on: true, group: 'base' })
  } else if (spec.kind === 'magic') {
    lines.push({ id: 'base', label: t('Test.Magic'), value: data.magic?.value ?? 0, fixed: true, on: true, group: 'base' })
  } else {
    if (attribute) {
      lines.push({ id: 'attribute', label: label('Attribute', attribute), value: data.attributes?.[attribute] ?? 0, fixed: true, on: true, group: 'base' })
    }
    if (skill) {
      lines.push({ id: 'skill', label: label('Skill', skill), value: data.skills?.[skill] ?? 0, fixed: true, on: true, group: 'base' })
    }
  }

  // Conditions of the test's kind, one die each
  const kind = conditionKind(spec, data)
  if (kind && spec.kind !== 'resources' && spec.kind !== 'protection') {
    const count = penalty(data, kind)
    if (count) {
      lines.push({ id: 'conditions', label: t(kind === 'physical' ? 'Sheet.PhysicalConditions' : 'Sheet.MentalConditions'), value: -count, fixed: true, on: true, group: 'penalty' })
    }
  }

  // armor makes AGILITY harder
  if (skill === 'agility' && data.armor?.agilityPenalty) {
    lines.push({ id: 'armor', label: data.armor.name || t('Entity.Armor'), value: -data.armor.agilityPenalty, fixed: true, on: true, group: 'penalty' })
  }

  // the weapon's bonus, and a ranged weapon fired below its minimum range
  if (spec.kind === 'attack') {
    const weapon = weaponOf(data, spec.weaponId)
    if (weapon?.bonus) {
      lines.push({ id: 'weapon', label: weapon.name || t('Entity.Weapon'), value: weapon.bonus, fixed: true, on: true, group: 'bonus' })
    }
    if (weapon && (weapon.range?.min ?? 0) > 0) {
      lines.push({ id: 'close', label: t('Sheet.BelowMinimumRange'), value: -2, fixed: false, on: false, group: 'penalty' })
    }
  }

  if (test) {
    // Insights and Afflictions: an Affliction always counts while it lasts, an Insight when it applies
    for (const injury of data.criticalInjuries ?? []) {
      const bonus = injury.effect?.bonus
      if (bonus?.test === test && bonus.value) {
        const situational = !!bonus.note
        lines.push({
          id: `injury-${injury.id}`,
          label: injury.effect?.name || injury.name || t('Entity.CriticalInjury'),
          value: bonus.value,
          fixed: bonus.value < 0 && !situational,
          on: !situational,
          group: bonus.value < 0 ? 'penalty' : 'bonus',
          note: bonus.note
        })
      }
    }
    // talents: on unless they name a situation
    for (const talent of data.talents ?? []) {
      for (const [index, bonus] of (talent.bonuses ?? []).entries()) {
        if (bonus.test === test && bonus.value) {
          lines.push({ id: `talent-${talent.id}-${index}`, label: talent.name || t('Entity.Talent'), value: bonus.value, fixed: false, on: !bonus.note, group: 'bonus', note: bonus.note })
        }
      }
    }
    // gear for the skill, offered (the Game Master decides whether it helps)
    if (skill) {
      for (const item of [...(data.personalGear ?? []), ...(data.temporaryGear ?? [])]) {
        if (item.bonus && (item.skills ?? []).includes(skill)) {
          lines.push({ id: `gear-${item.id}`, label: item.name || t('Entity.Item'), value: item.bonus, fixed: false, on: false, group: 'bonus', note: item.effect })
        }
      }
    }
  }

  // the Advantage: +2 to a test of its skill, once per session, declared before rolling
  if (advantageFor(spec, data)) {
    lines.push({ id: 'advantage', label: t('Character.Advantage'), value: 2, fixed: false, on: false, group: 'advantage', note: data.advantage })
  }

  return lines
}

/** Whether the Advantage may be added: unused, and the test is of its skill (any skill when it names none). */
export function advantageFor(spec: TestSpec, data: CharacterData) {
  if ((spec.kind !== 'skill' && spec.kind !== 'attack') || !data.advantage || data.advantageUsed) return false
  return !data.advantageSkill || data.advantageSkill === testOf(spec, data)
}

/** The dice a pool rolls: at least one while there is anything to roll with. */
export function dice(lines: Modifier[], extra = 0) {
  const total = lines.filter((line) => line.on).reduce((sum, line) => sum + line.value, 0) + extra
  const base = lines.filter((line) => line.group === 'base').reduce((sum, line) => sum + line.value, 0)
  return base > 0 || extra > 0 ? Math.max(1, total) : Math.max(0, total)
}

/**
 * The dice a test rolls without the dialog: what always counts and the bonuses that are on unless
 * they name a situation, the Advantage left out. The dice beside a skill, and its quick roll.
 */
export function quickDice(spec: TestSpec, data: CharacterData, t: (key: string) => string, label: (name: string, value: unknown) => string) {
  return dice(modifiers(spec, data, t, label).filter((line) => line.group !== 'advantage'))
}
