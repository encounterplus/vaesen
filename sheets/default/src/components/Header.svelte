<script lang="ts">
  import type { Character, CharacterSnapshot } from '../lib/character'
  import Checks from '../lib/Checks.svelte'
  import Icon from '../lib/Icon.svelte'
  import { archetype } from '../lib/archetype.svelte'
  import { set } from '../lib/change'
  import { chooseArchetype, openEntry } from '../lib/library'
  import { label, t, tf } from '../lib/labels'
  import { advanceCost, experienceBoxes } from '../lib/rules'

  // The top of the sheet: the portrait, the name in the book's display face, archetype and age
  // group; beside them the experience boxes, three runs of five, with the XP count and the Advance
  // button in the title's row. Five XP buy an Advance (a skill step or a talent): the button takes
  // them off.
  let { character, snapshot }: { character: Character, snapshot: CharacterSnapshot } = $props()

  const data = $derived(snapshot.model.data)
  const portrait = $derived(character.resolvePath(snapshot.model.image ?? snapshot.model.token))
  const experience = $derived(data.experience ?? 0)
  const ages = ['young', 'middleAged', 'old']

  async function advance() {
    if (await EP.confirm(tf('Sheet.AdvanceConfirm', { cost: advanceCost }), { action: t('Sheet.Advance') })) {
      character.increment('data.experience', -advanceCost).catch(() => {})
    }
  }
</script>

<header class="sheet-header">
  {#if portrait}<img class="portrait" alt={t('Sheet.Portrait')} src={portrait}>{/if}
  <div class="who">
    <input class="character-name" type="text" aria-label={t('Common.Name')} placeholder={t('Common.Name')} use:EP.field={{ store: character, path: 'name' }}>
    <div class="who-fields">
      <div class="field small archetype">
        <span class="field-label">{t('Entity.Archetype')}</span>
        <span class="field-value">
          {#if data.archetype}
            {#if archetype.reference}<a href={archetype.reference} onclick={(event) => openEntry(event, archetype.reference)}>{data.archetype}</a>{:else}{data.archetype}{/if}
          {:else}<span class="placeholder">—</span>{/if}
          <button class="icon-button" aria-label={t('Sheet.ChooseArchetype')} title={t('Sheet.ChooseArchetype')} onclick={() => chooseArchetype(character)}><Icon name="pencil" /></button>
        </span>
      </div>
      <label class="field small age">
        <span class="field-label">{t('Sheet.AgeGroup')}</span>
        <select use:EP.field={{ store: character, path: 'data.age' }}>
          <option value=""></option>
          {#each ages as age}<option value={age}>{label('Age', age)}</option>{/each}
        </select>
      </label>
    </div>
  </div>

  <section class="box experience">
    <header class="box-head">
      <span class="xp-count">{tf('Sheet.XP', { count: experience })}</span>
      <h2>{t('Character.Experience')}</h2>
      <div class="box-actions">
        <button class="link-button" disabled={experience < advanceCost} onclick={advance}><Icon name="arrowUp" /> {t('Sheet.Advance')}</button>
      </div>
    </header>
    <Checks value={experience} boxes={experienceBoxes} groups={3} label={t('Character.Experience')} disabled={!character.writable} onchange={(count) => set(character, 'data.experience', count)} />
  </section>
</header>
