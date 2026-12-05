# Homepage v2 — design evidence and decisions

Three new homepage concepts on the existing local WordPress Playground:
**A v2 Proof First** (`/option-a-v2/`), **B v2 Review First** (`/option-b-v2/`),
**C v2 Story First** (`/option-c-v2/`). The original 12 mockups, their URLs,
exports and screenshots are unchanged.

Inspection date: 2026-12-05. Method: headless Microsoft Edge via
`playwright-core` (`tools/qa/probe-refs.mjs`, computed styles and DOM geometry),
plus `curl` for the logo files. Reference-site screenshots were taken for
analysis only and are **not** committed (kept in the session scratch folder):
reference artwork, logos, slogans and code are not reused.

User-supplied reference screenshots: **not available locally**. `Downloads/`
held two unrelated screenshots (an Instagram page, 2026-11-11 / 11-20). The
references were therefore inspected live.

## 1. Evidence table

| Element or behaviour | Source | Observed detail | Lugenix adaptation | Status |
|---|---|---|---|---|
| Heading/body font | lugenixdigitalservices.com (computed) | `"Instrument Sans"`; loaded weights 400, 500, 600, 700. H1 70px/600, H2 48px/600, body 17px/400, hero lead 30px/300 | Instrument Sans for everything incl. buttons and header | verified |
| Button font | live homepage (computed) | Header buttons Raleway 500 18px | Not used (single family, as in the original audit) | verified (not adopted) |
| Brand green | live homepage (computed `rgb(0,191,99)`, 9 sections) | `#00BF63` section and button backgrounds | Primary CTA (black text, 8.6:1), review section background | verified |
| Cream | live homepage (13 sections) | `#F8F7F0` | Light editorial / portfolio surfaces | verified |
| Black | live homepage: footer container, "Read More" buttons, nav icon | `#000000` | **Dark hero + header surface** (no derived dark token needed) | verified |
| Charcoal | live homepage: services ticker band `.elementor-element-09af8a6` | `#2C2B2B` | Frame behind the C v2 hero visual | verified |
| White | live homepage | `#FFFFFF` | Text on dark, open header, form card | verified |
| Body text | live blog template (2026-12-04 audit) | `#1D1D1D` | Body copy | verified |
| Button treatment | live homepage (computed) | Pill, `border-radius: 30px`, padding 20px / 12px 24px, 18px text | Pill 30px, 17×30px padding, 16px/600 text | verified (sizes adjusted) |
| Logo, dark-on-light | `uploads/2025/08/BUILDER-BOOST-DIGITAL-1-e1765797471392.png` | Full-colour cube + black wordmark, white background | Header when the Services panel / mobile menu is open | verified |
| Logo, light-on-dark | `uploads/2025/09/BUILDER-BOOST-DIGITAL-e1765799177265.png` (curl, 1080×360 RGB, opaque **black** background) | White cube outline + white wordmark on black | Header on the dark hero. The opaque black background is why the header and hero use verified `#000000` | verified |
| Service names + URLs | live header navigation (DOM) | Website Design & WordPress Development, Social Media Management, Email Marketing Automation, SEO and Content, CRM Integration, Performance & Growth — all under `/digital-marketing-services/…` | Services panel (two columns) and Services section; names without the "Service" suffix | verified |
| Industry names + URLs | live header navigation (DOM) | Construction, Dental Clinics, E-Commerce Stores, Real Estate Agencies, Tourism and Travel under `/digital-marketing-industries/…` | Green-tinted Industries area in the panel; Industries section | verified |
| About / Blog URLs | live navigation | `/about/`, `/blog/` | Header links | verified |
| Live nav labels | live navigation | "Our Services", "Industries", "About Us", "Blog", "Contact Us"; no "Our Work" page | Proposed header: Services, Industries, Our Work (`#featured-work`), About, Blog + review CTA | proposed |
| Header + Services dropdown | wpromote.com (DOM + screenshot, 1440px) | Black header (116px incl. promo bar), logo left, 5 menu items, outline + filled actions right. Services panel spans the full width; service entries with a one-line description in **two columns** (x≈429 and 680), a visually separate **Solutions** area at right (x≈1010) with a 2-column link grid. `aria-expanded="true"` on the trigger. Panel stayed open when the pointer moved from trigger into it | Full-width white panel under the bar; content aligned to the 1280px page grid; six services in two columns (name + arrow + description); a separate mint-tinted Industries area at right; header turns white while open | verified (layout) |
| Dropdown timing / easing | wpromote.com | Panel geometry sampled after hover; timing could not be isolated (samples hit the trigger, not the panel) | 180ms fade/slide-in, removed for reduced motion | proposed |
| Hero hierarchy | wpromote.com | Black field; small uppercase label; H1 Rubik 79px/700 uppercase, left aligned; one short paragraph; two actions; dominant ~547px visual (video) on the right | Black field; H1 64–96px Instrument Sans (sentence case, no label above it); lead; two actions; Lugenix concept screenshots on the right | verified (layout) |
| Editorial section after hero | lusion.co (screenshot step 4) | Oversized two-line statement (≈120px, regular weight, lines offset), body copy placed lower right on the opposite side | C v2 "From First Visit to First Inquiry": 72px heading, image left with a green offset block, copy right and lower | verified (layout) |
| Featured Work | lusion.co (screenshot step 15, DOM) | "Featured Work" H4 115px/400 left; short uppercase intro right-aligned on the same baseline; two equal landscape cards ≈633px wide, ≈30px gap, ≈20px radius | Heading left + short intro right, two landscape cards (A/B equal, C lead + secondary), scope / title / detail under each image | verified (layout) |
| Lusion scroll motion | lusion.co | Driven by WebGL canvases (3) and a custom scroller; `scrollY` stays 0; DOM opacity/transform sampling showed no CSS reveals; no `prefers-reduced-motion` rule found in readable stylesheets | Not copied. Lugenix uses short CSS reveals (below) | unavailable (not measurable) |
| Reveal motion values | brief | A 12–16px / 300–400ms / ≤100ms stagger; B 8–12px / 250–350ms; C 16–24px / 400–500ms | A 14px / 350ms / 90ms; B 10px / 300ms / 70ms; C 20px / 460ms / 120ms | proposed |
| Portfolio projects | live site + audit | No client portfolio; case studies are anonymous with unverified figures | Two **"Lugenix Concept"** cards built from this project's own mockups, clearly labelled, no client or result claimed | proposed |

