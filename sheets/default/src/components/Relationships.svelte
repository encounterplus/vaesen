<script lang="ts">
  import type { Character, CharacterSnapshot } from '../lib/character'
  import Box from '../lib/Box.svelte'
  import Icon from '../lib/Icon.svelte'
  import RemoveButton from '../lib/RemoveButton.svelte'
  import { t } from '../lib/labels'

  // One relationship with each other player character: whom, and how you see them.
  let { character, snapshot }: { character: Character, snapshot: CharacterSnapshot } = $props()

  const relationships = $derived(snapshot.model.data.relationships ?? [])

  function add() {
    character.insert('data.relationships', { name: '', text: '' }).catch(() => {})
  }
</script>

<Box title={t('Character.Relationships')} class="relationships">
  {#snippet actions()}
    <button class="icon-button" aria-label={t('Sheet.AddRelationship')} title={t('Sheet.AddRelationship')} onclick={add}><Icon name="plus" /></button>
  {/snippet}
  <div class="rows">
    {#each relationships as relationship (relationship.id)}
      <div class="relationship field ruled">
        <div class="row-head">
          <input class="field-label-input" type="text" placeholder={t('Character.RelationshipWith')} aria-label={t('Character.RelationshipWith')} use:EP.field={{ store: character, path: `data.relationships[${relationship.id}].name` }}>
          <RemoveButton name={relationship.name} onremove={() => character.remove(`data.relationships[${relationship.id}]`).catch(() => {})} />
        </div>
        <textarea rows="2" aria-label={t('Character.Relationship')} use:EP.field={{ store: character, path: `data.relationships[${relationship.id}].text` }}></textarea>
      </div>
    {:else}
      <p class="empty">{t('Sheet.NoRelationships')}</p>
    {/each}
  </div>
</Box>
