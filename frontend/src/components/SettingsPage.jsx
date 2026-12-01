import { useState } from "react";
import { FormField, inputClass } from "./ui.jsx";

function getPasswordStrength(password) {
  if (!password) return null;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (password.length < 8 || score <= 2) {
    return { label: "Lemah", color: "text-rose-400", segments: 1, fill: "bg-rose-500" };
  }
  if (score <= 3) {
    return { label: "Cukup", color: "text-amber-400", segments: 2, fill: "bg-amber-400" };
  }
  return { label: "Kuat", color: "text-emerald-400", segments: 3, fill: "bg-emerald-400" };
}

function IconStore({ className = "h-5 w-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function IconShield({ className = "h-5 w-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  );
}

function IconLock({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function IconEye({ className = "h-3.5 w-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function IconEyeOff({ className = "h-3.5 w-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

export default function SettingsPage({
  email,
  userName,
  businessName,
  rememberMe,
  profileForm,
  profileSaving,
  passwordForm,
  passwordSaving,
  onProfileChange,
  onProfileSubmit,
  onPasswordChange,
  onPasswordSubmit,
}) {
  const [showPasswords, setShowPasswords] = useState(false);

  const initials = (businessName || userName || "SS")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || "")
    .join("");

  const strength = getPasswordStrength(passwordForm.newPassword);
  const isNewPasswordLongEnough = passwordForm.newPassword.length >= 8;
  const hasConfirm = passwordForm.confirmPassword.length > 0;
  const isConfirmMatch =
    hasConfirm && passwordForm.newPassword === passwordForm.confirmPassword;
  const canSubmitPassword =
    !passwordSaving &&
    Boolean(passwordForm.currentPassword) &&
    isNewPasswordLongEnough &&
    isConfirmMatch;

  const descPct = Math.min(100, Math.round((profileForm.deskripsiUsaha.length / 255) * 100));

  return (
    <div className="space-y-6">
      {/* Executive Account Identity Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-linear-to-br from-[#16223D] via-[#121C33] to-[#0E1629] p-6 shadow-2xl shadow-black/30">
        <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-blue-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-violet-500/12 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-500 via-indigo-500 to-violet-600 text-xl font-extrabold text-white shadow-xl shadow-blue-500/25 ring-1 ring-white/20">
              {initials || "SS"}
            </div>

            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-300">
                Akun & Identitas UMKM
              </p>
              <h3 className="mt-0.5 truncate text-xl font-extrabold text-white sm:text-2xl">
                {businessName || "SmartStock"}
              </h3>
              <p className="mt-0.5 truncate text-sm text-slate-300">
                {userName || "Pemilik Usaha"}{" "}
                <span className="text-slate-500">·</span>{" "}
                <span className="text-slate-400">{email || "-"}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/25">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
              Email Terverifikasi
            </span>
            <span className="rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-300">
              {rememberMe ? "Sesi Perangkat Aktif" : "Sesi Tab Sementara"}
            </span>
          </div>
        </div>
      </section>

      {/* Two-column Executive Settings Forms */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Profile & Business Form */}
        <section className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-linear-to-b from-[#152038]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 sm:p-6">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-linear-to-r from-blue-500/80 via-violet-500/60 to-transparent" />

          <div className="mb-6 flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/12 text-blue-300 ring-1 ring-blue-400/25">
              <IconStore />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Profil Akun & Usaha
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Nama usaha akan otomatis digunakan pada header aplikasi dan laporan Excel.
              </p>
            </div>
          </div>

          <form onSubmit={onProfileSubmit} className="space-y-4">
            <FormField label="Email Akun (Permanen)">
              <div className="relative">
                <input
                  type="email"
                  value={email || ""}
                  disabled
                  className={`${inputClass} cursor-not-allowed pr-10 opacity-60`}
                />
                <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-slate-500">
                  <IconLock />
                </span>
              </div>
            </FormField>

            <FormField label="Nama Pemilik / Pengguna" required>
              <input
                type="text"
                maxLength={100}
                required
                value={profileForm.nama}
                onChange={(event) =>
                  onProfileChange({ ...profileForm, nama: event.target.value })
                }
                className={inputClass}
              />
            </FormField>

            <FormField label="Nama Usaha" required>
              <input
                type="text"
                maxLength={150}
                required
                value={profileForm.namaUsaha}
                onChange={(event) =>
                  onProfileChange({
                    ...profileForm,
                    namaUsaha: event.target.value,
                  })
                }
                className={inputClass}
              />
            </FormField>

            <FormField label="Deskripsi Usaha (opsional)">
              <textarea
                rows={3}
                maxLength={255}
                value={profileForm.deskripsiUsaha}
                onChange={(event) =>
                  onProfileChange({
                    ...profileForm,
                    deskripsiUsaha: event.target.value,
                  })
                }
                placeholder="Ceritakan singkat usaha Anda"
                className={inputClass}
              />
              <div className="mt-2 flex items-center justify-between gap-3">
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-blue-500/70 transition-all"
                    style={{ width: `${descPct}%` }}
                  />
                </div>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  {profileForm.deskripsiUsaha.length} / 255
                </span>
              </div>
            </FormField>

            <div className="border-t border-white/[0.06] pt-4">
              <button
                type="submit"
                disabled={
                  profileSaving ||
                  !profileForm.nama.trim() ||
                  !profileForm.namaUsaha.trim()
                }
                className="rounded-xl bg-linear-to-r from-blue-500 to-violet-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:from-blue-400 hover:to-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {profileSaving ? "Menyimpan..." : "Simpan Perubahan Profil"}
              </button>
            </div>
          </form>
        </section>

        {/* Security & Change Password Form */}
        <section className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-linear-to-b from-[#152038]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 sm:p-6">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-linear-to-r from-emerald-500/80 via-teal-400/60 to-transparent" />

          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-300 ring-1 ring-emerald-400/25">
                <IconShield />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">
                  Keamanan & Password
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  Perbarui password berkala untuk melindungi data inventaris Anda.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowPasswords((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-blue-400/40 hover:text-white"
            >
              {showPasswords ? <IconEyeOff /> : <IconEye />}
              {showPasswords ? "Sembunyikan" : "Tampilkan"}
            </button>
          </div>

          <form onSubmit={onPasswordSubmit} className="space-y-4">
            <FormField label="Password Saat Ini" required>
              <input
                type={showPasswords ? "text" : "password"}
                autoComplete="current-password"
                required
                value={passwordForm.currentPassword}
                onChange={(event) =>
                  onPasswordChange({
                    ...passwordForm,
                    currentPassword: event.target.value,
                  })
                }
                placeholder="Masukkan password saat ini"
                className={inputClass}
              />
            </FormField>

            <FormField label="Password Baru" required>
              <input
                type={showPasswords ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
                value={passwordForm.newPassword}
                onChange={(event) =>
                  onPasswordChange({
                    ...passwordForm,
                    newPassword: event.target.value,
                  })
                }
                placeholder="Minimal 8 karakter (kombinasi huruf & angka)"
                className={inputClass}
              />

              {strength && (
                <div className="mt-2.5 space-y-2">
                  <div className="grid grid-cols-3 gap-1.5">
                    {[1, 2, 3].map((seg) => (
                      <div
                        key={seg}
                        className={`h-1.5 rounded-full transition-colors duration-300 ${
                          seg <= strength.segments
                            ? strength.fill
                            : "bg-slate-800"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={
                        isNewPasswordLongEnough
                          ? "text-emerald-400"
                          : "text-slate-400"
                      }
                    >
                      {isNewPasswordLongEnough
                        ? "✓ Minimal 8 karakter terpenuhi"
                        : "Minimal 8 karakter"}
                    </span>
                    <span className={`font-semibold ${strength.color}`}>
                      Kekuatan: {strength.label}
                    </span>
                  </div>
                </div>
              )}
            </FormField>

            <FormField label="Konfirmasi Password Baru" required>
              <input
                type={showPasswords ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
                value={passwordForm.confirmPassword}
                onChange={(event) =>
                  onPasswordChange({
                    ...passwordForm,
                    confirmPassword: event.target.value,
                  })
                }
                placeholder="Ulangi password baru"
                className={inputClass}
              />
              {hasConfirm && (
                <p
                  className={`mt-1.5 text-xs font-medium ${
                    isConfirmMatch ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {isConfirmMatch
                    ? "✓ Konfirmasi password cocok"
                    : "✕ Konfirmasi password belum cocok"}
                </p>
              )}
            </FormField>

            <div className="border-t border-white/[0.06] pt-4">
              <button
                type="submit"
                disabled={!canSubmitPassword}
                className="rounded-xl bg-linear-to-r from-emerald-500 to-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:from-emerald-400 hover:to-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {passwordSaving ? "Memperbarui..." : "Perbarui Password"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
