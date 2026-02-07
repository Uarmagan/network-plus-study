import { useRef, useMemo } from 'react'
import type { StudyProgress, Question } from '../types'
import { syllabus } from '../data/syllabus'
import { exportProgress, importProgress } from '../utils/storage'

interface ProgressDashboardProps {
  progress: StudyProgress
  questions: Question[]
  onReset: () => void
  onReload: () => void
}

export function ProgressDashboard({
  progress,
  questions,
  onReset,
  onReload,
}: ProgressDashboardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Fix #5: memoize aggregate stats
  const { totalQuestions, attempted, totalSeen, overallAccuracy } = useMemo(() => {
    const total = questions.length
    const progressValues = Object.values(progress.questions)
    const att = progressValues.filter((p) => p.timesSeen > 0).length
    const correct = progressValues.reduce((sum, p) => sum + (p.timesCorrect || 0), 0)
    const seen = progressValues.reduce((sum, p) => sum + (p.timesSeen || 0), 0)
    const accuracy = seen > 0 ? Math.round((correct / seen) * 100) : 0
    return { totalQuestions: total, attempted: att, totalCorrect: correct, totalSeen: seen, overallAccuracy: accuracy }
  }, [questions, progress])

  // Fix #5: memoize domain question map
  const questionsByDomain = useMemo(() => {
    const map = new Map<number, Question[]>()
    for (const q of questions) {
      const domainId = parseInt(q.topic.split('.')[0], 10)
      const existing = map.get(domainId) ?? []
      existing.push(q)
      map.set(domainId, existing)
    }
    return map
  }, [questions])

  // Fix #5: memoize domain progress
  const domainProgressMap = useMemo(() => {
    const result = new Map<number, { total: number; attempted: number; accuracy: number }>()
    for (const domain of syllabus) {
      const domainQuestions = questionsByDomain.get(domain.id) ?? []
      let seen = 0
      let correct = 0
      let total = 0
      for (const q of domainQuestions) {
        const p = progress.questions[q.id]
        if (p && p.timesSeen > 0) {
          seen += p.timesSeen
          correct += p.timesCorrect
          total++
        }
      }
      result.set(domain.id, {
        total: domainQuestions.length,
        attempted: total,
        accuracy: seen > 0 ? Math.round((correct / seen) * 100) : -1,
      })
    }
    return result
  }, [questionsByDomain, progress])

  const coveragePercent = totalQuestions > 0 ? Math.round((attempted / totalQuestions) * 100) : 0

  function handleExport() {
    const json = exportProgress()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `networkplus-progress-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const result = importProgress(reader.result as string)
      if (result) {
        onReload()
      } else {
        alert('Invalid progress file.')
      }
    }
    reader.readAsText(file)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function handleReset() {
    if (window.confirm('Are you sure? This will erase all your progress.')) {
      onReset()
    }
  }

  function getAccuracyStyle(accuracy: number) {
    if (accuracy >= 80) return { text: 'text-success', bg: 'bg-success', bar: 'from-success/80 to-success', glow: 'glow-green' }
    if (accuracy >= 50) return { text: 'text-warning', bg: 'bg-warning', bar: 'from-warning/80 to-warning', glow: 'glow-amber' }
    if (accuracy >= 0) return { text: 'text-danger', bg: 'bg-danger', bar: 'from-danger/80 to-danger', glow: 'glow-red' }
    return { text: 'text-text-muted', bg: 'bg-border-default', bar: 'from-border-default to-border-default', glow: '' }
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <div className="h-px flex-1 bg-gradient-to-r from-brand-500/30 to-transparent" />
          <span className="font-mono text-[10px] text-brand-500/60 tracking-widest uppercase">Progress</span>
          <div className="h-px flex-1 bg-gradient-to-l from-brand-500/30 to-transparent" />
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-text-primary text-center tracking-tight">
          Your Dashboard
        </h2>
      </div>

      {/* Overview cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
        {[
          {
            value: attempted,
            label: 'Questions Seen',
            sub: `of ${totalQuestions}`,
            color: 'text-text-primary',
          },
          {
            value: totalSeen > 0 ? `${overallAccuracy}%` : '—',
            label: 'Accuracy',
            sub: coveragePercent > 0 ? `${coveragePercent}% coverage` : 'Start studying',
            color: totalSeen > 0 ? (overallAccuracy >= 80 ? 'text-success' : overallAccuracy >= 50 ? 'text-warning' : 'text-danger') : 'text-text-muted',
          },
          {
            value: progress.studyStreak,
            label: 'Day Streak',
            sub: progress.studyStreak > 0 ? 'Keep it up' : 'Start today',
            color: 'text-brand-400',
          },
          {
            value: totalSeen,
            label: 'Total Answers',
            sub: progress.totalSessions > 0 ? `${progress.totalSessions} sessions` : 'No sessions',
            color: 'text-text-primary',
          },
        ].map((card, i) => (
          <div
            key={card.label}
            className="bg-surface-raised rounded-xl p-4 sm:p-5 border border-border-subtle text-center animate-fade-in hover:border-border-default transition-colors"
            style={{ animationDelay: `${i * 0.08}s`, animationFillMode: 'both' }}
          >
            <p className={`font-display text-2xl sm:text-3xl font-bold ${card.color}`}>
              {card.value}
            </p>
            <p className="font-mono text-[10px] text-text-muted mt-2 tracking-wider uppercase">
              {card.label}
            </p>
            <p className="text-[10px] text-text-muted/60 mt-0.5">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Domain breakdown */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-5">
          <h3 className="font-display text-base font-bold text-text-primary tracking-tight">Domain Breakdown</h3>
          <div className="h-px flex-1 bg-border-subtle" />
        </div>

        <div className="space-y-3">
          {syllabus.map((domain, i) => {
            const stats = domainProgressMap.get(domain.id) ?? { total: 0, attempted: 0, accuracy: -1 }
            const completionPercent = stats.total > 0 ? (stats.attempted / stats.total) * 100 : 0
            const style = getAccuracyStyle(stats.accuracy)
            return (
              <div
                key={domain.id}
                className="bg-surface-raised rounded-xl p-4 sm:p-5 border border-border-subtle hover:border-border-default transition-all animate-fade-in"
                style={{ animationDelay: `${i * 0.06}s`, animationFillMode: 'both' }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-brand-400 bg-brand-500/10 px-2 py-1 rounded-md border border-brand-500/15">
                      D{domain.id}
                    </span>
                    <span className="text-sm text-text-secondary font-medium">{domain.title}</span>
                    {stats.accuracy >= 80 && <span title="Mastered">🏆</span>}
                  </div>
                  <span className={`font-mono text-sm font-bold ${style.text}`}>
                    {stats.accuracy >= 0 ? `${stats.accuracy}%` : '—'}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 bg-surface-overlay rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ease-out bg-gradient-to-r ${style.bar} animate-progress-fill`}
                      style={{ width: `${completionPercent}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-text-muted tabular-nums">
                    {stats.attempted}/{stats.total}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Data management */}
      <div>
        <div className="flex items-center gap-3 mb-5">
          <h3 className="font-display text-base font-bold text-text-primary tracking-tight">Data Management</h3>
          <div className="h-px flex-1 bg-border-subtle" />
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExport}
            className="px-4 py-2.5 bg-surface-raised text-text-secondary rounded-xl text-sm font-medium hover:bg-surface-overlay hover:text-text-primary transition-all border border-border-subtle hover:border-border-default"
          >
            <span className="mr-1.5">&#8615;</span> Export
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2.5 bg-surface-raised text-text-secondary rounded-xl text-sm font-medium hover:bg-surface-overlay hover:text-text-primary transition-all border border-border-subtle hover:border-border-default"
          >
            <span className="mr-1.5">&#8613;</span> Import
          </button>
          <button
            onClick={handleReset}
            className="px-4 py-2.5 bg-danger/5 text-danger rounded-xl text-sm font-medium hover:bg-danger/10 transition-all border border-danger/15 hover:border-danger/30"
          >
            <span className="mr-1.5">&#10005;</span> Reset All
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
        </div>
      </div>
    </div>
  )
}
