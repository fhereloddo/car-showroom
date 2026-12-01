-- Skema Database Fisik Bersama — Bandung Oto Butik (SQLite 3 / Node 22 node:sqlite)
-- Padanan 1:1 dengan skema-postgresql.sql untuk pengembangan & pengujian lokal tanpa server eksternal.

PRAGMA foreign_keys = ON;

-- A. BERSAMA: AKUN, MASTER INDUK & AUDIT
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  peran TEXT NOT NULL CHECK (peran IN ('owner', 'admin', 'resepsionis', 'sales', 'marketing', 'mekanik', 'akuntan')),
  portal TEXT NOT NULL CHECK (portal IN ('showroom', 'bengkel', 'keduanya')),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL,
  telepon TEXT NOT NULL UNIQUE,
  alamat TEXT,
  portal_asal TEXT NOT NULL CHECK (portal_asal IN ('bengkel', 'showroom')),
  catatan TEXT,
  izin_dihubungi INTEGER NOT NULL DEFAULT 1 CHECK (izin_dihubungi IN (0, 1)),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_by INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS customers_created_by_idx ON customers (created_by);

CREATE TABLE IF NOT EXISTS locations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kode TEXT NOT NULL UNIQUE,
  nama TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))
);

CREATE TABLE IF NOT EXISTS suppliers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL,
  kontak TEXT,
  alamat TEXT,
  saldo_awal_hutang REAL NOT NULL DEFAULT 0 CHECK (saldo_awal_hutang >= 0),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS service_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kode TEXT NOT NULL UNIQUE,
  nama TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entitas TEXT NOT NULL,
  entitas_id INTEGER NOT NULL,
  aksi TEXT NOT NULL,
  pelaku_id INTEGER REFERENCES users(id),
  peran_pelaku TEXT NOT NULL,
  rujukan_persetujuan_owner TEXT,
  ringkasan TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS audit_logs_pelaku_id_idx ON audit_logs (pelaku_id);
CREATE INDEX IF NOT EXISTS audit_logs_entitas_idx ON audit_logs (entitas, entitas_id);

-- B. JEMBATAN SHOWROOM (1 DB BERSAMA — D-42, D-44, D-47)
CREATE TABLE IF NOT EXISTS vehicle_stocks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kode_unit TEXT NOT NULL UNIQUE,
  merek_tipe TEXT NOT NULL,
  tahun INTEGER CHECK (tahun IS NULL OR (tahun >= 1950 AND tahun <= 2100)),
  kilometer INTEGER CHECK (kilometer IS NULL OR kilometer >= 0),
  nomor_polisi TEXT,
  nomor_rangka TEXT,
  nomor_mesin TEXT,
  masa_stnk TEXT,
  jenis_kepemilikan TEXT NOT NULL CHECK (jenis_kepemilikan IN ('beli_putus', 'titipan', 'join')),
  kategori_gerak TEXT NOT NULL DEFAULT 'fast' CHECK (kategori_gerak IN ('fast', 'slow')),
  is_priority INTEGER NOT NULL DEFAULT 0 CHECK (is_priority IN (0, 1)),
  priority_rank INTEGER CHECK (priority_rank IS NULL OR priority_rank >= 1),
  priority_note TEXT,
  status TEXT NOT NULL DEFAULT 'tersedia' CHECK (status IN ('tersedia', 'booking', 'terjual', 'keluar_non_jual')),
  location_id INTEGER REFERENCES locations(id),
  tanggal_masuk TEXT NOT NULL DEFAULT (date('now')),
  harga_jual REAL CHECK (harga_jual IS NULL OR harga_jual >= 0),
  tanggal_keluar TEXT,
  sebab_keluar TEXT CHECK (
    sebab_keluar IS NULL OR sebab_keluar IN (
      'terjual_ke_pembeli',
      'ditarik_pemilik_titipan',
      'masa_join_berakhir',
      'dilepas_ke_dealer',
      'rusak_berat_atau_hilang'
    )
  ),
  catatan_keluar TEXT,
  created_by INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS vehicle_stocks_location_id_idx ON vehicle_stocks (location_id);
