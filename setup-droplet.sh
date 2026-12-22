#!/usr/bin/env bash
# First-time Ubuntu server setup for Sri Satya Constructions.
set -Eeuo pipefail

APP_DIR="${APP_DIR:-/opt/sri-satya}"

echo "==> Installing Docker & Git"
apt-get update
apt-get install -y ca-certificates curl gnupg git ufw

if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sh
fi

echo "==> Configuring firewall (22, 80, 443)"
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo "==> Adding 2GB swap (helpful for Next.js builds on small VPS)"
if ! swapon --show | grep -q '/swapfile'; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

mkdir -p "$APP_DIR/certbot/www" "$APP_DIR/certbot/conf"
echo "Done. Clone the repo into $APP_DIR, create .env.prod from .env.example, and run deploy."
