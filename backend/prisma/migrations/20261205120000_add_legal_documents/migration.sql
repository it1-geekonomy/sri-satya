CREATE TYPE "legal_document_type" AS ENUM ('terms_and_conditions', 'privacy_policy');

CREATE TABLE "legal_documents" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "type" "legal_document_type" NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "content" TEXT NOT NULL,
    "status" "content_status" NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,
    CONSTRAINT "legal_documents_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "idx_legal_documents_type_status" ON "legal_documents"("type", "status");
CREATE INDEX "idx_legal_documents_deleted_at" ON "legal_documents"("deleted_at");
CREATE UNIQUE INDEX "uniq_legal_documents_published_type"
    ON "legal_documents"("type")
    WHERE "status" = 'published' AND "deleted_at" IS NULL;
