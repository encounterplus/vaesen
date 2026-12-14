// Which of the sheet's tabs is open on a narrow sheet, remembered in this browser (or web view) only.
import { recall, remember } from './remembered'

const key = 'vaesen.character.section'

export const section = $state({ open: recall(key) ?? 'character' })

export function openSection(id: string) {
  section.open = id
  remember(key, id)
}
