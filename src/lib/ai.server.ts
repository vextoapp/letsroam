import { createOpenAI } from "@ai-sdk/openai";
import { streamText, Output, NoObjectGeneratedError, APICallError } from "ai";
import type { z } from "zod/v4";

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

/** Streams a structured Responses call and returns the parsed object. */
export async function generateStructured<S extends z.ZodType>(
  schema: S,
  instructions: string,
  prompt: string,
): Promise<z.infer<S>> {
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
    if (NoObjectGeneratedError.isInstance(e)) {
      throw new Error("The planner got muddled. Try again in a moment.");
    }
    if (APICallError.isInstance(e)) {
      const s = e.statusCode;
      console.error("AI gateway error", s, e.responseBody);
      if (s === 402) throw new Error("AI credits have run out for this app. Top up in Settings → Plans & credits.");
      if (s === 429) throw new Error("The planner is busy right now. Wait a minute and try again.");
      if (s === 403) throw new Error("The AI planner isn't available for this workspace right now.");
      throw new Error("The planner couldn't respond. Try again shortly.");
    }
    console.error(e);
    throw new Error("The planner couldn't respond. Try again shortly.");
  }
}
