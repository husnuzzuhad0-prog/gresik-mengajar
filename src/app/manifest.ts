import type { MetadataRoute } from "next";

export const OFFICIAL_LOGO_URL =
  "https://gkkgsjpxdfqmyjaxsnyr.supabase.co/storage/v1/object/public/media/branding/1795936681451-h36bxx.jpeg";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Gresik Mengajar",
    short_name: "Gresik Mengajar",
    description:
      "Aplikasi resmi Komunitas Sosial & Pendidikan Gresik Mengajar. Akses program, berita, jadwal kegiatan, dan Ruang Relawan.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0F294A",
    orientation: "portrait-primary",
    icons: [
      {
        src: OFFICIAL_LOGO_URL,
        sizes: "512x512",
        type: "image/jpeg",
        purpose: "any",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
