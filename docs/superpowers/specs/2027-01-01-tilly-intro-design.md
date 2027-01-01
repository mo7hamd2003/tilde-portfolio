# Tilly the gecko, a three-screen intro, and UI/UX fixes

Status: waiting for approval. Nothing under `src/` has changed yet.

## Why

The owner's words: the mascot is "very plain just an emoji with tilde mouth", the animation "is not working as intended", and the UI/UX "still needs some work". The new mascot should represent the startup and be made from, or hold, the tilde. Tilly's animation should be sleek.

## Goals

- A mascot that is recognisably TechTilde: a lime gecko whose body is the tilde. Bugs and sticking around stand for security review and support after launch.
- Smooth motion: the body trails the head, feet stay planted and step, no jumps in the layout.
- A short intro that fits on common laptop and phone screens without scrolling.
- The main page reads as finished: no visible placeholders, no broken-looking motion.

## Non-goals

- No change to the brand colours, fonts or the nav logo.
- No Arabic version of the site, new case studies or real content (the owner has to supply facts).
- No new runtime dependencies.

## Would count as failure

- Tilly stutters, slides with frozen feet, or covers text or buttons.
- A visitor cannot reach the site: a button is off screen, or scripts fail and the intro stays.

## Approaches considered

Mascot:
- A, the tilde with eyes: simplest and closest to the logo, little character.
- **B, the gecko (chosen):** character and a story; legs disappear at very small sizes.
- C, three tildes for three developers: tells the team story; busy when small, changes with the team.

Intro:
- 1, no intro, mascot on the page: site visible at once.
- **2, three screens with Tilly as guide (chosen):** keeps a welcome and the project picker, still delays the site a little.
- 3, six screens with bugs fixed: least work, longest delay.

## Tilly

Working reference: `docs/superpowers/prototypes/tilly.js` and `intro-preview.html`. Port the engine to TypeScript as it behaves there; the look and timing in the preview are the target.

- Inline SVG, updated directly from one animation loop, without React re-renders.
- Crawls in (about 1.9 s) and curls into the tilde; does a lap between screens (1.35 s); dashes off on exit (0.9 s).
- At rest: breathes, sways her tail, blinks, turns her head and eyes to the pointer.
- Tap or pick a project type: happy eyes. Last screen: catches a bug with her tongue.
- The loop stops when she is not on screen.
- Reduced motion: still poses only.
- Replaces `intro/Mascot.tsx`.

## Tilly's shapes

Added after the owner saw the first preview: "make tilly transform in abstractions like web apps, mobiles, etc... to make it more informative". Reference: `docs/superpowers/prototypes/shapes.js`.

Her body stretches into the outline (0.9 s), legs and markings tuck away, she peeks over the top edge, and the inside fills in piece by piece. Any shape can change into any other, or back into a gecko, at any moment.

| Shape | Caption under it |
|---|---|
| Website (browser window) | Websites you can update yourself |
| Web app (dashboard) | Web apps for orders, accounts and dashboards |
| Mobile app (phone) | Mobile apps built with React Native |
| Custom software (database) | Software shaped around how you work |
| Design (pen nib) | Designs you can click before we build |
| Support and security (shield) | Security review, fixes and updates |

- Screen 1: after crawling in she shows website, mobile app and web app once, then rests as a gecko. Tapping her ends this.
- Screen 2: each choice turns her into that shape. A sixth choice, "A mobile app", is added, here and in the contact form's project types.
- Screen 3: she becomes the shield, turns back and catches the bug.
- Reduced motion: shapes appear at once, fully drawn.

## Intro

Dark, on the site's ink colour, so the move into the site does not flash.

| Screen | Heading | Below it |
|---|---|---|
| 1 | Hi, I'm Tilly. | Who TechTilde is. Button: Next |
| 2 | What are you building? | Six choices, one at a time. Button: Next |
| 3 | We catch bugs, then stick around. | Security review and support. Button: Explore TechTilde |

- Back, Skip, Escape, arrow keys and swipe work.
- The choice pre-fills the contact form's project type.
- Plays once per browser session; replay from the footer. Skipped with reduced motion, and on a direct link to a section (`/#work`).
- Appears only once scripts run, so without JavaScript the site is still readable. No flash of the site before it appears for a first-time visitor.
- Keyboard focus stays inside the intro while it is open.
- All copy stays in `src/content/site.ts`. The clock, tools, admin, promises, notification, celebration and chat scenes are deleted.

## Main page

1. **Headline:** two lines on laptops (it takes four at 1366 px wide).
2. **Placeholders:** anything still `[[...]]` does not render, and returns on its own once filled in.
   - Stats and testimonials: hide each unfilled item; hide the section when nothing is left.
   - Prices and timelines: hide that line; the cards stay.
   - WhatsApp and location: hide the row. A filled WhatsApp number becomes a `wa.me` link.
   - Case study rows (client, result): hide the row.
   - FAQ: drop the bracketed sentence; hide a question with no answer left.
3. **Matcher:** all four answers show in the result. The first picks the service; the others add a line each (who updates content, language including right-to-left, start time) and pre-fill the form, including its start-time choice.
4. **Phone length:** from about 22 screens to 16 or fewer at 390×844. Team, values and ways-to-work become swipeable rows; demos and spacing tighten.
5. **Motion:** the rotating hero word always moves the same way; the technology strip loops without a jump.
6. **Small fixes:** each footer service link opens its own tab; add a Tilly favicon and a social preview image.

## Checks before it is called done

- `npm run build` passes; no console errors.
- Screenshots at 1366×650, 390×844 and 360×640: every intro button visible without scrolling.
- Tilly watched through every transition, including fast repeated taps and replay.
- The placeholder filtering has automated tests (Node's built-in test runner).

## My calls (change any of them)

- Dark intro, single choice on screen 2, direct section links skip the intro.
- The nav logo stays the plain tilde; Tilly appears in the intro and favicon only.
- Site address for preview tags: `https://techtilde.com`.

## Left to the builder

File layout, the exact result sentences in the matcher, and phone spacing.
