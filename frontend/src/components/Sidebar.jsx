const MENU_ITEMS = [
  { id: "dashboard", icon: "▦", label: "Dashboard" },
  { id: "products", icon: "📦", label: "Produk" },
  { id: "categories", icon: "🗂️", label: "Kategori" },
  { id: "stock", icon: "🔄", label: "Riwayat Stok" },
  { id: "settings", icon: "⚙️", label: "Pengaturan" },
];

const PAGE_META = {
  dashboard: { breadcrumb: "Overview", title: "Dashboard" },
  products: { breadcrumb: "Produk", title: "Produk" },
  categories: { breadcrumb: "Kategori", title: "Kategori" },
  stock: { breadcrumb: "Riwayat Stok", title: "Riwayat Pergerakan Stok" },
  settings: { breadcrumb: "Pengaturan", title: "Pengaturan Akun & Usaha" },
};

export function Sidebar({ activePage, onSelectPage, auth }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-800 bg-[#10172A] p-6 text-white md:flex">
      <div className="mb-12 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-linear-to-br from-blue-500 to-violet-600 text-2xl shadow-lg shadow-blue-500/20">
          📦
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-wide">SmartStock</h1>
          <p className="text-xs text-slate-400">Inventory Management System</p>
        </div>
      </div>

      <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
        Menu utama
      </p>

      <div className="space-y-1.5">
        {MENU_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectPage(item.id)}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition ${
              activePage === item.id
                ? "border border-blue-400/10 bg-linear-to-r from-blue-500/20 to-violet-500/10 font-semibold text-blue-300 shadow-sm"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <div className="mt-auto rounded-xl border border-slate-800 bg-[#151E33] p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Usaha Aktif
        </p>
        <p className="mt-1 truncate text-sm font-bold text-white">
          {auth?.business?.nama || "SmartStock"}
        </p>
        <p className="mt-1 truncate text-xs text-slate-400">
          {auth?.user?.nama || auth?.user?.email || ""}
        </p>
      </div>
    </aside>
  );
}

export function TopHeader({ activePage, auth, loading, onRefresh, onLogout }) {
  const meta = PAGE_META[activePage] || PAGE_META.dashboard;

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-[#151E33] px-5 py-6 shadow-lg sm:px-8">
      <div className="min-w-0">
        <p className="text-sm text-slate-400">
          {auth?.business?.nama || "Manajemen Toko"} / {meta.breadcrumb}
        </p>

        <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {meta.title}
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          Selamat datang,{" "}
          <span className="font-medium text-slate-200">
            {auth?.user?.nama || "Pengguna"}
          </span>
          {auth?.business?.nama ? ` · ${auth.business.nama}` : ""}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 font-semibold text-slate-200 transition hover:border-blue-500 hover:bg-slate-700 disabled:opacity-50"
        >
          {loading ? "Memuat..." : "↻ Refresh"}
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 font-semibold text-red-300 transition hover:bg-red-500/20"
        >
          Keluar
        </button>
      </div>
    </header>
  );
}

export function MobileNav({ activePage, onSelectPage }) {
  return (
    <nav
      aria-label="Navigasi utama mobile"
      className="grid grid-cols-2 gap-2 border-b border-slate-800 bg-[#10172A] px-4 py-3 sm:grid-cols-5 md:hidden"
    >
      {MENU_ITEMS.map((item, idx) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelectPage(item.id)}
          className={`rounded-xl px-3 py-2.5 text-center text-sm font-semibold transition ${
            idx === MENU_ITEMS.length - 1 ? "col-span-2 sm:col-span-1" : ""
          } ${
            activePage === item.id
              ? "border border-blue-400/20 bg-linear-to-r from-blue-500/20 to-violet-500/10 text-blue-300"
              : "text-slate-400 hover:bg-slate-800 hover:text-white"
          }`}
        >
          {item.icon} {item.label}
        </button>
      ))}
    </nav>
  );
}
