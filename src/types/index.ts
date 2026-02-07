export interface Question {
  id: string
  question: string
  type: 'single' | 'multiple'
  choices: string[]
  correctAnswers: number[]
  explanation: string
  topic: string
  corrected: boolean
  correctionNote: string | null
}

export interface TopicInfo {
  id: string
  title: string
  domain: number
}

export interface DomainInfo {
  id: number
  title: string
  percentage: number
  topics: TopicInfo[]
}

export interface QuestionProgress {
  questionId: string
  timesSeen: number
  timesCorrect: number
  lastSeen: number
}

export interface StudyProgress {
  questions: Record<string, QuestionProgress>
  studyStreak: number
  lastStudyDate: string | null
  totalSessions: number
}

export type AppView = 'home' | 'quiz' | 'progress' | 'import'
