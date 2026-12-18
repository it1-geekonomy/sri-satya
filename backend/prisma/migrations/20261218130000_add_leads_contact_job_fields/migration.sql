-- AlterTable
ALTER TABLE "leads_contact" ADD COLUMN "inquiry_type" VARCHAR(30) NOT NULL DEFAULT 'enquiry';
ALTER TABLE "leads_contact" ADD COLUMN "position" VARCHAR(255);
ALTER TABLE "leads_contact" ADD COLUMN "resume_url" TEXT;

-- CreateIndex
CREATE INDEX "idx_leads_contact_inquiry_type" ON "leads_contact"("inquiry_type");
