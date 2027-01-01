# Multi-page site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Turn the one-page site into separate pages with Tilly on each, the footer chase and a sound button.

**Architecture:** Next.js App Router static routes. The header and footer (with the chase strip) live in the
root layout; each page renders its own `<main id="main">`, so the home page's intro stays a direct child of
`<body>`. Routing and prefill rules are plain functions in `src/lib/`, tested with `node --test`.

**Tech Stack:** Next.js 15 static export, React 19, TypeScript, Tailwind 4, Node 24. No new dependencies.

**Spec:** `docs/superpowers/specs/2027-01-01-multipage-tilly-design.md`

## Global Constraints

- Next.js static export, no new dependencies; work on branch `multipage`.
- All copy lives in `src/content/`. Unfilled `[[...]]` values stay hidden. No new facts.
- Nothing sounds before the visitor clicks. Reduced motion: no auto movement anywhere.
- Phones: no sideways scrolling; animation stops off screen.

## Review Focus

- An old link with a hash (`/#work-qr-menus`) opens the right page; an unknown hash stays on home.
- Storage blocked or holding junk: pages work, the form just isn't prefilled.
- First visit on an inner page, then Home: the intro does not interrupt.
- Moving back and forth between pages: one Tilly per spot, no piled-up drawings or errors.
- 360px wide: no sideways scroll on any page, and the header fits the sound and menu buttons.

---

### Task 1: Routes and content

**Files:** Create `src/lib/routes.ts`, `tests/routes.test.ts`. Modify `src/content/site.ts`, `src/lib/content.ts`.

**Produces:**
- `Service` and `Project` gain `slug: string` and `shape: ShapeName`. Each `faq` entry gains `topics: string[]`.
  `site.ts` gains `pages` (title, intro, description per page) and `talk`; `nav` points at `/work`, `/services`,
  `/about`, `/contact`.
- `servicePath(id): string`, `projectPath(id): string`, `allPaths(): string[]`,
  `LEGACY: Record<string, string>`, `relatedFaq(topics: string[]): { q: string; a: string }[]`.

- [ ] Test: `servicePath("web") === "/services/website-development"`, `projectPath("portfolio-sites") === "/work/portfolio-websites"`,
  `allPaths()` has 12 unique entries, every `LEGACY` value without its `#` part is in `allPaths()`,
  `LEGACY["#work-qr-menus"] === "/work/qr-menus"`, `LEGACY["#nonsense"] === undefined`,
  `relatedFaq(["support"])` is non-empty and holds no `[[`.
- [ ] Run `npm test`, expect failure (module missing); implement; expect pass; commit.

### Task 2: A choice reaches the form on another page

**Files:** Create `src/lib/prefill.ts`, `tests/prefill.test.ts`.

**Produces:** `type Prefill = { type?: string; message?: string; timeline?: string }`,
`savePrefill(store, p)` (merges), `readPrefill(store): Prefill`, `clearPrefill(store)`,
`sendPrefill(p)` (browser: saves to `sessionStorage`, then dispatches `tt:prefill`).

- [ ] Test: two saves merge; junk JSON reads as `{}`; non-string fields are dropped; a store that throws
  neither crashes `savePrefill` nor `readPrefill`; clear empties it.
- [ ] Red, implement, green, commit.

### Task 3: Shell

**Files:** Create `components/{Header,Shell,SoundToggle,ChaseStrip}.tsx`. Modify `app/layout.tsx`,
`components/{Footer,ReplayIntro}.tsx`, `app/globals.css`. Delete `components/{Nav,ServiceLink}.tsx`.

- [ ] Header: the four links plus "Let's talk" and the sound button; current section marked; menu closes on navigation.
- [ ] Footer: chase strip (84px, 72px under 600px) with a visually hidden "call Tilly" button, then links to every page.
- [ ] Head script: intro only on `/` (or after "Replay intro"), `LEGACY` redirect. `Shell` sets the ready flag and starts sound.

### Task 4: Pages

**Files:** Create `components/{TillySpot,PageHero,TalkStrip,ServiceCards,ProjectCards,CaseStudy,AskButton}.tsx`,
`app/{work,work/[slug],services,services/[slug],about,contact}/page.tsx`, `app/not-found.tsx`, `app/sitemap.ts`.
Modify `app/page.tsx`, `components/{Hero,Problems,Matcher,Contact,Faq,About,Engagement,Intro}.tsx`.
Delete `components/{Services,Work}.tsx`.

**Consumes:** Tasks 1 and 2. **Produces:** `TillySpot({ shape?: ShapeName; label: string; className?: string })`.

- [ ] Pages and contents exactly as the spec's table. Gecko pages pass no `shape`.
- [ ] Every page exports its own title and description; `sitemap.ts` lists `allPaths()`.
- [ ] Intro and matcher use `sendPrefill`; the contact form reads it on arrival and clears it once sent.
- [ ] `npm test`, `npx tsc --noEmit -p .`, `npm run build` pass; commit.

### Task 5: Browser check of the built site

- [ ] Serve `out/` with clean URLs and drive it in Edge: every path loads with one `h1`, its own title, no errors;
  old hashes redirect; prefill arrives; each Review Focus line; 1280 and 360 wide; screenshots looked at.
- [ ] Fix what it finds, test-first where there is logic; commit.
