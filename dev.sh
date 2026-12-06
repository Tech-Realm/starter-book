#!/usr/bin/env sh
# Serve this static site locally. No install, no keys.
# Rebuilds the pages from content.js first when Node is available (npm run build does the same).
# PORT defaults to 5360. Uses python3 (or npx serve if python3 is missing).
set -e
cd "$(dirname "$0")"
PORT="${PORT:-5360}"
if command -v node >/dev/null 2>&1; then node scripts/build.js >/dev/null; fi
echo "Open http://127.0.0.1:$PORT"
if command -v python3 >/dev/null 2>&1; then
  exec python3 -m http.server "$PORT" --bind 127.0.0.1
else
  exec npx --yes serve -l "$PORT" .
fi