## 2. Shared design system (v2)

| Token | Value | Status |
|---|---|---|
| Dark surface (hero, header, CTA bands) | `#000000` | verified |
| Charcoal frame | `#2C2B2B` | verified |
| Green / CTA | `#00BF63` with black text | verified |
| Cream / White | `#F8F7F0` / `#FFFFFF` | verified |
| Dark green (links, focus on light) | `#007A42` | proposed (existing kit) |
| Mint (Industries panel and cards) | `#E6F8EF` | proposed (existing kit) |
| Muted text on light / on dark | `#4A4A4A` / `#BDBDB6` | proposed |
| Form error red | `#B42318` (6.5:1 on white) | proposed, replaces Fluent's `#F56C6C` (≈3:1) |
| H1 | Desktop fluid: A `clamp(52px, 5.6vw, 80px)`, B `clamp(46px, 4.5vw, 64px)`, C `clamp(60px, 6.7vw, 96px)`; tablet 60/50/66; mobile 42/38/44 px. (Fixed 80px made A run 6 lines at 1080px; A and B heroes also stack on tablet.) | proposed |
| H2 | 64/46/34 (C editorial 72/52/36), H3 28/24/22 | proposed |
| Lead / body | 21/19/18 · 18/17/16 px | proposed |
| Content width | 1280px boxed, full-width backgrounds | proposed |
| Gutters | 56 / 32 / 20 px | proposed |
| Section spacing | 112–120 / 80–88 / 56–64 px (B hero and review tighter: 88/64/48) | proposed |
| Compact navigation | below 1024px | proposed (1080px fits the full bar) |

