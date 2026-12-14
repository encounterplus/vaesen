<script lang="ts">
  import type { Character, CharacterSnapshot } from '../lib/character'
  import { t } from '../lib/labels'

  // Motivation, trauma and dark secret: the ruled fields under the name on the character sheet.
  let { character }: { character: Character, snapshot: CharacterSnapshot } = $props()

  const fields = [
    { path: 'data.motivation', label: 'Character.Motivation' },
    { path: 'data.trauma', label: 'Character.Trauma' },
    { path: 'data.darkSecret', label: 'Character.DarkSecret' }
  ]
</script>

<section class="identity">
  {#each fields as field}
    <label class="field ruled">
      <span class="field-label">{t(field.label)}</span>
      <textarea rows="2" use:EP.field={{ store: character, path: field.path }}></textarea>
    </label>
  {/each}
</section>
