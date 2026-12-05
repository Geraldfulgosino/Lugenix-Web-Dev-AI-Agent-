# QA report — Lugenix Elementor Free mockups

Run date: 2026-12-04 · Environment: local WordPress Playground at
`http://127.0.0.1:9400` (WordPress 7.1.5, PHP 8.2 WASM, Hello Elementor 3.5.2,
**Elementor 4.4.2 Free**, no Pro, Fluent Forms 6.2.18). Browser: Microsoft Edge
(Chromium) via `playwright-core` 1.65.2, headless, emulated viewports.

Raw evidence in this folder:
- `docs/qa/roundtrip-report.jsonl` — UI export → compare → re-import, 12 rows
- `docs/qa/editor-verify.jsonl` — Elementor editor + front end, 24 rows (12 previews + 12 re-imports)
- `docs/qa/responsive-report.json` — 12 layouts × 5 widths
- `previews/option-{a,b,c}/<page>-{desktop,mobile}.jpg` — full-page screenshots at 1440 and 390 px
- `previews/form/` — form validation and success states

## 1. Summary — 12 layouts

| Opt | Layout | Local preview | JSON | UI export round trip | Editor (preview / re-import) | Responsive 1440·1080·768·390·375 |
|---|---|---|---|---|---|---|
| A | Homepage | /option-a/ | templates/option-a/homepage.json | ✅ 116/116 el, 0 diff, 11/11 img remapped | ✅ #28 / ✅ #196 | ✅ all 5 |
| A | Service | /option-a/website-design-wordpress-development/ | templates/option-a/service.json | ✅ 130/130, 0, 4/4 | ✅ #50 / ✅ #201 | ✅ all 5 |
| A | Construction | /option-a/construction/ | templates/option-a/industry.json | ✅ 81/81, 0, 6/6 | ✅ #58 / ✅ #207 | ✅ all 5 |
| A | Blog post | /option-a-idx-websites-and-seo-what-real-estate-agents-need-to-know/ | templates/option-a/blog-post.json | ✅ 91/91, 0, 2/2 | ✅ #63 Post / ✅ #232 Post | ✅ all 5 |
| B | Homepage | /option-b/ | templates/option-b/homepage.json | ✅ 106/106, 0, 3/3 | ✅ #41 / ✅ #236 | ✅ all 5 |
| B | Service | /option-b/website-design-wordpress-development/ | templates/option-b/service.json | ✅ 106/106, 0, 1/1 | ✅ #67 / ✅ #240 | ✅ all 5 |
| B | Construction | /option-b/construction/ | templates/option-b/industry.json | ✅ 78/78, 0, 2/2 | ✅ #71 / ✅ #244 | ✅ all 5 |
| B | Blog post | /option-b-idx-websites-and-seo-what-real-estate-agents-need-to-know/ | templates/option-b/blog-post.json | ✅ 85/85, 0, 2/2 | ✅ #75 Post / ✅ #248 Post | ✅ all 5 |
| C | Homepage | /option-c/ | templates/option-c/homepage.json | ✅ 107/107, 0, 6/6 | ✅ #45 / ✅ #252 | ✅ all 5 |
| C | Service | /option-c/website-design-wordpress-development/ | templates/option-c/service.json | ✅ 106/106, 0, 2/2 | ✅ #79 / ✅ #256 | ✅ all 5 |
| C | Construction | /option-c/construction/ | templates/option-c/industry.json | ✅ 88/88, 0, 5/5 | ✅ #83 / ✅ #260 | ✅ all 5 |
| C | Blog post | /option-c-idx-websites-and-seo-what-real-estate-agents-need-to-know/ | templates/option-c/blog-post.json | ✅ 97/97, 0, 2/2 | ✅ #87 Post / ✅ #264 Post | ✅ all 5 |

