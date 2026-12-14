<script lang="ts">
  import type { Character, CharacterSnapshot, Injury } from '../lib/character'
  import Box from '../lib/Box.svelte'
  import Icon from '../lib/Icon.svelte'
  import Reference from '../lib/Reference.svelte'
  import RemoveButton from '../lib/RemoveButton.svelte'
  import { rollInjury } from '../lib/actions'
  import { addFromLibrary, copyKeys } from '../lib/library'
  import { label, signed, t, testName, tf } from '../lib/labels'

  // Critical injuries and what they left: an Affliction or an Insight, with its bonus (counted in
  // the roll dialog). A fatal or chronic one shows its time limit until it is treated; Permanent
  // marks the effect kept after the mystery. The dice roll D66 on the physical or mental table.
  let { character, snapshot }: { character: Character, snapshot: CharacterSnapshot } = $props()

  const injuries = $derived(snapshot.model.data.criticalInjuries ?? [])

  function effect(injury: Injury) {
    const { type, name, bonus } = injury.effect ?? {}
    if (!name && !bonus?.test) return ''
    const parts = [type ? `${label('InjuryEffect', type)}${name ? ':' : ''}` : '', name ?? '', bonus?.test ? `(${testName(bonus.test)} ${signed(bonus.value)})` : '']
    return parts.filter(Boolean).join(' ')
  }
</script>

<Box title={t('Character.InsightsAndAfflictions')} class="injuries">
  {#snippet actions()}
    <button class="icon-button" aria-label={t('Sheet.AddFromLibrary')} title={t('Sheet.AddFromLibrary')} onclick={() => addFromLibrary(character, 'data.criticalInjuries', 'CriticalInjury', copyKeys.injury)}><Icon name="library" /></button>
  {/snippet}
  <ul class="entries">
    {#each injuries as injury (injury.id)}
      <li class:deadly={injury.deadly && !injury.healed}>
        <div class="entry-text">
          <strong><Reference entry={injury} /></strong>
          {#if injury.kind}<span class="tag">{label('InjuryKind', injury.kind)}{injury.roll ? ` ${injury.roll}` : ''}</span>{/if}
          {#if effect(injury)}<small class="caps-note">{effect(injury)}</small>{/if}
          {#if injury.deadly && !injury.healed}
            <small class="warning">{tf(injury.kind === 'mental' ? 'Sheet.ChronicWithin' : 'Sheet.FatalWithin', { time: injury.timeLimit || '?' })}</small>
          {/if}
          <div class="entry-flags">
            {#if injury.deadly}
              <label><input type="checkbox" use:EP.field={{ store: character, path: `data.criticalInjuries[${injury.id}].healed` }}> {t('Injury.Healed')}</label>
            {/if}
            <label><input type="checkbox" use:EP.field={{ store: character, path: `data.criticalInjuries[${injury.id}].permanent` }}> {t('Injury.Permanent')}</label>
          </div>
        </div>
        <RemoveButton name={injury.name} onremove={() => character.remove(`data.criticalInjuries[${injury.id}]`).catch(() => {})} />
      </li>
    {:else}
      <li class="empty">{t('Sheet.NoInjuries')}</li>
    {/each}
  </ul>
  <div class="box-foot">
    <button class="link-button" onclick={() => rollInjury(character, 'physical')}><Icon name="dice" /> {tf('Sheet.RollCriticalInjury', { kind: label('InjuryKind', 'physical') })}</button>
    <button class="link-button" onclick={() => rollInjury(character, 'mental')}><Icon name="dice" /> {tf('Sheet.RollCriticalInjury', { kind: label('InjuryKind', 'mental') })}</button>
  </div>
</Box>
