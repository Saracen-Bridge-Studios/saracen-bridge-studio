#!/bin/sh
# Start-up inside the container (1.3.13). The container's own disk is wiped whenever Cloudflare puts it to sleep, so
# the team's data lives in an R2 bucket: brought down here before the Studio starts, copied back every two minutes
# and again when Cloudflare asks the container to stop.
set -eu
mkdir -p "$STUDIO_HOME"
python3 /app/cloud_sync.py restore
python3 /app/studio_launcher.py --web --headless --port 8080 &
APP=$!
python3 /app/cloud_sync.py watch "$APP" &
SYNC=$!
stop() {
  kill -TERM "$APP" 2>/dev/null || true
  wait "$APP" 2>/dev/null || true
  kill "$SYNC" 2>/dev/null || true
  python3 /app/cloud_sync.py push || true
  exit 0
}
trap stop TERM INT
wait "$APP" || true
python3 /app/cloud_sync.py push || true
