
const express = require("express");
const prisma = require("../lib/prisma");
const authMiddleware = require("../middleware/authMiddleware");
const {
  deriveCategoryPrefix,
  formatProductCode,
  getNextNumberForPrefix,
} = require("../lib/productCode");

const router = express.Router();

async function getNextProductNumber(client, businessId, prefix = "PRD") {
  const existingProducts = await client.product.findMany({
    where: { businessId },
    select: { kode: true },
  });

  return getNextNumberForPrefix(
    existingProducts.map((item) => item.kode),
    prefix
  );
}

const productInclude = {
  category: true,
  supplier: {
    select: {
      id: true,
      nama: true,
      telepon: true,
    },
  },
};

function parseOptionalExpiryDate(raw) {
  if (raw === undefined) {
    return { provided: false, valid: true, value: undefined };
  }

  if (raw === null || raw === "") {
    return { provided: true, valid: true, value: null };
  }

  if (typeof raw !== "string") {
    return {
      provided: true,
      valid: false,
      message: "Format tanggal kedaluwarsa tidak valid.",
    };
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return { provided: true, valid: true, value: null };
  }

  let parsed;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [y, m, d] = trimmed.split("-").map(Number);
    parsed = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    if (
      parsed.getUTCFullYear() !== y ||
      parsed.getUTCMonth() !== m - 1 ||
      parsed.getUTCDate() !== d
    ) {
      return {
        provided: true,
        valid: false,
        message: "Tanggal kedaluwarsa tidak valid.",
      };
    }
  } else {
    parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) {
      return {
        provided: true,
        valid: false,
        message: "Format tanggal kedaluwarsa tidak valid (gunakan YYYY-MM-DD).",
      };
    }
  }

  return { provided: true, valid: true, value: parsed };
}

// Semua endpoint produk wajib menggunakan autentikasi
router.use(authMiddleware);

// GET: pratinjau kode produk otomatis berikutnya (MKN-001, MNM-001, PRD-001, dst.)
router.get("/next-code", async (req, res) => {
  try {
    let prefix = "PRD";

    if (req.query.categoryId !== undefined && req.query.categoryId !== "") {
      const categoryIdNum = Number(req.query.categoryId);
      if (!Number.isInteger(categoryIdNum) || categoryIdNum <= 0) {
        return res.status(422).json({
          message: "ID kategori tidak valid.",
        });
      }

      const category = await prisma.category.findFirst({
        where: {
          id: categoryIdNum,
          businessId: req.user.businessId,
        },
        select: { nama: true },
      });

      if (!category) {
        return res.status(404).json({
          message: "Kategori tidak ditemukan dalam bisnis Anda.",
        });
      }

      prefix = deriveCategoryPrefix(category.nama);
    }

    const nextNumber = await getNextProductNumber(
      prisma,
      req.user.businessId,
      prefix
    );
    return res.json({
      kode: formatProductCode(nextNumber, prefix),
      prefix,
    });
  } catch (error) {
    console.error("Get next product code error:", error);
    return res.status(500).json({
      message: "Gagal membuat kode produk otomatis.",
    });
  }
});

// GET: mengambil produk aktif milik bisnis yang login
router.get("/", async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: {
        businessId: req.user.businessId,
        aktif: true,
      },
      include: productInclude,
      orderBy: { id: "desc" },
    });

    return res.json(products);
  } catch (error) {
    console.error("Get products error:", error);
    return res.status(500).json({
      message: "Gagal mengambil data produk.",
    });
  }
});

