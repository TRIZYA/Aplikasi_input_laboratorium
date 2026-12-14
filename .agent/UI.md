# Panduan UI & Design System Aplikasi Lab Puskesmas

Dokumen ini adalah sumber kebenaran untuk tampilan dan alur pengguna aplikasi laboratorium puskesmas. Gayanya **minimalis monokrom**: hitam, putih, dan abu, dengan **satu warna fungsional (merah) khusus untuk nilai abnormal, error, dan aksi destruktif**. Alur klinis tetap menjadi tulang punggung: **pasien → order → hasil → validasi → laporan**.

> Tagline desain: **Fokus pada esensi. Tanpa gangguan.**

## Daftar isi

1. Prinsip desain
2. Brand dan logo
3. Warna
4. Tipografi
5. Jarak, grid, bentuk, dan motion
6. Ikon
7. Komponen dasar (tombol, form, kartu, badge, tabel, dll.)
8. Komponen khas laboratorium
9. Shell dan navigasi
10. Halaman per role
11. Alur pengguna
12. State: loading, empty, error
13. Bahasa dan format data
14. Aksesibilitas
15. Responsif
16. Cetak / PDF hasil lab
17. Struktur proyek dan tokens
18. Checklist kualitas
19. Backlog
20. Riwayat pembaruan

---

## 1. Prinsip desain

1. **Ruang kosong dulu.** Beri jarak lega antar blok; jangan memadatkan layar demi "memanfaatkan ruang".
2. **Hierarki kuat.** Satu angka atau judul dominan per kartu; label pendukung kecil dan abu-abu.
3. **Monokrom dengan satu pengecualian.** Hitam, putih, abu. Merah hanya untuk abnormal, error, dan hapus, sehingga ketika merah muncul, pengguna otomatis waspada.
4. **Tanpa dekorasi.** Tidak ada gradien, shadow tebal, ilustrasi dekoratif, atau ikon tanpa fungsi.
5. **Konteks klinis selalu terlihat:** pasien siapa, pemeriksaan apa, status apa, aksi berikutnya apa.
6. **Status tidak hanya bergantung pada warna.** Selalu pasangkan dengan ikon dan teks.
7. **Data jujur.** Jangan isi chart dengan data dummy permanen; loading, empty, dan error state harus tampil.
8. **Keamanan input di atas kecepatan.** Form lab dirancang agar mudah diperiksa ulang, bukan sekadar cepat diisi.

---

## 2. Brand dan logo

> Nama aplikasi di dokumen ini memakai placeholder **"Lab Puskesmas"**. Ganti dengan nama final; spesifikasi logo tetap berlaku.

### 2.1 Komponen logo

Logo terdiri dari dua bagian:

- **Logomark:** kotak rounded hitam dengan simbol tetesan (sampel) dan garis level di tengahnya, melambangkan sampel laboratorium.
- **Wordmark:** nama aplikasi dengan subjudul kecil di bawahnya (pola yang sama dengan "Financio / Aplikasi Keuangan" pada referensi).

```text
[■ logomark]  Lab Puskesmas
              Sistem Laboratorium
```

### 2.2 SVG logomark (siap pakai)

Simpan sebagai `src/assets/logo-mark.svg`:

```svg
<svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Lab Puskesmas">
  <rect width="32" height="32" rx="8" fill="#111111"/>
  <path d="M16 7c3.2 4 6 7 6 10.5a6 6 0 0 1-12 0C10 14 12.8 11 16 7Z" stroke="#FFFFFF" stroke-width="1.75" stroke-linejoin="round"/>
  <path d="M12.5 18h7" stroke="#FFFFFF" stroke-width="1.75" stroke-linecap="round"/>
</svg>
```

### 2.3 Wordmark

- Font: Inter, weight 600, ukuran 18px, letter-spacing -0.01em, warna `--text`.
- Subjudul: Inter 400, 12px, warna `--text-muted`.
- Jarak logomark ke wordmark: 10px.

### 2.4 Varian dan ukuran

| Varian | Pemakaian | Ukuran |
|---|---|---|
| Logomark + wordmark horizontal | Topbar desktop, halaman login, cetak | Mark 32px |
| Logomark saja | Header mobile, favicon, avatar sistem | 28px (mobile), 16/32/180px (favicon/ikon) |
| Terbalik (mark putih di kotak putih, simbol hitam) | Di atas latar hitam | Sama |
| Satu warna hitam / putih | Cetak hitam putih, watermark | Sama |

- **Clear space:** sama dengan tinggi huruf "L" pada wordmark di semua sisi.
- **Ukuran minimum:** mark 20px; wordmark lengkap 120px lebar.
- **Jangan:** memberi warna selain hitam/putih, menambah shadow atau gradien, mengubah proporsi, memutar, atau menaruh di atas latar ramai.

### 2.5 Favicon dan metadata

- Favicon dari logomark (SVG + PNG 32px, apple-touch-icon 180px).
- `<title>` format: `Nama Halaman · Lab Puskesmas`.
- `theme-color`: `#FAFAFA`.

---

## 3. Warna

### 3.1 Palet

