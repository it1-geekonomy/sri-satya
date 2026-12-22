# Sri Satya Constructions — Production Deployment Guide

This setup runs **PostgreSQL + NestJS Backend + Next.js Frontend + Nginx** in Docker, starting with **IP-based HTTP** and ready to switch to **Domain + HTTPS (Certbot)** later.

---

## Phase 1: Host with IP Address (Current)

### 1. First-time server setup (Ubuntu)
```bash
bash setup-droplet.sh
git clone <YOUR_REPO_URL> /opt/sri-satya
cd /opt/sri-satya
cp .env.example .env.prod
```

### 2. Edit `.env.prod`
Set `PUBLIC_URL=http://<YOUR_SERVER_IP>` (no trailing slash), strong DB/JWT/Admin passwords, your Cloudflare R2 keys, and `RESEND_API_KEY`.

### 3. Build & start all containers
```bash
docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --build
```

### 4. Seed the initial Admin user
```bash
docker compose --env-file .env.prod -f docker-compose.prod.yml exec backend pnpm run seed:prod
```

Your site is now live at:
- Website: `http://<YOUR_SERVER_IP>`
- Admin CMS: `http://<YOUR_SERVER_IP>/admin`
- API & Swagger: `http://<YOUR_SERVER_IP>/api/docs`

### Subsequent deploys
```bash
REBUILD_ALL=true bash /opt/sri-satya/deploy.sh
```

---

## Phase 2: Switch to Domain + HTTPS (Later)

1. Point your domain's **A records** (`@` and `www`) to `<YOUR_SERVER_IP>`.
2. Issue an SSL certificate with Certbot (while Phase 1 Nginx is running on port 80):
   ```bash
   docker compose --env-file .env.prod -f docker-compose.prod.yml --profile certbot run --rm certbot \
     certonly --webroot -w /var/www/certbot \
     -d srisatya.in -d www.srisatya.in \
     --email admin@srisatya.in --agree-tos --no-eff-email
   ```
3. Update `nginx/default.conf`:
   - Comment out the `PHASE 1` server block.
   - Uncomment the `PHASE 2` SSL blocks and replace `YOUR_DOMAIN` with `srisatya.in`.
4. Update `.env.prod`:
   ```env
   PUBLIC_URL=https://www.srisatya.in
   ```
5. Rebuild the frontend (so `NEXT_PUBLIC_API_URL` updates to `https://www.srisatya.in/api`) and reload Nginx:
   ```bash
   docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --build frontend
   docker compose --env-file .env.prod -f docker-compose.prod.yml exec nginx nginx -t
   docker compose --env-file .env.prod -f docker-compose.prod.yml exec nginx nginx -s reload
   ```
