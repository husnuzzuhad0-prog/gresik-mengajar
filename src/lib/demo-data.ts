import type {
  GalleryAlbum,
  GalleryItem,
  NewsCategory,
  NewsItem,
  OrganizationalMember,
  OrgProfile,
  Partnership,
  Program,
  Testimonial,
  WebsiteSettings,
} from "@/types/database";

export const DEMO_SETTINGS: WebsiteSettings = {
  id: "demo-settings",
  site_name: "GRESIK MENGAJAR",
  tagline: "Menggerakkan Pendidikan, Menumbuhkan Harapan di Kabupaten Gresik",
  logo_url: null,
  favicon_url: null,
  primary_color: "#0F294A",
  secondary_color: "#1E88E5",
  accent_color: "#F97316",
  hero_title: "Bersama Menyalakan Cahaya Pendidikan untuk Anak-Anak Gresik",
  hero_subtitle:
    "Komunitas sosial dan pendidikan di Kabupaten Gresik, Jawa Timur yang mempertemukan relawan, sekolah, dan masyarakat untuk menghadirkan pembelajaran yang inklusif dan bermakna.",
  hero_banners: [
    "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1400&q=80",
  ],
  stats_volunteers: 120,
  stats_programs: 6,
  stats_activities: 45,
  stats_partners: 18,
  stats_beneficiaries: 1500,
  is_demo_stats: true,
  contact_address: "[DEMO] Jl. Dr. Wahidin Sudirohusodo, Kabupaten Gresik, Jawa Timur",
  contact_email: "halo@gresikmengajar.org",
  contact_whatsapp: "6281234567890",
  google_maps_embed:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126686.5880786796!2d112.56488635!3d-7.16107725!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd80054759f5c01%3A0x3027a76e352bde0!2sGresik%2C%20Gresik%20Regency%2C%20East%20Java!5e0!3m2!1sen!2sid!4v1700000000000!5m2!1sen!2sid",
  instagram_url: "https://instagram.com/gresikmengajar",
  youtube_url: "https://youtube.com/@gresikmengajar",
  tiktok_url: "https://tiktok.com/@gresikmengajar",
  linkedin_url: "https://linkedin.com/company/gresik-mengajar",
  footer_description:
    "Gresik Mengajar adalah komunitas sosial dan pendidikan berbasis kerelawanan di Kabupaten Gresik, Jawa Timur.",
  seo_title: "Gresik Mengajar | Komunitas Sosial & Pendidikan Kabupaten Gresik",
  seo_description:
    "Website resmi Gresik Mengajar. Pusat informasi program pendidikan, berita kegiatan, dokumentasi, kemitraan, dan pendaftaran relawan di Kabupaten Gresik.",
  google_analytics_id: null,
  announcement_enabled: true,
  announcement_text:
    "[DEMO] Pendaftaran Relawan Gresik Mengajar Batch Baru Telah Dibuka!",
  announcement_link: "/relawan",
  collab_title: "Mari Berkolaborasi untuk Pendidikan Gresik",
  collab_description:
    "Apakah Anda seorang pemuda yang ingin berbagi ilmu sebagai relawan, atau sekolah, perusahaan, dan lembaga yang ingin menjalin kemitraan? Mari bergerak bersama.",
  volunteer_page_title: "Jadilah Bagian dari Penggerak Pendidikan Gresik",
  volunteer_page_subtitle:
    "Satu langkah kepedulian Anda hari ini dapat menyalakan semangat belajar ratusan anak di Kabupaten Gresik.",
  volunteer_requirements: [
    "Memiliki kepedulian terhadap dunia pendidikan dan sosial di Kabupaten Gresik.",
    "Berusia minimal 17 tahun (mahasiswa, guru, profesional, maupun masyarakat umum).",
    "Berkomitmen mengikuti pembekalan dan jadwal kegiatan yang disepakati.",
    "Mampu bekerja sama dalam tim serta bersikap ramah terhadap anak-anak.",
  ],
  volunteer_benefits: [
    "Pengalaman langsung mengajar dan mendampingi siswa di berbagai kecamatan Gresik.",
    "Jejaring relawan lintas profesi dan komunitas penggerak pendidikan.",
    "Pelatihan kapasitas diri, public speaking, dan manajemen kegiatan sosial.",
    "Sertifikat resmi keaktifan relawan dari Gresik Mengajar.",
  ],
  partnership_page_title: "Kemitraan & Kolaborasi Strategis",
  partnership_page_subtitle:
    "Gresik Mengajar membuka ruang kolaborasi bersama sekolah, pemerintah daerah, dunia usaha (CSR), dan lembaga sosial untuk memperluas dampak pendidikan di Kabupaten Gresik.",
  faqs: [
    {
      question: "Bagaimana cara bergabung menjadi relawan Gresik Mengajar?",
      answer:
        "Anda dapat mendaftar langsung melalui halaman Relawan dengan mengisi formulir online. Tim kami akan menghubungi Anda melalui WhatsApp untuk tahap pembekalan.",
    },
    {
      question: "Apakah relawan harus berlatar belakang pendidikan/guru?",
      answer:
        "Tidak harus. Mahasiswa, pekerja profesional, maupun masyarakat umum dari berbagai bidang dapat berkontribusi sebagai pengajar inspiratif, dokumentator, maupun tim logistik.",
    },
    {
      question: "Bagaimana cara sekolah atau perusahaan menjalin kemitraan?",
      answer:
        "Silakan kunjungi halaman Kemitraan dan isi formulir pengajuan kolaborasi, atau hubungi kami langsung melalui WhatsApp resmi.",
    },
  ],
  cta_primary_text: "Kenali Kami",
  cta_secondary_text: "Lihat Program",
  cta_volunteer_text: "Bergabung Menjadi Relawan",
  show_stats_section: true,
  show_programs_section: true,
  show_news_section: true,
  show_gallery_section: true,
  show_testimonials_section: true,
  show_faq_section: true,
  show_collab_section: true,
  apk_enabled: true,
  apk_download_url: "",
  apk_version: "1.0.0",
  apk_size: "12 MB",
  apk_release_notes:
    "Rilis perdana aplikasi mobile Gresik Mengajar untuk akses program, berita, jadwal kegiatan, dan Ruang Relawan dari ponsel.",
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export const DEMO_PROFILE: OrgProfile = {
  id: "demo-profile",
  history:
    "[DEMO] Gresik Mengajar lahir dari kepedulian pemuda dan pegiat pendidikan di Kabupaten Gresik yang ingin menjembatani kesenjangan akses belajar, literasi, dan pendampingan karakter bagi anak-anak di wilayah pesisir, pedesaan, hingga perkotaan Gresik. Silakan perbarui narasi sejarah resmi melalui Dashboard Admin.",
  background:
    "[DEMO] Berangkat dari semangat gotong royong dan pengabdian masyarakat, kami percaya bahwa setiap anak di Kabupaten Gresik berhak mendapatkan pendampingan pendidikan yang berkualitas, menyenangkan, dan relevan dengan masa depan.",
  vision:
    "[DEMO] Mewujudkan ekosistem pendidikan inklusif dan kolaboratif yang memberdayakan generasi muda Kabupaten Gresik menuju masyarakat yang literat, berkarakter, dan berdaya saing.",
  mission: [
    "[DEMO] Menyelenggarakan program pendampingan belajar dan penguatan literasi di sekolah serta ruang belajar komunitas di Kabupaten Gresik.",
    "[DEMO] Menghimpun dan melatih relawan pengajar muda agar memiliki kapasitas pedagogik dan empati sosial yang kuat.",
    "[DEMO] Membangun kolaborasi strategis bersama sekolah, pemerintah daerah, dunia usaha, dan komunitas lokal.",
    "[DEMO] Mendokumentasikan serta menyebarluaskan praktik baik pendidikan dan gerakan sosial di Gresik.",
  ],
  objectives: [
    "[DEMO] Meningkatkan minat baca, numerasi, dan kepercayaan diri siswa di wilayah sasaran.",
    "[DEMO] Memperluas jaringan relawan pendidikan lintas profesi di Kabupaten Gresik.",
    "[DEMO] Menghadirkan ruang belajar alternatif yang kreatif dan ramah anak.",
  ],
  core_values: [
    {
      title: "Ketulusan Mengabdi",
      description: "[DEMO] Bergerak atas dasar kepedulian tulus untuk kemajuan pendidikan anak-anak Gresik.",
    },
    {
      title: "Kolaborasi Inklusif",
      description: "[DEMO] Membuka ruang sinergi dengan sekolah, orang tua, pemerintah, dan mitra industri.",
    },
    {
      title: "Inovasi Pembelajaran",
      description: "[DEMO] Menghadirkan metode belajar yang kontekstual, kreatif, dan menyenangkan.",
    },
    {
      title: "Integritas & Transparansi",
      description: "[DEMO] Menjaga amanah publik, mitra, dan relawan secara akuntabel.",
    },
  ],
  cover_image_url:
    "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1400&q=80",
  activity_images: [
    "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80",
  ],
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export const DEMO_MEMBERS: OrganizationalMember[] = [
  {
    id: "demo-member-1",
    name: "[DEMO] Ketua Komunitas",
    position: "Ketua Umum / Founder",
    division: "Pendiri & Pimpinan",
    is_founder: true,
    bio: "[DEMO] Mengoordinasikan arah strategis, kemitraan kelembagaan, dan visi gerakan Gresik Mengajar.",
    photo_url: null,
    instagram_url: null,
    linkedin_url: null,
    display_order: 1,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-member-2",
    name: "[DEMO] Koordinator Program",
    position: "Kepala Divisi Program & Kurikulum",
    division: "Pengurus Inti",
    is_founder: false,
    bio: "[DEMO] Merancang silabus kelas inspirasi, pendampingan literasi, dan evaluasi dampak program.",
    photo_url: null,
    instagram_url: null,
    linkedin_url: null,
    display_order: 2,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-member-3",
    name: "[DEMO] Koordinator Relawan",
    position: "Kepala Divisi Kerelawanan & SDM",
    division: "Pengurus Inti",
    is_founder: false,
    bio: "[DEMO] Mengelola rekrutmen, pembekalan, serta penempatan relawan pengajar di seluruh kecamatan Gresik.",
    photo_url: null,
    instagram_url: null,
    linkedin_url: null,
    display_order: 3,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-member-4",
    name: "[DEMO] Koordinator Media & Humas",
    position: "Kepala Divisi Komunikasi & Kemitraan",
    division: "Pengurus Inti",
    is_founder: false,
    bio: "[DEMO] Mengelola publikasi berita, dokumentasi visual, serta komunikasi dengan mitra eksternal.",
    photo_url: null,
    instagram_url: null,
    linkedin_url: null,
    display_order: 4,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const DEMO_PROGRAMS: Program[] = [
  {
    id: "demo-prog-1",
    name: "[DEMO] Kelas Inspirasi & Literasi Desa",
    slug: "demo-kelas-inspirasi-literasi-desa",
    cover_image_url:
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1000&q=80",
    short_description:
      "[DEMO] Pendampingan membaca, menulis, dan pengenalan profesi bagi siswa sekolah dasar di wilayah Gresik.",
    description:
      "[DEMO] Program ini mempertemukan relawan pengajar dari berbagai latar belakang profesi untuk mendampingi siswa SD/MI dalam penguatan literasi dasar sekaligus membuka wawasan cita-cita anak-anak sejak dini.",
    objectives:
      "[DEMO] Meningkatkan budaya baca serta menumbuhkan motivasi belajar dan rasa percaya diri siswa.",
    beneficiaries: "[DEMO] Siswa SD/MI kelas 1–6 di wilayah pedesaan dan pesisir Kabupaten Gresik",
    location: "Kecamatan Panceng, Ujungpangkah, & Bungah, Gresik",
    schedule: "Setiap Akhir Pekan (Sabtu / Minggu, 08.00 – 11.00 WIB)",
    status: "active",
    documentation_urls: [
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80",
    ],
    is_featured: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-prog-2",
    name: "[DEMO] Pojok Baca & Taman Literasi Pesisir",
    slug: "demo-pojok-baca-pesisir",
    cover_image_url:
      "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1000&q=80",
    short_description:
      "[DEMO] Pengadaan rak buku layak baca dan aktivitas mendongeng rutin di kawasan pesisir Gresik.",
    description:
      "[DEMO] Menghadirkan akses buku bacaan anak yang berkualitas melalui kolaborasi donatur dan taman baca masyarakat, dilengkapi sesi mendongeng interaktif oleh relawan.",
    objectives: "[DEMO] Memperluas akses bahan bacaan berkualitas di luar jam sekolah.",
    beneficiaries: "[DEMO] Anak usia 6–12 tahun dan masyarakat umum di kawasan pesisir",
    location: "Kecamatan Kebomas, Gresik, & Manyar",
    schedule: "Dua kali sebulan (Minggu ke-2 dan ke-4)",
    status: "active",
    documentation_urls: [],
    is_featured: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-prog-3",
    name: "[DEMO] Sahabat Belajar & Bakti Sosial Pendidikan",
    slug: "demo-sahabat-belajar-baksos",
    cover_image_url:
      "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1000&q=80",
    short_description:
      "[DEMO] Penyaluran perlengkapan sekolah dan bimbingan belajar terpadu bagi keluarga prasejahtera.",
    description:
      "[DEMO] Program kolaborasi sosial untuk meringankan beban biaya perlengkapan sekolah sekaligus menyediakan bimbingan belajar gratis menjelang tahun ajaran baru.",
    objectives: "[DEMO] Menjaga keberlangsungan sekolah anak dari keluarga prasejahtera.",
    beneficiaries: "[DEMO] Siswa SD/SMP dari keluarga prasejahtera di Kabupaten Gresik",
    location: "Seluruh Kecamatan di Kabupaten Gresik",
    schedule: "Triwulanan / Momentum Tahun Ajaran Baru",
    status: "upcoming",
    documentation_urls: [],
    is_featured: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const DEMO_CATEGORIES: NewsCategory[] = [
  { id: "cat-1", name: "Berita Kegiatan", slug: "berita-kegiatan", description: "Liputan kegiatan komunitas", created_at: "", updated_at: "" },
  { id: "cat-2", name: "Pendidikan", slug: "pendidikan", description: "Wawasan & literasi pendidikan", created_at: "", updated_at: "" },
  { id: "cat-3", name: "Pengabdian Masyarakat", slug: "pengabdian-masyarakat", description: "Aksi sosial masyarakat", created_at: "", updated_at: "" },
  { id: "cat-4", name: "Cerita Relawan", slug: "cerita-relawan", description: "Kisah inspiratif relawan", created_at: "", updated_at: "" },
  { id: "cat-5", name: "Opini dan Artikel", slug: "opini-dan-artikel", description: "Opini & gagasan", created_at: "", updated_at: "" },
  { id: "cat-6", name: "Informasi Komunitas", slug: "informasi-komunitas", description: "Pembaruan internal", created_at: "", updated_at: "" },
  { id: "cat-7", name: "Pengumuman", slug: "pengumuman", description: "Pengumuman resmi", created_at: "", updated_at: "" },
];

export const DEMO_NEWS: NewsItem[] = [
  {
    id: "demo-news-1",
    title: "[DEMO] Peluncuran Portal Resmi & Ekosistem Digital Gresik Mengajar",
    slug: "demo-peluncuran-portal-resmi-gresik-mengajar",
    summary:
      "[DEMO] Contoh artikel berita kegiatan. Admin dapat menulis, mengedit, atau menghapus berita ini langsung melalui Dashboard CMS tanpa kode.",
    content:
      "<p><strong>[CONTEN DEMO]</strong> Gresik Mengajar menghadirkan portal digital resmi sebagai pusat informasi program pendidikan, dokumentasi kegiatan, pendaftaran relawan, serta kanal kolaborasi bagi sekolah dan mitra di Kabupaten Gresik.</p><p>Melalui sistem manajemen konten terintegrasi, tim redaksi dapat mempublikasikan berita kegiatan lapangan, artikel pendidikan, hingga cerita inspiratif relawan secara cepat dan terstruktur.</p><h3>Tujuan Utama Portal</h3><ul><li>Transparansi informasi program dan dampak sosial.</li><li>Kemudahan pendaftaran relawan pengajar dari berbagai profesi.</li><li>Ruang dokumentasi resmi kegiatan komunitas di Kabupaten Gresik.</li></ul>",
    thumbnail_url:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80",
    author_name: "Tim Redaksi Gresik Mengajar (DEMO)",
    category_id: "cat-1",
    category: DEMO_CATEGORIES[0],
    status: "published",
    published_at: new Date().toISOString(),
    views_count: 142,
    seo_title: "[DEMO] Peluncuran Portal Resmi Gresik Mengajar",
    meta_description: "[DEMO] Contoh ringkasan SEO untuk berita kegiatan Gresik Mengajar.",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-news-2",
    title: "[DEMO] Strategi Pembelajaran Kreatif untuk Menumbuhkan Minat Baca Siswa",
    slug: "demo-strategi-pembelajaran-kreatif-minat-baca",
    summary:
      "[DEMO] Contoh artikel kategori Pendidikan yang membahas pendekatan belajar menyenangkan bersama relawan pengajar.",
    content:
      "<p><strong>[KONTEN DEMO]</strong> Membangun minat baca pada anak usia sekolah dasar memerlukan pendekatan yang dekat dengan keseharian mereka. Metode mendongeng interaktif, permainan kata, dan proyek kelompok terbukti membuat suasana belajar lebih hidup.</p><p>Artikel ini adalah data contoh yang dapat diganti kapan saja melalui menu Manajemen Berita di Dashboard Admin.</p>",
    thumbnail_url:
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1000&q=80",
    author_name: "Divisi Pendidikan (DEMO)",
    category_id: "cat-2",
    category: DEMO_CATEGORIES[1],
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    views_count: 98,
    seo_title: "[DEMO] Strategi Pembelajaran Kreatif Gresik Mengajar",
    meta_description: "[DEMO] Contoh artikel pendidikan tentang literasi anak di Gresik.",
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: "demo-news-3",
    title: "[DEMO] Pendaftaran Relawan Pengajar & Dokumentasi Batch Baru",
    slug: "demo-pendaftaran-relawan-pengajar-batch-baru",
    summary:
      "[DEMO] Contoh pengumuman resmi pembukaan kesempatan bergabung menjadi bagian dari gerakan sosial pendidikan di Gresik.",
    content:
      "<p><strong>[KONTEN DEMO]</strong> Gresik Mengajar membuka kesempatan bagi mahasiswa, guru, profesional, dan masyarakat umum di Kabupaten Gresik untuk bergabung dalam kegiatan pendampingan belajar.</p><p>Silakan kunjungi halaman Relawan untuk mengisi formulir pendaftaran online.</p>",
    thumbnail_url:
      "https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1000&q=80",
    author_name: "Tim Kerelawanan (DEMO)",
    category_id: "cat-7",
    category: DEMO_CATEGORIES[6],
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 6).toISOString(),
    views_count: 215,
    seo_title: "[DEMO] Pendaftaran Relawan Gresik Mengajar",
    meta_description: "[DEMO] Contoh pengumuman rekrutmen relawan Gresik Mengajar.",
    created_at: new Date(Date.now() - 86400000 * 6).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 6).toISOString(),
  },
];

export const DEMO_ALBUMS: GalleryAlbum[] = [
  {
    id: "demo-album-1",
    title: "[DEMO] Kelas Inspirasi Gresik",
    slug: "demo-kelas-inspirasi-gresik",
    description: "[DEMO] Dokumentasi sesi mengajar dan interaksi relawan bersama siswa.",
    category: "Kegiatan Mengajar",
    year: 2026,
    cover_image_url:
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-album-2",
    title: "[DEMO] Pengabdian & Literasi Pesisir",
    slug: "demo-pengabdian-literasi-pesisir",
    description: "[DEMO] Dokumentasi taman baca masyarakat dan kegiatan sosial.",
    category: "Pengabdian Masyarakat",
    year: 2026,
    cover_image_url:
      "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const DEMO_GALLERIES: GalleryItem[] = [
  {
    id: "demo-gal-1",
    album_id: "demo-album-1",
    media_type: "photo",
    media_url:
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1000&q=80",
    caption: "[DEMO] Sesi pembelajaran interaktif di ruang kelas bersama relawan pengajar.",
    event_date: "2026-03-15",
    location: "Kabupaten Gresik",
    category: "Kegiatan Mengajar",
    year: 2026,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-gal-2",
    album_id: "demo-album-1",
    media_type: "photo",
    media_url:
      "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1000&q=80",
    caption: "[DEMO] Diskusi kelompok dan pendampingan literasi siswa.",
    event_date: "2026-04-10",
    location: "Kecamatan Bungah, Gresik",
    category: "Kegiatan Mengajar",
    year: 2026,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-gal-3",
    album_id: "demo-album-2",
    media_type: "photo",
    media_url:
      "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1000&q=80",
    caption: "[DEMO] Koleksi buku bacaan untuk pojok literasi komunitas.",
    event_date: "2026-05-02",
    location: "Kecamatan Kebomas, Gresik",
    category: "Pengabdian Masyarakat",
    year: 2026,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-gal-4",
    album_id: "demo-album-2",
    media_type: "photo",
    media_url:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80",
    caption: "[DEMO] Briefing dan evaluasi tim relawan setelah kegiatan lapangan.",
    event_date: "2026-06-18",
    location: "Gresik Kota",
    category: "Pengabdian Masyarakat",
    year: 2026,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const DEMO_PARTNERSHIPS: Partnership[] = [
  {
    id: "demo-partner-1",
    partner_name: "[DEMO] Mitra Sekolah Dasar Gresik",
    partner_type: "Sekolah / Lembaga Pendidikan",
    logo_url: null,
    profile_description:
      "[DEMO] Contoh mitra sekolah sasaran program pendampingan literasi dan kelas inspirasi.",
    collaboration_doc_url: null,
    contact_person: null,
    contact_email: null,
    contact_whatsapp: null,
    proposal_message: null,
    status: "active",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-partner-2",
    partner_name: "[DEMO] Mitra Komunitas Literasi Jawa Timur",
    partner_type: "Komunitas & NGO",
    logo_url: null,
    profile_description:
      "[DEMO] Contoh kolaborasi penyediaan buku bacaan anak dan pelatihan relawan pengajar.",
    collaboration_doc_url: null,
    contact_person: null,
    contact_email: null,
    contact_whatsapp: null,
    proposal_message: null,
    status: "active",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-partner-3",
    partner_name: "[DEMO] Mitra CSR Industri Gresik",
    partner_type: "Perusahaan / CSR",
    logo_url: null,
    profile_description:
      "[DEMO] Contoh dukungan program tanggung jawab sosial perusahaan untuk beasiswa alat sekolah.",
    collaboration_doc_url: null,
    contact_person: null,
    contact_email: null,
    contact_whatsapp: null,
    proposal_message: null,
    status: "active",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const DEMO_TESTIMONIALS: Testimonial[] = [
  {
    id: "demo-testi-1",
    name: "[DEMO] Rina Putri",
    role: "Relawan Pengajar (Data Contoh)",
    quote:
      "[DEMO] Bergabung dengan Gresik Mengajar memberi pengalaman berharga untuk berbagi langsung dengan anak-anak di desa serta bertemu banyak pemuda inspiratif.",
    photo_url: null,
    rating: 5,
    display_order: 1,
    is_active: true,
    is_demo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-testi-2",
    name: "[DEMO] Ahmad Fauzi",
    role: "Perwakilan Mitra Sekolah (Data Contoh)",
    quote:
      "[DEMO] Kehadiran kakak-kakak relawan membuat siswa jauh lebih antusias belajar dan berani bermimpi besar.",
    photo_url: null,
    rating: 5,
    display_order: 2,
    is_active: true,
    is_demo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];
