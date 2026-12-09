-- DropIndex
DROP INDEX "blog_categories_slug_key";

-- DropIndex
DROP INDEX "idx_blog_categories_status_order";

-- DropIndex
DROP INDEX "idx_project_categories_status_order";

-- DropIndex
DROP INDEX "project_categories_slug_key";

-- AlterTable
ALTER TABLE "blog_categories" DROP COLUMN "display_order",
DROP COLUMN "slug",
DROP COLUMN "status";

-- AlterTable
ALTER TABLE "project_categories" DROP COLUMN "display_order",
DROP COLUMN "slug",
DROP COLUMN "status";

-- CreateIndex
CREATE UNIQUE INDEX "blog_categories_name_key" ON "blog_categories"("name");

-- CreateIndex
CREATE UNIQUE INDEX "project_categories_name_key" ON "project_categories"("name");
