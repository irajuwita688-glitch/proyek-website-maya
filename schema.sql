-- ============================================================================
--  Maya Olinvia · Platform Belajar Listrik Statis
--  Skema database Supabase (PostgreSQL)
--
--  Cara pakai:
--    1. Buka Supabase Dashboard → SQL Editor → New query.
--    2. Tempel seluruh isi berkas ini.
--    3. Tekan Run. Semua tabel, kebijakan RLS, bucket storage, dan data awal
--       Listrik Statis akan dibuat.
--
--  Catatan:
--    * Profil hanya berisi satu baris (Maya Olinvia).
--    * Materi publik dapat dibaca siapa saja; menulis hanya untuk pengguna
--      yang sudah login (admin).
--    * Bucket "materials" dipakai untuk gambar materi dan bersifat publik
--      untuk dibaca.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
--  Tabel
-- ----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  role_title text not null default '',
  department text not null default '',
  faculty text not null default '',
  university text not null default '',
  bio text,
  avatar_url text,
  updated_at timestamptz not null default now()
);

create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  order_index integer not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid references public.topics (id) on delete set null,
  title text not null,
  slug text not null unique,
  summary text,
  content_markdown text not null default '',
  order_index integer not null default 1,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists materials_slug_idx on public.materials (slug);
create index if not exists materials_published_idx
  on public.materials (is_published, order_index);
create index if not exists materials_topic_idx on public.materials (topic_id);
create index if not exists topics_slug_idx on public.topics (slug);

-- ----------------------------------------------------------------------------
--  Trigger updated_at
-- ----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists materials_set_updated_at on public.materials;
create trigger materials_set_updated_at
  before update on public.materials
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
--  Row Level Security
-- ----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.topics enable row level security;
alter table public.materials enable row level security;

drop policy if exists "Profil dapat dibaca publik" on public.profiles;
create policy "Profil dapat dibaca publik"
  on public.profiles for select
  using (true);

drop policy if exists "Admin dapat mengelola profil" on public.profiles;
create policy "Admin dapat mengelola profil"
  on public.profiles for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Topik dapat dibaca publik" on public.topics;
create policy "Topik dapat dibaca publik"
  on public.topics for select
  using (true);

drop policy if exists "Admin dapat mengelola topik" on public.topics;
create policy "Admin dapat mengelola topik"
  on public.topics for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Materi terbit dapat dibaca publik" on public.materials;
create policy "Materi terbit dapat dibaca publik"
  on public.materials for select
  using (is_published = true or auth.role() = 'authenticated');

drop policy if exists "Admin dapat mengelola materi" on public.materials;
create policy "Admin dapat mengelola materi"
  on public.materials for all
  to authenticated
  using (true)
  with check (true);

-- ----------------------------------------------------------------------------
--  Supabase Storage: bucket gambar materi
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('materials', 'materials', true)
on conflict (id) do update set public = true;

drop policy if exists "Gambar materi dapat dibaca publik" on storage.objects;
create policy "Gambar materi dapat dibaca publik"
  on storage.objects for select
  using (bucket_id = 'materials');

drop policy if exists "Admin dapat mengunggah gambar materi" on storage.objects;
create policy "Admin dapat mengunggah gambar materi"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'materials');

drop policy if exists "Admin dapat memperbarui gambar materi" on storage.objects;
create policy "Admin dapat memperbarui gambar materi"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'materials')
  with check (bucket_id = 'materials');

drop policy if exists "Admin dapat menghapus gambar materi" on storage.objects;
create policy "Admin dapat menghapus gambar materi"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'materials');

-- ----------------------------------------------------------------------------
--  Data awal: profil, topik, dan lima bab Listrik Statis
-- ----------------------------------------------------------------------------

insert into public.profiles (
  id, full_name, role_title, department, faculty, university, bio, avatar_url, updated_at
) values (
  '11111111-1111-4111-8111-111111111111',
  'Maya Olinvia',
  'Mahasiswa Pendidikan Fisika',
  'Program Studi Pendidikan Fisika',
  'Fakultas Ilmu Pendidikan',
  'Universitas Nurul Huda',
  'Calon guru fisika yang percaya bahwa konsep sulit jadi mudah ketika bisa dilihat, disentuh, dan dicoba sendiri. Elektra lahir dari kelas-kelas sore: ruang belajar kecil tempat rasa ingin tahu dijaga.',
  '/profil/foto-maya.jpg',
  '2026-11-20T08:00:00.000Z'
)
on conflict (id) do nothing;

insert into public.topics (
  id, name, slug, description, order_index, created_at
) values (
  '4f6a1c1e-9b1a-4d1e-8c3a-1a2b3c4d5e6f',
  'Listrik Statis',
  'listrik-statis',
  'Dari muatan yang saling tarik-menarik sampai kapasitor di dalam perangkat elektronik.',
  1,
  '2026-11-20T08:00:00.000Z'
)
on conflict (id) do nothing;

