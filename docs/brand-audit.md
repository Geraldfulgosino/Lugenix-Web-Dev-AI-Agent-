# Lugenix brand audit

Audit date: 2026-12-04. Live site treated as read-only reference.

## Method and reachability

| Source | Result | How checked |
|---|---|---|
| https://lugenixdigitalservices.com/ | 200, reachable | `curl -L` (desktop Chrome UA) + headless Edge computed styles at 1440 & 390 px (`tools/qa/probe-live.mjs`) |
| …/digital-marketing-services/website-design-wordpress-development/ | 200, reachable | same |
| …/digital-marketing-industries/construction/ | 200, reachable | same |
| …/idx-websites-and-seo-what-real-estate-agents-need-to-know/ | 200, reachable | same; full article text extracted from HTML |
| Elementor CSS `uploads/elementor/css/post-{6,7,8,559,3177,780,1914}.css` | 200, reachable | `curl`, parsed rules per selector |
| Sitemaps (`sitemap_index.xml`, page/post sitemaps) | 200 | `curl` |
| Workspace: original copy, WP export, brand guide | **none supplied** (workspace was empty) | `ls` |

Notes: `networkidle` never fired on 3 pages in headless Edge (third-party
requests keep the network busy). The DOM had rendered, and computed styles
were still read after the 60 s timeout. The blog page reached `networkidle`.

## Stack observed on the live site (verified from asset URLs)

- Theme: **Twenty Twenty-One 2.7** (`/themes/twentytwentyone/style.css?ver=2.7`).
- Elementor **4.4.2** (Free assets only; no `elementor-pro` URLs).
- Header/footer: **Header Footer Elementor 2.9.8** (Ultimate Addons free). Header = Elementor template 7, footer = template 559.
- Other plugins seen: Element Pack Lite, The Post Grid, WPForms Lite (header/footer "Send Message" form), Fluent Forms 6.2.17, Google Site Kit, Rank Math-style meta.
- Elementor kit (post-6): global colours/typography are **still Elementor defaults** (`--e-global-color-primary:#6EC1E4`, secondary `#54595F`, text `#7A7A7A`, accent `#61CE70`; Roboto / Roboto Slab). These are **not** the brand values. The real brand values are set per widget (below).

## Verified brand values

| Token | Value | Evidence |
|---|---|---|
| Brand green | `#00BF63` | Header background (post-7 `.elementor-element-15d9a63`, `e85abb8`), homepage CTA buttons (post-8 `624de31`, `787c992`), industries band (post-8 `889064f`); computed `rgb(0,191,99)` on mobile header button |
| Accent red (hover/active) | `#FF0000`, also `#F00000`, `#FF0606`, `#F30000` | Button hover (post-7 `3ac855d`, post-8 `05f2e5f`), menu active/hover, card hover (post-8 `2fa8e23:hover`). Four near-identical reds are used inconsistently. |
| Cream background | `#F8F7F0` | post-8 section backgrounds, post-7 sub-menu background |
| Black | `#000000` | Body text and headings on light backgrounds, card borders, dark buttons (post-8 `bd5ae65`) |
| White | `#FFFFFF` | Text on green/photo heroes, light buttons |
| Near-black (blog) | `#1D1D1D` | post-3177 (blog template) text and button background |
| Heading/body font | **Instrument Sans** (Google Fonts) | 98 declarations in post-8; computed `font-family: "Instrument Sans"` for H1, H2 and paragraphs |
| Button font | **Raleway** 500 (header buttons) | post-7 `3ac855d`; computed on "Book a Call" |
| H1 | 70px / 600, line-height 1.0 desktop (90px on industry and blog); 35px mobile | computed styles at 1440 and 390 |
| H2 | 48px / 600 desktop; 30–35px mobile | computed |
| Card titles | 24–25px / 600–700 | post-8 icon boxes |
| Body copy | 17px / 400 (cards); 18px / 1.7 on blog (15px mobile) | post-8, computed on blog |
| Hero sub-headline | 30px / 300 (20px mobile) | computed |
| Buttons | Pill, `border-radius: 30px`; padding 20px; 18px text; white or green background, red on hover | post-7/post-8 + computed |
| Cards | 1px solid border, 14–30px radius, 30px padding | post-8 `ec49a63`, `2fa8e23` |
| Container width | Boxed `1140px` (Elementor default) | computed `min(100%, 1140px)` |

### Logo variants (verified by viewing the files)

