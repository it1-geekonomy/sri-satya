-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "completion_status" VARCHAR(100),
ADD COLUMN     "gallery_note" TEXT,
ADD COLUMN     "sections" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "sector" VARCHAR(255);
