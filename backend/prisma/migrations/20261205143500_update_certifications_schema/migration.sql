-- DropIndex
DROP INDEX IF EXISTS "idx_certifications_status_order";

-- AlterTable
ALTER TABLE "certifications"
  DROP COLUMN IF EXISTS "title",
  DROP COLUMN IF EXISTS "sub_title",
  DROP COLUMN IF EXISTS "description",
  DROP COLUMN IF EXISTS "logo_url",
  DROP COLUMN IF EXISTS "display_order",
  ADD COLUMN "certificate_image_url" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "idx_certifications_status_created_at" ON "certifications"("status", "created_at", "id");
