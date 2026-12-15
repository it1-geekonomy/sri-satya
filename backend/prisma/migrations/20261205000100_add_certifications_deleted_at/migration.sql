ALTER TABLE "certifications" ADD COLUMN "deleted_at" TIMESTAMPTZ;

CREATE INDEX "idx_certifications_deleted_at" ON "certifications"("deleted_at");
