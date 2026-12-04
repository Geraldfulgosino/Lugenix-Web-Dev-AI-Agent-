# Lugenix Digital Services — Elementor Free Redesign Mockups

Three design concepts for https://lugenixdigitalservices.com, built with
**WordPress + Elementor Free only** (native containers and free widgets, zero
HTML widgets), delivered as live local previews and Elementor saved-template
JSON exports.

| Option | Direction | Main conversion goal |
|---|---|---|
| A | Case Studies First | Request a Website Review (proposed offer) |
| B | Website Review First | Request a Website Review (proposed offer) |
| C | Industry First | Request a Website Review (proposed offer) |

Each option has 4 layouts: homepage, Website Design & WordPress Development
service page, Construction industry page, and the *IDX Websites and SEO* blog
post. Status of every layout: [`docs/project-status.md`](docs/project-status.md).

---

## 1. Get the project on another computer

```bash
git clone https://github.com/Geraldfulgosino/Lugenix-Web-Dev-AI-Agent-.git lugenix-mockups
cd lugenix-mockups
git checkout feature/lugenix-elementor-mockups
```

Requirements: Git, Node.js 20+ (tested: Node 24.19.0 on Windows 10, Git Bash),
internet access on first start (downloads WordPress, PHP-WASM, the free theme
and plugins from wordpress.org). No PHP, MySQL or Docker needed.

## 2. Start the local WordPress (isolated, never public)

```bash
bash tools/wp/start.sh
# -> Ready! WordPress is running on http://127.0.0.1:9400
```

- First run installs WordPress 7.1.x + Hello Elementor + Elementor (Free) +
  Fluent Forms (Free) into `wp/runtime/` from `wp/blueprint.json`
  (~2–4 min). Later runs reuse that folder (fast).
- The browser is auto-logged-in as the local admin (Playground `--login`);
  no password is needed or stored.
- `tools/wp/mu-plugins/lgx-local-bridge.php` is mounted as a must-use plugin.
  It blocks all outbound email, blocks outbound HTTP except wordpress.org and
  read-only GETs of the live Lugenix site (media), forces `noindex`, and exposes
  a token-protected REST bridge used by the scripts below. It refuses to run
  unless `siteurl` is `127.0.0.1`/`localhost`. **Never copy it to staging or
  production.**
- Stop with Ctrl+C. On Windows, if port 9400 stays busy:
  PowerShell `Get-NetTCPConnection -LocalPort 9400` → stop that `node.exe`.

## 3. Restore all 12 layouts from the repo

With the server running, in a second terminal:

```bash
node tools/wp/run.mjs info          # must print "siteurl": "http://127.0.0.1:9400"
node tools/wp/restore.mjs           # global kit styles, media, test form, import 12 templates, create previews
```

`restore` is idempotent. It (1) applies the Elementor kit global colours and
fonts, (2) downloads the referenced Lugenix images from the live site into the
local media library (see *Assets* below), (3) creates the isolated Fluent Forms
test form, (4) imports every `templates/option-*/*.json` through Elementor's
own template importer, and (5) creates the preview pages/post from the
imported templates, applies image alt text from `assets/manifest.csv` and
builds the mockup header/footer menus. Preview URLs are written to
`docs/preview-urls.json` and listed in `docs/project-status.md`.
Options: `--only=a,b` and `--pages=homepage,service,industry,blog`.

The 12 JSON files are committed, so rebuilding is optional. To regenerate
them after editing the builders in `tools/build/`:

```bash
node tools/build/build-all.mjs      # validates: Free widgets only, 0 HTML widgets, one H1 per page
```

Expect each local page to take 10–30 s to load: Playground runs PHP as
WebAssembly and bootstraps Elementor on every request. This is the local
environment, not the templates.

### QA tooling (optional)

The QA scripts use `playwright-core` with the locally installed **Microsoft
Edge** (no browser download):

```bash
cd tools/qa && npm install && cd ../..
node tools/qa/verify-editor.mjs 28 41 45   # open posts in the Elementor editor + front end
node tools/qa/previews.mjs                 # 1440/1080/768/390/375 checks + previews/ screenshots
node tools/qa/roundtrip.mjs <outDir>       # admin UI export -> compare -> re-import (resumable)
node tools/qa/form-test.mjs http://127.0.0.1:9400/option-b/ <shotPrefix>
```

Results of the last run are in `docs/qa-report.md`.

## 4. Use the templates on another WordPress site

See [`docs/import-guide.md`](docs/import-guide.md): Templates → Saved
Templates → Import, insert into a page/post, remap images, set global styles,
connect the correct form shortcode.

## 5. Branches and Git workflow

- Development branch: `feature/lugenix-elementor-mockups` (this repo started
  empty; the initial commit was created on this branch).
- No force-push, no merges into the default branch, no production deploys
  without an explicit instruction from the project owner.
- After a push, verify: `git ls-remote origin feature/lugenix-elementor-mockups`
  must show the same hash as `git rev-parse HEAD`.

## 6. Using the Claude Code agent

The project agent lives at `.claude/agents/lugenix-elementor-builder.md`
(name `lugenix-elementor-builder`, model `inherit`). Claude Code discovers
project agents when a session starts in this folder.

- List agents: type `/agents` in Claude Code.
- Invoke explicitly: *"Use the lugenix-elementor-builder agent to QA Option B
  at 390px"* or `@lugenix-elementor-builder …`.
- Project-wide context and commands: `CLAUDE.md`.

## 7. Assets and the public repository

This repository is **public**. Logos and photos are referenced in
`assets/manifest.csv` with source URL and permission status, and are
**downloaded at restore time** into the local WordPress media library
rather than committed (`assets/media/` is gitignored). Most site photos are
Pexels stock (by filename); public redistribution permission has not been
confirmed. Screenshots in `previews/` show the mockups as rendered locally.

## 8. What is in the repo

```
CLAUDE.md                          project context + commands
.claude/agents/lugenix-elementor-builder.md
wp/blueprint.json                  Playground install recipe (no secrets)
tools/wp/                          start script, local bridge, PHP tasks
tools/build/                       Elementor JSON builders (page specs -> templates)
templates/option-{a,b,c}/*.json    12 Elementor saved-template exports
previews/option-{a,b,c}/           desktop + mobile screenshots
docs/                              brand audit, content map, status, import guide, QA
assets/manifest.csv                media sources, placement, alt text, permission
```
