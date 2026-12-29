import { describe, it, expect } from 'vitest'
import { ALL_QUESTIONS, META } from './questions'
import { mixOptions } from './options'
import { createSession, answerCurrent } from './session'
import { restoreRound, sanitizeRound, snapshotRound } from './round'
import { buildExam } from './exam'
import { buildLesson } from './lesson'
import { emptyProgress } from './progress'
import { makeRng } from './rng'

const LETTERS = ['a', 'b', 'c', 'd'] as const

describe('mixed option order', () => {
  it('keeps the four texts and moves the key with its text', () => {
    for (const q of ALL_QUESTIONS) {
      const m = mixOptions(q, 7)
      expect(LETTERS.map((k) => m[k]).sort()).toEqual(LETTERS.map((k) => q[k]).sort())
      expect(m[m.correct]).toBe(q[q.correct])
    }
  })

  it('puts the key of one question on every letter across rounds, about evenly', () => {
    const n = { a: 0, b: 0, c: 0, d: 0 }
    for (let seed = 1; seed <= 400; seed++) n[mixOptions(ALL_QUESTIONS[0], seed).correct]++
    for (const k of LETTERS) expect(n[k]).toBeGreaterThan(60)
  })

  it('resumes an unfinished round in the order it was shown', () => {
    const s = createSession(ALL_QUESTIONS.slice(0, 5), 99)
    const answered = answerCurrent(s, s.questions[0].correct)
    const snap = sanitizeRound(JSON.parse(JSON.stringify(snapshotRound('lesson', answered))))!
    const back = restoreRound(snap)!
    expect(back.questions).toEqual(s.questions)
    expect(back.records[0].correct).toBe(true)
  })

  it('still reads a round saved before orders were mixed', () => {
    const q = ALL_QUESTIONS[0]
    const old = { v: 1, mode: 'lesson', ids: [q.id, ALL_QUESTIONS[1].id], answers: [{ id: q.id, choice: q.correct }] }
    const back = restoreRound(sanitizeRound(old)!)!
    expect(back.questions[0]).toEqual(q)
    expect(back.records[0].correct).toBe(true)
  })
})

describe('questions that test the same fact', () => {
  const clash = (ids: Set<number>) => META.duplicatePairs.filter(([a, b]) => ids.has(a) && ids.has(b))
  it('are declared, and point at real questions', () => {
    const ids = new Set(ALL_QUESTIONS.map((q) => q.id))
    expect(META.duplicatePairs.length).toBeGreaterThan(0)
    for (const [a, b] of META.duplicatePairs) expect(ids.has(a) && ids.has(b) && a !== b).toBe(true)
  })
  it('do not meet in one exam or one lesson', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const exam = buildExam(makeRng(seed))
      expect(exam).toHaveLength(30)
      expect(clash(new Set(exam.map((q) => q.id)))).toEqual([])
      const lesson = buildLesson(emptyProgress(), makeRng(seed))
      expect(lesson).toHaveLength(12)
      expect(clash(new Set(lesson.map((q) => q.id)))).toEqual([])
    }
  })
})