| Token | Nilai | Pemakaian |
|---|---|---|
| `--bg` | `#FAFAFA` | Latar halaman |
| `--surface` | `#FFFFFF` | Kartu, tabel, modal, input |
| `--surface-muted` | `#F4F4F5` | Latar hover, header blok, badge netral |
| `--border` | `#E4E4E7` | Border 1px kartu, tombol, input, pemisah baris |
| `--border-strong` | `#A1A1AA` | Border input saat hover, tombol sekunder aktif |
| `--text` | `#111111` | Teks utama, angka besar, tab aktif |
| `--text-muted` | `#6B6B73` | Label, keterangan, header tabel |
| `--text-subtle` | `#A1A1AA` | Placeholder, teks nonaktif |
| `--primary` | `#111111` | Tombol utama, item navigasi aktif |
| `--on-primary` | `#FFFFFF` | Teks di atas primary |
| `--danger` | `#DC2626` | **Abnormal**, error, hapus |
| `--danger-soft` | `#FEF2F2` | Latar baris abnormal, alert error |
| `--focus` | `#111111` | Ring fokus 2px dengan offset 2px |

### 3.2 Aturan pemakaian warna

- Seluruh UI monokrom. **Merah adalah satu-satunya warna.**
- Merah dipakai untuk: nilai hasil abnormal, pesan validasi error, tombol/aksi hapus, notifikasi gagal.
- Merah **tidak** dipakai untuk dekorasi, penekanan biasa, atau status selain abnormal/error.
- Status lain dibedakan lewat **bentuk badge + ikon + teks** (lihat 7.5), bukan warna.
- Kontras teks terhadap latar minimal 4.5:1 (teks utama) dan 3:1 (teks besar/ikon).
- Mode gelap di luar cakupan saat ini; token disiapkan di `tokens.css` sehingga mudah ditambah kelak.

---

## 4. Tipografi

### 4.1 Font

