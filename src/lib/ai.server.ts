import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { streamText, generateText, Output, NoObjectGeneratedError, APICallError, type LanguageModel } from "ai";
import { z } from "zod/v4";

function zodJsonSchema(s: z.ZodType) {
  try { return z.toJSONSchema(s); } catch { return {}; }
}
import { PROVIDERS, type UserAiKey } from "./ai-key";

const GATEWAY = "https://ai.gateway.lovable.dev/v1";
const MODEL = "openai/gpt-6-astra";
const RUN_ID = "X-Lovable-AIG-Run-ID";

function runIdFetch() {
  let runId: string | undefined;
  return async (input: RequestInfo | URL, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    if (runId && !headers.has(RUN_ID)) headers.set(RUN_ID, runId);
    const res = await fetch(input, { ...init, headers });
    runId ??= res.headers.get(RUN_ID)?.trim() || undefined;
    return res;
  };
}

function userModel(u: UserAiKey): LanguageModel {
  const info = PROVIDERS.find((p) => p.id === u.provider)!;
  const model = u.model || info.defaultModel;
  switch (u.provider) {
    case "openai":
      return createOpenAI({ apiKey: u.key })(model);
    case "anthropic":
      return createAnthropic({ apiKey: u.key })(model);
    case "google":
      return createGoogleGenerativeAI({ apiKey: u.key })(model);
    default:
      return createOpenAI({ apiKey: u.key, baseURL: info.baseURL! }).chat(model);
  }
}

function mapError(e: unknown, own: boolean): never {
  if (NoObjectGeneratedError.isInstance(e)) throw new Error("The planner got muddled. Try again in a moment.");
  if (APICallError.isInstance(e)) {
    const s = e.statusCode;
    console.error("AI error", own ? "(own key)" : "(gateway)", s);
    if (own) {
      if (s === 401 || s === 403) throw new Error("That AI key didn't work. Check it in Settings.");
      if (s === 402 || s === 429) throw new Error("Your AI provider says you're out of credit or rate-limited. Check your account with them.");
      if (s === 404) throw new Error("Your AI provider doesn't offer that model. Clear the model box in Settings.");
      throw new Error("Your AI provider couldn't respond. Try again shortly.");
    }
    if (s === 402) throw new Error("Roam's free planner is out of credit right now. Add your own AI key in Settings to keep planning.");
    if (s === 429) throw new Error("The planner is busy right now. Wait a minute and try again.");
    if (s === 403) throw new Error("The AI planner isn't available right now.");
    throw new Error("The planner couldn't respond. Try again shortly.");
  }
  console.error(own ? "AI error (own key)" : e);
  throw new Error("The planner couldn't respond. Try again shortly.");
}

/** Streams a structured call and returns the parsed object. Uses the person's own key when given. */
export async function generateStructured<S extends z.ZodType>(
  schema: S,
  instructions: string,
  prompt: string,
  userKey?: UserAiKey,
): Promise<z.infer<S>> {
  if (userKey) {
    try {
      const r = streamText({ model: userModel(userKey), instructions, prompt, output: Output.object({ schema }) });
      return (await r.output) as z.infer<S>;
    } catch (e) {
      const formatIssue = NoObjectGeneratedError.isInstance(e) || (APICallError.isInstance(e) && e.statusCode === 400);
      if (!formatIssue) mapError(e, true);
    }
    // Looser retry: some models can't do strict structured output; ask for plain JSON and validate ourselves.
    try {
      const { text } = await generateText({
        model: userModel(userKey),
        instructions,
        prompt: `${prompt}\n\nReply with ONLY a JSON object matching this JSON Schema, no prose, no code fences:\n${JSON.stringify(zodJsonSchema(schema))}`,
      });
      const raw = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
      const parsed = schema.safeParse(JSON.parse(raw));
      if (parsed.success) return parsed.data as z.infer<S>;
    } catch (e) {
      if (APICallError.isInstance(e)) mapError(e, true);
    }
    throw new Error("This model struggled with the trip format — try a different model or provider in Settings.");
  }
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("AI is not configured for this app.");
  const provider = createOpenAI({
    baseURL: GATEWAY,
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: runIdFetch(),
  });
  const result = streamText({
    model: provider.responses(MODEL),
    instructions,
    prompt,
    output: Output.object({ schema }),
    providerOptions: {
      openai: {
        forceReasoning: true,
        reasoningEffort: "low",
        reasoningSummary: "auto",
        store: false,
        include: ["reasoning.encrypted_content"],
      },
    },
  });
  try {
    return (await result.output) as z.infer<S>;
  } catch (e) {
    mapError(e, false);
  }
}

/** Tiny call to check a person's key works. */
export async function testKey(userKey: UserAiKey) {
  try {
    await generateText({ model: userModel(userKey), prompt: "Reply with OK.", maxOutputTokens: 16 });
  } catch (e) {
    mapError(e, true);
  }
}
