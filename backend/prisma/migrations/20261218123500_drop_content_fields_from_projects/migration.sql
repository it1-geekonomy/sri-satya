-- AlterTable
ALTER TABLE "projects" DROP COLUMN IF EXISTS "content_before_image",
DROP COLUMN IF EXISTS "content_after_image",
DROP COLUMN IF EXISTS "content_image_url";
