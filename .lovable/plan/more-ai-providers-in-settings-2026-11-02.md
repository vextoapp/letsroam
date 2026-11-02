# More AI providers in Settings

## Recommendation
OpenRouter already gives access to DeepSeek, Qwen, Mistral, Llama, Grok and hundreds more with one key, so nobody is truly stuck today. Still, many people already hold a direct key, and DeepSeek and Qwen are very cheap, so adding a short list of direct options is worth it. Keep it to the popular ones so the page stays simple.

## Add these (all plug in the same way, small change)
- **DeepSeek** — very cheap, popular worldwide.
- **Qwen (Alibaba Cloud)** — popular in Asia, cheap.
- **Mistral** — European, privacy-minded users like it (fits Vexto).
- **xAI (Grok)**.
- **Groq** — very fast, has free-tier keys.

Skip for now: Perplexity (search-focused, weak at structured plans), Cohere, Together/Fireworks (OpenRouter covers them), local models like Ollama (can't reach someone's laptop from our server).

## Settings page changes
- Provider picker shows the 3 big ones first, then a "More providers" row with the five above, OpenRouter labelled "One key, hundreds of models".
- Each has its own "Get a key" link, key format hint and sensible default model.
- FAQ, Privacy and the "free plan used" screen list the new names.

## Honest caveat
Some of these models are less reliable at producing the exact trip format Roam needs. If a model returns a messy answer, Roam automatically retries once in a looser mode; if it still fails, the person sees "This model struggled with the trip format — try a different model or provider."

## Technical details
- `ai-key.ts`: extend `AiProvider` and `PROVIDERS` with `deepseek` (api.deepseek.com/v1, `deepseek-chat`), `qwen` (dashscope-intl.aliyuncs.com/compatible-mode/v1, `qwen-plus`), `mistral` (api.mistral.ai/v1, `mistral-medium-latest`), `xai` (api.x.ai/v1, `grok-3-mini`), `groq` (api.groq.com/openai/v1, `llama-3.3-70b-versatile`), plus `baseURL` and `featured` fields.
- `ai.server.ts`: OpenAI-compatible providers use `createOpenAI({ baseURL }).chat(model)`; on `NoObjectGeneratedError` or a 400 about response_format, retry once with plain text + "reply with JSON only" and parse with the zod schema. New friendly error for a second failure.
- `parseUserKey` accepts the new ids; tests added for accepted/rejected provider ids.
- Update the memory note's provider list.
