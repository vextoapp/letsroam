import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { streamText, generateText, Output, NoObjectGeneratedError, APICallError, type LanguageModel } from "ai";
import { z } from "zod/v4";

function zodJsonSchema(s: z.ZodType) {
  try { return z.toJSONSchema(s); } catch { return {}; }
}
import { PROVIDERS, type UserAiKey } from "./ai-key";

// Free plans run on Cloudflare Workers AI (OpenAI-compatible endpoint, free daily
// allowance shared with other Vexto apps; see FREE_AI_PER_DAY in limits.ts).
const FREE_MODEL = "@cf/meta/llama-4-scout-17b-16e-instruct";

// Workers AI sometimes sends a token as a JSON number ("content":300), which the
// AI SDK rejects. Turn those back into strings, in streams and plain responses.
function stringifyContent(json: string): string {
  try {
    const d = JSON.parse(json);
    for (const c of d.choices ?? []) {
      for (const part of [c.delta, c.message]) {
        if (part && typeof part.content === "number") part.content = String(part.content);
      }
    }
    return JSON.stringify(d);
  } catch {
    return json;
  }
}

const workersAiFetch: typeof fetch = async (input, init) => {
  const res = await fetch(input, init);
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || !res.body) return res;
  if (type.includes("application/json")) {
    return new Response(stringifyContent(await res.text()), { status: res.status, headers: res.headers });
  }
  if (!type.includes("text/event-stream")) return res;
  let buffer = "";
  const encoder = new TextEncoder();
  const fixLine = (line: string) =>
    line.startsWith("data: ") && line !== "data: [DONE]" ? "data: " + stringifyContent(line.slice(6)) : line;
  const body = res.body.pipeThrough(new TextDecoderStream()).pipeThrough(
    new TransformStream<string, Uint8Array>({
      transform(chunk, controller) {
        buffer += chunk;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) controller.enqueue(encoder.encode(fixLine(line) + "\n"));
      },
      flush(controller) {
        if (buffer) controller.enqueue(encoder.encode(fixLine(buffer)));
      },
    }),
  );
  return new Response(body, { status: res.status, headers: res.headers });
};

function freeModel(): LanguageModel {
  const account = process.env["CF_ACCOUNT_ID"];
  const token = process.env["CF_AI_TOKEN"];
  if (!account || !token) throw new Error("AI is not configured for this app.");
  return createOpenAI({ apiKey: token, baseURL: `https://api.cloudflare.com/client/v4/accounts/${account}/ai/v1`, fetch: workersAiFetch }).chat(FREE_MODEL);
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
    if (s === 429) throw new Error("Roam's free planner has hit today's limit. Add your own AI key in Settings to keep planning, or try again tomorrow.");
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
  const own = !!userKey;
  const model = userKey ? userModel(userKey) : freeModel();
  // Workers AI stops at 256 output tokens unless asked for more; a full plan needs several thousand.
  const limits = own ? {} : { maxOutputTokens: 8192 };
  // Workers AI's Llama can't do strict structured output (it fails after ~40 s), so the
  // free planner goes straight to the plain-JSON route below.
  if (own) {
    try {
      const r = streamText({ model, instructions, prompt, output: Output.object({ schema }) });
      return (await r.output) as z.infer<S>;
    } catch (e) {
      const formatIssue = NoObjectGeneratedError.isInstance(e) || (APICallError.isInstance(e) && e.statusCode === 400);
      if (!formatIssue) mapError(e, own);
    }
  }
  // Looser retry: some models can't do strict structured output; ask for plain JSON and validate ourselves.
  try {
    const { text } = await generateText({
      model,
      instructions,
      ...limits,
      prompt: `${prompt}\n\nReply with ONLY a JSON object matching this JSON Schema, no prose, no code fences:\n${JSON.stringify(zodJsonSchema(schema))}`,
    });
    const raw = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
    const parsed = schema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data as z.infer<S>;
  } catch (e) {
    if (APICallError.isInstance(e)) mapError(e, own);
  }
  throw new Error(own ? "This model struggled with the trip format. Try a different model or provider in Settings." : "The planner got muddled. Try again in a moment.");
}

/** Tiny call to check a person's key works. */
export async function testKey(userKey: UserAiKey) {
  try {
    await generateText({ model: userModel(userKey), prompt: "Reply with OK.", maxOutputTokens: 16 });
  } catch (e) {
    mapError(e, true);
  }
}
