// The last roll's outcome, on a card at the foot of the sheet (components/Outcome): the successes,
// the dice, and what may follow: pushing the roll, the damage after a hit, a critical injury.
// A new outcome replaces the last.

export type Tone = 'success' | 'failure' | 'neutral'

export interface OutcomeAction {
  label: string
  /** Runs the action; the card closes unless it shows another outcome. */
  run: () => unknown
  /** Drawn as the push it is: it costs a Condition. */
  push?: boolean
}

export interface Outcome {
  title: string
  tone: Tone
  /** The dice faces, sixes kept from before a push first. */
  faces?: number[]
  /** How many of `faces` were kept from before the push. */
  kept?: number
  lines?: string[]
  actions?: OutcomeAction[]
  /** A push may add the Advantage, when it is still unused (read by the push actions). */
  advantage?: boolean
}

let next = 0

export const outcome = $state<{ current: (Outcome & { id: number }) | null, advantage: boolean }>({ current: null, advantage: false })

export function show(value: Outcome) {
  next += 1
  outcome.current = { ...value, id: next }
  outcome.advantage = false
}

export function dismiss() {
  outcome.current = null
}
