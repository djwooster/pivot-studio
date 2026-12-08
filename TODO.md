# Pivot Studio — TODO

Homepage redesign (`components/home/`). Updated 2026-12-06.

## Open, in order

1. **Motion pass** — waiting on DJ's pick. Suggested first pass: shared motion tokens (`lib/motion.ts`) with blur-in reveals, word-stagger headlines, What We Build illustrations play once on scroll-in (not only on hover). Second pass: nav active-line slide, button press scale, Numbers count-up, marquee edge fades, final CTA reveal. (The hero-phone ideas no longer apply; the hero is now the Skyline.)
2. **Accent color** — `--color-signal` is Pow Orange (`#e05320`) on trial; original was `#ff5a1f` (comment in `app/globals.css`). Confirm or swap. It's now used for headline emphasis words too, not just small details.
3. **Hero tablet check** — at 768px the "DMs → Bookings" pill clears its column by only ~14px; check on a real tablet.
4. **Card body copy over 2 lines on desktop** — How We Work steps (3 of 4 likely run 3 lines in the 4-column grid), What We Build "Custom software & marketplaces" (borderline). Trim copy or adjust layout.
5. **Our Work heading** — "Some of the custom apps we've built" has no period; the other section headings do. Decide.
6. **Substack URL** in `components/home/About.tsx` is a guess (`djwooster.substack.com`, has a TODO). X is confirmed: x.com/dj__wooster.
7. **Restyle What You Get** (`Outcomes.tsx`) to match the What We Build hardware style.
8. **The Numbers** — real, sourced stats only (currently placeholders).
9. **Our Work** — RE-IQ card now uses a coded Overview crop (`ReiqOverview.tsx`, illustrative figures); rename `/web-design` and update the "See all our work" link (TODO in `Work.tsx`). Results are still "coming soon" on all three cards.
10. **Other pages** — old eyebrow style still on `/web-design`, `/web-apps`, shop, CTA components. Note: `.section-headline` changes (36px desktop / ~22px mobile) apply site-wide.
11. **Scroll flicker** — nav backdrop blur removed (6a6fadf). If it still flickers, pause the Trusted By marquee when offscreen next.
12. **Cleanup**
    - Delete `components/home/HeroPhone.tsx` (old hero phone, parked) and `public/work/pivit.png` (replaced by the coded `PivitCravings`).
    - Hero concepts: Dome, Blueprint, Network, Resolve are commented out in `components/hero-concepts/index.ts` — delete once we're sure we won't experiment again. The "4" switcher turns itself on in dev if more than one is enabled.
    - Delete unused old homepage components; full mobile QA pass.

## Waiting on DJ

- Case-study results and screenshots, logo files.
- Motion pass direction, accent color decision.

## Decided

- Hero: Skyline concept; before → after pills on desktop only; mobile shows everything incl. the top of the skyline above the fold. Headline always two lines.
- Page pattern: eyebrow → heading → imagery. No section subheads (hero subhead, card bodies, founder bio and one final-CTA line stay).
- Original color headshot; voice is "we"; niche shows in examples, not the hero; radius scale stays (`rounded-2xl` = 8px).
- Pivit work card uses Pivit's own palette (`pivit-*` tokens in `globals.css`), copied from the Pivit repo's dark theme.
