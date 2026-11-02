# Proper landing page + footer for Roam

Today the home page mixes marketing and "your trips" in one short column with a two-line footer. Turn it into a clear, modern landing page that explains Roam, while keeping your saved trips one tap away.

## Home page (top to bottom)
1. **Slim top bar** — Roam logo left; "How it works", "Features", "FAQ" anchor links; "Plan a trip" button right. If you have saved trips, a "My trips" link appears.
2. **Hero** — keep the current headline and two buttons (Plan a new trip / See a sample trip), plus a small line: "Free · No sign-up · Works offline".
3. **Your trips** — only shown when this device has trips, so returning users land straight on them. "Got an invite?" box sits beside it.
4. **How it works** — the 3 steps, a little larger with icons.
5. **Features** — the 4 cards (vibe planning, roles & fair chores, live mode, trip story) plus 2 more: offline/installable and shared budget + settle-up.
6. **Sample trip preview** — a short strip showing the Twelve Apostles sample with a "Take a look" button.
7. **FAQ** — 5 short collapsible answers: Is it free? Do we need accounts? How private is my trip? Does it work offline? How accurate is the AI plan?
8. **Final call to action** — "Your next trip, planned in a minute" + button.

## Footer (shared, neat)
- Roam logo and one-line tagline
- Columns: **Product** (Plan a trip, Sample trip, Install app) · **Help** (How it works, FAQ) · **Legal** (Privacy, Terms)
- Bottom row: © 2026 Roam · "Plans made with AI — double-check bookings and conditions"
- Shown on the home, Privacy and Terms pages; not inside trips (they keep their bottom nav).

## New pages
- **/privacy** — plain-English privacy note: no accounts, what's stored (trip plan, ticks, notes, spends), trip code access, AI processing, how to remove a trip from a device.
- **/terms** — short, plain terms of use. Both are starter text I'll write; you should review them.

## Technical
- New `SiteHeader` and `SiteFooter` components; `src/routes/index.tsx` restructured; new `privacy.tsx` and `terms.tsx` routes with their own head() metadata.
- FAQ uses existing accordion UI; existing design tokens and fonts only. No backend changes.
