import rawQuestions from '@data/questions.json'
import rawMeta from '@data/meta.json'
import type {
  CategoryName,
  ExamGroup,
  Meta,
  Question,
} from './types'

export const ALL_QUESTIONS = rawQuestions as unknown as Question[]
export const META = rawMeta as unknown as Meta

const BY_ID = new Map<number, Question>(ALL_QUESTIONS.map((q) => [q.id, q]))

export function getQuestion(id: number): Question | undefined {
  return BY_ID.get(id)
}

const TWINS = new Map<number, number[]>()
for (const [a, b] of META.duplicatePairs) {
  TWINS.set(a, [...(TWINS.get(a) ?? []), b])
  TWINS.set(b, [...(TWINS.get(b) ?? []), a])
}

/** True when a question already drawn tests the same fact (`duplicatePairs` in meta.json). */
export function hasTwinIn(id: number, drawn: ReadonlySet<number>): boolean {
  return (TWINS.get(id) ?? []).some((t) => drawn.has(t))
}

export function byCategory(cat: CategoryName): Question[] {
  return ALL_QUESTIONS.filter((q) => q.cat === cat)
}

const GROUP_CATEGORIES: Record<ExamGroup, CategoryName[]> = {
  engineering: ['AI Engineering & Operations'],
  governance: ['AI Act & Governance'],
  policy: ['EU Digital Policy & Strategy'],
}

export function questionsForGroup(group: ExamGroup): Question[] {
  const cats = new Set<CategoryName>(GROUP_CATEGORIES[group])
  return ALL_QUESTIONS.filter((q) => cats.has(q.cat))
}

export const CATEGORY_NAMES: CategoryName[] = META.categories.map((c) => c.name)
