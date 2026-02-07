import type { Question, QuestionProgress, StudyProgress } from '../types'

// ── SM-2 Constants ──────────────────────────────────────────────────
const DEFAULT_EASE = 2.5
const MIN_EASE = 1.3
const INITIAL_INTERVAL = 1 // 1 day
const DAY_MS = 86_400_000

// ── Local date helpers (Fix #2: use local time, not UTC) ────────────
function localDateString(ts?: number): string {
  const d = ts ? new Date(ts) : new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function yesterdayLocalDateString(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// ── SM-2 core ───────────────────────────────────────────────────────
/**
 * quality: 0-5 rating. We map boolean → 5 (correct) or 1 (wrong).
 * Returns updated interval + ease.
 */
function sm2(prev: QuestionProgress | undefined, correct: boolean, now: number): Partial<QuestionProgress> {
  const quality = correct ? 5 : 1
  const oldEase = prev?.ease ?? DEFAULT_EASE
  const oldInterval = prev?.interval ?? 0
  const lapses = prev?.lapses ?? 0

  // New ease factor: EF' = EF + (0.1 - (5-q)*(0.08 + (5-q)*0.02))
  let newEase = oldEase + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  if (newEase < MIN_EASE) newEase = MIN_EASE

  let newInterval: number
  let newLapses = lapses

  if (!correct) {
    // Reset to 1 day on failure
    newInterval = INITIAL_INTERVAL
    newLapses = lapses + 1
  } else if (oldInterval === 0) {
    // First correct answer
    newInterval = INITIAL_INTERVAL
  } else if (oldInterval === 1) {
    // Second correct in a row
    newInterval = 6
  } else {
    // Subsequent correct answers
    newInterval = Math.round(oldInterval * newEase)
  }

  return {
    interval: newInterval,
    ease: Math.round(newEase * 100) / 100,
    dueAt: now + newInterval * DAY_MS,
    lapses: newLapses,
  }
}

// ── Sort by due date (Fix #6: pass `now` once) ─────────────────────
export function sortByPriority(
  questions: Question[],
  studyProgress: StudyProgress
): Question[] {
  const now = Date.now()
  return [...questions].sort((a, b) => {
    const pa = studyProgress.questions[a.id]
    const pb = studyProgress.questions[b.id]
    // Unseen questions first (dueAt 0 or missing)
    const dueA = pa?.dueAt ?? 0
    const dueB = pb?.dueAt ?? 0
    // Both unseen → preserve original order
    if (dueA === 0 && dueB === 0) return 0
    // Unseen items interleave at the front
    if (dueA === 0) return -1
    if (dueB === 0) return 1
    // Both seen → overdue first (smaller dueAt = more overdue)
    // If both overdue, most overdue first. If both future, closest first.
    const overdueA = now - dueA
    const overdueB = now - dueB
    return overdueB - overdueA
  })
}

// ── Record an answer ────────────────────────────────────────────────
export function recordAnswer(
  progress: StudyProgress,
  questionId: string,
  correct: boolean
): StudyProgress {
  const now = Date.now()
  const existing = progress.questions[questionId]
  const today = localDateString()

  let streak = progress.studyStreak
  if (progress.lastStudyDate !== today) {
    const yesterday = yesterdayLocalDateString()
    streak = progress.lastStudyDate === yesterday ? streak + 1 : 1
  }

  const isNewSession = progress.lastStudyDate !== today
  const sm2Updates = sm2(existing, correct, now)

  return {
    ...progress,
    studyStreak: streak,
    lastStudyDate: today,
    totalSessions: progress.totalSessions + (isNewSession ? 1 : 0),
    questions: {
      ...progress.questions,
      [questionId]: {
        questionId,
        timesSeen: safeNum(existing?.timesSeen) + 1,
        timesCorrect: safeNum(existing?.timesCorrect) + (correct ? 1 : 0),
        lastSeen: now,
        interval: sm2Updates.interval ?? INITIAL_INTERVAL,
        ease: sm2Updates.ease ?? DEFAULT_EASE,
        dueAt: sm2Updates.dueAt ?? now + INITIAL_INTERVAL * DAY_MS,
        lapses: sm2Updates.lapses ?? 0,
      },
    },
  }
}

// ── NaN guard (Fix #3) ──────────────────────────────────────────────
function safeNum(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && !Number.isNaN(val)) return val
  return fallback
}
