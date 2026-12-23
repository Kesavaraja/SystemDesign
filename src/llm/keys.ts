// API keys and provider settings. Kept apart from client.ts, so that pages can check for a key
// without loading the Anthropic SDK.

export type Provider = 'anthropic' | 'deepseek'

const ANTHROPIC_KEY_STORAGE = 'llm.anthropic.key'
const DEEPSEEK_KEY_STORAGE = 'llm.deepseek.key'
const PROVIDER_STORAGE = 'llm.provider'

export const ANTHROPIC_MODEL = 'claude-sonnet-5-5'
export const DEEPSEEK_MODEL = 'deepseek-chat'
export const DEEPSEEK_BASE_URL = 'https://api.deepseek.com/v1'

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