insert into public.materials (
  id, topic_id, title, slug, summary, content_markdown,
  order_index, is_published, created_at, updated_at
) values (
  'a1000000-0000-4000-8000-000000000001',
  '4f6a1c1e-9b1a-4d1e-8c3a-1a2b3c4d5e6f',
  'Muatan Listrik & Sifatnya',
  'muatan-listrik-dan-sifatnya',
  'Mengenal proton, elektron, dan neutron; memahami mengapa benda bisa bermuatan serta bagaimana muatan saling berinteraksi.',
  $materi_1$
## Mengapa Listrik Statis Penting?

Pernahkah rambutmu berdiri saat menyisir di hari kering? Atau melihat percikan kecil ketika melepas jaket wol? Itulah **listrik statis**: kumpulan muatan listrik yang "tinggal diam" di suatu benda, belum mengalir sebagai arus listrik.

Listrik statis adalah pintu masuk paling ramah untuk memahami listrik. Di baliknya ada tiga pertanyaan besar: apa itu muatan, bagaimana muatan berinteraksi, dan mengapa interaksi itu bisa dihitung.

> **Inti materi:** Listrik statis mempelajari muatan listrik dalam keadaan diam, interaksi antar muatan, serta medan dan energi yang menyertainya.

## Struktur Atom dan Muatan Listrik

Semua benda tersusun dari atom. Atom memiliki inti yang sangat kecil dan padat, dikelilingi elektron.

| Partikel | Lokasi | Muatan | Simbol |
| :--- | :--- | :--- | :--- |
| Proton | dalam inti | positif | $p^{+}$ |
| Neutron | dalam inti | netral | $n^{0}$ |
| Elektron | mengelilingi inti | negatif | $e^{-}$ |

Besar muatan satu elektron (dan satu proton) disebut **muatan elementer**:

$$e = 1{,}602 \times 10^{-19}\ \text{C}$$

Muatan listrik bersifat **kuantum**, artinya setiap muatan benda selalu kelipatan bulat dari $e$:

$$q = n \cdot e$$

dengan $n$ bilangan bulat. Satu coulomb (C) adalah satuan muatan yang sangat besar: dibutuhkan sekitar $6{,}24 \times 10^{18}$ elektron untuk membentuk muatan $-1\ \text{C}$.

## Sifat-Sifat Muatan Listrik

### 1. Muatan sejenis tolak-menolak, muatan berbeda jenis tarik-menarik

- Positif dengan positif: **tolak-menolak**.
- Negatif dengan negatif: **tolak-menolak**.
- Positif dengan negatif: **tarik-menarik**.

### 2. Benda netral memiliki jumlah proton dan elektron sama

Benda disebut **netral** ketika jumlah muatan positif dan negatifnya seimbang. Benda **bermuatan negatif** jika kelebihan elektron, dan **bermuatan positif** jika kekurangan elektron.

### 3. Muatan dapat dipindahkan, tetapi tidak dapat diciptakan atau dimusnahkan

Inilah **hukum kekekalan muatan**. Dalam sistem tertutup, jumlah muatan total sebelum dan sesudah peristiwa selalu sama.

$$q_{\text{awal}} = q_{\text{akhir}}$$

## Tiga Cara Memberi Muatan pada Benda

### Gosokan (elektrifikasi)

Dua benda berbeda digosokkan sehingga elektron berpindah dari satu benda ke benda lain. Contoh: penggaris plastik digosok kain wool menjadi bermuatan negatif karena menerima elektron dari kain.

### Konduksi (sentuhan)

Benda bermuatan menyentuh benda netral, lalu sebagian muatan berpindah. Kedua benda akhirnya memiliki jenis muatan yang sama.

### Induksi (tanpa sentuhan)

Benda bermuatan didekatkan ke benda netral. Muatan dalam benda netral menata ulang: muatan berlawanan jenis tertarik mendekat, muatan sejenis tertolak menjauh. Benda tetap netral secara total, tetapi distribusinya berubah.

> **Catatan penting:** Pada peristiwa induksi, tidak ada muatan yang berpindah dari benda bermuatan ke benda netral. Yang terjadi hanyalah pemisahan muatan di dalam benda netral.

## Contoh Soal: Menghitung Jumlah Elektron

Sebuah benda bermuatan $-3{,}2\ \mu\text{C}$. Berapa banyak elektron berlebih pada benda tersebut?

:::pembahasan Pembahasan langkah demi langkah
Ubah dulu satuan muatan:

$$q = -3{,}2\ \mu\text{C} = -3{,}2 \times 10^{-6}\ \text{C}$$

Karena tiap elektron membawa muatan $e = 1{,}602 \times 10^{-19}\ \text{C}$, jumlah elektron adalah:

$$n = \frac{|q|}{e} = \frac{3{,}2 \times 10^{-6}}{1{,}602 \times 10^{-19}} \approx 2 \times 10^{13}$$

Jadi benda memiliki sekitar **$2 \times 10^{13}$ elektron berlebih** (20 triliun elektron). Angka yang sangat besar, sekaligus menunjukkan bahwa satu coulomb benar-benar muatan yang besar.
:::

## Cek Pemahaman

**1.** Setelah digosok dengan kain, sebuah balon menarik potongan kertas kecil. Apakah balon pasti bermuatan negatif? Jelaskan.

:::pembahasan Jawaban
Belum tentu. Balon hanya dipastikan **bermuatan** (positif atau negatif). Potongan kertas netral tetap dapat tertarik karena mengalami **polarisasi muatan**: sisi kertas yang dekat balon mendapat muatan berlawanan sehingga tertarik. Jadi tarikan tidak membuktikan jenis muatannya.
:::

**2.** Dua benda bermuatan $-4\ \mu\text{C}$ dan $+6\ \mu\text{C}$ disentuhkan lalu dipisahkan. Jika keduanya identik, berapa muatan masing-masing setelah disentuh?

:::pembahasan Jawaban
Jumlah muatan total kekal:

$$q_{\text{total}} = -4 + 6 = +2\ \mu\text{C}$$

Karena kedua benda identik, muatan terbagi rata:

$$q_1 = q_2 = \frac{+2\ \mu\text{C}}{2} = +1\ \mu\text{C}$$

Masing-masing benda bermuatan **$+1\ \mu\text{C}$**.
:::

## Rangkuman

- Atom terdiri atas proton (positif), neutron (netral), dan elektron (negatif).
- Muatan sejenis tolak-menolak; muatan berbeda jenis tarik-menarik.
- Muatan terkuantisasi: $q = n \cdot e$ dengan $e = 1{,}602 \times 10^{-19}\ \text{C}$.
- Muatan tidak dapat diciptakan atau dimusnahkan, hanya dipindahkan.
- Benda dapat dimuati melalui gosokan, konduksi, atau induksi.

Selanjutnya kita akan menghitung **seberapa besar** gaya tarik atau tolak antar muatan pada Bab 2.
$materi_1$,
  1,
  true,
  '2026-11-20T08:00:00.000Z',
  '2026-11-22T09:30:00.000Z'
)
on conflict (id) do nothing;

