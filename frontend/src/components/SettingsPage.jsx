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
    return { label: "Lemah", color: "text-red-400", bar: "bg-red-500 w-1/3" };
  }
  if (score <= 3) {
    return { label: "Cukup", color: "text-amber-400", bar: "bg-amber-500 w-2/3" };
  }
  return { label: "Kuat", color: "text-emerald-400", bar: "bg-emerald-500 w-full" };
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

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-700/70 bg-[#151E33] p-5 shadow-lg shadow-black/10 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-500 to-violet-600 text-lg font-bold text-white shadow-lg shadow-blue-500/20">
            {initials || "SS"}
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold text-white">
              {businessName || "SmartStock"}
            </h3>
            <p className="mt-0.5 truncate text-sm text-slate-300">
              {userName || "Pemilik Usaha"} ·{" "}
              <span className="text-slate-400">{email || "-"}</span>
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400 ring-1 ring-emerald-500/25">
                ✓ Email Terverifikasi
              </span>
              <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-semibold text-blue-300 ring-1 ring-blue-500/25">
                {rememberMe
                  ? "Tetap masuk di perangkat ini"
                  : "Sesi tab sementara"}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-700/70 bg-[#151E33] p-5 shadow-lg shadow-black/10 sm:p-6">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-white">Profil Akun & Usaha</h3>
            <p className="mt-1 text-sm text-slate-400">
              Perbarui informasi pemilik dan identitas toko Anda.
            </p>
          </div>

          <form onSubmit={onProfileSubmit} className="space-y-4">
            <FormField label="Email Akun">
              <input
                type="email"
                value={email || ""}
                disabled
                className={`${inputClass} cursor-not-allowed opacity-60`}
              />
            </FormField>

            <FormField label="Nama Pengguna" required>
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
              <p className="mt-1.5 text-right text-xs text-slate-500">
                {profileForm.deskripsiUsaha.length} / 255 karakter
              </p>
            </FormField>

            <button
              type="submit"
              disabled={
                profileSaving ||
                !profileForm.nama.trim() ||
                !profileForm.namaUsaha.trim()
              }
              className="rounded-xl bg-linear-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:from-blue-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {profileSaving ? "Menyimpan..." : "Simpan Profil"}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-700/70 bg-[#151E33] p-5 shadow-lg shadow-black/10 sm:p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-white">Ubah Password</h3>
              <p className="mt-1 text-sm text-slate-400">
                Ganti password akun Anda secara berkala untuk keamanan.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowPasswords((prev) => !prev)}
              className="rounded-lg border border-slate-700 bg-[#10172A] px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-blue-500 hover:text-white"
            >
              {showPasswords ? "🙈 Sembunyikan" : "👁️ Tampilkan"}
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
                placeholder="Minimal 8 karakter"
                className={inputClass}
              />

              {strength && (
                <div className="mt-2 space-y-1.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${strength.bar}`}
                    />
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
                    isConfirmMatch ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  {isConfirmMatch
                    ? "✓ Konfirmasi password cocok"
                    : "✕ Konfirmasi password belum cocok"}
                </p>
              )}
            </FormField>

            <button
              type="submit"
              disabled={!canSubmitPassword}
              className="rounded-xl bg-linear-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:from-emerald-500 hover:to-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {passwordSaving ? "Mengubah..." : "Ubah Password"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
