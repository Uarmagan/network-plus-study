import type { StudyProgress } from '../types'

const STORAGE_KEY = 'networkplus-progress'

const defaultProgress: StudyProgress = {
  questions: {},
  studyStreak: 0,
  lastStudyDate: null,
  totalSessions: 0,
}

export function loadProgress(): StudyProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...defaultProgress }
    return JSON.parse(raw) as StudyProgress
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
    const parsed = JSON.parse(json) as StudyProgress
    if (parsed.questions && typeof parsed.studyStreak === 'number') {
      saveProgress(parsed)
      return parsed
    }
    return null
  } catch {
    return null
  }
}

export function resetProgress(): void {
  localStorage.removeItem(STORAGE_KEY)
}
