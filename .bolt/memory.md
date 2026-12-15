# Project memory

## Product intent & audience

- **Fairway Drops** (working name): premium golf-only mystery-pack opening + live-commerce platform (Crown Cards / Whatnot style, golf-exclusive).
- Core flows: purchase mystery packs → digital pack-opening reveal → collect/won prizes → (planned) live pack-opening events.
- Audience: golf enthusiasts / collectors; positioned as venture-backed consumer tech, not a gambling site.
- **Distribution: native mobile app (App Store / Google Play)** — native-shell wrap path chosen and implemented.
- Five pack tiers: Golf Ball ($14.99), Apparel ($29.99), Shoe ($49.99), Club ($99.99), Ultimate ($249.99).

## Brand personality & voice

- Feels like an exclusive golf club × modern collectibles marketplace: premium, luxurious, exciting.
- Golf-inspired but modern; avoid outdated/overly traditional aesthetics.

## Visual design & UX direction

- Palette: dark forest green, black, off-white, subtle gold accents.
- Modern typography, rounded cards, subtle shadows, clean layouts, premium product photography.
- Pack reveal: sealed pack → tap → shake/burst with gold particles; three reveal tiers — standard (clean), premium (blue glow), ultra-rare (gold spinning rings + radiant halo).
- Home page: hero, trust bar, five tier cards, live promotions.
- Store pages show per-prize drop rates computed from remaining inventory, average prize value, pool stats.
- Branding centralized in a single config file for easy rename.
- Mobile polish: respects notches/home indicator, no tap flash highlights; mobile-first with desktop support.
- Native shell assets: gold flag-on-the-green logo (dark forest green) — 97 launcher icon sizes + branded splash screens for both platforms.
- Stack: Vite + React, Tailwind, lucide-react icons, `@/` path alias (per `.bolt/prompt`).

## Decisions, constraints & rationale

- **Native-shell path approved and implemented** (Option 1): Capacitor-style wrappers for Android/iOS created and synced from the web build; app logic/animations/accounts unchanged.
- Store-ready binaries must be built locally by the user (Apple requires a Mac); submission via user's developer accounts (Apple $99/yr, Google $25 one-time). `PUBLISHING.md` in project root is the step-by-step publishing guide, including screenshots and Apple's mystery-pack questions.
- Supabase backend: profiles, pack categories, prize pools, purchases, collections, transactions; avatar storage bucket.
- **Prize allocation is 100% server-side** via an atomic DB function with row-level locking — prevents double-open, double-spend, over-claimed inventory, duplicate allocation. Frontend RNG must never decide real-money outcomes.
- Hardened `handle_new_user` permissions after security advisor flagged it as publicly callable.
- Admin access: email starting with `admin` → Admin tab; edit prize values/tiers/quantities, add/delete prizes, one-click restock via `restock_category` DB function.
- Auth: email sign-up/sign-in, username, profile photo upload; $250 welcome balance.
- Redeeming a prize for shipment requires a shipping address on file.
- 50 seeded prizes across 5 categories with real brands, retail values, and inventory (424 ball-tier → 36 ultimate-tier prizes).
- No payments wired yet — wallet uses a demo top-up function until Stripe (or similar) is connected.
- Apple IAP requirement: in-app purchases on iOS must go through Apple's billing — flagged in PUBLISHING.md Part 4; must be addressed before charging real money.
- Keep auth/credential references only in secure storage; never store tokens or keys in code or memory.

## Open questions & assumptions

- Apple review risk: mystery-pack app likely faces sweepstakes/lottery scrutiny — legal positioning should be resolved before submission.
- Apple IAP mandate vs. current demo-wallet flow needs resolution before real-money launch.
- Live Events page is a coming-soon preview with planned show schedule — actual live streaming commerce not yet implemented.
- Payments provider (Stripe?) not yet chosen/integrated.
- Whether demo welcome balance / demo top-up should be disabled before production launch.
- Shipping/fulfillment partners and how luxury golf experiences/resort trips will be redeemed.
- Legal/compliance review (sweepstakes/gambling regulations) not yet addressed.
- Brand name "Fairway Drops" is provisional; final branding TBD via config change.