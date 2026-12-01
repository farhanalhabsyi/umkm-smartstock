# UMKM SmartStock

Sistem Informasi Manajemen Stok Barang berbasis web **multi-UMKM** untuk membantu pelaku usaha (seperti toko kelontong/sembako) mengelola produk, kategori, pergerakan stok masuk/keluar, peringatan stok menipis, serta laporan inventaris secara digital.

Live Demo: https://umkm-smartstock.vercel.app/

## Fitur Utama

- **Multi-UMKM & Autentikasi Aman**:
  - Registrasi akun + usaha baru dengan verifikasi **OTP 6 digit via Email** (masa berlaku 5 menit, cooldown 60 detik, tombol kirim ulang OTP).
  - Login menggunakan **JWT (`HS256`)** dengan isolasi data penuh per bisnis (`businessId`).
  - **Lupa / Reset Password** berbasis OTP email (`PASSWORD_RESET`).
  - **Pengaturan Akun & Usaha**: perbarui nama pemilik, nama usaha, deskripsi usaha, dan ubah password.
- **Dashboard Inventaris**:
  - Ringkasan total produk, kategori, stok menipis, total unit stok, nilai modal, potensi penjualan, dan indikator kesehatan stok.
  - Grafik 5 produk dengan stok terbanyak serta panel peringatan stok habis/kritis/menipis.
- **Manajemen Produk & Arsip**:
  - Tambah, edit, cari, filter berdasarkan kategori & status stok.
  - Soft-delete (*Arsipkan*), *Pulihkan*, dan *Hapus Permanen*.
  - Ekspor laporan produk (aktif + arsip) ke **CSV** dan **Excel (`.xlsx`)** dengan identitas usaha dinamis.
- **Manajemen Kategori**:
  - Kategori default otomatis saat bisnis baru terdaftar, ditambah fitur tambah, edit, dan hapus kategori (terlindungi bila kategori masih digunakan oleh produk).
- **Pergerakan & Riwayat Stok**:
  - Pencatatan stok masuk (`MASUK`) dan stok keluar (`KELUAR`) dengan transaksi atomik agar stok tidak negatif.
  - Filter riwayat berdasarkan kata kunci, jenis transaksi, dan rentang tanggal, serta ekspor riwayat ke **CSV** dan **Excel (`.xlsx`)**.
- **Responsif Mobile & Desktop**:
  - Sidebar desktop dan navigasi khusus layar mobile.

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
│   ├── server.js            # Entry point Express
│   └── vercel.json          # Konfigurasi Vercel Serverless
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Dashboard, Produk, Kategori, Riwayat Stok, Pengaturan
│   │   └── Auth.jsx         # Login, Register, Verifikasi OTP, Lupa/Reset Password
│   └── package.json
└── docs/
    └── requirements.md      # Dokumen kebutuhan awal
```

## Menjalankan Secara Lokal

### 1. Backend
```bash
cd backend
npm install
npx prisma generate
npm run dev
```
Pastikan file `backend/.env` berisi variabel yang diperlukan:
- `DATABASE_URL`
- `JWT_SECRET`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Secara default frontend mengarah ke `http://localhost:3000/api` (dapat diatur melalui `VITE_API_URL`).

## Ringkasan Endpoint API

- **Auth & Profil (`/api/auth`)**: `POST /register`, `POST /verify-email`, `POST /resend-otp`, `POST /login`, `POST /forgot-password`, `POST /reset-password`, `GET /profile`, `PUT /profile`, `PUT /change-password`
- **Produk (`/api/products`)**: `GET /`, `POST /`, `PUT /:id`, `DELETE /:id` (arsip), `GET /archived`, `PATCH /:id/restore`, `DELETE /:id/permanent`
- **Kategori (`/api/categories`)**: `GET /`, `POST /`, `PUT /:id`, `DELETE /:id`
- **Stok (`/api/stock`)**: `GET /`, `POST /`
