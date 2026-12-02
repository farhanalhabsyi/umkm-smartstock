import { useEffect } from "react";

export const inputClass =
  "w-full rounded-xl border border-slate-600 bg-[#10172A] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10";

export function FormField({ label, required, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-300">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}

export function StatCard({ icon, label, value, description, color }) {
  const colorClasses = {
    emerald: "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/20",
    blue: "bg-blue-500/15 text-blue-400 ring-1 ring-blue-500/20",
    amber: "bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/20",
  };

  return (
    <div className="group rounded-2xl border border-slate-700/70 bg-[#151E33] p-6 shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-xl hover:shadow-blue-950/30">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-400">{label}</p>
          <p className="mt-3 wrap-break-word text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {value}
          </p>
          <p className="mt-2 text-xs text-slate-500">{description}</p>
        </div>

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl transition-transform duration-300 group-hover:scale-110 ${
            colorClasses[color] || colorClasses.blue
          }`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full w-1/3 rounded-full transition-all duration-500 group-hover:w-2/3 ${
            color === "emerald"
              ? "bg-emerald-500"
              : color === "amber"
              ? "bg-amber-500"
              : "bg-blue-500"
          }`}
        />
      </div>
    </div>
  );
}

export function Pagination({ currentPage, totalItems, pageSize, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalPages <= 1) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4 text-xs text-slate-400">
      <p className="tabular-nums">
        Menampilkan <span className="font-semibold text-white">{start}–{end}</span>{" "}
        dari <span className="font-semibold text-white">{totalItems}</span> data
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="rounded-lg border border-white/[0.1] bg-[#0B1120] px-3 py-1.5 font-semibold text-slate-200 transition hover:border-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          ← Sebelumnya
        </button>

        <span className="px-2 font-semibold text-slate-300 tabular-nums">
          Hal {currentPage} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="rounded-lg border border-white/[0.1] bg-[#0B1120] px-3 py-1.5 font-semibold text-slate-200 transition hover:border-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Berikutnya →
        </button>
      </div>
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Ya, Lanjutkan",
  tone = "danger",
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") onCancel();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const isDanger = tone === "danger";

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/[0.1] bg-linear-to-b from-[#16223D] to-[#10182B] p-6 text-white shadow-2xl shadow-black/50"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-linear-to-r ${
            isDanger
              ? "from-rose-500 via-orange-400 to-transparent"
              : "from-amber-400 via-blue-500 to-transparent"
          }`}
        />

        <div className="flex items-start gap-3.5">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              isDanger
                ? "bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30"
                : "bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30"
            }`}
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>

          <div className="min-w-0">
            <h3
              id="confirm-modal-title"
              className="text-base font-bold text-white"
            >
              {title}
            </h3>
            <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-300">
              {message}
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2.5 border-t border-white/[0.07] pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.08]"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-xl px-4 py-2 text-xs font-semibold shadow-lg transition ${
              isDanger
                ? "bg-linear-to-r from-rose-600 to-red-600 text-white shadow-rose-500/25 hover:from-rose-500 hover:to-red-500"
                : "bg-linear-to-r from-amber-500 to-orange-500 text-slate-950 shadow-amber-500/20 hover:from-amber-400 hover:to-orange-400"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function FloatingToast({ error, success, onCloseError, onCloseSuccess }) {
  if (!error && !success) return null;

  return (
    <div className="no-print pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6">
      {error && (
        <div
          role="alert"
          className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-rose-500/35 bg-[#1B1325]/95 p-4 text-sm text-rose-200 shadow-2xl shadow-black/50 backdrop-blur-md"
        >
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-xs font-bold text-rose-300">
            !
          </span>
          <p className="flex-1 leading-snug">{error}</p>
          <button
            type="button"
            aria-label="Tutup pesan error"
            onClick={onCloseError}
            className="shrink-0 rounded-md px-1.5 py-0.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
          >
            ✕
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-emerald-500/35 bg-[#0F2426]/95 p-4 text-sm text-emerald-200 shadow-2xl shadow-black/50 backdrop-blur-md"
        >
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-bold text-emerald-300">
            ✓
          </span>
          <p className="flex-1 leading-snug">{success}</p>
          <button
            type="button"
            aria-label="Tutup pesan sukses"
            onClick={onCloseSuccess}
            className="shrink-0 rounded-md px-1.5 py-0.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
