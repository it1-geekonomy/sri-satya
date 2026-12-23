#!/usr/bin/env bash
# Production deploy script for Sri Satya Constructions.
# Run on the server:
#   bash /opt/sri-satya/deploy.sh
#   REBUILD_ALL=true bash /opt/sri-satya/deploy.sh
set -Eeuo pipefail

APP_DIR="${APP_DIR:-/opt/sri-satya}"
DEPLOY_BRANCH="${DEPLOY_BRANCH:-main}"
REBUILD_ALL="${REBUILD_ALL:-false}"
USE_REGISTRY="${USE_REGISTRY:-false}"
BUILD_BACKEND="${BUILD_BACKEND:-}"
BUILD_FRONTEND="${BUILD_FRONTEND:-}"
BUILD_NGINX="${BUILD_NGINX:-}"
GIT_FETCH_URL="${GIT_FETCH_URL:-origin}"

export DOCKER_BUILDKIT=1
export COMPOSE_DOCKER_CLI_BUILD=1

compose() { docker compose --env-file .env.prod -f docker-compose.prod.yml "$@"; }
log() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }
warn() { printf '\033[1;33m!!  %s\033[0m\n' "$*"; }

wait_for() {
  local label="$1" timeout="$2" waited=0
  shift 2
  until "$@" >/dev/null 2>&1; do
    if ((waited >= timeout)); then
      warn "$label was not ready after ${timeout}s"
      return 1
    fi
    sleep 3
    waited=$((waited + 3))
  done
  echo "$label is up (${waited}s)"
}

on_error() {
  warn "Deploy failed at line $1."
  compose ps || true
  compose logs --tail 40 backend frontend || true
}

main() {
  trap 'on_error $LINENO' ERR
  cd "$APP_DIR"
  [[ -f .env.prod ]] || { echo ".env.prod not found in $APP_DIR"; exit 1; }

  exec 9>/tmp/sri-satya-deploy.lock
  flock -w 1800 9

  log "Updating code to origin/$DEPLOY_BRANCH"
  local prev head changed
  prev="$(git rev-parse HEAD)"
  GIT_TERMINAL_PROMPT=0 git fetch --quiet "$GIT_FETCH_URL" \
    "+refs/heads/$DEPLOY_BRANCH:refs/remotes/origin/$DEPLOY_BRANCH"
  git checkout --quiet --force -B "$DEPLOY_BRANCH" "origin/$DEPLOY_BRANCH"
  head="$(git rev-parse HEAD)"
  git log -1 --format='%h %s (%an)'

  changed=""
  [[ "$prev" != "$head" ]] && changed="$(git diff --name-only "$prev" "$head")"
  has_change() { grep -qE "$1" <<<"$changed"; }

  local rebuild_backend=false
  local rebuild_frontend=false
  local reload_nginx=false

  if [[ "$REBUILD_ALL" == "true" ]]; then
    rebuild_backend=true
    rebuild_frontend=true
  elif [[ -n "$BUILD_BACKEND" || -n "$BUILD_FRONTEND" || -n "$BUILD_NGINX" ]]; then
    [[ "$BUILD_BACKEND" == "true" ]] && rebuild_backend=true
    [[ "$BUILD_FRONTEND" == "true" ]] && rebuild_frontend=true
    [[ "$BUILD_NGINX" == "true" ]] && reload_nginx=true
  else
    if has_change '^backend/'; then rebuild_backend=true; fi
    if has_change '^frontend/'; then rebuild_frontend=true; fi
    if has_change '^nginx/'; then reload_nginx=true; fi
  fi

  local services=()
  if [[ "$rebuild_backend" == "true" ]]; then services+=(backend); fi
  if [[ "$rebuild_frontend" == "true" ]]; then services+=(frontend); fi

  log "Services to build: ${services[*]:-none}"

  for service in "${services[@]}"; do
    if [[ "$USE_REGISTRY" == "true" ]]; then
      log "Pulling $service from registry"
      compose pull "$service"
    else
      log "Building $service"
      compose build "$service"
    fi
  done

  log "Starting postgres"
  compose up -d postgres

  if [[ "$rebuild_backend" == "true" ]]; then
    log "Recreating backend (runs Prisma migrations on startup)"
    compose up -d --no-deps --force-recreate backend
    wait_for "backend" 90 compose exec -T backend node -e "fetch('http://localhost:6060/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" || true
  fi

  if [[ "$rebuild_frontend" == "true" ]]; then
    log "Recreating frontend"
    compose up -d --no-deps --force-recreate frontend
    wait_for "frontend" 60 compose exec -T frontend node -e "fetch('http://localhost:3000/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" || true
  fi

  if [[ "$USE_REGISTRY" == "true" ]]; then
    compose up -d --no-build --remove-orphans
  else
    compose up -d --remove-orphans
  fi

  if [[ "$reload_nginx" == "true" ]]; then
    log "Reloading nginx"
    compose exec -T nginx nginx -t
    compose exec -T nginx nginx -s reload
  fi

  log "Pruning unused Docker images"
  docker image prune -f >/dev/null || true

  log "Deploy complete"
  compose ps
}

main "$@"