- **Keluarga utama: Inter** (semua UI). Alternatif yang diterima: Plus Jakarta Sans.
- Instal lokal: `@fontsource-variable/inter` (hindari ketergantungan CDN di jaringan puskesmas).
- Fallback: `Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.
- **Angka tabular wajib** untuk nilai hasil, kolom rujukan, dan jumlah: `font-variant-numeric: tabular-nums`.
- Font mono (`ui-monospace`) hanya untuk ID teknis seperti nomor order/NIK bila perlu rata kolom.

### 4.2 Skala

| Peran | Ukuran / line-height | Weight | Contoh |
|---|---|---|---|
| Display (angka metric) | 36 / 40 | 700 | Total pemeriksaan hari ini |
| Judul halaman (H1) | 24 / 32 | 600 | Daftar Pasien |
| Judul kartu/seksi (H2) | 16 / 24 | 600 | Antrean Validasi |
| Sub-judul (H3) | 14 / 20 | 600 | Informasi Pasien |
| Isi | 14 / 20 | 400 | Teks umum, sel tabel |
| Label form | 13 / 18 | 500 | Nama Lengkap |
| Keterangan / helper | 12 / 16 | 400 | Format: 16 digit |
| Overline / header tabel | 12 / 16 | 500, uppercase tidak wajib | NILAI RUJUKAN |

### 4.3 Aturan

- Maksimal dua weight per layar selain angka display (400 dan 600).
- Judul dan angka utama memakai letter-spacing -0.01em; teks kecil tidak.
- Panjang baris teks bacaan maksimal 70 karakter.
- Rata kiri untuk teks; **rata kanan untuk angka** di kolom tabel numerik.

---

## 5. Jarak, grid, bentuk, dan motion

### 5.1 Skala jarak (basis 4px)

`4 · 8 · 12 · 16 · 20 · 24 · 32 · 48 · 64`

- Padding kartu: 20px (mobile), 24px (desktop).
- Jarak antar kartu: 16px (mobile), 24px (desktop).
- Jarak antar field form: 16px; antar blok form: 32px.

### 5.2 Grid dan lebar konten

- Container konten maksimal **1200px**, rata tengah, padding samping 16px (mobile) / 24px (desktop) / 32px (≥1280px).
- Grid 12 kolom di desktop, 8 di tablet, 4 di mobile. Gap 24px.
- Dashboard: metric card 4 kolom (desktop), 2 kolom (tablet), 1–2 kolom (mobile).

### 5.3 Breakpoint

| Nama | Lebar |
|---|---|
| Mobile | < 640px |
| Tablet | 640–1023px |
| Desktop | ≥ 1024px |
| Wide | ≥ 1280px |

### 5.4 Radius, border, elevasi

| Elemen | Radius |
|---|---|
| Kartu | 16px |
| Modal | 16px |
| Tombol, input | 10px |
| Badge, CTA pill, chip | 999px |
| Avatar | 50% |

- Border selalu 1px `--border`. Kartu **tanpa shadow**.
- Satu-satunya shadow: modal/dropdown/toast `0 8px 24px rgba(0,0,0,0.08)`.

### 5.5 Motion

- Durasi 120–200ms, easing `ease-out`. Hanya untuk transisi hover, fokus, buka modal, dan toast.
- Tidak ada animasi dekoratif atau looping selain spinner/skeleton.
- Hormati `prefers-reduced-motion`: matikan transisi non-esensial.

---

## 6. Ikon

- Library: **lucide-react**. Gaya outline, stroke 1.75px, warna mengikuti teks (`currentColor`).
- Ukuran: 16px (dalam tombol kecil/badge), 18px (tombol/baris), 20px (navigasi), 24px (empty state).
- Tombol konten selalu **ikon + teks**. Tombol ikon saja (navbar mobile, tombol tutup, aksi baris) wajib punya `aria-label` dan tooltip.

| Makna | Ikon Lucide |
|---|---|
| Beranda / Dashboard | `LayoutDashboard` |
| Pasien | `Users` / `User` |
| Order pemeriksaan | `ClipboardList` |
| Input hasil | `FlaskConical` |
| Antrean validasi / Review | `ClipboardCheck` / `Eye` |
| Riwayat | `History` |
| Kategori tes | `Tags` |
| Parameter | `SlidersHorizontal` |
| Pengguna (admin) | `UserCog` |
| Tambah | `Plus` |
| Edit | `Pencil` |
| Hapus | `Trash2` |
| Reset password | `KeyRound` |
| Simpan | `Save` |
| Kirim ke validasi | `Send` |
| Validasi | `BadgeCheck` |
| Revisi | `Undo2` |
| Cari | `Search` |
| Notifikasi | `Bell` |
| Cetak / PDF | `Printer` / `FileDown` |
| Abnormal naik / turun | `ArrowUp` / `ArrowDown` |
| Logout | `LogOut` |

---

## 7. Komponen dasar

### 7.1 Tombol

| Varian | Tampilan | Pemakaian |
|---|---|---|
| **Primary** | Latar hitam, teks putih, pill atau radius 10px | **Satu per layar**: Buat Order, Kirim ke Validasi, Validasi |
| **Secondary** | Latar putih, border 1px `--border`, teks hitam | Tambah Pasien, Review, Simpan |
| **Ghost** | Tanpa border, hover abu muda | Aksi tersier, Batal |
| **Destructive** | Outline merah, teks merah; konfirmasi hapus = solid merah | Hapus |
| **Icon-only** | 40x40, radius 10px, border `--border` | Aksi baris, tutup |

- Tinggi: 40px (default), 32px (kecil/dalam tabel), 48px (halaman login, mobile CTA).
- Padding horizontal 16px; ikon 18px dengan jarak 8px ke teks.
- State: hover (latar abu muda / hitam sedikit terang), active (turun 1px tidak perlu), **focus (ring 2px hitam offset 2px)**, disabled (opacity 40%, kursor not-allowed), loading (spinner kecil menggantikan ikon, teks tetap, tombol nonaktif).
- Tombol navbar/sidebar/topbar tidak mengikuti styling tombol konten.

### 7.2 Form

**Struktur field (atas ke bawah):** label → input → helper/error.

- Label di atas input (bukan placeholder-as-label), 13px/500. Penanda wajib: tanda `*` setelah label atau teks "(opsional)" untuk yang tidak wajib; pilih satu pola dan konsisten (disarankan "(opsional)").
- Input: tinggi 40px, radius 10px, border 1px `--border`, latar putih, padding 12px. Placeholder `--text-subtle`.
- State: hover (border `--border-strong`), **focus (border hitam + ring 2px)**, disabled (latar `--surface-muted`, teks `--text-subtle`), **error (border merah, pesan merah 12px di bawah dengan ikon `CircleAlert`)**, read-only (tanpa border, teks biasa).
- Helper text 12px muted, di bawah input. Pesan error menggantikan helper.
- Validasi: saat **blur** dan saat submit; jangan memarahi pengguna saat baru mengetik. Fokus otomatis ke field error pertama saat submit gagal. Pesan error spesifik, misalnya "NIK harus 16 digit angka", bukan "Input tidak valid".

**Jenis kontrol**

| Kontrol | Spesifikasi |
|---|---|
| Teks | Satu baris; `autocomplete` sesuai (username, name, tel) |
| Angka hasil lab | `inputmode="decimal"`, rata kanan, tabular-nums, satuan sebagai suffix di dalam input (abu), terima koma dan titik desimal |
| Password | Toggle tampil/sembunyi (ikon `Eye`/`EyeOff`) |
| Textarea | Min tinggi 96px, resize vertikal, penghitung karakter bila ada batas |
| Select | Gaya sama dengan input, chevron kanan; untuk >8 opsi pakai combobox dengan pencarian |
| Pencarian | Ikon `Search` di kiri, tombol bersihkan di kanan; debounce 300ms |
| Tanggal | Date picker native/ringan; tampil `dd MMM yyyy`; tanggal lahir menghitung umur otomatis (read-only) |
| Radio | Untuk 2–4 pilihan (mis. jenis kelamin, prioritas); lingkaran 18px, titik hitam |
| Checkbox | Kotak 18px radius 4px, centang putih di latar hitam |
| Switch | Untuk status aktif/nonaktif; hitam saat aktif |
| Segmented control | Untuk prioritas Reguler / CITO: dua opsi sejajar, aktif = hitam solid |
| Unggah foto | Area dashed border, JPG/PNG/WebP, lanjut ke crop square (lihat bagian profil) |

**Layout form**

- Satu kolom pada mobile; dua kolom pada desktop untuk field pendek (mis. tanggal lahir + jenis kelamin).
- Form panjang dibagi ke blok dengan judul H3 dan garis pemisah, misalnya **Identitas · Kontak · Alamat**.
- Aksi form di bawah, rata kanan: **Batal (ghost) kiri, Simpan (primary) kanan**. Pada mobile tombol penuh lebar bertumpuk, primary di atas.
- Cegah kehilangan data: peringatan saat menutup form yang sudah diubah.

**Field khas pasien**

| Field | Aturan |
|---|---|
| NIK | 16 digit angka, `inputmode="numeric"`, cek duplikat saat blur |
| Nama lengkap | Wajib, tanpa kapital paksa |
| Tanggal lahir | Wajib, tidak boleh di masa depan; umur terhitung otomatis |
| Jenis kelamin | Radio: Laki-laki / Perempuan (menentukan rentang rujukan) |
| No. HP | Format Indonesia `08…` / `+62…`, `inputmode="tel"` |
| Alamat | Textarea |

### 7.3 Kartu

- Dasar: latar putih, border 1px `--border`, radius 16px, padding 20–24px, tanpa shadow.
- Struktur: **header** (judul H2 kiri, aksi/tautan kecil kanan "Lihat semua") → **isi** → **footer** opsional (dipisah garis tipis).
- Varian:
  - **Kartu konten:** default untuk tabel, form, daftar.
  - **Metric card:** lihat 7.4.
  - **Kartu terpilih/interaktif:** border `--border-strong` saat hover, border hitam saat dipilih; seluruh kartu dapat difokus via keyboard.
  - **Kartu peringatan:** latar `--danger-soft`, border merah muda, ikon `TriangleAlert`; hanya untuk error/abnormal penting.
- Jangan menumpuk kartu di dalam kartu; gunakan garis pemisah.

### 7.4 Metric card

```text
Label kecil muted
Angka besar (36px / 700)
Keterangan tren (12px, muted) — mis. "+4 dibanding kemarin"
```

- Tanpa ikon dekoratif, tanpa warna aksen. Tren naik/turun cukup ditandai panah kecil dan teks.
- Satu angka dominan per kartu. Bisa diklik bila mengarah ke daftar terkait.

### 7.5 Badge status (monokrom)

Semua badge: pill, tinggi 24px, teks 12px/500, ikon 14px di kiri.

| Status | Bentuk | Ikon |
|---|---|---|
| Menunggu | Outline abu, teks muted | `Clock` |
| Diproses | Latar `--surface-muted`, teks hitam | `Loader` |
| Menunggu validasi | Outline hitam | `Hourglass` |
| Perlu revisi | Outline **putus-putus** hitam | `Undo2` |
| Valid / Selesai | Outline hitam, teks hitam | `Check` |
| **CITO** | **Hitam solid**, teks putih, uppercase | `Zap` |
| Reguler | Teks muted, tanpa border (atau tidak ditampilkan) | none |
| **Abnormal** | Latar `--danger-soft`, teks merah | `TriangleAlert` |
| Aktif / Nonaktif (user) | Outline hitam / outline abu + teks | `CircleCheck` / `CircleOff` |

Selalu tampilkan teks status; jangan mengandalkan ikon saja.

### 7.6 Tabel

- Header: 12px muted, latar transparan, garis bawah 1px. Baris: tinggi 48px, pemisah 1px `--border`, **tanpa zebra**. Hover baris: `--surface-muted`.
- Wrapper tabel sejajar dengan heading/konten panel; **teks sel punya padding kiri 16px**; jangan menggeser wrapper hanya untuk inset teks.
- Wrapper memiliki `overflow-x: auto`; kolom pertama (nama/identitas) boleh sticky pada mobile.
- Angka rata kanan; teks rata kiri; aksi di kolom paling kanan (ikon-only dengan tooltip atau satu tombol "Review").
- Fitur: pencarian di atas tabel, filter chip, pagination bawah (10/20/50 baris), sorting pada kolom yang relevan (ikon panah kecil).
- Baris abnormal pada tabel hasil: latar `--danger-soft` sangat tipis **hanya di sel nilai**, bukan seluruh baris.

### 7.7 List row

Ikon outline dalam kotak rounded 36px (latar `--surface-muted`) di kiri, judul + keterangan kecil di tengah, nilai/status/aksi di kanan, pemisah tipis. Dipakai untuk antrean ringkas, aktivitas terakhir, notifikasi, hasil pencarian pasien.

### 7.8 Tabs dan segmented control

- Tabs konten: teks muted; aktif = hitam 600 + garis bawah 2px; jarak antar tab 24px.
- Segmented control: kontainer border `--border`, radius 10px; opsi aktif hitam solid, teks putih.

### 7.9 Modal dan dialog

- Lebar 480px (form singkat), 640px (form panjang); mobile = bottom sheet penuh lebar, radius atas 16px.
- Struktur: judul H2 + tombol tutup (kanan atas) → isi → aksi (batal kiri/ghost, utama kanan).
- Overlay `rgba(0,0,0,0.4)`. Tutup dengan Esc dan klik overlay (kecuali form yang berubah, minta konfirmasi). Fokus terkunci di dalam modal dan kembali ke pemicu saat ditutup.
- **Dialog konfirmasi hapus:** judul spesifik ("Hapus pengguna budi?"), satu kalimat dampak, tombol "Batal" dan "Hapus" (solid merah).

### 7.10 Toast dan alert

- Toast: kanan atas (desktop) / atas tengah (mobile), lebar maks 360px, latar putih, border 1px, shadow halus, ikon + pesan satu baris + tombol tutup. Auto-hilang 4 detik (error 6 detik atau manual).
- Sukses = ikon `CircleCheck` hitam; gagal = ikon `CircleAlert` + teks merah. Jangan pakai latar berwarna.
- Alert inline (di dalam halaman): kotak border tipis dengan ikon; error = gaya kartu peringatan merah.

### 7.11 Dropdown, tooltip, menu

- Dropdown/menu: latar putih, border 1px, radius 12px, shadow halus, item 36px, hover `--surface-muted`, pemisah antar grup.
- Tooltip: latar hitam, teks putih 12px, radius 8px, muncul setelah 300ms; wajib pada tombol ikon.

### 7.12 Avatar

- Bulat 32px (topbar), 40px (list), 96px (profil). Foto atau inisial 2 huruf di latar `--surface-muted`, teks hitam 600.

### 7.13 Progress dan chart

- **Bar segmen:** tinggi 8px, radius 999px, segmen berbeda dalam gradasi hitam → abu muda (`#111`, `#52525B`, `#A1A1AA`, `#E4E4E7`), legenda titik di bawah dengan nilai.
- **Chart tren:** garis tunggal hitam 1.5px, tanpa grid berat (hanya garis horizontal tipis), titik hanya saat hover, tooltip sederhana. Seri tambahan dibedakan dengan pola garis (solid/putus-putus), bukan warna.
- Tren nilai pasien (riwayat dokter): garis + zona rentang rujukan sebagai area abu muda; titik di luar rentang diberi merah.
- Chart wajib punya judul, satuan sumbu, dan alternatif teks/tabel untuk aksesibilitas.