insert into public.materials (
  id, topic_id, title, slug, summary, content_markdown,
  order_index, is_published, created_at, updated_at
) values (
  'a1000000-0000-4000-8000-000000000002',
  '4f6a1c1e-9b1a-4d1e-8c3a-1a2b3c4d5e6f',
  'Hukum Coulomb',
  'hukum-coulomb',
  'Menghitung besar gaya listrik antara dua muatan dan menyusun resultan gaya dengan prinsip superposisi.',
  $materi_2$
## Dari Interaksi ke Perhitungan

Pada Bab 1 kita tahu bahwa muatan sejenis tolak-menolak dan muatan berbeda jenis tarik-menarik. Pertanyaan berikutnya: **seberapa besar** gaya itu? Apakah jarak memengaruhi? Apakah besar muatan memengaruhi?

Jawabannya dirumuskan oleh Charles-Augustin de Coulomb pada 1785 melalui percobaan neraca puntir.

## Bunyi Hukum Coulomb

> Besar gaya tarik atau tolak antara dua muatan titik berbanding lurus dengan hasil kali besar kedua muatan dan berbanding terbalik dengan kuadrat jarak antara keduanya.

Secara matematis:

$$F = k\,\frac{|q_1 q_2|}{r^2}$$

Keterangan:

| Simbol | Besaran | Satuan |
| :--- | :--- | :--- |
| $F$ | gaya Coulomb | newton (N) |
| $q_1, q_2$ | besar muatan | coulomb (C) |
| $r$ | jarak antar pusat muatan | meter (m) |
| $k$ | konstanta Coulomb | $8{,}99 \times 10^9\ \text{N}\cdot\text{m}^2/\text{C}^2$ |

Konstanta Coulomb juga dapat ditulis:

$$k = \frac{1}{4\pi\varepsilon_0}$$

dengan $\varepsilon_0 = 8{,}854 \times 10^{-12}\ \text{C}^2/(\text{N}\cdot\text{m}^2)$ adalah permitivitas ruang hampa.

## Membaca Rumusnya Secara Fisika

- **Muatan makin besar → gaya makin besar.** Jika salah satu muatan digandakan, gaya menjadi dua kali lipat.
- **Jarak makin jauh → gaya mengecil sangat cepat.** Karena $r^2$, jarak dua kali lebih jauh membuat gaya menjadi seperempat.
- **Arah gaya selalu pada garis hubung kedua muatan.**
- **Gaya pada kedua muatan sama besar, berlawanan arah.** Ini konsekuensi Hukum III Newton (aksi-reaksi).

Perhatikan bahwa rumus memakai **nilai mutlak** muatan. Tanda muatan hanya menentukan arah interaksi, bukan besar gaya.

## Contoh Soal 1: Gaya Dua Muatan

Dua muatan titik $q_1 = +4\ \mu\text{C}$ dan $q_2 = +6\ \mu\text{C}$ terpisah sejauh $30\ \text{cm}$. Tentukan besar gaya Coulomb dan jenis interaksinya.

:::pembahasan Pembahasan
Ubah satuan terlebih dahulu:

$$q_1 = 4 \times 10^{-6}\ \text{C}, \quad q_2 = 6 \times 10^{-6}\ \text{C}, \quad r = 0{,}3\ \text{m}$$

Substitusi ke Hukum Coulomb:

$$F = 8{,}99 \times 10^9 \cdot \frac{(4 \times 10^{-6})(6 \times 10^{-6})}{(0{,}3)^2}$$

$$F = 8{,}99 \times 10^9 \cdot \frac{24 \times 10^{-12}}{0{,}09}$$

$$F \approx 2{,}4\ \text{N}$$

Karena kedua muatan **sejenis (positif)**, gaya yang bekerja **tolak-menolak**. Besar gayanya sekitar **2,4 N**.
:::

## Contoh Soal 2: Resultan Gaya pada Satu Muatan

Tiga muatan terletak segaris:

- $q_1 = +4\ \mu\text{C}$ di $x = 0$
- $q_2 = -3\ \mu\text{C}$ di $x = 6\ \text{cm}$
- $q_3 = +2\ \mu\text{C}$ di $x = 12\ \text{cm}$

Hitung besar dan arah resultan gaya pada $q_2$.

:::pembahasan Pembahasan
**Gaya oleh $q_1$ pada $q_2$.** Jaraknya $6\ \text{cm} = 0{,}06\ \text{m}$:

$$F_{12} = 8{,}99 \times 10^9 \cdot \frac{(4 \times 10^{-6})(3 \times 10^{-6})}{(0{,}06)^2} \approx 30\ \text{N}$$

Muatan berbeda jenis → tarik-menarik → arahnya **ke kiri** (menuju $q_1$).

**Gaya oleh $q_3$ pada $q_2$.** Jaraknya juga $6\ \text{cm}$:

$$F_{32} = 8{,}99 \times 10^9 \cdot \frac{(2 \times 10^{-6})(3 \times 10^{-6})}{(0{,}06)^2} \approx 15\ \text{N}$$

Muatan berbeda jenis → tarik-menarik → arahnya **ke kanan** (menuju $q_3$).

**Resultan.** Kedua gaya berlawanan arah, ambil selisihnya:

$$F_{\text{resultan}} = 30 - 15 = 15\ \text{N}$$

Arahnya mengikuti gaya yang lebih besar, yaitu **ke kiri**. Jadi resultan gaya pada $q_2$ adalah **15 N ke arah $q_1$**.
:::

## Gaya pada Lebih dari Dua Muatan: Superposisi

Jika ada banyak muatan, gaya total pada satu muatan adalah **jumlah vektor** seluruh gaya dari muatan lain:

$$\vec{F}_{\text{total}} = \vec{F}_1 + \vec{F}_2 + \cdots + \vec{F}_n$$

Langkah praktisnya:

1. Hitung besar tiap gaya dengan Hukum Coulomb.
2. Tentukan arah tiap gaya berdasarkan jenis muatan.
3. Uraikan ke komponen $x$ dan $y$ bila arahnya tidak segaris.
4. Jumlahkan komponen, lalu cari resultannya.

$$F_{\text{total}} = \sqrt{F_x^2 + F_y^2}, \qquad \tan\theta = \frac{F_y}{F_x}$$

## Cek Pemahaman

**1.** Jika jarak dua muatan dijadikan tiga kali semula, bagaimana perubahan gaya Coulomb-nya?

:::pembahasan Jawaban
Karena $F \propto 1/r^2$:

$$\frac{F_2}{F_1} = \left(\frac{r_1}{r_2}\right)^2 = \left(\frac{1}{3}\right)^2 = \frac{1}{9}$$

Gaya menjadi **seperSembilan** kali semula.
:::

**2.** Dua muatan $+2\ \mu\text{C}$ dan $-8\ \mu\text{C}$ berjarak $4\ \text{cm}$. Berapa besar gaya tariknya?

:::pembahasan Jawaban
$$F = 8{,}99 \times 10^9 \cdot \frac{(2 \times 10^{-6})(8 \times 10^{-6})}{(0{,}04)^2}$$

$$F \approx 8{,}99 \times 10^9 \cdot \frac{16 \times 10^{-12}}{1{,}6 \times 10^{-3}} \approx 90\ \text{N}$$

Gaya tarik-menarik sebesar sekitar **90 N**.
:::

## Rangkuman

- Hukum Coulomb: $F = k\,|q_1 q_2|/r^2$ dengan $k \approx 8{,}99 \times 10^9\ \text{N}\cdot\text{m}^2/\text{C}^2$.
- Gaya berbanding lurus dengan hasil kali muatan dan berbanding terbalik dengan kuadrat jarak.
- Gaya pada dua muatan sama besar dan berlawanan arah.
- Untuk banyak muatan, gunakan prinsip superposisi (penjumlahan vektor).

Di Bab 3 kita akan memindahkan fokus dari **gaya** ke **medan** yang mengelilingi muatan.
$materi_2$,
  2,
  true,
  '2026-11-20T08:00:00.000Z',
  '2026-11-22T10:10:00.000Z'
)
on conflict (id) do nothing;

