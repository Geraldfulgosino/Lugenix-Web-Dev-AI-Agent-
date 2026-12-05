#!/usr/bin/env bash
# Start (or first-time install) the isolated local WordPress Playground site.
# Usage: bash tools/wp/start.sh            -> http://127.0.0.1:9400
# Requires: Node.js 20+ (tested with Node 24.19.0) and internet on first run.
set -euo pipefail
cd "$(dirname "$0")/../.."
ROOT="$(pwd)"
if command -v cygpath >/dev/null 2>&1; then ROOT_HOST="$(cygpath -m "$ROOT")"; else ROOT_HOST="$ROOT"; fi
PORT="${LGX_WP_PORT:-9400}"
CLI="@wp-playground/cli@3.1.67"
mkdir -p wp/runtime
MODE="do-not-attempt-installing"; BLUEPRINT=()
if [ ! -f wp/runtime/wp-config.php ]; then
  MODE="download-and-install"; BLUEPRINT=(--blueprint=./wp/blueprint.json)
  echo "[lgx] First run: installing WordPress + Hello Elementor + Elementor + Fluent Forms into wp/runtime"
fi
# Bridge token (untracked; lives inside the gitignored runtime folder).
if [ ! -s wp/runtime/wp-content/lgx-token.txt ] && [ -d wp/runtime/wp-content ]; then
  node -e "process.stdout.write(require('crypto').randomBytes(24).toString('hex'))" > wp/runtime/wp-content/lgx-token.txt
fi
export MSYS_NO_PATHCONV=1
exec npx -y "$CLI" server --port="$PORT" --php=8.2 --login \
  --wordpress-install-mode="$MODE" "${BLUEPRINT[@]}" \
  --mount-dir-before-install "$ROOT_HOST/wp/runtime" /wordpress \
  --mount-dir "$ROOT_HOST/tools/wp/mu-plugins" /wordpress/wp-content/mu-plugins \
  --mount-dir "$ROOT_HOST/tools/wp/php" /wordpress/wp-content/lgx-tools \
  --mount-dir "$ROOT_HOST/wp-plugins/lgx-homepage-v2" /wordpress/wp-content/plugins/lgx-homepage-v2
