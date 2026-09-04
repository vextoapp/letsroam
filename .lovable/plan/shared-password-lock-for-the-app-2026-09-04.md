# Shared password lock for the app

One password for the four of you. Anyone opening the URL sees an unlock screen first; nothing else in the app is reachable until they type it. Once unlocked, the browser stays unlocked for 30 days, so you type it once per phone.

## How it works

- New `/unlock` page: single password field, "Enter" button, generic "Incorrect password" on a wrong try.
- The password is checked on the server, never in the browser, and is stored as a project secret (not in the code).
- Success writes an encrypted, http-only cookie flag. Every other page checks that flag on the server and bounces to `/unlock` if it's missing.
- The existing "who are you?" crew picker stays as step two: password gets you in, then you pick Mohammad / Amrit / Maninder / Andrew as before.
- A small "Lock" option in the header clears the cookie for that device.

## Technical detail

- Secrets: `SITE_PASSWORD` (you enter it in a secure form) and `SESSION_SECRET` (auto-generated, encrypts the cookie). Neither is `VITE_`-prefixed, so neither ships to the browser.
- `src/lib/gate.functions.ts`: `unlockSite` (timing-safe hash compare, sets session), `lockSite` (clears session), `requireUnlocked` helper using `useSession` from `@tanstack/react-start/server`.
- New pathless layout `src/routes/_gated/route.tsx` with `beforeLoad` calling a server fn that throws `redirect({ to: "/unlock" })` when locked; the current pages (`index`, `itinerary`, `sights`, `meals`, `checklists`, `shop`, `budget`, `notes`) move under it. `CrewProvider` / `CrewGate` / `AppShell` wrapping moves from `__root.tsx` into that layout so `/unlock` renders bare.
- `src/routes/unlock.tsx`: public, own `head()` metadata, calls `unlockSite` via `useServerFn`, then navigates to `/`.
- No database or auth changes; trip data, checks, votes, notes, budget and shop all keep working exactly as now.

## One honest caveat

The trip content (itinerary, meals, lists) is bundled into the app's JavaScript, so the gate blocks the app UI rather than cryptographically hiding text from someone determined to dig through the bundle. For a private link shared with three mates that's the right trade-off. If you'd rather the content itself be unreadable while locked, say so and I'll move the trip data server-side instead — bigger change, slightly slower page loads.
