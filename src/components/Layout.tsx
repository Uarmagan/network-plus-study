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
    <div className="min-h-screen bg-surface flex flex-col relative">
      {/* Ambient glow at top */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-brand-500/[0.04] rounded-full blur-[100px] pointer-events-none" />

      <header className="bg-surface-raised/80 backdrop-blur-xl border-b border-border-subtle sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity group"
          >
            <div className="w-9 h-9 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center group-hover:bg-brand-500/15 transition-colors">
              <span className="text-lg leading-none">📡</span>
            </div>
            <div>
              <h1 className="font-display text-base font-bold text-text-primary leading-tight tracking-tight">
                NET<span className="text-brand-500">+</span>
              </h1>
              <p className="font-mono text-[10px] text-text-muted leading-tight tracking-wider uppercase">
                N10-009
              </p>
            </div>
          </button>

          <nav className="flex gap-1">
            {navItems.map(({ view, label, icon }) => (
              <button
                key={view}
                onClick={() => onNavigate(view)}
                className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  currentView === view
                    ? 'text-brand-400 bg-brand-500/10 border border-brand-500/20'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-overlay border border-transparent'
                }`}
              >
                <span className="sm:hidden text-base">{icon}</span>
                <span className="hidden sm:inline font-medium">
                  {icon} {label}
                </span>
                {currentView === view && (
                  <span className="absolute -bottom-[13px] left-1/2 -translate-x-1/2 w-6 h-[2px] bg-brand-500 rounded-full" />
                )}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 relative">
        {children}
      </main>

      <footer className="text-center py-5 border-t border-border-subtle">
        <p className="font-mono text-[10px] text-text-muted tracking-wider uppercase">
          CompTIA Network+ N10-009 &middot; Keep grinding
          <span className="inline-block ml-1 animate-glow-pulse text-brand-500/60">_</span>
        </p>
      </footer>
    </div>
  )
}
