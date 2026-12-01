import { useEffect, useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const inputClass =
  "w-full rounded-xl border border-slate-700 bg-[#10172A] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

const initialRegisterForm = {
  nama: "",
  email: "",
  password: "",
  namaUsaha: "",
  deskripsiUsaha: "",
};

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [registerForm, setRegisterForm] = useState(initialRegisterForm);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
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
    <main className="flex min-h-screen items-center justify-center bg-[#0B1120] px-4 py-10 text-white">
      <section className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-3xl">
            📦
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            SmartStock
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Inventory Management untuk usaha Anda
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#151E33] p-6 shadow-2xl shadow-black/20 sm:p-8">
          {mode === "login" && (
            <>
              <div className="mb-6">
                <h2 className="text-xl font-bold">Selamat Datang</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Masuk untuk mengelola inventaris usaha Anda.
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-300">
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
                    <span className="block text-sm font-medium text-slate-300">
                      Password
                    </span>
                    <button
                      type="button"
                      onClick={() => changeMode("forgot")}
                      className="text-xs font-semibold text-blue-400 hover:text-blue-300"
                    >
                      Lupa password?
                    </button>
                  </div>
                  <input
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Masukkan password"
                    className={inputClass}
                  />
                </label>

                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-4 w-4 rounded border-slate-600 bg-[#10172A] accent-blue-600"
                  />
                  <span>Ingat saya di perangkat ini</span>
                </label>

                {error && (
                  <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                    {error}
                  </p>
                )}

                {notice && (
                  <p role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Memproses..." : "Masuk"}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-400">
                Belum memiliki akun?{" "}
                <button
                  type="button"
                  onClick={() => changeMode("register")}
                  className="font-semibold text-blue-400 hover:text-blue-300"
                >
                  Daftar sekarang
                </button>
              </p>
            </>
          )}

          {mode === "register" && (
            <>
              <div className="mb-6">
                <h2 className="text-xl font-bold">Buat Akun Baru</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Daftarkan akun dan usaha Anda.
                </p>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-300">
                    Nama pengguna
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
                  <span className="mb-2 block text-sm font-medium text-slate-300">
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
                  <span className="mb-2 block text-sm font-medium text-slate-300">
                    Password
                  </span>
                  <input
                    type="password"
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
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-300">
                    Nama usaha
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
                  <span className="mb-2 block text-sm font-medium text-slate-300">
                    Deskripsi usaha (opsional)
                  </span>
                  <textarea
                    maxLength={255}
                    rows={3}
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
                  <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Mengirim..." : "Daftar dan Kirim OTP"}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-400">
                Sudah memiliki akun?{" "}
                <button
                  type="button"
                  onClick={() => changeMode("login")}
                  className="font-semibold text-blue-400 hover:text-blue-300"
                >
                  Masuk
                </button>
              </p>
            </>
          )}

          {mode === "verify" && (
            <>
              <div className="mb-6">
                <h2 className="text-xl font-bold">Verifikasi Email</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Masukkan kode OTP enam angka yang dikirim ke email:
                </p>
                <p className="mt-1 break-all font-medium text-blue-400">
                  {email}
                </p>
              </div>

              <form onSubmit={handleVerify} className="space-y-5">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-300">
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
                    className={`${inputClass} text-center text-2xl font-bold tracking-[0.5em]`}
                  />
                </label>

                {error && (
                  <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                    {error}
                  </p>
                )}

                {notice && (
                  <p role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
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
                    className="font-semibold text-blue-400 hover:text-blue-300"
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
                <h2 className="text-xl font-bold">Lupa Password</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Masukkan email akun Anda untuk menerima kode OTP reset password.
                </p>
              </div>

              <form onSubmit={handleForgotPassword} className="space-y-5">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-300">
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
                  <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                    {error}
                  </p>
                )}

                {notice && (
                  <p role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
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
                <h2 className="text-xl font-bold">Atur Ulang Password</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Masukkan kode OTP 6 digit yang dikirim ke:
                </p>
                <p className="mt-1 break-all font-medium text-blue-400">
                  {email}
                </p>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-300">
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
                    className={`${inputClass} text-center text-2xl font-bold tracking-[0.5em]`}
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-300">
                    Password Baru
                  </span>
                  <input
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    placeholder="Minimal 8 karakter"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-300">
                    Konfirmasi Password Baru
                  </span>
                  <input
                    type="password"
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
                  <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                    {error}
                  </p>
                )}

                {notice && (
                  <p role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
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
          SmartStock · Inventory Management
        </p>
      </section>
    </main>
  );
}
