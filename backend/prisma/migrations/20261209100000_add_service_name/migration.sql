-- AlterTable
ALTER TABLE "services" ADD COLUMN "service_name" VARCHAR(255);
UPDATE "services" SET "service_name" = "title" WHERE "service_name" IS NULL;
ALTER TABLE "services" ALTER COLUMN "service_name" SET NOT NULL;
