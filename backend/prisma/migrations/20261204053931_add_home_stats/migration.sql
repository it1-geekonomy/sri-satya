-- CreateEnum
CREATE TYPE "content_status" AS ENUM ('draft', 'published', 'archived');

-- CreateTable
CREATE TABLE "home_stats" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "stat_value" VARCHAR(20) NOT NULL,
    "label" VARCHAR(150) NOT NULL,
    "display_order" INTEGER NOT NULL DEFAULT 1,
    "status" "content_status" NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "home_stats_pkey" PRIMARY KEY ("id")
);
