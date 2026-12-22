-- AlterTable
ALTER TABLE "blogs" ADD COLUMN "card_image_url" TEXT;

UPDATE "blogs"
SET "card_image_url" = COALESCE("content_image_url", "banner_image_url", '')
WHERE "card_image_url" IS NULL;

ALTER TABLE "blogs" ALTER COLUMN "card_image_url" SET NOT NULL;
