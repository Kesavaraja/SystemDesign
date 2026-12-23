import Anthropic from '@anthropic-ai/sdk'
import type { ChatMessage } from '../types'
import {
  ANTHROPIC_MODEL,
  DEEPSEEK_BASE_URL,
  DEEPSEEK_MODEL,
  getActiveProvider,
  getApiKey,
  type Provider,
} from './keys'

export * from './keys'

export interface LLMClient {
  stream(messages: ChatMessage[], system: string): AsyncIterable<string>
  complete(messages: ChatMessage[], system: string): Promise<string>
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
