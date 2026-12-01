# Panduan Kolaborasi (CONTRIBUTING)

Terima kasih telah berkontribusi pada website pelanggan **Bandung Oto Butik**. Ikuti alur berikut agar pekerjaan tim tetap rapi dan bebas konflik.

## 1. Alur Git & Branch

- **Jangan commit langsung ke `main`** untuk fitur besar — buat branch baru per tugas:
  ```bash
  git checkout main
  git pull origin main
  git checkout -b feat/nama-fitur
  ```
- Gunakan pesan commit berbahasa Indonesia yang jelas dan ringkas, misalnya:
  - `Perbaiki filter lokasi pada halaman katalog`
  - `Tambahkan validasi format nomor polisi di form booking`
- Sebelum membuat Pull Request (PR), wajib jalankan:
  ```bash
  npm run typecheck
  npm run build
  ```

## 2. File yang Tidak Boleh Di-commit

Sudah diatur di `.gitignore`, mohon jangan di-force-add:
- `node_modules/` dan `.next/`
- `database/*.sqlite`, `*.sqlite-wal`, `*.sqlite-shm`
- `.env`, `.env.local`
- `*.tsbuildinfo`

## 3. Aturan Bisnis & Gaya Visual yang Berlaku

1. **Katalog Showroom (`website-otobutik`) tidak menampilkan harga jual.** Jangan mengekspos kolom `harga_jual`, `modal`, `laba`, atau data `mitra` di API `/api/katalog` maupun UI — seluruh pertanyaan harga diarahkan ke WhatsApp showroom.
2. **Atribusi model 3D** pada footer `website-otobutik` wajib dipertahankan.
3. **Panduan gaya visual (Style v3.1)**:
   - Warna utama: paper `#FFFFFF`, ink `#0A0A0A`, aksen `#2563EB` khusus untuk aksi primer, error `#B42318`.
   - Font: `Geologica`, angka tabel/kilometer memakai `tabular-nums`.
   - Radius sudut maksimal `4px`; hindari drop-shadow berat atau gradien dekoratif berlebihan.
4. **Responsif**: pastikan tampilan mobile (`390px`) tidak memiliki horizontal overflow (`scrollWidth === clientWidth`).
