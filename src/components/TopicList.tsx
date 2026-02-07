import { useState, useMemo } from 'react'
import type { StudyProgress, Question } from '../types'
import { syllabus } from '../data/syllabus'

interface TopicListProps {
  progress: StudyProgress
  questions: Question[]
  onSelectTopic: (topicId: string, topicTitle: string) => void
  onSelectDomain?: (domainId: string, domainTitle: string) => void
}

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
    if (accuracy < 0) return 'text-gray-500'
    if (accuracy >= 80) return 'text-green-400'
    if (accuracy >= 50) return 'text-yellow-400'
    return 'text-red-400'
  }

  function getProgressBarColor(accuracy: number) {
    if (accuracy < 0) return 'bg-gray-700'
    if (accuracy >= 80) return 'bg-green-500'
    if (accuracy >= 50) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-1">Study Topics</h2>
        <p className="text-gray-400 text-sm">
          Select a topic or quiz an entire domain. Questions are scheduled by spaced repetition.
        </p>
      </div>

      <div className="space-y-3">
        {syllabus.map((domain) => {
          const stats = getDomainStats(domain.id)
          const isExpanded = expandedDomain === domain.id
          return (
            <div
              key={domain.id}
              className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden"
            >
              <button
                onClick={() =>
                  setExpandedDomain(isExpanded ? null : domain.id)
                }
                className="w-full text-left p-4 sm:p-5 flex items-center gap-4 hover:bg-gray-800/50 transition-colors"
              >
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-brand-600/20 flex items-center justify-center text-brand-400 font-bold text-lg">
                  {domain.id}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-white text-sm sm:text-base truncate">
                      {domain.title}
                    </h3>
                    <span className="text-xs text-gray-500 flex-shrink-0">
                      {domain.percentage}%
                    </span>
                    {stats.accuracy >= 80 && (
                      <span className="text-xs flex-shrink-0" title="Mastered!">🏆</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${getProgressBarColor(stats.accuracy)}`}
                        style={{
                          width:
                            stats.total > 0
                              ? `${(stats.attempted / stats.total) * 100}%`
                              : '0%',
                        }}
                      />
                    </div>
                    <span className={`text-xs font-medium ${getAccuracyColor(stats.accuracy)}`}>
                      {stats.accuracy >= 0 ? `${stats.accuracy}%` : '—'}
                    </span>
                  </div>
                </div>
                <span
                  className={`text-gray-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                >
                  ▾
                </span>
              </button>

              {isExpanded && (
                <div className="border-t border-gray-800 animate-fade-in">
                  {/* Domain Quiz button */}
                  {onSelectDomain && stats.total > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onSelectDomain(String(domain.id), domain.title)
                      }}
                      className="w-full text-left px-5 py-3 flex items-center gap-3 bg-brand-600/10 hover:bg-brand-600/20 transition-colors border-b border-gray-800/50"
                    >
                      <span className="text-sm">🎯</span>
                      <span className="flex-1 text-sm font-medium text-brand-400">
                        Quiz All of Domain {domain.id}
                      </span>
                      <span className="text-xs text-gray-500">{stats.total}q</span>
                      <span className="text-brand-400">›</span>
                    </button>
                  )}
                  {domain.topics.map((topic) => {
                    const topicStats = getTopicStats(topic.id)
                    const questionCount = (questionsByTopic.get(topic.id) ?? []).length
                    return (
                      <button
                        key={topic.id}
                        onClick={() => onSelectTopic(topic.id, topic.title)}
                        className="w-full text-left px-5 py-3.5 flex items-center gap-3 hover:bg-gray-800/70 transition-colors border-b border-gray-800/50 last:border-b-0"
                      >
                        <span className="text-xs font-mono text-gray-500 w-8 flex-shrink-0">
                          {topic.id}
                        </span>
                        <span className="flex-1 text-sm text-gray-300 leading-snug">
                          {topic.title}
                        </span>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {topicStats.accuracy >= 80 && (
                            <span className="text-xs" title="Mastered!">🏆</span>
                          )}
                          <span className="text-xs text-gray-500">
                            {questionCount}q
                          </span>
                          {topicStats.accuracy >= 0 && (
                            <span
                              className={`text-xs font-medium px-1.5 py-0.5 rounded ${
                                topicStats.accuracy >= 80
                                  ? 'bg-green-500/10 text-green-400'
                                  : topicStats.accuracy >= 50
                                    ? 'bg-yellow-500/10 text-yellow-400'
                                    : 'bg-red-500/10 text-red-400'
                              }`}
                            >
                              {topicStats.accuracy}%
                            </span>
                          )}
                          <span className="text-gray-600">›</span>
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