All values live in the Elementor kit as global colours (`lgx2charcoal`,
`lgx2mutedd` + the existing ones) and global fonts (`lgx2h1a`, `lgx2h1b`,
`lgx2h1c`, `lgx2h2`, `lgx2h2c`, `lgx2h3`, `lgx2lead`, `lgx2body`, `lgx2label`,
`lgx2small`), created by `tools/wp/php/setup-v2.php`.

## 3. Shared header (plugin `wp-plugins/lgx-homepage-v2/`)

Elementor Free has no Nav Menu widget and no Theme Builder, so the header is a
small, scoped WordPress plugin rather than page content:

- Switches on **only** for pages whose Elementor data contains the class
  `lgx-v2-page` (set on each v2 hero). The original 12 mockups keep the Hello
  theme header; the theme footer is kept everywhere.
- One `<header>`, one `<nav aria-label="Main">`, a skip link and a `<main>`
  landmark around the Elementor content.
- Services is a `<button aria-expanded aria-controls>`; everything that
  navigates is a link. Opens by click, Enter/Space, or mouse hover (fine
  pointers only); the panel is a child of the same list item, plus a 220ms
  close delay, so moving from trigger into the panel never collapses it.
  Escape closes and returns focus to the trigger; outside click closes;
  tabbing out of the panel closes it.
- Mobile (<1024px): one Menu toggle; stacked list with Services as an
  expandable section (services, then industries); the menu scrolls
  independently (`position: fixed; overflow-y: auto; overscroll-behavior:
  contain`) and the review CTA is pinned to the bottom of the open menu.
  Escape closes the menu and returns focus to the toggle.
- Without JavaScript: desktop panel opens on hover/keyboard focus
  (`:hover`/`:focus-within`), mobile shows the menu inline, all content is
  visible.
- Sticky bar; every `[id]` on a v2 page gets `scroll-margin-top` (bar +
  admin bar + 16px) so `#website-review` and `#featured-work` land below it.
  (Elementor 4.4.2 re-aligns anchor targets with `scrollIntoView()`, which
  ignores the root `scroll-padding` but honours the target's
  `scroll-margin`.) The target then receives focus.

## 4. Motion

`.lgx-reveal` (and `lgx-reveal-2/-3` for stagger) is a normal Elementor
"CSS Classes" value on Image widgets below the hero. Content is visible by
default; the script adds `lgx2-motion` to `<html>` only when
IntersectionObserver exists and reduced motion is not requested. Elements
already on screen are shown immediately; any element above the viewport edge
is revealed on the next observer tick, so fast scrolling or anchor jumps
cannot strand content. Never applied to the hero, navigation, CTAs, text or
form fields. No scroll hijacking, loaders, video or libraries.

C v2 sticky visual: **not used.** The story beats alternate image and text on
desktop, which reads better than a pinned image for three short beats, and the
mobile order stays heading → text → screenshot without special handling.

## 5. Concept comparison (intended)

| | A v2 Proof First | B v2 Review First | C v2 Story First |
|---|---|---|---|
| Hero | 55/45 split (stacks on tablet), H1 up to 80px, desktop screenshot in a green offset frame with a phone crop | Compact split (tighter spacing, stacks on tablet), H1 up to 64px, one project visual | Spacious: H1 up to 96px across ~88% width, copy + actions low left, large visual low right in a charcoal frame |
| After hero | Featured Work (cream), then a three-screen walkthrough | The green review form immediately | Editorial intro, three alternating story beats |
| Featured Work | Two equal cards | Two equal cards + how each relates to a service | One large lead card + an offset secondary card |
| Inquiry | Hero CTA, repeat CTA band after the walkthrough, form at the end | Form directly under the hero; final CTA band points back up | CTA band after the story, form at the end |

## 6. Differences from the brief

- "Industries" in the main navigation is a link to the live Industries page;
  the industries list itself is inside the Services panel (as the brief's
  Industries panel) and in the mobile Services section.
- Lusion's Featured Work H4 is 115px; the v2 Featured Work heading uses the
  brief's H2 range (64–72px).
- No reveal on CTAs or text, only images (brief: "portfolio images").
- Header links point at the live service/industry/about/blog pages (verified
  URLs). They leave the local preview when clicked.
