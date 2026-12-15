-- Preserve existing card_image_url values into content_image_url where empty,
-- then drop the deprecated card_image_url column from blogs and projects.
UPDATE "blogs"
SET "content_image_url" = COALESCE("content_image_url", "card_image_url")
WHERE "card_image_url" IS NOT NULL;

UPDATE "projects"
SET "content_image_url" = COALESCE("content_image_url", "card_image_url")
WHERE "card_image_url" IS NOT NULL;

ALTER TABLE "blogs" DROP COLUMN IF EXISTS "card_image_url";
ALTER TABLE "projects" DROP COLUMN IF EXISTS "card_image_url";
