# Website Resmi GRESIK MENGAJAR

Website Company Profile, Portal Berita, Manajemen Program, Dokumentasi, Pendaftaran Relawan, Kemitraan, dan Dashboard Administrator (CMS) resmi untuk komunitas sosial dan pendidikan **Gresik Mengajar** (Kabupaten Gresik, Jawa Timur).

---

## Teknologi Utama
- **Frontend & Full-Stack**: Next.js 16 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4 + Lucide Icons
- **Backend & Database**: Supabase (PostgreSQL + Row Level Security)
- **Autentikasi Admin**: Google OAuth via Supabase Auth (terkunci khusus untuk email `husnuzzuhad0@gmail.com`)
- **Storage**: Supabase Storage (`media` bucket)
- **Deployment**: Vercel

---

## 1. Panduan Konfigurasi Supabase (Database, Storage, RLS)

1. Buat proyek baru di [Supabase Dashboard](https://supabase.com/dashboard).
2. Buka menu **SQL Editor** -> **New Query**.
3. Salin seluruh isi file [`supabase/schema.sql`](supabase/schema.sql) dan jalankan (**Run**).
   - Script ini otomatis membuat 12 tabel (`admin_users`, `profiles`, `organizational_members`, `programs`, `news_categories`, `news`, `gallery_albums`, `galleries`, `volunteers`, `partnerships`, `contact_messages`, `website_settings`).
   - Script ini juga otomatis mengaktifkan **Row Level Security (RLS)** yang mengunci seluruh operasi tulis/kelola admin hanya untuk email `husnuzzuhad0@gmail.com`, serta membuat bucket storage `media`.
4. Buka **Project Settings** -> **API** dan salin:
   - `Project URL` (`NEXT_PUBLIC_SUPABASE_URL`)
   - `anon public key` (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)

---

## 2. Panduan Konfigurasi Google OAuth untuk Login Admin

1. Buka [Google Cloud Console](https://console.cloud.google.com/) -> pilih atau buat Project baru.
2. Masuk ke **APIs & Services** -> **OAuth consent screen** (pilih *External*, isi nama aplikasi `Gresik Mengajar CMS`).
3. Masuk ke **Credentials** -> **Create Credentials** -> **OAuth client ID** (Web application):
   - **Authorized redirect URIs**: masukkan Callback URL dari Supabase Auth (`https://<PROJECT-ID>.supabase.co/auth/v1/callback`).
4. Salin **Client ID** dan **Client Secret** dari Google Cloud Console.
5. Di Supabase Dashboard -> **Authentication** -> **Providers** -> **Google**:
   - Aktifkan **Enable Sign in with Google**.
   - Tempel **Client ID** dan **Client Secret**, lalu **Save**.
6. Di Supabase Dashboard -> **Authentication** -> **URL Configuration**:
   - Tambahkan `http://localhost:3000/auth/callback` (lokal) dan `https://domain-anda.vercel.app/auth/callback` (produksi) ke **Redirect URLs**.

> **Keamanan Berlapis**: Walaupun siapa saja bisa mencoba menekan tombol login Google, sistem akan menolak akses dan mengarahkan ke `/admin/access-denied` di level **Proxy/Middleware**, **Server Component**, **API Route**, maupun **Database RLS** jika email bukan `husnuzzuhad0@gmail.com`.

---

## 3. Menjalankan di Komputer Lokal

1. Salin `.env.example` menjadi `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `NEXT_PUBLIC_SITE_URL=http://localhost:3000`.
3. Jalankan server development:
   ```bash
   npm run dev
   ```
4. Buka `http://localhost:3000` untuk website publik dan `http://localhost:3000/admin` untuk login admin.

---

## 4. Panduan Deployment ke Vercel

1. Unggah proyek ke GitHub/GitLab atau gunakan Vercel CLI (`npx vercel`).
2. Di Vercel Project Settings -> **Environment Variables**, masukkan:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (contoh: `https://gresikmengajar.vercel.app`)
   - `ADMIN_PRIMARY_EMAIL=husnuzzuhad0@gmail.com`
3. Deploy! Setelah live, pastikan URL domain Vercel ditambahkan ke **Redirect URLs** di Supabase Authentication.

---

## 5. Panduan Singkat Penggunaan Dashboard Admin (`/admin`)

1. **Login**: Buka `/admin` -> klik **Masuk dengan Google** -> pilih akun `husnuzzuhad0@gmail.com`.
2. **Manajemen Berita**: Klik **Tulis Berita Baru**, gunakan toolbar editor visual seperti Microsoft Word, pilih kategori, unggah thumbnail, lalu pilih status **Publikasikan Sekarang**, **Draft**, atau **Jadwalkan Publikasi**.
3. **Manajemen Program**: Tambah atau ubah detail program, sasaran penerima manfaat, jadwal, dan status.
4. **Manajemen Dokumentasi**: Buat album baru dan unggah banyak foto/video sekaligus.
5. **Manajemen Relawan**: Lihat data pendaftar, ubah status (`pending` / `reviewed` / `accepted` / `rejected`), dan klik **Ekspor CSV / Excel** untuk mengunduh spreadsheet.
6. **Pengaturan Website**: Ubah logo, banner slider beranda, angka statistik (dan nonaktifkan penanda Data Demo saat data asli siap), nomor WhatsApp, serta SEO website.
7. **Backup Database**: Pada halaman utama Dashboard Admin, klik **Backup Database (JSON)** untuk mengunduh salinan seluruh data website kapan saja.
