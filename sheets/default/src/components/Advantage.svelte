<script lang="ts">
  import type { Character, CharacterSnapshot } from '../lib/character'
  import Box from '../lib/Box.svelte'
  import { label, t } from '../lib/labels'
  import { attributes, skillsOf } from '../lib/rules'

  // The Advantage gained on the way to the mystery: what it is, the skill it helps (the next must
  // be another), and whether it was used this session (+2 dice, offered in the roll dialog).
  let { character }: { character: Character, snapshot: CharacterSnapshot } = $props()
</script>

<Box title={t('Sheet.Advantages')} class="advantage">
  <div class="field ruled">
    <textarea rows="2" aria-label={t('Character.Advantage')} use:EP.field={{ store: character, path: 'data.advantage' }}></textarea>
  </div>
  <div class="advantage-foot">
    <label class="inline-field">
      {t('Common.Skill')}
      <select use:EP.field={{ store: character, path: 'data.advantageSkill' }}>
        <option value=""></option>
        {#each attributes as attribute}
          {#each skillsOf[attribute] as skill}<option value={skill}>{label('Skill', skill)}</option>{/each}
        {/each}
      </select>
    </label>
    <label class="used"><input type="checkbox" use:EP.field={{ store: character, path: 'data.advantageUsed' }}> {t('Sheet.UsedThisSession')}</label>
  </div>
</Box>
