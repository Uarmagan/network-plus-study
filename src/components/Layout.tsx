import type { AppView } from '../types'

interface LayoutProps {
  currentView: AppView
  onNavigate: (view: AppView) => void
  children: React.ReactNode
}

const navItems: { view: AppView; label: string; icon: string }[] = [
  { view: 'home', label: 'Study', icon: '📚' },
  { view: 'progress', label: 'Progress', icon: '📊' },
  { view: 'import', label: 'Import', icon: '📄' },
]

export function Layout({ currentView, onNavigate, children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <span className="text-2xl">📡</span>
            <div>
              <h1 className="text-lg font-bold text-white leading-tight">
                Network+
              </h1>
              <p className="text-xs text-gray-400 leading-tight">N10-009 Study</p>
            </div>
          </button>
          <nav className="flex gap-1">
            {navItems.map(({ view, label, icon }) => (
              <button
                key={view}
                onClick={() => onNavigate(view)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentView === view
                    ? 'bg-brand-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                <span className="sm:hidden">{icon}</span>
                <span className="hidden sm:inline">
                  {icon} {label}
                </span>
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6">
        {children}
      </main>
      <footer className="text-center text-xs text-gray-600 py-4 border-t border-gray-900">
        CompTIA Network+ N10-009 Study App &middot; Keep grinding, you got this!
      </footer>
    </div>
  )
}
