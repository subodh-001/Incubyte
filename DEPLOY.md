# VPS Production Deployment Guide (PostgreSQL + Docker + Nginx)

This setup is isolated so it can run on the same VPS alongside your other projects without port collisions.

## 1. Prepare Environment on Your VPS

```bash
cp .env.prod.example .env.prod
# Edit .env.prod with strong passwords, JWT_SECRET, CORS_ORIGIN, and desired APP_PORT (default 8088)
```

## 2. Launch PostgreSQL + Backend + Frontend

```bash
docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --build
```

The app will be available on `http://YOUR_VPS_IP:8088` (or whatever `APP_PORT` you configured).

## 3. Optional: Connect Domain & HTTPS on Host Nginx

If your VPS already runs Nginx for your other projects, add a site config for Eventify:

```nginx
server {
    listen 80;
    server_name events.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:8088;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Then enable SSL with Certbot:
```bash
sudo certbot --nginx -d events.yourdomain.com
```
