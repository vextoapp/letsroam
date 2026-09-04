# Twelve Apostles Boys Trip — Interactive Trip App

Turn the PDF into a live, shared web app for Mohammad, Amrit, Maninder and Andrew: same content, but tickable, votable and time-aware.

## The experience

**Pick your name on first open** — a simple "Who are you?" screen (no passwords). Your choice is remembered on your device, so the app knows whose boxes you're ticking.

**Home / Dashboard**
- Hero: "Four Brothers. One Road. Zero Regrets." with the Fri 11 – Sun 13 Sep 2026 dates.
- Live countdown to departure (9:10 AM, Fri 11 Sep).
- Trip-at-a-glance stats: ~750 km, 4 legends, 2 nights, 100% halal.
- Progress rings per person: how much of your gear/packing/shopping list is done.
- Big red alert until the campsite is booked: "Someone book the campsite" with the Parks Victoria link.

**Campsite vote**
- Option A (Prince Town) vs Option B (Port Campbell, recommended) as cards with vibe/facilities/distance.
- Each of the four taps their pick; live tally with avatars shows who voted what.
- Once decided, a "Booked ✓" toggle locks it in and clears the alert.

**Itinerary (Fri / Sat / Sun tabs)**
- Vertical timeline of every stop with time, drive duration, cost notes and description, exactly as in the PDF.
- "Now / Next" mode: during the trip the current item is highlighted and the next one flagged; before the trip it shows the countdown instead. A toggle lets you jump to live time or browse freely.
- Each stop can be ticked "done" (shared), so the crew can see progress along the road.
- Google Maps link per location + an "offline maps" reminder card.

**Sightseeing guide**
- The non-negotiables (Twelve Apostles, Gibson Steps, Loch Ard Gorge, The Grotto, Kennett River) as cards with duration, story and maps link.
- "If you have time" section: London Arch, Bay of Islands, Port Campbell Beach, Apollo Bay & Lorne.
- Photo-spot / koala tips inline.

**Meals — the Campfire Kitchen**
- One card per meal (Fri karahi, Sat breakfast + chai, Sat lunch, Sat tikka + raita, Sun eggs, marshmallows).
- Expand for full ingredients and numbered method; ingredients tickable while shopping/cooking.
- Cook-mode: big-text step-by-step view for use at the burner, with each step tickable.

**Checklists (the interactive core)**
- Crew duties: Mohammad (Organiser), Amrit (Kitchen/Camp), Maninder (Fire & Light), Andrew (Vibe & Safety) — each with their own bring-list, plus Mohammad's "already has" items pre-ticked.
- Grocery list grouped by aisle (protein, produce, dairy/pantry, snacks & drinks) with a shop-mode view.
- Personal packing list — private to each person, with the 5–8°C cold warning banner.
- Every tick is shared instantly and shows who ticked it and when; shared lists have a "X of Y done" bar. Anyone can help tick anyone's list.

**Reminders & briefing**
- The pre-departure reminders as dismissable cards (fuel up, offline maps, VicEmergency fire rating, marinate the tikka, water, sunset 6 PM, stay on boardwalks, pre-pack spices).
- Ticked reminders grey out for everyone.

**Crew notes**
- A shared notes/wall so anyone can drop a message, change or idea during planning and on the road.

## Design direction

Great Ocean Road at dusk: deep ocean navy and limestone-sand tones, warm campfire amber accents, bold condensed headings over photo-style hero, card-based layout that works one-handed on a phone. Mobile-first — this gets used in the car and at camp. Dark by default so it's easy on the eyes at night around the fire.

## Technical notes

- Enable Lovable Cloud for shared state: tables for `crew` (4 fixed members), `check_items` (list key, item, owner, done_by, done_at), `campsite_votes`, `trip_settings` (booked flag, chosen site), `notes`. Realtime subscriptions so ticks appear on everyone's screen without refresh; grants + RLS with open read/write for the crew (no login — this is a private 4-person app; the URL is the key).
- Trip content (itinerary, meals, gear, groceries, sights) lives in typed TS data files seeded from the PDF, so it renders instantly and offline; only tick/vote/note state hits the database.
- Static checklist definitions are seeded in the migration so the shared lists exist for everyone from the first load.
- Personal packing items are stored per person; shared lists are global.
- Routes: `/` dashboard, `/itinerary`, `/sights`, `/meals`, `/checklists`, `/notes`, with bottom tab bar on mobile.
- Countdown and Now/Next computed client-side against Australia/Melbourne time.
- Google Maps deep links are plain URLs — no Maps API needed.
