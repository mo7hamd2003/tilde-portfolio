# Tilly intro and UI/UX fixes: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put Tilly and her three-screen intro into the site, and make the page read as finished.

**Architecture:** The prototype engine becomes a TypeScript class that drives one SVG; React only owns the screens around it. All decisions about what to show (placeholders, matcher result) become pure functions in `src/lib/content.ts` with tests.

**Tech Stack:** Next.js 15 static export, React 19, TypeScript, Tailwind 4, Node 24 test runner.

**Spec:** `docs/superpowers/specs/2027-01-01-tilly-intro-design.md`. Reference code: `docs/superpowers/prototypes/{tilly.js,shapes.js,intro-preview.html}`.

## Global Constraints

- No new dependencies. No change to brand colours or the nav logo.
- All copy lives in `src/content/site.ts`.
- Nothing containing `[[` renders.
- Intro buttons are visible without scrolling at 1366×650, 390×844 and 360×640.
- Reduced motion: intro does not auto-play; a replay shows still poses.
- No git repository: there are no commit steps. Backup: `../techtilde-portfolio-backup-2027-01-01`.
- `npm run build` runs on a scratch copy while the dev server is up.

## Review Focus

- Scripts fail or never load: page and sections stay readable, no stuck intro.
- Rapid taps, Back during a transform, replay during exit: one intro state, no stale timers.
- A fact half filled in (a testimonial with no role, one stat of four): only the filled parts show, no stray "+" or empty box.
- Direct link `/#work`: no intro, section in view.
- Keyboard only: focus stays in the intro, then returns to the page.

---

### Task 1: What to show (pure logic)

**Files:** Create `src/lib/content.ts`, `tests/content.test.ts`. Modify `package.json` (`"test": "node --test tests/"`), `tsconfig.json` (`allowImportingTsExtensions`).

**Produces:** `hasPlaceholder(s)`, `stripPlaceholders(s)`, `visibleFaq(faq)`, `visibleStats(stats)`, `visibleTestimonials(list)`, `whatsappLink(value): string | null`, `matchResult(steps, answers): { serviceId: string; lines: string[]; timeline: string; message: string }`, `rotatorOffset(n, i, len): -110 | 0 | 110`. Type-only imports from `../content/site`.

- [x] Write tests: a whole-bracket answer is dropped; a trailing bracket sentence is removed; a testimonial with a placeholder quote or name is dropped and a placeholder role becomes `""`; `whatsappLink("+963 11 22")` is `https://wa.me/9631122` and a placeholder gives `null`; first answer picks the service; each later answer adds its line; timing answer sets `timeline`; rotator previous word is −110, current 0, others 110, including the wrap from last to first.
- [x] `npm test` fails (module missing).
- [x] Implement. `npm test` passes.

### Task 2: Tilly engine

**Files:** Create `src/components/tilly/engine.ts`, `src/components/tilly/shapes.ts`.

**Produces:** `type ShapeName = "website"|"webapp"|"mobile"|"software"|"design"|"support"`; `class Tilly { constructor(svg: SVGSVGElement, o?: { still?: boolean }); enter(done?); lap(pose: Pose, done?); leave(); morph(name: ShapeName | null); cheer(); catchBug(); destroy() }`; `type Pose = "logo"|"look"|"hunt"`.

- [x] Port both prototype files; behaviour and numbers unchanged. `window.TILLY_SHAPES` becomes an import.
- [x] `npx tsc --noEmit` passes.

### Task 3: The intro

**Files:** Rewrite `src/components/intro/Intro.tsx`. Delete `Scenes.tsx`, `Mascot.tsx`, `icons.tsx`. Modify `src/content/site.ts` (`onboarding`, `projectTypes` gains `"Mobile app"`), `src/app/layout.tsx` (head script), `src/app/page.tsx` (`<div id="site">`), `src/app/globals.css`.

**Consumes:** Task 2. **Produces:** `tt:prefill` event `{ type?, message?, timeline? }`.

Head script: sets `data-js`; sets `data-intro="skip"` for reduced motion, seen session, or a hash other than `#top`, else `"play"`; after 4 s without `data-ready`, removes `data-js` and sets skip. CSS shows `.intro` and hides `.reveal` only under those attributes.

- [x] Implement screens, captions, tour, picker, exit, Back/Skip/Escape/arrows/swipe, `inert` on `#site`, focus in and out.
- [x] Browser check (Task 7 script): three sizes fit; no-JS shows content; `/#work` skips.

### Task 4: Placeholders, matcher, contact

**Files:** Modify `Proof`, `Engagement`, `Services`, `Contact`, `Work`, `Faq`, `Matcher`, `site.ts` (option `line`, `timeline`; `startTimes`), `globals.css` (drop `.ph`). Delete `Rich.tsx`. Update `README.md`.

**Consumes:** Task 1.

- [x] Apply the spec's "Placeholders" and "Matcher" rules.
- [x] Browser check: page text has none of the placeholder phrases; matcher's start time selects the matching radio.

### Task 5: Layout and motion

**Files:** Modify `Hero`, `Footer` (new `ServiceLink.tsx`), `About`, `Process`, `Engagement`, `Services`, `Work`, section components (phone padding), `globals.css` (`.swipe`, marquee).

- [x] Headline two lines at 1024, 1366, 1920 (measured).
- [x] Rotator uses `rotatorOffset`; marquee moves `-50%` minus half a gap.
- [x] Footer service links open their own tab.
- [x] Phone page ≤ 16 × 844 px at 390 wide (measured), no sideways page scroll.

### Task 6: Favicon and social preview

**Files:** Create `src/app/icon.svg`, `src/app/opengraph-image.png` (1200×630). Modify `layout.tsx` (`metadataBase` from `NEXT_PUBLIC_SITE_URL`, default `https://techtilde.com`; drop the Fraunces font).

- [x] Built HTML has icon and `og:image` tags; no 404 on load.

### Task 7: Verify

- [x] `npm test`, then `npm run build` on a scratch copy.
- [x] Headless Edge: no console errors, screenshots at the three sizes, all shapes, keyboard path, prefill into the form.
- [x] Dev server still serves `http://localhost:3000`.
