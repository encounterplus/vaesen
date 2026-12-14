<script lang="ts">
  import type { Character, CharacterSnapshot } from '../lib/character'
  import { activity, notice } from '../lib/notice.svelte'
  import { t, tf } from '../lib/labels'

  let { character, snapshot }: { character: Character, snapshot: CharacterSnapshot } = $props()

  /** The last refusal, shown until a few seconds pass. */
  let refusal = $state<string | null>(null)
  let timer: ReturnType<typeof setTimeout> | undefined

  $effect(() => {
    const onError = (event: CustomEvent<EPErrorDetail>) => {
      refusal = event.detail.errors.map((error) => error.message).join('; ')
      clearTimeout(timer)
      timer = setTimeout(() => (refusal = null), 6000)
    }
    character.addEventListener('error', onError)
    return () => {
      character.removeEventListener('error', onError as EventListener)
      clearTimeout(timer)
    }
  })
</script>

{#if refusal}
  <p class="status refused" role="alert">{tf('Sheet.NotSaved', { reason: refusal })}</p>
{:else if notice.message}
  <!-- a rule the sheet applies said no (lib/notice) -->
  <p class="status refused" role="alert">{notice.message}</p>
{:else if snapshot.status !== 'connected'}
  <p class="status" role="status">{t(snapshot.status === 'connecting' ? 'Common.Connecting' : 'Common.Disconnected')}</p>
{:else if activity.message}
  <!-- what the sheet is waiting on, a roll's dice (lib/notice) -->
  <p class="status" role="status">{activity.message}</p>
{/if}