// POST: menambahkan produk untuk bisnis yang login
router.post("/", async (req, res) => {
  try {
    const {
      kode,
      nama,
      satuan,
      hargaBeli,
      hargaJual,
      stok,
      stokMinimum,
      tanggalKedaluwarsa,
      categoryId,
      supplierId,
    } = req.body;

    if (
      kode !== undefined &&
      kode !== null &&
      typeof kode !== "string"
    ) {
      return res.status(422).json({
        message: "Kode produk harus berupa teks.",
      });
    }

    const manualCode = typeof kode === "string" ? kode.trim() : "";

    if (manualCode.length > 50) {
      return res.status(422).json({
        message: "Kode produk maksimal 50 karakter.",
      });
    }

    if (
      typeof nama !== "string" ||
      !nama.trim() ||
      hargaBeli == null ||
      hargaJual == null ||
      categoryId == null
    ) {
      return res.status(422).json({
        message: "Nama, harga beli, harga jual, dan kategori wajib diisi.",
      });
    }

    const hargaBeliNum = Number(hargaBeli);
    const hargaJualNum = Number(hargaJual);
    const stokNum = Number(stok ?? 0);
    const stokMinimumNum = Number(stokMinimum ?? 5);
    const categoryIdNum = Number(categoryId);

    if (
      !Number.isFinite(hargaBeliNum) ||
      hargaBeliNum < 0 ||
      !Number.isFinite(hargaJualNum) ||
      hargaJualNum < 0
    ) {
      return res.status(422).json({
        message: "Harga harus berupa angka nonnegatif.",
      });
    }

    if (
      !Number.isInteger(stokNum) ||
      stokNum < 0 ||
      !Number.isInteger(stokMinimumNum) ||
      stokMinimumNum < 0
    ) {
      return res.status(422).json({
        message: "Stok dan stok minimum harus berupa bilangan bulat nonnegatif.",
      });
    }

    if (!Number.isInteger(categoryIdNum) || categoryIdNum <= 0) {
      return res.status(422).json({
        message: "Kategori tidak valid.",
      });
    }

    if (
      satuan !== undefined &&
      (typeof satuan !== "string" || !satuan.trim())
    ) {
      return res.status(422).json({
        message: "Satuan tidak boleh kosong.",
      });
    }

    const category = await prisma.category.findFirst({
      where: {
        id: categoryIdNum,
        businessId: req.user.businessId,
      },
      select: { id: true, nama: true },
    });

    if (!category) {
      return res.status(422).json({
        message: "Kategori tidak ditemukan dalam bisnis Anda.",
      });
    }

    let resolvedSupplierId = null;
    if (supplierId !== undefined && supplierId !== null && supplierId !== "") {
      const supplierIdNum = Number(supplierId);
      if (!Number.isInteger(supplierIdNum) || supplierIdNum <= 0) {
        return res.status(422).json({
          message: "Supplier tidak valid.",
        });
      }

      const supplier = await prisma.supplier.findFirst({
        where: {
          id: supplierIdNum,
          businessId: req.user.businessId,
        },
        select: { id: true },
      });

      if (!supplier) {
        return res.status(422).json({
          message: "Supplier tidak ditemukan dalam bisnis Anda.",
        });
      }

      resolvedSupplierId = supplier.id;
    }

    const expiryCheck = parseOptionalExpiryDate(tanggalKedaluwarsa);
    if (!expiryCheck.valid) {
      return res.status(422).json({
        message: expiryCheck.message,
      });
    }

    const baseData = {
      nama: nama.trim(),
      satuan: satuan?.trim() || "pcs",
      hargaBeli: hargaBeliNum,
      hargaJual: hargaJualNum,
      stok: stokNum,
      stokMinimum: stokMinimumNum,
      tanggalKedaluwarsa: expiryCheck.provided ? expiryCheck.value : null,
      categoryId: category.id,
      supplierId: resolvedSupplierId,
      businessId: req.user.businessId,
    };

    let product;
    if (manualCode) {
      product = await prisma.product.create({
        data: { ...baseData, kode: manualCode },
        include: productInclude,
      });
    } else {
      const prefix = deriveCategoryPrefix(category.nama);
      let nextNum = await getNextProductNumber(
        prisma,
        req.user.businessId,
        prefix
      );
      for (let attempt = 0; attempt < 5; attempt++) {
        try {
          product = await prisma.product.create({
            data: { ...baseData, kode: formatProductCode(nextNum, prefix) },
            include: productInclude,
          });
          break;
        } catch (createErr) {
          if (createErr.code === "P2002" && attempt < 4) {
            nextNum += 1;
            continue;
          }
          throw createErr;
        }
      }
    }

    return res.status(201).json({
      message: "Produk berhasil ditambahkan.",
      data: product,
    });
  } catch (error) {
    console.error("Create product error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Kode produk sudah digunakan dalam bisnis ini.",
      });
    }

    if (error.code === "P2003" || error.code === "P2025") {
      return res.status(422).json({
        message: "Kategori yang dipilih tidak valid.",
      });
    }

    return res.status(500).json({
      message: "Gagal menambahkan produk.",
    });
  }
});

