import type { MetadataRoute } from "next";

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
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
