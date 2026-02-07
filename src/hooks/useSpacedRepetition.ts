import { useMemo } from 'react'
import type { Question, StudyProgress } from '../types'
import { sortByPriority } from '../utils/sr-algorithm'

export function useSpacedRepetition(
  questions: Question[],
  progress: StudyProgress
) {
  const sorted = useMemo(
    () => sortByPriority(questions, progress),
    [questions, progress]
  )

  return sorted
}
