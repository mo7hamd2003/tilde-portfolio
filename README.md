# TechTilde website

Next.js 15 (App Router) + TypeScript + Tailwind CSS 4, exported as a static site.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # static site in ./out
npm test        # content, addresses and Tilly's maths (needs Node 23.6 or later)
```

Set `NEXT_PUBLIC_WEB3FORMS_KEY` (see `.env.example`) in Vercel so the contact form sends.

## Where things live

- `src/content/site.ts`: the copy, services, projects, FAQ and the project matcher.
- `src/app/`: one folder per page. `src/components/`: the pieces they are built from.
- `src/lib/routes.ts`: every address, and where links to the old one-page sections now go.
- `src/components/tilly/`: our gecko mascot (drawing and movement, footer chase, sounds).
- `src/app/globals.css`: brand colours, fonts and animations (all respect reduced motion).

## Pages

| Address | What is there |
|---|---|
| `/` | Intro, hero, both projects, the services, "Sound familiar?" |
| `/work`, `/work/<project>` | Projects with working demos, one case study each |
| `/services`, `/services/<service>` | The services; each with what's included, the process and related questions |
| `/about` | Values, team, process, ways to work together, stats when filled |
| `/contact` | Contact form, "find your fit" quiz, FAQ |

Each service and project takes its address from its `slug` in `site.ts`, and the shape Tilly turns
into on its page from `shape`.

**Intro** (`src/components/intro/`): three screens with Tilly, on the home page only. It plays once per
browser session, is skipped with reduced motion, and can be replayed from the footer.

**Footer chase:** while the footer is on screen, a bug now and then runs past with Tilly after it.

**Sounds** are made in the browser. Nothing sounds before the visitor clicks, and the header button
mutes them.

## Placeholders to fill in

Anything written as `[[...]]` in `src/content/site.ts` is left off the page until you replace it
(see `src/lib/content.ts`). Search for `[[` to find them all. The "What you get" lists under each
service and the engagement models are first drafts to confirm.

The project demos are drawn in HTML. To show real screenshots instead, add images to `public/`
and swap `<AdminMock />` / `<MenuMock />` in `src/components/CaseStudy.tsx` for an image gallery.