CREATE INDEX IF NOT EXISTS vehicle_stocks_created_by_idx ON vehicle_stocks (created_by);
CREATE INDEX IF NOT EXISTS vehicle_stocks_status_idx ON vehicle_stocks (status);

CREATE TABLE IF NOT EXISTS vehicle_acquisitions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_stock_id INTEGER NOT NULL REFERENCES vehicle_stocks(id),
  jenis TEXT NOT NULL CHECK (jenis IN ('beli_putus', 'titipan', 'join')),
  modal_showroom REAL NOT NULL DEFAULT 0 CHECK (modal_showroom >= 0),
  modal_mitra REAL NOT NULL DEFAULT 0 CHECK (modal_mitra >= 0),
  pemegang_modal_terbanyak TEXT CHECK (pemegang_modal_terbanyak IS NULL OR pemegang_modal_terbanyak IN ('showroom', 'mitra', 'seimbang')),
  persentase_showroom REAL CHECK (persentase_showroom IS NULL OR (persentase_showroom >= 0 AND persentase_showroom <= 100)),
  persentase_mitra REAL CHECK (persentase_mitra IS NULL OR (persentase_mitra >= 0 AND persentase_mitra <= 100)),
  penanggung_service TEXT NOT NULL DEFAULT 'showroom' CHECK (penanggung_service IN ('showroom', 'mitra', 'dibagi')),
  mitra_nama TEXT,
  catatan_negosiasi TEXT,
  created_by INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS vehicle_acquisitions_vehicle_stock_id_idx ON vehicle_acquisitions (vehicle_stock_id);
CREATE INDEX IF NOT EXISTS vehicle_acquisitions_created_by_idx ON vehicle_acquisitions (created_by);

CREATE TABLE IF NOT EXISTS owner_approvals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  portal TEXT NOT NULL CHECK (portal IN ('bengkel', 'showroom', 'keuangan')),
  entitas TEXT NOT NULL,
  entitas_id INTEGER NOT NULL,
  jenis_keputusan TEXT NOT NULL,
  ringkasan_keputusan TEXT NOT NULL,
  rujukan_wa TEXT NOT NULL,
  disetujui_pada TEXT NOT NULL,
  diinput_oleh INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS owner_approvals_diinput_oleh_idx ON owner_approvals (diinput_oleh);
CREATE INDEX IF NOT EXISTS owner_approvals_entitas_idx ON owner_approvals (entitas, entitas_id);

-- C. TAHAP 1: BENGKEL OPERASIONAL & SPARE PART
CREATE TABLE IF NOT EXISTS mechanics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id),
  kode TEXT NOT NULL UNIQUE,
  nama TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('asisten', 'junior', 'senior')),
  telepon TEXT,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS mechanics_user_id_idx ON mechanics (user_id);

CREATE TABLE IF NOT EXISTS mechanic_skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mechanic_id INTEGER NOT NULL REFERENCES mechanics(id) ON DELETE CASCADE,
  service_category_id INTEGER NOT NULL REFERENCES service_categories(id),
  penguasaan_level INTEGER NOT NULL CHECK (penguasaan_level BETWEEN 1 AND 5),
  UNIQUE (mechanic_id, service_category_id)
);
CREATE INDEX IF NOT EXISTS mechanic_skills_mechanic_id_idx ON mechanic_skills (mechanic_id);
CREATE INDEX IF NOT EXISTS mechanic_skills_service_category_id_idx ON mechanic_skills (service_category_id);

