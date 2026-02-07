import { useState, useEffect, useCallback } from 'react'
import type { Question } from '../types'

interface QuestionCardProps {
  question: Question
  questionNumber: number
  totalQuestions: number
  onAnswer: (correct: boolean) => void
  onNext: () => void
}

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  onAnswer,
  onNext,
}: QuestionCardProps) {
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [submitted, setSubmitted] = useState(false)

  const isCorrect =
    submitted &&
    question.correctAnswers.length === selected.size &&
    question.correctAnswers.every((a) => selected.has(a))

  const handleToggle = useCallback(
    (index: number) => {
      if (submitted) return
      setSelected((prev) => {
        const next = new Set(prev)
        if (question.type === 'single') {
          return new Set([index])
        }
        if (next.has(index)) {
          next.delete(index)
        } else {
          next.add(index)
        }
        return next
      })
    },
    [submitted, question.type]
  )

  const handleSubmit = useCallback(() => {
    if (selected.size === 0 || submitted) return
    setSubmitted(true)
    const correct =
      question.correctAnswers.length === selected.size &&
      question.correctAnswers.every((a) => selected.has(a))
    onAnswer(correct)
  }, [selected, submitted, question.correctAnswers, onAnswer])

  // Keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return

      if (!submitted) {
        const num = parseInt(e.key)
        if (num >= 1 && num <= question.choices.length) {
          handleToggle(num - 1)
          return
        }
        if (e.key === 'Enter' && selected.size > 0) {
          handleSubmit()
          return
        }
      } else {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onNext()
          return
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [submitted, selected, question.choices.length, handleToggle, handleSubmit, onNext])

  // Reset state when question changes
  useEffect(() => {
    setSelected(new Set())
    setSubmitted(false)
  }, [question.id])

  const getChoiceStyle = (index: number) => {
    if (!submitted) {
      return selected.has(index)
        ? 'border-brand-500 bg-brand-500/10 text-white'
        : 'border-gray-700 bg-gray-900 text-gray-300 hover:border-gray-500 hover:bg-gray-800'
    }
    const isCorrectChoice = question.correctAnswers.includes(index)
    const wasSelected = selected.has(index)
    if (isCorrectChoice) return 'border-green-500 bg-green-500/10 text-green-300'
    if (wasSelected && !isCorrectChoice)
      return 'border-red-500 bg-red-500/10 text-red-300'
    return 'border-gray-800 bg-gray-900/50 text-gray-500'
  }

  return (
    <div className="animate-fade-in">
      {/* Progress bar */}
      <div className="flex items-center justify-between mb-4 text-sm text-gray-400">
        <span>
          Question {questionNumber} of {totalQuestions}
        </span>
        <span className="text-xs bg-gray-800 px-2 py-1 rounded">
          {question.type === 'multiple' ? 'Select all that apply' : 'Single answer'}
        </span>
      </div>
      <div className="w-full bg-gray-800 rounded-full h-1.5 mb-6">
        <div
          className="bg-brand-500 h-1.5 rounded-full transition-all duration-300"
          style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
        />
      </div>

      {/* Question */}
      <h2 className="text-lg sm:text-xl font-semibold text-white mb-6 leading-relaxed">
        {question.question}
      </h2>

      {/* Choices */}
      <div className="space-y-3 mb-6">
        {question.choices.map((choice, index) => (
          <button
            key={index}
            onClick={() => handleToggle(index)}
            disabled={submitted}
            className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-start gap-3 ${getChoiceStyle(index)} ${!submitted ? 'cursor-pointer active:scale-[0.98]' : ''}`}
          >
            <span className="flex-shrink-0 w-7 h-7 rounded-lg bg-gray-800 flex items-center justify-center text-xs font-bold text-gray-400 mt-0.5">
              {index + 1}
            </span>
            <span className="flex-1 text-sm sm:text-base">{choice}</span>
            {submitted && question.correctAnswers.includes(index) && (
              <span className="text-green-400 flex-shrink-0 mt-0.5">✓</span>
            )}
            {submitted &&
              selected.has(index) &&
              !question.correctAnswers.includes(index) && (
                <span className="text-red-400 flex-shrink-0 mt-0.5">✗</span>
              )}
          </button>
        ))}
      </div>

      {/* Submit / Result */}
      {!submitted ? (
        <button
          onClick={handleSubmit}
          disabled={selected.size === 0}
          className="w-full py-3 px-6 rounded-xl font-semibold transition-all duration-200 bg-brand-600 text-white hover:bg-brand-500 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Submit Answer
          <span className="text-xs ml-2 opacity-60">↵</span>
        </button>
      ) : (
        <div className={`rounded-xl p-5 mb-4 ${isCorrect ? 'bg-green-950/50 border border-green-800' : 'bg-red-950/50 border border-red-800'}`}>
          <div className={`flex items-center gap-2 mb-3 font-bold text-lg ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>
            {isCorrect ? (
              <>
                <span className={submitted ? 'animate-pulse-success' : ''}>✓</span> Correct!
              </>
            ) : (
              <>
                <span className={submitted ? 'animate-shake' : ''}>✗</span> Incorrect
              </>
            )}
          </div>
          <p className="text-gray-300 text-sm leading-relaxed">
            {question.explanation}
          </p>
          {question.corrected && question.correctionNote && (
            <p className="mt-3 text-xs text-amber-400 bg-amber-950/30 p-2 rounded-lg">
              📝 AI Correction: {question.correctionNote}
            </p>
          )}
          <button
            onClick={onNext}
            className="mt-4 w-full py-3 px-6 rounded-xl font-semibold bg-brand-600 text-white hover:bg-brand-500 transition-colors"
          >
            Next Question
            <span className="text-xs ml-2 opacity-60">↵</span>
          </button>
        </div>
      )}

      {/* Keyboard hint */}
      <p className="text-center text-xs text-gray-600 mt-4 hidden sm:block">
        Press 1-{question.choices.length} to select · Enter to{' '}
        {submitted ? 'continue' : 'submit'}
      </p>
    </div>
  )
}
