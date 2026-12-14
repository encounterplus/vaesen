<script lang="ts">
  import { openEntry } from './library'

  // A copy's name, linked to its library entry when it has one; the link opens it the way the
  // app does (EP.open), in a browser too.
  let { entry }: { entry?: { name?: string, reference?: string } } = $props()
</script>

{#if entry?.reference}<a class="reference" href={entry.reference} onclick={(event) => openEntry(event, entry.reference)}>{entry.name ?? ''}</a>{:else}{entry?.name ?? ''}{/if}