CREATE TABLE IF NOT EXISTS service_vehicles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nomor_polisi TEXT NOT NULL UNIQUE,
  merek_tipe TEXT NOT NULL,
  tahun INTEGER,
  customer_id INTEGER REFERENCES customers(id),
  vehicle_stock_id INTEGER REFERENCES vehicle_stocks(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS service_vehicles_customer_id_idx ON service_vehicles (customer_id);
CREATE INDEX IF NOT EXISTS service_vehicles_vehicle_stock_id_idx ON service_vehicles (vehicle_stock_id);

CREATE TABLE IF NOT EXISTS work_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nomor_wo TEXT NOT NULL UNIQUE,
  service_vehicle_id INTEGER NOT NULL REFERENCES service_vehicles(id),
  customer_id INTEGER REFERENCES customers(id),
  vehicle_stock_id INTEGER REFERENCES vehicle_stocks(id),
  sumber TEXT NOT NULL CHECK (sumber IN ('unit_stok', 'pelanggan_luar')),
  odometer_masuk INTEGER NOT NULL CHECK (odometer_masuk >= 0),
  keluhan_awal TEXT NOT NULL,
  prioritas TEXT NOT NULL DEFAULT 'normal' CHECK (prioritas IN ('normal', 'urgent')),
  status TEXT NOT NULL DEFAULT 'registrasi' CHECK (
    status IN ('registrasi', 'diagnosis', 'estimasi', 'menunggu_dp', 'dikerjakan', 'qc', 'selesai', 'diserahkan', 'batal')
  ),
  tanda_biaya_unit INTEGER NOT NULL DEFAULT 0 CHECK (tanda_biaya_unit IN (0, 1)),
  total_disetujui REAL NOT NULL DEFAULT 0 CHECK (total_disetujui >= 0),
  total_dp REAL NOT NULL DEFAULT 0 CHECK (total_dp >= 0),
  sisa_tagihan REAL NOT NULL DEFAULT 0 CHECK (sisa_tagihan >= 0),
  qc_item_selesai INTEGER NOT NULL DEFAULT 0 CHECK (qc_item_selesai IN (0, 1)),
  qc_part_tercatat INTEGER NOT NULL DEFAULT 0 CHECK (qc_part_tercatat IN (0, 1)),
  qc_biaya_terhitung INTEGER NOT NULL DEFAULT 0 CHECK (qc_biaya_terhitung IN (0, 1)),
  qc_penyetuju_nama TEXT,
  cara_serah_terima TEXT CHECK (cara_serah_terima IS NULL OR cara_serah_terima IN ('diambil_sendiri', 'diantar_towing')),
  penerima_nama TEXT,
  catatan_penyerahan TEXT,
  diserahkan_pada TEXT,
  diserahkan_oleh INTEGER REFERENCES users(id),
  garansi_hari INTEGER CHECK (garansi_hari IS NULL OR garansi_hari >= 0),
  tanggal_mulai_garansi TEXT,
  tanggal_berakhir_garansi TEXT,
  cakupan_garansi TEXT,
  syarat_garansi TEXT,
  wo_garansi_asal_id INTEGER REFERENCES work_orders(id),
  dibuat_oleh INTEGER NOT NULL REFERENCES users(id),
  ditutup_pada TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS work_orders_service_vehicle_id_idx ON work_orders (service_vehicle_id);
CREATE INDEX IF NOT EXISTS work_orders_customer_id_idx ON work_orders (customer_id);
CREATE INDEX IF NOT EXISTS work_orders_vehicle_stock_id_idx ON work_orders (vehicle_stock_id);
CREATE INDEX IF NOT EXISTS work_orders_wo_garansi_asal_id_idx ON work_orders (wo_garansi_asal_id);
CREATE INDEX IF NOT EXISTS work_orders_dibuat_oleh_idx ON work_orders (dibuat_oleh);
CREATE INDEX IF NOT EXISTS work_orders_diserahkan_oleh_idx ON work_orders (diserahkan_oleh);
CREATE INDEX IF NOT EXISTS work_orders_status_idx ON work_orders (status);

CREATE TABLE IF NOT EXISTS vehicle_costs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_stock_id INTEGER NOT NULL REFERENCES vehicle_stocks(id),
  jenis TEXT NOT NULL CHECK (jenis IN ('pajak', 'rekondisi', 'iklan', 'lainnya')),
  nominal REAL NOT NULL CHECK (nominal >= 0),
  work_order_id INTEGER REFERENCES work_orders(id),
  tanggal TEXT NOT NULL DEFAULT (date('now')),
  catatan TEXT,
  created_by INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS vehicle_costs_vehicle_stock_id_idx ON vehicle_costs (vehicle_stock_id);
CREATE INDEX IF NOT EXISTS vehicle_costs_work_order_id_idx ON vehicle_costs (work_order_id);
CREATE INDEX IF NOT EXISTS vehicle_costs_created_by_idx ON vehicle_costs (created_by);

CREATE TABLE IF NOT EXISTS mechanic_evaluations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mechanic_id INTEGER NOT NULL REFERENCES mechanics(id),
  work_order_id INTEGER NOT NULL REFERENCES work_orders(id),
  skor INTEGER NOT NULL CHECK (skor BETWEEN 0 AND 100),
  catatan TEXT,
  dievaluasi_oleh INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS mechanic_evaluations_mechanic_id_idx ON mechanic_evaluations (mechanic_id);
CREATE INDEX IF NOT EXISTS mechanic_evaluations_work_order_id_idx ON mechanic_evaluations (work_order_id);
CREATE INDEX IF NOT EXISTS mechanic_evaluations_dievaluasi_oleh_idx ON mechanic_evaluations (dievaluasi_oleh);

CREATE TABLE IF NOT EXISTS work_order_diagnoses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  work_order_id INTEGER NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
  mekanik_id INTEGER NOT NULL REFERENCES mechanics(id),
  service_category_id INTEGER NOT NULL REFERENCES service_categories(id),
  nama_item TEXT NOT NULL,
  tingkat_kerusakan TEXT NOT NULL CHECK (tingkat_kerusakan IN ('ringan', 'sedang', 'berat')),
  catatan TEXT,
  diinput_oleh INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS work_order_diagnoses_work_order_id_idx ON work_order_diagnoses (work_order_id);
CREATE INDEX IF NOT EXISTS work_order_diagnoses_mekanik_id_idx ON work_order_diagnoses (mekanik_id);
CREATE INDEX IF NOT EXISTS work_order_diagnoses_service_category_id_idx ON work_order_diagnoses (service_category_id);
CREATE INDEX IF NOT EXISTS work_order_diagnoses_diinput_oleh_idx ON work_order_diagnoses (diinput_oleh);

CREATE TABLE IF NOT EXISTS work_order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  work_order_id INTEGER NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
  diagnosis_id INTEGER REFERENCES work_order_diagnoses(id),
  service_category_id INTEGER NOT NULL REFERENCES service_categories(id),
  uraian TEXT NOT NULL,
  harga_jasa REAL NOT NULL DEFAULT 0 CHECK (harga_jasa >= 0),
  harga_part_estimasi REAL CHECK (harga_part_estimasi IS NULL OR harga_part_estimasi >= 0),
  status_harga TEXT NOT NULL DEFAULT 'diketahui' CHECK (status_harga IN ('diketahui', 'belum_diketahui')),
  status_persetujuan TEXT NOT NULL DEFAULT 'menunggu' CHECK (status_persetujuan IN ('menunggu', 'disetujui', 'ditolak')),
  alasan_penolakan TEXT,
  status_kerja TEXT NOT NULL DEFAULT 'antre' CHECK (status_kerja IN ('antre', 'ditugaskan', 'dikerjakan', 'selesai', 'gagal')),
  alasan_gagal TEXT,
  mechanic_id INTEGER REFERENCES mechanics(id),
  diperbarui_oleh INTEGER REFERENCES users(id),
  waktu_mulai TEXT,
  waktu_selesai TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK (status_kerja <> 'gagal' OR (alasan_gagal IS NOT NULL AND length(trim(alasan_gagal)) > 0))
);
CREATE INDEX IF NOT EXISTS work_order_items_work_order_id_idx ON work_order_items (work_order_id);
CREATE INDEX IF NOT EXISTS work_order_items_diagnosis_id_idx ON work_order_items (diagnosis_id);
CREATE INDEX IF NOT EXISTS work_order_items_service_category_id_idx ON work_order_items (service_category_id);
CREATE INDEX IF NOT EXISTS work_order_items_mechanic_id_idx ON work_order_items (mechanic_id);
CREATE INDEX IF NOT EXISTS work_order_items_diperbarui_oleh_idx ON work_order_items (diperbarui_oleh);

