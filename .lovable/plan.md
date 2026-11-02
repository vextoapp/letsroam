# Make Roam part of Vexto Apps

Vexto's voice is short, warm and privacy-first ("Making things simpler is harder", "No accounts, no tracking"). Roam already fits that, so the changes are small and mostly in the footer.

## Footer
- Under the Roam logo: "Group trips, planned in a minute. A Vexto app." (Vexto links to vexto.app, opens in a new tab)
- New column **Vexto Apps**: "More apps" (vexto.app), plus two sister apps that suit travellers: TallyPal (split bills) and Basil (recipes, offline).
- Bottom row: "© 2026 Roam · Made by Vexto Apps — privacy-first micro apps" · keep the AI double-check line.

## Light text tweaks (Vexto tone)
- Hero small line: "Free · No sign-up · No tracking · Works offline".
- FAQ: add "Who makes Roam?" — "Vexto Apps, a small studio building simple, privacy-first apps." with a link.
- Privacy page: one line saying Roam is made by Vexto Apps, and that we don't use ads or trackers.

## Honesty note
Unlike some Vexto apps, Roam does store trips online so the crew can share them. I won't claim "no cloud" or "on-device only" anywhere.

## Technical
- Edits only to `SiteChrome.tsx`, `index.tsx`, `privacy.tsx`. External links use `target="_blank" rel="noopener"`. No backend changes.
