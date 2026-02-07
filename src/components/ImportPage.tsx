export function ImportPage() {
  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <div className="h-px flex-1 bg-gradient-to-r from-brand-500/30 to-transparent" />
          <span className="font-mono text-[10px] text-brand-500/60 tracking-widest uppercase">Import</span>
          <div className="h-px flex-1 bg-gradient-to-l from-brand-500/30 to-transparent" />
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-text-primary text-center tracking-tight">
          PDF Import
        </h2>
        <p className="text-text-secondary text-sm text-center mt-2">
          Import questions from PDF study guides.
        </p>
      </div>

      {/* Drop zone */}
      <div className="bg-surface-raised rounded-2xl border-2 border-dashed border-border-default p-12 sm:p-16 text-center hover:border-brand-500/30 transition-colors group">
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-surface-overlay border border-border-subtle flex items-center justify-center group-hover:border-brand-500/20 group-hover:bg-brand-500/5 transition-colors">
          <span className="text-3xl">📄</span>
        </div>
        <h3 className="text-lg font-semibold text-text-primary mb-2 tracking-tight">
          Drop your PDF here
        </h3>
        <p className="text-sm text-text-muted mb-6">
          Supports text-based and scanned PDFs with question banks
        </p>
        <button
          disabled
          className="px-6 py-3 bg-surface-overlay text-text-muted rounded-xl font-medium cursor-not-allowed border border-border-subtle font-mono text-sm tracking-wider"
        >
          Coming Soon
        </button>
      </div>

      {/* How it works */}
      <div className="mt-8 bg-surface-raised rounded-2xl border border-border-subtle p-6">
        <h3 className="font-mono text-xs font-bold text-text-primary mb-4 tracking-wider uppercase">
          How it works
        </h3>
        <ol className="space-y-3">
          {[
            'Upload a PDF containing Network+ practice questions',
            'AI extracts and parses questions, answers, and explanations',
            'Questions are mapped to N10-009 exam objectives',
            'AI validates and corrects any answer key errors',
            'Questions join your study bank with spaced repetition',
          ].map((step, i) => (
            <li key={i} className="flex gap-3 items-start">
              <span className="font-mono text-xs font-bold text-brand-400 bg-brand-500/10 w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 border border-brand-500/15 mt-0.5">
                {i + 1}
              </span>
              <span className="text-sm text-text-secondary leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Expected format */}
      <div className="mt-6 bg-surface-raised rounded-2xl border border-border-subtle p-6">
        <h3 className="font-mono text-xs font-bold text-text-primary mb-4 tracking-wider uppercase">
          Expected format
        </h3>
        <pre className="font-mono text-xs text-text-muted overflow-x-auto bg-surface rounded-lg p-4 border border-border-subtle leading-relaxed">
{`{
  "id": "q001",
  "question": "Which of the following...",
  "type": "single" | "multiple",
  "choices": ["A. ...", "B. ...", "C. ...", "D. ..."],
  "correctAnswers": [0],
  "explanation": "The correct answer is...",
  "topic": "1.3",
  "corrected": false,
  "correctionNote": null
}`}
        </pre>
      </div>
    </div>
  )
}
