import type { Attributes, CharacterData, Skill, SkillBonus, Test } from '../../../../cache/schemas/character'

export type { CharacterData, Skill, SkillBonus, Test }

/** The character's store, typed by the model schema's export (`cache/schemas/character.d.ts`). */
export type Character = EPEntityStore<CharacterData>

/** A snapshot of the character. */
export type CharacterSnapshot = EPSnapshot<CharacterData>

/** The character the sheet's address names (`?id=`), or `null` when it names none. */
export const character = EP.entity as Character | null

export type Attribute = keyof Attributes
export type Weapon = NonNullable<CharacterData['weapons']>[number]
export type Gear = NonNullable<CharacterData['personalGear']>[number]
export type Talent = NonNullable<CharacterData['talents']>[number]
export type Injury = NonNullable<CharacterData['criticalInjuries']>[number]
export type Relationship = NonNullable<CharacterData['relationships']>[number]

/**
 * The view's derived values (views/transforms/character.json): each skill's attribute + skill
 * (`pools`), and what Resources give.
 */
export interface CharacterView {
  pools?: Partial<Record<Skill, number>>
  livingStandard?: string
  resourcesBonus?: number
  capital?: number
  capitalLeft?: number
  [key: string]: any
}

export function viewOf(snapshot: CharacterSnapshot): CharacterView {
  return (snapshot.view.data ?? {}) as CharacterView
}
