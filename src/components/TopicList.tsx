import { useState, useMemo } from 'react'
import type { StudyProgress, Question } from '../types'
import { syllabus } from '../data/syllabus'

interface TopicListProps {
  progress: StudyProgress
  questions: Question[]
  onSelectTopic: (topicId: string, topicTitle: string) => void
  onSelectDomain?: (domainId: string, domainTitle: string) => void
}

const domainIcons = ['', '🌐', '🔧', '⚙️', '🛡️', '🔍']

export function TopicList({ progress, questions, onSelectTopic, onSelectDomain }: TopicListProps) {
  const [expandedDomain, setExpandedDomain] = useState<number | null>(1)

  // Fix #5: memoize question-by-topic and question-by-domain maps
  const questionsByTopic = useMemo(() => {
    const map = new Map<string, Question[]>()
    for (const q of questions) {
      const existing = map.get(q.topic) ?? []
      existing.push(q)
      map.set(q.topic, existing)
    }
    return map
  }, [questions])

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

  function getTopicStats(topicId: string) {
    const topicQuestions = questionsByTopic.get(topicId) ?? []
    let attempted = 0
    let totalCorrect = 0
    let totalSeen = 0
    for (const q of topicQuestions) {
      const p = progress.questions[q.id]
      if (p && p.timesSeen > 0) {
        attempted++
        totalCorrect += p.timesCorrect
        totalSeen += p.timesSeen
      }
    }
    const accuracy = totalSeen > 0 ? Math.round((totalCorrect / totalSeen) * 100) : -1
    return { total: topicQuestions.length, attempted, accuracy }
  }

  function getDomainStats(domainId: number) {
    const domainQuestions = questionsByDomain.get(domainId) ?? []
    let attempted = 0
    let totalCorrect = 0
    let totalSeen = 0
    for (const q of domainQuestions) {
      const p = progress.questions[q.id]
      if (p && p.timesSeen > 0) {
        attempted++
        totalCorrect += p.timesCorrect
        totalSeen += p.timesSeen
      }
    }
    const accuracy = totalSeen > 0 ? Math.round((totalCorrect / totalSeen) * 100) : -1
    return { total: domainQuestions.length, attempted, accuracy }
  }

  function getAccuracyColor(accuracy: number) {
    if (accuracy < 0) return 'text-text-muted'
    if (accuracy >= 80) return 'text-success'
    if (accuracy >= 50) return 'text-warning'
    return 'text-danger'
  }

  function getProgressBarColor(accuracy: number) {
    if (accuracy < 0) return 'bg-border-default'
    if (accuracy >= 80) return 'bg-gradient-to-r from-success/80 to-success'
    if (accuracy >= 50) return 'bg-gradient-to-r from-warning/80 to-warning'
    return 'bg-gradient-to-r from-danger/80 to-danger'
  }

  function getAccuracyBadge(accuracy: number) {
    if (accuracy < 0) return null
    if (accuracy >= 80) return 'bg-success/10 text-success border-success/20'
    if (accuracy >= 50) return 'bg-warning/10 text-warning border-warning/20'
    return 'bg-danger/10 text-danger border-danger/20'
  }

  return (
    <div className="animate-fade-in">
      {/* Hero section */}
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <div className="h-px flex-1 bg-gradient-to-r from-brand-500/30 to-transparent" />
          <span className="font-mono text-[10px] text-brand-500/60 tracking-widest uppercase">Study Topics</span>
          <div className="h-px flex-1 bg-gradient-to-l from-brand-500/30 to-transparent" />
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-text-primary text-center tracking-tight">
          5 Domains. {questions.length} Questions.
        </h2>
        <p className="text-text-secondary text-sm text-center mt-2 max-w-md mx-auto leading-relaxed">
          Select a topic or quiz an entire domain. Questions are prioritized by spaced repetition.
        </p>
      </div>

      <div className="space-y-4">
        {syllabus.map((domain, domainIdx) => {
          const stats = getDomainStats(domain.id)
          const isExpanded = expandedDomain === domain.id
          const completionPercent = stats.total > 0 ? (stats.attempted / stats.total) * 100 : 0
          return (
            <div
              key={domain.id}
              className={`bg-surface-raised rounded-2xl border overflow-hidden transition-all duration-300 animate-fade-in ${
                isExpanded ? 'border-brand-500/20 glow-cyan' : 'border-border-subtle hover:border-border-default'
              }`}
              style={{ animationDelay: `${domainIdx * 0.06}s`, animationFillMode: 'both' }}
            >
              <button
                onClick={() =>
                  setExpandedDomain(isExpanded ? null : domain.id)
                }
                className="w-full text-left p-4 sm:p-5 flex items-center gap-4 hover:bg-surface-overlay/50 transition-colors"
              >
                {/* Domain number badge */}
                <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex flex-col items-center justify-center transition-colors relative ${
                  isExpanded
                    ? 'bg-brand-500/15 border border-brand-500/25'
                    : 'bg-surface-overlay border border-border-subtle'
                }`}>
                  <span className="text-lg leading-none">{domainIcons[domain.id]}</span>
                  <span className={`font-mono text-[10px] font-bold mt-0.5 ${isExpanded ? 'text-brand-400' : 'text-text-muted'}`}>
                    D{domain.id}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-text-primary text-sm sm:text-base truncate tracking-tight">
                      {domain.title}
                    </h3>
                    <span className="font-mono text-[10px] text-text-muted bg-surface-overlay px-1.5 py-0.5 rounded flex-shrink-0 border border-border-subtle">
                      {domain.percentage}%
                    </span>
                    {stats.accuracy >= 80 && (
                      <span className="text-xs flex-shrink-0" title="Mastered!">🏆</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-1.5 bg-surface-overlay rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ease-out animate-progress-fill ${getProgressBarColor(stats.accuracy)}`}
                        style={{ width: `${completionPercent}%` }}
                      />
                    </div>
                    <span className={`font-mono text-xs font-medium ${getAccuracyColor(stats.accuracy)}`}>
                      {stats.accuracy >= 0 ? `${stats.accuracy}%` : '—'}
                    </span>
                  </div>
                </div>

                <span
                  className={`text-text-muted transition-transform duration-300 text-sm ${isExpanded ? 'rotate-180' : ''}`}
                >
                  ▾
                </span>
              </button>

              {isExpanded && (
                <div className="border-t border-border-subtle animate-expand">
                  {/* Domain Quiz button */}
                  {onSelectDomain && stats.total > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onSelectDomain(String(domain.id), domain.title)
                      }}
                      className="w-full text-left px-5 py-3 flex items-center gap-3 bg-brand-500/5 hover:bg-brand-500/10 transition-colors border-b border-border-subtle group"
                    >
                      <span className="w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-sm group-hover:bg-brand-500/20 transition-colors">
                        🎯
                      </span>
                      <span className="flex-1 text-sm font-semibold text-brand-400">
                        Quiz All of Domain {domain.id}
                      </span>
                      <span className="font-mono text-[10px] text-text-muted">{stats.total}q</span>
                      <span className="text-brand-400 group-hover:translate-x-0.5 transition-transform">›</span>
                    </button>
                  )}

                  {domain.topics.map((topic, topicIdx) => {
                    const topicStats = getTopicStats(topic.id)
                    const questionCount = (questionsByTopic.get(topic.id) ?? []).length
                    const badgeStyle = getAccuracyBadge(topicStats.accuracy)
                    return (
                      <button
                        key={topic.id}
                        onClick={() => onSelectTopic(topic.id, topic.title)}
                        className="w-full text-left px-5 py-3.5 flex items-center gap-3 hover:bg-surface-overlay/70 transition-all duration-150 border-b border-border-subtle/50 last:border-b-0 group animate-fade-in"
                        style={{ animationDelay: `${topicIdx * 0.03}s`, animationFillMode: 'both' }}
                      >
                        <span className="font-mono text-[11px] text-text-muted w-8 flex-shrink-0 tabular-nums">
                          {topic.id}
                        </span>
                        <span className="flex-1 text-sm text-text-secondary leading-snug group-hover:text-text-primary transition-colors">
                          {topic.title}
                        </span>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {topicStats.accuracy >= 80 && (
                            <span className="text-xs" title="Mastered!">🏆</span>
                          )}
                          <span className="font-mono text-[10px] text-text-muted">
                            {questionCount}q
                          </span>
                          {badgeStyle && (
                            <span
                              className={`font-mono text-[10px] font-medium px-2 py-0.5 rounded-md border ${badgeStyle}`}
                            >
                              {topicStats.accuracy}%
                            </span>
                          )}
                          <span className="text-text-muted group-hover:text-brand-400 group-hover:translate-x-0.5 transition-all">›</span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
