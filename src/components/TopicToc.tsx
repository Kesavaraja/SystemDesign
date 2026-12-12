import { useEffect, useState } from 'react'
import { slugifyHeading } from './MDXProvider'

export interface TocEntry {
  id: string
  text: string
}

export function extractToc(raw: string | undefined): TocEntry[] {
  if (!raw) return []
  // drop frontmatter and fenced code blocks before scanning headings
  const stripped = raw
    .replace(/^---[\s\S]*?---/, '')
    .replace(/```[\s\S]*?```/g, '')
  const entries: TocEntry[] = []
  const seen = new Set<string>()
  const re = /^##\s+(.+?)\s*$/gm
  let match: RegExpExecArray | null
  while ((match = re.exec(stripped))) {
    const text = match[1].trim()
    let id = slugifyHeading(text)
    let n = 2
    while (seen.has(id)) {
      id = `${slugifyHeading(text)}-${n++}`
    }
    seen.add(id)
    entries.push({ id, text })
  }
  return entries
}

export function TopicToc({ entries }: { entries: TocEntry[] }) {
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    if (entries.length === 0) return
    const observer = new IntersectionObserver(
      (observed) => {
        const visible = observed
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible.length > 0) {
          setActiveId(visible[0].target.id)
        }
      },
      { rootMargin: '-80px 0px -60% 0px', threshold: 0.1 },
    )
    const nodes: Element[] = []
    for (const e of entries) {
      const node = document.getElementById(e.id)
      if (node) {
        observer.observe(node)
        nodes.push(node)
      }
    }
    return () => {
      for (const n of nodes) observer.unobserve(n)
      observer.disconnect()
    }
  }, [entries])

  if (entries.length < 3) return null

  return (
    <nav
      aria-label="Table of contents"
      className="hidden xl:block fixed top-32 right-6 z-10 w-56 max-h-[70vh] overflow-y-auto pr-2 text-xs opacity-60 transition-opacity hover:opacity-100"
    >
      <ul className="space-y-1.5">
        {entries.map((e) => (
          <li key={e.id}>
            <a
              href={`#${e.id}`}
              className={`block border-l pl-3 leading-snug transition ${
                activeId === e.id
                  ? 'border-accent text-text'
                  : 'border-border/50 text-muted/70 hover:text-muted'
              }`}
            >
              {e.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
