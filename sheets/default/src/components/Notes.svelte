<script lang="ts">
  import type { Character, CharacterSnapshot } from '../lib/character'
  import Box from '../lib/Box.svelte'
  import { t } from '../lib/labels'

  // The character's description (how they look and come across) and the player's notes.
  let { character }: { character: Character, snapshot: CharacterSnapshot } = $props()
</script>

<Box title={t('Common.Description')} class="notes">
  <div class="field ruled">
    <textarea rows="4" aria-label={t('Common.Description')} use:EP.field={{ store: character, path: 'data.description' }}></textarea>
  </div>
  <h3 class="sub-title">{t('Common.Notes')}</h3>
  <div class="field ruled">
    <textarea rows="5" aria-label={t('Common.Notes')} use:EP.field={{ store: character, path: 'notes' }}></textarea>
  </div>
</Box>
