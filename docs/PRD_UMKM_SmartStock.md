# PRODUCT REQUIREMENTS DOCUMENT (PRD)
# UMKM SmartStock — Sistem Informasi Manajemen Stok Barang Multi-UMKM

| Informasi Dokumen | Keterangan |
| :--- | :--- |
| **Nama Aplikasi** | **UMKM SmartStock** |
| **Mata Kuliah** | Pemrograman Web 2 — Tugas Kelompok (TK-01) |
| **Versi Dokumen** | 1.0 (Final Implementasi) |
| **URL Live Production** | https://umkm-smartstock.vercel.app/ |
| **Repository GitHub** | https://github.com/farhanalhabsyi/umkm-smartstock |
| **Stack Teknologi** | React 19 + Vite 8 + Tailwind CSS v4 (Frontend), Node.js + Express 5 + Prisma ORM 6 (Backend), MySQL / TiDB Cloud (Database), Nodemailer SMTP (API Eksternal), Vercel (Hosting HTTPS) |

---

## BAB 1: PENDAHULUAN & RINGKASAN EKSEKUTIF

### 1.1 Latar Belakang Masalah
Pelaku Usaha Mikro, Kecil, dan Menengah (UMKM) — khususnya toko kelontong, warung sembako, dan minimarket lokal — umumnya masih mencatat persediaan barang secara manual menggunakan buku tulis atau ingatan pemilik. Pencatatan manual ini menimbulkan beberapa permasalahan krusial:
1. **Selisih Stok (*Stock Discrepancy*)**: Barang masuk dan keluar sering tidak tercatat secara real-time sehingga jumlah fisik berbeda dengan catatan.
2. **Kehabisan Stok Mendadak (*Stockout*)**: Pemilik baru menyadari barang habis ketika pelanggan sudah mencari, menyebabkan hilangnya potensi penjualan.
3. **Kesulitan Menghitung Nilai Aset & Margin**: Pemilik sulit mengetahui total nilai modal tertahan, potensi omzet, serta estimasi laba kotor secara cepat.
4. **Tidak Ada Jejak Audit (*Audit Trail*)**: Perubahan stok tidak memiliki histori tanggal, jumlah, maupun keterangan yang dapat ditelusuri kembali.

### 1.2 Solusi yang Ditawarkan
**UMKM SmartStock** adalah aplikasi web full-stack berbasis arsitektur **multi-tenant (multi-UMKM)** yang memungkinkan setiap pemilik usaha mendaftar, memverifikasi akun via OTP Email, dan mengelola katalog produk, kategori, pergerakan stok masuk/keluar, peringatan stok menipis, daftar belanja restock otomatis, hingga ekspor laporan (CSV, Excel `.xlsx`, dan Cetak PDF) dari browser desktop maupun smartphone.

### 1.3 Ruang Lingkup & Batasan Sistem
- **Dalam Ruang Lingkup (*In-Scope*)**: Registrasi + verifikasi OTP Email, Login JWT, Lupa/Reset Password via OTP, isolasi data per usaha (`businessId`), CRUD Kategori, CRUD Produk dengan kode otomatis (`PRD-001`) + arsip (*soft-delete*) + pemulihan, pencatatan stok masuk/keluar atomik dengan audit trail, Dashboard eksekutif + grafik SVG, Pusat Laporan & Daftar Belanja Restock, ekspor CSV/Excel/PDF, dan Pengaturan Profil & Password.
- **Di Luar Ruang Lingkup (*Out-of-Scope*)**: Integrasi mesin kasir POS *barcode scanner* fisik, pencatatan akuntansi neraca/pajak penuh, dan manajemen multi-kasir/karyawan dalam satu toko pada versi 1.0.

---

## BAB 2: PROFIL PENGGUNA & ALUR PROSES BISNIS

### 2.1 Profil Pengguna Sasaran (*User Personas*)
1. **Pemilik UMKM (Admin Toko / Owner)**
   - **Profil**: Pemilik toko sembako/kelontong berusia 22–50 tahun yang mengakses aplikasi melalui HP atau laptop.
   - **Tujuan**: Melihat kesehatan stok secara instan, menambah produk baru dengan cepat tanpa pusing membuat kode SKU manual, mencatat barang masuk/keluar harian, dan langsung tahu barang apa saja yang harus dibeli ulang (*restock*).
   - **Kebutuhan**: Tampilan bersih, responsif di HP, validasi jelas dalam Bahasa Indonesia, dan laporan bisa diunduh ke Excel/PDF.
