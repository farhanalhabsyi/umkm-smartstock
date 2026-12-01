const crypto = require("crypto");
const bcrypt = require("bcryptjs");

// Membuat kode OTP 6 digit
const generateOtp = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

// Mengamankan OTP sebelum disimpan ke database
const hashOtp = async (code) => {
  return bcrypt.hash(code, 10);
};

// Memeriksa OTP yang dimasukkan pengguna
const verifyOtp = async (code, codeHash) => {
  return bcrypt.compare(code, codeHash);
};

module.exports = {
  generateOtp,
  hashOtp,
  verifyOtp,
};
