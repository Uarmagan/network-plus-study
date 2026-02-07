import { useState, useCallback } from 'react'
import type { AppView } from './types'
import { sampleQuestions } from './data/sample-questions'
import { useProgress } from './hooks/useProgress'
import { Layout } from './components/Layout'
import { TopicList } from './components/TopicList'
import { Quiz } from './components/Quiz'
import { ProgressDashboard } from './components/ProgressDashboard'
import { ImportPage } from './components/ImportPage'

export default function App() {
  const [view, setView] = useState<AppView>('home')
  const [quizTopic, setQuizTopic] = useState<{ id: string; title: string } | null>(null)
  const { progress, answer, reset, reload } = useProgress()

  const handleSelectTopic = useCallback((topicId: string, topicTitle: string) => {
    setQuizTopic({ id: topicId, title: topicTitle })
    setView('quiz')
  }, [])

  const handleExitQuiz = useCallback(() => {
    setQuizTopic(null)
    setView('home')
  }, [])

  const handleNavigate = useCallback((newView: AppView) => {
    if (newView !== 'quiz') {
      setQuizTopic(null)
    }
    setView(newView)
  }, [])

  return (
    <Layout currentView={view} onNavigate={handleNavigate}>
      {view === 'home' && (
        <TopicList
          progress={progress}
          questions={sampleQuestions}
          onSelectTopic={handleSelectTopic}
        />
      )}
      {view === 'quiz' && quizTopic && (
        <Quiz
          topicId={quizTopic.id}
          topicTitle={quizTopic.title}
          questions={sampleQuestions}
          progress={progress}
          onAnswer={answer}
          onExit={handleExitQuiz}
        />
      )}
      {view === 'progress' && (
        <ProgressDashboard
          progress={progress}
          questions={sampleQuestions}
          onReset={reset}
          onReload={reload}
        />
      )}
      {view === 'import' && <ImportPage />}
    </Layout>
  )
}
