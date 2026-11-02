# Swap the sparkle icon

Replace every sparkle and magic-wand icon across the app with travel icons that fit Roam:

- **"Plan a trip" / "Plan a new trip" buttons** (top bar, home hero, home bottom, How it works page): sparkles become a **compass** (it matches the Roam logo).
- **"Plan it" button** in the trip builder: becomes a **map**.
- **"Remix" on a day** in the plan: wand and sparkles become a **shuffle** icon.
- **Feature lists** on home and How it works ("Get the whole plan", "Edit and remix together"): wand becomes a **route**, and sparkles become a **shuffle**.

Nothing else changes. Text stays the same.

## Technical
Swap lucide imports `Sparkles`/`Wand2` for `Compass`, `Map`, `Shuffle`, `Route` in SiteChrome.tsx, index.tsx, how-it-works.tsx, new.tsx and t.$tripId.plan.tsx.
