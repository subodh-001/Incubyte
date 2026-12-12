#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cleanup() {
  echo ""
  echo "Stopping Eventify servers..."
  if [ -n "${BACKEND_PID:-}" ]; then
    kill "$BACKEND_PID" 2>/dev/null || true
  fi
  if [ -n "${FRONTEND_PID:-}" ]; then
    kill "$FRONTEND_PID" 2>/dev/null || true
  fi
  exit 0
}

trap cleanup INT TERM

echo "Syncing Prisma schema..."
(cd "$ROOT_DIR/backend" && npx prisma generate >/dev/null && npx prisma db push >/dev/null)

echo "Starting Eventify Backend (http://localhost:4000)..."
(cd "$ROOT_DIR/backend" && npm run dev) &
BACKEND_PID=$!

echo "Starting Eventify Frontend (http://localhost:5173)..."
(cd "$ROOT_DIR/frontend" && npm run dev) &
FRONTEND_PID=$!

echo ""
echo "Eventify is running!"
echo "  Frontend: http://localhost:5173"
echo "  Backend:  http://localhost:4000"
echo "  Admin:    admin@eventify.com / Admin@123"
echo ""
echo "Press Ctrl+C to stop both servers."

wait
