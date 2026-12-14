<script lang="ts">
  import type { Character, CharacterSnapshot } from '../lib/character'
  import Box from '../lib/Box.svelte'
  import { t } from '../lib/labels'

  // The memento, which heals two Conditions while resting, once per session.
  let { character }: { character: Character, snapshot: CharacterSnapshot } = $props()
</script>

<Box title={t('Character.Memento')} class="memento">
  <div class="field ruled">
    <textarea rows="2" aria-label={t('Character.Memento')} use:EP.field={{ store: character, path: 'data.memento' }}></textarea>
  </div>
  <label class="used"><input type="checkbox" use:EP.field={{ store: character, path: 'data.mementoUsed' }}> {t('Sheet.UsedThisSession')}</label>
</Box>
