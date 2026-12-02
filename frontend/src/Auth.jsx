import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const inputClass =
  "w-full rounded-xl border border-white/[0.1] bg-[#0B1120]/90 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15";

const initialRegisterForm = {
  nama: "",
  email: "",
  password: "",
  namaUsaha: "",
  deskripsiUsaha: "",
};

function IconBrand({ className = "h-7 w-7" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16.5 9.4 7.55 4.24" />
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.29 7 12 12 20.71 7" />
      <line x1="12" y1="22" x2="12" y2="12" />
    </svg>
  );
}

function IconEye({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function IconEyeOff({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [registerForm, setRegisterForm] = useState(initialRegisterForm);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (resendCooldown <= 0) return;

    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [resendCooldown]);

  function changeMode(nextMode) {
    setMode(nextMode);
    setShowPassword(false);
    setError("");
    setNotice("");
  }

  async function postAuth(path, payload) {
    const response = await fetch(`${API_URL}/auth/${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    let data;

    try {
      data = await response.json();
    } catch {
      throw new Error("Server memberikan respons yang tidak valid.");
    }

    if (!response.ok) {
      throw new Error(data.message || "Permintaan gagal diproses.");
    }

    return data;
  }

  async function handleLogin(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!email.trim() || !password) {
      setError("Email dan password wajib diisi.");
      return;
    }

    try {
      setLoading(true);

      const data = await postAuth("login", {
        email: email.trim(),
        password,
      });

      if (!data.token || !data.user || !data.business) {
        throw new Error("Respons login tidak lengkap.");
      }

      onLogin(data, rememberMe);
    } catch (err) {
      setError(err.message || "Login gagal. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    const payload = {
      nama: registerForm.nama.trim(),
      email: registerForm.email.trim().toLowerCase(),
      password: registerForm.password,
      namaUsaha: registerForm.namaUsaha.trim(),
      deskripsiUsaha: registerForm.deskripsiUsaha.trim(),
    };

    if (
      !payload.nama ||
      !payload.email ||
      !payload.password ||
      !payload.namaUsaha
    ) {
      setError("Nama, email, password, dan nama usaha wajib diisi.");
      return;
    }

    if (payload.password.length < 8 || payload.password.length > 128) {
      setError("Password harus terdiri dari 8 sampai 128 karakter.");
      return;
    }

    try {
      setLoading(true);

      const data = await postAuth("register", payload);

      setEmail(payload.email);
      setOtp("");
      setResendCooldown(60);
      setMode("verify");
      setNotice(
        data.message || "Pendaftaran berhasil. Periksa email untuk kode OTP."
      );
      setRegisterForm(initialRegisterForm);
    } catch (err) {
      setError(err.message || "Pendaftaran gagal. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    if (!email.trim() || resendCooldown > 0 || resending) return;

    setError("");
    setNotice("");

    try {
      setResending(true);
      const data = await postAuth("resend-otp", {
        email: email.trim().toLowerCase(),
      });
      setResendCooldown(60);
      setNotice(data.message || "Kode OTP baru telah dikirim ke email Anda.");
    } catch (err) {
      setError(err.message || "Gagal mengirim ulang kode OTP.");
    } finally {
      setResending(false);
    }
  }

  async function handleForgotPassword(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Email wajib diisi.");
      return;
    }

    try {
      setLoading(true);
      const data = await postAuth("forgot-password", {
        email: normalizedEmail,
      });

      setEmail(normalizedEmail);
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setResendCooldown(60);
      setMode("reset");
      setNotice(
        data.message ||
          "Kode OTP reset password telah dikirim jika email terdaftar."
      );
    } catch (err) {
      setError(err.message || "Gagal mengirim kode reset password.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendResetOtp() {
    if (!email.trim() || resendCooldown > 0 || resending) return;

    setError("");
    setNotice("");

    try {
      setResending(true);
      const data = await postAuth("forgot-password", {
        email: email.trim().toLowerCase(),
      });
      setResendCooldown(60);
      setNotice(
        data.message || "Kode OTP reset password baru telah dikirim ke email Anda."
      );
    } catch (err) {
      setError(err.message || "Gagal mengirim ulang kode OTP reset password.");
    } finally {
      setResending(false);
    }
  }

  async function handleResetPassword(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!email.trim() || !/^\d{6}$/.test(otp)) {
      setError("Masukkan kode OTP 6 angka yang valid.");
      return;
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      setError("Password baru harus terdiri dari 8 sampai 128 karakter.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Konfirmasi password baru tidak cocok.");
      return;
    }

    try {
      setLoading(true);
      const data = await postAuth("reset-password", {
        email: email.trim().toLowerCase(),
        otp,
        newPassword,
      });

      setPassword("");
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setMode("login");
      setNotice(
        data.message ||
          "Password berhasil diperbarui. Silakan login dengan password baru."
      );
    } catch (err) {
      setError(err.message || "Gagal mereset password.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!email.trim() || !/^\d{6}$/.test(otp)) {
      setError("Masukkan email dan kode OTP yang terdiri dari 6 angka.");
      return;
    }

    try {
      setLoading(true);

      const data = await postAuth("verify-email", {
        email: email.trim().toLowerCase(),
        otp,
      });

      setPassword("");
      setOtp("");
      setMode("login");
      setNotice(
        data.message || "Email berhasil diverifikasi. Silakan login."
      );
    } catch (err) {
      setError(err.message || "Verifikasi gagal. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080E1C] px-4 py-10 text-white">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none absolute -top-36 left-1/4 h-96 w-96 rounded-full bg-blue-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-36 right-1/4 h-96 w-96 rounded-full bg-violet-600/15 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/[0.06] blur-3xl" />

      <section className="relative w-full max-w-md">
        {/* Brand Header */}
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-blue-500 via-indigo-500 to-violet-600 text-white shadow-xl shadow-blue-500/25 ring-1 ring-white/20">
            <IconBrand />
          </div>

          <h1 className="bg-linear-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent">
            SmartStock
          </h1>

          <p className="mt-1.5 text-sm text-slate-400">
            Inventory Management Suite untuk UMKM Modern
          </p>
        </div>

        {/* Glassmorphic Card */}
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-linear-to-b from-[#152038]/95 to-[#10182B]/95 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-linear-to-r from-blue-500 via-violet-500 to-emerald-400" />

          {(mode === "login" || mode === "register") && (
            <div className="mb-6 grid grid-cols-2 rounded-xl border border-white/[0.08] bg-[#0B1120] p-1">
              <button
                type="button"
                onClick={() => changeMode("login")}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  mode === "login"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => changeMode("register")}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  mode === "register"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Daftar Usaha
              </button>
            </div>
          )}

          {mode === "login" && (
            <>
              <div className="mb-6">
                <h2 className="text-xl font-bold text-white">Selamat Datang</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Masuk untuk mengelola produk, stok, dan laporan toko Anda.
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Email
                  </span>
                  <input
                    type="email"
                    autoComplete="username"
                    maxLength={191}
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="nama@email.com"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Password
                    </span>
                    <button
                      type="button"
                      onClick={() => changeMode("forgot")}
                      className="text-xs font-semibold text-blue-400 transition hover:text-blue-300"
                    >
                      Lupa password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Masukkan password"
                      className={`${inputClass} pr-11`}
                    />
                    <button
                      type="button"
                      aria-label={
                        showPassword
                          ? "Sembunyikan password"
                          : "Tampilkan password"
                      }
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
                    >
                      {showPassword ? <IconEyeOff /> : <IconEye />}
                    </button>
                  </div>
                </label>

                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-4 w-4 rounded border-slate-600 bg-[#0B1120] accent-blue-600"
                  />
                  <span>Ingat saya di perangkat ini</span>
                </label>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-500/30 bg-rose-500/12 p-3 text-sm text-rose-200"
                  >
                    {error}
                  </p>
                )}

                {notice && (
                  <p
                    role="status"
                    className="rounded-xl border border-emerald-500/30 bg-emerald-500/12 p-3 text-sm text-emerald-200"
                  >
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-linear-to-r from-blue-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:from-blue-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Memproses..." : "Masuk ke Dashboard"}
                </button>
              </form>
            </>
          )}

          {mode === "register" && (
            <>
              <div className="mb-6">
                <h2 className="text-xl font-bold text-white">Buat Akun Baru</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Daftarkan akun dan mulai kelola usaha UMKM Anda.
                </p>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Nama Pemilik / Pengguna
                  </span>
                  <input
                    type="text"
                    autoComplete="name"
                    maxLength={100}
                    required
                    value={registerForm.nama}
                    onChange={(event) =>
                      setRegisterForm({
                        ...registerForm,
                        nama: event.target.value,
                      })
                    }
                    placeholder="Nama lengkap"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Email
                  </span>
                  <input
                    type="email"
                    autoComplete="email"
                    maxLength={191}
                    required
                    value={registerForm.email}
                    onChange={(event) =>
                      setRegisterForm({
                        ...registerForm,
                        email: event.target.value,
                      })
                    }
                    placeholder="nama@email.com"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Password
                  </span>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={128}
                      required
                      value={registerForm.password}
                      onChange={(event) =>
                        setRegisterForm({
                          ...registerForm,
                          password: event.target.value,
                        })
                      }
                      placeholder="Minimal 8 karakter"
                      className={`${inputClass} pr-11`}
                    />
                    <button
                      type="button"
                      aria-label={
                        showPassword
                          ? "Sembunyikan password"
                          : "Tampilkan password"
                      }
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
                    >
                      {showPassword ? <IconEyeOff /> : <IconEye />}
                    </button>
                  </div>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Nama Usaha
                  </span>
                  <input
                    type="text"
                    maxLength={150}
                    required
                    value={registerForm.namaUsaha}
                    onChange={(event) =>
                      setRegisterForm({
                        ...registerForm,
                        namaUsaha: event.target.value,
                      })
                    }
                    placeholder="Contoh: Toko Sejahtera"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Deskripsi Usaha (Opsional)
                  </span>
                  <textarea
                    maxLength={255}
                    rows={2}
                    value={registerForm.deskripsiUsaha}
                    onChange={(event) =>
                      setRegisterForm({
                        ...registerForm,
                        deskripsiUsaha: event.target.value,
                      })
                    }
                    placeholder="Ceritakan singkat usaha Anda"
                    className={inputClass}
                  />
                </label>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-500/30 bg-rose-500/12 p-3 text-sm text-rose-200"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-linear-to-r from-emerald-500 to-teal-500 px-4 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:from-emerald-400 hover:to-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Mengirim OTP..." : "Daftar & Kirim Kode OTP"}
                </button>
              </form>
            </>
          )}

          {mode === "verify" && (
            <>
              <div className="mb-6">
                <h2 className="text-xl font-bold text-white">
                  Verifikasi Email
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Masukkan kode OTP 6 digit yang dikirim ke:
                </p>
                <p className="mt-1 break-all text-sm font-semibold text-blue-300">
                  {email}
                </p>
              </div>

              <form onSubmit={handleVerify} className="space-y-5">
                <label className="block">
                  <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Kode OTP
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(event) =>
                      setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="000000"
                    className={`${inputClass} text-center font-mono text-2xl font-bold tracking-[0.5em]`}
                  />
                </label>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-500/30 bg-rose-500/12 p-3 text-sm text-rose-200"
                  >
                    {error}
                  </p>
                )}

                {notice && (
                  <p
                    role="status"
                    className="rounded-xl border border-emerald-500/30 bg-emerald-500/12 p-3 text-sm text-emerald-200"
                  >
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full rounded-xl bg-linear-to-r from-blue-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:from-blue-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Memverifikasi..." : "Verifikasi Email"}
                </button>
              </form>

              <div className="mt-5 flex flex-col items-center gap-3 text-center text-sm text-slate-400">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resending || resendCooldown > 0}
                  className="font-semibold text-blue-400 transition hover:text-blue-300 disabled:cursor-not-allowed disabled:text-slate-500"
                >
                  {resending
                    ? "Mengirim ulang OTP..."
                    : resendCooldown > 0
                    ? `Kirim ulang OTP (${resendCooldown} dtk)`
                    : "Kirim ulang kode OTP"}
                </button>

                <p>
                  Salah memasukkan email?{" "}
                  <button
                    type="button"
                    onClick={() => changeMode("register")}
                    className="font-semibold text-slate-300 hover:text-white"
                  >
                    Kembali ke pendaftaran
                  </button>
                </p>
              </div>
            </>
          )}

          {mode === "forgot" && (
            <>
              <div className="mb-6">
                <h2 className="text-xl font-bold text-white">Lupa Password</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Masukkan email akun Anda untuk menerima kode OTP reset password.
                </p>
              </div>

              <form onSubmit={handleForgotPassword} className="space-y-5">
                <label className="block">
                  <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Email
                  </span>
                  <input
                    type="email"
                    autoComplete="email"
                    maxLength={191}
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="nama@email.com"
                    className={inputClass}
                  />
                </label>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-500/30 bg-rose-500/12 p-3 text-sm text-rose-200"
                  >
                    {error}
                  </p>
                )}

                {notice && (
                  <p
                    role="status"
                    className="rounded-xl border border-emerald-500/30 bg-emerald-500/12 p-3 text-sm text-emerald-200"
                  >
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-linear-to-r from-blue-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:from-blue-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Mengirim..." : "Kirim Kode OTP"}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-400">
                Ingat password Anda?{" "}
                <button
                  type="button"
                  onClick={() => changeMode("login")}
                  className="font-semibold text-blue-400 hover:text-blue-300"
                >
                  Kembali ke login
                </button>
              </p>
            </>
          )}

          {mode === "reset" && (
            <>
              <div className="mb-6">
                <h2 className="text-xl font-bold text-white">
                  Atur Ulang Password
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Masukkan kode OTP 6 digit yang dikirim ke:
                </p>
                <p className="mt-1 break-all text-sm font-semibold text-blue-300">
                  {email}
                </p>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-4">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Kode OTP
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(event) =>
                      setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="000000"
                    className={`${inputClass} text-center font-mono text-2xl font-bold tracking-[0.5em]`}
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Password Baru
                  </span>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={128}
                      required
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      placeholder="Minimal 8 karakter"
                      className={`${inputClass} pr-11`}
                    />
                    <button
                      type="button"
                      aria-label={
                        showPassword
                          ? "Sembunyikan password"
                          : "Tampilkan password"
                      }
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
                    >
                      {showPassword ? <IconEyeOff /> : <IconEye />}
                    </button>
                  </div>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Konfirmasi Password Baru
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Ulangi password baru"
                    className={inputClass}
                  />
                </label>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-500/30 bg-rose-500/12 p-3 text-sm text-rose-200"
                  >
                    {error}
                  </p>
                )}

                {notice && (
                  <p
                    role="status"
                    className="rounded-xl border border-emerald-500/30 bg-emerald-500/12 p-3 text-sm text-emerald-200"
                  >
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full rounded-xl bg-linear-to-r from-emerald-500 to-teal-500 px-4 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:from-emerald-400 hover:to-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Menyimpan..." : "Simpan Password Baru"}
                </button>
              </form>

              <div className="mt-5 flex flex-col items-center gap-3 text-center text-sm text-slate-400">
                <button
                  type="button"
                  onClick={handleResendResetOtp}
                  disabled={resending || resendCooldown > 0}
                  className="font-semibold text-blue-400 transition hover:text-blue-300 disabled:cursor-not-allowed disabled:text-slate-500"
                >
                  {resending
                    ? "Mengirim ulang OTP..."
                    : resendCooldown > 0
                    ? `Kirim ulang OTP (${resendCooldown} dtk)`
                    : "Kirim ulang kode OTP"}
                </button>

                <button
                  type="button"
                  onClick={() => changeMode("login")}
                  className="font-semibold text-slate-400 hover:text-white"
                >
                  Kembali ke login
                </button>
              </div>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          SmartStock · Multi-UMKM Inventory Suite
        </p>
      </section>
    </main>
  );
}
