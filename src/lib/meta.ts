import { useEffect } from 'react'

const DEFAULT_TITLE = 'Design Ladder — System Design, HLD & LLD'
const DEFAULT_DESCRIPTION =
  'Learn System Design, HLD, and LLD with real-world pros, cons, and next-level links. Export the whole curriculum as a book.'
const DEFAULT_IMAGE = '/og/default.svg'
const SITE_NAME = 'Design Ladder'

interface MetaInput {
  title: string
  description?: string
  image?: string
}

function upsertMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', value)
}

function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path
  if (typeof window === 'undefined') return path
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`
  const resolved = path.startsWith('/') ? `${base}${path.slice(1)}` : `${base}${path}`
  return new URL(resolved, window.location.origin).toString()
}

function applyMeta({ title, description, image }: Required<MetaInput>) {
  const pageTitle =
    title === DEFAULT_TITLE ? DEFAULT_TITLE : `${title} · ${SITE_NAME}`
  document.title = pageTitle

  upsertMeta('name', 'description', description)
  upsertMeta('property', 'og:title', title)
  upsertMeta('property', 'og:description', description)
  upsertMeta('property', 'og:image', absoluteUrl(image))
  upsertMeta('property', 'og:site_name', SITE_NAME)
  upsertMeta('property', 'og:type', 'article')
  upsertMeta('property', 'og:url', window.location.href)
  upsertMeta('name', 'twitter:card', 'summary_large_image')
  upsertMeta('name', 'twitter:title', title)
  upsertMeta('name', 'twitter:description', description)
  upsertMeta('name', 'twitter:image', absoluteUrl(image))
}

const FALLBACK_IMAGE = '/og/default.svg'

export function useRouteMeta({ title, description, image }: MetaInput) {
  const desc = description ?? DEFAULT_DESCRIPTION
  const img = image ?? FALLBACK_IMAGE

  useEffect(() => {
    applyMeta({ title, description: desc, image: img })
    return () => {
      applyMeta({
        title: DEFAULT_TITLE,
        description: DEFAULT_DESCRIPTION,
        image: DEFAULT_IMAGE,
      })
    }
  }, [title, desc, img])
}
