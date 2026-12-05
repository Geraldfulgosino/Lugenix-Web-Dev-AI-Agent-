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
10. Local server slows to 10–30 s per page (PHP-WASM bootstrap; static files ~20 ms, DB ~3 ms). QA timeouts raised to 240 s; restart with `bash tools/wp/start.sh` if it stops responding.
11. Session interrupted during the export round trip (2026-12-04). Recovered: no process left running; Option A homepage had completed. `roundtrip.mjs` made resumable (per-template `report.jsonl`, reuse of downloaded exports) and finished all 12. Stale scratch items from the interrupted runs (1 page, 5 template copies) moved to the WordPress Trash.

## Milestones (GitHub)

| # | Milestone | Local commit | Remote verified |
|---|---|---|---|
| 1 | Agent, CLAUDE.md, README, .gitignore, Playground tooling | d561a30 | ✅ `git ls-remote` |
| 2 | Brand audit + content map + media manifest | 3614b03 | ✅ `git ls-remote` |
| 3 | Local WP + representative export/import test, restore + QA tooling | 83ab26c | ✅ `git ls-remote` |
| 4 | Option A + builders | 9f8a904 | ✅ `git ls-remote` |
| 5 | Option B | 7f970cd | ✅ `git ls-remote` |
| 6 | Option C | c20cf3a | ✅ `git ls-remote` |
| 7 | QA report + evidence, form evidence, import guide, copy notes, QA tooling | 7e27027 | ✅ `git ls-remote` |
| 8 | Homepage v2: design evidence, shared header plugin, three concept templates | 6ac8088 | ✅ `git ls-remote` |
| 9 | Homepage v2: QA fixes, verification evidence, screenshots, docs | this commit (see `git log`) | verified after push |

## Layout matrix

States: planned → built locally → export created → import verified · blocked.

| Option | Page | State | Local preview (http://127.0.0.1:9400…) | JSON | QA |
|---|---|---|---|---|---|
| A | Homepage | **import verified** (preview #28; UI export re-imported as #196) | /option-a/ | templates/option-a/homepage.json | ✅ editor, round trip, 5 widths |
| A | Service | **import verified** (preview #50; UI export re-imported as #201) | /option-a/website-design-wordpress-development/ | templates/option-a/service.json | ✅ editor, round trip, 5 widths |
| A | Construction | **import verified** (preview #58; UI export re-imported as #207) | /option-a/construction/ | templates/option-a/industry.json | ✅ editor, round trip, 5 widths |
| A | Blog post (Post) | **import verified** (preview #63; UI export re-imported as #232) | /option-a-idx-websites-and-seo-what-real-estate-agents-need-to-know/ | templates/option-a/blog-post.json | ✅ editor, round trip, 5 widths |
| B | Homepage | **import verified** (preview #41; UI export re-imported as #236) | /option-b/ | templates/option-b/homepage.json | ✅ editor, round trip, 5 widths |
| B | Service | **import verified** (preview #67; UI export re-imported as #240) | /option-b/website-design-wordpress-development/ | templates/option-b/service.json | ✅ editor, round trip, 5 widths |
| B | Construction | **import verified** (preview #71; UI export re-imported as #244) | /option-b/construction/ | templates/option-b/industry.json | ✅ editor, round trip, 5 widths |
| B | Blog post (Post) | **import verified** (preview #75; UI export re-imported as #248) | /option-b-idx-websites-and-seo-what-real-estate-agents-need-to-know/ | templates/option-b/blog-post.json | ✅ editor, round trip, 5 widths |
| C | Homepage | **import verified** (preview #45; UI export re-imported as #252) | /option-c/ | templates/option-c/homepage.json | ✅ editor, round trip, 5 widths |
| C | Service | **import verified** (preview #79; UI export re-imported as #256) | /option-c/website-design-wordpress-development/ | templates/option-c/service.json | ✅ editor, round trip, 5 widths |
| C | Construction | **import verified** (preview #83; UI export re-imported as #260) | /option-c/construction/ | templates/option-c/industry.json | ✅ editor, round trip, 5 widths |
| C | Blog post (Post) | **import verified** (preview #87; UI export re-imported as #264) | /option-c-idx-websites-and-seo-what-real-estate-agents-need-to-know/ | templates/option-c/blog-post.json | ✅ editor, round trip, 5 widths |

### Homepage v2 concepts

| Concept | State | Local preview | JSON | QA |
|---|---|---|---|---|
| A v2 Proof First | **import verified** (preview #280; UI export re-imported as #324) | /option-a-v2/ | templates/option-a-v2/homepage.json | ✅ editor, round trip, 5 widths, header/motion/no-JS |
| B v2 Review First | **import verified** (preview #284; UI export re-imported as #328) | /option-b-v2/ | templates/option-b-v2/homepage.json | ✅ editor, round trip, 5 widths, header/motion/no-JS, form |
| C v2 Story First | **import verified** (preview #288; UI export re-imported as #334) | /option-c-v2/ | templates/option-c-v2/homepage.json | ✅ editor, round trip, 5 widths, header/motion/no-JS |

v2 depends on the plugin `wp-plugins/lgx-homepage-v2` (header, motion, form
contrast) and `tools/wp/restore-v2.mjs`; see `docs/import-guide.md` §7.

Details and evidence: `docs/qa-report.md`, `docs/qa/*.json*`, `previews/`.

### Pending (needs the project owner)
- Business sign-off on the PROPOSED Website Review offer and copy (`docs/copy-notes.md`).
- Real, client-approved projects to replace the DESIGN PLACEHOLDER cards.
- Production form: confirm which shortcode places Fluent Form 7 and its notification/CRM routing.
- Image redistribution permission for the public repo (Pexels stock assumed; see `assets/manifest.csv`).
- Homepage v2: choice of concept, sign-off on proposed section copy, real project imagery to replace the "Lugenix Concept" screenshots.
- Choice of option to take forward; nothing is deployed and nothing is merged.

## Note on the GitHub default branch
The repository was empty, so the first push of `feature/lugenix-elementor-mockups` made it the repo's default branch (GitHub does this automatically). No `main` branch was created; nothing has been merged anywhere.

## Agent
`.claude/agents/lugenix-elementor-builder.md` created this session. Claude Code
loads project agents at session start, so it is available from the next session
in this folder (`/agents` to list). This session follows the same file directly.
