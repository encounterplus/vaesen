<script lang="ts">
  import type { Character, CharacterSnapshot } from '../lib/character'
  import Box from '../lib/Box.svelte'
  import Icon from '../lib/Icon.svelte'
  import Reference from '../lib/Reference.svelte'
  import RemoveButton from '../lib/RemoveButton.svelte'
  import { chooseArmor } from '../lib/library'
  import { quickRoll } from '../lib/quick'
  import { t, tf } from '../lib/labels'

  // The armor worn: type, Protection (dice rolled when hit, each six one damage less) and the dice
  // it takes from AGILITY (counted in AGILITY's pool).
  let { character, snapshot }: { character: Character, snapshot: CharacterSnapshot } = $props()

  const armor = $derived(snapshot.model.data.armor)
</script>

<Box title={t('Entity.Armor')} class="armor">
  {#snippet actions()}
    <button class="icon-button" aria-label={t('Sheet.ChooseArmor')} title={t('Sheet.ChooseArmor')} onclick={() => chooseArmor(character)}><Icon name="library" /></button>
    <button class="icon-button" disabled={!armor?.protection} aria-label={tf('Common.RollName', { name: t('Common.Protection') })} title={tf('Common.RollName', { name: t('Common.Protection') })} onclick={() => quickRoll(character, { kind: 'protection' })}><Icon name="shield" /></button>
  {/snippet}
  <div class="armor-fields">
    <div class="field small type">
      <span class="field-label">{t('Common.Type')}</span>
      <span class="field-value">
        {#if armor?.reference}
          <Reference entry={armor} />
        {:else}
          <input type="text" aria-label={t('Common.Type')} use:EP.field={{ store: character, path: 'data.armor.name' }}>
        {/if}
      </span>
    </div>
    <label class="field small num">
      <span class="field-label">{t('Common.Protection')}</span>
      <input type="number" inputmode="numeric" min="0" use:EP.field={{ store: character, path: 'data.armor.protection' }}>
    </label>
    <label class="field small num">
      <span class="field-label" title={t('Armor.AgilityPenalty')}>{t('Skill.Agility')}</span>
      <input type="number" inputmode="numeric" min="0" placeholder="0" aria-label={t('Armor.AgilityPenalty')} use:EP.field={{ store: character, path: 'data.armor.agilityPenalty' }}>
    </label>
    {#if armor?.name}<RemoveButton name={armor.name} onremove={() => character.remove('data.armor').catch(() => {})} />{/if}
  </div>
</Box>
