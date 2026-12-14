<script lang="ts">
  import { viewOf, type Character, type CharacterSnapshot } from '../lib/character'
  import Box from '../lib/Box.svelte'
  import Icon from '../lib/Icon.svelte'
  import { quickRoll } from '../lib/quick'
  import { signed, t, tf } from '../lib/labels'

  // Resources 1-8 and what they give (views/transforms/character.json): the living standard, the
  // bargaining bonus and the Capital, of which `capitalSpent` is used up until the next mystery.
  // The dice roll Resources for temporary gear.
  let { character, snapshot }: { character: Character, snapshot: CharacterSnapshot } = $props()

  const data = $derived(snapshot.model.data)
  const view = $derived(viewOf(snapshot))
</script>

<Box title={t('Common.Resources')} class="resources">
  {#snippet actions()}
    <button class="icon-button" disabled={!data.resources} aria-label={tf('Common.RollName', { name: t('Common.Resources') })} title={tf('Common.RollName', { name: t('Common.Resources') })} onclick={() => quickRoll(character, { kind: 'resources' })}><Icon name="dice" /></button>
  {/snippet}
  <div class="resource-fields">
    <label class="field small value">
      <span class="field-label">{t('Common.Value')}</span>
      <input type="number" inputmode="numeric" min="1" max="8" use:EP.field={{ store: character, path: 'data.resources' }}>
    </label>
    <div class="field small living">
      <span class="field-label">{t('Sheet.LivingStandard')}</span>
      <span class="field-value">{view.livingStandard ?? ''}</span>
    </div>
    <div class="field small bonus">
      <span class="field-label">{t('Common.Bonus')}</span>
      <span class="field-value" title={t('Character.BargainBonus')}>{data.resources ? signed(view.resourcesBonus) : ''}</span>
    </div>
    <div class="field small capital">
      <span class="field-label">{t('Character.Capital')}</span>
      <span class="field-value">{data.resources ? `${view.capitalLeft ?? 0}/${view.capital ?? 0}` : ''}</span>
    </div>
  </div>
  {#if view.capital}
    <label class="inline-field">
      {t('Character.CapitalSpent')}
      <input type="number" inputmode="numeric" min="0" max={view.capital} placeholder="0" use:EP.field={{ store: character, path: 'data.capitalSpent' }}>
    </label>
  {/if}
</Box>
