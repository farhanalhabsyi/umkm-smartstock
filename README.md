# UMKM SmartStock

Sistem Informasi Manajemen Stok Barang berbasis web **multi-UMKM** untuk membantu pelaku usaha (seperti toko kelontong/sembako) mengelola katalog produk, kategori, pergerakan stok masuk/keluar, peringatan stok menipis, perencanaan restock, serta laporan inventaris secara digital.

Live Demo: https://umkm-smartstock.vercel.app/

## Fitur Utama

- **Multi-UMKM & Autentikasi Aman**:
  - Registrasi akun + usaha baru dengan verifikasi **OTP 6 digit via Email** (masa berlaku 5 menit, cooldown 60 detik, tombol kirim ulang OTP).
  - Login menggunakan **JWT (`HS256`)** dengan opsi **Ingat saya** (`localStorage`/`sessionStorage`) dan isolasi data penuh per bisnis (`businessId`).
  - **Lupa / Reset Password** berbasis OTP email (`PASSWORD_RESET`).
  - **Pengaturan Akun & Usaha**: perbarui nama pemilik, nama usaha, deskripsi usaha, dan ubah password dengan indikator kekuatan & kecocokan real-time.
- **Dashboard Eksekutif**:
  - Hero valuasi persediaan (Potensi Penjualan, Nilai Modal, Estimasi Laba Kotor + Margin %, Arus Netto 7 Hari) dan aksi cepat.
  - Grafik SVG interaktif **Tren Pergerakan Stok 7 Hari** (*Masuk* vs *Keluar*) dan **Donut Ring Gauge Kesehatan Stok**.
  - Top 5 Produk (toggle *Stok* ↔ *Nilai Aset*), Portofolio Kategori interaktif, Timeline Aktivitas Stok, dan Pusat Prioritas Restock.
- **Manajemen Produk & Arsip**:
  - Tambah & edit produk dengan **Live Margin Preview** dan **Audit Trail Stok** otomatis (setiap penyesuaian stok lewat Edit Produk otomatis tercatat di `StockMovement`).
  - Quick status pills (*Semua / Aman / Menipis / Habis*), pencarian, filter kategori, pengurutan, micro stock-level bar, dan pagination 15 baris/halaman.
  - Soft-delete (*Arsip*), *Pulihkan*, dan *Hapus Permanen* dengan dialog konfirmasi modern.
  - Ekspor laporan produk (aktif + arsip) ke **CSV** dan **Excel (`.xlsx`)** dengan nama usaha dinamis.
- **Manajemen Kategori**:
  - Kategori default otomatis saat bisnis baru terdaftar, tambah cepat inline, edit inline, pencarian, pengurutan, statistik valuasi/unit per kategori, dan perlindungan hapus bila masih dipakai produk.
- **Pergerakan & Riwayat Stok**:
  - Pencatatan stok masuk (`MASUK`) dan stok keluar (`KELUAR`) dalam transaksi atomik dengan simulasi stok sebelum → sesudah dan proteksi stok negatif.
  - Filter jenis, pencarian, rentang tanggal, preset periode (*Hari Ini / 7 Hari / 30 Hari*), pagination, serta ekspor **CSV** dan **Excel (`.xlsx`)**.
- **Pusat Laporan & Perencanaan Restock**:
  - **Daftar Belanja Restock Otomatis** (menghitung saran pembelian & estimasi modal belanja + unduh CSV).
  - Rekap valuasi & estimasi laba per kategori, ekspor Excel, dan mode **Cetak / Save as PDF** (`@media print` ramah cetak).
- **Responsif Mobile & Desktop**:
  - Sidebar desktop + badge notifikasi stok menipis, navigasi mobile, dan floating toast notification.

## Teknologi

- **Frontend**: React 19, Vite 8, Tailwind CSS v4, ExcelJS (dynamic import).
- **Backend**: Node.js, Express 5, Prisma ORM 6, `bcryptjs`, `jsonwebtoken`, `nodemailer`, `express-rate-limit`.
- **Database**: MySQL / TiDB Cloud.
- **Deployment**: Vercel (Frontend & Serverless API).

## Struktur Proyek

```text
umkm-smartstock/
├── backend/
│   ├── lib/                 # Prisma client, Nodemailer, helper OTP
│   ├── middleware/          # JWT & ownership auth middleware
│   ├── prisma/              # Skema & migrasi Prisma
│   ├── routes/              # authRoutes, categoryRoutes, productRoutes, stockRoutes
│   ├── tests/               # Automated tests (node:test)
│   ├── server.js            # Entry point Express (trust proxy enabled)
│   └── vercel.json          # Konfigurasi Vercel Serverless
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx          # Sidebar desktop, TopHeader, MobileNav + low-stock badge
│   │   │   ├── DashboardPage.jsx    # Executive dashboard & custom SVG charts
│   │   │   ├── ProductsPage.jsx     # Katalog produk, filter, arsip, pagination
│   │   │   ├── CategoriesPage.jsx   # Manajemen kategori & valuasi
│   │   │   ├── StockHistoryPage.jsx # Form stok & buku besar riwayat
│   │   │   ├── ReportsPage.jsx      # Pusat laporan, daftar belanja restock & cetak
│   │   │   ├── SettingsPage.jsx     # Profil usaha & keamanan password
│   │   │   └── ui.jsx               # FormField, Pagination, ConfirmModal, FloatingToast
│   │   ├── utils/
│   │   │   └── exportReports.js     # Formatter Rupiah & ekspor CSV/Excel (dynamic import)
│   │   ├── App.jsx                  # State & orkestrasi API multi-tenant
│   │   ├── Auth.jsx                 # Login, Register, OTP, Lupa/Reset Password
│   │   └── index.css                # Tailwind v4 & @media print
│   └── package.json
└── docs/
    └── requirements.md              # Dokumen kebutuhan awal
```

## Menjalankan & Menguji Secara Lokal

### 1. Backend
```bash
cd backend
npm install
npx prisma generate
npm test
npm run dev
```
Pastikan `backend/.env` berisi variabel yang diperlukan:
- `DATABASE_URL`
- `JWT_SECRET`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`

### 2. Frontend
```bash
cd frontend
npm install
npm run lint
npm run build
npm run dev
```
Secara default frontend mengarah ke `http://localhost:3000/api` (dapat diatur melalui `VITE_API_URL`).

## Ringkasan Endpoint API

- **Auth & Profil (`/api/auth`)**: `POST /register`, `POST /verify-email`, `POST /resend-otp`, `POST /login`, `POST /forgot-password`, `POST /reset-password`, `GET /profile`, `PUT /profile`, `PUT /change-password`
- **Produk (`/api/products`)**: `GET /`, `POST /`, `PUT /:id` *(dengan audit trail stok otomatis)*, `DELETE /:id` *(arsip)*, `GET /archived`, `PATCH /:id/restore`, `DELETE /:id/permanent`
- **Kategori (`/api/categories`)**: `GET /`, `POST /`, `PUT /:id`, `DELETE /:id`
- **Stok (`/api/stock`)**: `GET /`, `POST /`
