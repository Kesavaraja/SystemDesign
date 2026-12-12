import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  hint?: string
  action?: ReactNode
}

export function EmptyState({ icon, title, hint, action }: EmptyStateProps) {
  return (
    <div className="mx-auto my-16 flex max-w-md flex-col items-center gap-3 rounded-xl border border-border/40 px-8 py-12 text-center">
      {icon && <div className="text-muted/70">{icon}</div>}
      <h2 className="text-lg font-medium text-text">{title}</h2>
      {hint && <p className="text-sm text-muted/80">{hint}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