insert into public.materials (
  id, topic_id, title, slug, summary, content_markdown,
  order_index, is_published, created_at, updated_at
) values (
  'a1000000-0000-4000-8000-000000000003',
  '4f6a1c1e-9b1a-4d1e-8c3a-1a2b3c4d5e6f',
  'Medan Listrik',
  'medan-listrik',
  'Memetakan medan listrik di sekitar muatan, arah garis gaya, dan cara menghitung kuat medan secara vektor.',
  $materi_3$
## Gaya Bisa Bekerja Tanpa Bersentuhan

Dua muatan yang tidak bersentuhan tetap saling tarik atau tolak. Bagaimana mungkin? Jawabannya: muatan menciptakan **medan listrik** di ruang sekitarnya. Medan inilah yang "menyampaikan" gaya kepada muatan lain.

Medan listrik adalah besaran **vektor**: punya besar dan arah di setiap titik.

## Kuat Medan Listrik

Kuat medan listrik didefinisikan sebagai gaya listrik per satuan muatan uji positif yang diletakkan di titik tersebut:

$$\vec{E} = \frac{\vec{F}}{q_0}$$

dengan $q_0$ muatan uji yang sangat kecil (agar tidak mengubah medan). Satuannya **newton per coulomb (N/C)** atau volt per meter (V/m).

Untuk muatan titik $q$ pada jarak $r$:

$$E = k\,\frac{|q|}{r^2}$$

Arah medan listrik:

- **Menjauhi muatan positif** (keluar).
- **Menuju muatan negatif** (masuk).

> **Ingat:** arah medan listrik adalah arah gaya yang akan dialami oleh muatan uji **positif**.

## Contoh Soal 1: Kuat Medan Satu Muatan

Hitung kuat medan listrik pada titik yang berjarak $30\ \text{cm}$ dari muatan $+6\ \mu\text{C}$.

:::pembahasan Pembahasan
$$E = 8{,}99 \times 10^9 \cdot \frac{6 \times 10^{-6}}{(0{,}3)^2}$$

$$E = 8{,}99 \times 10^9 \cdot \frac{6 \times 10^{-6}}{0{,}09}$$

$$E \approx 6 \times 10^5\ \text{N/C}$$

Arah medan **menjauhi muatan** karena muatannya positif.
:::

## Contoh Soal 2: Medan di Titik Tengah Dipol

Dua muatan $+4\ \mu\text{C}$ dan $-4\ \mu\text{C}$ terpisah $20\ \text{cm}$. Tentukan besar dan arah kuat medan listrik di titik tengah keduanya.

:::pembahasan Pembahasan
Titik tengah berjarak $10\ \text{cm} = 0{,}1\ \text{m}$ dari masing-masing muatan.

Medan oleh muatan $+4\ \mu\text{C}$ mengarah **menjauhi** muatan positif, yaitu menuju muatan negatif. Medan oleh muatan $-4\ \mu\text{C}$ mengarah **menuju** muatan negatif. Keduanya searah.

Besar masing-masing medan:

$$E_1 = E_2 = 8{,}99 \times 10^9 \cdot \frac{4 \times 10^{-6}}{(0{,}1)^2} = 3{,}596 \times 10^6\ \text{N/C}$$

Resultan karena searah:

$$E = E_1 + E_2 \approx 7{,}19 \times 10^6\ \text{N/C}$$

Arahnya **dari muatan positif menuju muatan negatif**.
:::

## Garis-Garis Medan Listrik

Pola medan listrik dapat digambarkan sebagai **garis gaya**. Sifat-sifatnya:

1. Garis gaya selalu keluar dari muatan positif dan masuk ke muatan negatif.
2. Arah garis gaya di setiap titik sama dengan arah medan listrik di titik itu.
3. Garis gaya tidak pernah berpotongan (medan hanya punya satu arah di satu titik).
4. Makin rapat garis gaya, makin kuat medan listriknya.
5. Garis gaya tidak membentuk lintasan tertutup untuk muatan statis.

Beberapa pola penting:

- **Dipol (positif–negatif):** garis melengkung dari positif ke negatif.
- **Dua muatan sejenis:** garis saling menjauh dan ada daerah di tengah dengan medan yang saling melemahkan.
- **Muatan tunggal:** garis radial keluar (positif) atau masuk (negatif).

## Superposisi Medan Listrik

Seperti gaya, medan listrik juga memenuhi prinsip superposisi:

$$\vec{E}_{\text{total}} = \vec{E}_1 + \vec{E}_2 + \cdots$$

Hitung medan tiap muatan di titik yang ditinjau, lalu jumlahkan sebagai vektor. Arah tiap medan ditentukan oleh tanda muatan sumber.

## Medan Listrik di Dalam Konduktor

Pada konduktor dalam keadaan setimbang, **medan listrik di dalam konduktor bernilai nol**. Muatan bebas akan menata ulang sampai tidak ada gaya yang tersisa. Akibatnya seluruh muatan berlebih berkumpul di **permukaan** konduktor.

Prinsip ini menjelaskan mengapa mobil aman saat tersambar petir (rangka logam menjadi Sangkar Faraday) dan mengapa ujung penangkal petir dibuat runcing.

## Cek Pemahaman

**1.** Sebuah titik berada dua kali lebih jauh dari muatan. Bagaimana kuat medannya dibandingkan titik semula?

:::pembahasan Jawaban
$$E \propto \frac{1}{r^2} \Rightarrow E_2 = \frac{E_1}{2^2} = \frac{E_1}{4}$$

Kuat medan menjadi **seperempat** semula.
:::

**2.** Di sebuah titik, medan listrik mengarah ke barat. Jika diletakkan elektron di titik itu, ke arah mana gaya listrik pada elektron?

:::pembahasan Jawaban
Elektron bermuatan negatif, sehingga gaya listrik berlawanan arah dengan medan listrik. Jika medan ke barat, gaya pada elektron mengarah **ke timur**.
:::

## Rangkuman

- Medan listrik $\vec{E} = \vec{F}/q_0$, satuannya N/C.
- Muatan titik: $E = k|q|/r^2$; arah keluar dari muatan positif, masuk ke muatan negatif.
- Garis medan tidak pernah berpotongan dan makin rapat berarti medan makin kuat.
- Medan total dihitung dengan superposisi vektor.
- Medan di dalam konduktor setimbang adalah nol.

Bab berikutnya membahas besaran **skalar** yang menyertai medan listrik: potensial listrik.
$materi_3$,
  3,
  true,
  '2026-11-20T08:00:00.000Z',
  '2026-11-23T08:45:00.000Z'
)
on conflict (id) do nothing;

