# Import guide — Lugenix Elementor Free templates

How to load the 12 saved-template exports in `templates/option-{a,b,c}/` into a
WordPress site **you are allowed to change** (local or an authorised staging
site). Do not import into production without a separate decision: the
templates contain PROPOSED copy and design placeholders (`docs/copy-notes.md`).

Tested on: WordPress 7.1.5 · Hello Elementor 3.5.2 · **Elementor 4.4.2 Free**
(same version as the live site) · Fluent Forms 6.2.18. No Elementor Pro, no
add-ons. Every template uses containers and these Free widgets only: Heading,
Text Editor, Button, Image, Icon, Icon Box, Image Box, Icon List, Divider,
Spacer, Shortcode (form only), Menu Anchor, Accordion (nested). Zero HTML widgets.

## 0. Recreate the local previews on another computer

No database is committed; the local site is rebuilt from the repo:

```bash
git clone https://github.com/Geraldfulgosino/Lugenix-Web-Dev-AI-Agent-.git
cd Lugenix-Web-Dev-AI-Agent-
git checkout feature/lugenix-elementor-mockups
bash tools/wp/start.sh                 # terminal 1: installs WordPress + Elementor Free on first run
node tools/wp/run.mjs info             # terminal 2: must print "siteurl": "http://127.0.0.1:9400"
node tools/wp/restore.mjs              # kit globals, test form, 12 imports, previews, menus
```

Requires Git, Node.js 20+ and internet access on first start. Full details:
`README.md` sections 1–3. The preview URLs are then the ones listed in
`docs/project-status.md`.

## 1. Files

| File | Elementor type | Use |
|---|---|---|
| `homepage.json` | Page | Homepage concept |
| `service.json` | Page | Website Design & WordPress Development — reusable for the other 5 services |
| `industry.json` | Page | Construction industry page — reusable for the other 4 industries |
| `blog-post.json` | Page (content only) | Body of the post "IDX Websites and SEO: What Real Estate Agents Need to Know" |

`templates/index.json` lists slug, parent and post type for each, as used by
the local restore script. `templates/_reference/` holds an untouched export
made by Elementor's own UI, kept as a format reference.

## 2. Before importing: global colours and fonts

The templates reference the site kit's **global** colours and typography by
ID (`__globals__`). If those IDs do not exist on the target site, Elementor
falls back to each widget's own value or the theme default — the layout
imports fine but looks unstyled. Set these once in
*Elementor → Site Settings → Global Colors / Global Fonts* (IDs must match;
the local setup does this with `tools/wp/php/setup-kit.php`):

| ID | Name | Value | Status |
|---|---|---|---|
| primary | Lugenix Green | #00BF63 | Verified |
| secondary | Ink | #000000 | Verified |
| text | Body Text | #1D1D1D | Verified (blog) |
| accent | Lugenix Red | #FF0000 | Verified (logo); used only for placeholder labels |
| lgxcream | Cream | #F8F7F0 | Verified |
| lgxwhite | White | #FFFFFF | – |
| lgxgreendk | Dark Green | #007A42 | **Proposed** (AA text on white; #00BF63 is not) |
| lgxmuted | Muted Text | #4A4A4A | Proposed |
| lgxline | Hairline | #DEDBD0 | Proposed |
| lgxmint | Green Tint | #E6F8EF | Proposed |

Typography: font **Instrument Sans** (verified on the live site) for
everything. Custom typography IDs: `lgxah1/lgxah2/lgxah3` (Option A headings),
`lgxbh1/2/3` (B), `lgxch1/2/3` (C), `lgxeyebrow`, `lgxsmall`, `lgxstat`, plus
the system `primary/secondary/text/accent`. Exact sizes are in `setup-kit.php`.

Custom global IDs cannot be typed into the Site Settings UI — Elementor
generates them. On a fresh site either run the equivalent of `setup-kit.php`
(WP-CLI `wp eval-file`), or import a kit, or after import re-point the
colours in each template to your own globals.

Theme-level settings that are **not** in the templates (they live in the
Hello Elementor theme / kit and must be set per site): header logo and width,
header menu (`menu-1`) and footer menu (`menu-2`), header/footer colours,
footer copyright text, site icon. The local values are in `setup-kit.php`.

## 3. Import a template (Elementor UI)

1. *Templates → Saved Templates → Import Templates* → choose the `.json` →
   *Import Now*. Elementor downloads the images from their
   `https://lugenixdigitalservices.com/wp-content/uploads/...` URLs into the
   media library. (If the target cannot reach the live site, upload the images
   from `assets/manifest.csv` first and swap them in the editor.)
2. Create the page: *Pages → Add New*, title, then *Edit with Elementor*.
3. In the editor, page settings (cog) → *Page Layout* = **Elementor Full Width**
   (`elementor_header_footer`) so the theme header/footer show but the title
   does not. Each page template already contains its single H1.
4. Folder icon → *My Templates* → *Insert* the imported template → *Update*.
5. Image alt text is not carried by Elementor's importer: set it in the media
   library using the `alt_text` column of `assets/manifest.csv`.

