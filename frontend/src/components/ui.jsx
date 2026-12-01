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
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/60 pt-4 text-xs text-slate-400">
      <p>
        Menampilkan <span className="font-semibold text-white">{start}–{end}</span>{" "}
        dari <span className="font-semibold text-white">{totalItems}</span> data
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="rounded-lg border border-slate-700 bg-[#10172A] px-3 py-1.5 font-semibold text-slate-200 transition hover:border-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          ← Sebelumnya
        </button>

        <span className="px-2 font-semibold text-slate-300">
          Hal {currentPage} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="rounded-lg border border-slate-700 bg-[#10172A] px-3 py-1.5 font-semibold text-slate-200 transition hover:border-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Berikutnya →
        </button>
      </div>
    </div>
  );
}
