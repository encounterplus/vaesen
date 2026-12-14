// The roll dialog (components/RollDialog): open while a test waits to be rolled.
import type { CharacterData } from './character'
import { label, t } from './labels'
import { weaponOf, type TestSpec } from './rules'

export const rollDialog = $state<{ spec: TestSpec | null }>({ spec: null })

export function openRoll(spec: TestSpec) {
  rollDialog.spec = spec
}

export function closeRoll() {
  rollDialog.spec = null
}

/** What a test is called in the roll log and on the outcome card. */
export function testLabel(spec: TestSpec, data: CharacterData) {
  switch (spec.kind) {
    case 'skill': return label('Skill', spec.skill)
    case 'attribute': return label('Attribute', spec.attribute)
    case 'attack': return weaponOf(data, spec.weaponId)?.name || t('Common.Attack')
    case 'fear': return t('Test.FearTest')
    case 'magic': return t('Test.Magic')
    case 'resources': return t('Common.Resources')
    case 'protection': return data.armor?.name ? `${data.armor.name}: ${t('Common.Protection')}` : t('Common.Protection')
  }
}