## 4. Blog post

The blog layout is post **content**; the H1 is the post title printed by the
theme. So: *Posts → Add New*, title **IDX Websites and SEO: What Real Estate
Agents Need to Know**, category *Real Estate Industry*, featured image
`idx-featured`, excerpt from `docs/content-map.md` → *Edit with Elementor* →
insert `blog-post.json` → *Update*. Keep the theme's default post template (not
Full Width), otherwise the title (the only H1) disappears.

Rollout notes for the real post: keep the existing URL slug, check that the
SEO plugin title/meta description and canonical are unchanged, and that the
in-page table of contents anchors (`#what-is-an-idx-website` etc.) still match
the headings after any copy edits.

## 5. The form

Every template places the form with one **Shortcode** widget containing
`[lugenix_contact_form]`.

- **Live site (verified 2026-12-04, public HTML):** the homepage, contact,
  service and construction pages render **Fluent Form ID 7** (and a WPForms
  form, ID 335). Whether those pages use `[lugenix_contact_form]` or
  `[fluentform id="7"]` is **not** visible from outside and is unverified.
- **Locally:** `tools/wp/mu-plugins/lgx-local-form-shim.php` defines
  `[lugenix_contact_form]` → the isolated test form "LGX Website Review Request
  (LOCAL TEST ONLY)" (ID 3, no notifications, no integrations). Never deploy
  the shim.
- **On another site:** if `[lugenix_contact_form]` is not defined there, the
  widget prints the literal text. Edit the Shortcode widget to
  `[fluentform id="<your form id>"]`. A production form must ask for the same
  fields (Name, Work email, Website URL, optional note) and its notification
  and CRM routing must be confirmed before launch. Remove the "Preview form…"
  note under the form.

## 6. Reusing the service and industry templates

- Service: duplicate `service.json` per service; change the hero, "What you
  get" icon boxes, FAQ and the service links. Keep the process, review and
  related-services blocks.
- Industry: duplicate `industry.json`; replace the four chapters with that
  industry's needs, each linked to a real service and a published article.
  Keep exactly one H1 (the hero heading).

## 7. Homepage v2 concepts (A v2, B v2, C v2)

Files: `templates/option-a-v2/homepage.json`, `templates/option-b-v2/homepage.json`,
`templates/option-c-v2/homepage.json` (index: `templates/index-v2.json`).
Design evidence: `docs/homepage-v2-design.md`.

The page bodies are native Elementor Free (containers, Heading, Text Editor,
Image, Button, Shortcode; zero HTML widgets). These parts are **not** inside
the JSON and must be installed separately:

| Dependency | What it does | How to install |
|---|---|---|
| Plugin `wp-plugins/lgx-homepage-v2/` | Shared header (logo, Services panel with Industries, mobile menu, review CTA), skip link + `<main>` landmark, image reveal motion, Fluent Forms error-colour fix | Zip the folder → *Plugins → Add New → Upload* → Activate. It switches on only for pages whose content contains the CSS class `lgx-v2-page` (the hero container of each v2 template), so other pages keep their theme header. Locally it is mounted by `tools/wp/start.sh` |
| White logo on black | Header logo on the dark hero | Media library upload of `…/2025/09/BUILDER-BOOST-DIGITAL-e1765799177265.png`, then set option `lgx2_logo_on_dark` to its attachment ID (local: `setup-v2.php`). Without it the header shows the site name as text. The dark-on-light logo is the theme's Site Logo |
| v2 global colours / fonts | `lgx2charcoal`, `lgx2mutedd`; `lgx2h1a/b/c`, `lgx2h2`, `lgx2h2c`, `lgx2h3`, `lgx2lead`, `lgx2body`, `lgx2label`, `lgx2small` | Run `tools/wp/php/setup-v2.php` (WP-CLI `wp eval-file`) or recreate them in Site Settings; values in `docs/homepage-v2-design.md` §2 |
| Concept screenshots | 9 JPGs in `assets/v2/` | Referenced by their GitHub raw URL on this branch; Elementor's importer downloads them on import. Offline: upload them first (local restore registers them so nothing is downloaded) |
| Form | `[lugenix_contact_form]` in one Shortcode widget, section `#website-review` | Same as §5: map it to the production form only after its routing is confirmed |
| Page settings | Page Layout **Elementor Full Width** | Keeps the theme footer; the plugin replaces only the header |

Restore locally: `node tools/wp/restore-v2.mjs` (after `bash tools/wp/start.sh`).
Rebuild the JSON after editing `tools/build/v2.mjs`: `node tools/build/v2.mjs`.

## 8. Known environment notes

- Local Playground only: CSS Print Method is set to *Internal Embedding*
  because Playground on Windows cannot re-create deleted CSS files in its
  mounted uploads folder. A normal host can keep *External File*.
- Previews are kept out of search: the local site has
  `blog_public=0` and a forced `noindex, nofollow`.
