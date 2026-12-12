# Product Requirements Document (PRD)
**Nama Proyek:** Web Portofolio & Media Pembelajaran Interaktif Fisika (Listrik Statis)  
**Target Pembaca Dokumen:** AI Coding Assistant / Autonomous Developer (Cursor, Windsurf, Bolt.new, Lovable, v0, Claude/Gemini)  
**Versi:** 1.0  
**Bahasa:** Indonesia  

---

## 1. Ringkasan Eksekutif & Tujuan Produk
Aplikasi web ini menggabungkan **Portofolio Akademik Pribadi** dengan **Platform Media Pembelajaran Interaktif Fisika** yang berfokus pada topik **Listrik Statis**. Aplikasi dirancang agar dapat digunakan secara langsung oleh pengajar (mahasiswa calon guru/dosen) sebagai alat bantu mengajar di kelas maupun belajar mandiri oleh siswa, dilengkapi dengan maskot/karakter fisika interaktif, simulasi laboratorium virtual, serta sistem manajemen konten (CMS) sederhana agar pemilik web dapat menambah/mengubah materi secara mandiri di masa depan.

---

## 2. Profil Pemilik & Konteks Akademik (Data Statis Awal)
* **Nama:** Maya Olinvia
* **Status:** Mahasiswa
* **Program Studi:** Pendidikan Fisika
* **Fakultas:** Fakultas Ilmu Pendidikan
* **Institusi:** Universitas Nurul Huda
* **Peran Sistem:** Admin / Pengajar (pemilik akses penuh untuk mengelola materi pembelajaran).

---

## 3. Rekomendasi Tech Stack & Arsitektur Deployment
Arsitektur dirancang modern, cepat, ramah terhadap render rumus matematika/fisika, serta kompatibel dengan deployment **Vercel** dan **Supabase**.

| Lapisan | Teknologi yang Direkomendasikan | Alasan Pemilihan (Konteks AI & Deployment) |
| :--- | :--- | :--- |
| **Frontend Framework** | **Next.js (App Router) + TypeScript** | Standar industri untuk Vercel, mendukung SSR/SSG, *type-safety* yang meminimalkan *bug* saat kode dihasilkan oleh AI, serta routing halaman yang rapi. |
| **Styling & UI** | **Tailwind CSS + Shadcn/UI** | Memudahkan pembuatan antarmuka responsif, modern, bersih, dan ramah tampilan proyektor kelas. |
| **Animasi & Karakter** | **Framer Motion** (atau **Rive / Lottie**) | Menghidupkan maskot/karakter fisika interaktif (ekspresi, *hover*, *speech bubble*, transisi halus). |
| **Simulasi Virtual** | **HTML5 Canvas API / Konva.js (React-Konva)** | Performa tinggi (60fps) untuk merender pergerakan muatan listrik, vektor gaya Coulomb, dan garis medan listrik secara *real-time*. |
| **Rendering Rumus** | **KaTeX (`react-katex`)** | Merender persamaan matematika dan fisika (LaTeX) dengan cepat dan tajam di browser. |
| **Backend & Database** | **Supabase (PostgreSQL)** | Menyediakan database relasional, REST/Client SDK otomatis, dan penyimpanan terstruktur untuk artikel materi. |
| **Autentikasi** | **Supabase Auth (Email & Password)** | Mengamankan halaman Dashboard Admin (`/admin`) agar hanya Maya Olinvia yang bisa menambah/mengedit materi. |
| **Media Storage** | **Supabase Storage** | Menyimpan gambar ilustrasi materi, foto profil, atau aset pendukung tambahan. |
| **Hosting Frontend** | **Vercel** | Integrasi CI/CD langsung dengan GitHub, gratis untuk skala personal/edukasi, dan performa edge network cepat. |

---

## 4. Persona & Hak Akses Pengguna
1. **Pengunjung / Siswa (Public - Tanpa Login):**
   * Melihat profil Maya Olinvia.
   * Berinteraksi dengan karakter maskot fisika.
   * Membaca seluruh materi Listrik Statis.
   * Mengoperasikan simulasi virtual Listrik Statis untuk belajar/praktikum virtual.
2. **Admin / Pengajar (Maya Olinvia - Wajib Login):**
   * Seluruh akses pengunjung.
   * Akses ke halaman `/admin` untuk menambah (Create), mengubah (Update), dan menghapus (Delete) materi fisika baru di masa depan.

---

## 5. Spesifikasi Fitur Fungsional

### Modul A: Halaman Beranda & Profil Pribadi (`/`)
1. **Hero Section & Identitas Akademik:**
   * Menampilkan nama **Maya Olinvia**, foto profil/avatar, serta afiliasi resmi: *Mahasiswa Program Studi Pendidikan Fisika, Fakultas Ilmu Pendidikan, Universitas Nurul Huda*.
   * Tombol ajakan cepat (*Call to Action*): **"Mulai Belajar Listrik Statis"** dan **"Buka Simulasi Virtual"**.
