# Lugenix Elementor Free Mockups — project instructions

Shared context for every Claude Code session in this repo. Durable build rules
live in `.claude/agents/lugenix-elementor-builder.md` — read them before any
build, audit, export or QA work. Current state lives in `docs/project-status.md`.

## Goal
Three design concepts (Option A Case Studies First, Option B Website Review
First, Option C Industry First) × four layouts (homepage, Website Design &
WordPress Development service page, Construction industry page, IDX Websites
and SEO blog post) = 12 native Elementor Free previews + 12 saved-template
JSON exports in `templates/option-*/`.

## Boundaries
- Live site https://lugenixdigitalservices.com is **read-only reference**.
- Write only to the local Playground site at `http://127.0.0.1:9400`
  (or a staging host the user explicitly authorises in chat).
- Git: work on `feature/lugenix-elementor-mockups`. No force-push, no branch
  deletion, no merge to the default branch, no production deployment without
  a separate instruction. Repo is **public** — see the agent file for what
  must never be committed.

## Environment (verified 2026-12-04)
- Windows 10, Git Bash + PowerShell, Node 24.19.0. No PHP/Docker/WP-CLI.
- WordPress Playground CLI `@wp-playground/cli@3.1.67` → PHP 8.2 (WASM),
  WordPress 7.1.5, SQLite, Hello Elementor 3.5.2, Elementor 4.4.2 (Free),
  Fluent Forms 6.2.18. Site files + DB persist in `wp/runtime/` (gitignored).

## Commands
```bash
bash tools/wp/start.sh                    # start (first run installs) -> http://127.0.0.1:9400 (auto-login as admin)
node tools/wp/run.mjs info                # fingerprint: confirm siteurl is 127.0.0.1 before writing
node tools/wp/run.mjs <script> '<json>'   # run tools/wp/php/<script>.php through the local bridge
node tools/build/build-all.mjs            # generate layouts -> templates/option-*/*.json (see README)
node tools/wp/restore.mjs                 # kit globals, test form, import all 12 via Elementor's importer, previews, nav
```
Stopping: Ctrl+C in the server terminal. If port 9400 stays busy on Windows,
find the PID with `Get-NetTCPConnection -LocalPort 9400` and stop that node.exe.

## Layout of the repo
- `tools/wp/` – Playground start script, local bridge mu-plugin, PHP task scripts.
- `tools/build/` – Node builders that emit Elementor Free JSON (containers +
  free widgets only) from page specs.
- `templates/option-{a,b,c}/` – Elementor saved-template exports (the deliverable).
- `previews/option-{a,b,c}/` – screenshots of rendered previews.
- `docs/` – audit, content map, status, import guide, QA report.
- `assets/manifest.csv` – every image/logo used, source, permission status.

## Conventions
- Brand values: only those marked *Verified* in `docs/brand-audit.md` may be
  presented as Lugenix brand values. Everything else is labelled Proposed.
- Elementor global colours/fonts are set on the local kit by
  `tools/wp/php/setup-kit.php`; templates reference them via `__globals__`.
- CSS class prefix for any scoped CSS: `lgx-`.
- Update `docs/project-status.md` after each milestone; record evidence.
