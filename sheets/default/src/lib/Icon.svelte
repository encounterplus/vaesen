<script lang="ts">
  import { icons, type IconName } from './icons'

  // A Lucide icon (lib/icons.ts) in the current color, 1em unless the stylesheet sizes `.icon`.
  let { name, label }: { name: IconName, label?: string } = $props()
</script>

<svg class="icon icon-{name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
  role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'}>{@html icons[name]}</svg>
