export function ImportPage() {
  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold text-white mb-2">PDF Import</h2>
      <p className="text-gray-400 text-sm mb-8">
        Import questions from PDF study guides. This feature is being built for
        when your study materials are ready.
      </p>

      <div className="bg-gray-900 rounded-2xl border-2 border-dashed border-gray-700 p-12 text-center">
        <p className="text-5xl mb-4">📄</p>
        <h3 className="text-lg font-semibold text-white mb-2">
          Drop your PDF here
        </h3>
        <p className="text-sm text-gray-400 mb-6">
          Supports text-based and scanned PDFs with question banks
        </p>
        <button
          disabled
          className="px-6 py-3 bg-gray-800 text-gray-500 rounded-xl font-medium cursor-not-allowed"
        >
          Coming Soon
        </button>
      </div>

      <div className="mt-8 bg-gray-900 rounded-2xl border border-gray-800 p-6">
        <h3 className="text-sm font-semibold text-white mb-3">
          How it will work:
        </h3>
        <ol className="space-y-2 text-sm text-gray-400">
          <li className="flex gap-2">
            <span className="text-brand-400 font-bold">1.</span>
            Upload a PDF containing Network+ practice questions
          </li>
          <li className="flex gap-2">
            <span className="text-brand-400 font-bold">2.</span>
            AI extracts and parses questions, answers, and explanations
          </li>
          <li className="flex gap-2">
            <span className="text-brand-400 font-bold">3.</span>
            Questions are mapped to N10-009 exam objectives
          </li>
          <li className="flex gap-2">
            <span className="text-brand-400 font-bold">4.</span>
            AI validates and corrects any answer key errors
          </li>
          <li className="flex gap-2">
            <span className="text-brand-400 font-bold">5.</span>
            Questions are added to your study bank with spaced repetition
          </li>
        </ol>
      </div>

      <div className="mt-6 bg-gray-900 rounded-2xl border border-gray-800 p-6">
        <h3 className="text-sm font-semibold text-white mb-3">
          Expected question format:
        </h3>
        <pre className="text-xs text-gray-400 overflow-x-auto bg-gray-950 rounded-lg p-4">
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
