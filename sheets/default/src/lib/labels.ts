// The system's texts (lang/en.json), which come with the first state: main.ts mounts the sheet
// once it has the entity, so these never give keys.

export const { t, label } = EP

/**
 * A text with its `{name}` placeholders filled in: `tf('Sheet.RollingName', { name: 'Stealth' })`.
 * A placeholder without a value stays as written.
 */
export function tf(key: string, values: Record<string, string | number>) {
  return t(key).replace(/\{(\w+)\}/g, (match, name) => (name in values ? String(values[name]) : match))
}

/** A signed number as the book prints bonuses: `+2`, `-1`, `0`. */
export function signed(value: number | undefined | null) {
  const number = value ?? 0
  return number > 0 ? `+${number}` : String(number)
}

/** A test's name: a skill (`Skill.Agility`), Fear or MAGIC (`Test.Fear`), from the Test type. */
export function testName(test: string | undefined) {
  return test ? label('Test', test) : ''
}