// PUT: mengedit produk milik bisnis yang login
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(422).json({
        message: "ID produk tidak valid.",
      });
    }

    const {
      kode,
      nama,
      satuan,
      hargaBeli,
      hargaJual,
      stok,
      stokMinimum,
      tanggalKedaluwarsa,
      categoryId,
      supplierId,
    } = req.body;

    const data = {};

    if (kode !== undefined) {
      if (typeof kode !== "string" || !kode.trim()) {
        return res.status(422).json({
          message: "Kode produk tidak boleh kosong.",
        });
      }
      data.kode = kode.trim();
    }

    if (nama !== undefined) {
      if (typeof nama !== "string" || !nama.trim()) {
        return res.status(422).json({
          message: "Nama produk tidak boleh kosong.",
        });
      }
      data.nama = nama.trim();
    }

    if (satuan !== undefined) {
      if (typeof satuan !== "string" || !satuan.trim()) {
        return res.status(422).json({
          message: "Satuan tidak boleh kosong.",
        });
      }
      data.satuan = satuan.trim();
    }

    for (const field of ["hargaBeli", "hargaJual"]) {
      if (req.body[field] !== undefined) {
        const value = Number(req.body[field]);

        if (!Number.isFinite(value) || value < 0) {
          return res.status(422).json({
            message: `${field} harus berupa angka nonnegatif.`,
          });
        }

        data[field] = value;
      }
    }

    for (const field of ["stok", "stokMinimum"]) {
      if (req.body[field] !== undefined) {
        const value = Number(req.body[field]);

        if (!Number.isInteger(value) || value < 0) {
          return res.status(422).json({
            message: `${field} harus berupa bilangan bulat nonnegatif.`,
          });
        }

        data[field] = value;
      }
    }

    if (categoryId !== undefined) {
      const value = Number(categoryId);

      if (!Number.isInteger(value) || value <= 0) {
        return res.status(422).json({
          message: "Kategori tidak valid.",
        });
      }

      const category = await prisma.category.findFirst({
        where: {
          id: value,
          businessId: req.user.businessId,
        },
        select: { id: true },
      });

      if (!category) {
        return res.status(422).json({
          message: "Kategori tidak ditemukan dalam bisnis Anda.",
        });
      }

      data.categoryId = category.id;
    }

    if (supplierId !== undefined) {
      if (supplierId === null || supplierId === "") {
        data.supplierId = null;
      } else {
        const value = Number(supplierId);

        if (!Number.isInteger(value) || value <= 0) {
          return res.status(422).json({
            message: "Supplier tidak valid.",
          });
        }

        const supplier = await prisma.supplier.findFirst({
          where: {
            id: value,
            businessId: req.user.businessId,
          },
          select: { id: true },
        });

        if (!supplier) {
          return res.status(422).json({
            message: "Supplier tidak ditemukan dalam bisnis Anda.",
          });
        }

        data.supplierId = supplier.id;
      }
    }

    const expiryCheck = parseOptionalExpiryDate(tanggalKedaluwarsa);
    if (!expiryCheck.valid) {
      return res.status(422).json({
        message: expiryCheck.message,
      });
    }
    if (expiryCheck.provided) {
      data.tanggalKedaluwarsa = expiryCheck.value;
    }

    const product = await prisma.$transaction(async (tx) => {
      const existing = await tx.product.findFirst({
        where: {
          id,
          businessId: req.user.businessId,
        },
        select: {
          id: true,
          stok: true,
        },
      });

      if (!existing) {
        return null;
      }

      const updated = await tx.product.update({
        where: { id: existing.id },
        data,
        include: productInclude,
      });

      if (data.stok !== undefined && data.stok !== existing.stok) {
        const diff = data.stok - existing.stok;
        await tx.stockMovement.create({
          data: {
            productId: existing.id,
            jenis: diff > 0 ? "MASUK" : "KELUAR",
            alasan: "PENYESUAIAN",
            jumlah: Math.abs(diff),
            hargaBeliSnapshot: updated.hargaBeli,
            hargaJualSnapshot: updated.hargaJual,
            catatan: "Penyesuaian stok via edit produk",
          },
        });
      }

      return updated;
    });

    if (!product) {
      return res.status(404).json({
        message: "Produk tidak ditemukan.",
      });
    }

    return res.json({
      message: "Produk berhasil diperbarui.",
      data: product,
    });
  } catch (error) {
    console.error("Update product error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Kode produk sudah digunakan dalam bisnis ini.",
      });
    }

    return res.status(500).json({
      message: "Gagal memperbarui produk.",
    });
  }
});