2. **Karakter Fisika Interaktif (Maskot Edukatif):**
   * **Konsep Visual:** Karakter bertema elektron/proton atau ilmuwan muda ramah bergaya ilustrasi vektor 2D modern (misalnya: *"Elektra"* atau *"Prof. Muatan"*).
   * **Interaktivitas:**
     * Bereaksi saat kursor mendekat (*hover*) atau diklik (berkedip, melambaikan tangan, memancarkan percikan listrik kecil).
     * **Gelembung Dialog (*Speech Bubble*):** Menampilkan sapaan hangat, *fun fact* tentang listrik statis, atau petunjuk penggunaan saat user berada di halaman materi/simulasi.
     * Memiliki tombol toggle untuk menyembunyikan/memunculkan asisten karakter agar tidak mengganggu saat presentasi di kelas.

### Modul B: Pusat Materi Listrik Statis (`/materi` & `/materi/[slug]`)
1. **Struktur Konten Awal (Seed Data):**
   Sistem harus langsung terisi dengan bab-bab terstruktur mengenai **Listrik Statis**:
   * **Bab 1: Muatan Listrik & Sifatnya** (Struktur atom, elektron, proton, neutron, interaksi tarik-menarik dan tolak-menolak, hukum kekekalan muatan).
   * **Bab 2: Hukum Coulomb** (Bunyi hukum, persamaan matematis $F = k \frac{|q_1 q_2|}{r^2}$, konstanta Coulomb, analisis vektor gaya).
   * **Bab 3: Medan Listrik** (Konsep kuat medan listrik $E = \frac{F}{q}$, arah garis gaya listrik muatan positif & negatif).
   * **Bab 4: Potensial Listrik & Energi Potensial Listrik** (Usaha memindahkan muatan, beda potensial, permukaan ekipotensial).
   * **Bab 5: Kapasitor & Penerapan Listrik Statis** (Kapasitansi keping sejajar, rangkaian seri-paralel kapasitor, serta aplikasi sehari-hari seperti penangkal petir, mesin fotokopi, dan generator Van de Graaff).
2. **Fitur Pendukung Mengajar di Kelas:**
   * **Dukungan LaTeX:** Semua rumus dirender rapi menggunakan KaTeX.
   * **Mode Presentasi / Layar Penuh (*Focus Mode*):** Tombol untuk memperbesar ukuran teks dan menyembunyikan sidebar navigasi agar nyaman ditampilkan melalui proyektor saat mengajar.
   * **Contoh Soal & Pembahasan Interaktif:** Bagian latihan soal dengan tombol *"Lihat Pembahasan"* (accordion/toggle) untuk diskusi bersama siswa di kelas.

### Modul C: Laboratorium Simulasi Virtual Listrik Statis (`/simulasi`)
Simulasi interaktif berbasis HTML5 Canvas/React-Konva yang dirancang khusus untuk demonstrasi mengajar:
1. **Simulasi 1: Eksperimen Hukum Coulomb (Interaksi Dua Muatan)**
   * **Kontrol Pengguna (Slider & Input):**
     * Mengatur besar dan tanda muatan $q_1$ (misal: $-10\,\mu\text{C}$ hingga $+10\,\mu\text{C}$).
     * Mengatur besar dan tanda muatan $q_2$ (misal: $-10\,\mu\text{C}$ hingga $+10\,\mu\text{C}$).
     * Menggeser posisi muatan secara *drag-and-drop* di atas kanvas atau mengatur jarak $r$ (cm).
   * **Output Visual Real-Time:**
     * Panah vektor gaya ($\vec{F}_{12}$ dan $\vec{F}_{21}$) yang panjangnya berubah proporsional terhadap besar gaya dan arahnya menyesuaikan tarik-menarik / tolak-menolak.
     * Panel pembacaan nilai numerik gaya $F$ dalam Newton (N) beserta langkah perhitungan singkat.
     * Karakter fisika memberikan komentar dinamis (contoh: *"Lihat! Karena kedua muatan bertanda sama, gaya yang bekerja saling tolak-menolak."*).
2. **Simulasi 2: Visualisasi Garis Medan Listrik**
   * Pengguna dapat menempatkan 1 hingga 4 muatan titik (positif/negatif) pada area kanvas.
   * Kanvas menggambar pola garis medan listrik atau kisi panah arah medan secara *real-time*, serta menampilkan sensor uji medan untuk melihat besar dan arah kuat medan listrik $\vec{E}$ di titik tertentu.
3. **Tombol Reset & Preset Skenario Mengajar:**
   * Tombol cepat untuk mengatur skenario umum di kelas (misal: *Dipol Listrik*, *Dua Muatan Sejenis*, *Muatan Uji Nol*).

