import { describe, expect, it } from 'vitest'
// @ts-expect-error plain script without types
import { checkDraft } from '../../scripts/check-drafts.mjs'

const good = {
  id: 1,
  q: 'A vector index ranks documents by dot product. Which change leaves the order the same?',
  options: ['scaling each query to unit length', 'scaling each document to unit length', 'rounding each vector to 8-bit values', 'ranking by Euclidean distance instead'],
  correct: 0,
  basis: 'Each score is divided by the same positive number.',
  why: ['a', 'b', 'c', 'd'],
}
const faults = (change: object): string => checkDraft({ ...good, ...change }).join('; ')

describe('wording check for new questions', () => {
  it('passes a sound draft', () => expect(faults({})).toBe(''))
  it('refuses a key without a basis', () => expect(faults({ basis: ' ' })).toMatch(/no basis/))
  it('refuses a question of opinion', () => expect(faults({ q: 'What is the best change?' })).toMatch(/opinion/))
  it('refuses a key that stands out', () => {
    const [, b, c, d] = good.options
    expect(faults({ options: [good.options[0].repeat(2), b, c, d] })).toMatch(/times the length/)
    expect(faults({ options: ['it may change the order a little', b, c, d] })).toMatch(/hedging/)
    expect(faults({ options: [good.options[0], 'never rounding any stored vector', 'always rounding each vector', d] })).toMatch(/absolute/)
    expect(faults({ options: ['keeping the product as it is now', b, c, d] })).toMatch(/repeats the stem: product/)
  })
})
