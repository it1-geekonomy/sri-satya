-- DropIndex
DROP INDEX "idx_certifications_status_created_at";

-- AlterTable
ALTER TABLE "certifications" ADD COLUMN     "display_order" INTEGER NOT NULL DEFAULT 1;

-- CreateIndex
CREATE INDEX "idx_certifications_status_order" ON "certifications"("status", "display_order", "id");
