import { FormField, inputClass } from "./ui.jsx";

export default function SettingsPage({
  email,
  profileForm,
  profileSaving,
  passwordForm,
  passwordSaving,
  onProfileChange,
  onProfileSubmit,
  onPasswordChange,
  onPasswordSubmit,
}) {
  return (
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
          </FormField>

          <button
            type="submit"
            disabled={profileSaving}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {profileSaving ? "Menyimpan..." : "Simpan Profil"}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-700/70 bg-[#151E33] p-5 shadow-lg shadow-black/10 sm:p-6">
        <div className="mb-5">
          <h3 className="text-lg font-bold text-white">Ubah Password</h3>
          <p className="mt-1 text-sm text-slate-400">
            Ganti password akun Anda secara berkala untuk keamanan.
          </p>
        </div>

        <form onSubmit={onPasswordSubmit} className="space-y-4">
          <FormField label="Password Saat Ini" required>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={passwordForm.currentPassword}
              onChange={(event) =>
                onPasswordChange({
                  ...passwordForm,
                  currentPassword: event.target.value,
                })
              }
              className={inputClass}
            />
          </FormField>

          <FormField label="Password Baru" required>
            <input
              type="password"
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
          </FormField>

          <FormField label="Konfirmasi Password Baru" required>
            <input
              type="password"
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
          </FormField>

          <button
            type="submit"
            disabled={passwordSaving}
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {passwordSaving ? "Mengubah..." : "Ubah Password"}
          </button>
        </form>
      </section>
    </div>
  );
}
