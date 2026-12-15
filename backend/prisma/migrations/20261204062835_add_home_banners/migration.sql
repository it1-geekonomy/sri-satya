-- CreateTable
CREATE TABLE "home_banners" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "banner_image_url" TEXT NOT NULL,
    "display_order" INTEGER NOT NULL DEFAULT 1,
    "status" "content_status" NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "home_banners_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_home_banners_status_order" ON "home_banners"("status", "display_order");

-- CreateIndex
CREATE INDEX "idx_home_banners_deleted_at" ON "home_banners"("deleted_at");
