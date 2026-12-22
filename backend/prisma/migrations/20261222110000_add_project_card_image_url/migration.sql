-- AlterTable
ALTER TABLE "projects" ADD COLUMN "card_image_url" TEXT;

UPDATE "projects"
SET "card_image_url" = COALESCE("banner_image_url", '')
WHERE "card_image_url" IS NULL;

ALTER TABLE "projects" ALTER COLUMN "card_image_url" SET NOT NULL;
