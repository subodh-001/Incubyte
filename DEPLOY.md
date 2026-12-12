# VPS Production Deployment Guide (Isolated PostgreSQL + Docker + Nginx)

This deployment is **100% isolated** so it will never disturb other production projects or databases running on the same VPS:
- Dedicated Docker bridge network: `eventify_isolated_net`
- Dedicated Postgres volume: `eventify_pgdata` (PostgreSQL port `5432` stays internal to the Docker network—NOT exposed on host)
- Frontend bound only to `127.0.0.1:${APP_PORT:-4332}` so host Nginx can reverse-proxy safely

## 1. Automated Setup & Launch (Recommended)

Run `./deploy.sh` on your VPS—it creates `.env.prod` (prompting once for Gmail & App Password, never committed to Git), generates random DB/JWT/Admin secrets via `openssl`, starts the isolated containers, and seeds initial events if empty:

```bash
./deploy.sh
```

## 2. Manual Environment Setup (Optional)

```bash
cp .env.prod.example .env.prod
```

Edit `.env.prod` with:
- Strong `POSTGRES_PASSWORD`, `JWT_SECRET`, and `ADMIN_PASSWORD`
- `CORS_ORIGIN=https://events.alwaystherevault.com`
- `APP_PORT=4332` (pick any free local port on your VPS)
- `REQUIRE_EMAIL_OTP=true` and your SMTP credentials (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`)

Launch isolated stack:

```bash
docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --build
docker exec eventify-backend node prisma/seed.js
```

## 3. Connect Domain & HTTPS on Host Nginx

Add a site config on your VPS host Nginx:

```nginx
server {
    listen 80;
    server_name events.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:4332;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable SSL with Certbot:
```bash
sudo certbot --nginx -d events.yourdomain.com
```
