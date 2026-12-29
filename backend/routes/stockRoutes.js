
const express = require("express");
const prisma = require("../lib/prisma");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const VALID_REASONS_BY_TYPE = {
  MASUK: ["RESTOCK", "RETUR", "PENYESUAIAN", "LAINNYA"],
  KELUAR: ["PENJUALAN", "RUSAK", "PENYESUAIAN", "LAINNYA"],
};

const DEFAULT_REASON_BY_TYPE = {
  MASUK: "RESTOCK",
  KELUAR: "PENJUALAN",
};

// Semua endpoint stok wajib menggunakan autentikasi
router.use(authMiddleware);

// GET: melihat riwayat stok milik bisnis yang login
router.get("/", async (req, res) => {
  try {
    const movements = await prisma.stockMovement.findMany({
      where: {
        product: {
          businessId: req.user.businessId,
        },
      },
      include: {
        product: {
          select: {
            id: true,
            kode: true,
            nama: true,
            satuan: true,
            hargaBeli: true,
            hargaJual: true,
          },
        },
      },
      orderBy: {
        tanggal: "desc",
      },
    });

    return res.json(movements);
  } catch (error) {
    console.error("Gagal mengambil riwayat stok:", error);

    return res.status(500).json({
      message: "Gagal mengambil riwayat pergerakan stok.",
    });
  }
});

// POST: mencatat stok masuk atau keluar
router.post("/", async (req, res) => {
  try {
    const { productId, jenis, alasan, jumlah, catatan } = req.body;

    const id = Number(productId);
    const qty = Number(jumlah);
    const tipe = String(jenis || "").toUpperCase();
    const rawAlasan =
      alasan !== undefined && alasan !== null && String(alasan).trim() !== ""
        ? String(alasan).trim().toUpperCase()
        : DEFAULT_REASON_BY_TYPE[tipe] || "LAINNYA";

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(422).json({
        message: "Produk yang dipilih tidak valid.",
      });
    }

    if (!["MASUK", "KELUAR"].includes(tipe)) {
      return res.status(422).json({
        message: "Jenis stok harus MASUK atau KELUAR.",
      });
    }

    if (!VALID_REASONS_BY_TYPE[tipe].includes(rawAlasan)) {
      return res.status(422).json({
        message: `Alasan transaksi tidak valid untuk stok ${tipe}.`,
      });
    }

    if (!Number.isInteger(qty) || qty <= 0) {
      return res.status(422).json({
        message: "Jumlah stok harus bilangan bulat lebih dari 0.",
      });
    }

    if (
      catatan != null &&
      (typeof catatan !== "string" || catatan.length > 255)
    ) {
      return res.status(422).json({
        message: "Catatan maksimal 255 karakter.",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      // Pastikan produk dimiliki bisnis yang sedang login
      const product = await tx.product.findFirst({
        where: {
          id,
          businessId: req.user.businessId,
          aktif: true,
        },
      });

      if (!product) {
        const error = new Error(
          "Produk tidak ditemukan atau tidak tersedia dalam bisnis Anda."
        );
        error.statusCode = 404;
        throw error;
      }

      if (tipe === "KELUAR" && product.stok < qty) {
        const error = new Error(
          `Stok tidak mencukupi. Stok tersedia: ${product.stok}.`
        );
        error.statusCode = 422;
        throw error;
      }

      const perubahan = tipe === "MASUK" ? qty : -qty;

      const updatedProduct = await tx.product.updateMany({
        where: {
          id,
          businessId: req.user.businessId,
          aktif: true,
          ...(tipe === "KELUAR"
            ? { stok: { gte: qty } }
            : {}),
        },
        data: {
          stok: {
            increment: perubahan,
          },
        },
      });

      if (updatedProduct.count === 0) {
        const error = new Error(
          "Stok tidak mencukupi atau produk tidak lagi tersedia."
        );
        error.statusCode = 422;
        throw error;
      }

      const currentProduct = await tx.product.findFirst({
        where: {
          id,
          businessId: req.user.businessId,
        },
      });

      const movement = await tx.stockMovement.create({
        data: {
          productId: id,
          jenis: tipe,
          alasan: rawAlasan,
          jumlah: qty,
          hargaBeliSnapshot: product.hargaBeli,
          hargaJualSnapshot: product.hargaJual,
          catatan: catatan?.trim() || null,
        },
        include: {
          product: {
            select: {
              id: true,
              kode: true,
              nama: true,
              satuan: true,
              hargaBeli: true,
              hargaJual: true,
            },
          },
        },
      });

      return {
        updatedProduct: currentProduct,
        movement,
      };
    });

    return res.status(201).json({
      message:
        tipe === "MASUK"
          ? "Stok masuk berhasil dicatat."
          : "Stok keluar berhasil dicatat.",
      data: {
        stokSekarang: result.updatedProduct.stok,
        pergerakan: result.movement,
      },
    });
  } catch (error) {
    console.error("Gagal mencatat pergerakan stok:", error);

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Gagal mencatat pergerakan stok.",
    });
  }
});

module.exports = router;
