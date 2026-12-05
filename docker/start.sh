#!/bin/sh
# Starts the backend on 0.0.0.0 (reachable from outside the container) and, if it was built,
# the frontend. BACKEND_HOST is forced here because .env.example sets 127.0.0.1 for local dev.
set -e
cd /app/code
export BACKEND_HOST=0.0.0.0
export BACKEND_PORT="${BACKEND_PORT:-4000}"
export BACKEND_URL="http://127.0.0.1:${BACKEND_PORT}"

npm -w @uc07/backend run start &
BACKEND_PID=$!

if [ -f /app/.frontend-built ]; then
  npm -w frontend run start -- -H 0.0.0.0 -p 3000 &
  FRONTEND_PID=$!
fi

trap 'kill $BACKEND_PID ${FRONTEND_PID:-} 2>/dev/null' INT TERM
wait $BACKEND_PID