// GET: mengambil produk arsip milik bisnis yang login
router.get("/archived", async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: {
        businessId: req.user.businessId,
        aktif: false,
      },
      include: productInclude,
      orderBy: { id: "desc" },
    });

    return res.json(products);
  } catch (error) {
    console.error("Get archived products error:", error);

    return res.status(500).json({
      message: "Gagal mengambil produk yang diarsipkan.",
    });
  }
});

// PATCH: memulihkan produk arsip milik bisnis yang login
router.patch("/:id/restore", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(422).json({
        message: "ID produk tidak valid.",
      });
    }

    const result = await prisma.product.updateMany({
      where: {
        id,
        businessId: req.user.businessId,
        aktif: false,
      },
      data: { aktif: true },
    });

    if (result.count === 0) {
      return res.status(404).json({
        message: "Produk arsip tidak ditemukan.",
      });
    }

    const product = await prisma.product.findFirst({
      where: {
        id,
        businessId: req.user.businessId,
      },
      include: productInclude,
    });

    return res.json({
      message: "Produk berhasil dipulihkan.",
      data: product,
    });
  } catch (error) {
    console.error("Restore product error:", error);

    return res.status(500).json({
      message: "Gagal memulihkan produk.",
    });
  }
});

// DELETE: mengarsipkan produk milik bisnis yang login
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(422).json({
        message: "ID produk tidak valid.",
      });
    }

    const result = await prisma.product.updateMany({
      where: {
        id,
        businessId: req.user.businessId,
        aktif: true,
      },
      data: { aktif: false },
    });

    if (result.count === 0) {
      return res.status(404).json({
        message: "Produk aktif tidak ditemukan.",
      });
    }

    return res.json({
      message: "Produk berhasil diarsipkan.",
    });
  } catch (error) {
    console.error("Archive product error:", error);

    return res.status(500).json({
      message: "Gagal mengarsipkan produk.",
    });
  }
});

// DELETE PERMANEN: menghapus produk arsip dan riwayat stoknya
router.delete("/:id/permanent", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(422).json({
        message: "ID produk tidak valid.",
      });
    }

    const product = await prisma.product.findFirst({
      where: {
        id,
        businessId: req.user.businessId,
      },
      select: {
        id: true,
        aktif: true,
      },
    });

    if (!product) {
      return res.status(404).json({
        message: "Produk tidak ditemukan.",
      });
    }

    if (product.aktif) {
      return res.status(422).json({
        message: "Arsipkan produk terlebih dahulu sebelum menghapus permanen.",
      });
    }

    await prisma.$transaction(async (tx) => {
      await tx.stockMovement.deleteMany({
        where: {
          productId: id,
          product: {
            businessId: req.user.businessId,
          },
        },
      });

      const deletedProduct = await tx.product.deleteMany({
        where: {
          id,
          businessId: req.user.businessId,
          aktif: false,
        },
      });

      if (deletedProduct.count === 0) {
        throw new Error("PRODUCT_NOT_FOUND_OR_CHANGED");
      }
    });
    return res.json({
      message: "Produk dan seluruh riwayat stok berhasil dihapus permanen.",
    });
  } catch (error) {
    console.error("Permanent delete product error:", error);

    if (error.message === "PRODUCT_NOT_FOUND_OR_CHANGED") {
      return res.status(404).json({
        message: "Produk tidak ditemukan atau statusnya berubah.",
      });
    }

    return res.status(500).json({
      message: "Gagal menghapus produk permanen.",
    });
  }
});

module.exports = router;
