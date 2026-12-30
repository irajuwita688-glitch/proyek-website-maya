# Maya Olinvia · Belajar Fisika Listrik Statis

Portofolio akademik dan media pembelajaran fisika interaktif untuk materi **Listrik Statis**. Dibangun dengan Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, dan KaTeX, serta dilengkapi dashboard admin berbasis Supabase.

Maskot **Elektra** menemani pengunjung dengan gelembung tips, animasi, dan reaksi saat diklik. Tiga laboratorium virtual interaktif dalam satu hub membantu siswa melihat listrik statis secara langsung.

**Situs online:** <https://proyek-website-maya.vercel.app>  
**Repositori:** <https://github.com/irajuwita688-glitch/proyek-website-maya>  
**Pemilik & pengelola:** Maya Olinvia — <mayaolinvia0987@gmail.com>

---

## Fitur

### Untuk pengunjung

- **Beranda portofolio** — profil Maya Olinvia, alur belajar, dan sorotan simulasi.
- **Lima bab Listrik Statis** yang tersusun berurutan:
  1. Muatan Listrik & Sifatnya
  2. Hukum Coulomb
  3. Medan Listrik
  4. Potensial & Energi Potensial Listrik
  5. Kapasitor & Penerapan Listrik Statis
- **Rumus KaTeX** yang tajam di layar besar maupun ponsel.
- **Kotak pembahasan** yang bisa dibuka-tutup untuk contoh soal dan cek pemahaman.
- **Mode Fokus** — layar penuh, teks dapat diperbesar hingga 135%, sidebar disembunyikan. Cocok untuk proyektor kelas.
- **Cetak** materi langsung dari browser, dengan tata letak khusus print (sidebar, toolbar, dan header tidak ikut tercetak).
- **Progres belajar** — tandai bab yang sudah dipelajari di akhir materi; ringkasan dan lencana “Selesai” muncul di halaman Materi. Progres disimpan di perangkat pengunjung (localStorage), tanpa akun.
- **Bagikan materi** — di ponsel/tablet (layar sentuh) membuka lembar berbagi sistem lewat Web Share API; di desktop menyalin tautan materi ke papan klip dengan konfirmasi “Tersalin!” dan status untuk pembaca layar.
- **Laboratorium Virtual (`/simulasi`)** — hub gelap bertema lab teknologi berisi tiga kartu lab dengan ilustrasi khas, status progres, dan tombol **MASUK LAB**. Perpindahan hub ↔ lab memakai transisi halus, URL sinkron (`?lab=human|catcher|field`), dan tombol kembali peramban bekerja.
  - **Lab 01 · Human Static Lab (Rambut Berdiri)** — karakter 2D/3D didekatkan dan menyentuh generator Van de Graaff. Muatan mengalir ke tubuh saat mesin menyala, lalu helai rambut berdiri karena tolakan muatan sejenis. Ada slider intensitas, tombol sentuh, jumlah muatan, indikator perubahan rambut, serta Start/Stop/Reset.
  - **Lab 02 · Static Electricity Catcher (Tangkap Partikel)** — permainan menggerakkan karakter dan balon bermuatan (mouse, sentuh, layar, atau keyboard) untuk menarik potongan kertas netral lewat polarisasi. Tiga level (Pemanasan, Angin Sepoi, Pesta Kertas) berbeda radius tarik, panjang tali, jumlah & kecepatan kertas, dan angin. Dilengkapi skor, timer, progres level, ulangi, dan lanjut.
  - **Lab 03 · Electric Field Explorer (Dunia Medan Listrik)** — ruang medan 3D semu dengan proyeksi perspektif. Tambah hingga 6 muatan positif/negatif, seret di lantai hologram, atur nilai q dan rentang jarak, pindahkan sensor, putar kamera, dan lihat garis medan, vektor gaya, nilai E dan V, serta animasi riak dan label TARIK/TOLAK.
  - Setiap lab memiliki petunjuk langkah, kontrol interaktif, pembacaan real-time, dan penjelasan ilmiah yang menyesuaikan pengamatan. Progres tersimpan di `localStorage` peramban.
- **Navigasi keyboard** — seluruh tombol, slider, dan kanvas interaktif dapat difokuskan dengan jelas; permainan Lab 02 mendukung tombol panah/A-D dan spasi.
- **Maskot Elektra** — tips per halaman, reaksi klik, dan tombol sembunyikan yang diingat browser.
- Responsif penuh, ramah keyboard, dan menghormati preferensi *reduced motion* (`MotionConfig reducedMotion="user"`).
- **SEO & PWA** — metadata Open Graph/Twitter dengan sampul 1200×630, `robots.txt`, `sitemap.xml` dinamis, manifest, serta ikon aplikasi.

### Untuk pengelola (Maya)

