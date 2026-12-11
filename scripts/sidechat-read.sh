#!/usr/bin/env bash
# Reads the Sidechat feed on a Mac (this one, or a paired one), read-only, one screen at a time.
# Each screen is saved as <out>/NNN.json (Orca's app state: accessibility text + screenshot) and,
# when a screenshot is present, <out>/NNN.png. Nothing is clicked except scrolling; it stops at the
# first sign of a login, verification or CAPTCHA screen.
#
#   bash scripts/sidechat-read.sh <environment name | local> <out dir> [screens=40]
#
# "local" reads Sidechat on this machine (run it on the Mac itself, from a terminal inside Orca);
# any other name is a paired Orca server (orca environment add).
#
# Setup and rules: .claude/skills/mellion-research/references/social-capture.md (Sidechat on a Mac).
# Output stays outside git; transcribe it, then ingest with scripts/social-capture.js (platform sidechat).
set -u
ENV="$1"; OUT="$2"; N="${3:-40}"
if [ "$ENV" = local ]; then TARGET=(); else TARGET=(--environment "$ENV"); fi
O="${ORCA_CLI_COMMAND:-orca}"
HERE="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$OUT"

APP=$("$O" computer list-apps ${TARGET[@]+"${TARGET[@]}"} --json | node -e '
let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);
const apps=(j.result&&j.result.apps)||[];const a=apps.find(a=>/sidechat/i.test(JSON.stringify(a)));
if(!a){console.error("Sidechat is not running (or Orca lacks Accessibility/Screen Recording permission). Open it, signed in, and retry. Apps seen: "+apps.map(a=>a.name).join(", "));process.exit(1)}
console.log(a.bundleId||a.name)})') || exit 1
echo "app: $APP" >&2

save() { # $1 = index, stdin = JSON
  local f; f=$(printf "%s/%03d" "$OUT" "$1")
  cat > "$f.json"
  node "$HERE/sidechat-extract.mjs" "$f.json" "$f.png"
}

"$O" computer get-app-state ${TARGET[@]+"${TARGET[@]}"} --app "$APP" --screenshot-max-edge 1600 --json | save 0
for i in $(seq 1 "$N"); do
  if grep -qiE '"(log in|sign in|verify|verification code|captcha|are you a robot)' "$(printf "%s/%03d.json" "$OUT" $((i-1)))"; then
    echo "STOPPED: login/verification screen at $((i-1)); ask the user" >&2; exit 2
  fi
  # Scroll the middle of the window one page down without bringing it forward.
  "$O" computer scroll ${TARGET[@]+"${TARGET[@]}"} --app "$APP" --x 200 --y 400 --direction down --pages 1 \
    --screenshot-max-edge 1600 --json | save "$i"
  sleep $((5 + RANDOM % 5))
done
echo "DONE: $((N+1)) screens in $OUT" >&2