| File (live uploads) | Shows | Where used on live site |
|---|---|---|
| `2025/08/BUILDER-BOOST-DIGITAL-1-e1765797471392.png` | Full-colour hexagon cube mark (black, green, red, white) + "LUGENIX DIGITAL SERVICES" in black, on white | Header (post-7) |
| `2025/08/BUILDER-BOOST-DIGITAL-2-e1765797427210.png` | Same lock-up, white wordmark, on brand green | Header on green (post-7) |
| `2025/08/BUILDER-BOOST-DIGITAL-e1765797181103.png` | Same as above (green background), 1044×337 | Header (post-7) |
| `2025/09/BUILDER-BOOST-DIGITAL-e1765799177265.png` | White hexagon mark + white wordmark on black | Footer (post-559) |
| `2025/10/cropped-favicon-1.png` | Icon mark only, transparent, 512×512 | Favicon |
| `2025/08/site-logo.png` | **Old "BUILDER BOOST DIGITAL" wordmark — do not use** | Still referenced in post-7 CSS |

Filenames still say "BUILDER-BOOST-DIGITAL", but the artwork shows Lugenix.

## Brand and content issues found on the live site (for the owner to review)

1. **Leftover "Builder Boost Digital" branding:** homepage "At Builder Boost Digital, we combine…", heading "Why Choose Builder Boost Digital?", footer email `info@builderboostdigital.com`, `site-logo.png`, and a post slug `…-builder-boost-digital`.
2. **Phone number `+123 (256) 568 58`** looks like a placeholder (invalid format). It is not reused in the mockups.
3. **Footer email differs by page:** `info@builderboostdigital.com` (home/service) vs `support@gmail.com` (construction). Only `info@lugenixdigitalservices.com` (header and contact block) is used in the mockups.
4. **Testimonials** (Michael Carte / Michael Carter, Dr. Jennifer, Robert Hayes, Sarah) include a "40% increase in appointments" claim and a Boston location. There is no client permission or evidence, so they are **not reused** as verified proof.
5. **Case-study posts** (`/case-study-boosting-leads-for-a-construction-firm/`, `/case-study-how-seo-helped-sell-homes-faster/`, `/case-study-growing-an-e-commerce-store-with-seo/`) are anonymous and their figures (65%, 3x, 150%, 35%) are unverified. The mockups link to them as published articles but do **not** repeat their numbers.
6. Global kit colours and fonts are Elementor defaults, so brand values are duplicated per widget and four different reds are in use.
7. Mobile header buttons render at **10px** text, which is too small to read comfortably.
8. Blog H2s fall back to the theme system font (`-apple-system`, weight 400) instead of Instrument Sans.
9. "Get Your Free Consultation" is the live CTA. The mockups use the *proposed* "Request a Website Review" and make no "free" claim.

## Imagery observed
All content photos on the four pages are **Pexels stock** (filenames `pexels-<author>-<id>`): team/office, construction and real-estate scenes. There is **no client project imagery or portfolio** on the site. The style is full-bleed photo heroes with a dark overlay and white text, rounded cards, and a green band behind the industry grid.

## Proposed design choices (not verified brand values)

| Proposal | Value | Rationale |
|---|---|---|
| Single accent red | `#FF0000` only | Merge the four reds; `#FF0000` is the most used. Use it only for hover/active states, never body text (contrast on white 4.00:1, computed). |
| Green text on white | Avoid. Use black text on green buttons. | White on `#00BF63` is 2.43:1, which fails WCAG AA. **Proposed:** black (`#000000`) text on green (8.63:1), or a darker green `#007A42` (PROPOSED, derived; white text 5.44:1) where white text is needed. (`#00894A` was tested: 4.49:1, fails.) |
| Button hover | `#000000` background, white text (21:1); red `#FF0000` kept for small accents (icon colour, active underline, card top border) | The live red hover (white on `#FF0000`) is 4.00:1, below AA for 18px/500 button text. |
| Ink | `#111111` body text (PROPOSED) or verified `#000000` | Kept verified `#000000` for headings. |
| Muted text | `#4A4A4A` (PROPOSED) | Secondary text on cream; 8.25:1 contrast (computed). |
| Type scale | H1 56/40/34, H2 40/32/28, H3 24/22/20, body 18/17/16, line-height 1.6 (desktop/tablet/mobile) | Slightly smaller than live 70–90px H1 so long Lugenix headlines don't wrap into 4–5 lines on mobile. |
| Buttons | Pill 30px radius (verified) with 16–18px text on every device | Fixes the 10px mobile buttons. |
| Fonts | Instrument Sans everywhere, Raleway dropped | One family is simpler. Raleway was only on header buttons. |
| Container | 1140px boxed (verified), 1200px for editorial Option C | |

These proposals are applied as Elementor **Global Colors / Global Fonts** on the local kit (`tools/wp/php/setup-kit.php`) so they can be changed in one place.
