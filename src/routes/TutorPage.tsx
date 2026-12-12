import { useState } from 'react'
import { TutorChat } from '../components/TutorChat'
import { ApiKeyGate } from '../components/ApiKeyGate'
import { getApiKey } from '../llm/client'

export function TutorPage() {
  const [hasKey, setHasKey] = useState(!!getApiKey())

  if (!hasKey) {
    return (
      <div className="py-8">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold">AI tutor</h1>
          <p className="mt-2 text-muted">Add your Anthropic API key to start.</p>
        </header>
        <ApiKeyGate onSaved={() => setHasKey(true)} />
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-14rem)] flex-col">
      <header className="mb-4">
        <h1 className="text-2xl font-bold">AI tutor</h1>
        <p className="text-sm text-muted">
          Ask about any pattern, work through a design, or get quizzed. Powered by Claude, your key.
        </p>
      </header>
      <TutorChat />
    </div>
  )
}