### Modul D: Admin Dashboard & CMS Materi (`/admin`)
1. **Halaman Login Admin (`/login`):** Form autentikasi email & password terhubung ke Supabase Auth.
2. **Manajemen Materi (CRUD):**
   * **Daftar Materi:** Tabel berisi judul bab, urutan bab, status publikasi (Draft / Published), tanggal pembaruan, serta tombol Edit dan Hapus.
   * **Editor Materi:**
     * Input Judul, Slug URL otomatis, Nomor Urut Bab, Ringkasan Singkat.
     * Editor teks berbasis **Markdown + LaTeX** dengan panel *Live Preview* berdampingan (sehingga Maya bisa langsung melihat hasil rumus fisika yang diketik sebelum disimpan).
     * Fitur unggah gambar ilustrasi ke Supabase Storage yang otomatis menghasilkan tautan gambar untuk disisipkan ke dalam materi.
     * Kemampuan menambah topik fisika baru di luar Listrik Statis di masa mendatang.

---

## 6. Desain Skema Database (Supabase PostgreSQL)

AI wajib membuat migrasi SQL berikut untuk Supabase:

```sql
-- 1. Tabel Profil (Opsional agar info profil juga mudah diedit dari dashboard)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT 'Maya Olinvia',
  role_title TEXT NOT NULL DEFAULT 'Mahasiswa Pendidikan Fisika',
  department TEXT NOT NULL DEFAULT 'Program Studi Pendidikan Fisika',
  faculty TEXT NOT NULL DEFAULT 'Fakultas Ilmu Pendidikan',
  university TEXT NOT NULL DEFAULT 'Universitas Nurul Huda',
  bio TEXT,
  avatar_url TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabel Kategori / Topik Fisika (Memudahkan ekspansi materi di masa depan)
CREATE TABLE topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL, -- Contoh: 'Listrik Statis'
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  order_index INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabel Materi Pembelajaran
CREATE TABLE materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  summary TEXT,
  content_markdown TEXT NOT NULL, -- Mendukung Markdown & sintaks LaTeX ($...$ dan $$...$$)
  order_index INT NOT NULL DEFAULT 1,
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Row Level Security (RLS) Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;

-- Publik hanya bisa membaca materi yang berstatus published
CREATE POLICY "Public read profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Public read topics" ON topics FOR SELECT USING (true);
CREATE POLICY "Public read published materials" ON materials FOR SELECT USING (is_published = true);

-- Admin yang sudah login memiliki akses penuh (CRUD)
CREATE POLICY "Authenticated full access profiles" ON profiles FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access topics" ON topics FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access materials" ON materials FOR ALL USING (auth.role() = 'authenticated');
```

---

## 7. Panduan Desain UI/UX & Estetika
* **Palet Warna:**
  * *Primary:* Biru Akademik / Elektrik (`#2563EB` / Blue-600) — melambangkan sains, teknologi, dan muatan negatif/listrik.
  * *Accent:* Kuning Energi / Amber (`#F59E0B` / Amber-500) & Merah Muatan Positif (`#EF4444` / Red-500) untuk membedakan kutub muatan secara intuitif di simulasi.
  * *Background:* Putih bersih (`#FFFFFF`) dan Abu-abu lembut (`#F8FAFC` / Slate-50) agar kontras tinggi saat diproyeksikan di ruang kelas.
* **Tipografi:**
  * Heading & UI: `Plus Jakarta Sans` atau `Inter`.
  * Rumus Matematika/Fisika: `KaTeX` default font.
* **Responsivitas:** *Mobile-first* agar siswa bisa membuka simulasi lewat smartphone, sekaligus optimal di layar lebar (laptop & proyektor kelas).

---

## 8. Instruksi Eksekusi untuk AI Developer
Saat membangun aplikasi ini berdasarkan PRD, ikuti urutan pengerjaan berikut:
1. **Inisialisasi Proyek:** Buat struktur proyek Next.js (App Router) dengan TypeScript, Tailwind CSS, Shadcn/UI, Framer Motion, dan `react-katex`.
2. **Setup Klien Supabase:** Buat file utilitas klien Supabase (`lib/supabase/client.ts` dan `server.ts`) menggunakan variabel lingkungan `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Sertakan file `schema.sql` lengkap dengan data awal (*seed data*) profil **Maya Olinvia** dan 5 bab materi **Listrik Statis**.
3. **Bangun Komponen Inti:**
   * `PhysicsMascot.tsx`: Komponen karakter interaktif dengan animasi Framer Motion dan gelembung dialog kontekstual sesuai halaman aktif.
   * `CoulombSimulation.tsx` & `ElectricFieldSimulation.tsx`: Komponen simulasi interaktif menggunakan HTML5 Canvas / Konva dengan kontrol slider, drag-and-drop muatan, serta perhitungan fisika yang akurat.
   * `MarkdownMathRenderer.tsx`: Komponen parser Markdown yang mendukung rendering LaTeX inline (`$...$`) dan blok (`$$...$$`).
4. **Bangun Halaman & Proteksi Rute:**
   * Halaman publik (`/`, `/materi`, `/materi/[slug]`, `/simulasi`).
   * Middleware autentikasi Next.js untuk melindungi rute `/admin` dan mengarahkan ke `/login` jika belum terautentikasi.
   * Halaman `/admin` dengan form tambah/edit materi beserta *live preview* rumus LaTeX.
5. **Validasi Build:** Pastikan tidak ada error TypeScript maupun SSR saat dijalankan dengan `npm run build` agar siap langsung di-deploy ke **Vercel**.