// Copies of library entries on the character. A copy keeps the entry's name, its reference and the
// keys below, never its description: rules text stays in the library (a module), and the sheet
// opens the entry to show it (EP.open).
import type { Character } from './character'
import type { ConditionKind } from './rules'

/** What each copy keeps of its library entry (schemas/character.json, the form's `custom.map`). */
export const copyKeys = {
  talent: ['bonuses'],
  injury: ['kind', 'roll', 'deadly', 'timeLimit', 'effect'],
  item: ['bonus', 'skills', 'effect'],
  weapon: ['category', 'damage', 'range', 'bonus', 'skills'],
  armor: ['protection', 'agilityPenalty'],
  power: ['category', 'resist']
}

/** Lets the user pick entries of a kind in the library and adds a copy of each to a list. */
export async function addFromLibrary(character: Character, path: string, entity: string, keys: string[]) {
  const entries = await EP.pick({ entity, multiple: true }).catch(() => [] as EPEntry[])
  for (const entry of entries) {
    // one at a time: a refused copy reports through the store's error event, the others still go
    await character.embed(path, entry, keys).catch(() => {})
  }
}

/** Lets the user pick the armor worn, in place of the one the character has. */
export async function chooseArmor(character: Character) {
  const entry = await EP.pick({ entity: 'Armor' }).catch(() => null)
  if (entry) {
    await character.embed('data.armor', entry, copyKeys.armor).catch(() => {})
  }
}

/** Lets the user pick an archetype; the character keeps its name (archetypes are linked by name). */
export async function chooseArchetype(character: Character) {
  const entry = await EP.pick({ entity: 'Archetype' }).catch(() => null)
  if (entry) {
    await character.set('data.archetype', entry.name).catch(() => {})
  }
}

/** An archetype's key attribute and key skill, by name; nothing when the library has no such entry. */
export async function archetypeKeys(name: string): Promise<{ attribute?: string, skill?: string, reference?: string }> {
  const { entries } = await EP.query({ entity: 'Archetype', where: { name }, keys: ['data.keyAttribute', 'data.keySkill'], limit: 1 })
    .catch(() => ({ entries: [] as EPEntry[] }))
  const entry = entries[0]
  if (!entry) return {}
  const data = (entry.data ?? {}) as Record<string, unknown>
  return { attribute: data.keyAttribute as string | undefined, skill: data.keySkill as string | undefined, reference: entry.reference }
}

/** The library's critical injury of a kind for a D66 result, if there is one. */
export async function injuryFor(kind: ConditionKind, roll: number): Promise<EPEntry | null> {
  const { entries } = await EP.query({ entity: 'CriticalInjury', where: { 'data.kind': kind, 'data.roll': roll }, limit: 1 })
    .catch(() => ({ entries: [] as EPEntry[] }))
  return entries[0] ?? null
}

/** Opens a copy's library entry. */
export function openEntry(event: MouseEvent, reference?: string) {
  if (!reference) return
  event.preventDefault()
  EP.open(reference)
}
