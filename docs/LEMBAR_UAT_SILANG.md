# LEMBAR PENGUJIAN PENERIMAAN PENGGUNA (USER ACCEPTANCE TESTING / UAT SILANG)

Formulir ini digunakan untuk **UAT Silang (*Peer-Group Testing*)** sesuai ketentuan Bagian 8.2 panduan `TK-01 Pemrograman Web 2`. Pengujian dilakukan oleh perwakilan kelompok mitra pada URL produksi aktif sebelum sesi presentasi, kemudian hasilnya dilampirkan pada **BAB IV Laporan Akhir**.

---

## 1. Informasi Pengujian UAT Silang

| Informasi | Keterangan |
| :--- | :--- |
| **Aplikasi yang Diuji** | **UMKM SmartStock** — Manajemen Stok Barang Multi-UMKM |
| **Pengembang** | M Farhan Alhabsyi (`22312084`, GitHub: `@farhanalhabsyi`) |
| **Kelompok Mitra Penguji** | `[Isi Nomor & Nama Kelompok Mitra]` |
| **Nama Perwakilan Penguji** | `[Isi Nama Lengkap Penguji]` (NPM: `[Isi NPM]`) |
| **Tanggal Pelaksanaan UAT** | `[Isi Tanggal Pelaksanaan]` |
| **URL Website Live** | https://umkm-smartstock.vercel.app/ |
| **Akun Demo Pengujian** | Email: `demo@smartstock.test` \| Password: `SmartStock123!` |

---

## 2. Tabel Lembar Skenario UAT Silang

| No | Skenario Perjalanan Pengguna (*User Journey*) | Langkah Aksi Penguji Mitra | Kriteria Penerimaan (*Acceptance Criteria*) | Hasil Aktual Pengamatan Penguji | Status | Catatan / Masukan Penguji Mitra |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| **UAT-1** | **Eksplorasi Dashboard, Tema & Navigasi** | Login dengan akun demo, uji tampilan di laptop & HP (375px), coba tombol ganti tema Light/Dark, dan ketik di kolom pencarian produk. | Tampilan modern Tailwind CSS, responsif tanpa scrollbar horizontal, mode Light/Dark tersimpan, pencarian debounced halus tanpa lag. | `[Tulis hasil pengamatan]` | `[ ] Diterima`<br>`[ ] Ditolak` | `[Tulis saran UX]` |
| **UAT-2** | **Alur Registrasi OTP & Validasi Input** | Coba login dengan password salah, lalu coba daftar akun baru (atau uji form tambah produk dengan kolom kosong). | Muncul pesan error ramah berbahasa Indonesia saat input tidak valid; OTP 6 digit terkirim ke email saat registrasi baru. | `[Tulis hasil pengamatan]` | `[ ] Diterima`<br>`[ ] Ditolak` | `[Tulis saran validasi]` |
| **UAT-3** | **Alur Transaksi Inti (Produk & Stok Atomik)** | Tambah 1 produk baru (biarkan kode otomatis `PRD-009`), lalu catat stok `MASUK` dan `KELUAR` di menu Riwayat Stok. | Kode produk otomatis terisi, stok produk langsung terbarui secara atomik tanpa refresh penuh, riwayat masuk buku besar, notifikasi toast muncul. | `[Tulis hasil pengamatan]` | `[ ] Diterima`<br>`[ ] Ditolak` | `[Tulis saran fungsionalitas]` |
| **UAT-4** | **Pengalaman Fitur API Eksternal (SMTP Email)** | Uji fitur **Lupa Password** atau **Daftar Akun Baru** untuk memicu pengiriman email OTP. | Email berisi kode OTP 6 digit berhasil dikirim tanpa crash, tersedia tombol kirim ulang dengan cooldown 60 detik. | `[Tulis hasil pengamatan]` | `[ ] Diterima`<br>`[ ] Ditolak` | `[Tulis kendala jika ada]` |
| **UAT-5** | **Manajemen Kategori, Arsip & Ekspor Laporan** | Tambah/edit kategori, arsipkan & pulihkan produk, buka menu Laporan, dan coba unduh CSV/Excel atau Cetak PDF. | CRUD kategori & soft-delete produk berjalan lancar, daftar belanja restock otomatis tampil, file CSV/Excel berhasil diunduh. | `[Tulis hasil pengamatan]` | `[ ] Diterima`<br>`[ ] Ditolak` | `[Tulis saran laporan]` |
| **UAT-6** | **Uji Ketahanan & Keamanan Dasar** | Logout, buka `https://umkm-smartstock.vercel.app/.env`, dan coba akses endpoint `/api/products` tanpa Bearer Token. | Akses `/.env` ditolak (404/403), endpoint API tanpa token mengembalikan HTTP `401 Unauthorized`, halaman terproteksi meminta login. | `[Tulis hasil pengamatan]` | `[ ] Diterima`<br>`[ ] Ditolak` | `[Tulis evaluasi keamanan]` |

---

## 3. Pernyataan Kelayakan Penguji Mitra

> *"Berdasarkan hasil pengujian langsung pada URL produksi `https://umkm-smartstock.vercel.app/`, kami menyatakan bahwa sistem **UMKM SmartStock** berstatus:*  
> **`[ ] LAYAK` / `[ ] PERLU PERBAIKAN SEBELUM PRESENTASI`**  
> *untuk didemonstrasikan di hadapan Dosen dan Asisten Praktikum."*

- **Nama Penguji Mitra** : `[Nama Lengkap Mahasiswa Penguji]`
- **NPM** : `[NPM Penguji]`
- **Tanggal & Tanda Tangan** : `[Tanggal]` / `[Tanda Tangan]`