insert into public.materials (
  id, topic_id, title, slug, summary, content_markdown,
  order_index, is_published, created_at, updated_at
) values (
  'a1000000-0000-4000-8000-000000000004',
  '4f6a1c1e-9b1a-4d1e-8c3a-1a2b3c4d5e6f',
  'Potensial & Energi Potensial Listrik',
  'potensial-dan-energi-potensial-listrik',
  'Menghubungkan usaha, beda potensial, dan energi potensial listrik dalam konteks nyata.',
  $materi_4$
## Bekerja Melawan Gaya Listrik

Saat mengangkat buku, kita melakukan usaha melawan gravitasi. Hal serupa terjadi ketika memindahkan muatan di dalam medan listrik: dibutuhkan usaha. Usaha dan energi ini dijelaskan oleh **potensial listrik** dan **energi potensial listrik**.

## Usaha dan Beda Potensial

Usaha untuk memindahkan muatan $q$ dari titik A ke titik B dalam medan listrik:

$$W = q\,\Delta V = q\,(V_B - V_A)$$

dengan $W$ usaha (joule), $q$ muatan (coulomb), dan $\Delta V$ **beda potensial** antara B dan A (volt).

Beda potensial didefinisikan sebagai usaha per satuan muatan:

$$\Delta V = \frac{W}{q}$$

Satu volt berarti dibutuhkan usaha 1 joule untuk memindahkan 1 coulomb muatan antara dua titik.

## Potensial Listrik oleh Muatan Titik

Potensial listrik adalah besaran **skalar** (tidak punya arah), sehingga penjumlahannya jauh lebih mudah daripada medan listrik:

$$V = k\,\frac{q}{r}$$

Perhatikan bahwa tanda muatan **ikut diperhitungkan**:

- Muatan positif menghasilkan potensial positif.
- Muatan negatif menghasilkan potensial negatif.

Untuk banyak muatan, jumlahkan secara aljabar:

$$V_{\text{total}} = k\left(\frac{q_1}{r_1} + \frac{q_2}{r_2} + \cdots\right)$$

## Energi Potensial Listrik

Energi potensial muatan $q$ di titik berpotensial $V$:

$$E_p = qV$$

Energi potensial sistem dua muatan:

$$E_p = k\,\frac{q_1 q_2}{r}$$

Jika $E_p$ negatif, sistem terikat (muatan berbeda jenis). Jika $E_p$ positif, sistem cenderung terpisah (muatan sejenis).

## Contoh Soal 1: Potensial oleh Satu Muatan

Tentukan potensial listrik di titik berjarak $20\ \text{cm}$ dari muatan $+5\ \mu\text{C}$.

:::pembahasan Pembahasan
$$V = 8{,}99 \times 10^9 \cdot \frac{5 \times 10^{-6}}{0{,}2}$$

$$V = 8{,}99 \times 10^9 \cdot 2{,}5 \times 10^{-5} \approx 2{,}25 \times 10^5\ \text{V}$$

Potensial di titik tersebut sekitar **$2{,}25 \times 10^5\ \text{V}$** (225 kV).
:::

## Contoh Soal 2: Usaha Memindahkan Muatan

Beda potensial antara dua titik $300\ \text{V}$. Berapa usaha untuk memindahkan muatan $+2\ \mu\text{C}$ dari titik berpotensial lebih rendah ke titik berpotensial lebih tinggi?

:::pembahasan Pembahasan
$$W = q\,\Delta V = (2 \times 10^{-6})(300) = 6 \times 10^{-4}\ \text{J}$$

Jadi dibutuhkan usaha sekitar **$6 \times 10^{-4}\ \text{J}$** atau 0,6 mJ. Usaha bernilai positif karena muatan positif dipindahkan ke potensial yang lebih tinggi.
:::

## Permukaan Ekipotensial

**Permukaan ekipotensial** adalah kumpulan titik yang memiliki potensial listrik sama. Sifatnya:

- Usaha untuk memindahkan muatan **di sepanjang** permukaan ekipotensial = nol karena $\Delta V = 0$.
- Garis medan listrik selalu **tegak lurus** terhadap permukaan ekipotensial.
- Untuk muatan titik, permukaan ekipotensial berbentuk **bola** yang berpusat di muatan.

## Hubungan Medan dan Potensial

Untuk medan listrik yang seragam (misalnya antara dua keping sejajar):

$$E = \frac{\Delta V}{d}$$

dengan $d$ jarak antara dua titik sepanjang arah medan. Dari sini, satuan medan listrik juga dapat ditulis **V/m**, yang setara dengan N/C.

## Satuan Energi Elektron-Volt

Dalam fisika atom, energi sering dinyatakan dalam **elektron-volt (eV)**, yaitu energi yang diperoleh satu elektron ketika melewati beda potensial 1 volt:

$$1\ \text{eV} = 1{,}602 \times 10^{-19}\ \text{J}$$

## Cek Pemahaman

**1.** Dua titik berada pada permukaan ekipotensial yang sama. Berapa usaha untuk memindahkan muatan di antara keduanya?

:::pembahasan Jawaban
Karena potensialnya sama, $\Delta V = 0$, sehingga:

$$W = q\,\Delta V = q \cdot 0 = 0$$

Usahanya **nol**. Gaya listrik tidak melakukan kerja bersih pada perpindahan sepanjang permukaan ekipotensial.
:::

**2.** Sebuah muatan $+4\ \mu\text{C}$ berada $10\ \text{cm}$ dari muatan $-2\ \mu\text{C}$. Hitung energi potensial sistemnya.

:::pembahasan Jawaban
$$E_p = 8{,}99 \times 10^9 \cdot \frac{(4 \times 10^{-6})(-2 \times 10^{-6})}{0{,}1}$$

$$E_p \approx -0{,}72\ \text{J}$$

Energi potensial bernilai **negatif**, menandakan kedua muatan saling terikat (tarik-menarik).
:::

## Rangkuman

- Usaha memindahkan muatan: $W = q\Delta V$.
- Potensial oleh muatan titik: $V = kq/r$ (skalar, bertanda).
- Energi potensial: $E_p = qV$ dan $E_p = kq_1q_2/r$.
- Permukaan ekipotensial tegak lurus garis medan; usaha sepanjang permukaan = 0.
- Medan seragam: $E = \Delta V/d$; satuan V/m setara N/C.
- $1\ \text{eV} = 1{,}602 \times 10^{-19}\ \text{J}$.

Bab terakhir menghubungkan semua konsep ini ke komponen nyata: **kapasitor**.
$materi_4$,
  4,
  true,
  '2026-11-20T08:00:00.000Z',
  '2026-11-23T13:20:00.000Z'
)
on conflict (id) do nothing;