### 7.14 Pagination, breadcrumb, page header

- **Page header:** judul H1 + deskripsi satu baris muted di kiri; aksi utama di kanan (tombol primary). Breadcrumb kecil di atas untuk halaman anak (mis. Pasien / Budi Santoso / Riwayat).
- Pagination: "Menampilkan 1–10 dari 84" kiri; tombol sebelumnya/berikutnya + nomor halaman kanan.

---

## 8. Komponen khas laboratorium

### 8.1 Header konteks pasien (patient banner)

Muncul di halaman order, input hasil, review dokter, dan riwayat. **Sticky di atas konten** saat scroll.

```text
[Avatar]  Budi Santoso            NIK 3201•••••••••••1  ·  34 th  ·  Laki-laki
          Order #LAB-0142 · Hematologi         [CITO]  [Menunggu validasi]
```

- Menampilkan: nama, NIK, umur, jenis kelamin, nomor order, kategori tes, prioritas, status.
- NIK dapat ditampilkan sebagian (masking) di daftar; tampil penuh hanya di detail klinis.

### 8.2 Tabel hasil lab

Kolom: **Parameter · Hasil · Satuan · Nilai rujukan · Flag · Catatan**

- Kolom Hasil: rata kanan, tabular-nums, 14px/600.
- Nilai rujukan menyesuaikan jenis kelamin pasien (tampilkan hanya rentang yang relevan).
- **Flag:** `H` (di atas rentang) atau `L` (di bawah rentang) beserta panah `ArrowUp`/`ArrowDown`.
- **Abnormal:** nilai berwarna merah tebal + flag + latar `--danger-soft` tipis di sel nilai. Normal: nilai hitam, flag kosong atau teks "Normal" muted.
- Perhitungan flag dilakukan otomatis dari rentang min/max; analis dapat melihat tetapi tidak dapat menimpa flag secara manual.
- Parameter yang belum diisi diberi tanda tanda hubung "—" muted; tombol kirim nonaktif sampai semua parameter wajib terisi, dengan penjelasan jumlah yang tersisa ("2 parameter belum diisi").

