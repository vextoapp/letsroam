/** Browser-safe helpers for a person's own AI key. Stored only on this device. */
export type AiProvider = "openai" | "anthropic" | "google" | "openrouter";
export type UserAiKey = { provider: AiProvider; key: string; model?: string | undefined };

export const PROVIDERS: { id: AiProvider; label: string; getKey: string; placeholder: string; defaultModel: string }[] = [
  { id: "openai", label: "OpenAI", getKey: "https://platform.openai.com/api-keys", placeholder: "sk-…", defaultModel: "gpt-4.1-mini" },
  { id: "anthropic", label: "Anthropic (Claude)", getKey: "https://console.anthropic.com/settings/keys", placeholder: "sk-ant-…", defaultModel: "claude-sonnet-4-5" },
  { id: "google", label: "Google Gemini", getKey: "https://aistudio.google.com/apikey", placeholder: "AIza…", defaultModel: "gemini-2.5-flash" },
  { id: "openrouter", label: "OpenRouter", getKey: "https://openrouter.ai/keys", placeholder: "sk-or-…", defaultModel: "openai/gpt-4.1-mini" },
];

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
