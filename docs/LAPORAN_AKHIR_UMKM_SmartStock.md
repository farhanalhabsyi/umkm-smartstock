# LAPORAN AKHIR PROYEK PENGEMBANGAN WEB FULL-STACK

## **UMKM SmartStock: Sistem Informasi Manajemen Stok Barang Multi-UMKM Berbasis Web**

**Diajukan untuk Memenuhi Tugas Kelompok (TK-01)**  
**Mata Kuliah: Pemrograman Web 2**

| Informasi Proyek | Keterangan |
| :--- | :--- |
| **Nama Aplikasi** | **UMKM SmartStock** |
| **Pengembang** | M Farhan Alhabsyi (NPM: `22312084`) |
| **Akun GitHub** | `@farhanalhabsyi` |
| **URL Website Live** | https://umkm-smartstock.vercel.app/ |
| **URL Repository GitHub** | https://github.com/farhanalhabsyi/umkm-smartstock |
| **Tanggal Penyusunan** | Desember 2026 |

---

## PERNYATAAN KEASLIAN KARYA

Saya yang bertanda tangan di bawah ini menyatakan bahwa aplikasi **UMKM SmartStock** beserta laporan akhir ini merupakan hasil pengerjaan secara mandiri/kelompok yang asli, diimplementasikan secara nyata pada repositori GitHub publik dan layanan cloud production, serta dapat dipertanggungjawabkan secara teknis pada sesi sidang demonstrasi langsung.

- **Nama / NPM:** M Farhan Alhabsyi / `22312084`
- **Tanda Tangan:** `_________________________`

---

# BAB I: PENDAHULUAN

### 1.1 Latar Belakang Studi Kasus & Urgensi Solusi Web
Pelaku Usaha Mikro, Kecil, dan Menengah (UMKM) — khususnya toko kelontong dan sembako — memegang peranan vital dalam perekonomian lokal. Namun, sebagian besar operasional pencatatan stok barang di tingkat UMKM masih dilakukan secara manual menggunakan buku tulis. Metode manual tersebut menimbulkan berbagai risiko operasional:
1. **Ketidaksesuaian Stok Fisik dan Catatan**: Transaksi barang masuk dan keluar yang tidak tercatat langsung memicu selisih stok.
2. **Kehabisan Stok Mendadak (*Stockout*)**: Tidak adanya peringatan otomatis ketika jumlah barang mendekati batas aman membuat pemilik terlambat melakukan pembelian ulang (*restock*).
3. **Keterbatasan Evaluasi Bisnis**: Pemilik kesulitan menghitung total modal tertahan, potensi pendapatan, estimasi margin keuntungan, dan produk prioritas restock secara cepat.

Oleh karena itu, dibangun **UMKM SmartStock**, aplikasi web *full-stack* multi-UMKM yang dapat diakses langsung melalui peramban desktop maupun smartphone tanpa instalasi aplikasi tambahan.

### 1.2 Rumusan Masalah
1. Bagaimana merancang basis data relasional ternormalisasi (3NF) yang mendukung isolasi data antar-usaha (*multi-tenant*) secara aman?
2. Bagaimana membangun RESTful API dengan autentikasi token JWT, verifikasi email OTP, validasi server-side, dan transaksi basis data atomik untuk mencegah stok negatif atau data korup?
3. Bagaimana menyediakan antarmuka web modern responsif berbasis Tailwind CSS yang menampilkan visualisasi analitik stok, pencarian *debounced*, mode Light/Dark, serta ekspor laporan (CSV, Excel, PDF)?

