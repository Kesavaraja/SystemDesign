import { MDXProvider as BaseMDXProvider } from '@mdx-js/react'
import type { ReactNode } from 'react'
import { ProsCons } from './ProsCons'

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function getText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(getText).join('')
  if (node && typeof node === 'object' && 'props' in node) {
    return getText((node as { props: { children?: ReactNode } }).props?.children)
  }
  return ''
}

function HeadingWithId(Tag: 'h2' | 'h3') {
  return function Heading({
    children,
    className,
    ...rest
  }: {
    children?: ReactNode
    className?: string
  }) {
    const id = slugifyHeading(getText(children))
    return (
      <Tag id={id} className={`scroll-mt-32 ${className ?? ''}`.trim()} {...rest}>
        {children}
      </Tag>
    )
  }
}

const components = {
  ProsCons,
  h2: HeadingWithId('h2'),
  h3: HeadingWithId('h3'),
}

export function MDXProvider({ children }: { children: ReactNode }) {
  return <BaseMDXProvider components={components}>{children}</BaseMDXProvider>
}
