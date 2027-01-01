# TechTilde portfolio, v2 redesign

Next.js 15 (App Router) + TypeScript + Tailwind CSS 4, exported as a static site.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # static site in ./out
npm test        # what shows and what stays hidden (needs Node 23.6 or later)
```

Set `NEXT_PUBLIC_WEB3FORMS_KEY` (see `.env.example`) in Vercel so the contact form sends.

## Where things live

- `src/content/site.ts`: every piece of copy, services, projects, FAQ and the project matcher.
- `src/components/`: one file per section.
- `src/app/globals.css`: brand colours, fonts and animations (all respect reduced motion).

## Page structure

0. Intro (`src/components/intro/`): three screens with Tilly, our gecko mascot (`src/components/tilly/`). She turns into a website, a phone, a dashboard and more; the choice made on screen two pre-fills the contact form. It plays once per browser session, is skipped with reduced motion and on links to a section, and can be replayed from the footer. Copy is in `onboarding` in `src/content/site.ts`.
1. Nav: sticky, blurs on scroll, scroll progress bar, active-section highlight, full-screen mobile menu.
2. Hero: rotating "We build ..." line, animated tilde wave that follows the pointer, typing terminal, tech marquee.
3. Problems: client pain points, each mapped to the service that fixes it.
4. Services: tabs (keyboard accessible) with what's included, ideal client, timeline and related work.
5. Work: filter by type, live mini demos (admin panel toggles and reordering, bilingual QR menu with a cart), expandable case studies.
6. Process: four steps with a progress line that fills as you scroll, and what the client gets at each step.
7. Find your fit: a four-question matcher that suggests a service and pre-fills the contact form.
8. About: values and team cards.
9. Proof: stats and a testimonial carousel (hidden until real data is added).
10. Ways to work with us: engagement models (prices hidden until added).
11. FAQ: accordion.
12. Contact: Web3Forms form with company, project type and start date; email, WhatsApp, location.

## Placeholders to fill in

Anything written as `[[...]]` in `src/content/site.ts` is left off the page until you replace it
(see `src/lib/content.ts`). Search for `[[` to find them all. The "What you get" lists under each
service and the engagement models are first drafts to confirm.

The project demos are drawn in HTML. To show real screenshots instead, add images to `public/`
and swap `<AdminMock />` / `<MenuMock />` in `src/components/Work.tsx` for an image gallery.