### 8.3 Stepper / timeline status pemeriksaan

Urutan: **Order dibuat → Hasil diinput → Menunggu validasi → Valid / Perlu revisi → Selesai**.

- Horizontal di desktop, vertikal di mobile. Langkah selesai = lingkaran hitam + centang; langkah aktif = lingkaran outline hitam tebal; belum = abu.
- Setiap langkah menampilkan waktu dan pelaku (analis/dokter) dalam teks kecil.

### 8.4 Riwayat dan catatan

- Catatan analis dan dokter tampil sebagai blok kutipan: garis kiri 2px hitam, nama + waktu di atas, isi di bawah.
- Permintaan revisi dokter ditampilkan menonjol pada halaman analis (kartu peringatan netral dengan ikon `Undo2` dan isi catatan).

### 8.5 Pemilih pasien (patient picker)

Kolom pencarian besar (NIK/nama) → hasil sebagai list row (nama, umur, jenis kelamin, NIK ter-masking) → pilih untuk lanjut. Jika tidak ada hasil: tombol "Tambah pasien baru" dengan nilai pencarian terisi.

---

## 9. Shell dan navigasi

### 9.1 Desktop: top navigation

- Kiri: logo + wordmark. Tengah: tab menu sesuai role. Kanan: pencarian, bell notifikasi, chip user (avatar + nama + username).
- Tab aktif: teks hitam 600 + garis bawah 2px; tidak aktif: muted tanpa latar.
- Tinggi bar 64px, item 40px, border bawah 1px. Role ditampilkan **satu kali** (di chip user).
- Hanya route aktif yang disorot. Dashboard **tidak** ikut aktif pada route anak seperti `/dokter/riwayat`.
- Menu berlebih (mis. Admin) masuk ke dropdown "Lainnya", bukan membungkus ke baris kedua.

