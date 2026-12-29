require("dotenv").config();

const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const demoEmail = "demo@smartstock.test";
  const demoPassword = "SmartStock123!";
  const passwordHash = await bcrypt.hash(demoPassword, 10);

  // 1. Upsert akun demo terverifikasi
  const user = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {
      nama: "Budi Santoso (Demo)",
      emailVerifiedAt: new Date(),
    },
    create: {
      nama: "Budi Santoso (Demo)",
      email: demoEmail,
      passwordHash,
      emailVerifiedAt: new Date(),
    },
  });

  // 2. Upsert usaha demo milik akun tersebut
  const business = await prisma.business.upsert({
    where: { ownerId: user.id },
    update: {
      nama: "Toko Sembako Berkah (Demo)",
      deskripsi: "Akun demo pengujian UMKM SmartStock — sembako & kebutuhan harian.",
    },
    create: {
      nama: "Toko Sembako Berkah (Demo)",
      deskripsi: "Akun demo pengujian UMKM SmartStock — sembako & kebutuhan harian.",
      ownerId: user.id,
    },
  });

  // 3. Upsert 4 kategori standar UMKM
  const categoryNames = [
    "Sembako",
    "Minuman",
    "Makanan Ringan",
    "Kebutuhan Rumah Tangga",
  ];

  const categoryMap = {};
  for (const nama of categoryNames) {
    const cat = await prisma.category.upsert({
      where: {
        businessId_nama: {
          businessId: business.id,
          nama,
        },
      },
      update: {},
      create: {
        nama,
        businessId: business.id,
      },
    });
    categoryMap[nama] = cat.id;
  }

  // 3b. Upsert 3 supplier sampel UMKM
  const sampleSuppliers = [
    {
      nama: "Distributor Sembako Jaya",
      telepon: "081234567890",
      alamat: "Jl. Pasar Induk No. 12, Bandar Lampung",
      catatan: "Pengiriman rutin setiap Senin & Kamis (min. order 10 item)",
    },
    {
      nama: "Agen Minuman Segar Nusantara",
      telepon: "082198765432",
      alamat: "Jl. Soekarno-Hatta KM 5, Bandar Lampung",
      catatan: "Tersedia pengiriman hari yang sama untuk area kota",
    },
    {
      nama: "Grosir Harian Makmur",
      telepon: "085277889900",
      alamat: "Jl. Teuku Umar No. 48, Bandar Lampung",
      catatan: "Pembayaran tempo 7 hari untuk pelanggan tetap",
    },
  ];

  const supplierMap = {};
  for (const sup of sampleSuppliers) {
    const record = await prisma.supplier.upsert({
      where: {
        businessId_nama: {
          businessId: business.id,
          nama: sup.nama,
        },
      },
      update: {
        telepon: sup.telepon,
        alamat: sup.alamat,
        catatan: sup.catatan,
      },
      create: {
        nama: sup.nama,
        telepon: sup.telepon,
        alamat: sup.alamat,
        catatan: sup.catatan,
        businessId: business.id,
      },
    });
    supplierMap[sup.nama] = record.id;
  }

  const nowMs = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;
  const daysFromNow = (d) => new Date(nowMs + d * oneDayMs);

  // 4. Upsert 8 produk sampel (mencakup status Aman, Menipis, Habis, dan Kedaluwarsa)
  const sampleProducts = [
    {
      kode: "PRD-001",
      nama: "Beras Pandan Wangi 5kg",
      satuan: "karung",
      hargaBeli: 68000,
      hargaJual: 76000,
      stok: 24,
      stokMinimum: 5,
      tanggalKedaluwarsa: daysFromNow(150),
      category: "Sembako",
      supplier: "Distributor Sembako Jaya",
    },
    {
      kode: "PRD-002",
      nama: "Minyak Goreng Kemasan 1L",
      satuan: "pouch",
      hargaBeli: 15500,
      hargaJual: 18000,
      stok: 4,
      stokMinimum: 10,
      tanggalKedaluwarsa: daysFromNow(90),
      category: "Sembako",
      supplier: "Distributor Sembako Jaya",
    },
    {
      kode: "PRD-003",
      nama: "Gula Pasir Premium 1kg",
      satuan: "pack",
      hargaBeli: 15000,
      hargaJual: 17500,
      stok: 0,
      stokMinimum: 8,
      tanggalKedaluwarsa: daysFromNow(180),
      category: "Sembako",
      supplier: "Distributor Sembako Jaya",
    },
    {
      kode: "PRD-004",
      nama: "Telur Ayam Negeri",
      satuan: "kg",
      hargaBeli: 26000,
      hargaJual: 29500,
      stok: 18,
      stokMinimum: 6,
      tanggalKedaluwarsa: daysFromNow(5),
      category: "Sembako",
      supplier: "Distributor Sembako Jaya",
    },
    {
      kode: "PRD-005",
      nama: "Air Mineral Botol 600ml",
      satuan: "dus",
      hargaBeli: 42000,
      hargaJual: 52000,
      stok: 15,
      stokMinimum: 5,
      tanggalKedaluwarsa: daysFromNow(240),
      category: "Minuman",
      supplier: "Agen Minuman Segar Nusantara",
    },
    {
      kode: "PRD-006",
      nama: "Kopi Sachet Mix (Renteng)",
      satuan: "renteng",
      hargaBeli: 13500,
      hargaJual: 16500,
      stok: 5,
      stokMinimum: 6,
      tanggalKedaluwarsa: daysFromNow(20),
      category: "Minuman",
      supplier: "Agen Minuman Segar Nusantara",
    },
    {
      kode: "PRD-007",
      nama: "Mi Instan Goreng (Dus)",
      satuan: "dus",
      hargaBeli: 108000,
      hargaJual: 122000,
      stok: 12,
      stokMinimum: 4,
      tanggalKedaluwarsa: daysFromNow(26),
      category: "Makanan Ringan",
      supplier: "Grosir Harian Makmur",
    },
    {
      kode: "PRD-008",
      nama: "Deterjen Bubuk 800g",
      satuan: "pack",
      hargaBeli: 18500,
      hargaJual: 22000,
      stok: 14,
      stokMinimum: 5,
      tanggalKedaluwarsa: null,
      category: "Kebutuhan Rumah Tangga",
      supplier: "Grosir Harian Makmur",
    },
  ];

  const createdProducts = [];
  for (const item of sampleProducts) {
    const product = await prisma.product.upsert({
      where: {
        businessId_kode: {
          businessId: business.id,
          kode: item.kode,
        },
      },
      update: {
        nama: item.nama,
        satuan: item.satuan,
        hargaBeli: item.hargaBeli,
        hargaJual: item.hargaJual,
        stok: item.stok,
        stokMinimum: item.stokMinimum,
        tanggalKedaluwarsa: item.tanggalKedaluwarsa ?? null,
        aktif: true,
        categoryId: categoryMap[item.category],
        supplierId: supplierMap[item.supplier] ?? null,
      },
      create: {
        kode: item.kode,
        nama: item.nama,
        satuan: item.satuan,
        hargaBeli: item.hargaBeli,
        hargaJual: item.hargaJual,
        stok: item.stok,
        stokMinimum: item.stokMinimum,
        tanggalKedaluwarsa: item.tanggalKedaluwarsa ?? null,
        aktif: true,
        businessId: business.id,
        categoryId: categoryMap[item.category],
        supplierId: supplierMap[item.supplier] ?? null,
      },
    });
    createdProducts.push(product);
  }

  // 5. Tambahkan riwayat stok awal jika belum ada untuk bisnis demo ini
  const existingMovements = await prisma.stockMovement.count({
    where: {
      product: {
        businessId: business.id,
      },
    },
  });

  if (existingMovements === 0 && createdProducts.length >= 4) {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    await prisma.stockMovement.createMany({
      data: [
        {
          productId: createdProducts[0].id,
          jenis: "MASUK",
          alasan: "RESTOCK",
          jumlah: 30,
          hargaBeliSnapshot: createdProducts[0].hargaBeli,
          hargaJualSnapshot: createdProducts[0].hargaJual,
          catatan: "Stok awal dari distributor beras",
          tanggal: new Date(now - 4 * dayMs),
        },
        {
          productId: createdProducts[0].id,
          jenis: "KELUAR",
          alasan: "PENJUALAN",
          jumlah: 6,
          hargaBeliSnapshot: createdProducts[0].hargaBeli,
          hargaJualSnapshot: createdProducts[0].hargaJual,
          catatan: "Penjualan harian pelanggan",
          tanggal: new Date(now - 2 * dayMs),
        },
        {
          productId: createdProducts[1].id,
          jenis: "MASUK",
          alasan: "RESTOCK",
          jumlah: 14,
          hargaBeliSnapshot: createdProducts[1].hargaBeli,
          hargaJualSnapshot: createdProducts[1].hargaJual,
          catatan: "Restock minyak goreng mingguan",
          tanggal: new Date(now - 3 * dayMs),
        },
        {
          productId: createdProducts[1].id,
          jenis: "KELUAR",
          alasan: "PENJUALAN",
          jumlah: 10,
          hargaBeliSnapshot: createdProducts[1].hargaBeli,
          hargaJualSnapshot: createdProducts[1].hargaJual,
          catatan: "Penjualan ramai akhir pekan",
          tanggal: new Date(now - 1 * dayMs),
        },
        {
          productId: createdProducts[3].id,
          jenis: "MASUK",
          alasan: "RESTOCK",
          jumlah: 20,
          hargaBeliSnapshot: createdProducts[3].hargaBeli,
          hargaJualSnapshot: createdProducts[3].hargaJual,
          catatan: "Pengiriman peternak lokal",
          tanggal: new Date(now - 1 * dayMs),
        },
        {
          productId: createdProducts[3].id,
          jenis: "KELUAR",
          alasan: "PENJUALAN",
          jumlah: 2,
          hargaBeliSnapshot: createdProducts[3].hargaBeli,
          hargaJualSnapshot: createdProducts[3].hargaJual,
          catatan: "Penjualan eceran pagi",
          tanggal: new Date(now - 3 * 60 * 60 * 1000),
        },
      ],
    });
  }

  console.log("Seed selesai! Akun demo siap digunakan:");
  console.log(`- Email    : ${demoEmail}`);
  console.log(`- Password : ${demoPassword}`);
  console.log(`- Bisnis   : ${business.nama} (${createdProducts.length} produk)`);
}

main()
  .catch((error) => {
    console.error("Gagal menjalankan seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
