const { rateLimit } = require("express-rate-limit");
const express = require("express");
const bcrypt = require("bcryptjs");
const prisma = require("../lib/prisma");
const jwt = require("jsonwebtoken");

const {
  generateOtp,
  hashOtp,
  verifyOtp
} = require("../lib/otp");

const { sendEmail } = require("../lib/mailer");

const router = express.Router();

// Mengamankan teks sebelum dimasukkan ke HTML
const escapeHtml = (text) => {
  return String(text).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
};

// Membatasi permintaan registrasi
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Terlalu banyak percobaan pendaftaran. Coba lagi dalam 15 menit.",
  },
});

// Membatasi percobaan verifikasi OTP
const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Terlalu banyak percobaan verifikasi. Coba lagi dalam 15 menit.",
  },
});

// Membatasi percobaan login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Terlalu banyak percobaan login. Coba lagi dalam 15 menit.",
  },
});

const OTP_EXPIRY_MINUTES = 5;
const OTP_RESEND_COOLDOWN_SECONDS = 60;

// Konfigurasi klaim kepemilikan bisnis pertama
const INITIAL_OWNER_EMAIL = (
  process.env.INITIAL_OWNER_EMAIL || ""
).trim().toLowerCase();

const INITIAL_BUSINESS_ID = Number(
  process.env.INITIAL_BUSINESS_ID
);

const INITIAL_BUSINESS_NAME = (
  process.env.INITIAL_BUSINESS_NAME || ""
).trim();

const isInitialOwnerEmail = (email) =>
  INITIAL_OWNER_EMAIL !== "" && email === INITIAL_OWNER_EMAIL;

const isInitialBusinessConfigValid = () =>
  Number.isSafeInteger(INITIAL_BUSINESS_ID) &&
  INITIAL_BUSINESS_ID > 0 &&
  INITIAL_BUSINESS_NAME !== "";

