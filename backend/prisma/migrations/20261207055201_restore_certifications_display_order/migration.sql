-- DropIndex
DROP INDEX IF EXISTS "idx_certifications_status_created_at";

-- AlterTable
ALTER TABLE "certifications" ADD COLUMN IF NOT EXISTS "display_order" INTEGER NOT NULL DEFAULT 1;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_certifications_status_order" ON "certifications"("status", "display_order", "id");
