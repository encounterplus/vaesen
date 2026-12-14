<script lang="ts">
  import type { Character, CharacterSnapshot, Talent } from '../lib/character'
  import Box from '../lib/Box.svelte'
  import Icon from '../lib/Icon.svelte'
  import Reference from '../lib/Reference.svelte'
  import RemoveButton from '../lib/RemoveButton.svelte'
  import { addFromLibrary, copyKeys } from '../lib/library'
  import { signed, t, testName } from '../lib/labels'

  // The character's talents: copies of the library's, with the bonuses the roll dialog offers
  // (LEARNING +2 when looking for clues in books); one written in is named here.
  let { character, snapshot }: { character: Character, snapshot: CharacterSnapshot } = $props()

  const talents = $derived(snapshot.model.data.talents ?? [])

  function bonuses(talent: Talent) {
    return (talent.bonuses ?? []).map((bonus) => `${testName(bonus.test)} ${signed(bonus.value)}${bonus.note ? ` ${bonus.note}` : ''}`).join('; ')
  }
</script>

<Box title={t('Entity.Talent.many')} class="talents">
  {#snippet actions()}
    <button class="icon-button" aria-label={t('Sheet.AddFromLibrary')} title={t('Sheet.AddFromLibrary')} onclick={() => addFromLibrary(character, 'data.talents', 'Talent', copyKeys.talent)}><Icon name="library" /></button>
    <button class="icon-button" aria-label={t('Sheet.WriteIn')} title={t('Sheet.WriteIn')} onclick={() => character.insert('data.talents', { name: '' }).catch(() => {})}><Icon name="plus" /></button>
  {/snippet}
  <ul class="entries">
    {#each talents as talent (talent.id)}
      <li>
        <div class="entry-text">
          {#if talent.reference}
            <strong><Reference entry={talent} /></strong>
          {:else}
            <input type="text" aria-label={t('Common.Name')} placeholder={t('Common.Name')} use:EP.field={{ store: character, path: `data.talents[${talent.id}].name` }}>
          {/if}
          {#if talent.bonuses?.length}<small class="caps-note">{bonuses(talent)}</small>{/if}
        </div>
        <RemoveButton name={talent.name} onremove={() => character.remove(`data.talents[${talent.id}]`).catch(() => {})} />
      </li>
    {:else}
      <li class="empty">{t('Sheet.NoTalents')}</li>
    {/each}
  </ul>
</Box>
