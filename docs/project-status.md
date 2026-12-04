# Project status — Lugenix Elementor Free mockups

Last updated: 2026-12-04. Every claim below names the evidence behind it.

## Environment

| Item | Value | Evidence |
|---|---|---|
| Workspace | `C:\LUGENIX\AI AGENTS\LUGENIX WEB DEB AI AGENT` — was empty | `ls -la` showed no files; `git status` → not a repo |
| GitHub repo | `Geraldfulgosino/Lugenix-Web-Dev-AI-Agent-` — **public**, **empty** (no refs) | `curl api.github.com/repos/...` → `"private": false`; `git ls-remote` returned nothing, exit 0 |
| Branch | `feature/lugenix-elementor-mockups` created by `git init -b` (repo empty → initial commit on dev branch; no default branch exists on remote yet) | `git init -b feature/lugenix-elementor-mockups` |
| Tools | Git 2.55.0, Node 24.19.0; **not available**: gh CLI, PHP, Docker, WP-CLI, Python | command checks 2026-12-04 |
| Local WP | WordPress Playground CLI 3.1.67, PHP 8.2.36 (WASM), WP 7.1.5, SQLite, Hello Elementor 3.5.2, Elementor 4.4.2 Free (no Pro), Fluent Forms 6.2.18 | `node tools/wp/run.mjs info` |
| Local URL | http://127.0.0.1:9400 (`blog_public=0`, noindex forced by mu-plugin) | `info` output: `siteurl` |

### Setup problems hit and resolved
1. `--mount-before-install=./wp/runtime:/wordpress` → `Error: Host path does not exist: .\wp\runtime;C` (Git Bash path conversion). Fixed with `MSYS_NO_PATHCONV=1` and the two-argument `--mount-dir-before-install`.
2. Blueprint step #5 fatal: `Uncaught Exception: Access denied` in `elementor/core/settings/page/manager.php:105` (Elementor kit sync on `blogname` update with no user). Fixed by setting site options **before** installing Elementor.
3. Restart → `EADDRINUSE :::9400`: stopping the background shell left `node.exe` running; stopped PID via `Get-NetTCPConnection`.
4. Bridge client → `redirect count exceeded` (Playground `--login` cookie redirect). Fixed by carrying cookies in `tools/wp/run.mjs`.
5. Elementor CSS files (`uploads/elementor/css/post-*.css`) 404 after `clear_cache()`: Playground on Windows does not re-create deleted files in the mounted uploads folder (PHP sees a stale zero-byte entry; host has none). **Local fix only:** Elementor → Settings → Performance → CSS Print Method = *Internal Embedding* (`elementor_css_print_method=internal`, set by `setup-kit.php`). Not needed on a normal host.
6. Icons blank: builder used Font Awesome 6 names; Elementor 4.4.2 Free ships FA 5.15. All 30 icon names now checked against `elementor/assets/lib/font-awesome/json/solid.json`.
7. Outline buttons rendered green: the kit's theme-style button background applied. Outline buttons now set an explicit transparent background.
8. Elementor's importer does not carry image alt text. `restore.mjs` applies alt text from `assets/manifest.csv` (matched by Elementor's `_elementor_source_image_hash`).
9. QA captures: images below the fold are native-lazy; `tools/qa/settle.mjs` forces eager load and fails loudly on any image that does not decode.

## Milestones (GitHub)

| # | Milestone | Local commit | Remote verified |
|---|---|---|---|
| 1 | Agent, CLAUDE.md, README, .gitignore, Playground tooling | d561a30 | ✅ `git ls-remote` |
| 2 | Brand audit + content map + media manifest | 3614b03 | ✅ `git ls-remote` |
| 3 | Local WP + representative export/import test, restore + QA tooling | see git log | see git log |
| 4 | Option A | – | – |
| 5 | Option B | – | – |
| 6 | Option C | – | – |
| 7 | QA, screenshots, import guide, handoff | – | – |

## Layout matrix

States: planned → built locally → export created → import verified · blocked.

| Option | Page | State | Preview | JSON | QA |
|---|---|---|---|---|---|
| A | Homepage | planned | – | templates/option-a/homepage.json | – |
| A | Service | planned | – | templates/option-a/service.json | – |
| A | Construction | planned | – | templates/option-a/industry.json | – |
| A | Blog post | planned | – | templates/option-a/blog-post.json | – |
| B | Homepage | planned | – | templates/option-b/homepage.json | – |
| B | Service | planned | – | templates/option-b/service.json | – |
| B | Construction | planned | – | templates/option-b/industry.json | – |
| B | Blog post | planned | – | templates/option-b/blog-post.json | – |
| C | Homepage | planned | – | templates/option-c/homepage.json | – |
| C | Service | planned | – | templates/option-c/service.json | – |
| C | Construction | planned | – | templates/option-c/industry.json | – |
| C | Blog post | planned | – | templates/option-c/blog-post.json | – |

## Note on the GitHub default branch
The repository was empty, so the first push of `feature/lugenix-elementor-mockups` made it the repo's default branch (GitHub does this automatically). No `main` branch was created; nothing has been merged anywhere.

## Agent
`.claude/agents/lugenix-elementor-builder.md` created this session. Claude Code
loads project agents at session start, so it is available from the next session
in this folder (`/agents` to list). This session follows the same file directly.
