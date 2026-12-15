-- AlterTable
ALTER TABLE "blogs"
ADD COLUMN     "content_after_image" TEXT,
ADD COLUMN     "content_before_image" TEXT,
ADD COLUMN     "content_image_url" TEXT;

UPDATE "blogs"
SET "content_before_image" = "content"
WHERE "content" IS NOT NULL;

ALTER TABLE "blogs" DROP COLUMN "content";

-- AlterTable
ALTER TABLE "projects"
ADD COLUMN     "content_after_image" TEXT,
ADD COLUMN     "content_before_image" TEXT,
ADD COLUMN     "content_image_url" TEXT;

UPDATE "projects"
SET "content_before_image" = "content"
WHERE "content" IS NOT NULL;

ALTER TABLE "projects" DROP COLUMN "content";