**Menu per role**

| Role | Menu |
|---|---|
| Admin | Dashboard · Pengguna · Kategori · Parameter |
| Analis | Dashboard · Pasien · Order · Hasil |
| Dokter | Dashboard · Antrean · Riwayat |

### 9.2 Mobile: header + bottom navbar

- Header: avatar, logomark + nama, sapaan, bell.
- Bottom navbar: maksimal 5 item, **ikon + label kecil (11px)**, fixed 72px ditambah safe area, tanpa toggle. Aktif = hitam + ikon solid/tebal; lainnya muted. Logout dipindah ke halaman Profil.
- Scroll halaman berada di content container. Bottom nav tidak boleh menutup konten (beri padding bawah ≥ 72px + safe area). Tabel/chart menangani scroll horizontal di wrapper sendiri.

### 9.3 Notifikasi (bell)

- Dropdown/halaman daftar: list row dengan titik hitam kecil untuk **unread**, tanpa titik untuk **read**.
- Harus jelas membedakan loading, error, empty, unread, dan read. Ownership selalu per user.
- Badge angka pada bell: lingkaran hitam kecil, teks putih; maksimal "9+".

### 9.4 Halaman login

- Kartu tunggal di tengah (maks 400px): logo, judul "Masuk", field username + password, tombol primary penuh lebar. Tanpa ilustrasi.
- Error login: alert inline merah di atas tombol dengan pesan generik yang aman.

---

## 10. Halaman per role

### 10.1 Admin

**Dashboard.** Metric card: pemeriksaan hari ini, menunggu validasi, perlu revisi, abnormal 30 hari. Lalu tren pemeriksaan 14 hari, breakdown status, kategori 30 hari (API agregat, tanpa PII). Tidak menampilkan data operasional detail dari role lain.

**Manajemen pengguna.** Tabel: username, nama lengkap, role, status, aksi. Tombol primary "Tambah User"; aksi baris: edit, reset password, hapus (dengan konfirmasi). Modal edit dengan validasi form.

**Manajemen kategori tes.** Nama kategori, deskripsi, tambah/edit/hapus dengan konfirmasi.

**Manajemen parameter tes.** Kolom: nama parameter, kategori, satuan, nilai rujukan, rentang min/max pria dan wanita, aksi. Form dibagi blok: **Identitas · Satuan · Rentang Rujukan (Pria / Wanita)**.

### 10.2 Analis

**Dashboard.** Metric card: total pasien, order aktif, hasil tersimpan, abnormal 30 hari. Tren 14 hari dan breakdown status.

**Halaman pasien.** Pencarian besar (NIK atau nama) di atas, tombol primary "Tambah Pasien". Daftar pasien sebagai list row/tabel: nama, umur, jenis kelamin, tanggal lahir, alamat, no_hp.

**Halaman order pemeriksaan.** Pasien terpilih (patient banner), pilihan kategori tes dan parameter, prioritas (segmented control Reguler/CITO), status, tombol primary "Buat Order".

**Halaman input hasil lab (area terpenting).**
- Patient banner sticky di atas.
- Tabel hasil lab (8.2) dengan input angka inline.
- Flag normal/abnormal terhitung otomatis saat blur.
- Catatan analis (textarea).
- Aksi: "Simpan" (secondary) dan "Kirim ke Validasi Dokter" (primary). Konfirmasi singkat sebelum kirim berisi ringkasan jumlah parameter abnormal.
- Bila pemeriksaan dikembalikan dokter: kartu catatan revisi tampil di atas tabel.

> Analis tidak hanya mengisi angka. Mereka harus melihat konteks pasien, kategori tes, dan hasil yang dikirim. UI memudahkan pemeriksaan cermat, bukan sekadar input cepat.

### 10.3 Dokter

**Dashboard.** Metric card: antrean validasi, perlu revisi, selesai 30 hari, total pemeriksaan; status berdasarkan prioritas.

**Antrean validasi.** Tabel: nama pasien, tanggal/jenis pemeriksaan, status, badge CITO, tombol "Review". Urutan: CITO di atas, lalu paling lama menunggu.

**Detail review hasil.** Patient banner, tabel hasil lengkap dengan highlight abnormal (read-only), textarea catatan klinis, tombol primary "Validasi" dan secondary "Minta Revisi" (catatan wajib saat minta revisi).

**Riwayat pasien.** Hasil sebelumnya, status, catatan dokter terdahulu, dan tren nilai (chart garis dengan zona rujukan).

### 10.4 Profil (semua role)

- Modal edit profil hanya memuat **nama, username, foto**. Tidak ada input password.
- Unggah menerima JPG/PNG/WebP; **crop harus square**; hasil JPEG base64 **256 x 256**.
- Logout tersedia di halaman Profil (mobile) dan menu chip user (desktop).

---

