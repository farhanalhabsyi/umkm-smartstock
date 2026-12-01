
const express = require("express");
const prisma = require("../lib/prisma");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Semua endpoint kategori wajib menggunakan autentikasi
router.use(authMiddleware);

// GET: mengambil kategori milik bisnis yang sedang login
router.get("/", async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: {
        businessId: req.user.businessId,
      },
      orderBy: {
        id: "asc",
      },
    });

    return res.json(categories);
  } catch (error) {
    console.error("Get categories error:", error);
    return res.status(500).json({
      message: "Gagal mengambil data kategori.",
    });
  }
});

// POST: menambahkan kategori untuk bisnis yang sedang login
router.post("/", async (req, res) => {
  try {
    const { nama } = req.body;

    if (typeof nama !== "string" || !nama.trim()) {
      return res.status(400).json({
        message: "Nama kategori wajib diisi.",
      });
    }

    const namaBersih = nama.trim();

    if (namaBersih.length > 100) {
      return res.status(400).json({
        message: "Nama kategori maksimal 100 karakter.",
      });
    }

    const category = await prisma.category.create({
      data: {
        nama: namaBersih,
        businessId: req.user.businessId,
      },
    });

    return res.status(201).json({
      message: "Kategori berhasil ditambahkan.",
      data: category,
    });
  } catch (error) {
    console.error("Create category error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Nama kategori sudah digunakan dalam bisnis ini.",
      });
    }

    return res.status(500).json({
      message: "Gagal menambahkan kategori.",
    });
  }
});

module.exports = router;
