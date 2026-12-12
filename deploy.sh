#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

if [ ! -f .env.prod ]; then
  echo "Creating .env.prod..."
  read -r -p "Domain (default: events.alwaystherevault.com): " DOMAIN
  DOMAIN="${DOMAIN:-events.alwaystherevault.com}"

  read -r -p "Admin & SMTP Gmail address: " MY_EMAIL
  read -r -s -p "Gmail App Password (16 chars, hidden): " GMAIL_APP_PASS
  echo ""

  POSTGRES_PASS="$(openssl rand -hex 24)"
  JWT_SEC="$(openssl rand -hex 32)"
  ADMIN_PASS="$(openssl rand -base64 24 | tr -dc 'A-Za-z0-9' | head -c 16)"

  cat <<EOF > .env.prod
POSTGRES_USER=eventify
POSTGRES_PASSWORD=${POSTGRES_PASS}
POSTGRES_DB=eventify
JWT_SECRET=${JWT_SEC}
CORS_ORIGIN=https://${DOMAIN}
ADMIN_EMAIL=${MY_EMAIL}
ADMIN_PASSWORD=${ADMIN_PASS}
APP_PORT=4332
REQUIRE_EMAIL_OTP=true
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=${MY_EMAIL}
SMTP_PASS=${GMAIL_APP_PASS}
SMTP_FROM="Eventify <${MY_EMAIL}>"
EOF

  chmod 600 .env.prod
  echo ""
  echo "Saved .env.prod! Save your generated Admin login:"
  echo "  ADMIN_EMAIL=${MY_EMAIL}"
  echo "  ADMIN_PASSWORD=${ADMIN_PASS}"
  echo ""
fi

echo "Building and starting isolated Eventify containers..."
docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --build

echo "Waiting for backend container and seeding initial events (if empty)..."
sleep 3
docker exec eventify-backend node prisma/seed.js

echo ""
docker compose -f docker-compose.prod.yml ps
echo "Eventify is live on 127.0.0.1:$(grep -E '^APP_PORT=' .env.prod | cut -d= -f2)"
