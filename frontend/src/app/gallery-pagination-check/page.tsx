import ProjectGalleryPages from "@/app/(client)/our-projects/[slug]/ProjectGalleryPages";

export default function GalleryPaginationCheck() {
  return (
    <main className="bg-white p-8 text-[#171717]">
      <ProjectGalleryPages
        title="Pagination check"
        images={Array.from({ length: 13 }, (_, index) =>
          index % 2 === 0
            ? "/images/ourprojects/foxconn_img.png"
            : "/images/ourprojects/foxconn_banner.png",
        )}
      />
    </main>
  );
}
