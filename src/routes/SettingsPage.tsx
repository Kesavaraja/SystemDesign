import { Check, CheckCircle2, KeyRound, Plus, RotateCcw, ShieldCheck, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ApiKeyGate } from '../components/ApiKeyGate'
import {
  clearApiKey,
  getActiveProvider,
  getApiKey,
  hasAnyKey,
  maskKey,
  PROVIDERS,
  setActiveProvider,
  type Provider,
} from '../llm/client'
import { topics } from '../content'
import { useVisitedSet } from '../progress/visited'

function ReadingProgressCard() {
  const { count, reset } = useVisitedSet()
  const [confirming, setConfirming] = useState(false)
  const total = topics.length
  const pct = total > 0 ? Math.round((count / total) * 100) : 0

  return (
    <section className="card">
      <div className="flex items-center gap-2 text-accent">
        <CheckCircle2 size={18} />
        <h2 className="text-lg font-semibold">Reading progress</h2>
      </div>
      <p className="mt-2 text-sm text-muted">
        Topics are marked read after you scroll 60% or stay on the page for 45 seconds. Stored in
        <code className="mx-1">localStorage</code> on this device.
      </p>
      <div className="mt-4 flex items-center gap-3">
        <div className="h-1.5 w-full max-w-sm overflow-hidden rounded-full border border-border bg-border/20">
          <div className="h-full bg-accent transition-[width]" style={{ width: `${pct}%` }} />
        </div>
        <span className="text-sm font-medium">
          {count} / {total}{' '}
          <span className="text-muted">· {pct}%</span>
        </span>
      </div>
      <div className="mt-4 flex items-center gap-3">
        {!confirming ? (
          <button type="button" className="btn" onClick={() => setConfirming(true)} disabled={count === 0}>
            <RotateCcw size={16} /> Reset reading progress
          </button>
        ) : (
          <>
            <button
              type="button"
              className="btn border-bad text-bad hover:border-bad"
              onClick={() => {
                reset()
                setConfirming(false)
              }}
            >
              <Trash2 size={16} /> Confirm reset
            </button>
            <button type="button" className="btn" onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </>
        )}
      </div>
    </section>
  )
}

function ProviderRow({
  provider,
  active,
  onChange,
}: {
  provider: Provider
  active: Provider
  onChange: () => void
}) {
  const info = PROVIDERS[provider]
  const key = getApiKey(provider)
  const isActive = provider === active

  if (!key) {
    return (
      <div className="flex items-center justify-between rounded-lg border border-dashed border-border/60 bg-bg/40 px-4 py-3">
        <div>
          <p className="text-sm font-medium">{info.label}</p>
          <p className="text-xs text-muted">No key saved.</p>
        </div>
        <span className="text-xs text-muted">Add below</span>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-between rounded-lg border border-border/60 px-4 py-3">
      <div>
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium">{info.label}</p>
          {isActive && (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] uppercase tracking-wider text-accent">
              <Check size={10} /> Active
            </span>
          )}
        </div>
        <p className="mt-1 font-mono text-xs text-muted">{maskKey(key)}</p>
        <p className="mt-1 text-[11px] text-muted/70">Sent only to {info.apiHost}</p>
      </div>
      <div className="flex items-center gap-2">
        {!isActive && (
          <button
            type="button"
            className="btn text-xs"
            onClick={() => {
              setActiveProvider(provider)
              onChange()
            }}
          >
            Use this
          </button>
        )}
        <button
          type="button"
          className="btn text-xs"
          onClick={() => {
            clearApiKey(provider)
            onChange()
          }}
        >
          <Trash2 size={14} /> Delete
        </button>
      </div>
    </div>
  )
}

export function SettingsPage() {
  const [, setTick] = useState(0)
  const bump = () => setTick((n) => n + 1)
  const anyKey = hasAnyKey()

  if (!anyKey) {
    return (
      <div className="py-8">
        <h1 className="mb-6 text-3xl font-bold">Settings</h1>
        <ApiKeyGate onSaved={bump} />
        <div className="mt-8">
          <ReadingProgressCard />
        </div>
      </div>
    )
  }

  const active = getActiveProvider()
  const missingProviders = (Object.keys(PROVIDERS) as Provider[]).filter((p) => !getApiKey(p))

  return (
    <div className="mx-auto max-w-2xl space-y-8 py-8">
      <h1 className="text-3xl font-bold">Settings</h1>

      <section className="card">
        <div className="flex items-center gap-2 text-accent">
          <KeyRound size={18} />
          <h2 className="text-lg font-semibold">LLM provider keys</h2>
        </div>
        <p className="mt-2 text-sm text-muted">
          Add a key for any provider you want to use. The active one powers the AI tutor, estimation,
          mock, and interview pages.
        </p>

        <div className="mt-4 space-y-3">
          {(Object.keys(PROVIDERS) as Provider[]).map((p) => (
            <ProviderRow key={p} provider={p} active={active} onChange={bump} />
          ))}
        </div>

        {missingProviders.length > 0 && (
          <details className="mt-4 rounded-lg border border-border/60 bg-bg/40">
            <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-sm text-muted hover:text-foreground">
              <Plus size={14} /> Add another provider key
            </summary>
            <div className="border-t border-border/40 p-4">
              <ApiKeyGate onSaved={bump} />
            </div>
          </details>
        )}

        <p className="mt-4 flex items-center gap-2 text-xs text-muted">
          <ShieldCheck size={14} /> Keys live in <code>localStorage</code> on this device only. No
          server holds them.
        </p>
      </section>

      <ReadingProgressCard />

      <section className="card">
        <h2 className="mb-2 text-lg font-semibold">Privacy</h2>
        <p className="text-sm text-muted">
          This app has no backend. There is nothing to sign in to, nothing to track, and nothing saved
          outside your browser. Your lessons, your pace, your data.
        </p>
      </section>
    </div>
  )
}
