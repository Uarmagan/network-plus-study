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

  const choiceLabels = ['A', 'B', 'C', 'D', 'E', 'F']

  const getChoiceStyle = (index: number) => {
    if (!submitted) {
      return selected.has(index)
        ? 'border-brand-500/60 bg-brand-500/8 text-text-primary ring-1 ring-brand-500/20'
        : 'border-border-default bg-surface-raised text-text-secondary hover:border-brand-500/30 hover:bg-surface-overlay hover:text-text-primary'
    }
    const isCorrectChoice = question.correctAnswers.includes(index)
    const wasSelected = selected.has(index)
    if (isCorrectChoice) return 'border-success/50 bg-success/8 text-success ring-1 ring-success/20'
    if (wasSelected && !isCorrectChoice)
      return 'border-danger/50 bg-danger/8 text-danger ring-1 ring-danger/20'
    return 'border-border-subtle bg-surface/50 text-text-muted'
  }

  const getLabelStyle = (index: number) => {
    if (!submitted) {
      return selected.has(index)
        ? 'bg-brand-500/20 text-brand-400 border-brand-500/30'
        : 'bg-surface-overlay text-text-muted border-border-subtle'
    }
    const isCorrectChoice = question.correctAnswers.includes(index)
    const wasSelected = selected.has(index)
    if (isCorrectChoice) return 'bg-success/20 text-success border-success/30'
    if (wasSelected && !isCorrectChoice) return 'bg-danger/20 text-danger border-danger/30'
    return 'bg-surface text-text-muted border-border-subtle'
  }

  const progressPercent = (questionNumber / totalQuestions) * 100

  return (
    <div className="animate-fade-in">
      {/* Progress header */}
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono text-xs text-text-muted tracking-wide">
          <span className="text-text-secondary">{questionNumber}</span>
          <span className="text-text-muted/50 mx-1">/</span>
          <span>{totalQuestions}</span>
        </span>
        <span className={`font-mono text-[10px] tracking-wider uppercase px-2.5 py-1 rounded-md border ${
          question.type === 'multiple'
            ? 'bg-warning/8 text-warning border-warning/20'
            : 'bg-surface-overlay text-text-muted border-border-subtle'
        }`}>
          {question.type === 'multiple' ? 'Multi-select' : 'Single'}
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-surface-overlay rounded-full h-1 mb-8 overflow-hidden">
        <div
          className="bg-gradient-to-r from-brand-700 via-brand-500 to-brand-400 h-full rounded-full transition-all duration-500 ease-out relative"
          style={{ width: `${progressPercent}%` }}
        >
          <div className="absolute right-0 top-0 w-2 h-full bg-brand-300/60 blur-sm" />
        </div>
      </div>

      {/* Question text */}
      <h2 className="text-lg sm:text-xl font-semibold text-text-primary mb-8 leading-relaxed tracking-tight">
        {question.question}
      </h2>

      {/* Choices */}
      <div className="space-y-3 mb-8">
        {question.choices.map((choice, index) => (
          <button
            key={index}
            onClick={() => handleToggle(index)}
            disabled={submitted}
            className={`group w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-start gap-4 ${getChoiceStyle(index)} ${!submitted ? 'cursor-pointer active:scale-[0.99]' : ''}`}
          >
            <span className={`flex-shrink-0 w-8 h-8 rounded-lg border flex items-center justify-center font-mono text-xs font-bold mt-0.5 transition-all duration-200 ${getLabelStyle(index)}`}>
              {choiceLabels[index]}
            </span>
            <span className="flex-1 text-sm sm:text-[15px] leading-relaxed pt-1">{choice}</span>
            {submitted && question.correctAnswers.includes(index) && (
              <span className="text-success flex-shrink-0 mt-1 text-lg">&#10003;</span>
            )}
            {submitted &&
              selected.has(index) &&
              !question.correctAnswers.includes(index) && (
                <span className="text-danger flex-shrink-0 mt-1 text-lg">&#10007;</span>
              )}
          </button>
        ))}
      </div>

      {/* Submit / Result */}
      {!submitted ? (
        <button
          onClick={handleSubmit}
          disabled={selected.size === 0}
          className="group w-full py-3.5 px-6 rounded-xl font-semibold transition-all duration-200 bg-brand-600 text-white hover:bg-brand-500 disabled:opacity-20 disabled:cursor-not-allowed relative overflow-hidden"
        >
          <span className="relative z-10 flex items-center justify-center gap-2">
            Submit Answer
            <span className="font-mono text-xs opacity-50 border border-white/20 rounded px-1.5 py-0.5">
              ↵
            </span>
          </span>
          {selected.size > 0 && (
            <div className="absolute inset-0 bg-gradient-to-r from-brand-600 via-brand-500 to-brand-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          )}
        </button>
      ) : (
        <div className={`rounded-xl p-6 mb-4 border animate-slide-up ${
          isCorrect
            ? 'bg-success/5 border-success/20 glow-green'
            : 'bg-danger/5 border-danger/20 glow-red'
        }`}>
          <div className={`flex items-center gap-2.5 mb-4 font-bold text-lg ${isCorrect ? 'text-success' : 'text-danger'}`}>
            {isCorrect ? (
              <>
                <span className={`text-xl ${submitted ? 'animate-pulse-success' : ''}`}>&#10003;</span>
                <span className="font-display tracking-tight">Correct</span>
              </>
            ) : (
              <>
                <span className={`text-xl ${submitted ? 'animate-shake' : ''}`}>&#10007;</span>
                <span className="font-display tracking-tight">Incorrect</span>
              </>
            )}
          </div>
          <p className="text-text-secondary text-sm leading-relaxed">
            {question.explanation}
          </p>
          {question.corrected && question.correctionNote && (
            <div className="mt-4 flex items-start gap-2 text-xs text-warning bg-warning/8 border border-warning/15 p-3 rounded-lg">
              <span className="flex-shrink-0 mt-0.5">&#9998;</span>
              <span className="leading-relaxed">{question.correctionNote}</span>
            </div>
          )}
          <button
            onClick={onNext}
            className="mt-5 w-full py-3.5 px-6 rounded-xl font-semibold bg-brand-600 text-white hover:bg-brand-500 transition-all duration-200 flex items-center justify-center gap-2"
          >
            Next Question
            <span className="font-mono text-xs opacity-50 border border-white/20 rounded px-1.5 py-0.5">
              ↵
            </span>
          </button>
        </div>
      )}

      {/* Keyboard hint */}
      <p className="text-center font-mono text-[10px] text-text-muted mt-5 hidden sm:block tracking-wider">
        <span className="border border-border-default rounded px-1.5 py-0.5 mr-1">1</span>
        -
        <span className="border border-border-default rounded px-1.5 py-0.5 mx-1">{question.choices.length}</span>
        select &middot;
        <span className="border border-border-default rounded px-1.5 py-0.5 mx-1">↵</span>
        {submitted ? 'next' : 'submit'}
      </p>
    </div>
  )
}
