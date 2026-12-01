# Bandung Oto Butik — Website Pelanggan (Showroom & Bengkel)

Repositori kolaborasi untuk dua website publik pelanggan **Bandung Oto Butik**:

| Aplikasi | Folder | Port Lokal | Fungsi Utama |
|---|---|---|---|
| **Website Showroom** | `website-otobutik/` | `http://localhost:3003` | Hero 3D interaktif, profil & sejarah galeri, katalog unit tersedia (harga sengaja disembunyikan → CTA WhatsApp), navigasi kinetik GSAP. |
| **Website Bengkel** | `website-bengkel/` | `http://localhost:3004` | Daftar layanan spesialis Eropa, booking servis online, cek progres servis & persetujuan estimasi per item (Plat + 4 digit HP), serta cek & klaim garansi. |

### Pratinjau Online Sementara (GitHub Pages)
- **Showroom**: https://fhereloddo.github.io/car-showroom/
- **Bengkel (mode demo browser)**: https://fhereloddo.github.io/car-showroom/bengkel/

> **Catatan**: Karena GitHub Pages bersifat statis (tanpa server Node.js/SQLite), halaman Bengkel pada domain GitHub Pages berjalan dalam **mode pratinjau browser (`localStorage`)** menggunakan data contoh (`D 887 SNT` / `0202` dan `D 1104 HND` / `0101`). Untuk pengujian dengan database SQLite penuh, jalankan secara lokal lewat `npm run setup` lalu `npm run dev`.

Keduanya berjalan dengan **Next.js 15 + React 19 + TypeScript** dan berbagi satu database lokal SQLite (`database/bob.sqlite`) menggunakan modul bawaan `node:sqlite`.

---

## 1. Prasyarat

- **Node.js `>= 22.5.0`** (wajib — memakai `node:sqlite` bawaan, direkomendasikan Node 22 LTS).
- **npm** (bawaan Node.js).
- **Git**.

Cek versi Node Anda:

```bash
node -v
# Pastikan v22.5.0 atau lebih baru
```

---

## 2. Cara Menjalankan Lokal (Untuk Collaborator)

Cukup jalankan 3 perintah dari root repo:

```bash
# 1. Clone repo
git clone https://github.com/fhereloddo/car-showroom.git
cd car-showroom

# 2. Install dependensi kedua website + buat database SQLite demo otomatis
npm run setup

# 3. Jalankan Showroom (:3003) & Bengkel (:3004) bersamaan
npm run dev
```

Setelah berjalan, buka:
- **Showroom**: http://localhost:3003
- **Bengkel**: http://localhost:3004

### Perintah Tambahan

| Perintah | Keterangan |
|---|---|
| `npm run dev:showroom` | Jalankan hanya website showroom (`:3003`) |
| `npm run dev:bengkel` | Jalankan hanya website bengkel (`:3004`) |
| `npm run seed` | Buat `database/bob.sqlite` jika belum ada |
| `npm run seed:reset` | Hapus dan isi ulang `database/bob.sqlite` dari awal |
| `npm run typecheck` | Cek TypeScript (`tsc --noEmit`) pada kedua website |
| `npm run build` | Uji production build kedua website |

---

## 3. Data Contoh untuk Pengujian Fitur Bengkel

Skrip `npm run setup` otomatis mengisi **data contoh** di `database/bob.sqlite`:

- **Uji `/cek-servis` + Setujui / Tolak Estimasi** (`http://localhost:3004/cek-servis`):
  - Nomor Polisi: `D 887 SNT`
  - 4 Digit Terakhir HP: `0202`
- **Uji `/garansi` + Ajukan Klaim Garansi** (`http://localhost:3004/garansi`):
  - Nomor Polisi: `D 1104 HND`
  - 4 Digit Terakhir HP: `0101`
- **Uji `/booking`** (`http://localhost:3004/booking`):
  - Isi form bebas → tersimpan langsung ke tabel `service_bookings` di `database/bob.sqlite`.

---

## 4. Konfigurasi Environment (Opsional)

Untuk pengembangan lokal standar, **tidak perlu membuat `.env`** karena default sudah mengarah ke `localhost:3003`, `localhost:3004`, dan `../database/bob.sqlite`.

Jika ingin menimpa URL atau path database, salin `.env.example` menjadi `.env.local` di masing-masing folder aplikasi (`website-otobutik/.env.local` atau `website-bengkel/.env.local`).

---

## 5. Struktur Folder

```text
bob-website-customer/
├── website-otobutik/     # Next.js 15 — Website publik Showroom (:3003)
├── website-bengkel/      # Next.js 15 — Website publik Bengkel (:3004)
├── database/
│   └── skema-sqlite.sql  # Skema resmi 34 tabel SQLite (file .sqlite di-ignore git)
├── scripts/
│   ├── seed-db.mjs       # Generator database contoh lokal (tanpa dependensi luar)
│   └── dev-all.mjs       # Launcher paralel Showroom + Bengkel
├── CONTRIBUTING.md       # Panduan kolaborasi branch, PR, dan aturan desain
└── package.json          # Skrip orkestrasi root
```

---

## 6. Atribusi Aset 3D

- Visual 3D pembuka pada `website-otobutik`: *"Mercedes-Benz A45 AMG 2018"* oleh [Lexyc16 (Sketchfab)](https://sketchfab.com/3d-models/mercedes-benz-a45-amg-2018-9482f251f9c34a6e91d7777db5934cfc), lisensi **CC BY-NC 4.0** (tautan atribusi tetap dijaga pada footer website).