2. **Penguji / Mitra Evaluasi (Dosen, Asisten, Kelompok UAT)**
   - **Profil**: Penguji teknis dan fungsional yang mengevaluasi keamanan, performa, API, serta kenyamanan UX.
   - **Tujuan**: Menguji seluruh skenario autentikasi, CRUD, transaksi stok, integrasi SMTP Email, dan proteksi data antar-toko.

### 2.2 Alur Proses Bisnis Utama (*Flowchart*)

```mermaid
flowchart TD
    A["Pengguna Buka Web UMKM SmartStock"] --> B{"Sudah Punya Akun?"}
    B -- Belum --> C["Daftar Akun + Nama Usaha"]
    C --> D["Sistem Kirim OTP 6 Digit via SMTP Email"]
    D --> E["Verifikasi OTP & Aktivasi Usaha + 4 Kategori Default"]
    E --> F["Login (Email & Password)"]
    B -- Sudah --> F
    F --> G["Terima JWT Bearer Token (HS256)"]
    G --> H["Masuk Dashboard Eksekutif (Data Terisolasi per businessId)"]
    H --> I["Kelola Kategori & Produk (Auto-Code PRD-001 / Arsip)"]
    H --> J["Catat Stok MASUK / KELUAR (Atomic DB Transaction)"]
    J --> K["Update Stok Produk & Rekam Audit Trail StockMovement"]
    K --> L["Deteksi Otomatis Stok Menipis / Habis"]
    L --> M["Pusat Laporan: Daftar Belanja Restock + Ekspor CSV/Excel/PDF"]
```

---

## BAB 3: KEBUTUHAN FUNGSIONAL (*FUNCTIONAL REQUIREMENTS*)

Berikut 10 kebutuhan fungsional inti dengan format *User Story*, prioritas **MoSCoW**, dan *Acceptance Criteria* terukur:

| ID | Modul | User Story | Prioritas | Acceptance Criteria |
| :---: | :--- | :--- | :---: | :--- |
| **FR-01** | Registrasi & OTP Email | Sebagai calon pengguna UMKM, saya ingin mendaftarkan akun beserta nama usaha dan memverifikasi via OTP email agar data usaha saya aman dan valid. | **Must Have** | OTP 6 digit terkirim via SMTP, masa berlaku 5 menit, maksimal 5 percobaan, cooldown kirim ulang 60 detik, dan otomatis membuat 4 kategori default saat verifikasi sukses. |
| **FR-02** | Login & Isolasi Multi-Tenant | Sebagai pemilik usaha, saya ingin login menggunakan email & password untuk mendapatkan token sesi agar hanya data toko saya sendiri yang dapat diakses. | **Must Have** | Login valid mengembalikan JWT `HS256` (aktif 1 hari); endpoint terproteksi menolak akses tanpa token dengan HTTP `401`; semua query terfilter ketat oleh `businessId`. |
| **FR-03** | Lupa & Reset Password | Sebagai pengguna yang lupa kata sandi, saya ingin meminta OTP reset password via email agar dapat memulihkan akses akun dengan aman. | **Must Have** | Endpoint `/api/auth/forgot-password` mengirim OTP purpose `PASSWORD_RESET`; `/reset-password` memvalidasi OTP dan menyimpan hash bcrypt baru. |
| **FR-04** | Dashboard Eksekutif & Grafik | Sebagai pemilik usaha, saya ingin melihat ringkasan valuasi stok, margin, grafik tren 7 hari, dan daftar produk prioritas restock agar cepat mengambil keputusan. | **Must Have** | Menampilkan Potensi Penjualan, Nilai Modal, Estimasi Laba Kotor, grafik SVG Tren Stok 7 Hari, Donut Kesehatan Stok, Top 5 Produk, dan daftar stok menipis/habis. |
| **FR-05** | Manajemen Kategori (CRUD) | Sebagai pemilik usaha, saya ingin menambah, mengubah, dan menghapus kategori produk agar katalog barang terkelompok rapi. | **Must Have** | Nama kategori unik per bisnis; kategori yang masih digunakan oleh produk (aktif/arsip) tidak dapat dihapus (HTTP `409 Conflict`). |
| **FR-06** | Manajemen Produk & Kode Otomatis | Sebagai pemilik usaha, saya ingin menambah dan mengubah produk dengan kode otomatis (`PRD-001`, dst.) dan live margin preview agar input data cepat dan bebas duplikasi. | **Must Have** | `GET /api/products/next-code` menampilkan kode berurutan berikutnya per bisnis; kode bisa dibiarkan otomatis atau diisi manual; perubahan stok lewat Edit Produk otomatis dicatat ke `StockMovement`. |
| **FR-07** | Arsip Produk (*Soft Delete*) | Sebagai pemilik usaha, saya ingin mengarsipkan produk yang tidak lagi dijual, memulihkannya, atau menghapusnya secara permanen dengan konfirmasi. | **Must Have** | `DELETE /api/products/:id` mengubah `aktif = false` tanpa merusak histori stok; tersedia tab Arsip, aksi Pulihkan (`PATCH /:id/restore`), dan Hapus Permanen (`DELETE /:id/permanent`). |
| **FR-08** | Pencatatan Stok Masuk/Keluar | Sebagai pemilik usaha, saya ingin mencatat stok masuk (`MASUK`) dan keluar (`KELUAR`) secara atomik agar stok terkini dan riwayat selalu sinkron. | **Must Have** | Dibungkus `prisma.$transaction`; menolak transaksi `KELUAR` jika stok tidak mencukupi (anti stok negatif); riwayat menampilkan produk, jenis, jumlah, catatan, dan tanggal. |
| **FR-09** | Pusat Laporan & Ekspor | Sebagai pemilik usaha, saya ingin melihat daftar belanja restock otomatis dan mengekspor data produk/stok ke CSV, Excel (`.xlsx`), atau Cetak PDF. | **Should Have** | Menghitung saran beli & estimasi modal restock otomatis; file CSV/Excel memuat nama usaha dinamis; mode cetak rapi dengan CSS `@media print`. |
| **FR-10** | Pengaturan Profil & Password | Sebagai pemilik usaha, saya ingin memperbarui nama pemilik, nama usaha, deskripsi usaha, dan mengubah password kapan saja. | **Should Have** | Perubahan profil langsung memperbarui nama usaha di header/sidebar dan laporan; ubah password memverifikasi password lama terlebih dahulu. |

