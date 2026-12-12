import Anthropic from '@anthropic-ai/sdk'
import type { ChatMessage } from '../types'

export type Provider = 'anthropic' | 'deepseek'

const ANTHROPIC_KEY_STORAGE = 'llm.anthropic.key'
const DEEPSEEK_KEY_STORAGE = 'llm.deepseek.key'
const PROVIDER_STORAGE = 'llm.provider'

const ANTHROPIC_MODEL = 'claude-sonnet-5-5'
const DEEPSEEK_MODEL = 'deepseek-chat'
const DEEPSEEK_BASE_URL = 'https://api.deepseek.com/v1'

export interface ProviderInfo {
  id: Provider
  label: string
  keyPrefix: string
  placeholder: string
  consoleUrl: string
  apiHost: string
}

export const PROVIDERS: Record<Provider, ProviderInfo> = {
  anthropic: {
    id: 'anthropic',
    label: 'Anthropic',
    keyPrefix: 'sk-ant-',
    placeholder: 'sk-ant-...',
    consoleUrl: 'console.anthropic.com',
    apiHost: 'api.anthropic.com',
  },
  deepseek: {
    id: 'deepseek',
    label: 'DeepSeek',
    keyPrefix: 'sk-',
    placeholder: 'sk-...',
    consoleUrl: 'platform.deepseek.com',
    apiHost: 'api.deepseek.com',
  },
}

export interface LLMClient {
  stream(messages: ChatMessage[], system: string): AsyncIterable<string>
  complete(messages: ChatMessage[], system: string): Promise<string>
}

function storageKey(provider: Provider): string {
  return provider === 'anthropic' ? ANTHROPIC_KEY_STORAGE : DEEPSEEK_KEY_STORAGE
}

export function getApiKey(provider?: Provider): string | null {
  const p = provider ?? getActiveProvider()
  return localStorage.getItem(storageKey(p))
}

export function setApiKey(provider: Provider, key: string) {
  localStorage.setItem(storageKey(provider), key.trim())
  if (!localStorage.getItem(PROVIDER_STORAGE)) {
    setActiveProvider(provider)
  }
}

export function clearApiKey(provider: Provider) {
  localStorage.removeItem(storageKey(provider))
  if (getActiveProvider() === provider) {
    const other: Provider = provider === 'anthropic' ? 'deepseek' : 'anthropic'
    if (localStorage.getItem(storageKey(other))) {
      setActiveProvider(other)
    } else {
      localStorage.removeItem(PROVIDER_STORAGE)
    }
  }
}

export function getActiveProvider(): Provider {
  const stored = localStorage.getItem(PROVIDER_STORAGE) as Provider | null
  if (stored === 'anthropic' || stored === 'deepseek') return stored
  if (localStorage.getItem(ANTHROPIC_KEY_STORAGE)) return 'anthropic'
  if (localStorage.getItem(DEEPSEEK_KEY_STORAGE)) return 'deepseek'
  return 'anthropic'
}

export function setActiveProvider(provider: Provider) {
  localStorage.setItem(PROVIDER_STORAGE, provider)
}

export function hasAnyKey(): boolean {
  return !!(
    localStorage.getItem(ANTHROPIC_KEY_STORAGE) ||
    localStorage.getItem(DEEPSEEK_KEY_STORAGE)
  )
}

export function maskKey(key: string): string {
  if (key.length <= 10) return '•'.repeat(key.length)
  return `${key.slice(0, 7)}…${key.slice(-4)}`
}

class AnthropicBrowserClient implements LLMClient {
  private client(): Anthropic {
    const key = getApiKey('anthropic')
    if (!key) throw new Error('No Anthropic API key configured')
    return new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true })
  }

  async *stream(messages: ChatMessage[], system: string): AsyncIterable<string> {
    const stream = await this.client().messages.stream({
      model: ANTHROPIC_MODEL,
      max_tokens: 2048,
      system,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    })
    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        event.delta.type === 'text_delta'
      ) {
        yield event.delta.text
      }
    }
  }

  async complete(messages: ChatMessage[], system: string): Promise<string> {
    const resp = await this.client().messages.create({
      model: ANTHROPIC_MODEL,
      max_tokens: 2048,
      system,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    })
    const parts = resp.content
      .filter((c): c is Extract<typeof c, { type: 'text' }> => c.type === 'text')
      .map((c) => c.text)
    return parts.join('\n')
  }
}

class DeepSeekClient implements LLMClient {
  private key(): string {
    const k = getApiKey('deepseek')
    if (!k) throw new Error('No DeepSeek API key configured')
    return k
  }

  private payload(messages: ChatMessage[], system: string, stream: boolean) {
    return {
      model: DEEPSEEK_MODEL,
      stream,
      max_tokens: 2048,
      messages: [
        { role: 'system', content: system },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }
  }

  async *stream(messages: ChatMessage[], system: string): AsyncIterable<string> {
    const resp = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.key()}`,
      },
      body: JSON.stringify(this.payload(messages, system, true)),
    })
    if (!resp.ok || !resp.body) {
      const text = await resp.text().catch(() => '')
      throw new Error(`DeepSeek error ${resp.status}: ${text || resp.statusText}`)
    }
    const reader = resp.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''
      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed.startsWith('data:')) continue
        const data = trimmed.slice(5).trim()
        if (!data || data === '[DONE]') continue
        try {
          const chunk = JSON.parse(data)
          const delta = chunk?.choices?.[0]?.delta?.content
          if (typeof delta === 'string' && delta.length > 0) yield delta
        } catch {
          // ignore malformed chunk
        }
      }
    }
  }

  async complete(messages: ChatMessage[], system: string): Promise<string> {
    const resp = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.key()}`,
      },
      body: JSON.stringify(this.payload(messages, system, false)),
    })
    if (!resp.ok) {
      const text = await resp.text().catch(() => '')
      throw new Error(`DeepSeek error ${resp.status}: ${text || resp.statusText}`)
    }
    const json = await resp.json()
    const content = json?.choices?.[0]?.message?.content
    return typeof content === 'string' ? content : ''
  }
}

const anthropicClient = new AnthropicBrowserClient()
const deepseekClient = new DeepSeekClient()

function clientFor(provider: Provider): LLMClient {
  return provider === 'anthropic' ? anthropicClient : deepseekClient
}

export const llm: LLMClient = {
  stream(messages, system) {
    return clientFor(getActiveProvider()).stream(messages, system)
  },
  complete(messages, system) {
    return clientFor(getActiveProvider()).complete(messages, system)
  },
}
