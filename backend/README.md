# NestJS CMS Backend — Sri Satya

NestJS + TypeScript + PostgreSQL (Docker) + Prisma ORM + JWT Auth + Swagger.

## Stack

- **NestJS** (TypeScript)
- **PostgreSQL** via Docker (port `5438`)
- **Prisma ORM** (`prisma/schema.prisma`, migrations via Prisma Migrate)
- **JWT + Role-based Auth** (`ADMIN`)
- **Swagger** at `/api/docs`

## Getting started

### 1. Install

```bash
pnpm install
```

### 2. Env

```bash
cp .env.example .env
```

### 3. Postgres

Start the PostgreSQL database using the included docker-compose file:

```bash
docker-compose up -d
```

### 4. Prisma Client & Migrations

Apply existing migrations (e.g. after pulling changes) and generate the Prisma client:

```bash
pnpm run prisma:migrate:deploy
pnpm run prisma:generate
#Role back failed migration
pnpm exec --prisma migrate resolve --rolled-back "--Migration name"
```

When you edit `prisma/schema.prisma` and need to create and apply a new migration:

```bash
pnpm run prisma:migrate:dev -- --name <change>
```

### 5. Seeding

```bash
pnpm run seed
```

Default credentials:
- Email: `admin@srisatya.org` (or `ADMIN_EMAIL` in `.env`)
- Password: `Admin@123` (or `ADMIN_PASSWORD` in `.env`)

### 6. Run

```bash
pnpm run start:dev
```

- API: `http://localhost:6060/api`
- Swagger: `http://localhost:6060/api/docs`
- Health: `http://localhost:6060/api/health`

## Adding a new CMS module

1. Add your model to `prisma/schema.prisma` and run `pnpm run prisma:migrate:dev -- --name <change>`.
2. Create a module folder using the Nest CLI: `npx nest g module modules/<name>`.
3. Add DTOs (using `PaginationQueryDto` where needed), service (injecting `PrismaService`), and controller.
4. Import the feature module into `src/app.module.ts`.
