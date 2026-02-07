import { useState, useMemo, useCallback } from 'react'
import type { Question, StudyProgress, QuizMode } from '../types'
import { useSpacedRepetition } from '../hooks/useSpacedRepetition'
import { QuestionCard } from './QuestionCard'

interface QuizProps {
  mode: QuizMode
  selectionId: string
  selectionTitle: string
  questions: Question[]
  progress: StudyProgress
  onAnswer: (questionId: string, correct: boolean) => void
  onExit: () => void
}

export function Quiz({
  mode,
  selectionId,
  selectionTitle,
  questions,
  progress,
  onAnswer,
  onExit,
}: QuizProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [sessionCorrect, setSessionCorrect] = useState(0)
  const [sessionTotal, setSessionTotal] = useState(0)
  const [finished, setFinished] = useState(false)

  // Fix #1: exact topic match vs domain prefix match
  const selectedQuestions = useMemo(() => {
    if (mode === 'domain') {
      const prefix = `${selectionId}.`
      return questions.filter((q) => q.topic.startsWith(prefix))
    }
    return questions.filter((q) => q.topic === selectionId)
  }, [questions, mode, selectionId])

  const sorted = useSpacedRepetition(selectedQuestions, progress)
  const label = mode === 'domain' ? `Domain ${selectionId}` : selectionId
  const summary = `${label} — ${selectionTitle}`

  const handleAnswer = useCallback(
    (correct: boolean) => {
      if (!sorted[currentIndex]) return
      onAnswer(sorted[currentIndex].id, correct)
      setSessionTotal((p) => p + 1)
      if (correct) setSessionCorrect((p) => p + 1)
    },
    [currentIndex, sorted, onAnswer]
  )

  const handleNext = useCallback(() => {
    if (currentIndex + 1 >= sorted.length) {
      setFinished(true)
    } else {
      setCurrentIndex((i) => i + 1)
    }
  }, [currentIndex, sorted.length])

  if (sorted.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-6xl mb-4">📭</p>
        <p className="text-gray-400 text-lg mb-6">
          No questions available for this {mode === 'domain' ? 'domain' : 'topic'} yet.
        </p>
        <button
          onClick={onExit}
          className="px-6 py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-500 transition-colors"
        >
          Back to Topics
        </button>
      </div>
    )
  }

  if (finished) {
    const accuracy = sessionTotal > 0 ? Math.round((sessionCorrect / sessionTotal) * 100) : 0
    return (
      <div className="text-center py-12 animate-fade-in">
        <p className="text-6xl mb-4">
          {accuracy >= 80 ? '🏆' : accuracy >= 50 ? '💪' : '📖'}
        </p>
        <h2 className="text-2xl font-bold text-white mb-2">Quiz Complete!</h2>
        <p className="text-gray-400 mb-6">{summary}</p>
        <div className="inline-flex items-center gap-8 bg-gray-900 rounded-2xl p-6 mb-8">
          <div className="text-center">
            <p className="text-3xl font-bold text-white">{accuracy}%</p>
            <p className="text-xs text-gray-400">Accuracy</p>
          </div>
          <div className="w-px h-12 bg-gray-700" />
          <div className="text-center">
            <p className="text-3xl font-bold text-green-400">{sessionCorrect}</p>
            <p className="text-xs text-gray-400">Correct</p>
          </div>
          <div className="w-px h-12 bg-gray-700" />
          <div className="text-center">
            <p className="text-3xl font-bold text-red-400">
              {sessionTotal - sessionCorrect}
            </p>
            <p className="text-xs text-gray-400">Missed</p>
          </div>
        </div>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => {
              setCurrentIndex(0)
              setSessionCorrect(0)
              setSessionTotal(0)
              setFinished(false)
            }}
            className="px-6 py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-500 transition-colors"
          >
            Retry {mode === 'domain' ? 'Domain' : 'Topic'}
          </button>
          <button
            onClick={onExit}
            className="px-6 py-3 bg-gray-800 text-gray-300 rounded-xl font-semibold hover:bg-gray-700 transition-colors"
          >
            Back to Topics
          </button>
        </div>
        {accuracy >= 80 && (
          <p className="mt-6 text-sm text-green-400">
            🎯 Excellent! You're mastering this {mode === 'domain' ? 'domain' : 'topic'}.
          </p>
        )}
        {accuracy < 50 && (
          <p className="mt-6 text-sm text-amber-400">
            💡 Don't worry — wrong answers help spaced repetition prioritize what you need most.
          </p>
        )}
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onExit}
          className="text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-1"
        >
          ← Back
        </button>
        <h2 className="text-sm font-medium text-gray-400 truncate ml-4">
          {summary}
        </h2>
        {sessionTotal > 0 && (
          <span className="text-xs bg-gray-800 text-gray-400 px-2 py-1 rounded-lg">
            {sessionCorrect}/{sessionTotal}
          </span>
        )}
      </div>
      <QuestionCard
        question={sorted[currentIndex]}
        questionNumber={currentIndex + 1}
        totalQuestions={sorted.length}
        onAnswer={handleAnswer}
        onNext={handleNext}
      />
    </div>
  )
}