- Login admin melalui Supabase Auth (atau mode demo lokal).
- Dashboard dengan statistik materi, status terbit/draft, dan progres per topik.
- **CRUD materi** lengkap.
- Editor Markdown + LaTeX dengan **pratinjau langsung** memakai renderer yang sama dengan halaman publik.
- Pintasan **Ctrl/⌘ + S** untuk menyimpan materi, indikator perubahan belum disimpan, dan peringatan sebelum meninggalkan halaman dengan perubahan yang belum disimpan.
- Tombol sisipan cepat: rumus inline, rumus blok, blok pembahasan, dan tabel.
- Unggah gambar (materi dan foto profil) ke Supabase Storage, atau ke penyimpanan lokal pada mode demo (maksimal 5 MB). Hanya JPG, PNG, WebP, GIF, dan AVIF yang diterima; isi berkas diverifikasi lewat tanda tangan biner dan SVG ditolak demi keamanan.
- **Halaman Profil pemilik** (`/admin/profil`) untuk mengganti foto, nama, peran, institusi, dan bio. Foto tampil di kartu portofolio beranda, lencana identitas hero, halaman detail materi, dan avatar dashboard. Foto bawaan tersimpan di `public/profil/foto-maya.jpg`. Memilih berkas baru akan menghapus pilihan berkas lama saat Anda beralih ke tautan URL atau menandai hapus foto; tombol “Batalkan” pada nama berkas membatalkan unggahan dan kembali memakai foto dari tautan.
- Atur topik, nomor urut bab, slug otomatis, dan status publikasi. Identitas di hero, footer, detail materi, dan sidebar admin diambil dari profil (satu sumber data).
- Kontak pengelola website (`mayaolinvia0987@gmail.com`, konstanta `OWNER_EMAIL` di `lib/site.ts`) ditampilkan di kartu profil beranda dan footer sebagai informasi kontak — bukan kredensial login dan bukan bagian dari data profil publik.
- Validasi server untuk panjang judul/ringkasan/isi, nomor urut bab 1–99, dan format tautan foto (`/path` lokal atau `http(s)://`).

---

## Teknologi

| Lapisan | Pilihan |
| :--- | :--- |
| Framework | Next.js 15 (App Router) + React 19 |
| Bahasa | TypeScript |
| Styling | Tailwind CSS v4 |
| Animasi | Framer Motion |
| Matematika | KaTeX + remark-math + rehype-katex |
| Markdown | react-markdown + remark-gfm |
| Ikon | lucide-react |
| Database & Auth | Supabase (PostgreSQL, Auth, Storage) |
| Deployment | Vercel |

---

## Mulai Cepat (Mode Demo)

Mode demo tidak memerlukan akun Supabase. Materi diambil dari `lib/data/seed.ts` dan perubahan admin disimpan ke `.data/db.json`; gambar yang diunggah disimpan di `.data/uploads/` dan disajikan melalui `/api/uploads/...`.

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

Untuk masuk ke dashboard:

1. Buka `/login`.
2. Klik **Masuk Mode Demo**.
3. Buka **Profil pemilik** di menu samping untuk mengunggah foto profil Anda.
4. Semua perubahan tersimpan di `.data/` selama server berjalan di mesin ini.

> Mode demo hanya untuk pengembangan lokal. Pada Vercel, sistem berkas bersifat sementara/tidak dapat ditulis, sehingga data demo tidak bertahan. Gunakan Supabase untuk produksi.

---

## Menghubungkan Supabase (Produksi)

### 1. Buat project Supabase

