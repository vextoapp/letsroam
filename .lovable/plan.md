# Fill every footer link with a real page

## Current state
- Plan a trip, Sample trip, Privacy, Terms, More apps, TallyPal, Basil: already go to real pages.
- **Install app**: points at an install card on the home page that only shows on phones that can install, so on a computer (or once dismissed) the link lands on nothing.
- **How it works** and **FAQ**: just jump to sections of the home page, with no page of their own.

## New pages
1. **/install — Install Roam**
   - Short intro: why install (opens like an app, works with no signal).
   - An "Install now" button that appears when the browser supports it.
   - Step-by-step instructions for iPhone (Safari → Share → Add to Home Screen), Android (Chrome menu → Install app) and desktop (install icon in the address bar).
   - A note saying it's already installed when opened from the home screen, plus a tip to open your trip once while online so it's saved for offline.
2. **/how-it-works — How Roam works**
   - The 3 steps in more detail, then what happens after: sharing the link + code, joining and picking your name, editing and remixing days, live mode on the road, budget and settle-up, and the trip story at the end.
   - Ends with "Plan a trip" and "See a sample trip" buttons.
3. **/faq — Questions**
   - The current 6 answers plus a few more: How do friends join? Can I edit the AI plan? What if I lose the code? How do I remove a trip? Can I use it for family trips? Is there a trip limit?
   - Link to Privacy at the bottom.

## Linking
- Footer and top menu link to these pages instead of jumping down the home page.
- The home page keeps its short How it works and FAQ sections, each with a "Read more" link to the full page.
- Each new page gets the shared header/footer and its own title and description for sharing.

## Technical
- New routes `install.tsx`, `how-it-works.tsx`, `faq.tsx`; shared FAQ/steps data moved to a small module so the home page and the new pages don't drift apart. Install logic reuses the existing install handling. No backend changes.