---

## BAB 4: KEBUTUHAN NON-FUNGSIONAL (*NON-FUNCTIONAL REQUIREMENTS*)

| Kategori | Kode | Spesifikasi Standar | Implementasi di UMKM SmartStock |
| :--- | :---: | :--- | :--- |
| **Keamanan** | NFR-01 | Password di-hash & autentikasi stateless | `bcryptjs` salt rounds 10, JWT `HS256` dengan middleware verifikasi kepemilikan bisnis. |
| **Keamanan** | NFR-02 | Perlindungan brute-force & kebocoran secret | `express-rate-limit` pada `/register`, `/verify-email`, `/login`; `app.set("trust proxy", 1)`; file `.env` masuk `.gitignore`. |
| **Keamanan** | NFR-03 | Sanitasi HTML & Anti-CORS liar | Helper `escapeHtml()` pada template email OTP; CORS whitelist eksplisit (`umkm-smartstock.vercel.app` & `localhost:5173`). |
| **Integritas Data** | NFR-04 | Mutasi multi-tabel bersifat atomik | `prisma.$transaction` pada verifikasi akun, edit stok produk (audit trail), dan pencatatan stok masuk/keluar. |
| **Performa** | NFR-05 | Bebas N+1 query & bundle ringan | Prisma `include` (eager loading) untuk relasi `category` & `product`; dynamic `import("exceljs")` agar bundle awal ringan; pagination 15 baris/halaman. |
| **Responsivitas** | NFR-06 | Mobile-friendly (375px) & UX modern | Tailwind CSS v4 (non-Bootstrap), sidebar desktop + navigasi mobile, floating toast, modal konfirmasi, loading spinner. |

---

## BAB 5: PERANCANGAN BASIS DATA (ERD 3NF & KAMUS DATA)

Basis data dirancang memenuhi **Bentuk Normal Ketiga (3NF)** dengan **6 entitas utama** yang dikelola oleh Prisma ORM di atas **MySQL / TiDB Cloud**.

