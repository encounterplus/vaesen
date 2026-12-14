// A roll at once, without the dialog: the dice beside a skill. It takes what always counts and the
// bonuses that are on unless they name a situation, and needs one success.
import type { Character } from './character'
import { rollTest } from './actions'
import { label, t } from './labels'
import { quickDice, type TestSpec } from './rules'
import { testLabel } from './roll.svelte'

export function quickRoll(character: Character, spec: TestSpec) {
  const data = character.model.data ?? {}
  return rollTest(character, { spec, label: testLabel(spec, data), dice: quickDice(spec, data, t, label), needed: 1, advantage: false })
}