CREATE TABLE IF NOT EXISTS mechanic_assignments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  work_order_item_id INTEGER NOT NULL REFERENCES work_order_items(id) ON DELETE CASCADE,
  mechanic_id INTEGER NOT NULL REFERENCES mechanics(id),
  sumber_keputusan TEXT NOT NULL CHECK (sumber_keputusan IN ('REKOMENDASI', 'DITIMPA')),
  peringkat_rekomendasi INTEGER,
  skor_total REAL,
  alasan_skor TEXT NOT NULL,
  alasan_timpa TEXT,
  ditugaskan_oleh INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK (sumber_keputusan <> 'DITIMPA' OR (alasan_timpa IS NOT NULL AND length(trim(alasan_timpa)) > 0))
);
CREATE INDEX IF NOT EXISTS mechanic_assignments_work_order_item_id_idx ON mechanic_assignments (work_order_item_id);
CREATE INDEX IF NOT EXISTS mechanic_assignments_mechanic_id_idx ON mechanic_assignments (mechanic_id);
CREATE INDEX IF NOT EXISTS mechanic_assignments_ditugaskan_oleh_idx ON mechanic_assignments (ditugaskan_oleh);

CREATE TABLE IF NOT EXISTS spare_parts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kode TEXT NOT NULL UNIQUE,
  nama TEXT NOT NULL,
  kategori TEXT NOT NULL,
  satuan TEXT NOT NULL DEFAULT 'buah',
  stok_saat_ini INTEGER NOT NULL DEFAULT 0 CHECK (stok_saat_ini >= 0),
  stok_minimum INTEGER NOT NULL DEFAULT 3 CHECK (stok_minimum >= 0),
  sifat_harga TEXT NOT NULL DEFAULT 'tetap' CHECK (sifat_harga IN ('tetap', 'fluktuatif', 'khusus_owner')),
  harga_satuan REAL CHECK (harga_satuan IS NULL OR harga_satuan >= 0),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS work_order_part_usages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  work_order_item_id INTEGER NOT NULL REFERENCES work_order_items(id) ON DELETE CASCADE,
  spare_part_id INTEGER NOT NULL REFERENCES spare_parts(id),
  qty INTEGER NOT NULL CHECK (qty > 0),
  harga_saat_dipakai REAL NOT NULL DEFAULT 0 CHECK (harga_saat_dipakai >= 0),
  status TEXT NOT NULL DEFAULT 'terpakai' CHECK (status IN ('diambil', 'terpakai', 'batal')),
  dicatat_oleh INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS work_order_part_usages_item_id_idx ON work_order_part_usages (work_order_item_id);
