# Roamly-style AI Trip Planner (replaces the Twelve Apostles app)

Anyone can plan a group trip: answer a few fun questions, AI drafts the whole thing, the crew edits it together, then uses it live on the road and gets a story recap afterwards. Installable on phones and works offline.

## The experience

**1. Start a trip (the "Vibe Builder")**
- Swipeable question cards: where from/to (or "surprise me"), dates, who's coming (names), budget level, dietary needs (halal, veg, etc.), transport, sleep style (camping, motel, Airbnb).
- Pick a **vibe** with big mood tiles: Chill, Adventure, Foodie, Chaos Mode, Culture, Romantic, Family-safe. Vibe sliders: pace (slow to packed), spend, early bird vs night owl.
- Tap "Plan it" and watch the AI build the trip live, section by section.

**2. The AI draft** (everything the old app had, generated for any trip)
- Day-by-day itinerary with times, drive legs, stops and Maps links.
- Must-see sights + "if you have time" extras.
- Meals and simple recipes matching dietary needs, plus a grouped grocery list.
- Daily budget plan.
- Packing list tuned to destination weather and activities.
- Reminders and safety tips.

**3. Edit together**
- Every item is editable, deletable, reorderable; add your own.
- "Remix" buttons: ask AI to redo one day, swap a stop, make it cheaper, or change the vibe.
- Campsite/accommodation-style polls for any decision.

**4. Roles + fair chores**
- AI hands each person a fun role (e.g. Navigator, Head Chef, Fire Keeper, Vibe Officer) with their own bring-list.
- A fairness meter shows everyone's load is balanced; one tap to rebalance.

**5. Live trip mode**
- Now / Next timeline, tick stops off, check-in button.
- "We're running late" or "It's raining": AI re-plans the rest of the day.
- Shared checklists, shop mode, expense logging with settle-up (from the current app).

**6. Trip story recap**
- After the last day: a shareable story page — route, stops done, total spent, who paid what, best moments from notes, superlatives ("Most snacks bought: Andrew").

**Joining a trip**
- No accounts. Each trip gets a share link plus a 6-character trip code; first open asks for the code, then "Who are you?" picks your name.
- A home screen lists trips saved on this device.

**Install + offline**
- Add to home screen with an app icon.
- Once a trip is opened it stays usable with no signal: itinerary, lists, recipes. Ticks and expenses made offline sync when back online.
- Offline only works in the published app, not in the editor preview.

## Design direction
Keep the dusk-road feel (deep navy, sand, campfire amber, bold condensed headings) but make it brand-neutral for any destination, with playful vibe tiles and animated plan generation.

## What goes away
The Twelve Apostles content, shared site password and fixed four-person crew are removed.

## Technical notes
- Tables: `trips` (code hash, vibe/settings, generated plan JSON), `trip_members`, `trip_items` (itinerary/sights/meals/lists rows, editable), `checks`, `polls`/`votes`, `expenses`, `notes`. Access via server functions that verify the trip code (stored hashed) and set a per-trip signed cookie; no open anonymous table access.
- AI: Lovable AI Gateway, default model, structured JSON output per section, streamed so the UI fills in live. Separate calls for remix-a-day and live re-plan.
- PWA: manifest + icons, plus `vite-plugin-pwa` offline service worker with the preview-safe guarded registration. Trip data cached in IndexedDB; an outbox queues writes and replays on reconnect.
- Realtime per trip channel for live ticks.
- Routes: `/` (my trips + start), `/new` (vibe builder), `/t/$tripId` (overview), `/t/$tripId/plan`, `/lists`, `/food`, `/budget`, `/live`, `/recap`, `/join/$tripId`.
- Old tables/routes and gate secrets removed.
