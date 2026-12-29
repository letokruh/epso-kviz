import type { Choice, Question } from './types'
import { makeRng, shuffle } from './rng'

const LETTERS: Choice[] = ['a', 'b', 'c', 'd']

/**
 * The question with its options in another order, the key moved with its text. The order depends
 * on the round's seed and the question, so a repeat cannot be answered by remembering a letter,
 * and a resumed round shows the order it was left in.
 */
export function mixOptions(q: Question, seed: number): Question {
  const from = shuffle(LETTERS, makeRng(seed ^ Math.imul(q.id, 2654435761)))
  return {
    ...q,
    a: q[from[0]],
    b: q[from[1]],
    c: q[from[2]],
    d: q[from[3]],
    correct: LETTERS[from.indexOf(q.correct)],
  }
}