Buat project baru di [supabase.com](https://supabase.com), lalu catat:

- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **Anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2. Jalankan skema database

1. Buka **SQL Editor → New query** di dashboard Supabase.
2. Tempel seluruh isi [`schema.sql`](./schema.sql).
3. Tekan **Run**.

Skema akan membuat:

- tabel `profiles`, `topics`, dan `materials`;
- indeks, trigger `updated_at`, dan kebijakan RLS;
- bucket Storage `materials` beserta kebijakannya;
- data awal profil Maya, topik Listrik Statis, dan lima bab lengkap.

### 3. Buat akun admin

1. Buka **Authentication → Users → Add user**.
2. Buat satu pengguna dengan email dan kata sandi Maya.
3. Nonaktifkan pendaftaran publik di **Authentication → Providers → Email** (matikan *Allow new users to sign up*).

Aplikasi tidak menyediakan halaman registrasi; akun admin dikelola dari dashboard Supabase.

### 4. Isi variabel lingkungan

Salin `.env.example` menjadi `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Jalankan ulang `npm run dev`. Aplikasi otomatis beralih dari mode demo ke Supabase, dan formulir login email/kata sandi akan aktif.

---

## Deploy ke Vercel

1. Unggah repositori ke GitHub.
2. Di Vercel, pilih **Add New → Project**, lalu impor repositori.
3. Tambahkan Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (domain Vercel, misalnya `https://maya-fisika.vercel.app`)
4. Deploy. Tidak ada konfigurasi build khusus; Vercel mendeteksi Next.js otomatis.

Setelah deploy, pastikan domain produksi juga ditambahkan di **Supabase → Authentication → URL Configuration** bila diperlukan.

### Status deployment saat ini

- Produksi: <https://proyek-website-maya.vercel.app>
- Proyek Vercel: `ira-juwita/proyek-website-maya`
- Repositori: <https://github.com/irajuwita688-glitch/proyek-website-maya>

Situs berjalan dalam **mode demo** sampai `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` diisi di Environment Variables Vercel. Tanpa Supabase, halaman publik, materi, dan simulasi tetap normal, tetapi penyimpanan dari dashboard admin tidak tersedia karena filesystem Vercel bersifat read-only. Untuk CRUD materi dan unggah foto yang permanen, hubungkan Supabase lalu deploy ulang.

---

## Panduan Menulis Materi

Editor admin mendukung Markdown standar (GFM) dan LaTeX.

### Rumus

```markdown
Rumus inline: $F = k\,\frac{|q_1 q_2|}{r^2}$

Rumus blok:

$$
E = \frac{F}{q_0}
$$
```

### Blok pembahasan (accordion)

```markdown
:::pembahasan Pembahasan langkah demi langkah
Tulis langkah penyelesaian di sini.

$$F = 9 \times 10^9 \cdot \frac{4 \times 10^{-12}}{0{,}09}$$
:::
```

Judul setelah `:::pembahasan` bersifat opsional. Tanpa judul, akan tampil “Lihat pembahasan”.

### Gambar

Gunakan tombol **Gambar** di toolbar editor (memerlukan Supabase Storage), lalu sisipkan:

```markdown
![Keterangan gambar](https://.../uploads/namafile.png)
```

### Tabel

```markdown
| Besaran | Simbol | Satuan |
| :--- | :--- | :--- |
| Muatan | $q$ | C |
| Jarak | $r$ | m |
```

---

## Struktur Proyek

```
app/
  (site)/                 Halaman publik + login
    page.tsx              Beranda portofolio
    materi/               Daftar & detail materi
    simulasi/             Laboratorium virtual
    login/                Login admin + server action
  admin/                  Dashboard terlindungi
    materi/baru/          Editor materi baru
    materi/[id]/          Editor materi yang ada
    profil/               Foto & identitas pemilik website
    actions.ts            Server action CRUD, profil & upload
  api/uploads/            Penyaji gambar lokal (mode demo)
  manifest.ts             Manifest PWA
  robots.ts               Aturan crawler
  sitemap.ts              Sitemap dinamis (halaman + materi terbit)
  layout.tsx              Font, metadata global, MotionProvider
components/
  admin/                  Shell, editor materi, editor profil
  learning/               Progres belajar (localStorage)
  mascot/                 Karakter & asisten Elektra
  math/                   Renderer Markdown/KaTeX & accordion
  simulations/labs/       Hub + 3 lab virtual (human, catcher, field)
  ui/                     Tombol, kartu, badge, field, toggle
  motion-provider.tsx     MotionConfig reducedMotion="user"
lib/
  data/                   Seed kurikulum + store (Supabase/lokal)
  supabase/               Klien browser, server, konfigurasi
  physics.ts              Perhitungan gaya, medan, potensial, garis medan
  projection3d.ts         Proyeksi perspektif ruang medan 3D
  labs.ts                 Progres 3 lab (localStorage)
  site.ts                 Identitas & kontak pengelola website
  auth.ts                 Sesi admin & guard
middleware.ts             Proteksi rute /admin
schema.sql                Skema Supabase lengkap + data awal
```

---

## Skrip

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi |
| `npm start` | Menjalankan hasil build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Pemeriksaan tipe TypeScript |

---

## Catatan Teknis

- Perhitungan simulasi memakai satuan SI di balik layar; tampilan memakai mikro-coulomb (µC), sentimeter (cm), N, dan N/C.
- Konstanta Coulomb: $k \approx 8{,}99 \times 10^9\ \text{N}\cdot\text{m}^2/\text{C}^2$.
- Semua halaman data memakai `force-dynamic` agar perubahan admin langsung terlihat. Pembacaan `getProfile`, `getTopics`, `getMaterials`, dan `getMaterialById` dibungkus `React.cache()` agar tidak diulang dalam satu request.
- Header keamanan dari `next.config.ts`: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (kamera/mikrofon/lokasi dimatikan), dan `poweredByHeader: false`.
- Berkas unggahan lokal disajikan lewat `/api/uploads/...` dengan `nosniff` dan `Content-Security-Policy: default-src 'none'; sandbox`; nama berkas dinormalisasi dan ekstensi mengikuti tipe MIME yang lolos verifikasi.
- Redirect setelah login dibatasi ke path same-origin (`safeRedirectPath`) untuk mencegah open redirect.
- Animasi Framer Motion global menghormati `prefers-reduced-motion`; CSS juga mematikan animasi/transisi bagi pengguna yang memilih opsi tersebut.
- Bila variabel Supabase tidak diisi, aplikasi tetap berjalan penuh dalam mode demo tanpa error.

---

## Lisensi

Dibuat untuk keperluan pembelajaran. Materi dan identitas atas nama **Maya Olinvia**, Program Studi Pendidikan Fisika, Fakultas Ilmu Pendidikan, Universitas Nurul Huda.
