# Kontribusi Pengembang — UMKM SmartStock

Dokumen ini mencatat peran, modul yang dikerjakan, serta riwayat kontribusi dalam proyek **UMKM SmartStock** (Tugas Kelompok TK-01 — Mata Kuliah Pemrograman Web 2).

---

## 1. Identitas & Matriks Tanggung Jawab

| No | Nama Lengkap | NPM | Peran Utama | Akun GitHub | Ruang Lingkup Pekerjaan |
|:--:|:---|:---|:---|:---|:---|
| 1 | **M Farhan Alhabsyi** | `22312084` | Full-Stack Developer & Project Lead | `@farhanalhabsyi` | Perancangan ERD 3NF & Prisma (`schema.prisma`, `seed.js`), RESTful API Express (`auth`, `categories`, `products`, `stock`), keamanan JWT + OTP Email SMTP + rate limiting, antarmuka modern Tailwind CSS v4 (7 layar + grafik SVG + ekspor CSV/Excel/PDF), automated tests, dokumentasi (`PRD`, `Postman`, `README`), dan deployment Vercel + TiDB Cloud |

---

## 2. Pemetaan Modul & File Utama

| Modul / Fitur | Lokasi File | Penanggung Jawab |
| :--- | :--- | :--- |
| **Skema Database & Seeder** | `backend/prisma/schema.prisma`, `backend/prisma/seed.js` | M Farhan Alhabsyi (`@farhanalhabsyi`) |
| **Autentikasi, OTP & Profil** | `backend/routes/authRoutes.js`, `backend/lib/otp.js`, `backend/lib/mailer.js`, `backend/middleware/authMiddleware.js` | M Farhan Alhabsyi (`@farhanalhabsyi`) |
| **Produk, Arsip & Auto-Code** | `backend/routes/productRoutes.js` | M Farhan Alhabsyi (`@farhanalhabsyi`) |
| **Kategori & Transaksi Stok** | `backend/routes/categoryRoutes.js`, `backend/routes/stockRoutes.js` | M Farhan Alhabsyi (`@farhanalhabsyi`) |
| **Pengujian Otomatis & API Docs** | `backend/tests/api.test.js`, `postman_collection.json` | M Farhan Alhabsyi (`@farhanalhabsyi`) |
| **Antarmuka Dashboard & Auth** | `frontend/src/App.jsx`, `frontend/src/Auth.jsx`, `frontend/src/components/DashboardPage.jsx`, `frontend/src/components/Sidebar.jsx` | M Farhan Alhabsyi (`@farhanalhabsyi`) |
| **Antarmuka Katalog, Kategori, Stok, Laporan & Pengaturan** | `frontend/src/components/ProductsPage.jsx`, `CategoriesPage.jsx`, `StockHistoryPage.jsx`, `ReportsPage.jsx`, `SettingsPage.jsx`, `ui.jsx`, `utils/exportReports.js` | M Farhan Alhabsyi (`@farhanalhabsyi`) |
| **Deployment & Dokumentasi** | `README.md`, `docs/PRD_UMKM_SmartStock.md`, `.env.example`, `backend/vercel.json` | M Farhan Alhabsyi (`@farhanalhabsyi`) |

---

## 3. Cara Memverifikasi Log Kontribusi Git

Untuk keperluan lampiran Laporan Akhir (Lampiran 4), jalankan perintah berikut di terminal:

```bash
git shortlog -sn --all
git log --pretty=format:"%h | %an | %ad | %s" --date=short -n 30
```
