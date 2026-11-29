import type { Metadata } from "next";
import { getGalleryData } from "@/lib/data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/primitives";
import { GalleryClient } from "@/components/gallery/GalleryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Galeri Dokumentasi",
  description:
    "Album foto dan video dokumentasi kegiatan komunitas pendidikan Gresik Mengajar.",
};

export default async function DokumentasiPage() {
  const { albums, items, isDemo } = await getGalleryData();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Dokumentasi" }]} />

      <div className="mb-10 max-w-3xl">
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="blue">Galeri Kegiatan</Badge>
          {isDemo && <Badge variant="demo">DATA DEMO</Badge>}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A]">
          Dokumentasi Kegiatan
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          Kumpulan momen pengabdian, kelas belajar, dan kolaborasi relawan
          Gresik Mengajar bersama masyarakat.
        </p>
      </div>

      <GalleryClient albums={albums} items={items} />
    </div>
  );
}