Preview URLs are relative to `http://127.0.0.1:9400` and exist only while the
local server runs (`bash tools/wp/start.sh`; rebuild with `node tools/wp/restore.mjs`).
Re-import scratch items (#196–#264) are private, slug `lgx-rt-*`.

## 2. What each check means

### UI export round trip (`tools/qa/roundtrip.mjs`)
1. Export through **WP admin → Templates → Saved Templates → Export Template**
   (real browser download; `tools/qa/ui-export.mjs`).
2. Compare with the repo file: same element tree and widget types, and **every
   setting in the repo file present and unchanged** in the export.
3. Re-import the exported file with Elementor's importer and insert it into a
   clean private page — or a **WordPress Post** for the three blog layouts.

Result: all 12 exports are format `version 0.4`, `type page`, identical element
counts, **0 missing or changed settings**. Differences that are expected and
not defects:
- **Exporter-added defaults** (keys absent from the repo file, Elementor's own
  control defaults): `nested-accordion.accordion_item_title_icon` (fa-plus),
  `accordion_item_title_icon_active` (fa-minus) — the icons that already render;
  `divider.icon` (fa-star) — unused because the dividers use a line style;
  plus empty media placeholders (`{url:'',id:'',size:''}`, `[]`) for unset
  background/mask controls.
- **Site-specific media remapping**: every image URL that pointed at
  `lugenixdigitalservices.com` in the repo file points at this site's media
  library in the export (46/46 images across the 12 templates). This is how
  Elementor's importer works and is what happens on any target site.

### Elementor editor + front end (`tools/qa/verify-editor.mjs`)
Each of the 24 items opened in the Elementor editor, then on the front end:
- only registered **Free** widgets — 0 unknown, 0 Pro, **0 HTML widgets**;
  every element rendered in the editor preview, 0 empty placeholders;
- Elementor document type `wp-page` (9 layouts) and **`wp-post`** (3 blogs);
  admin can publish;
- front end HTTP 200, **exactly one H1**, no horizontal overflow, **0 broken
  images** after forcing lazy images to load and decode, robots
  `noindex, nofollow`, 0 JavaScript errors.

The 12 re-imports produced the same element/widget counts as their previews.

### Responsive (`tools/qa/previews.mjs`)
12 layouts × 1440, 1080, 768, 390, 375 px = 60 checks: HTTP 200, no horizontal
overflow, one H1, 0 broken images, noindex, 0 JS errors — **60/60 pass**.

Visual review (screenshots read by eye): every layout at 1440 and 390;
the three homepages and Option C construction at 768; Option A homepage at 1080.
Widths 1080/768 for the remaining layouts were checked by the automated
measures only.

## 3. Form (isolated, local only)

Form: Fluent Forms ID 3 "LGX Website Review Request (LOCAL TEST ONLY)", placed
by `[lugenix_contact_form]` through the local shim. Fields: Name, Work email,
Website URL, optional note. Tested on Option B homepage (390 px) and Option C.

| Check | Result |
|---|---|
| Labels linked to inputs (`label[for]`) | ✅ all 4 fields |
| Keyboard order (Tab) | ✅ name → email → URL → note → submit |
| Empty submit | ✅ 3 required messages ("Please enter your name." …) — `previews/form/validation-required.jpg` |
| Invalid email / URL | ✅ blocked by the browser's native validation (`validity.valid=false`; message shown as a browser tooltip, not visible in the screenshot) — not stored |
| Valid submit | ✅ HTTP 200, success message shown — `previews/form/success.jpg` |
| Stored locally | ✅ 2 entries, both `test@example.com` / `https://example.com` |
| Outbound | ✅ form meta has no notification or integration keys; the local bridge blocks all `wp_mail` and all outbound HTTP except wordpress.org and GETs of the live site's media. No live email, n8n or CRM was contacted. |

## 4. Issues found and fixed during QA

| Issue | Fix |
|---|---|
| Unstyled pages: Elementor CSS files 404 after cache clear (Playground on Windows does not re-create deleted files in the mounted uploads folder) | Local only: CSS Print Method = Internal Embedding (`setup-kit.php`) |
| Blank icons (Font Awesome 6 names; Elementor 4.4.2 ships FA 5.15) | All 30 icon names mapped to FA5 and checked against the bundled `solid.json` |
| Outline buttons filled green by the kit button style | Explicit transparent background |
| Image alt text lost on import | `restore.mjs` applies alt text from `assets/manifest.csv` |
| Footer logo oversized | Footer logo width 180 px in the kit |
| Article lists flush against the next paragraph | Bottom margin on article lists (inline, inside the Text Editor) |
| Option C hero repeated the Construction photo | Hero uses `team-table` |
| QA tooling: lazy images reported as missing; screenshots before decode; admin list pagination; Windows command-line limit | `settle.mjs`, paginated export lookup, `@file` arguments |

## 5. Open items (not fixed)

| Item | Severity | Note |
|---|---|---|
| Button labels wrap to two lines inside the pill: Option A case-study buttons at 1080 px, Option B CTA-band button at 768 px | Cosmetic | Shorten the label (e.g. "Read the case study") when copy is approved; not changed now so the verified exports stay identical |
| Blog: the theme prints the H1 at theme width (1140 px) while the article column is 760 px; Option B hero image edge sits ~20 px outside the article column | Cosmetic | Hello theme layout; adjust in the theme or Site Settings |
| Fluent Forms default error text (~#F56C6C on white) is ~3:1 contrast, below WCAG AA 4.5:1 | Accessibility | Form plugin styling, not the templates; style the production form accordingly |
| Screenshots show the WordPress admin bar | Cosmetic | Playground `--login` logs in every browser context |
| Production form mapping | Unverified | Live pages render Fluent Form **7** (public HTML, 2026-12-04); whether via `[lugenix_contact_form]` is not visible from outside |
| Not tested | — | Real phones/tablets (emulated widths only), Safari/Firefox, screen readers, mobile header menu by keyboard, page speed on a real host |

## 6. Local performance note

Each local page takes roughly 10–30 s on this machine: Playground runs PHP as
WebAssembly and bootstraps Elementor on every request (static files are served
in ~20 ms; database queries ~3 ms). QA timeouts are set to 240 s. This is not a
property of the templates.

## 7. Homepage v2 concepts (2026-12-05)

Pages: A v2 #280 `/option-a-v2/`, B v2 #284 `/option-b-v2/`, C v2 #288
`/option-c-v2/`. Evidence: `docs/qa/v2-responsive-report.json`,
`docs/qa/v2-behaviour-report.json`, `docs/qa/v2-editor-verify.jsonl`,
`previews/option-{a,b,c}-v2/`, `previews/form-v2/`.

### Automated results

| Check | A v2 | B v2 | C v2 |
|---|---|---|---|
| UI export → compare with repo JSON → re-import (scratch #324/#328/#334) | 0 differences, 117 elements, media 7/7 | 0 differences, 92 elements, media 3/3 | 0 differences, 121 elements, media 7/7 |
| Editor (preview + re-import): unknown / Pro / HTML widgets / not rendered | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 |
| 1440 / 1080 / 768 / 390 / 375: HTTP 200, one H1, no horizontal overflow, no wrapped controls, no broken images, no JS errors, no hidden reveal content after scrolling | ✅ all widths | ✅ all widths | ✅ all widths |
| H1 lines (1440 / 1080 / 768 / 390 / 375) | 4 / 4 / 3 / 4 / 4 | 3 / 3 / 2 / 4 / 4 | 3 / 3 / 3 / 4 / 4 |
| Mouse: hover opens Services, panel stays open while moving into it, closes on leave, click toggles, outside click closes; WordPress Development link visible | ✅ | ✅ | ✅ |
| Keyboard: Tab order skip link → logo → Services; Enter/Space open (`aria-expanded=true`); Escape closes and returns focus; tabbing out closes; 3px focus ring | ✅ | ✅ | ✅ |
| Touch (390): one Menu toggle, Services expands, WordPress Development visible, CTA pinned and reachable, menu scrolls on its own (page scroll unchanged), Escape closes → focus on toggle | ✅ | ✅ | ✅ |
| Hero CTA → `#website-review`: section top 100px vs header bottom 84px, focus on section, first form label visible (normal and reduced motion) | ✅ | ✅ | ✅ |
| View Our Work, reduced motion: lands below header, focus on `#featured-work`, 0 hidden reveals | ✅ | ✅ | ✅ (first card title below the fold: C's intro is taller) |
| Motion: reveals only below the fold, durations/stagger A 350ms/90ms, B 300ms/70ms, C 460ms/120ms; 0 hidden after a fast jump or scroll; reduced motion → no motion class | ✅ | ✅ | ✅ |
| JavaScript off: H1, nav links, CTA, form and all images visible; Services opens on focus; mobile menu shown inline | ✅ | ✅ | ✅ |
| Original A/B/C homepages: 200, one H1, theme header, no v2 header or CSS | ✅ | ✅ | ✅ |

Form (B v2, local Fluent Form #3, nothing routed anywhere): labels and tab
order correct; 3 required messages; error text, asterisks and borders
`#B42318` (6.57:1 on white; Fluent's default `#F56C6C` was ≈3:1); invalid
email and URL blocked by the browser; submit 200 with the confirmation
message. Screenshots: `previews/form-v2/`.

### Visual review (by eye, side by side at 1440 and 390)

- The three concepts read differently: A leads with evidence (Featured Work
  immediately after the hero, then the walkthrough), B puts the green form
  directly after a compact hero, C slows down with an editorial intro and
  three story beats before any work is shown.
- Shared header, buttons, green review section and theme footer look
  identical across the three; the open header turns white with the full-colour
  logo.
- Mobile heroes: H1 4 lines, both buttons visible in the first screen on all
  three; A shows the start of its framed screenshot.
- Concept screenshots are small inside cards (they are page captures), so
  their text is not readable at card size. Acceptable for a concept; real
  project photography or larger crops would be better.
- Fixed during review: A's H1 ran 6 lines at 1080 (fluid desktop H1 sizes
  now), A/B heroes stack on tablet, A's phone screens reduced to 240px, the
  mobile Services label was duplicated, mobile Escape only closed the inner
  panel, hero CTA landed under the sticky header (Elementor re-aligns with
  `scrollIntoView`, fixed with `scroll-margin-top`), click-right-after-hover
  closed the panel, form error colours.
