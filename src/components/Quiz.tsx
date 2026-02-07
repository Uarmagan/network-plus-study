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
      <div className="text-center py-20 animate-fade-in">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-surface-raised border border-border-subtle flex items-center justify-center">
          <span className="text-4xl">📭</span>
        </div>
        <p className="text-text-secondary text-lg mb-2 font-medium">
          No questions yet
        </p>
        <p className="text-text-muted text-sm mb-8">
          This {mode === 'domain' ? 'domain' : 'topic'} doesn't have any questions available.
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
    const missed = sessionTotal - sessionCorrect

    return (
      <div className="text-center py-12 animate-fade-in">
        {/* Result icon */}
        <div className={`w-20 h-20 mx-auto mb-6 rounded-2xl border flex items-center justify-center ${
          accuracy >= 80
            ? 'bg-success/10 border-success/20 glow-green'
            : accuracy >= 50
              ? 'bg-warning/10 border-warning/20 glow-amber'
              : 'bg-danger/10 border-danger/20 glow-red'
        }`}>
          <span className="text-4xl">
            {accuracy >= 80 ? '🏆' : accuracy >= 50 ? '💪' : '📖'}
          </span>
        </div>

        <h2 className="font-display text-2xl font-bold text-text-primary mb-1 tracking-tight">
          Quiz Complete
        </h2>
        <p className="font-mono text-xs text-text-muted mb-8 tracking-wider uppercase">{summary}</p>

        {/* Stats row */}
        <div className="inline-flex items-center gap-0 bg-surface-raised rounded-2xl border border-border-subtle overflow-hidden mb-8">
          <div className="px-6 py-5 text-center">
            <p className={`font-display text-3xl font-bold ${
              accuracy >= 80 ? 'text-success' : accuracy >= 50 ? 'text-warning' : 'text-danger'
            }`}>
              {accuracy}%
            </p>
            <p className="font-mono text-[10px] text-text-muted tracking-wider uppercase mt-1">Accuracy</p>
          </div>
          <div className="w-px h-14 bg-border-subtle" />
          <div className="px-6 py-5 text-center">
            <p className="font-display text-3xl font-bold text-success">{sessionCorrect}</p>
            <p className="font-mono text-[10px] text-text-muted tracking-wider uppercase mt-1">Correct</p>
          </div>
          <div className="w-px h-14 bg-border-subtle" />
          <div className="px-6 py-5 text-center">
            <p className="font-display text-3xl font-bold text-danger">{missed}</p>
            <p className="font-mono text-[10px] text-text-muted tracking-wider uppercase mt-1">Missed</p>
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
            className="px-6 py-3 bg-surface-overlay text-text-secondary rounded-xl font-semibold hover:bg-surface-raised hover:text-text-primary transition-colors border border-border-subtle"
          >
            Back to Topics
          </button>
        </div>

        {accuracy >= 80 && (
          <p className="mt-8 font-mono text-xs text-success tracking-wider">
            &#9733; Excellent — you're mastering this {mode === 'domain' ? 'domain' : 'topic'}.
          </p>
        )}
        {accuracy < 50 && (
          <p className="mt-8 font-mono text-xs text-warning tracking-wider">
            &#9998; Wrong answers boost spaced repetition priority. Keep going.
          </p>
        )}
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={onExit}
          className="group text-sm text-text-muted hover:text-text-primary transition-colors flex items-center gap-1.5"
        >
          <span className="group-hover:-translate-x-0.5 transition-transform">&#8592;</span>
          <span>Back</span>
        </button>
        <h2 className="font-mono text-xs text-text-muted truncate ml-4 tracking-wider">
          {summary}
        </h2>
        {sessionTotal > 0 && (
          <span className="font-mono text-xs px-2.5 py-1 rounded-lg border border-border-subtle bg-surface-raised">
            <span className="text-success">{sessionCorrect}</span>
            <span className="text-text-muted/50 mx-0.5">/</span>
            <span className="text-text-muted">{sessionTotal}</span>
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
