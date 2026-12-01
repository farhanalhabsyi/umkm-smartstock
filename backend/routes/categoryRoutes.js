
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

// PUT: memperbarui nama kategori milik bisnis yang sedang login
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "ID kategori tidak valid.",
      });
    }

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

    const result = await prisma.category.updateMany({
      where: {
        id,
        businessId: req.user.businessId,
      },
      data: {
        nama: namaBersih,
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        message: "Kategori tidak ditemukan.",
      });
    }

    const updated = await prisma.category.findFirst({
      where: {
        id,
        businessId: req.user.businessId,
      },
    });

    return res.json({
      message: "Kategori berhasil diperbarui.",
      data: updated,
    });
  } catch (error) {
    console.error("Update category error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Nama kategori sudah digunakan dalam bisnis ini.",
      });
    }

    return res.status(500).json({
      message: "Gagal memperbarui kategori.",
    });
  }
});

// DELETE: menghapus kategori jika tidak digunakan oleh produk mana pun
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "ID kategori tidak valid.",
      });
    }

    const category = await prisma.category.findFirst({
      where: {
        id,
        businessId: req.user.businessId,
      },
      select: {
        id: true,
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

    if (!category) {
      return res.status(404).json({
        message: "Kategori tidak ditemukan.",
      });
    }

    if (category._count.products > 0) {
      return res.status(409).json({
        message: `Kategori masih digunakan oleh ${category._count.products} produk (termasuk arsip) dan tidak dapat dihapus.`,
      });
    }

    await prisma.category.deleteMany({
      where: {
        id,
        businessId: req.user.businessId,
      },
    });

    return res.json({
      message: "Kategori berhasil dihapus.",
    });
  } catch (error) {
    console.error("Delete category error:", error);

    if (error.code === "P2003") {
      return res.status(409).json({
        message: "Kategori masih digunakan oleh produk dan tidak dapat dihapus.",
      });
    }

    return res.status(500).json({
      message: "Gagal menghapus kategori.",
    });
  }
});

module.exports = router;
