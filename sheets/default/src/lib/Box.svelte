<script lang="ts">
  import type { Snippet } from 'svelte'

  // One of the character sheet's grey boxes: its title in the serif capitals, centered, the
  // buttons that add to it beside the title, then the box's fields.
  let { title, class: className = '', actions, children }: { title: string, class?: string, actions?: Snippet, children: Snippet } = $props()
</script>

<section class="box {className}">
  <header class="box-head">
    <h2>{title}</h2>
    {#if actions}<div class="box-actions">{@render actions()}</div>{/if}
  </header>
  {@render children()}
</section>
