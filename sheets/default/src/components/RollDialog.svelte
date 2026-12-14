<script lang="ts">
  import type { Character, CharacterSnapshot, Skill } from '../lib/character'
  import Icon from '../lib/Icon.svelte'
  import { rollTest } from '../lib/actions'
  import { closeRoll, rollDialog, testLabel } from '../lib/roll.svelte'
  import { label, signed, t, tf } from '../lib/labels'
  import { attributeFor, conditionKind, dice, isBroken, modifiers, weaponOf, weaponSkills, type Modifier, type TestSpec } from '../lib/rules'

  // The roll dialog: the dice a test rolls, line by line. What always counts is listed (attribute,
  // skill, Conditions, armor on AGILITY, a weapon's bonus, Afflictions); what may be added is
  // ticked (talents, Insights, gear for the skill, the Advantage). Then a modifier of the Game
  // Master's, and the successes needed. A Fear test picks Logic or Empathy, counts the player
  // characters present (at most +3) and needs the Fear value.
  let { character, snapshot }: { character: Character, snapshot: CharacterSnapshot } = $props()

  let dialog: HTMLDialogElement
  const data = $derived(snapshot.model.data)

  /** The test as the dialog has it now: a Fear test's attribute, an attack's skill. */
  let spec = $state<TestSpec | null>(null)
  let chosen = $state<Record<string, boolean>>({})
  let modifier = $state(0)
  let needed = $state(1)
  let present = $state(0)

  $effect(() => {
    const next = rollDialog.spec
    if (next && !dialog.open) {
      spec = { ...next }
      chosen = {}
      modifier = 0
      needed = 1
      present = 0
      dialog.showModal()
    } else if (!next && dialog.open) {
      dialog.close()
    }
  })

  const lines = $derived<Modifier[]>(spec ? modifiers(spec, data, t, label).map((line) => ({ ...line, on: line.fixed || (chosen[line.id] ?? line.on) })) : [])
  const extra = $derived(modifier + (spec?.kind === 'fear' ? present : 0))
  const total = $derived(dice(lines, extra))
  const title = $derived(spec ? testLabel(spec, data) : '')
  const weapon = $derived(spec?.kind === 'attack' ? weaponOf(data, spec.weaponId) : undefined)
  const attackSkills = $derived(weapon ? weaponSkills(weapon) : [])
  const kind = $derived(spec ? conditionKind(spec, data) : undefined)
  const broken = $derived(!!kind && isBroken(data, kind))
  const counts = $derived(spec?.kind !== 'resources' && spec?.kind !== 'protection')

  function roll() {
    if (!spec) return
    const test = { spec, label: title, dice: total, needed, advantage: lines.some((line) => line.group === 'advantage' && line.on) }
    closeRoll()
    rollTest(character, test)
  }

  function onclick(event: MouseEvent) {
    if (event.target === dialog) closeRoll()
  }
</script>

{#snippet stepper(value: number, set: (value: number) => void, min: number, max: number, name: string)}
  <div class="stepper" role="group" aria-label={name}>
    <button class="icon-button" aria-label="−1" disabled={value <= min} onclick={() => set(value - 1)}><Icon name="minus" /></button>
    <output>{signed(value)}</output>
    <button class="icon-button" aria-label="+1" disabled={value >= max} onclick={() => set(value + 1)}><Icon name="plus" /></button>
  </div>
{/snippet}

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog class="roll-dialog" bind:this={dialog} oncancel={(event) => { event.preventDefault(); closeRoll() }} {onclick}>
  {#if spec}
    <article>
      <header>
        <h2>{title}</h2>
        <button class="icon-button" aria-label={t('Common.Cancel')} title={t('Common.Cancel')} onclick={closeRoll}><Icon name="x" /></button>
      </header>

      {#if spec.kind === 'fear'}
        <div class="choice" role="radiogroup" aria-label={t('Sheet.FearWith')}>
          <span class="choice-label">{t('Sheet.FearWith')}</span>
          {#each ['logic', 'empathy'] as const as attribute}
            <button class="segment" role="radio" aria-checked={spec.attribute === attribute} onclick={() => (spec = { ...spec!, attribute })}>{label('Attribute', attribute)} {data.attributes?.[attribute] ?? 0}</button>
          {/each}
        </div>
      {:else if attackSkills.length > 1}
        <div class="choice" role="radiogroup" aria-label={t('Common.Skill')}>
          <span class="choice-label">{t('Common.Skill')}</span>
          {#each attackSkills as skill}
            <button class="segment" role="radio" aria-checked={(spec.skill ?? attackSkills[0]) === skill} onclick={() => (spec = { ...spec!, skill: skill as Skill })}>{label('Skill', skill)}</button>
          {/each}
        </div>
      {/if}

      <ul class="pool-lines">
        {#each lines as line (line.id)}
          <li class={line.group} class:off={!line.on}>
            {#if line.fixed}
              <span class="mark" aria-hidden="true"></span>
            {:else}
              <input type="checkbox" id="line-{line.id}" checked={line.on} onchange={(event) => (chosen = { ...chosen, [line.id]: event.currentTarget.checked })}>
            {/if}
            <label for={line.fixed ? undefined : `line-${line.id}`}>
              {line.label}
              {#if line.note}<small>{line.note}</small>{/if}
            </label>
            <span class="value">{line.group === 'base' ? line.value : signed(line.value)}</span>
          </li>
        {/each}
        {#if spec.kind === 'fear'}
          <li class="bonus">
            <span class="mark" aria-hidden="true"></span>
            <span class="line-label">{t('Sheet.CharactersPresent')}<small>{t('Sheet.CharactersPresentNote')}</small></span>
            {@render stepper(present, (value) => (present = value), 0, 3, t('Sheet.CharactersPresent'))}
          </li>
        {/if}
        <li class="bonus">
          <span class="mark" aria-hidden="true"></span>
          <span class="line-label">{t('Common.Modifier')}</span>
          {@render stepper(modifier, (value) => (modifier = value), -10, 10, t('Common.Modifier'))}
        </li>
      </ul>

      {#if counts}
        <div class="choice" role="radiogroup" aria-label={t(spec.kind === 'fear' ? 'Vaesen.FearInitial' : 'Sheet.Needed')}>
          <span class="choice-label">{t(spec.kind === 'fear' ? 'Vaesen.FearInitial' : 'Sheet.Needed')}</span>
          {#each [1, 2, 3] as count}
            <button class="segment" role="radio" aria-checked={needed === count} onclick={() => (needed = count)}>
              {count}{#if spec.kind !== 'fear'} <small>{t(count === 1 ? 'Sheet.Normal' : count === 2 ? 'Sheet.Challenging' : 'Sheet.Difficult')}</small>{/if}
            </button>
          {/each}
        </div>
      {/if}

      {#if broken}<p class="warning">{t(kind === 'physical' ? 'Sheet.BrokenPhysicalFails' : 'Sheet.BrokenMentalFails')}</p>{/if}
      {#if spec.kind === 'attack' && !attributeFor(spec, data)}<p class="warning">{t('Sheet.NoDice')}</p>{/if}

      <footer>
        <span class="total">{tf(total === 1 ? 'Sheet.OneDie' : 'Sheet.Dice', { count: total })}</span>
        <button class="primary" disabled={total < 1} onclick={roll}><Icon name="dice" /> {t('Common.Roll')}</button>
      </footer>
    </article>
  {/if}
</dialog>