### 1.3 Tujuan Pengembangan Aplikasi
1. Menyediakan sistem pendaftaran & login multi-UMKM yang aman dengan verifikasi OTP 6 digit melalui layanan SMTP Email.
2. Menyediakan pengelolaan katalog produk (termasuk kode produk otomatis `PRD-001`, arsip/*soft-delete*, dan pemulihan) serta manajemen kategori.
3. Mencatat pergerakan stok masuk (`MASUK`) dan keluar (`KELUAR`) secara atomik lengkap dengan buku besar riwayat (*audit trail*).
4. Menyajikan dashboard eksekutif, daftar belanja restock otomatis, dan fitur ekspor laporan CSV, Excel (`.xlsx`), serta Cetak PDF.

### 1.4 Profil Pengembang & Matriks Tanggung Jawab

| No | Nama Lengkap | NPM | Peran | GitHub | Tanggung Jawab Utama |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | **M Farhan Alhabsyi** | `22312084` | Full-Stack Developer & Project Lead | `@farhanalhabsyi` | Perancangan ERD & Prisma ORM, Backend REST API Express 5, Keamanan JWT & OTP SMTP, Frontend React + Tailwind CSS v4, Pengujian, Dokumentasi, dan Deployment Vercel + TiDB Cloud |

---

# BAB II: ANALISIS & PERANCANGAN SISTEM

### 2.1 Analisis Proses Bisnis (*Flowchart* Sistem)

```mermaid
flowchart TD
    A["Buka https://umkm-smartstock.vercel.app"] --> B{"Sudah Memiliki Akun?"}
    B -- Belum --> C["Form Registrasi Akun + Profil Usaha"]
    C --> D["Kirim OTP 6 Digit via SMTP Email (Nodemailer)"]
    D --> E["Verifikasi OTP & Buat 4 Kategori Default"]
    E --> F["Login Email & Password"]
    B -- Sudah --> F
    F --> G["Terbitkan JWT Bearer Token (HS256)"]
    G --> H["Dashboard Eksekutif (Isolasi per businessId)"]
    H --> I["CRUD Kategori & Produk (Auto-Code PRD-001 / Arsip)"]
    H --> J["Catat Stok MASUK / KELUAR (prisma.$transaction)"]
    J --> K["Update Stok + Rekam Audit Trail StockMovement"]
    K --> L["Peringatan Stok Menipis & Daftar Belanja Restock"]
    L --> M["Ekspor Laporan CSV / Excel (.xlsx) / Cetak PDF"]
```

### 2.2 Analisis Kebutuhan Sistem

#### 2.2.1 Kebutuhan Fungsional (10 Fitur Utama)
1. **FR-01 — Registrasi & Verifikasi OTP Email**: Pendaftaran akun + usaha baru dengan kode OTP 6 digit (berlaku 5 menit, cooldown kirim ulang 60 detik) dan pembuatan 4 kategori default otomatis.
2. **FR-02 — Login JWT & Isolasi Multi-Tenant**: Autentikasi stateless berbasis JWT (`HS256`) dengan opsi *Ingat saya* dan pemisahan data ketat per `businessId`.
3. **FR-03 — Lupa & Reset Password via OTP**: Pemulihan kata sandi secara aman melalui OTP `PASSWORD_RESET` yang dikirim ke email pengguna.
4. **FR-04 — Dashboard Eksekutif & Grafik SVG**: Menampilkan Potensi Penjualan, Nilai Modal, Estimasi Laba Kotor, Grafik Tren Stok 7 Hari, Donut Kesehatan Stok, Top 5 Produk, dan Prioritas Restock.
5. **FR-05 — Manajemen Kategori (CRUD)**: Tambah, ubah, cari (*debounced*), urutkan, dan hapus kategori dengan proteksi apabila kategori masih dipakai oleh produk.
6. **FR-06 — Manajemen Produk & Kode Otomatis**: Penomoran otomatis berurutan per toko (`PRD-001`, `PRD-002`, dst.) melalui `GET /api/products/next-code`, *live margin preview*, dan audit trail otomatis bila stok diubah lewat Edit Produk.
7. **FR-07 — Arsip Produk (*Soft Delete*)**: Mengarsipkan produk (`aktif = false`), melihat daftar arsip, memulihkan (`PATCH /:id/restore`), dan menghapus permanen dengan modal konfirmasi.
8. **FR-08 — Pencatatan Stok Masuk/Keluar Atomik**: Mutasi stok `MASUK` dan `KELUAR` menggunakan `prisma.$transaction` dengan simulasi stok sebelum → sesudah dan proteksi stok negatif.
9. **FR-09 — Pusat Laporan & Ekspor Multi-Format**: Daftar belanja restock otomatis (saran beli & estimasi modal), rekap valuasi kategori, ekspor CSV, Excel (`.xlsx`), serta Cetak PDF (`@media print`).
10. **FR-10 — Pengaturan Profil, Password & Tema**: Edit profil usaha, ubah password dengan indikator kekuatan, serta *Light/Dark Mode Switcher* tersimpan di `localStorage`.

#### 2.2.2 Kebutuhan Non-Fungsional
- **Keamanan**: Hashing password `bcryptjs`, JWT `HS256`, `express-rate-limit` + `trust proxy`, CORS whitelist ketat, sanitasi HTML email (`escapeHtml`), dan proteksi berkas `.env`.
- **Performa**: Eager loading Prisma (`include`) untuk mencegah *N+1 Query Problem*, *Debounced Search* (350ms), pagination 15 baris/halaman, dan dynamic `import("exceljs")` untuk menjaga ukuran bundle awal.
- **Responsivitas**: Tata letak *mobile-first* Tailwind CSS v4 (non-Bootstrap), nyaman diakses pada layar smartphone `375px` tanpa *horizontal scrollbar*.

### 2.3 Perancangan Basis Data (ERD Ternormalisasi 3NF)
Skema basis data terdiri dari **6 tabel berelasi** (`User`, `Business`, `EmailOtp`, `Category`, `Product`, `StockMovement`) yang memenuhi normalisasi 3NF dengan integritas referensial `Foreign Key` (`onDelete: Restrict`) dan *composite unique constraint* (`@@unique([businessId, nama])` pada `Category` serta `@@unique([businessId, kode])` pada `Product`). Diagram ERD lengkap tersedia di [`docs/PRD_UMKM_SmartStock.md`](PRD_UMKM_SmartStock.md).

### 2.4 Arsitektur Sistem & Spesifikasi RESTful API
- **Frontend**: Single Page Application (React 19 + Vite 8 + Tailwind CSS v4) di-host di Vercel.
- **Backend**: RESTful API (Node.js + Express 5 + Prisma ORM 6) sebagai Serverless Function di Vercel (`/api/*`).
- **Database**: TiDB Cloud (MySQL-compatible) dengan koneksi TLS (`sslaccept=strict`).
- **API Eksternal**: Layanan SMTP Email via Nodemailer untuk OTP Registrasi dan Reset Password.
- **Daftar Endpoint**: 24 endpoint terkelompok dalam 4 modul (`/api/auth`, `/api/categories`, `/api/products`, `/api/stock`) yang terdokumentasi penuh di [`postman_collection.json`](../postman_collection.json).

### 2.5 Perancangan Antarmuka Pengguna (7 Halaman Utama)
Antarmuka terdiri atas 7 layar utama dengan desain *Executive SaaS* yang mendukung mode **Dark** (default) dan **Light**:
1. Halaman Autentikasi (`Auth.jsx`: Login, Daftar, Verifikasi OTP, Lupa/Reset Password).
2. Halaman Dashboard (`DashboardPage.jsx`).
3. Halaman Produk & Arsip (`ProductsPage.jsx`).
4. Halaman Kategori (`CategoriesPage.jsx`).
5. Halaman Riwayat Pergerakan Stok (`StockHistoryPage.jsx`).
6. Halaman Pusat Laporan & Perencanaan Restock (`ReportsPage.jsx`).
7. Halaman Pengaturan Akun & Usaha (`SettingsPage.jsx`).

---

# BAB III: IMPLEMENTASI SISTEM & KODE PROGRAM

### 3.1 Struktur Direktori Proyek & Stack Teknologi
Struktur proyek dipisahkan secara bersih menjadi `backend/` (Express 5 + Prisma 6 + `tests/`), `frontend/` (React 19 + Vite 8 + Tailwind CSS v4 + komponen modular), dan `docs/` (PRD, UAT, Laporan).

### 3.2 Konfigurasi Lingkungan (`.env`) & Koneksi Cloud Database
Variabel rahasia (`DATABASE_URL`, `JWT_SECRET`, `SMTP_*`) disimpan pada berkas `.env` lokal (diabaikan oleh `.gitignore`) dan pada *Environment Variables* dashboard Vercel. Template variabel tersedia secara aman di `.env.example`, `backend/.env.example`, dan `frontend/.env.example`.

### 3.3 Implementasi Schema Prisma & Seeder
Model basis data didefinisikan pada `backend/prisma/schema.prisma`. Untuk mempermudah pengujian oleh Dosen dan kelompok mitra, disediakan skrip seeder idempoten pada `backend/prisma/seed.js` (`npm run seed`) yang otomatis menyiapkan akun demo `demo@smartstock.test` lengkap dengan usaha, 4 kategori, 8 produk sampel, dan 6 riwayat pergerakan stok.

### 3.4 Implementasi RESTful API, Validasi, Transaksi Atomik & Auto-Code
- **Transaksi Atomik (`backend/routes/stockRoutes.js`)**: Setiap pencatatan `MASUK` atau `KELUAR` dibungkus dalam `prisma.$transaction` dengan pemeriksaan atomik `stok: { gte: qty }` pada transaksi `KELUAR` sehingga mustahil terjadi stok negatif akibat *race condition*.
- **Kode Produk Otomatis (`backend/routes/productRoutes.js`)**: Fungsi `getNextProductNumber()` membaca kode tertinggi berpola `PRD-XXX` per `businessId` dan menghasilkan kode berikutnya (`PRD-001`, `PRD-002`, dst.) secara otomatis, dengan dukungan override manual dan retry otomatis saat terjadi konflik kode (`P2002`).
- **Audit Trail Edit Stok**: Ketika nilai `stok` diubah lewat `PUT /api/products/:id`, backend otomatis mencatat selisihnya sebagai `StockMovement` di dalam transaksi yang sama.

### 3.5 Implementasi Antarmuka Modern, Debounced Search & Light/Dark Switcher
- **Tailwind CSS v4** digunakan penuh tanpa Bootstrap.
- **Debounced Live Search (`frontend/src/utils/useDebouncedValue.js`)**: Input pencarian pada halaman Produk, Kategori, dan Riwayat Stok menggunakan jeda `350ms` agar penyaringan berjalan halus tanpa membebani render.
- **Light/Dark Mode Switcher (`App.jsx`, `Sidebar.jsx`, `index.css`)**: Tombol pengubah tema di header atas menyimpan preferensi ke `localStorage` (`smartstock_theme`) dan mengubah atribut `data-theme` secara instan.

### 3.6 Implementasi Integrasi API Eksternal (SMTP Email)
Modul `backend/lib/mailer.js` mengintegrasikan **Nodemailer SMTP** untuk mengirim email HTML terformat rapi (dengan sanitasi `escapeHtml`) berisi kode OTP 6 digit saat registrasi akun baru, kirim ulang OTP, maupun permintaan reset password.

---

# BAB IV: HASIL PENGUJIAN & EVALUASI SISTEM

### 4.1 Lingkungan Pengujian
- **URL Live Production:** https://umkm-smartstock.vercel.app/
- **Database Cloud:** TiDB Cloud (`smartstock_db`, TLS aktif)
- **Akun Demo Pengujian:** `demo@smartstock.test` / `SmartStock123!`
- **Automated Integration Tests (`npm --prefix backend test`):** **5/5 lulus (100% Pass)** meliputi helper OTP, Health Check API, proteksi HTTP `401` tanpa token, validasi login, dan validasi format OTP reset password.

### 4.2 Hasil Pengujian Fungsional Internal (*Black Box Testing*)

| No | Modul / Fitur | Skenario Pengujian | Data Uji | Hasil yang Diharapkan | Status | Bukti Screenshot |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| **1** | **Login Sukses** | Login menggunakan akun demo aktif | `demo@smartstock.test` / `SmartStock123!` | Berhasil masuk ke Dashboard, JWT tersimpan di storage browser | 🟢 Lolos | *Gambar 4.1: Dashboard & Storage Token* |
| **2** | **Login Gagal** | Memasukkan password yang salah | `demo@smartstock.test` / `salah123` | Muncul peringatan merah `Email atau password salah.` | 🟢 Lolos | *Gambar 4.2: Pesan Error Login* |
| **3** | **Proteksi Rute & API** | Akses `/api/products` tanpa Bearer Token & buka web di mode Incognito | Tanpa header `Authorization` | API mengembalikan HTTP `401`; UI meminta login | 🟢 Lolos | *Gambar 4.3: Penolakan Akses Tanpa Token* |
| **4** | **CRUD Tambah Produk** | Tambah produk baru dengan kode otomatis `PRD-009` | Nama, Harga Beli/Jual, Kategori valid | Kode otomatis terisi, produk langsung tampil di katalog tanpa reload | 🟢 Lolos | *Gambar 4.4: Form & Katalog Produk Baru* |
| **5** | **Validasi Input Kosong** | Submit form tambah produk / login dengan kolom wajib kosong | Field kosong | Request ditolak dengan pesan error validasi jelas berbahasa Indonesia | 🟢 Lolos | *Gambar 4.5: Validasi Form & Tab Network* |
| **6** | **CRUD Ubah Produk + Audit Trail** | Edit harga dan stok produk lama | Ubah stok `24 -> 26` | Produk terbarui & selisih `+2` otomatis masuk Riwayat Stok | 🟢 Lolos | *Gambar 4.6: Edit Produk & Riwayat Audit* |
| **7** | **Soft Delete (Arsip) & Pulihkan** | Klik Arsipkan pada produk, cek tab Arsip, lalu Pulihkan | Konfirmasi modal Arsip | Modal konfirmasi muncul, produk pindah ke Arsip (`aktif=false`), dapat dipulihkan | 🟢 Lolos | *Gambar 4.7: Modal Konfirmasi & Tab Arsip* |
| **8** | **REST API via Postman** | Import `postman_collection.json`, jalankan Login & `GET /api/products` | Bearer Token dari Login | Respon JSON HTTP `200 OK` berisi data nyata dari TiDB Cloud | 🟢 Lolos | *Gambar 4.8: Pengujian Postman 200 OK* |
| **9** | **API Eksternal (SMTP Email)** | Uji fitur Lupa Password / Registrasi akun baru | Email aktif | Email berisi OTP 6 digit berhasil terkirim via SMTP Nodemailer | 🟢 Lolos | *Gambar 4.9: Email OTP Masuk di Inbox* |
| **10** | **Logout & Ganti Tema** | Uji tombol Light/Dark Mode lalu klik tombol Keluar | Klik toggle tema & Keluar | Tema berubah & tersimpan; klik Keluar menghapus token dan kembali ke layar Login | 🟢 Lolos | *Gambar 4.10: Mode Light/Dark & Logout* |

### 4.3 Hasil Pengujian Penerimaan Pengguna (UAT Silang)
Pengujian independen oleh kelompok mitra menggunakan lembar standar [`docs/LEMBAR_UAT_SILANG.md`](LEMBAR_UAT_SILANG.md). *(Lampirkan hasil isian & tanda tangan penguji mitra sebelum pengumpulan PDF final pasca-presentasi).*

### 4.4 Pengujian Kinerja & Responsivitas

| No | Parameter Uji | Alat / Cara Uji | Target Kelulusan | Hasil Aktual | Bukti Screenshot |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **Responsivitas HP (375px)** | Chrome DevTools Device Mode (iPhone SE `375px`) | Rapi, tanpa *horizontal scrollbar*, navigasi mobile aktif | 🟢 Lolos (MobileNav grid 2-3 kolom rapi) | *Gambar 4.11: Tampilan Mobile 375px* |
| **2** | **Audit Google Lighthouse** | Chrome DevTools tab Lighthouse pada URL live | Performance ≥ 70, Accessibility ≥ 80 | `[Isi skor Lighthouse saat uji akhir]` | *Gambar 4.12: Skor Google Lighthouse* |
| **3** | **Proteksi Berkas `.env`** | Akses `https://umkm-smartstock.vercel.app/.env` | HTTP `404 Not Found` atau `403 Forbidden` | 🟢 Lolos (`.env` tidak ada di publik/repo) | *Gambar 4.13: Respon 404/403 pada `/.env`* |
| **4** | **Pencegahan Double Submit** | Klik tombol Simpan / Catat Stok berulang kali cepat | Tombol otomatis `disabled` & status memproses | 🟢 Lolos (`saving` / `stockSaving` menonaktifkan tombol) | *Gambar 4.14: State Loading Tombol* |

### 4.5 Pengujian Keamanan Sistem
1. **Proteksi Kredensial**: Berkas `.env` diabaikan oleh `.gitignore` dan seluruh rahasia produksi disimpan pada *Environment Variables* terenkripsi di Vercel.
2. **Isolasi Multi-Tenant**: Setiap query `Category`, `Product`, dan `StockMovement` menyaring `businessId: req.user.businessId` dari JWT terverifikasi sehingga pengguna toko A tidak dapat membaca atau memodifikasi data toko B.
3. **Rate Limiting**: Endpoint `/register`, `/verify-email`, `/resend-otp`, dan `/login` dilindungi `express-rate-limit` dengan `app.set("trust proxy", 1)` untuk lingkungan serverless Vercel.

### 4.6 Catatan Evaluasi & Hasil Diskusi Sesi Sidang Presentasi
*(Bagian ini diisi setelah sesi presentasi 21–31 Desember 2026 dengan mencatat seluruh masukan Dosen/Asisten dan tindak lanjut perbaikannya.)*

---

# BAB V: PENUTUP

### 5.1 Kesimpulan Capaian Proyek
1. Aplikasi **UMKM SmartStock** berhasil dibangun secara utuh berbasis arsitektur *full-stack* modern (React 19 + Vite 8 + Tailwind CSS v4 dan Node.js + Express 5 + Prisma 6 + TiDB Cloud) serta berjalan stabil secara daring di https://umkm-smartstock.vercel.app/.
2. Seluruh fitur inti (autentikasi JWT + OTP Email, isolasi multi-UMKM, CRUD produk & kategori, kode produk otomatis `PRD-001`, transaksi stok atomik dengan audit trail, dashboard eksekutif SVG, pusat laporan & restock planner, serta ekspor CSV/Excel/PDF) dan fitur bonus (*Debounced Search*, *Database Transaction*, serta *Light/Dark Mode Switcher*) berjalan dengan baik.
3. Seluruh pengujian otomatis backend (`5/5` pass), linting frontend (`eslint`), dan production build (`vite build`) lulus tanpa error.

### 5.2 Kendala Teknis & Solusi Penanganan
1. **Koneksi TLS TiDB Cloud & Konfigurasi Proxy Vercel**:
   - *Masalah*: Koneksi database cloud membutuhkan SSL ketat (`sslaccept=strict`) dan rate-limiter Express membutuhkan konfigurasi proxy di balik Vercel.
   - *Solusi*: Menambahkan parameter `?sslaccept=strict` pada `DATABASE_URL` serta mengaktifkan `app.set("trust proxy", 1)` di `backend/server.js`.
2. **Ukuran Bundle Ekspor Excel**:
   - *Masalah*: Library `exceljs` berukuran besar jika dimuat langsung pada halaman awal.
   - *Solusi*: Menggunakan *dynamic import* (`await import("exceljs")`) di `frontend/src/utils/exportReports.js` sehingga modul Excel hanya diunduh ketika pengguna menekan tombol Ekspor Excel.
3. **Konsistensi Kode Produk & Histori Stok saat Edit**:
   - *Masalah*: Input kode produk manual rawan duplikat dan pengubahan stok langsung di form Edit Produk sebelumnya tidak tercatat di riwayat.
   - *Solusi*: Menambahkan generator kode sekuensial otomatis (`PRD-001`) per bisnis dengan mekanisme retry `P2002`, serta pencatatan audit trail otomatis ke `StockMovement` dalam `prisma.$transaction`.

### 5.3 Saran Pengembangan Sistem Lanjutan
1. Menambahkan manajemen multi-pengguna (peran *Owner* dan *Kasir*) dalam satu entitas bisnis yang sama.
2. Integrasi pemindaian *barcode* produk berbasis kamera smartphone untuk mempercepat pencatatan barang masuk dan keluar.
3. Penambahan notifikasi pengingat stok menipis otomatis via WhatsApp Gateway atau ringkasan email harian terjadwal.

---

# DAFTAR PUSTAKA

1. **Express.js.** (2025). *Express 5 Routing, Middleware, and Security Best Practices*. https://expressjs.com/
2. **Prisma Data, Inc.** (2025). *Prisma ORM Documentation: Schema, Transactions, and Seeding*. https://www.prisma.io/docs
3. **React Team.** (2025). *React 19 Official Documentation*. https://react.dev/
4. **Tailwind Labs Inc.** (2025). *Tailwind CSS v4 Documentation*. https://tailwindcss.com/docs
5. **TiDB Cloud.** (2025). *Connecting to TiDB Cloud Serverless with Prisma & TLS*. https://docs.pingcap.com/tidbcloud/
6. **Vercel Inc.** (2025). *Deploying Full-Stack Applications on Vercel*. https://vercel.com/docs

---

# LAMPIRAN WAJIB

### Lampiran 1: Tautan Repositori GitHub Publik & URL Live Deployment
- **Repository GitHub (Public):** https://github.com/farhanalhabsyi/umkm-smartstock
- **URL Website Live (HTTPS):** https://umkm-smartstock.vercel.app/
- **Dokumen PRD Lengkap:** https://github.com/farhanalhabsyi/umkm-smartstock/blob/main/docs/PRD_UMKM_SmartStock.md

### Lampiran 2: Dokumentasi Postman Collection v2.1
Koleksi lengkap 24 endpoint REST API diekspor pada berkas [`postman_collection.json`](../postman_collection.json) di direktori root repositori, dilengkapi variable `{{base_url}}`, `{{token}}` (tersimpan otomatis saat Login), `{{category_id}}`, dan `{{product_id}}`.

### Lampiran 3: Matriks Kontribusi Pengembang
Salinan lengkap matriks tanggung jawab dan pemetaan modul tersedia pada berkas [`CONTRIBUTIONS.md`](../CONTRIBUTIONS.md) di direktori root repositori.

### Lampiran 4: Log Commit GitHub (Bukti Forensik Pengerjaan)

```text
0472ab0 | 2026-12-14 | Farhanalh1 | Add TK-01 deliverables: PRD, Postman collection, seeder, env templates, and docs
945897a | 2026-12-02 | Farhanalh1 | Add automatic sequential product code generation (PRD-001) per business with manual override
9e9b6c0 | 2026-12-02 | Farhanalh1 | Polish Auth UI, add custom ConfirmModal, FloatingToast with auto-dismiss, print stylesheet, and update README
1a9106d | 2026-12-02 | Farhanalh1 | Add Reports & Restock Planner page, sidebar low-stock badge, and clarify top category label
9c81c8d | 2026-12-02 | Farhanalh1 | Redesign Categories, Stock History, Settings, Sidebar, and alerts to unified executive SaaS premium UI
0cd04cc | 2026-12-02 | Farhanalh1 | Redesign Products tab with executive catalog hero, live KPI strip, SVG icons, status pills, margin preview, and stock micro-bars
d2caf6d | 2026-12-02 | Farhanalh1 | Redesign Dashboard with executive hero valuation banner, interactive 7-day SVG chart, donut health gauge, and timeline
72ad79d | 2026-12-02 | Farhanalh1 | Improve Settings tab with account summary card, password visibility toggle, strength and match indicators
e845896 | 2026-12-02 | Farhanalh1 | Improve Stock History tab with live stock preview, filtered summary cards, date presets, and consistent styling
dabc59f | 2026-12-02 | Farhanalh1 | Improve Categories tab UI with per-category stats, search, low-stock badges, and smart delete guard
c6e6b97 | 2026-12-02 | Farhanalh1 | Improve Products tab UI with cleaner button hierarchy, category/sort filters, margin display, and quick restock
641dc1c | 2026-12-02 | Farhanalh1 | Enhance dashboard with quick actions, profit margin, category distribution, recent stock activity, and restock shortcut
9422334 | 2026-12-01 | Farhanalh1 | Refactor frontend into modular components, add stock edit audit trail, pagination, remember-me, and backend tests
d6dd508 | 2026-12-01 | Farhanalh1 | Add OTP reset/resend, stock filters & export, category CRUD, profile settings, and dynamic ExcelJS
ab467ce | 2026-12-01 | Farhanalh1 | Move stock movement form and history to sidebar menu with multi-store state reset
```
