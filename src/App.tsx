import { useState, useCallback } from 'react'
import type { AppView, QuizSelection } from './types'
import { sampleQuestions } from './data/sample-questions'
import { pdfQuestions } from './data/pdf-questions'
import { useProgress } from './hooks/useProgress'
import { Layout } from './components/Layout'
import { TopicList } from './components/TopicList'
import { Quiz } from './components/Quiz'
import { ProgressDashboard } from './components/ProgressDashboard'
import { ImportPage } from './components/ImportPage'

// Combine sample + PDF questions
const allQuestions = [...sampleQuestions, ...pdfQuestions]

export default function App() {
  const [view, setView] = useState<AppView>('home')
  const [quizSelection, setQuizSelection] = useState<QuizSelection | null>(null)
  const { progress, answer, reset, reload } = useProgress()

  const handleSelectTopic = useCallback((topicId: string, topicTitle: string) => {
    setQuizSelection({ mode: 'topic', id: topicId, title: topicTitle })
    setView('quiz')
  }, [])

  const handleSelectDomain = useCallback((domainId: string, domainTitle: string) => {
    setQuizSelection({ mode: 'domain', id: domainId, title: domainTitle })
    setView('quiz')
  }, [])

  const handleExitQuiz = useCallback(() => {
    setQuizSelection(null)
    setView('home')
  }, [])

  const handleNavigate = useCallback((newView: AppView) => {
    if (newView !== 'quiz') {
      setQuizSelection(null)
    }
    setView(newView)
  }, [])

  return (
    <Layout currentView={view} onNavigate={handleNavigate}>
      {view === 'home' && (
        <TopicList
          progress={progress}
          questions={allQuestions}
          onSelectTopic={handleSelectTopic}
          onSelectDomain={handleSelectDomain}
        />
      )}
      {view === 'quiz' && quizSelection && (
        <Quiz
          mode={quizSelection.mode}
          selectionId={quizSelection.id}
          selectionTitle={quizSelection.title}
          questions={allQuestions}
          progress={progress}
          onAnswer={answer}
          onExit={handleExitQuiz}
        />
      )}
      {view === 'progress' && (
        <ProgressDashboard
          progress={progress}
          questions={allQuestions}
          onReset={reset}
          onReload={reload}
        />
      )}
      {view === 'import' && <ImportPage />}
    </Layout>
  )
}
