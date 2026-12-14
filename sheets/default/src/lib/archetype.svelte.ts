// The character's archetype as the library has it: its key attribute and key skill, marked on the
// sheet. Looked up by name, as the character stores it; nothing when the library has no such entry.
import { archetypeKeys } from './library'

export const archetype = $state<{ name: string, attribute?: string, skill?: string, reference?: string }>({ name: '' })

export function follow(name: string | undefined) {
  const wanted = name?.trim() ?? ''
  if (wanted === archetype.name) return
  archetype.name = wanted
  archetype.attribute = archetype.skill = archetype.reference = undefined
  if (!wanted) return
  archetypeKeys(wanted).then((keys) => {
    if (archetype.name === wanted) Object.assign(archetype, keys)
  })
}
