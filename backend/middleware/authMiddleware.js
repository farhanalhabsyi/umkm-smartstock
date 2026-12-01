
const jwt = require("jsonwebtoken");
const prisma = require("../lib/prisma");

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (
  typeof authHeader !== "string" ||
  !/^Bearer\s+\S+$/.test(authHeader)
) {
      return res.status(401).json({
        message: "Akses ditolak. Silakan login terlebih dahulu.",
      });
    }

    const token = authHeader.split(/\s+/)[1];

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET belum dikonfigurasi.");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
  algorithms: ["HS256"],
});

    if (
      !Number.isInteger(decoded.userId) ||
      !Number.isInteger(decoded.businessId)
    ) {
      return res.status(401).json({
        message: "Identitas pada token tidak valid.",
      });
    }

    // Periksa pengguna dan bisnis langsung ke database
    const user = await prisma.user.findFirst({
      where: {
        id: decoded.userId,
        emailVerifiedAt: {
          not: null,
        },
        business: {
          is: {
            id: decoded.businessId,
            ownerId: decoded.userId,
          },
        },
      },
      select: {
        id: true,
        email: true,
        business: {
          select: {
            id: true,
            nama: true,
          },
        },
      },
    });

    if (!user || !user.business) {
      return res.status(401).json({
        message: "Akun atau akses bisnis tidak lagi valid. Silakan login kembali.",
      });
    }

    req.user = {
      userId: user.id,
      businessId: user.business.id,
      email: user.email,
    };

    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" ||
        error.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Token tidak valid atau sudah kedaluwarsa.",
      });
    }

    console.error("Auth middleware error:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat memeriksa autentikasi.",
    });
  }
};

module.exports = authMiddleware;
