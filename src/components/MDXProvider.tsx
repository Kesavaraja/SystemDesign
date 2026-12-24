import { MDXProvider as BaseMDXProvider } from '@mdx-js/react'
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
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

function MdxLink({ href, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href && href.startsWith('/') && !href.startsWith('//')) {
    return (
      <Link to={href} {...rest}>
        {children}
      </Link>
    )
  }
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  )
}

const components = {
  ProsCons,
  a: MdxLink,
  h2: HeadingWithId('h2'),
  h3: HeadingWithId('h3'),
}

export function MDXProvider({ children }: { children: ReactNode }) {
  return <BaseMDXProvider components={components}>{children}</BaseMDXProvider>
}
