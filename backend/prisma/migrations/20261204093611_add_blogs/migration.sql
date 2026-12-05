-- CreateTable
CREATE TABLE "blogs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "category" VARCHAR(100) NOT NULL,
    "blog_date" DATE NOT NULL,
    "short_description" TEXT,
    "content" TEXT,
    "card_image_url" TEXT NOT NULL,
    "banner_image_url" TEXT,
    "status" "content_status" NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "blogs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "blogs_slug_key" ON "blogs"("slug");

-- CreateIndex
CREATE INDEX "idx_blogs_blog_date" ON "blogs"("blog_date");

-- CreateIndex
CREATE INDEX "idx_blogs_category" ON "blogs"("category");

-- CreateIndex
CREATE INDEX "idx_blogs_deleted_at" ON "blogs"("deleted_at");