## 11. Alur pengguna

### Flow pasien ke hasil

1. Cari atau buat pasien.
2. Buat order pemeriksaan.
3. Pilih kategori tes dan parameter relevan.
4. Input hasil lab.
5. Lihat status abnormal/normal.
6. Dokter validasi dan menutup pemeriksaan.
7. Rekam medis siap dijadikan laporan.

### Flow dokter

- Dokter **tidak mengedit** hasil lab; hanya meninjau, memberi catatan, dan memvalidasi.
- Jika perlu revisi, sistem mengembalikan hasil ke analis beserta catatan dokter.

### Status pemeriksaan

`Menunggu` → `Diproses` → `Menunggu validasi` → (`Perlu revisi` ↔ analis) → `Valid / Selesai`

---

## 12. State: loading, empty, error

| State | Tampilan |
|---|---|
| **Loading** | Skeleton abu muda sesuai bentuk konten (baris tabel, kartu); spinner kecil hanya untuk aksi tombol. Tanpa layar kosong. |
| **Empty** | Ikon outline 24px muted, judul singkat ("Belum ada pasien"), satu kalimat petunjuk, dan satu aksi relevan ("Tambah Pasien"). |
| **Error** | Kartu peringatan: ikon, pesan jelas ("Gagal memuat data pemeriksaan"), tombol "Coba lagi". Tidak menampilkan stack trace. |
| **No results** | "Tidak ada hasil untuk 'xxx'" + tombol hapus filter. |
| **Offline / sesi habis** | Banner di atas konten; sesi habis mengarahkan ke login tanpa kehilangan input bila memungkinkan. |

Chart dan angka tidak boleh diisi data dummy permanen.

---

## 13. Bahasa dan format data

- Bahasa antarmuka: **Indonesia**, formal-ramah, ringkas. Tombol berupa kata kerja: "Simpan", "Kirim ke Validasi", "Tambah Pasien".
- Istilah baku: Pasien, Order, Hasil, Validasi, Revisi, Parameter, Nilai rujukan.
- Tanggal: `10 Des 2026`; dengan waktu: `10 Des 2026, 14:30` (24 jam, zona WIB). Tanggal relatif ("Hari ini, 10:24") untuk antrean dan notifikasi.
- Angka: locale `id-ID` (pemisah ribuan titik, desimal koma) untuk tampilan; hasil lab memakai presisi sesuai parameter (mis. 1–2 desimal), konsisten per parameter.
- Satuan selalu ditampilkan dekat angka (mg/dL, g/dL, 10³/µL).
- Umur: "34 th"; bayi: "8 bln". NIK ter-masking di daftar, penuh di detail.
- Pesan error: sebutkan masalah + cara memperbaiki. Konfirmasi hapus: sebut nama objek.

---

## 14. Aksesibilitas

- Kontras sesuai bagian 3.2; status tidak bergantung pada warna saja.
- Semua elemen interaktif dapat dijangkau keyboard; urutan tab logis; **ring fokus selalu terlihat**.
- Target sentuh minimal 44x44px pada mobile (tombol ikon diberi area klik lebih besar dari tampilannya).
- Label form terhubung dengan input (`for`/`id`); error diumumkan dengan `aria-live="polite"` dan `aria-invalid`.
- Tombol ikon: `aria-label`. Modal: `role="dialog"`, `aria-modal`, fokus terkunci.
- Tabel memakai `<table>` semantik dengan `<th scope>`; chart disertai tabel/ringkasan teks.
- Tag `lang="id"` pada `<html>`.
- Hormati `prefers-reduced-motion`.

---

## 15. Responsif

| Area | Mobile (<640) | Tablet (640–1023) | Desktop (≥1024) |
|---|---|---|---|
| Navigasi | Header + bottom nav | Top nav ringkas atau bottom nav | Top nav penuh |
| Metric card | 2 kolom (atau 1) | 2–4 kolom | 4 kolom |
| Tabel | Scroll horizontal dalam wrapper, kolom pertama sticky; opsi kartu per baris untuk antrean | Scroll bila perlu | Penuh |
| Form | 1 kolom, aksi penuh lebar | 1–2 kolom | 2 kolom |
| Modal | Bottom sheet | Modal tengah | Modal tengah |
| Input hasil lab | Daftar parameter sebagai kartu bertumpuk (nama, input, rujukan, flag) | Tabel | Tabel |

Uji pada lebar 360px, 768px, 1280px. Body tidak boleh scroll horizontal.

---

## 16. Cetak / PDF hasil lab

- Halaman A4, margin 20mm, **hitam putih murni** (merah diganti teks tebal + flag H/L bila dicetak monokrom).
- Kop: logo (versi hitam), nama puskesmas, alamat, kontak.
- Blok identitas pasien (nama, NIK, umur, jenis kelamin, no. order, tanggal pemeriksaan).
- Tabel hasil: Parameter · Hasil · Satuan · Nilai rujukan · Flag; nilai abnormal **tebal** dengan flag H/L.
- Catatan klinis dokter, nama dokter pemvalidasi, waktu validasi, dan ruang tanda tangan.
- Footer: nomor halaman dan "Dokumen ini dihasilkan sistem".
- Hanya pemeriksaan berstatus **Valid/Selesai** yang dapat dicetak/diekspor.
- Sediakan stylesheet `@media print` untuk tampilan cetak langsung dan template PDF untuk export.

