/** Browser-safe helpers for a person's own AI key. Stored only on this device. */
export type AiProvider = "openai" | "anthropic" | "google" | "openrouter" | "deepseek" | "qwen" | "mistral" | "xai" | "groq";
export type UserAiKey = { provider: AiProvider; key: string; model?: string | undefined };

export type ProviderInfo = { id: AiProvider; label: string; hint?: string; getKey: string; placeholder: string; defaultModel: string; baseURL?: string; featured?: boolean };

export const PROVIDERS: ProviderInfo[] = [
  { id: "openai", label: "OpenAI", getKey: "https://platform.openai.com/api-keys", placeholder: "sk-…", defaultModel: "gpt-4.1-mini", featured: true },
  { id: "anthropic", label: "Anthropic (Claude)", getKey: "https://console.anthropic.com/settings/keys", placeholder: "sk-ant-…", defaultModel: "claude-sonnet-4-5", featured: true },
  { id: "google", label: "Google Gemini", getKey: "https://aistudio.google.com/apikey", placeholder: "AIza…", defaultModel: "gemini-2.5-flash", featured: true },
  { id: "openrouter", label: "OpenRouter", hint: "One key, hundreds of models", getKey: "https://openrouter.ai/keys", placeholder: "sk-or-…", defaultModel: "openai/gpt-4.1-mini", baseURL: "https://openrouter.ai/api/v1", featured: true },
  { id: "deepseek", label: "DeepSeek", getKey: "https://platform.deepseek.com/api_keys", placeholder: "sk-…", defaultModel: "deepseek-chat", baseURL: "https://api.deepseek.com/v1" },
  { id: "qwen", label: "Qwen (Alibaba)", getKey: "https://bailian.console.alibabacloud.com/?apiKey=1", placeholder: "sk-…", defaultModel: "qwen-plus", baseURL: "https://dashscope-intl.aliyuncs.com/compatible-mode/v1" },
  { id: "mistral", label: "Mistral", getKey: "https://console.mistral.ai/api-keys", placeholder: "Your Mistral key", defaultModel: "mistral-medium-latest", baseURL: "https://api.mistral.ai/v1" },
  { id: "xai", label: "xAI (Grok)", getKey: "https://console.x.ai", placeholder: "xai-…", defaultModel: "grok-3-mini", baseURL: "https://api.x.ai/v1" },
  { id: "groq", label: "Groq", getKey: "https://console.groq.com/keys", placeholder: "gsk_…", defaultModel: "llama-3.3-70b-versatile", baseURL: "https://api.groq.com/openai/v1" },
];

export const PROVIDER_NAMES = "OpenAI, Anthropic, Google Gemini, OpenRouter, DeepSeek, Qwen, Mistral, Grok or Groq";

const KEY = "roam:ai-key";
const DEVICE = "roam:device-id";

export function loadAiKey(): UserAiKey | null {
  if (typeof window === "undefined") return null;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return v && v.provider && v.key ? v : null;
  } catch {
    return null;
  }
}
export function saveAiKey(k: UserAiKey) { localStorage.setItem(KEY, JSON.stringify(k)); }
export function clearAiKey() { localStorage.removeItem(KEY); }

export function deviceId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(DEVICE);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(DEVICE, id);
  }
  return id;
}

/** Validates a key payload arriving at the server. */
export function parseUserKey(v: unknown): UserAiKey | undefined {
  if (!v || typeof v !== "object") return undefined;
  const o = v as Record<string, unknown>;
  const provider = o["provider"];
  const key = o["key"];
  if (!PROVIDERS.some((p) => p.id === provider) || typeof key !== "string" || key.length < 8 || key.length > 400) return undefined;
  const model = typeof o["model"] === "string" && o["model"].length < 100 ? (o["model"] as string) : undefined;
  return { provider: provider as AiProvider, key: key.trim(), model };
}
