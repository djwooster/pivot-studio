# Pivot Studio — CLAUDE.md

## Working Style
- Make the code work first, refine later
- Keep solutions simple — don't over-engineer
- Do NOT commit or push after edits unless explicitly asked

## Tech Stack
- Next.js 15 (App Router), TypeScript, Tailwind v4, shadcn/ui, Framer Motion

## Lessons Learned

### CSS
- `overflow-x: hidden` on a parent **breaks `position: sticky`** — use `overflow-x: clip` instead
- Sticky requires all ancestors to have `overflow: visible` (the default)
- Always add `self-start` (or `align-self: start`) to a sticky element inside a grid
- `rounded-sm/md/lg/xl` are tied to `--radius` in `globals.css` (shadcn theme) — if it's `0`, those classes silently do nothing

### Framer Motion
- Elements with active `transform` (x, y, scale, etc.) break `position: sticky` — keep sticky on a plain wrapper div with no motion props
- Ease cubic bezier arrays must be typed as `[number, number, number, number]` — `number[]` causes a TS error
- Prefer a shared `const EASE: [number, number, number, number] = [...]` over inline arrays

### Next.js
- Always use `<Link href="...">` from `next/link` for internal navigation — never `<a href="...">` (Next.js will throw a build error)
- `<motion.a>` on an internal link is also invalid — wrap content in `<motion.div variants={...}>` and put `<Link>` inside
- External links (e.g. `cal.com`) can still use `<a target="_blank" rel="noopener noreferrer">` or the `ArrowButton` component with `external` prop

### File Editing
- Never use `sed` to edit files — it can zero out files on macOS (`sed -i ''` with certain patterns)
- Always use the Edit tool for targeted changes

### Audit Tool
- Question IDs are coupled across three files — when renumbering questions, always update `QUESTION_MAP` in `lib/audit/scoring.ts` AND all answer index references in `lib/audit/financial.ts` and `app/api/audit/submit/route.ts` together
- Unused `const` vars (e.g. `serif`, unused imports) are ESLint errors in the Next.js build and will break Vercel deployments — clean them up before pushing
- `whiteSpace: 'nowrap'` on an inline `<span>` forces the text onto one line and breaks paragraph flow — use CSS `text-decoration` with `textDecorationStyle` for underlines that need to span line breaks
- Duplicate property keys in inline style objects (e.g. two `height` entries) cause a TypeScript error — use a single property or `borderTop` trick for dashed line visuals
- Shared design tokens (font vars, formatters, env-based URLs) live in `lib/audit/tokens.ts` — import from there, never redeclare locally
- `'use client'` on a component that has no hooks or event handlers forces its entire subtree onto the client bundle unnecessarily — only mark components client if they actually use browser APIs, hooks, or event handlers
- `INSIGHT_COPY`, `INDUSTRY_AVG`, and `QUESTION_MAP` must all use the same category key set — when questions change, all three need updating or ghost keys will silently produce wrong/default values

## Design Tokens
- Primary bg: `#ffffff`, text: `#0a0a0a`
- **Use color tokens, never raw hex** — defined in `@theme` in `app/globals.css`: `brand` (#003c63), `brand-hover`, `brand-light` (labels), `brand-tint` (light bg), `ink` (text). Classes: `bg-brand`, `text-brand/50`, `border-brand/10`; in SVG/inline styles use `var(--color-brand)`. Only exception: static files like `app/icon.svg`
- No grain/`noise` overlay on brand sections — it shifts the rendered blue away from the token
- Dark/contrast sections on the homepage: `#003c63` bg, white text (Outcomes, HowItWorks, FinalCTA)
- Border radius: `rounded-lg` (4px) on buttons/inputs, `rounded-2xl` (8px) on cards; sections stay full-width. Scale is driven by `--radius` in `globals.css` (`--radius-2xl` = 2× it)
- Homepage CTA is an sms: link — use `SMS_HREF` from `lib/contact.ts`, no cal.com links
- Homepage hero is headline-only for now (UI animation planned); `roi-dashboard.png` no longer used there
- No gradients (minor exceptions: fade overlays)
- Audit palette: `#1A1A1A` text, `#E8E5E0` borders, `#FAFAF9` subtle bg, `#6B6860` secondary text, `#AEAAA4` muted text, `#4a9e6b` / `#2D6A4F` green accents
