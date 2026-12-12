import { useEffect, useState } from 'react'
import { X } from 'lucide-react'

const SHORTCUTS: { keys: string[]; action: string; scope: string }[] = [
  { keys: ['⌘', 'K'], action: 'Open global search', scope: 'Anywhere' },
  { keys: ['/'], action: 'Focus search', scope: 'On any index page' },
  { keys: ['Esc'], action: 'Clear search and blur', scope: 'When search is focused' },
  { keys: ['J'], action: 'Next topic in level', scope: 'On a topic page' },
  { keys: ['K'], action: 'Previous topic in level', scope: 'On a topic page' },
  { keys: ['?'], action: 'Show this help', scope: 'Anywhere' },
  { keys: ['Esc'], action: 'Close this help', scope: 'When help is open' },
]

export function KeyboardHelp() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const active = document.activeElement
      const isTyping =
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement ||
        (active as HTMLElement | null)?.isContentEditable

      if (e.key === '?' && !isTyping) {
        e.preventDefault()
        setOpen((v) => !v)
      } else if (e.key === 'Escape' && open) {
        e.preventDefault()
        setOpen(false)
      }
    }
    function onToggle() {
      setOpen((v) => !v)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('designladder:toggleHelp', onToggle)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('designladder:toggleHelp', onToggle)
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        aria-label="Keyboard shortcuts"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-4 right-4 z-40 hidden h-8 w-8 items-center justify-center rounded-full border border-border/50 bg-bg/80 text-xs text-muted/70 backdrop-blur transition hover:border-accent hover:text-accent sm:flex"
      >
        ?
      </button>
      {open && (
        <HelpModal onClose={() => setOpen(false)} />
      )}
    </>
  )
}

function HelpModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-border bg-bg p-5 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-muted">
            Keyboard shortcuts
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded p-1 text-muted transition hover:text-text"
          >
            <X size={16} />
          </button>
        </div>
        <ul className="space-y-2 text-sm">
          {SHORTCUTS.map((s, i) => (
            <li
              key={i}
              className="flex items-start justify-between gap-4 rounded-md px-2 py-1.5 even:bg-border/20"
            >
              <div>
                <div className="font-medium">{s.action}</div>
                <div className="text-xs text-muted">{s.scope}</div>
              </div>
              <div className="flex shrink-0 gap-1">
                {s.keys.map((k) => (
                  <kbd
                    key={k}
                    className="rounded border border-border px-1.5 py-0.5 text-xs text-muted"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-muted">
          Tap <kbd className="rounded border border-border px-1 text-[10px]">?</kbd> anywhere to
          reopen.
        </p>
      </div>
    </div>
  )
}
