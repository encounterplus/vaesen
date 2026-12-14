import type { Character, CharacterData } from './character'
import { report } from './notice.svelte'

/**
 * Changes the character in one batch. A function that throws changes nothing and its message shows
 * in the status line; the app's refusals reach it through the store's error event.
 */
export function change(character: Character, fn: (data: CharacterData) => void) {
  try {
    character.update(fn).catch(() => {})
  } catch (error) {
    report((error as Error).message)
  }
}

/** Sets one value; a refusal reaches the status line through the store's error event. */
export function set(character: Character, path: string, value: unknown) {
  character.set(path, value).catch(() => {})
}