CREATE INDEX IF NOT EXISTS work_order_part_usages_part_id_idx ON work_order_part_usages (spare_part_id);
CREATE INDEX IF NOT EXISTS work_order_part_usages_dicatat_oleh_idx ON work_order_part_usages (dicatat_oleh);

CREATE TABLE IF NOT EXISTS part_purchases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nomor_po TEXT NOT NULL UNIQUE,
  supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
  tanggal TEXT NOT NULL DEFAULT (date('now')),
  total_nilai REAL NOT NULL CHECK (total_nilai > 0),
  metode_bayar TEXT NOT NULL CHECK (metode_bayar IN ('tunai', 'tempo')),
  jatuh_tempo TEXT,
  status_bayar TEXT NOT NULL DEFAULT 'belum_lunas' CHECK (status_bayar IN ('lunas', 'belum_lunas')),
  dicatat_oleh INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK (metode_bayar <> 'tempo' OR jatuh_tempo IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS part_purchases_supplier_id_idx ON part_purchases (supplier_id);
CREATE INDEX IF NOT EXISTS part_purchases_dicatat_oleh_idx ON part_purchases (dicatat_oleh);

CREATE TABLE IF NOT EXISTS part_purchase_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  part_purchase_id INTEGER NOT NULL REFERENCES part_purchases(id) ON DELETE CASCADE,
  spare_part_id INTEGER NOT NULL REFERENCES spare_parts(id),
  qty INTEGER NOT NULL CHECK (qty > 0),
  harga_beli REAL NOT NULL CHECK (harga_beli >= 0)
);
CREATE INDEX IF NOT EXISTS part_purchase_items_purchase_id_idx ON part_purchase_items (part_purchase_id);
CREATE INDEX IF NOT EXISTS part_purchase_items_part_id_idx ON part_purchase_items (spare_part_id);

