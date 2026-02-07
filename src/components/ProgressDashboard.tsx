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

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold text-white mb-6">Progress Dashboard</h2>

      {/* Overview cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 text-center">
          <p className="text-2xl sm:text-3xl font-bold text-white">{attempted}</p>
          <p className="text-xs text-gray-400 mt-1">Questions Seen</p>
          <p className="text-[10px] text-gray-600">of {totalQuestions}</p>
        </div>
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 text-center">
          <p className={`text-2xl sm:text-3xl font-bold ${overallAccuracy >= 80 ? 'text-green-400' : overallAccuracy >= 50 ? 'text-yellow-400' : totalSeen > 0 ? 'text-red-400' : 'text-gray-500'}`}>
            {totalSeen > 0 ? `${overallAccuracy}%` : '—'}
          </p>
          <p className="text-xs text-gray-400 mt-1">Overall Accuracy</p>
        </div>
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 text-center">
          <p className="text-2xl sm:text-3xl font-bold text-brand-400">
            {progress.studyStreak}
          </p>
          <p className="text-xs text-gray-400 mt-1">Day Streak</p>
          <p className="text-[10px] text-gray-600">{progress.studyStreak > 0 ? '🔥' : 'Start today!'}</p>
        </div>
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 text-center">
          <p className="text-2xl sm:text-3xl font-bold text-white">{totalSeen}</p>
          <p className="text-xs text-gray-400 mt-1">Total Answers</p>
        </div>
      </div>

      {/* Domain breakdown */}
      <h3 className="text-lg font-semibold text-white mb-4">Domain Breakdown</h3>
      <div className="space-y-3 mb-8">
        {syllabus.map((domain) => {
          const stats = domainProgressMap.get(domain.id) ?? { total: 0, attempted: 0, accuracy: -1 }
          return (
            <div
              key={domain.id}
              className="bg-gray-900 rounded-xl p-4 border border-gray-800"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-brand-400">
                    D{domain.id}
                  </span>
                  <span className="text-sm text-gray-300">{domain.title}</span>
                  {stats.accuracy >= 80 && <span title="Mastered">🏆</span>}
                </div>
                <span
                  className={`text-sm font-medium ${
                    stats.accuracy >= 80
                      ? 'text-green-400'
                      : stats.accuracy >= 50
                        ? 'text-yellow-400'
                        : stats.accuracy >= 0
                          ? 'text-red-400'
                          : 'text-gray-500'
                  }`}
                >
                  {stats.accuracy >= 0 ? `${stats.accuracy}%` : '—'}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-2.5 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      stats.accuracy >= 80
                        ? 'bg-green-500'
                        : stats.accuracy >= 50
                          ? 'bg-yellow-500'
                          : stats.accuracy >= 0
                            ? 'bg-red-500'
                            : 'bg-gray-700'
                    }`}
                    style={{
                      width:
                        stats.total > 0
                          ? `${(stats.attempted / stats.total) * 100}%`
                          : '0%',
                    }}
                  />
                </div>
                <span className="text-xs text-gray-500">
                  {stats.attempted}/{stats.total}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Data management */}
      <h3 className="text-lg font-semibold text-white mb-4">Data Management</h3>
      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleExport}
          className="px-4 py-2.5 bg-gray-800 text-gray-300 rounded-xl text-sm font-medium hover:bg-gray-700 transition-colors"
        >
          📥 Export Progress
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="px-4 py-2.5 bg-gray-800 text-gray-300 rounded-xl text-sm font-medium hover:bg-gray-700 transition-colors"
        >
          📤 Import Progress
        </button>
        <button
          onClick={handleReset}
          className="px-4 py-2.5 bg-red-950/50 text-red-400 rounded-xl text-sm font-medium hover:bg-red-950 transition-colors border border-red-900/50"
        >
          🗑️ Reset All Progress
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
  )
}
