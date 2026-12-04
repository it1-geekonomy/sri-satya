# Sri Satya

Monorepo containing the **Sri Satya** frontend and CMS backend.

## Structure

- `frontend/` — Next.js (App Router) + React + Tailwind CSS
- `backend/` — NestJS + TypeScript + PostgreSQL (Docker) + Prisma ORM + Swagger

## Quick Start

### Backend

See [backend/README.md](./backend/README.md) for full details.

```bash
cd backend
pnpm install
cp .env.example .env
docker-compose up -d
pnpm run prisma:generate
pnpm run prisma:migrate:dev -- --name init
pnpm run seed
pnpm run start:dev
```

- API: `http://localhost:6060/api`
- Swagger: `http://localhost:6060/api/docs`
- PostgreSQL port: `5437`

### Frontend

See [frontend/README.md](./frontend/README.md) for full details.

```bash
cd frontend
pnpm install
pnpm run dev
```

- App: `http://localhost:3000`
