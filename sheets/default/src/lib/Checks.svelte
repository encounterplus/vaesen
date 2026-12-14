<script lang="ts">
  // A count drawn across boxes, as `EP.bind`'s `data-count`: the first `value` are ticked; ticking
  // one sets the count to it, unticking the last ticked lowers it by one. `groups` splits the
  // boxes into runs (the sheet's experience boxes come in threes of five).
  interface Props {
    value?: number
    boxes: number
    groups?: number
    label: string
    disabled?: boolean
    onchange: (count: number) => void
  }

  let { value = 0, boxes, groups = 1, label, disabled = false, onchange }: Props = $props()

  const size = $derived(Math.ceil(boxes / groups))
  const runs = $derived(Array.from({ length: groups }, (_, group) => Array.from({ length: Math.min(size, boxes - group * size) }, (_, index) => group * size + index)))
</script>

<div class="checks" role="group" aria-label={label}>
  {#each runs as run}
    <span class="run">
      {#each run as index}
        <input
          type="checkbox"
          class="hex"
          aria-label="{label} {index + 1}"
          checked={index < value}
          {disabled}
          onchange={(event) => {
            // put the box back to what was drawn and let the new count redraw it
            event.currentTarget.checked = index < value
            onchange(index + 1 === value ? index : index + 1)
          }}
        >
      {/each}
    </span>
  {/each}
</div>
