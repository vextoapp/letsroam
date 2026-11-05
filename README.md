<div align="center">

<img src="public/icon-192.png" alt="Roam logo" width="96" height="96" />

# Roam

**Plan a group trip in minutes. Edit it together. Use it offline on the road.**

Free · No sign-up · No tracking · Works offline

[Live app](https://roam.vexto.app) · [Sample trip](https://roam.vexto.app/t/demo12apostles) · [FAQ](https://roam.vexto.app/faq) · A [Vexto](https://vexto.app) app

</div>

---

## What is Roam?

Roam is an AI group trip planner and installable web app (PWA). Answer a few quick questions — where, when, who's coming, budget, food needs, vibe — and Roam drafts the whole trip. Share a link and a 6-character code with your crew and everyone plans, ticks and tracks together, even without signal.

There are no accounts. The trip code is the only key.

## Features

- **Vibe Builder** – a short, swipeable question flow that turns your answers into a trip brief.
- **AI-drafted plan** – day-by-day itinerary with times, drive legs and map links, must-see sights, meals and recipes matching dietary needs, a grocery list, daily budget, packing list and safety reminders.
- **Edit together** – everyone with the code can tick items, vote in polls, add notes and log spends.
- **Remix** – ask the AI to rework a single day ("cheaper", "more chill") or rebalance roles.
- **Roles & fair chores** – each person gets a fun role and a balanced bring-list.
- **Live mode** – Now / Next timeline and on-the-day re-planning ("running late", "it's raining").
- **Budget & settle-up** – planned vs actual spend, per-person share and who-owes-whom.
- **Trip recap** – a shareable story of the trip once it's over.
- **Offline-first** – changes queue locally and sync when you're back online.
- **Bring your own AI key** – one free plan per person, then plug in your own key (OpenAI, Anthropic, Google Gemini, OpenRouter, DeepSeek, Qwen, Mistral, xAI, Groq). Keys stay on the device.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | [TanStack Start](https://tanstack.com/start) v1 (React 19, SSR, server functions) |
| Build | Vite 7 |
| Styling | Tailwind CSS v4, shadcn/ui, Radix primitives |
| Backend | Lovable Cloud (Postgres with row-level security) |
| AI | Lovable AI Gateway via the Vercel AI SDK, or the user's own provider key |
| Offline | `vite-plugin-pwa` service worker + local outbox |
| Runtime | Edge (Cloudflare Workers compatible) |
| Tests | Vitest |

## Project structure

```text
src/
  routes/            File-based routes (pages + server routes such as sitemap.xml)
    t.$tripId.*.tsx  Trip screens: overview, plan, lists, food, budget, live, recap
  components/        Shared UI (site header/footer, install prompt, shadcn/ui)
  lib/
    trips.functions.ts  Server functions: create, join, read, write, remix trips
    trips.server.ts     Server-only helpers: access cookie, hashing, prompts
    ai.server.ts        AI calls (gateway or user key), structured output
    plan-schema.ts      Typed schema for the AI-generated plan
    trip-client.ts      Client sync: polling, optimistic updates, offline outbox
    limits.ts           Free-plan and remix limits
    ai-key.ts           Provider list + on-device key storage
    pwa.ts              Guarded service-worker registration
public/              Icons, manifest, robots.txt, OG image
supabase/            Backend config and migrations
```

## How it works

- **Access:** joining a trip with its code sets a signed, per-device cookie. All reads and writes go through server functions that check it. Database tables have RLS on with no public policies.
- **Data model:** the AI plan is one JSON document per trip; ticks, votes, spends and notes are separate rows keyed by stable item ids, so remixes don't wipe progress.
- **Offline:** every write is applied optimistically and queued in a local outbox, then replayed when the connection returns.
- **Demo trip:** trips flagged `is_demo` are readable without a code and refuse all writes.
- **AI limits:** one free plan per person (hashed IP / device id) and 10 free remixes per trip per day; beyond that the person's own key is sent per request and never stored on the server.

## Getting started

Requires [Bun](https://bun.sh) (or Node.js 20+ with npm).

```sh
git clone <this-repository-url>
cd <repository-name>
bun install
cp .env.example .env   # fill in your backend values
bun run dev            # http://localhost:8080
```

### Scripts

| Command | What it does |
| --- | --- |
| `bun run dev` | Start the dev server |
| `bun run build` | Production build |
| `bun run preview` | Preview the production build |
| `bun run lint` | Lint with ESLint |
| `bun run format` | Format with Prettier |
| `bunx vitest run` | Run unit tests |

### Environment variables

See [`.env.example`](.env.example). Only publishable keys belong in the client (`VITE_*`). The AI gateway key and other secrets are provided by the hosting environment and must never be committed.

> Offline mode and the install prompt only run on the published site, not in local dev or the editor preview.

## Privacy

No accounts, no ads, no tracking. Trips are stored online so the crew can share them — anyone with the link and code can view and edit a trip. Personal AI keys stay on the device. See the [Privacy policy](https://roam.vexto.app/privacy) and [Terms](https://roam.vexto.app/terms).

## Contributing

Issues and pull requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). To report a security issue, follow [SECURITY.md](SECURITY.md).

## Built with Lovable

This project is developed with [Lovable](https://lovable.dev/projects/e3092466-5736-40c5-9cd4-1eb10b68a127). Changes made in Lovable are committed to this repository, and pushes to `main` sync back into Lovable.

## License

Released under the [MIT License](LICENSE) — © 2026 Vexto. You are free to use,
copy, modify, merge, publish, distribute, sublicense and sell copies of this
software, as long as the copyright and licence notice come with it. The software
is provided as-is, with no warranty.

Questions about the licence or anything else: **vextoapp@proton.me**.
