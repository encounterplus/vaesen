<script lang="ts">
  import type { Character, CharacterSnapshot } from '../lib/character'
  import Box from '../lib/Box.svelte'
  import Icon from '../lib/Icon.svelte'
  import Reference from '../lib/Reference.svelte'
  import RemoveButton from '../lib/RemoveButton.svelte'
  import { addFromLibrary, copyKeys } from '../lib/library'
  import { openRoll } from '../lib/roll.svelte'
  import { label, t, testName } from '../lib/labels'

  // MAGIC, for the rare character with it (from a spertus or a wand): the value rolled and the
  // powers it grants. A MAGIC roll may be pushed with a mental Condition.
  let { character, snapshot }: { character: Character, snapshot: CharacterSnapshot } = $props()

  const magic = $derived(snapshot.model.data.magic)
</script>

<Box title={t('Test.Magic')} class="magic">
  {#snippet actions()}
    <button class="icon-button" aria-label={t('Sheet.AddFromLibrary')} title={t('Sheet.AddFromLibrary')} onclick={() => addFromLibrary(character, 'data.magic.powers', 'Power', copyKeys.power)}><Icon name="library" /></button>
    <button class="icon-button" disabled={!magic?.value} aria-label={t('Sheet.RollMagic')} title={t('Sheet.RollMagic')} onclick={() => openRoll({ kind: 'magic' })}><Icon name="sparkles" /></button>
  {/snippet}
  <label class="inline-field">
    {t('Common.Value')}
    <input type="number" inputmode="numeric" min="0" placeholder="0" use:EP.field={{ store: character, path: 'data.magic.value' }}>
  </label>
  <ul class="entries">
    {#each magic?.powers ?? [] as power, index}
      <li>
        <div class="entry-text">
          <strong><Reference entry={power} /></strong>
          {#if power.category}<span class="tag">{label('PowerCategory', power.category)}</span>{/if}
          {#if power.resist}<small class="caps-note">{t('Power.ResistedWith')} {testName(power.resist)}</small>{/if}
        </div>
        <RemoveButton name={power.name} onremove={() => character.remove(`data.magic.powers[${index}]`).catch(() => {})} />
      </li>
    {:else}
      <li class="empty">{t('Sheet.NoPowers')}</li>
    {/each}
  </ul>
</Box>
