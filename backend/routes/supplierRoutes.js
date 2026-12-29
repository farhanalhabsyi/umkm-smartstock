const express = require("express");
const prisma = require("../lib/prisma");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Semua endpoint supplier wajib menggunakan autentikasi
router.use(authMiddleware);

function validateOptionalText(value, maxLength, fieldLabel) {
  if (value === undefined || value === null) {
    return { valid: true, value: null };
  }

  if (typeof value !== "string") {
    return { valid: false, message: `${fieldLabel} harus berupa teks.` };
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return { valid: true, value: null };
  }

  if (trimmed.length > maxLength) {
    return {
      valid: false,
      message: `${fieldLabel} maksimal ${maxLength} karakter.`,
    };
  }

  return { valid: true, value: trimmed };
}

function validateOptionalPhone(value) {
  const base = validateOptionalText(value, 30, "Nomor telepon/WhatsApp");
  if (!base.valid || base.value === null) return base;

  if (!/^[0-9+\-\s()]{6,30}$/.test(base.value)) {
    return {
      valid: false,
      message:
        "Nomor telepon/WhatsApp harus terdiri dari 6–30 karakter angka atau tanda +, -, spasi.",
    };
  }

  return base;
}

// GET: mengambil daftar supplier milik bisnis yang sedang login
router.get("/", async (req, res) => {
  try {
    const suppliers = await prisma.supplier.findMany({
      where: {
        businessId: req.user.businessId,
      },
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
      orderBy: {
        id: "asc",
      },
    });

    return res.json(suppliers);
  } catch (error) {
    console.error("Get suppliers error:", error);
    return res.status(500).json({
      message: "Gagal mengambil data supplier.",
    });
  }
});

// POST: menambahkan supplier baru untuk bisnis yang sedang login
router.post("/", async (req, res) => {
  try {
    const { nama, telepon, alamat, catatan } = req.body;

    if (typeof nama !== "string" || !nama.trim()) {
      return res.status(422).json({
        message: "Nama supplier wajib diisi.",
      });
    }

    const namaBersih = nama.trim();
    if (namaBersih.length > 150) {
      return res.status(422).json({
        message: "Nama supplier maksimal 150 karakter.",
      });
    }

    const teleponCheck = validateOptionalPhone(telepon);
    if (!teleponCheck.valid) {
      return res.status(422).json({ message: teleponCheck.message });
    }

    const alamatCheck = validateOptionalText(alamat, 255, "Alamat supplier");
    if (!alamatCheck.valid) {
      return res.status(422).json({ message: alamatCheck.message });
    }

    const catatanCheck = validateOptionalText(catatan, 255, "Catatan supplier");
    if (!catatanCheck.valid) {
      return res.status(422).json({ message: catatanCheck.message });
    }

    const supplier = await prisma.supplier.create({
      data: {
        nama: namaBersih,
        telepon: teleponCheck.value,
        alamat: alamatCheck.value,
        catatan: catatanCheck.value,
        businessId: req.user.businessId,
      },
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

    return res.status(201).json({
      message: "Supplier berhasil ditambahkan.",
      data: supplier,
    });
  } catch (error) {
    console.error("Create supplier error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Nama supplier sudah digunakan dalam bisnis ini.",
      });
    }

    return res.status(500).json({
      message: "Gagal menambahkan supplier.",
    });
  }
});

// PUT: memperbarui data supplier milik bisnis yang sedang login
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(422).json({
        message: "ID supplier tidak valid.",
      });
    }

    const { nama, telepon, alamat, catatan } = req.body;

    if (typeof nama !== "string" || !nama.trim()) {
      return res.status(422).json({
        message: "Nama supplier wajib diisi.",
      });
    }

    const namaBersih = nama.trim();
    if (namaBersih.length > 150) {
      return res.status(422).json({
        message: "Nama supplier maksimal 150 karakter.",
      });
    }

    const teleponCheck = validateOptionalPhone(telepon);
    if (!teleponCheck.valid) {
      return res.status(422).json({ message: teleponCheck.message });
    }

    const alamatCheck = validateOptionalText(alamat, 255, "Alamat supplier");
    if (!alamatCheck.valid) {
      return res.status(422).json({ message: alamatCheck.message });
    }

    const catatanCheck = validateOptionalText(catatan, 255, "Catatan supplier");
    if (!catatanCheck.valid) {
      return res.status(422).json({ message: catatanCheck.message });
    }

    const result = await prisma.supplier.updateMany({
      where: {
        id,
        businessId: req.user.businessId,
      },
      data: {
        nama: namaBersih,
        telepon: teleponCheck.value,
        alamat: alamatCheck.value,
        catatan: catatanCheck.value,
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        message: "Supplier tidak ditemukan.",
      });
    }

    const updated = await prisma.supplier.findFirst({
      where: {
        id,
        businessId: req.user.businessId,
      },
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

    return res.json({
      message: "Supplier berhasil diperbarui.",
      data: updated,
    });
  } catch (error) {
    console.error("Update supplier error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Nama supplier sudah digunakan dalam bisnis ini.",
      });
    }

    return res.status(500).json({
      message: "Gagal memperbarui supplier.",
    });
  }
});

// DELETE: menghapus supplier dan melepaskan relasi pada produk terkait
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(422).json({
        message: "ID supplier tidak valid.",
      });
    }

    const deleted = await prisma.$transaction(async (tx) => {
      const existing = await tx.supplier.findFirst({
        where: {
          id,
          businessId: req.user.businessId,
        },
        select: { id: true },
      });

      if (!existing) {
        return false;
      }

      await tx.product.updateMany({
        where: {
          supplierId: id,
          businessId: req.user.businessId,
        },
        data: {
          supplierId: null,
        },
      });

      await tx.supplier.deleteMany({
        where: {
          id,
          businessId: req.user.businessId,
        },
      });

      return true;
    });

    if (!deleted) {
      return res.status(404).json({
        message: "Supplier tidak ditemukan.",
      });
    }

    return res.json({
      message: "Supplier berhasil dihapus.",
    });
  } catch (error) {
    console.error("Delete supplier error:", error);
    return res.status(500).json({
      message: "Gagal menghapus supplier.",
    });
  }
});

module.exports = router;
