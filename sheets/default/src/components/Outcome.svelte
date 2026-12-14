<script lang="ts">
  import Icon from '../lib/Icon.svelte'
  import { t } from '../lib/labels'
  import { dismiss, outcome } from '../lib/outcome.svelte'

  // The last roll's outcome over the foot of the sheet: the successes, every die thrown (sixes
  // dark, the sixes kept through a push ringed), what it means, and what may follow: push the
  // roll for a Condition (with the Advantage, while unused), roll a critical injury.
  let busy = $state(false)

  async function take(run: () => unknown) {
    if (busy) return
    const id = outcome.current?.id
    busy = true
    try {
      await run()
      if (outcome.current?.id === id) dismiss()
    } finally {
      busy = false
    }
  }
</script>

{#if outcome.current}
  {@const current = outcome.current}
  <aside class="outcome {current.tone}" aria-live="polite">
    <header>
      <strong>{current.title}</strong>
      <button class="icon-button" aria-label={t('Sheet.Close')} title={t('Sheet.Close')} onclick={dismiss}><Icon name="x" /></button>
    </header>
    {#if current.faces?.length}
      <div class="faces" aria-label={current.faces.join(', ')}>
        {#each current.faces as face, index}
          <span class="face" class:six={face === 6} class:kept={index < (current.kept ?? 0)}>{face}</span>
        {/each}
      </div>
    {/if}
    {#each current.lines ?? [] as line}<p>{line}</p>{/each}
    {#if current.actions?.length}
      {#if current.advantage}
        <label class="advantage-toggle"><input type="checkbox" bind:checked={outcome.advantage}> {t('Sheet.PushWithAdvantage')}</label>
      {/if}
      <div class="actions">
        {#each current.actions as action}
          <button class:push={action.push} disabled={busy} onclick={() => take(action.run)}>{action.label}</button>
        {/each}
      </div>
    {/if}
  </aside>
{/if}
