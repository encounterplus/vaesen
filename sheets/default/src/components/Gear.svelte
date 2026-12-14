<script lang="ts">
  import type { Character, CharacterSnapshot, Gear } from '../lib/character'
  import Box from '../lib/Box.svelte'
  import Icon from '../lib/Icon.svelte'
  import Reference from '../lib/Reference.svelte'
  import RemoveButton from '../lib/RemoveButton.svelte'
  import { addFromLibrary, copyKeys } from '../lib/library'
  import { label, t } from '../lib/labels'

  // Personal gear, kept from one mystery to the next, or temporary gear, bought for one: items
  // with the bonus they add (to the skills they name, offered in the roll dialog). An item from
  // the library links to its entry; one written in is named here.
  let { character, snapshot, kind }: { character: Character, snapshot: CharacterSnapshot, kind: 'personal' | 'temporary' } = $props()

  const path = $derived(kind === 'personal' ? 'data.personalGear' : 'data.temporaryGear')
  const items = $derived<Gear[]>((kind === 'personal' ? snapshot.model.data.personalGear : snapshot.model.data.temporaryGear) ?? [])

  function add() {
    character.insert(path, { name: '' }).catch(() => {})
  }

  function skills(item: Gear) {
    return (item.skills ?? []).map((skill) => label('Skill', skill)).join(', ')
  }
</script>

<Box title={t(kind === 'personal' ? 'Character.PersonalGear' : 'Character.TemporaryGear')} class="gear {kind}">
  {#snippet actions()}
    <button class="icon-button" aria-label={t('Sheet.AddFromLibrary')} title={t('Sheet.AddFromLibrary')} onclick={() => addFromLibrary(character, path, 'Item', copyKeys.item)}><Icon name="library" /></button>
    <button class="icon-button" aria-label={t('Sheet.WriteIn')} title={t('Sheet.WriteIn')} onclick={add}><Icon name="plus" /></button>
  {/snippet}
  <div class="sheet-table">
    <div class="table-head">
      <span>{t('Entity.Item')}</span>
      <span class="num">{t('Common.Bonus')}</span>
      <span></span>
    </div>
    {#each items as item (item.id)}
      <div class="table-row">
        <div class="name-cell">
          {#if item.reference}
            <Reference entry={item} />
          {:else}
            <input type="text" aria-label={t('Common.Name')} placeholder={t('Common.Name')} use:EP.field={{ store: character, path: `${path}[${item.id}].name` }}>
          {/if}
          {#if item.effect || item.skills?.length}<small>{[skills(item), item.effect].filter(Boolean).join(' · ')}</small>{/if}
        </div>
        <input class="num" type="number" inputmode="numeric" placeholder="–" aria-label={t('Common.Bonus')} use:EP.field={{ store: character, path: `${path}[${item.id}].bonus` }}>
        <RemoveButton name={item.name} onremove={() => character.remove(`${path}[${item.id}]`).catch(() => {})} />
      </div>
    {:else}
      <p class="empty">{t('Sheet.NoGear')}</p>
    {/each}
  </div>
</Box>
