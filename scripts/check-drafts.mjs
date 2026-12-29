// Wording check for new questions, before a second author answers them without the key.
//   node scripts/check-drafts.mjs drafts.json
// A draft: { id, q, options: [4], correct: 0-3, basis, why: [4] }. `basis` is what makes the key
// right: a source, a calculation or a fact in the stem. EPSO cancels questions without one
// demonstrable answer, so "which is best" without a stated criterion is refused here too.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const ABSOLUTE = /\b(always|never|only|all|every|any|none|must|entirely|completely)\b/i
const HEDGE = /\b(may|might|can|could|usually|typically|generally|often|likely)\b/i
const OPINION = /\b(best|strongest|ideal|optimal|most (?:appropriate|suitable|sensible|effective|useful|important|defensible))\b/i
const words = (s) => new Set(s.toLowerCase().match(/[a-z]{5,}/g) ?? [])

/** @returns {string[]} the faults found, empty when the wording passes */
export function checkDraft(d) {
  if (d.options?.length !== 4 || new Set(d.options).size !== 4) return ['needs four different options']
  if (!(d.correct in d.options)) return ['needs a key']
  const key = d.options[d.correct]
  const wrong = d.options.filter((_, i) => i !== d.correct)
  const faults = []
  if (!d.basis?.trim()) faults.push('no basis for the key')
  if (d.why?.length !== 4 || d.why.some((w) => !w?.trim())) faults.push('needs a reason for each option')
  const opinion = d.q.match(OPINION)
  if (opinion) faults.push(`"${opinion[0]}" asks for an opinion; name the criterion`)
  const mean = wrong.reduce((n, o) => n + o.length, 0) / 3
  // Bare figures differ by a digit or two; length says nothing there.
  if (mean > 15 && (key.length / mean < 0.75 || key.length / mean > 1.35))
    faults.push(`key is ${(key.length / mean).toFixed(2)} times the length of the others`)
  if (!ABSOLUTE.test(key) && wrong.filter((o) => ABSOLUTE.test(o)).length >= 2)
    faults.push('absolute words in the wrong options only')
  if (HEDGE.test(key) && !wrong.some((o) => HEDGE.test(o))) faults.push('hedging word in the key only')
  const stem = words(d.q)
  const elsewhere = words(wrong.join(' '))
  const echo = [...words(key)].filter((w) => stem.has(w) && !elsewhere.has(w))
  if (echo.length) faults.push(`key alone repeats the stem: ${echo.join(', ')}`)
  return faults
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const drafts = JSON.parse(readFileSync(process.argv[2], 'utf8'))
  let bad = 0
  for (const d of drafts) for (const f of checkDraft(d)) { bad++; console.log(`${d.id}: ${f}`) }
  console.log(`${drafts.length} drafts, ${bad} faults`)
  process.exit(bad ? 1 : 0)
}
