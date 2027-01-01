# Separate pages, Tilly everywhere, footer chase and sounds

Approved by the user on 2027-01-01. Builds on `2027-01-01-tilly-intro-design.md`.

## Intent

The site should feel like a real studio, with pages people can link to, and Tilly should be the
thing visitors remember. The page structure follows https://www.weavewider.com/en; the content,
brand colours and logo stay TechTilde's.

## Goals

- Separate pages instead of one long one.
- Tilly present on every page, not only in the intro.
- A footer gag: Tilly chases a bug, lighting it with a torch held in her tail.
- Small sounds for Tilly.

## Not doing

- Blog, products and industries sections (there is nothing to put in them yet).
- An Arabic version of the site.
- New facts. Unfilled `[[...]]` values stay hidden.

## Constraints

Next.js static export, no new dependencies, deployed by Vercel from `main` (free plan). Work
happens on the `multipage` branch. All copy lives in `src/content/`.

## Approaches

**Pages.** Real routes are the only option that gives separate pages; tabs on one page would not.

**Tilly's presence.**
1. Host of every page (chosen): beside each title she turns into that page's subject.
2. A companion that follows the visitor down the screen: covers text, especially on phones.
3. Brief peeks from edges: cheap, but barely a presence.

## Pages

| Address | Content | Tilly turns into |
|---|---|---|
| `/` | Hero, both projects, the five services in brief, "Sound familiar?", talk-to-us strip | gecko, in place of the wave panel |
| `/work` | Both projects | phone |
| `/work/portfolio-websites`, `/work/qr-menus` | Case study with its demo | website, phone |
| `/services` | All five | database |
| `/services/website-development` | Detail | website |
| `/services/web-applications` | Detail | dashboard |
| `/services/custom-software` | Detail | database |
| `/services/ui-ux-design` | Detail | pen nib |
| `/services/maintenance` | Detail | shield |
| `/about` | Story, values, team, process, ways to work together, stats when filled | gecko |
| `/contact` | Form, "find your fit" quiz, common questions | gecko |
| 404 | "Lost?" with Tilly searching by torchlight | gecko |

## Shared parts

- **Header:** Work, Services, About, Contact, a "Let's talk" button and the sound button. The
  current page is marked. The logo goes home.
- **Inner page:** breadcrumb, title, one-line intro, button, Tilly; the content; related
  questions; a talk-to-us strip; footer.
- **Footer:** the chase strip, then links to every page.

## Service pages

Each shows the summary, what's included, who it suits, the related project if there is one, the
four process steps, the questions that apply, and a button that opens the contact form with the
project type chosen. Any added wording is a draft for the team and states no new facts.

## Moving between pages

- The intro plays on `/` only, once per session. Replay it from the footer on any page.
- A choice made in the intro, the quiz or a service page reaches the contact form on another
  page (kept for the session).
- Old links such as `/#services`, `/#work`, `/#about`, `/#faq` and `/#contact` go to the new page.
- Every page has its own title and description, and there is a sitemap.

## Footer chase

Corrected by the user on 2027-01-01: the idea is a fleeing bug and a gecko that chases it like
lightning, not a torch.

A dark strip across the footer. Tilly takes aim, then strikes after a bug at full speed with a
lightning bolt crackling off her tail and faint afterimages behind her. The bug panics and zips
away once or twice before she gets it; she snaps it up in a burst of sparks, a counter goes up
and another bug arrives. Clicking the bug or the dark sends it running and sets her off. It only
runs while on screen. With reduced motion it is a still picture. No full-strip flashing.

## Sounds

Made in the browser (no audio files): a crackling zap when she takes off, a gecko chirp when
clicked, a tongue snap on a catch, a soft blip when she changes shape. Nothing sounds before the
visitor clicks; chase sounds start only after they click in the strip. A header button mutes,
and the choice is remembered.

## Quality

Keyboard and screen readers: the strip is decorative, with one labelled button to help catch the
bug. Reduced motion: no auto movement anywhere. Phones: no sideways scrolling, animation stops
off screen. Pure logic has tests; each page is checked in a real browser.

## Left to the builder

Exact spacing, speeds, sound shapes and draft wording.
