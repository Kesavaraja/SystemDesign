import { useEffect, useRef } from 'react'

export interface SearchBarProps {
  value: string
  onChange: (v: string) => void
  placeholder: string
  totalCount: number
  shownCount: number
}

export function SearchBar({ value, onChange, placeholder, totalCount, shownCount }: SearchBarProps) {
  const ref = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const active = document.activeElement
      const isTyping =
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement ||
        (active as HTMLElement | null)?.isContentEditable
      if (e.key === '/' && !isTyping) {
        e.preventDefault()
        ref.current?.focus()
        ref.current?.select()
      } else if (e.key === 'Escape' && active === ref.current) {
        onChange('')
        ref.current?.blur()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onChange])

  return (
    <div className="mb-6 space-y-2">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <input
            ref={ref}
            type="search"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-lg border border-border bg-transparent px-4 py-2 pr-12 text-sm outline-none focus:border-accent"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-border px-1.5 py-0.5 text-[10px] text-muted">
            /
          </kbd>
        </div>
        {value && (
          <button
            onClick={() => onChange('')}
            className="rounded-lg border border-border px-3 py-2 text-xs text-muted transition hover:border-accent hover:text-accent"
          >
            Clear
          </button>
        )}
      </div>
      {value && (
        <div className="text-xs text-muted">
          Showing {shownCount} of {totalCount}
        </div>
      )}
    </div>
  )
}

export function matchesQuery(fields: (string | undefined)[], query: string): boolean {
  if (!query) return true
  const hay = fields.filter(Boolean).join(' ').toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => hay.includes(term))
}