// POST: Registrasi akun dan pengiriman OTP
router.post("/register", registerLimiter, async (req, res) => {
  try {
    const { nama, email, password, namaUsaha, deskripsiUsaha } = req.body;


    // Validasi tipe data input
    if (
      typeof nama !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      typeof namaUsaha !== "string"
    ) {
      return res.status(400).json({
        message: "Format data pendaftaran tidak valid.",
      });
    }

    if (
      deskripsiUsaha !== undefined &&
      deskripsiUsaha !== null &&
      typeof deskripsiUsaha !== "string"
    ) {
      return res.status(400).json({
        message: "Deskripsi usaha harus berupa teks.",
      });
    }

    const namaBersih = nama.trim();
    const namaUsahaBersih = namaUsaha.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const deskripsiBersih = deskripsiUsaha?.trim() || null;

    // Validasi kolom wajib
    if (!namaBersih || !normalizedEmail || !password || !namaUsahaBersih) {
      return res.status(400).json({
        message: "Nama, email, password, dan nama usaha wajib diisi.",
      });
    }

    // Validasi panjang karakter
    if (namaBersih.length > 100 || namaUsahaBersih.length > 150) {
      return res.status(400).json({
        message: "Nama pengguna atau nama usaha terlalu panjang.",
      });
    }

    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({
        message: "Password harus terdiri dari 8 sampai 128 karakter.",
      });
    }

    if (deskripsiBersih && deskripsiBersih.length > 255) {
      return res.status(400).json({
        message: "Deskripsi usaha maksimal 255 karakter.",
      });
    }

    // Validasi format email
    if (
      normalizedEmail.length > 191 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        message: "Format email tidak valid.",
      });
    }


    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser?.emailVerifiedAt) {
      return res.status(409).json({
        message: "Email sudah terdaftar. Silakan login.",
      });
    }

    // Cek cooldown pengiriman OTP
    const latestOtp = await prisma.emailOtp.findFirst({
  where: {
    email: normalizedEmail,
    purpose: "REGISTER",
  },
  orderBy: { createdAt: "desc" },
});

    if (
      latestOtp &&
      Date.now() - new Date(latestOtp.createdAt).getTime() <
        OTP_RESEND_COOLDOWN_SECONDS * 1000
    ) {
      return res.status(429).json({
        message: "Tunggu 60 detik sebelum meminta OTP baru.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Buat atau perbarui akun yang belum terverifikasi
    if (existingUser) {
      await prisma.user.update({
        where: { id: existingUser.id },
        data: {
  nama: namaBersih,
  passwordHash,
  pendingBusinessName: namaUsahaBersih,
  pendingBusinessDescription: deskripsiBersih,
},
      });
    } else {
      await prisma.user.create({
        data: {
  nama: namaBersih,
  email: normalizedEmail,
  passwordHash,
  pendingBusinessName: namaUsahaBersih,
  pendingBusinessDescription: deskripsiBersih,
},
      });
    }

    // Nonaktifkan semua OTP REGISTER sebelumnya
await prisma.emailOtp.updateMany({
  where: {
    email: normalizedEmail,
    purpose: "REGISTER",
    usedAt: null,
  },
  data: {
    usedAt: new Date(),
  },
});

// Buat OTP baru dan simpan dalam bentuk hash
const otp = generateOtp();
    const codeHash = await hashOtp(otp);

    await prisma.emailOtp.create({
      data: {
        email: normalizedEmail,
        codeHash,
        purpose: "REGISTER",
        expiresAt: new Date(
          Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
        ),
      },
    });

    // Kirim OTP ke email
    try {
      await sendEmail({
        to: normalizedEmail,
        subject: "Kode Verifikasi SmartStock",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
            <h2>Verifikasi Email SmartStock</h2>
            <p>Halo ${escapeHtml(namaBersih)},</p>
            <p>Gunakan kode berikut untuk memverifikasi akun:</p>
            <h1 style="letter-spacing: 8px;">${otp}</h1>
            <p>Kode berlaku selama 5 menit.</p>
            <p>Jangan berikan kode ini kepada siapa pun.</p>
          </div>
        `,
      });
    } catch (emailError) {
      // Hapus OTP yang gagal dikirim agar pengguna dapat mencoba lagi
      await prisma.emailOtp.deleteMany({
        where: {
          email: normalizedEmail,
          purpose: "REGISTER",
          usedAt: null,
        },
      });

      throw emailError;
    }

    return res.status(201).json({
      message: "Pendaftaran berhasil. Silakan periksa email untuk kode OTP.",
    });
  } catch (error) {
    console.error("Register error:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat melakukan pendaftaran.",
    });
  }
});


// POST: Verifikasi email menggunakan OTP
router.post("/verify-email", verifyLimiter, async (req, res) => {
  try {
    const { email, otp } = req.body;

// Pastikan email dan OTP berupa teks
if (typeof email !== "string" || typeof otp !== "string") {
  return res.status(400).json({
    message: "Format email atau kode OTP tidak valid.",
  });
}

if (!email.trim() || !otp.trim()) {
      return res.status(400).json({
        message: "Email dan kode OTP wajib diisi.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        message: "Kode OTP harus terdiri dari 6 digit.",
      });
    }

    // Cari OTP REGISTER terbaru
    const otpRecord = await prisma.emailOtp.findFirst({
      where: {
        email: normalizedEmail,
        purpose: "REGISTER",
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!otpRecord || otpRecord.usedAt) {
      return res.status(400).json({
        message: "Kode OTP tidak ditemukan atau sudah digunakan.",
      });
    }

    if (otpRecord.attempts >= 5) {
      return res.status(429).json({
        message: "Batas percobaan OTP sudah habis. Silakan minta OTP baru.",
      });
    }

    if (new Date() > otpRecord.expiresAt) {
      return res.status(400).json({
        message: "Kode OTP sudah kedaluwarsa. Silakan minta OTP baru.",
      });
    }

    // Periksa kecocokan OTP
   const isValid = await verifyOtp(
  otp,
  otpRecord.codeHash
);

    if (!isValid) {
      const attemptResult = await prisma.emailOtp.updateMany({
        where: {
          id: otpRecord.id,
          usedAt: null,
          attempts: {
            lt: 5,
          },
          expiresAt: {
            gt: new Date(),
          },
        },
        data: {
          attempts: {
            increment: 1,
          },
        },
      });

      if (attemptResult.count === 0) {
        return res.status(400).json({
          message: "Kode OTP sudah tidak dapat digunakan.",
        });
      }

      return res.status(400).json({
        message: "Kode OTP salah. Sisa percobaan: " +
          (5 - otpRecord.attempts - 1),
      });
    }

    // Verifikasi akun dan buat Business dalam satu transaksi
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: {
          email: normalizedEmail,
        },
      });

      if (!user || user.emailVerifiedAt) {
        throw new Error("ACCOUNT_INVALID");
      }

      if (!user.pendingBusinessName) {
        throw new Error("BUSINESS_DATA_MISSING");
      }

      // Pastikan OTP belum digunakan atau kedaluwarsa
      const claimedOtp = await tx.emailOtp.updateMany({
        where: {
          id: otpRecord.id,
          usedAt: null,
          attempts: {
            lt: 5,
          },
          expiresAt: {
            gt: new Date(),
          },
        },
        data: {
          usedAt: new Date(),
        },
      });

      if (claimedOtp.count !== 1) {
        throw new Error("OTP_NO_LONGER_VALID");
      }

      // Tentukan apakah pengguna merupakan pemilik awal WR. Tati
let business;

if (isInitialOwnerEmail(normalizedEmail)) {
  if (!isInitialBusinessConfigValid()) {
    throw new Error("INITIAL_BUSINESS_CONFIG_INVALID");
  }

  // Klaim hanya dapat dilakukan jika bisnis belum memiliki pemilik
  const claimedBusiness = await tx.business.updateMany({
    where: {
  id: INITIAL_BUSINESS_ID,
  nama: INITIAL_BUSINESS_NAME,
  ownerId: null,
},
    data: {
      ownerId: user.id,
    },
  });

  if (claimedBusiness.count !== 1) {
    throw new Error("INITIAL_BUSINESS_UNAVAILABLE");
  }

  business = await tx.business.findUnique({
    where: {
      id: INITIAL_BUSINESS_ID,
    },
  });

  if (!business) {
    throw new Error("INITIAL_BUSINESS_UNAVAILABLE");
  }
} else {
  // Registrasi pengguna UMKM lainnya tetap membuat bisnis baru
  business = await tx.business.create({
    data: {
      nama: user.pendingBusinessName,
      deskripsi: user.pendingBusinessDescription,
      ownerId: user.id,
    },
  });
  // Buat kategori default khusus untuk bisnis yang baru didaftarkan
  await tx.category.createMany({
    data: [
      { nama: "Makanan", businessId: business.id },
      { nama: "Minuman", businessId: business.id },
      { nama: "Kebutuhan Rumah Tangga", businessId: business.id },
      { nama: "Perawatan Tubuh", businessId: business.id },
    ],
  });
}

      // Tandai email sudah terverifikasi
      await tx.user.update({
        where: {
          id: user.id,
        },
        data: {
          emailVerifiedAt: new Date(),
          pendingBusinessName: null,
          pendingBusinessDescription: null,
        },
      });

      return business;
    });

    return res.status(200).json({
      message: "Email berhasil diverifikasi. Akun SmartStock berhasil dibuat.",
      business: {
        id: result.id,
        nama: result.nama,
      },
    });

  } catch (error) {
    if (error.message === "ACCOUNT_INVALID") {
      return res.status(400).json({
        message: "Akun tidak ditemukan atau sudah diverifikasi.",
      });
    }

    if (error.message === "BUSINESS_DATA_MISSING") {
      return res.status(400).json({
        message: "Data usaha tidak ditemukan. Silakan daftar kembali.",
      });
    }

    if (error.message === "OTP_NO_LONGER_VALID") {
      return res.status(400).json({
        message: "Kode OTP sudah tidak dapat digunakan.",
      });
    }

    if (error.message === "INITIAL_BUSINESS_CONFIG_INVALID") {
  return res.status(500).json({
    message: "Konfigurasi kepemilikan bisnis awal belum valid.",
  });
}

if (error.message === "INITIAL_BUSINESS_UNAVAILABLE") {
  return res.status(409).json({
    message: "Bisnis awal sudah memiliki pemilik atau tidak ditemukan.",
  });
}

    console.error("Verify email error:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat memverifikasi email.",
    });
  }
});


// POST: Login pengguna
router.post("/login", loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

// Pastikan email dan password berupa teks
if (typeof email !== "string" || typeof password !== "string") {
  return res.status(400).json({
    message: "Format email atau password tidak valid.",
  });
}

if (!email.trim() || !password) {
      return res.status(400).json({
        message: "Email dan password wajib diisi.",
      });
    }

   const normalizedEmail = email.trim().toLowerCase();

    // Cari akun berdasarkan email
    const user = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
      include: {
        business: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        message: "Email atau password salah.",
      });
    }

    // Periksa password
    const passwordValid = await bcrypt.compare(
      String(password),
      user.passwordHash
    );

    if (!passwordValid) {
      return res.status(401).json({
        message: "Email atau password salah.",
      });
    }

    // Pastikan email sudah diverifikasi
    if (!user.emailVerifiedAt) {
      return res.status(403).json({
        message: "Email belum diverifikasi. Silakan verifikasi terlebih dahulu.",
      });
    }

    // Pastikan akun memiliki bisnis
    if (!user.business || user.business.ownerId !== user.id) {
      return res.status(403).json({
        message: "Bisnis tidak ditemukan atau akses tidak valid.",
      });
    }

    // Buat token autentikasi
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET belum dikonfigurasi.");
    }

    const token = jwt.sign(
      {
        userId: user.id,
        businessId: user.business.id,
      },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      message: "Login berhasil.",
      token,
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
      },
      business: {
        id: user.business.id,
        nama: user.business.nama,
      },
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat login.",
    });
  }
});


module.exports = router;