CREATE TABLE IF NOT EXISTS warranty_claims (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  work_order_asal_id INTEGER NOT NULL REFERENCES work_orders(id),
  work_order_klaim_id INTEGER REFERENCES work_orders(id),
  tanggal_klaim TEXT NOT NULL DEFAULT (date('now')),
  uraian_keluhan TEXT NOT NULL,
  keputusan TEXT NOT NULL DEFAULT 'menunggu' CHECK (keputusan IN ('menunggu', 'disetujui', 'ditolak')),
  catatan TEXT,
  diputus_oleh INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS warranty_claims_wo_asal_idx ON warranty_claims (work_order_asal_id);
CREATE INDEX IF NOT EXISTS warranty_claims_wo_klaim_idx ON warranty_claims (work_order_klaim_id);
CREATE INDEX IF NOT EXISTS warranty_claims_diputus_oleh_idx ON warranty_claims (diputus_oleh);

-- D. KEUANGAN BERSAMA (SATU SUMBER DATA — D-42)
CREATE TABLE IF NOT EXISTS service_invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nomor_invoice TEXT NOT NULL UNIQUE,
  work_order_id INTEGER NOT NULL UNIQUE REFERENCES work_orders(id),
  customer_id INTEGER REFERENCES customers(id),
  tanggal_terbit TEXT NOT NULL DEFAULT (date('now')),
  jatuh_tempo TEXT,
  total_tagihan REAL NOT NULL CHECK (total_tagihan >= 0),
  total_terbayar REAL NOT NULL DEFAULT 0 CHECK (total_terbayar >= 0),
  sisa_piutang REAL NOT NULL DEFAULT 0 CHECK (sisa_piutang >= 0),
  status TEXT NOT NULL DEFAULT 'terbit' CHECK (status IN ('terbit', 'sebagian', 'lunas', 'batal')),
  created_by INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS service_invoices_customer_id_idx ON service_invoices (customer_id);
CREATE INDEX IF NOT EXISTS service_invoices_created_by_idx ON service_invoices (created_by);
CREATE INDEX IF NOT EXISTS service_invoices_status_open_idx ON service_invoices (status) WHERE status IN ('terbit', 'sebagian');

CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  work_order_id INTEGER REFERENCES work_orders(id),
  service_invoice_id INTEGER REFERENCES service_invoices(id),
  jenis TEXT NOT NULL CHECK (jenis IN ('dp_servis', 'pelunasan_servis', 'lainnya')),
  nominal REAL NOT NULL CHECK (nominal > 0),
  metode TEXT NOT NULL CHECK (metode IN ('tunai', 'transfer')),
  rekening_tujuan TEXT,
  tanggal TEXT NOT NULL DEFAULT (date('now')),
  dicatat_oleh INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS payments_work_order_id_idx ON payments (work_order_id);
CREATE INDEX IF NOT EXISTS payments_service_invoice_id_idx ON payments (service_invoice_id);
CREATE INDEX IF NOT EXISTS payments_dicatat_oleh_idx ON payments (dicatat_oleh);

CREATE TABLE IF NOT EXISTS supplier_payables (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  part_purchase_id INTEGER NOT NULL UNIQUE REFERENCES part_purchases(id),
  supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
  nominal_awal REAL NOT NULL CHECK (nominal_awal > 0),
  sisa_hutang REAL NOT NULL CHECK (sisa_hutang >= 0),
  jatuh_tempo TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'terbuka' CHECK (status IN ('terbuka', 'sebagian', 'lunas')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS supplier_payables_supplier_id_idx ON supplier_payables (supplier_id);

CREATE TABLE IF NOT EXISTS bank_reconciliations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tanggal_mutasi TEXT NOT NULL,
  rekening TEXT NOT NULL,
  keterangan TEXT NOT NULL,
  nominal_mutasi REAL NOT NULL,
  payment_id INTEGER REFERENCES payments(id),
  selisih REAL NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'selisih_terbuka' CHECK (status IN ('cocok', 'selisih_terbuka', 'selesai')),
  dicatat_oleh INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS bank_reconciliations_payment_id_idx ON bank_reconciliations (payment_id);
CREATE INDEX IF NOT EXISTS bank_reconciliations_dicatat_oleh_idx ON bank_reconciliations (dicatat_oleh);

CREATE TABLE IF NOT EXISTS accounting_periods (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  periode TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'terbuka' CHECK (status IN ('terbuka', 'ditutup')),
  selisih_terbuka_saat_tutup INTEGER NOT NULL DEFAULT 0,
  ditutup_oleh INTEGER REFERENCES users(id),
  ditutup_pada TEXT,
  CHECK (status <> 'ditutup' OR selisih_terbuka_saat_tutup = 0)
);

-- E. TAHAP 2: SHOWROOM OPERASIONAL (UC-03, UC-09/10 D-50, UC-11, UC-12, UC-42)
CREATE TABLE IF NOT EXISTS vehicle_location_histories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_stock_id INTEGER NOT NULL REFERENCES vehicle_stocks(id) ON DELETE CASCADE,
  from_location_id INTEGER REFERENCES locations(id),
  to_location_id INTEGER NOT NULL REFERENCES locations(id),
  tanggal_pindah TEXT NOT NULL DEFAULT (date('now')),
  catatan TEXT,
  dipindah_oleh INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS vehicle_location_histories_stock_idx ON vehicle_location_histories (vehicle_stock_id);
CREATE INDEX IF NOT EXISTS vehicle_location_histories_from_idx ON vehicle_location_histories (from_location_id);
CREATE INDEX IF NOT EXISTS vehicle_location_histories_to_idx ON vehicle_location_histories (to_location_id);
CREATE INDEX IF NOT EXISTS vehicle_location_histories_user_idx ON vehicle_location_histories (dipindah_oleh);

CREATE TABLE IF NOT EXISTS vehicle_negotiations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_stock_id INTEGER NOT NULL REFERENCES vehicle_stocks(id) ON DELETE CASCADE,
  customer_id INTEGER REFERENCES customers(id),
  nama_penawar TEXT NOT NULL,
  harga_tertera REAL CHECK (harga_tertera IS NULL OR harga_tertera >= 0),
  harga_kesepakatan REAL NOT NULL CHECK (harga_kesepakatan > 0),
  status TEXT NOT NULL DEFAULT 'sepakat' CHECK (status IN ('sepakat', 'batal')),
  rujukan_persetujuan_owner TEXT,
  catatan TEXT,
  diinput_oleh INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK (status <> 'sepakat' OR (rujukan_persetujuan_owner IS NOT NULL AND length(trim(rujukan_persetujuan_owner)) > 0))
);
CREATE INDEX IF NOT EXISTS vehicle_negotiations_stock_idx ON vehicle_negotiations (vehicle_stock_id);
CREATE INDEX IF NOT EXISTS vehicle_negotiations_customer_idx ON vehicle_negotiations (customer_id);
CREATE INDEX IF NOT EXISTS vehicle_negotiations_user_idx ON vehicle_negotiations (diinput_oleh);

CREATE TABLE IF NOT EXISTS vehicle_bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_stock_id INTEGER NOT NULL REFERENCES vehicle_stocks(id) ON DELETE CASCADE,
  customer_id INTEGER REFERENCES customers(id),
  nama_pembeli TEXT NOT NULL,
  nominal_booking REAL NOT NULL CHECK (nominal_booking > 0),
  metode_bayar TEXT NOT NULL DEFAULT 'transfer' CHECK (metode_bayar IN ('tunai', 'transfer')),
  pemegang_dana TEXT NOT NULL,
  syarat_refund TEXT NOT NULL,
  berlaku_sampai TEXT,
  status TEXT NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif', 'lanjut_transaksi', 'dibatalkan_refund', 'dibatalkan_hangus')),
  catatan TEXT,
  dicatat_oleh INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS vehicle_bookings_stock_idx ON vehicle_bookings (vehicle_stock_id);
CREATE INDEX IF NOT EXISTS vehicle_bookings_customer_idx ON vehicle_bookings (customer_id);
CREATE INDEX IF NOT EXISTS vehicle_bookings_user_idx ON vehicle_bookings (dicatat_oleh);

CREATE TABLE IF NOT EXISTS credit_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_stock_id INTEGER NOT NULL REFERENCES vehicle_stocks(id) ON DELETE CASCADE,
  customer_id INTEGER REFERENCES customers(id),
  nama_pemohon TEXT NOT NULL,
  leasing_nama TEXT NOT NULL,
  dp_nominal REAL NOT NULL DEFAULT 0 CHECK (dp_nominal >= 0),
  tenor_bulan INTEGER NOT NULL CHECK (tenor_bulan > 0),
  estimasi_cicilan REAL CHECK (estimasi_cicilan IS NULL OR estimasi_cicilan >= 0),
  status TEXT NOT NULL DEFAULT 'diajukan' CHECK (status IN ('diajukan', 'survei', 'disetujui', 'ditolak', 'cair')),
  catatan TEXT,
  dicatat_oleh INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS credit_applications_stock_idx ON credit_applications (vehicle_stock_id);
CREATE INDEX IF NOT EXISTS credit_applications_customer_idx ON credit_applications (customer_id);
CREATE INDEX IF NOT EXISTS credit_applications_user_idx ON credit_applications (dicatat_oleh);

CREATE TABLE IF NOT EXISTS vehicle_handovers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_stock_id INTEGER NOT NULL REFERENCES vehicle_stocks(id) ON DELETE CASCADE,
  customer_id INTEGER REFERENCES customers(id),
  penerima_nama TEXT NOT NULL,
  cara_serah_terima TEXT NOT NULL CHECK (cara_serah_terima IN ('diambil_sendiri', 'diantar_towing')),
  cek_stnk INTEGER NOT NULL DEFAULT 1 CHECK (cek_stnk IN (0, 1)),
  cek_bpkb INTEGER NOT NULL DEFAULT 1 CHECK (cek_bpkb IN (0, 1)),
  cek_kunci_cadangan INTEGER NOT NULL DEFAULT 1 CHECK (cek_kunci_cadangan IN (0, 1)),
  tanggal_serah TEXT NOT NULL DEFAULT (date('now')),
  catatan TEXT,
  diserahkan_oleh INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS vehicle_handovers_stock_idx ON vehicle_handovers (vehicle_stock_id);
CREATE INDEX IF NOT EXISTS vehicle_handovers_customer_idx ON vehicle_handovers (customer_id);
CREATE INDEX IF NOT EXISTS vehicle_handovers_user_idx ON vehicle_handovers (diserahkan_oleh);
CREATE INDEX IF NOT EXISTS accounting_periods_ditutup_oleh_idx ON accounting_periods (ditutup_oleh);

-- =====================================================================
-- 9. PORTAL PELANGGAN BENGKEL (BOOKING ONLINE)
-- =====================================================================
CREATE TABLE IF NOT EXISTS service_bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kode_booking TEXT NOT NULL UNIQUE,
  nama_pelanggan TEXT NOT NULL,
  telepon TEXT NOT NULL,
  nomor_polisi TEXT NOT NULL,
  merek_tipe TEXT NOT NULL,
  tahun INTEGER,
  service_category_id INTEGER REFERENCES service_categories(id),
  tanggal_kunjungan TEXT NOT NULL,
  jam_kunjungan TEXT NOT NULL DEFAULT 'pagi' CHECK (jam_kunjungan IN ('pagi', 'siang', 'sore')),
  keluhan TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu', 'dikonfirmasi', 'masuk_wo', 'batal')),
  work_order_id INTEGER REFERENCES work_orders(id),
  diproses_oleh INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS service_bookings_category_idx ON service_bookings (service_category_id);
CREATE INDEX IF NOT EXISTS service_bookings_wo_idx ON service_bookings (work_order_id);
CREATE INDEX IF NOT EXISTS service_bookings_user_idx ON service_bookings (diproses_oleh);
CREATE INDEX IF NOT EXISTS service_bookings_status_tgl_idx ON service_bookings (status, tanggal_kunjungan);
