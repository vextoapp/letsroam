# Roam: launch-readiness pass

## Where it stands
- **Looks:** The dark, bold poster style suits it and it reads well on phones. Weak spots: the home page has no example of what a finished plan looks like, and on desktop the trip builder is a thin column with a lot of empty space and the Next button stuck at the very bottom.
- **Works:** It builds cleanly, there are no console errors on the home page or trip builder, and earlier tests covered planning a trip, ticking items and keeping ticks after a reload.
- **Risks before sharing:** Anyone can create unlimited AI trips (cost and abuse), there's no way to recover a trip if someone loses the link or code, the waiting screen while the AI plans needs failure and retry handling, and offline mode hasn't been tested on a real installed phone.

## Improvements

### 1. First impression
- Add a "See a sample trip" button that opens a read-only demo trip (the Twelve Apostles weekend), so people can see what they'll get before planning their own.
- Add a short three-step "how it works" strip and a footer.
- Trip builder on desktop: centre the card, keep Next right under the questions, and allow Enter to go to the next step.

### 2. Reliability
- While the AI is planning: show clear progress, handle timeouts, offer a "Try again" button, and keep the user's answers so they don't have to start over.
- Rate-limit trip creation and AI remixes per device, with a friendly "slow down" message.
- Friendly pages for a missing trip or wrong code, and for errors.
- Make the trip code easy to read (no 0/O or 1/I), and add a "copy invite" message ready for WhatsApp.

### 3. Polish while on the trip
- Empty states on every tab (no spends yet, no notes yet).
- A small "Offline, will sync" badge plus a "Synced" confirmation.
- An "Install app" prompt on phones, with simple iPhone instructions.
- Leave a trip / remove it from this device; trip owner can rename or delete the trip.

### 4. Sharing and trust
- Proper share preview image and text when a trip link is pasted into chats.
- A short privacy note: no accounts, and anyone with the code can see and edit the trip.
- Accessibility check: contrast, focus outlines, button labels.

### 5. Final checks before publishing
- Full run on a phone-sized screen: plan a trip, join from a second device, tick, vote, log spends, settle up, view the recap.
- Offline test: load a trip, go offline, make changes, reconnect, and confirm they sync.
- Run the security scan and fix anything it finds.

## Technical details
- Demo trip: a seeded `trips` row with a public read-only flag; the server function allows reads without the cookie when the flag is set and refuses all writes to it.
- Rate limit: a `rate_limits` table keyed by hashed IP plus device id, checked in `createTrip`, `reworkDay` and `rebalanceRoles`.
- Code alphabet: Crockford-style base32, with input normalised to uppercase.
- Install prompt: capture `beforeinstallprompt`; detect iOS Safari to show the instructions.
- Add vitest cases for rate-limit thresholds and code normalisation.
