# One free plan, then bring your own AI key

## How it will work for people
- **First trip is free.** Anyone can plan one trip using Roam's AI, no setup.
- **Second trip onwards:** the trip builder shows a friendly card: "You've used your free plan. Add your own AI key to keep planning." with a button to Settings.
- **New Settings page** (`/settings`, linked in the top bar and footer): pick a provider (OpenAI, Anthropic, Google Gemini, OpenRouter), paste a key, tap "Test key", done. Short "where do I get a key?" links for each provider and a "Remove key" button.
- **Key stays on the phone.** It's saved only on that device and sent along with each planning request, used once, never stored on our side. This fits Vexto's privacy promise and means we never hold anyone's key.
- **Remixing a day / rebalancing jobs** on a trip that already exists stays free (small, cheap calls), but capped at 10 a day per trip so it can't be abused. With their own key, no cap.
- **Sample trip** and joining a friend's trip with a code never use AI, so they stay free.

## Honest limits of "once per user"
There are no accounts, so "one free plan" is tracked by device **and** a scrambled version of their internet address. Someone determined could clear their browser and switch networks to get another, but that's a lot of effort for one plan, so it stops casual abuse. The existing 5-an-hour cap is replaced by this.

## Copy updates
- FAQ "Is Roam free?" and "trip limit" answers, home hero line, Privacy page (keys never leave your device except to the AI provider you chose), Terms (you pay your provider for usage).

## Technical details
- `limits.ts`: `FREE_PLANS_PER_CALLER = 1`, `REMIX_PER_TRIP_PER_DAY = 10` + tests.
- `ai.server.ts`: `generateStructured` takes optional `{provider, key, model}`; OpenAI/OpenRouter via `createOpenAI` with base URL, Anthropic via `@ai-sdk/anthropic`, Gemini via `@ai-sdk/google`. Default models chosen per provider. Map 401 to "That key didn't work", 429/402 to provider-specific messages.
- `trips.functions.ts`: `createTrip` counts trips by `creator_hash` (all time) plus a device id; if over the free allowance and no user key, return `{needsKey: true}` instead of throwing. Remix/rebalance check a daily count unless a key is sent. Keys are validated with zod, never logged or saved.
- New `testAiKey` server function (tiny call) for the "Test key" button.
- `src/lib/ai-key.ts`: device storage helpers; `src/routes/settings.tsx` with head metadata.
- New column `trips.used_own_key` (bool) so free-count only counts free plans.
- Save to memory: "one free AI plan per user; after that, bring-your-own key."
