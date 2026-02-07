import type { Question, QuestionProgress, StudyProgress } from '../types'

export function getQuestionPriority(progress: QuestionProgress | undefined): number {
  if (!progress || progress.timesSeen === 0) return 0.5

  const accuracy = progress.timesCorrect / progress.timesSeen
  const recencyBonus = getRecencyBonus(progress.lastSeen)

  // Lower accuracy = higher priority, recent = slightly lower priority
  return (1 - accuracy) * 0.7 + recencyBonus * 0.3
}

function getRecencyBonus(lastSeen: number): number {
  const hoursSince = (Date.now() - lastSeen) / (1000 * 60 * 60)
  if (hoursSince < 1) return 0.1
  if (hoursSince < 24) return 0.3
  if (hoursSince < 72) return 0.6
  return 0.9
}

export function sortByPriority(
  questions: Question[],
  studyProgress: StudyProgress
): Question[] {
  return [...questions].sort((a, b) => {
    const priorityA = getQuestionPriority(studyProgress.questions[a.id])
    const priorityB = getQuestionPriority(studyProgress.questions[b.id])
    return priorityB - priorityA
  })
}

export function recordAnswer(
  progress: StudyProgress,
  questionId: string,
  correct: boolean
): StudyProgress {
  const existing = progress.questions[questionId]
  const today = new Date().toISOString().split('T')[0]

  let streak = progress.studyStreak
  if (progress.lastStudyDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
    streak = progress.lastStudyDate === yesterday ? streak + 1 : 1
  }

  const isNewSession = progress.lastStudyDate !== today

  return {
    ...progress,
    studyStreak: streak,
    lastStudyDate: today,
    totalSessions: progress.totalSessions + (isNewSession ? 1 : 0),
    questions: {
      ...progress.questions,
      [questionId]: {
        questionId,
        timesSeen: (existing?.timesSeen ?? 0) + 1,
        timesCorrect: (existing?.timesCorrect ?? 0) + (correct ? 1 : 0),
        lastSeen: Date.now(),
      },
    },
  }
}
