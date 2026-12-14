<script lang="ts">
  import Icon from './Icon.svelte'
  import { t, tf } from './labels'

  // Removes a list entry once the user confirms it (EP.confirm: ep-ui.js's dialog, the app's alert).
  let { name, onremove }: { name?: string, onremove: () => void } = $props()

  async function onclick() {
    if (await EP.confirm(tf('Common.RemoveConfirm', { name: name || t('Common.ThisEntry') }), { action: t('Common.Remove'), destructive: true })) {
      onremove()
    }
  }
</script>

<button class="icon-button remove" aria-label={t('Common.Remove')} title={t('Common.Remove')} {onclick}><Icon name="trash" /></button>
