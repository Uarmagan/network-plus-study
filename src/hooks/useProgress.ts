import { useState, useCallback } from 'react'
import type { StudyProgress } from '../types'
import { loadProgress, saveProgress } from '../utils/storage'
import { recordAnswer } from '../utils/sr-algorithm'

export function useProgress() {
  const [progress, setProgress] = useState<StudyProgress>(loadProgress)

  const answer = useCallback((questionId: string, correct: boolean) => {
    setProgress((prev) => {
      const next = recordAnswer(prev, questionId, correct)
      saveProgress(next)
      return next
    })
  }, [])

  const reset = useCallback(() => {
    const fresh: StudyProgress = {
      questions: {},
      studyStreak: 0,
      lastStudyDate: null,
      totalSessions: 0,
    }
    saveProgress(fresh)
    setProgress(fresh)
  }, [])

  const reload = useCallback(() => {
    setProgress(loadProgress())
  }, [])

  return { progress, answer, reset, reload }
}
