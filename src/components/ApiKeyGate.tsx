import { KeyRound, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { PROVIDERS, setApiKey, type Provider } from '../llm/client'

export function ApiKeyGate({ onSaved }: { onSaved: () => void }) {
  const [provider, setProvider] = useState<Provider>('anthropic')
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const info = PROVIDERS[provider]

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const v = value.trim()
    if (!v.startsWith(info.keyPrefix)) {
      setError(`Looks like that's not a ${info.label} key (expected prefix "${info.keyPrefix}").`)
      return
    }
    setApiKey(provider, v)
    onSaved()
  }

  return (
    <div className="mx-auto max-w-lg card">
      <div className="flex items-center gap-2 text-accent">
        <KeyRound size={18} />
        <h2 className="text-lg font-semibold">Bring your own key</h2>
      </div>
      <p className="mt-2 text-sm text-muted">
        The AI features call the provider directly from your browser using your own API key. The key
        is saved only in <code>localStorage</code> on this device and is sent only to{' '}
        <code>{info.apiHost}</code>. There is no backend. Delete it any time on the Settings page.
      </p>

      <div className="mt-4 inline-flex rounded-lg border border-border/60 p-0.5 text-sm">
        {(Object.values(PROVIDERS)).map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setProvider(p.id)
              setError(null)
              setValue('')
            }}
            className={`rounded-md px-3 py-1 transition ${
              provider === p.id
                ? 'bg-accent/15 text-accent'
                : 'text-muted hover:text-foreground'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-4 space-y-3">
        <input
          type="password"
          autoFocus
          placeholder={info.placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2 font-mono text-sm outline-none focus:border-accent"
        />
        {error && <p className="text-sm text-bad">{error}</p>}
        <button type="submit" className="btn-primary w-full justify-center">
          Save {info.label} key
        </button>
      </form>
      <p className="mt-4 flex items-center gap-2 text-xs text-muted">
        <ShieldCheck size={14} /> Get a key at {info.consoleUrl}. Costs per request are typically
        fractions of a cent.
      </p>
    </div>
  )
}
