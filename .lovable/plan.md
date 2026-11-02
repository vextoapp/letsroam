# Roam logo everywhere

Roam already has a logo: a gold compass with a winding road on navy. It's already the Android app icon, the iPhone home-screen icon and the browser tab icon. Here's what's still missing:

1. **Share image (OG image)** — none exists, so shared links show a random screenshot. Create a 1200x630 card: the logo, "Roam", and the line "Pick a vibe. Roam plans the whole group trip." on navy with gold. Use it on every page so links look the same in WhatsApp, iMessage, X and LinkedIn.
2. **Android "maskable" icon** — Android currently reuses the rounded-corner icon and crops it into a circle, which cuts off the edges. Make a full-bleed navy version with the compass centred in the safe zone.
3. **Logo on the site itself** — the top bar and footer show a plain compass symbol, not the real logo. Swap in the real logo image.
4. **Small extras** — a 32px favicon sized for browser tabs, and a share-card title and description on the home page.

You didn't miss much. The only other piece is the Android splash screen, which is built automatically from the icon and the navy background.

## Technical
- Generate `public/og-image.png` (1200x630) and `public/icon-maskable-512.png` from `icon-512.png` with magick (navy #0f1a2e padding). Resize favicon.png to 64px. Copy the logo to `src/assets/roam-logo.png` for header/footer.
- Manifest: point the maskable entry at the new file.
- og:image/twitter:image need absolute URLs: use `https://fourboysandapostles.lovable.app/og-image.png` in each leaf route head (index, how-it-works, faq, install, privacy, terms), plus `twitter:card=summary_large_image`.
- Previews only update after publishing.
