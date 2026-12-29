function NavIcon({ id, className = "h-4 w-4" }) {
  switch (id) {
    case "dashboard":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      );
    case "products":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16.5 9.4 7.55 4.24" />
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.29 7 12 12 20.71 7" />
          <line x1="12" y1="22" x2="12" y2="12" />
        </svg>
      );
    case "categories":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "suppliers":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="1" y="3" width="15" height="13" rx="1.5" />
          <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
          <circle cx="5.5" cy="18.5" r="2.5" />
          <circle cx="18.5" cy="18.5" r="2.5" />
        </svg>
      );
    case "stock":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="17 1 21 5 17 9" />
          <path d="M3 11V9a4 4 0 0 1 4-4h14" />
          <polyline points="7 23 3 19 7 15" />
          <path d="M21 13v2a4 4 0 0 1-4 4H3" />
        </svg>
      );
    case "reports":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      );
    default:
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
  }
}

function IconRefresh({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  );
}

function IconLogout({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

function IconSun({ className = "h-3.5 w-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}

function IconMoon({ className = "h-3.5 w-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

const MENU_ITEMS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "products", label: "Produk" },
  { id: "categories", label: "Kategori" },
  { id: "suppliers", label: "Supplier" },
  { id: "stock", label: "Riwayat Stok" },
  { id: "reports", label: "Laporan" },
  { id: "settings", label: "Pengaturan" },
];

const PAGE_META = {
  dashboard: { breadcrumb: "Overview", title: "Dashboard" },
  products: { breadcrumb: "Produk", title: "Produk" },
  categories: { breadcrumb: "Kategori", title: "Kategori" },
  suppliers: { breadcrumb: "Supplier", title: "Manajemen Supplier" },
  stock: { breadcrumb: "Riwayat Stok", title: "Riwayat Pergerakan Stok" },
  reports: { breadcrumb: "Laporan", title: "Laporan & Analitik" },
  settings: { breadcrumb: "Pengaturan", title: "Pengaturan Akun & Usaha" },
};

export function Sidebar({ activePage, onSelectPage, auth, lowStockCount = 0 }) {
  const initials = (auth?.business?.nama || "SS")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/[0.07] bg-[#0D1426] p-5 text-white md:flex">
      <div className="mb-10 flex items-center gap-3 px-1">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-blue-500 via-indigo-500 to-violet-600 text-white shadow-lg shadow-blue-500/25 ring-1 ring-white/15">
          <NavIcon id="products" className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-base font-extrabold tracking-tight text-white">
            SmartStock
          </h1>
          <p className="text-[11px] font-medium text-slate-400">
            Inventory Suite
          </p>
        </div>
      </div>

      <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
        Menu Utama
      </p>

      <div className="space-y-1">
        {MENU_ITEMS.map((item) => {
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectPage(item.id)}
              className={`group relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
                active
                  ? "border border-blue-400/20 bg-linear-to-r from-blue-500/20 via-indigo-500/12 to-transparent font-semibold text-white shadow-sm"
                  : "border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
              }`}
            >
              {active && (
                <span className="absolute top-1/2 left-0 h-5 w-1 -translate-y-1/2 rounded-r-full bg-blue-400" />
              )}
              <span
                className={
                  active
                    ? "text-blue-300"
                    : "text-slate-500 transition group-hover:text-slate-300"
                }
              >
                <NavIcon id={item.id} />
              </span>
              <span className="flex-1">{item.label}</span>
              {item.id === "products" && lowStockCount > 0 && (
                <span
                  title={`${lowStockCount} produk stok menipis/habis`}
                  className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300 ring-1 ring-amber-400/30 tabular-nums"
                >
                  {lowStockCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-auto rounded-2xl border border-white/[0.07] bg-linear-to-b from-[#151F36] to-[#11192C] p-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-xs font-bold text-blue-300 ring-1 ring-blue-400/25">
            {initials || "SS"}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">
              {auth?.business?.nama || "SmartStock"}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-slate-400">
              {auth?.user?.nama || auth?.user?.email || ""}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function TopHeader({
  activePage,
  auth,
  loading,
  theme = "dark",
  onToggleTheme,
  onRefresh,
  onLogout,
}) {
  const meta = PAGE_META[activePage] || PAGE_META.dashboard;
  const isLight = theme === "light";

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] bg-[#10182C]/90 px-5 py-4 backdrop-blur-md sm:px-8">
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-400">
          {auth?.business?.nama || "Manajemen Toko"}{" "}
          <span className="text-slate-600">/</span>{" "}
          <span className="text-slate-300">{meta.breadcrumb}</span>
        </p>

        <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
          {meta.title}
        </h2>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {onToggleTheme && (
          <button
            type="button"
            onClick={onToggleTheme}
            title={isLight ? "Beralih ke Mode Gelap" : "Beralih ke Mode Terang"}
            aria-label={isLight ? "Beralih ke Mode Gelap" : "Beralih ke Mode Terang"}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-blue-400/40 hover:bg-white/[0.08] active:scale-95"
          >
            {isLight ? <IconMoon /> : <IconSun />}
            <span className="hidden sm:inline">{isLight ? "Dark" : "Light"}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-blue-400/40 hover:bg-white/[0.08] active:scale-95 disabled:opacity-50"
        >
          <IconRefresh className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Memuat..." : "Refresh"}
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 transition hover:border-rose-400/50 hover:bg-rose-500/20"
        >
          <IconLogout className="h-3.5 w-3.5" />
          Keluar
        </button>
      </div>
    </header>
  );
}

export function MobileNav({ activePage, onSelectPage, lowStockCount = 0 }) {
  return (
    <nav
      aria-label="Navigasi utama mobile"
      className="grid grid-cols-2 gap-2 border-b border-white/[0.07] bg-[#0D1426] px-4 py-3 sm:grid-cols-3 md:hidden"
    >
      {MENU_ITEMS.map((item) => {
        const active = activePage === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectPage(item.id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
              active
                ? "border border-blue-400/25 bg-blue-500/15 text-blue-200"
                : "border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white"
            }`}
          >
            <NavIcon id={item.id} className="h-3.5 w-3.5" />
            <span>{item.label}</span>
            {item.id === "products" && lowStockCount > 0 && (
              <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 tabular-nums">
                {lowStockCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
