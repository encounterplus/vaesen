<script lang="ts">
  import type { Character, CharacterSnapshot, Skill } from '../lib/character'
  import Icon from '../lib/Icon.svelte'
  import { archetype } from '../lib/archetype.svelte'
  import { rollInjury } from '../lib/actions'
  import { show } from '../lib/outcome.svelte'
  import { openRoll } from '../lib/roll.svelte'
  import { quickRoll } from '../lib/quick'
  import { label, t, tf } from '../lib/labels'
  import { attributes, conditions, kindOf, penalty, quickDice, skillsOf, type ConditionKind } from '../lib/rules'
  import type { Attribute } from '../lib/character'

  // The character sheet's middle panel: the four attributes, the physical and mental Conditions,
  // and the twelve skills under their attributes. A name opens the roll dialog; the dice beside a
  // skill (attribute + skill, less Conditions, armor and Afflictions) roll it at once. Wide, as printed:
  // attributes in a row, the Conditions, then the skills in four columns. Narrow, each attribute
  // with its skills, two to a row, then the Conditions.
  let { character, snapshot }: { character: Character, snapshot: CharacterSnapshot } = $props()

  const data = $derived(snapshot.model.data)
  let width = $state(0)
  const wide = $derived(width >= 640)

  /** Ticking Broken: the critical injury it brings, offered at once. */
  function broken(event: Event, kind: ConditionKind) {
    if (!(event.currentTarget as HTMLInputElement).checked) return
    show({
      title: tf('Sheet.BrokenTitle', { kind: label('InjuryKind', kind) }),
      tone: 'failure',
      lines: [t('Sheet.BrokenCritical')],
      actions: [{ label: tf('Sheet.RollCriticalInjury', { kind: label('InjuryKind', kind) }), run: () => rollInjury(character, kind) }]
    })
  }

  const kinds: ConditionKind[] = ['physical', 'mental']
</script>

{#snippet attributeCell(attribute: Attribute)}
  <div class="attribute" class:key={archetype.attribute === attribute}>
    <button class="roll-name" title={tf('Common.RollName', { name: label('Attribute', attribute) })} onclick={() => openRoll({ kind: 'attribute', attribute })}>{label('Attribute', attribute)}</button>
    <input class="score" type="number" inputmode="numeric" min="1" max="5" aria-label={label('Attribute', attribute)} use:EP.field={{ store: character, path: `data.attributes.${attribute}` }}>
  </div>
{/snippet}

{#snippet skillCell(skill: Skill, shaded: boolean)}
  {@const dice = quickDice({ kind: 'skill', skill }, data, t, label)}
  <div class="skill" class:shaded class:key={archetype.skill === skill}>
    <button class="roll-name" title={tf('Common.RollName', { name: label('Skill', skill) })} onclick={() => openRoll({ kind: 'skill', skill })}>{label('Skill', skill)}</button>
    <button class="dice-pill" disabled={!dice} title={tf('Sheet.QuickRoll', { count: dice })} aria-label={tf('Sheet.QuickRoll', { count: dice })} onclick={() => quickRoll(character, { kind: 'skill', skill })}><Icon name="dice" />{dice}</button>
    <input class="score" type="number" inputmode="numeric" min="0" max="5" placeholder="0" aria-label={label('Skill', skill)} use:EP.field={{ store: character, path: `data.skills.${skill}` }}>
  </div>
{/snippet}

{#snippet conditionBlock(kind: ConditionKind)}
  {@const lost = penalty(data, kind)}
  <div class="conditions {kind}">
    <div class="band"><h3>{t(kind === 'physical' ? 'Character.PhysicalConditions' : 'Character.MentalConditions')}</h3></div>
    <div class="condition-boxes">
      {#each conditions[kind] as { key, label: name }, index}
        <label class="condition" class:broken={index === 3}>
          <input type="checkbox" class="round" use:EP.field={{ store: character, path: `data.conditions.${key}` }} onchange={index === 3 ? (event) => broken(event, kind) : undefined}>
          <span>{t(name)}</span>
        </label>
      {/each}
    </div>
    <div class="conditions-foot">
      <span class="penalty">{#if lost}{tf('Sheet.DiceLost', { count: lost, attributes: attributes.filter((a) => kindOf(a) === kind).map((a) => label('Attribute', a)).join(', ') })}{/if}</span>
      <!-- a Fear test rolls Logic or Empathy, and pushing it costs a mental Condition -->
      {#if kind === 'mental'}
        <button class="link-button" onclick={() => openRoll({ kind: 'fear', attribute: (data.attributes?.empathy ?? 0) > (data.attributes?.logic ?? 0) ? 'empathy' : 'logic' })}><Icon name="ghost" /> {t('Test.FearTest')}</button>
      {/if}
    </div>
  </div>
{/snippet}

<section class="box stats" class:wide bind:clientWidth={width}>
  {#if wide}
    <div class="band"><h3>{t('Common.Attributes')}</h3></div>
    <div class="row four">
      {#each attributes as attribute}{@render attributeCell(attribute)}{/each}
    </div>
    <div class="row two">
      {#each kinds as kind}{@render conditionBlock(kind)}{/each}
    </div>
    <div class="band"><h3>{t('Common.Skills')}</h3></div>
    <div class="row four skills">
      {#each attributes as attribute}
        <div class="column">
          {#each skillsOf[attribute] as skill, index}{@render skillCell(skill, index === 1)}{/each}
        </div>
      {/each}
    </div>
  {:else}
    <div class="band"><h3>{t('Sheet.AttributesAndSkills')}</h3></div>
    <div class="row groups">
      {#each attributes as attribute}
        <div class="group">
          {@render attributeCell(attribute)}
          {#each skillsOf[attribute] as skill, index}{@render skillCell(skill, index === 1)}{/each}
        </div>
      {/each}
    </div>
    {#each kinds as kind}{@render conditionBlock(kind)}{/each}
  {/if}
</section>
