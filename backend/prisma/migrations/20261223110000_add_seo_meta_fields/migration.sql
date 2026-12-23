-- AlterTable
ALTER TABLE "blogs"
  ADD COLUMN "meta_title" VARCHAR(255),
  ADD COLUMN "meta_description" TEXT;

-- AlterTable
ALTER TABLE "projects"
  ADD COLUMN "meta_title" VARCHAR(255),
  ADD COLUMN "meta_description" TEXT;

-- AlterTable
ALTER TABLE "services"
  ADD COLUMN "meta_title" VARCHAR(255),
  ADD COLUMN "meta_description" TEXT;