### 5.1 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    User ||--o| Business : "owns (ownerId)"
    Business ||--o{ Category : "has"
    Business ||--o{ Product : "has"
    Category ||--o{ Product : "classifies"
    Product ||--o{ StockMovement : "tracks"

    User {
        int id PK
        varchar nama
        varchar email UK
        varchar passwordHash
        datetime emailVerifiedAt
        varchar pendingBusinessName
        varchar pendingBusinessDescription
        datetime createdAt
        datetime updatedAt
    }

    Business {
        int id PK
        varchar nama
        varchar deskripsi
        int ownerId FK
        datetime createdAt
        datetime updatedAt
    }

    EmailOtp {
        int id PK
        varchar email
        varchar codeHash
        enum purpose
        int attempts
        datetime expiresAt
        datetime usedAt
        datetime createdAt
    }

    Category {
        int id PK
        varchar nama
        int businessId FK
        datetime createdAt
        datetime updatedAt
    }

    Product {
        int id PK
        varchar kode
        varchar nama
        varchar satuan
        decimal hargaBeli
        decimal hargaJual
        int stok
        int stokMinimum
        boolean aktif
        int businessId FK
        int categoryId FK
        datetime createdAt
        datetime updatedAt
    }

    StockMovement {
        int id PK
        int productId FK
        varchar jenis
        int jumlah
        varchar catatan
        datetime tanggal
    }
```

### 5.2 Kamus Data Ringkas
1. **`User`**: Menyimpan kredensial pemilik UMKM (`email` unik, `passwordHash`, `emailVerifiedAt`) dan data usaha sementara saat registrasi belum terverifikasi.
2. **`Business`**: Entitas tenant usaha dengan relasi 1-to-1 ke `User` (`ownerId` unik, `onDelete: Restrict`).
3. **`EmailOtp`**: Menyimpan hash kode OTP 6 digit (`REGISTER` / `PASSWORD_RESET`), batas waktu (`expiresAt`), jumlah percobaan (`attempts`), dan indeks `(email, purpose)`.
4. **`Category`**: Kategori barang per usaha dengan batasan unik gabungan `@@unique([businessId, nama])`.
5. **`Product`**: Katalog produk dengan harga modal/jual `Decimal(12,2)`, stok terkini, ambang batas `stokMinimum`, status arsip `aktif`, dan batasan unik gabungan `@@unique([businessId, kode])`.
6. **`StockMovement`**: Buku besar riwayat pergerakan stok (`MASUK` / `KELUAR`), jumlah, catatan opsional, dan indeks `(productId, tanggal)`.

---

## BAB 6: ARSITEKTUR SISTEM & KONTRAK RESTFUL API

### 6.1 Arsitektur Deployment
- **Frontend SPA**: React 19 + Vite 8 + Tailwind CSS v4 di-deploy di **Vercel** (`https://umkm-smartstock.vercel.app/`).
- **Backend REST API**: Express 5 Serverless Function di **Vercel** (`/api/*`).
- **Database Cloud**: **TiDB Cloud (MySQL-compatible)** dengan koneksi TLS (`sslaccept=strict`).
- **Layanan Eksternal**: **SMTP Email (Nodemailer)** untuk pengiriman OTP verifikasi pendaftaran & reset password.

### 6.2 Ringkasan Kontrak Endpoint RESTful API
Dokumentasi lengkap siap import tersedia pada file [`postman_collection.json`](../postman_collection.json) di root repositori.

| Modul | Method | Endpoint | Auth | Deskripsi |
| :--- | :---: | :--- | :---: | :--- |
| **Health** | `GET` | `/` | Publik | Cek status server API |
| **Auth** | `POST` | `/api/auth/register` | Publik | Daftar akun + kirim OTP email |
| **Auth** | `POST` | `/api/auth/verify-email` | Publik | Verifikasi OTP & aktivasi bisnis |
| **Auth** | `POST` | `/api/auth/resend-otp` | Publik | Kirim ulang OTP (cooldown 60 dtk) |
| **Auth** | `POST` | `/api/auth/login` | Publik | Login & dapatkan JWT Bearer Token |
| **Auth** | `POST` | `/api/auth/forgot-password` | Publik | Kirim OTP reset password ke email |
| **Auth** | `POST` | `/api/auth/reset-password` | Publik | Reset password menggunakan OTP |
| **Profil** | `GET` | `/api/auth/profile` | Bearer | Ambil profil pengguna & usaha |
| **Profil** | `PUT` | `/api/auth/profile` | Bearer | Perbarui nama pemilik & profil usaha |
| **Profil** | `PUT` | `/api/auth/change-password` | Bearer | Ubah kata sandi akun |
| **Kategori** | `GET` | `/api/categories` | Bearer | Daftar kategori milik bisnis |
| **Kategori** | `POST` | `/api/categories` | Bearer | Tambah kategori baru |
| **Kategori** | `PUT` | `/api/categories/:id` | Bearer | Ubah nama kategori |
| **Kategori** | `DELETE` | `/api/categories/:id` | Bearer | Hapus kategori (jika tidak dipakai produk) |
| **Produk** | `GET` | `/api/products/next-code` | Bearer | Pratinjau kode otomatis berikutnya (`PRD-001`) |
| **Produk** | `GET` | `/api/products` | Bearer | Daftar produk aktif + relasi kategori |
| **Produk** | `POST` | `/api/products` | Bearer | Tambah produk (auto-code jika `kode` kosong) |
| **Produk** | `PUT` | `/api/products/:id` | Bearer | Ubah produk + audit trail stok otomatis |
| **Produk** | `DELETE` | `/api/products/:id` | Bearer | Arsipkan produk (*soft delete*) |
| **Produk** | `GET` | `/api/products/archived` | Bearer | Daftar produk terarsip |
| **Produk** | `PATCH` | `/api/products/:id/restore` | Bearer | Pulihkan produk dari arsip |
| **Produk** | `DELETE` | `/api/products/:id/permanent` | Bearer | Hapus permanen produk |
| **Stok** | `GET` | `/api/stock` | Bearer | Riwayat pergerakan stok milik bisnis |
| **Stok** | `POST` | `/api/stock` | Bearer | Catat stok `MASUK` atau `KELUAR` (transaksi atomik) |

---

## BAB 7: PERANCANGAN ANTARMUKA PENGGUNA (UI) & RENCANA PENGUJIAN

### 7.1 Daftar Halaman Utama Antarmuka (7 Layar)
1. **Halaman Autentikasi (`Auth.jsx`)**: Split-layout dark executive untuk Login, Registrasi, Verifikasi OTP 6 digit, dan Lupa/Reset Password.
2. **Halaman Dashboard (`DashboardPage.jsx`)**: Hero Valuasi Persediaan, 4 KPI Card, Grafik SVG Tren Stok 7 Hari, Donut Gauge Kesehatan Stok, Top 5 Produk, Portofolio Kategori, Timeline Aktivitas, dan Pusat Prioritas Restock.
3. **Halaman Produk (`ProductsPage.jsx`)**: Form tambah/edit produk dengan auto-code `PRD-001` & Live Margin Preview, quick filter status (*Semua/Aman/Menipis/Habis*), pencarian, filter kategori, tabel katalog + micro stock bar, pagination, tab Arsip, dan ekspor CSV/Excel.
4. **Halaman Kategori (`CategoriesPage.jsx`)**: Tambah cepat inline, edit inline, kartu statistik valuasi & jumlah produk per kategori, dan proteksi hapus.
5. **Halaman Riwayat Stok (`StockHistoryPage.jsx`)**: Form pencatatan stok masuk/keluar dengan pratinjau stok sebelum → sesudah, filter jenis/tanggal/preset periode, buku besar riwayat + pagination, dan ekspor CSV/Excel.
6. **Halaman Pusat Laporan (`ReportsPage.jsx`)**: Daftar Belanja Restock otomatis (saran beli & estimasi modal), rekap valuasi per kategori, ekspor CSV/Excel, dan mode cetak ramah PDF (`@media print`).
7. **Halaman Pengaturan (`SettingsPage.jsx`)**: Pembaruan profil pemilik & deskripsi usaha serta formulir ubah password dengan indikator kekuatan sandi.

### 7.2 Rencana Pengujian Sistem
- **Automated Integration Testing**: `npm --prefix backend test` (`node:test`) memverifikasi endpoint dasar, validasi, autentikasi, dan isolasi multi-tenant.
- **Black Box Testing (10 Skenario)**: Menguji Login Sukses/Gagal, Proteksi Halaman, CRUD Produk & Kategori, Validasi Input Kosong, Arsip/Restore, REST API via Postman, Integrasi SMTP OTP, dan Logout.
- **UAT Silang (*Peer-Group Testing*)**: Pengujian langsung oleh kelompok mitra pada URL produksi `https://umkm-smartstock.vercel.app/` sebelum sesi presentasi.
- **Audit Performa & Keamanan**: Pengujian responsivitas mobile `375px`, audit Google Lighthouse (Performance ≥ 70, Accessibility ≥ 80), dan verifikasi proteksi `/.env` (HTTP 404/403).