---

## 17. Struktur proyek dan tokens

```text
src/
├── assets/
│   ├── logo-mark.svg
│   └── logo-full.svg
├── components/
│   ├── Layout/        # TopNav, BottomNav, PageContainer, PageHeader
│   ├── UI/            # Button, Card, MetricCard, Input, Select, Textarea, Switch, Avatar, Toast
│   ├── Table/
│   ├── Modal/
│   ├── StatusBadge/
│   └── Lab/           # PatientBanner, ResultTable, StatusStepper, PatientPicker
├── pages/
│   ├── Auth/
│   ├── Admin/
│   ├── Analis/
│   ├── Dokter/
│   └── Common/
├── styles/
│   └── tokens.css
├── utils/
│   ├── auth.js
│   ├── api.js
│   ├── format.js      # tanggal, angka, umur, masking NIK
│   └── validation.js
├── App.jsx
├── App.css
└── main.jsx
```

### `tokens.css` acuan

```css
:root {
  /* warna */
  --bg: #FAFAFA;
  --surface: #FFFFFF;
  --surface-muted: #F4F4F5;
  --border: #E4E4E7;
  --border-strong: #A1A1AA;
  --text: #111111;
  --text-muted: #6B6B73;
  --text-subtle: #A1A1AA;
  --primary: #111111;
  --on-primary: #FFFFFF;
  --danger: #DC2626;
  --danger-soft: #FEF2F2;
  --focus: #111111;

  /* tipografi */
  --font-sans: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;

  /* bentuk */
  --radius-card: 16px;
  --radius-control: 10px;
  --radius-pill: 999px;
  --shadow-overlay: 0 8px 24px rgba(0, 0, 0, 0.08);

  /* jarak */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
  --space-5: 20px; --space-6: 24px; --space-8: 32px; --space-12: 48px;

  /* layout */
  --topbar-h: 64px;
  --bottomnav-h: 72px;
  --container-max: 1200px;
}
```

Semua warna, radius, dan jarak diambil dari token; **tidak ada nilai hardcode di komponen**.

---

## 18. Checklist kualitas

**Visual**
- [ ] Hanya satu tombol primary (hitam) per layar.
- [ ] Tidak ada shadow tebal, gradien, atau ilustrasi dekoratif.
- [ ] Setiap kartu punya satu angka/judul dominan.
- [ ] Merah hanya muncul untuk abnormal, error, dan hapus.
- [ ] Semua status memiliki ikon + teks.
- [ ] Logo memakai SVG resmi, clear space dan ukuran minimum terpenuhi.

**Form & data**
- [ ] Setiap input punya label, helper/error, dan state fokus yang terlihat.
- [ ] Angka hasil lab rata kanan, tabular-nums, dengan satuan.
- [ ] Flag H/L dihitung otomatis dari rentang rujukan sesuai jenis kelamin.
- [ ] Tombol kirim validasi nonaktif sampai parameter wajib lengkap.

**Navigasi & layout**
- [ ] Hanya satu tab/menu aktif; route anak tidak mengaktifkan Dashboard.
- [ ] Bottom nav tidak menutup konten; tabel/chart scroll di wrapper sendiri.
- [ ] Teks sel tabel punya padding kiri cukup.

**Robustnes**
- [ ] Loading, empty, dan error state tersedia di setiap data fetch.
- [ ] Konfirmasi pada semua aksi hapus.
- [ ] Aksesibilitas dasar: keyboard, aria-label, kontras.
- [ ] Uji responsif 360 / 768 / 1280.

---

## 19. Backlog

### P0
- Integrasi semua halaman ke API live.
- Alur hasil lab end-to-end; validasi dokter terhubung ke data nyata.
- Migrasi shell ke top navigation dan `tokens.css` monokrom; komponen dasar (Button, Input, Card, Badge, Table, Modal).

### P1
- Toast notifikasi sukses/gagal seragam.
- Search/filter pada halaman pasien dan hasil pemeriksaan.
- Patient banner, ResultTable, dan StatusStepper sebagai komponen reusable.
- Detail pasien lebih lengkap.

### P2
- Export PDF hasil lab dan cetak pemeriksaan (bagian 16).
- Dashboard rekap harian/bulanan.
- Optimasi tablet dan layar kecil.
- Mode gelap (token sudah disiapkan).

---

## 20. Riwayat pembaruan

- **14 Desember 2026 (2):** Dokumen diperluas menjadi design system lengkap: brand dan logo (termasuk SVG), tipografi, skala jarak/grid, ikon, komponen form, kartu, badge, tabel, modal, toast, komponen khas lab, bahasa dan format data, aksesibilitas, responsif, dan template cetak. Palet menjadi monokrom dengan merah khusus abnormal/error.
- **14 Desember 2026 (1):** Gaya visual diubah menjadi minimalis (referensi Financio); navigasi desktop dari sidebar menjadi top navigation; bottom navbar mobile memakai ikon + label.
- **27 Oktober 2026:** Dashboard analytics per role, shell dan navigasi, aturan tombol/tabel/profil, dan notifikasi; seluruhnya tetap berlaku dan sudah digabung ke dokumen ini.