insert into public.materials (
  id, topic_id, title, slug, summary, content_markdown,
  order_index, is_published, created_at, updated_at
) values (
  'a1000000-0000-4000-8000-000000000005',
  '4f6a1c1e-9b1a-4d1e-8c3a-1a2b3c4d5e6f',
  'Kapasitor & Penerapan Listrik Statis',
  'kapasitor-dan-penerapan-listrik-statis',
  'Memahami kapasitor keping sejajar, rangkaian seri-paralel, dan penerapan listrik statis di kehidupan sehari-hari.',
  $materi_5$
## Menyimpan Muatan Listrik

Kapasitor adalah komponen yang mampu **menyimpan muatan listrik** dan energi dalam medan listriknya. Bentuk paling sederhana: dua keping konduktor sejajar yang dipisahkan bahan isolator (dielektrik).

Kapasitor ada di sekitar kita: flash kamera, defibrilator, layar sentuh, sampai rangkaian penala radio.

## Kapasitansi

Kapasitansi menyatakan kemampuan kapasitor menyimpan muatan per satuan beda potensial:

$$C = \frac{Q}{V}$$

Keterangan:

| Simbol | Besaran | Satuan |
| :--- | :--- | :--- |
| $C$ | kapasitansi | farad (F) |
| $Q$ | muatan yang tersimpan | coulomb (C) |
| $V$ | beda potensial antar keping | volt (V) |

Satu farad sangat besar dalam praktik, sehingga sering digunakan satuan mikrofarad ($1\ \mu\text{F} = 10^{-6}\ \text{F}$), nanofarad ($10^{-9}\ \text{F}$), dan pikofarad ($10^{-12}\ \text{F}$).

## Kapasitor Keping Sejajar

Untuk kapasitor keping sejajar dengan luas keping $A$ dan jarak antar keping $d$:

$$C = \varepsilon_0\,\frac{A}{d}$$

Jika di antara keping disisipi bahan dielektrik dengan permitivitas relatif $\kappa$ (kappa):

$$C = \kappa\,\varepsilon_0\,\frac{A}{d}$$

Dielektrik memperbesar kapasitansi karena medan listrik di dalam bahan diperlemah. Inilah sebabnya kapasitor komersial dapat berukuran kecil tetapi berkapasitansi besar.

## Rangkaian Kapasitor

### Rangkaian Seri

Kapasitor disusun berurutan, sehingga **muatan tiap kapasitor sama** dan beda potensial terbagi.

$$\frac{1}{C_s} = \frac{1}{C_1} + \frac{1}{C_2} + \cdots$$

Untuk dua kapasitor:

$$C_s = \frac{C_1 C_2}{C_1 + C_2}$$

### Rangkaian Paralel

Kapasitor disusun sejajar, sehingga **beda potensial tiap kapasitor sama** dan muatan terbagi.

$$C_p = C_1 + C_2 + \cdots$$

> **Cara mengingat:** rumus seri kapasitor sama bentuknya dengan rumus paralel resistor, dan sebaliknya.

## Energi dalam Kapasitor

Energi yang tersimpan dalam kapasitor:

$$W = \frac{1}{2}CV^2 = \frac{1}{2}QV = \frac{Q^2}{2C}$$

Energi ini tersimpan dalam medan listrik di antara keping.

## Contoh Soal: Rangkaian Seri

Dua kapasitor $C_1 = 6\ \mu\text{F}$ dan $C_2 = 3\ \mu\text{F}$ disusun seri, lalu dihubungkan ke sumber $12\ \text{V}$. Tentukan kapasitansi pengganti, muatan tiap kapasitor, dan beda potensial masing-masing.

:::pembahasan Pembahasan
**Kapasitansi pengganti:**

$$\frac{1}{C_s} = \frac{1}{6} + \frac{1}{3} = \frac{1}{6} + \frac{2}{6} = \frac{3}{6}$$

$$C_s = 2\ \mu\text{F}$$

**Muatan total (sama pada tiap kapasitor):**

$$Q = C_s V = (2 \times 10^{-6})(12) = 24\ \mu\text{C}$$

**Beda potensial masing-masing:**

$$V_1 = \frac{Q}{C_1} = \frac{24\ \mu\text{C}}{6\ \mu\text{F}} = 4\ \text{V}$$

$$V_2 = \frac{Q}{C_2} = \frac{24\ \mu\text{C}}{3\ \mu\text{F}} = 8\ \text{V}$$

Periksa: $V_1 + V_2 = 4 + 8 = 12\ \text{V}$ ✓. Kapasitor dengan kapasitansi lebih kecil mendapat beda potensial lebih besar.
:::

## Penerapan Listrik Statis dalam Kehidupan

### Penangkal Petir

Ujung runcing penangkal petir memusatkan medan listrik. Muatan dari awan "bocor" secara bertahap melalui ujung tersebut, sehingga beda potensial berkurang sebelum sambaran besar terjadi.

### Mesin Fotokopi

Drum fotokonduktif diberi muatan statis. Cahaya dari dokumen menghapus muatan pada area terang, lalu partikel toner menempel hanya pada area bermuatan yang tersisa. Pola itulah yang dipindahkan ke kertas.

### Generator Van de Graaff

Sabuk bergerak membawa muatan ke bola logam berongga. Muatan berpindah ke permukaan luar bola dan terus menumpuk, menghasilkan beda potensial sangat tinggi. Alat ini sering dipakai untuk demonstrasi listrik statis.

### Defibrilator

Kapasitor menyimpan energi dalam jumlah besar lalu melepaskannya dalam waktu sangat singkat untuk memberi kejutan listrik terukur pada jantung.

### Flash Kamera

Kapasitor diisi daya secara perlahan dari baterai, lalu dilepaskan seketika untuk menghasilkan kilatan cahaya terang.

## Cek Pemahaman

**1.** Tiga kapasitor masing-masing $3\ \mu\text{F}$ disusun paralel. Berapa kapasitansi totalnya?

:::pembahasan Jawaban
Karena paralel, kapasitansi dijumlahkan langsung:

$$C_p = 3 + 3 + 3 = 9\ \mu\text{F}$$

Kapasitansi total **$9\ \mu\text{F}$**.
:::

**2.** Sebuah kapasitor $10\ \mu\text{F}$ dihubungkan ke sumber $20\ \text{V}$. Hitung muatan dan energi yang tersimpan.

:::pembahasan Jawaban
**Muatan:**

$$Q = CV = (10 \times 10^{-6})(20) = 2 \times 10^{-4}\ \text{C} = 200\ \mu\text{C}$$

**Energi:**

$$W = \frac{1}{2}CV^2 = \frac{1}{2}(10 \times 10^{-6})(20)^2 = 2 \times 10^{-3}\ \text{J}$$

Jadi muatannya **$200\ \mu\text{C}$** dan energinya **$2 \times 10^{-3}\ \text{J}$** (2 mJ).
:::

## Rangkuman

- Kapasitansi: $C = Q/V$, satuan farad (F).
- Keping sejajar: $C = \varepsilon_0 A/d$, bertambah besar dengan dielektrik: $C = \kappa\varepsilon_0 A/d$.
- Seri: $1/C_s = \sum 1/C_i$ (muatan sama). Paralel: $C_p = \sum C_i$ (tegangan sama).
- Energi: $W = \tfrac{1}{2}CV^2$.
- Listrik statis diterapkan pada penangkal petir, mesin fotokopi, Van de Graaff, defibrilator, dan flash kamera.

Selesai! Sekarang coba eksplorasi konsep-konsep ini di halaman **Simulasi Virtual** untuk melihatnya bergerak secara langsung.
$materi_5$,
  5,
  true,
  '2026-11-20T08:00:00.000Z',
  '2026-11-24T09:00:00.000Z'
)
on conflict (id) do nothing;
