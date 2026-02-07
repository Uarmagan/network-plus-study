import type { QuestionProgress, StudyProgress } from '../types'

const STORAGE_KEY = 'networkplus-progress'

const defaultProgress: StudyProgress = {
  questions: {},
  studyStreak: 0,
  lastStudyDate: null,
  totalSessions: 0,
}

// ── Validation helpers (Fix #3) ─────────────────────────────────────
function safeNum(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && !Number.isNaN(val) && Number.isFinite(val)) return val
  return fallback
}

function sanitizeQuestionProgress(raw: Record<string, unknown>, id: string): QuestionProgress {
  return {
    questionId: typeof raw.questionId === 'string' ? raw.questionId : id,
    timesSeen: safeNum(raw.timesSeen),
    timesCorrect: safeNum(raw.timesCorrect),
    lastSeen: safeNum(raw.lastSeen),
    // SM-2 fields with migration defaults
    interval: safeNum(raw.interval, 0),
    ease: safeNum(raw.ease, 2.5),
    dueAt: safeNum(raw.dueAt, 0),
    lapses: safeNum(raw.lapses, 0),
  }
}

function sanitizeProgress(raw: unknown): StudyProgress {
  if (!raw || typeof raw !== 'object') return { ...defaultProgress }
  const obj = raw as Record<string, unknown>

  const questions: Record<string, QuestionProgress> = {}
  if (obj.questions && typeof obj.questions === 'object') {
    for (const [id, val] of Object.entries(obj.questions as Record<string, unknown>)) {
      if (val && typeof val === 'object') {
        questions[id] = sanitizeQuestionProgress(val as Record<string, unknown>, id)
      }
    }
  }

  return {
    questions,
    studyStreak: safeNum(obj.studyStreak),
    lastStudyDate: typeof obj.lastStudyDate === 'string' ? obj.lastStudyDate : null,
    totalSessions: safeNum(obj.totalSessions),
  }
}

// ── Public API ──────────────────────────────────────────────────────
export function loadProgress(): StudyProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...defaultProgress }
    const parsed = JSON.parse(raw)
    return sanitizeProgress(parsed)
  } catch {
    return { ...defaultProgress }
  }
}

export function saveProgress(progress: StudyProgress): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
}

export function exportProgress(): string {
  const progress = loadProgress()
  return JSON.stringify(progress, null, 2)
}

export function importProgress(json: string): StudyProgress | null {
  try {
    const parsed = JSON.parse(json)
    const sanitized = sanitizeProgress(parsed)
    // Must have at least a valid questions object
    if (sanitized.questions && typeof sanitized.questions === 'object') {
      saveProgress(sanitized)
      return sanitized
    }
    return null
  } catch {
    return null
  }
}

export function resetProgress(): void {
  localStorage.removeItem(STORAGE_KEY)
}
