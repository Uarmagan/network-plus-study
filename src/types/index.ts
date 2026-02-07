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
  // SM-2 fields
  interval: number    // days until next review
  ease: number        // easiness factor (min 1.3)
  dueAt: number       // timestamp when question is due
  lapses: number      // number of times answered wrong after learning
}

export interface StudyProgress {
  questions: Record<string, QuestionProgress>
  studyStreak: number
  lastStudyDate: string | null
  totalSessions: number
}

export type QuizMode = 'topic' | 'domain'

export interface QuizSelection {
  mode: QuizMode
  id: string
  title: string
}

export type AppView = 'home' | 'quiz' | 'progress' | 'import'
