<script lang="ts">
  import type { Character, CharacterSnapshot } from '../lib/character'
  import Box from '../lib/Box.svelte'
  import Icon from '../lib/Icon.svelte'
  import Reference from '../lib/Reference.svelte'
  import RemoveButton from '../lib/RemoveButton.svelte'
  import { addFromLibrary, copyKeys } from '../lib/library'
  import { openRoll } from '../lib/roll.svelte'
  import { label, t, tf } from '../lib/labels'
  import { quickDice, rangeText, weaponSkills } from '../lib/rules'

  // Weapons with damage, range in zones and bonus, as on the character sheet; the swords attack
  // with the weapon's skill (CLOSE or RANGED COMBAT) and its bonus, in the roll dialog.
  let { character, snapshot }: { character: Character, snapshot: CharacterSnapshot } = $props()

  const data = $derived(snapshot.model.data)
  const weapons = $derived(data.weapons ?? [])

  function add() {
    character.insert('data.weapons', { name: '', category: 'melee' }).catch(() => {})
  }
</script>

<Box title={t('Common.Weapons')} class="weapons">
  {#snippet actions()}
    <button class="icon-button" aria-label={t('Sheet.AddFromLibrary')} title={t('Sheet.AddFromLibrary')} onclick={() => addFromLibrary(character, 'data.weapons', 'Weapon', copyKeys.weapon)}><Icon name="library" /></button>
    <button class="icon-button" aria-label={t('Sheet.WriteIn')} title={t('Sheet.WriteIn')} onclick={add}><Icon name="plus" /></button>
  {/snippet}
  <div class="sheet-table weapon-table">
    <div class="table-head">
      <span>{t('Entity.Weapon')}</span>
      <span class="num">{t('Common.Damage')}</span>
      <span class="num">{t('Common.Range')}</span>
      <span class="num">{t('Common.Bonus')}</span>
      <span></span>
    </div>
    {#each weapons as weapon (weapon.id)}
      {@const count = quickDice({ kind: 'attack', weaponId: weapon.id }, data, t, label)}
      <div class="table-row">
        <div class="name-cell">
          {#if weapon.reference}
            <Reference entry={weapon} />
          {:else}
            <input type="text" aria-label={t('Common.Name')} placeholder={t('Common.Name')} use:EP.field={{ store: character, path: `data.weapons[${weapon.id}].name` }}>
          {/if}
          <small>{weaponSkills(weapon).map((s) => label('Skill', s)).join(' / ')}</small>
        </div>
        <input class="num" type="number" inputmode="numeric" min="0" aria-label={t('Common.Damage')} use:EP.field={{ store: character, path: `data.weapons[${weapon.id}].damage` }}>
        <span class="num range">{rangeText(weapon.range) || '–'}</span>
        <input class="num" type="number" inputmode="numeric" placeholder="–" aria-label={t('Common.Bonus')} use:EP.field={{ store: character, path: `data.weapons[${weapon.id}].bonus` }}>
        <div class="row-buttons">
          <button class="icon-button attack" title={tf('Sheet.AttackWith', { name: weapon.name || t('Entity.Weapon'), count })} aria-label={tf('Sheet.AttackWith', { name: weapon.name || t('Entity.Weapon'), count })} onclick={() => openRoll({ kind: 'attack', weaponId: weapon.id })}><Icon name="swords" /></button>
          <RemoveButton name={weapon.name} onremove={() => character.remove(`data.weapons[${weapon.id}]`).catch(() => {})} />
        </div>
      </div>
    {:else}
      <p class="empty">{t('Sheet.NoWeapons')}</p>
    {/each}
  </div>
</Box>
