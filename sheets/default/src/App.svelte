<script lang="ts">
  import type { Character } from './lib/character'
  import { t } from './lib/labels'
  import Icon from './lib/Icon.svelte'
  import { follow } from './lib/archetype.svelte'
  import { section, openSection } from './lib/section.svelte'
  import Header from './components/Header.svelte'
  import Stats from './components/Stats.svelte'
  import Identity from './components/Identity.svelte'
  import Relationships from './components/Relationships.svelte'
  import Resources from './components/Resources.svelte'
  import Talents from './components/Talents.svelte'
  import Injuries from './components/Injuries.svelte'
  import Memento from './components/Memento.svelte'
  import Advantage from './components/Advantage.svelte'
  import Gear from './components/Gear.svelte'
  import Weapons from './components/Weapons.svelte'
  import Armor from './components/Armor.svelte'
  import Magic from './components/Magic.svelte'
  import Notes from './components/Notes.svelte'
  import RollDialog from './components/RollDialog.svelte'
  import Outcome from './components/Outcome.svelte'
  import Status from './components/Status.svelte'

  // The paper character sheet on a wide page: a left column (motivation, trauma and dark secret,
  // relationships, resources, personal gear) beside the stats and the boxes in pairs, as printed.
  // Narrower, the stats stay at the top and the rest goes into tabs; on a phone the tabs are a menu
  // behind the round button (sheet.css).
  let { character }: { character: Character } = $props()

  /** The paper layout needs this much room (px): below it, the tabs. */
  const paperWidth = 1080
  let width = $state(0)
  const wide = $derived(width >= paperWidth)

  const sections = [
    { id: 'character', title: t('Sheet.TabCharacter') },
    { id: 'talents', title: t('Sheet.TabTalents') },
    { id: 'gear', title: t('Sheet.TabGear') },
    { id: 'notes', title: t('Common.Notes') }
  ]

  /** The open tab; one remembered from an earlier sheet that no longer exists opens the first. */
  const open = $derived(sections.some(({ id }) => id === section.open) ? section.open : 'character')

  $effect(() => {
    document.title = $character.model.name || t('Entity.Character')
  })

  $effect(() => {
    follow($character.model.data.archetype)
  })
</script>

<main id="character" class="container-fluid sheet" class:wide bind:clientWidth={width}>
  <Header {character} snapshot={$character} />

  {#if wide}
    <div class="paper">
      <div class="paper-side">
        <Identity {character} snapshot={$character} />
        <Relationships {character} snapshot={$character} />
        <Resources {character} snapshot={$character} />
        <Gear {character} snapshot={$character} kind="personal" />
        <Magic {character} snapshot={$character} />
      </div>
      <div class="paper-main">
        <Stats {character} snapshot={$character} />
        <div class="pair">
          <Talents {character} snapshot={$character} />
          <Injuries {character} snapshot={$character} />
        </div>
        <div class="pair">
          <Memento {character} snapshot={$character} />
          <Advantage {character} snapshot={$character} />
        </div>
        <div class="pair">
          <Gear {character} snapshot={$character} kind="temporary" />
          <div class="stack">
            <Weapons {character} snapshot={$character} />
            <Armor {character} snapshot={$character} />
          </div>
        </div>
      </div>
    </div>
    <Notes {character} snapshot={$character} />
  {:else}
    <Stats {character} snapshot={$character} />

    <!-- the tabs; on a phone a menu that the round button in the corner opens -->
    <button class="sections-button" popovertarget="sections" aria-label={t('Sheet.Sections')} title={t('Sheet.Sections')}><Icon name="grid" /></button>
    <div class="tab-bar" role="tablist" id="sections" popover="auto">
      {#each sections as { id, title }}
        <button role="tab" id="tab-{id}" aria-controls="panel-{id}" aria-selected={open === id} popovertarget="sections" popovertargetaction="hide" onclick={() => openSection(id)}>{title}</button>
      {/each}
    </div>

    <div class="tab-panel" id="panel-{open}" role="tabpanel" aria-labelledby="tab-{open}">
      {#if open === 'character'}
        <Identity {character} snapshot={$character} />
        <Relationships {character} snapshot={$character} />
        <Memento {character} snapshot={$character} />
        <Advantage {character} snapshot={$character} />
        <Resources {character} snapshot={$character} />
      {:else if open === 'talents'}
        <Talents {character} snapshot={$character} />
        <Injuries {character} snapshot={$character} />
        <Magic {character} snapshot={$character} />
      {:else if open === 'gear'}
        <Weapons {character} snapshot={$character} />
        <Armor {character} snapshot={$character} />
        <Gear {character} snapshot={$character} kind="personal" />
        <Gear {character} snapshot={$character} kind="temporary" />
      {:else}
        <Notes {character} snapshot={$character} />
      {/if}
    </div>
  {/if}
</main>
<RollDialog {character} snapshot={$character} />
<Outcome />
<Status {character} snapshot={$character} />
