import { useState } from "react";
import {
  formatRupiah,
  getExpiryMeta,
  summarizeRealizedFinancials,
} from "../utils/exportReports.js";

function formatCompactRupiah(value) {
  const num = Number(value) || 0;
  const abs = Math.abs(num);
  if (abs >= 1_000_000_000) {
    return `Rp ${(num / 1_000_000_000).toFixed(1).replace(".", ",")} M`;
  }
  if (abs >= 100_000_000) {
    return `Rp ${(num / 1_000_000).toFixed(1).replace(".", ",")} Jt`;
  }
  return formatRupiah(num);
}

function formatRelativeTime(dateString) {
  const date = new Date(dateString);
  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (Number.isNaN(diffSeconds)) return "-";
  if (diffSeconds < 60) return "Baru saja";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} menit lalu`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} hari lalu`;

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function toLocalDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function IconPackage({ className = "h-5 w-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16.5 9.4 7.55 4.24" />
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.29 7 12 12 20.71 7" />
      <line x1="12" y1="22" x2="12" y2="12" />
    </svg>
  );
}

function IconLayers({ className = "h-5 w-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  );
}

function IconActivity({ className = "h-5 w-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}

function IconAlert({ className = "h-5 w-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function IconCheckShield({ className = "h-6 w-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  );
}

function IconPlus({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function IconArrows({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="17 1 21 5 17 9" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <polyline points="7 23 3 19 7 15" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  );
}

function IconDownload({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function IconTrendUp({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}

function PremiumKpiCard({ icon, label, value, badge, badgeTone = "slate", accent = "blue" }) {
  const iconBoxClasses = {
    emerald: "bg-emerald-500/12 text-emerald-400 ring-1 ring-emerald-400/25 shadow-lg shadow-emerald-500/10",
    blue: "bg-blue-500/12 text-blue-400 ring-1 ring-blue-400/25 shadow-lg shadow-blue-500/10",
    violet: "bg-violet-500/12 text-violet-400 ring-1 ring-violet-400/25 shadow-lg shadow-violet-500/10",
    amber: "bg-amber-500/12 text-amber-400 ring-1 ring-amber-400/25 shadow-lg shadow-amber-500/10",
    rose: "bg-rose-500/12 text-rose-400 ring-1 ring-rose-400/25 shadow-lg shadow-rose-500/10",
  };

  const badgeClasses = {
    emerald: "bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/20",
    amber: "bg-amber-500/10 text-amber-300 ring-1 ring-amber-500/20",
    rose: "bg-rose-500/10 text-rose-300 ring-1 ring-rose-500/20",
    blue: "bg-blue-500/10 text-blue-300 ring-1 ring-blue-500/20",
    slate: "bg-white/[0.04] text-slate-300 ring-1 ring-white/[0.08]",
  };

  const glowBarClasses = {
    emerald: "from-emerald-500/80 via-teal-400/60 to-transparent",
    blue: "from-blue-500/80 via-cyan-400/60 to-transparent",
    violet: "from-violet-500/80 via-fuchsia-400/60 to-transparent",
    amber: "from-amber-500/80 via-orange-400/60 to-transparent",
    rose: "from-rose-500/80 via-pink-400/60 to-transparent",
  };

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-linear-to-b from-[#152038]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/[0.15] hover:shadow-2xl hover:shadow-blue-950/40">
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-linear-to-r opacity-60 transition-opacity duration-300 group-hover:opacity-100 ${
          glowBarClasses[accent] || glowBarClasses.blue
        }`}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            {label}
          </p>
          <p className="mt-2.5 truncate text-3xl font-bold tracking-tight text-white tabular-nums">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${
            iconBoxClasses[accent] || iconBoxClasses.blue
          }`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-4">
        <span
          className={`inline-flex max-w-full items-center truncate rounded-lg px-2.5 py-1 text-xs font-medium ${
            badgeClasses[badgeTone] || badgeClasses.slate
          }`}
        >
          {badge}
        </span>
      </div>
    </div>
  );
}

export default function DashboardPage({
  businessName,
  products,
  categories,
  stockMovements = [],
  loading,
  onQuickAddProduct,
  onQuickRecordStock,
  onQuickExportExcel,
  onQuickRestock,
  onQuickRecordExpired,
  onViewExpiringProducts,
  onSelectCategory,
  onViewAllStockHistory,
}) {
  const [topProductMode, setTopProductMode] = useState("stok");
  const [hoveredDayIndex, setHoveredDayIndex] = useState(null);

  const outOfStockProducts = products.filter((p) => Number(p.stok) <= 0);
  const lowOnlyProducts = products.filter(
    (p) => Number(p.stok) > 0 && Number(p.stok) <= Number(p.stokMinimum)
  );
  const lowStockProducts = [...outOfStockProducts, ...lowOnlyProducts];
  const safeStockProducts = products.filter(
    (p) => Number(p.stok) > Number(p.stokMinimum)
  );

  const totalStock = products.reduce(
    (total, product) => total + Number(product.stok || 0),
    0
  );
  const avgStockPerProduct =
    products.length > 0 ? Math.round(totalStock / products.length) : 0;

  const totalInventoryValue = products.reduce(
    (total, product) =>
      total + Number(product.hargaBeli || 0) * Number(product.stok || 0),
    0
  );
  const totalSellingValue = products.reduce(
    (total, product) =>
      total + Number(product.hargaJual || 0) * Number(product.stok || 0),
    0
  );
  const estimatedProfit = totalSellingValue - totalInventoryValue;
  const profitMarginPercent =
    totalInventoryValue > 0
      ? Math.round((estimatedProfit / totalInventoryValue) * 100)
      : 0;

  const stockHealth =
    products.length > 0
      ? Math.round((safeStockProducts.length / products.length) * 100)
      : 0;

  const realizedAll = summarizeRealizedFinancials(stockMovements);

  // Build 7-day movement series (local timezone)
  const today = new Date();
  const formattedToday = today.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const dailyBuckets = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - i));
    return {
      key: toLocalDateKey(d),
      shortDay: d.toLocaleDateString("id-ID", { weekday: "short" }),
      dateLabel: d.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
      }),
      masuk: 0,
      keluar: 0,
      count: 0,
    };
  });

  const bucketByKey = Object.fromEntries(dailyBuckets.map((b) => [b.key, b]));

  stockMovements.forEach((movement) => {
    const mDate = new Date(movement.tanggal);
    const key = toLocalDateKey(mDate);
    const bucket = bucketByKey[key];
    if (!bucket) return;
    const qty = Number(movement.jumlah) || 0;
    bucket.count += 1;
    if (movement.jenis === "MASUK") bucket.masuk += qty;
    else bucket.keluar += qty;
  });

  const recentTxCount = dailyBuckets.reduce((sum, d) => sum + d.count, 0);
  const recentInUnits = dailyBuckets.reduce((sum, d) => sum + d.masuk, 0);
  const recentOutUnits = dailyBuckets.reduce((sum, d) => sum + d.keluar, 0);
  const netFlow7Days = recentInUnits - recentOutUnits;
  const maxDailyUnit = Math.max(
    ...dailyBuckets.flatMap((d) => [d.masuk, d.keluar]),
    1
  );
  const activeDay =
    hoveredDayIndex !== null
      ? dailyBuckets[hoveredDayIndex]
      : dailyBuckets[dailyBuckets.length - 1];

  // Top 5 products (toggleable between Stock Qty and Asset Value)
  const topProducts = [...products]
    .map((p) => ({
      ...p,
      assetValue: (Number(p.hargaJual) || 0) * (Number(p.stok) || 0),
    }))
    .sort((a, b) =>
      topProductMode === "stok"
        ? Number(b.stok) - Number(a.stok)
        : b.assetValue - a.assetValue
    )
    .slice(0, 5);

  const maxTopMetric = Math.max(
    ...topProducts.map((p) =>
      topProductMode === "stok" ? Number(p.stok) || 0 : p.assetValue
    ),
    1
  );

  // Category portfolio
  const categoryDistribution = categories
    .map((category) => {
      const catProducts = products.filter(
        (p) =>
          Number(p.categoryId) === Number(category.id) ||
          Number(p.category?.id) === Number(category.id)
      );
      const catUnits = catProducts.reduce(
        (sum, p) => sum + (Number(p.stok) || 0),
        0
      );
      const catValue = catProducts.reduce(
        (sum, p) => sum + (Number(p.hargaJual) || 0) * (Number(p.stok) || 0),
        0
      );
      const catLow = catProducts.filter(
        (p) => Number(p.stok) <= Number(p.stokMinimum)
      ).length;

      return {
        id: category.id,
        nama: category.nama,
        productCount: catProducts.length,
        totalUnits: catUnits,
        totalValue: catValue,
        lowCount: catLow,
        sharePercent:
          products.length > 0
            ? Math.round((catProducts.length / products.length) * 100)
            : 0,
      };
    })
    .sort(
      (a, b) =>
        b.totalValue - a.totalValue ||
        b.productCount - a.productCount
    );

  const maxCategoryValue = Math.max(
    ...categoryDistribution.map((c) => c.totalValue),
    1
  );

  const latestMovements = stockMovements.slice(0, 5);

  const prioritizedLowStock = [...lowStockProducts]
    .sort((a, b) => {
      const ratioA = Number(a.stok) / Math.max(Number(a.stokMinimum), 1);
      const ratioB = Number(b.stok) / Math.max(Number(b.stokMinimum), 1);
      return ratioA - ratioB || Number(a.stok) - Number(b.stok);
    })
    .slice(0, 6);

  const expiringProducts = products
    .map((p) => ({ ...p, expiry: getExpiryMeta(p.tanggalKedaluwarsa) }))
    .filter(
      (p) =>
        p.expiry &&
        (p.expiry.status === "EXPIRED" ||
          p.expiry.status === "CRITICAL" ||
          p.expiry.status === "SOON")
    )
    .sort((a, b) => a.expiry.daysLeft - b.expiry.daysLeft);

  const expiredCount = expiringProducts.filter(
    (p) => p.expiry.status === "EXPIRED"
  ).length;
  const criticalExpiryCount = expiringProducts.filter(
    (p) => p.expiry.status === "CRITICAL"
  ).length;
  const soonExpiryCount = expiringProducts.filter(
    (p) => p.expiry.status === "SOON"
  ).length;

  // Donut gauge SVG calculations
  const gaugeRadius = 64;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeDashOffset =
    gaugeCircumference - (stockHealth / 100) * gaugeCircumference;
  const healthLabel =
    products.length === 0
      ? "Belum Ada Data"
      : stockHealth >= 80
      ? "Sangat Sehat"
      : stockHealth >= 50
      ? "Cukup Stabil"
      : "Perlu Restock";
  const healthTone =
    stockHealth >= 70
      ? {
          text: "text-emerald-400",
          strokeStart: "#10B981",
          strokeEnd: "#2DD4BF",
          pill: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/25",
        }
      : stockHealth >= 40
      ? {
          text: "text-amber-400",
          strokeStart: "#F59E0B",
          strokeEnd: "#FBBF24",
          pill: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/25",
        }
      : {
          text: "text-rose-400",
          strokeStart: "#F43F5E",
          strokeEnd: "#FB7185",
          pill: "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/25",
        };

  return (
    <div className="space-y-6">
      {/* Executive Hero Valuation Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-linear-to-br from-[#16223D] via-[#121C33] to-[#0E1629] p-6 shadow-2xl shadow-black/30 sm:p-7">
        {/* Ambient Radial Glows */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-blue-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 xl:flex-row xl:items-center">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 font-semibold text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                Live · {businessName || "SmartStock"}
              </span>
              <span className="text-slate-400">{formattedToday}</span>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                Potensi Nilai Penjualan Persediaan
              </p>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
                <h3 className="bg-linear-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent tabular-nums sm:text-4xl">
                  {loading ? "Memuat..." : formatRupiah(totalSellingValue)}
                </h3>

                {!loading && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${
                      estimatedProfit >= 0
                        ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/25"
                        : "bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/25"
                    }`}
                  >
                    <IconTrendUp className="h-3.5 w-3.5" />
                    Margin {profitMarginPercent}%
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2 backdrop-blur-sm">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  Nilai Modal
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-100 tabular-nums">
                  {loading ? "..." : formatCompactRupiah(totalInventoryValue)}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-400/15 bg-emerald-500/[0.06] px-3.5 py-2 backdrop-blur-sm">
                <p className="text-[11px] uppercase tracking-wider text-emerald-300/80">
                  Estimasi Laba Kotor
                </p>
                <p className="mt-0.5 text-sm font-bold text-emerald-300 tabular-nums">
                  {loading
                    ? "..."
                    : `${estimatedProfit >= 0 ? "+" : ""}${formatCompactRupiah(
                        estimatedProfit
                      )}`}
                </p>
              </div>

              <div className="rounded-xl border border-blue-400/15 bg-blue-500/[0.06] px-3.5 py-2 backdrop-blur-sm">
                <p className="text-[11px] uppercase tracking-wider text-blue-300/80">
                  Omzet / Laba Realisasi
                </p>
                <p className="mt-0.5 text-sm font-bold text-blue-300 tabular-nums">
                  {loading
                    ? "..."
                    : `${formatCompactRupiah(realizedAll.omzet)} (${
                        realizedAll.labaRealisasi >= 0 ? "+" : ""
                      }${formatCompactRupiah(realizedAll.labaRealisasi)})`}
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2 backdrop-blur-sm">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  Arus Netto 7 Hari
                </p>
                <p
                  className={`mt-0.5 text-sm font-bold tabular-nums ${
                    netFlow7Days >= 0 ? "text-blue-300" : "text-rose-300"
                  }`}
                >
                  {loading
                    ? "..."
                    : `${netFlow7Days >= 0 ? "+" : ""}${netFlow7Days.toLocaleString(
                        "id-ID"
                      )} unit`}
                </p>
              </div>
            </div>
          </div>

          {/* Executive Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5 xl:flex-col xl:items-stretch">
            <button
              type="button"
              onClick={onQuickAddProduct}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-emerald-500 to-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:from-emerald-400 hover:to-teal-400"
            >
              <IconPlus className="h-4 w-4" />
              Tambah Produk
            </button>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onQuickRecordStock}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-blue-400/25 bg-blue-500/12 px-4 py-2.5 text-xs font-semibold text-blue-200 transition hover:border-blue-400/50 hover:bg-blue-500/20"
              >
                <IconArrows className="h-3.5 w-3.5" />
                Catat Stok
              </button>

              <button
                type="button"
                onClick={onQuickExportExcel}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-400/40 hover:bg-white/[0.08]"
              >
                <IconDownload className="h-3.5 w-3.5" />
                Ekspor Excel
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Executive KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <PremiumKpiCard
          icon={<IconPackage />}
          label="Total Katalog"
          value={loading ? "..." : products.length.toLocaleString("id-ID")}
          badge={
            loading ? "Memuat..." : `${categories.length} kategori aktif`
          }
          badgeTone="blue"
          accent="blue"
        />

        <PremiumKpiCard
          icon={<IconLayers />}
          label="Total Unit Stok"
          value={loading ? "..." : totalStock.toLocaleString("id-ID")}
          badge={
            loading
              ? "Memuat..."
              : `Rata-rata ${avgStockPerProduct.toLocaleString("id-ID")} unit / produk`
          }
          badgeTone="slate"
          accent="violet"
        />

        <PremiumKpiCard
          icon={<IconActivity />}
          label="Transaksi 7 Hari"
          value={loading ? "..." : recentTxCount.toLocaleString("id-ID")}
          badge={
            loading
              ? "Memuat..."
              : `+${recentInUnits.toLocaleString("id-ID")} masuk · -${recentOutUnits.toLocaleString("id-ID")} keluar`
          }
          badgeTone="emerald"
          accent="emerald"
        />

        <PremiumKpiCard
          icon={<IconAlert />}
          label="Perlu Restock"
          value={loading ? "..." : lowStockProducts.length.toLocaleString("id-ID")}
          badge={
            loading
              ? "Memuat..."
              : lowStockProducts.length === 0
              ? "Seluruh stok aman"
              : `${outOfStockProducts.length} habis · ${lowOnlyProducts.length} menipis`
          }
          badgeTone={
            lowStockProducts.length === 0
              ? "emerald"
              : outOfStockProducts.length > 0
              ? "rose"
              : "amber"
          }
          accent={
            lowStockProducts.length === 0
              ? "emerald"
              : outOfStockProducts.length > 0
              ? "rose"
              : "amber"
          }
        />
      </section>

      {/* Visual Analytics Row: 7-Day Interactive SVG Chart + Donut Health Gauge */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* 7-Day Stock Movement Dual-Bar Chart */}
        <section className="rounded-2xl border border-white/[0.07] bg-linear-to-b from-[#152038]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 sm:p-6 xl:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white">
                Tren Pergerakan Stok (7 Hari)
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Perbandingan volume barang masuk & keluar harian
              </p>
            </div>

            {activeDay && (
              <div className="rounded-xl border border-white/[0.08] bg-[#0B1120]/80 px-3 py-1.5 text-xs tabular-nums">
                <span className="font-semibold text-slate-300">
                  {activeDay.dateLabel}:
                </span>{" "}
                <span className="font-semibold text-emerald-400">
                  +{activeDay.masuk}
                </span>{" "}
                <span className="text-slate-600">/</span>{" "}
                <span className="font-semibold text-rose-400">
                  -{activeDay.keluar}
                </span>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
              Stok Masuk ({recentInUnits.toLocaleString("id-ID")})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-rose-400" />
              Stok Keluar ({recentOutUnits.toLocaleString("id-ID")})
            </span>
          </div>

          <div className="mt-5">
            {loading ? (
              <div className="flex h-48 items-center justify-center text-sm text-slate-500">
                Memuat grafik tren...
              </div>
            ) : (
              <div className="w-full overflow-x-auto">
                <svg
                  viewBox="0 0 560 205"
                  className="h-52 w-full min-w-[420px]"
                  role="img"
                  aria-label="Grafik tren pergerakan stok 7 hari terakhir"
                >
                  <defs>
                    <linearGradient id="barMasuk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#34D399" />
                      <stop offset="100%" stopColor="#059669" stopOpacity="0.75" />
                    </linearGradient>
                    <linearGradient id="barKeluar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FB7185" />
                      <stop offset="100%" stopColor="#E11D48" stopOpacity="0.75" />
                    </linearGradient>
                  </defs>

                  {/* Gridlines */}
                  {[0, 0.5, 1].map((ratio, idx) => {
                    const y = 160 - ratio * 135;
                    const tickVal = Math.round(maxDailyUnit * ratio);
                    return (
                      <g key={idx}>
                        <line
                          x1="36"
                          y1={y}
                          x2="548"
                          y2={y}
                          stroke="rgba(148,163,184,0.12)"
                          strokeDasharray={ratio === 0 ? "none" : "4 4"}
                        />
                        <text
                          x="28"
                          y={y + 4}
                          textAnchor="end"
                          fill="#64748B"
                          fontSize="10"
                        >
                          {tickVal}
                        </text>
                      </g>
                    );
                  })}

                  {/* Bars */}
                  {dailyBuckets.map((day, idx) => {
                    const groupX = 48 + idx * 72;
                    const masukHeight =
                      day.masuk > 0
                        ? Math.max((day.masuk / maxDailyUnit) * 135, 6)
                        : 3;
                    const keluarHeight =
                      day.keluar > 0
                        ? Math.max((day.keluar / maxDailyUnit) * 135, 6)
                        : 3;
                    const isFocused = hoveredDayIndex === idx;

                    return (
                      <g
                        key={day.key}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredDayIndex(idx)}
                        onMouseLeave={() => setHoveredDayIndex(null)}
                        onClick={() =>
                          setHoveredDayIndex((prev) =>
                            prev === idx ? null : idx
                          )
                        }
                      >
                        <rect
                          x={groupX - 6}
                          y={16}
                          width={58}
                          height={150}
                          rx="10"
                          fill={
                            isFocused
                              ? "rgba(59,130,246,0.09)"
                              : "transparent"
                          }
                        />

                        {/* Masuk Bar */}
                        <rect
                          x={groupX + 3}
                          y={160 - masukHeight}
                          width={17}
                          height={masukHeight}
                          rx="5"
                          fill={
                            day.masuk > 0
                              ? "url(#barMasuk)"
                              : "rgba(148,163,184,0.15)"
                          }
                        />

                        {/* Keluar Bar */}
                        <rect
                          x={groupX + 25}
                          y={160 - keluarHeight}
                          width={17}
                          height={keluarHeight}
                          rx="5"
                          fill={
                            day.keluar > 0
                              ? "url(#barKeluar)"
                              : "rgba(148,163,184,0.15)"
                          }
                        />

                        <text
                          x={groupX + 23}
                          y="179"
                          textAnchor="middle"
                          fill={isFocused ? "#E2E8F0" : "#94A3B8"}
                          fontSize="11"
                          fontWeight={isFocused ? "700" : "500"}
                        >
                          {day.shortDay}
                        </text>
                        <text
                          x={groupX + 23}
                          y="194"
                          textAnchor="middle"
                          fill="#64748B"
                          fontSize="9.5"
                        >
                          {day.dateLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}
          </div>
        </section>

        {/* Donut Ring Gauge: Stock Health */}
        <section className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-linear-to-b from-[#152038]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 sm:p-6 xl:col-span-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">Kesehatan Stok</h3>
              <p className="mt-1 text-xs text-slate-400">
                Proporsi produk aman dibanding batas minimum
              </p>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${healthTone.pill}`}
            >
              {healthLabel}
            </span>
          </div>

          <div className="my-5 flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
            <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
              <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
                <defs>
                  <linearGradient id="healthRingGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={healthTone.strokeStart} />
                    <stop offset="100%" stopColor={healthTone.strokeEnd} />
                  </linearGradient>
                </defs>
                <circle
                  cx="80"
                  cy="80"
                  r={gaugeRadius}
                  fill="none"
                  stroke="rgba(148,163,184,0.12)"
                  strokeWidth="14"
                />
                <circle
                  cx="80"
                  cy="80"
                  r={gaugeRadius}
                  fill="none"
                  stroke="url(#healthRingGrad)"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={gaugeCircumference}
                  strokeDashoffset={loading ? gaugeCircumference : gaugeDashOffset}
                  className="transition-all duration-700"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span
                  className={`text-3xl font-extrabold tracking-tight tabular-nums ${healthTone.text}`}
                >
                  {loading ? "..." : `${stockHealth}%`}
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-slate-400">
                  Stok Aman
                </span>
              </div>
            </div>

            <div className="w-full space-y-2.5 sm:max-w-[180px]">
              <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0B1120]/60 px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-2 text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  Aman
                </span>
                <span className="font-bold text-white tabular-nums">
                  {safeStockProducts.length}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0B1120]/60 px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-2 text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  Menipis
                </span>
                <span className="font-bold text-amber-300 tabular-nums">
                  {lowOnlyProducts.length}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0B1120]/60 px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-2 text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  Habis (0)
                </span>
                <span className="font-bold text-rose-300 tabular-nums">
                  {outOfStockProducts.length}
                </span>
              </div>
            </div>
          </div>

          <p className="border-t border-white/[0.06] pt-3 text-xs text-slate-400">
            {loading
              ? "Memuat status inventaris..."
              : `${safeStockProducts.length} dari ${products.length} produk aktif berada di atas stok minimum.`}
          </p>
        </section>
      </div>

      {/* Product Rankings (Toggleable) & Category Portfolio */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/[0.07] bg-linear-to-b from-[#152038]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white">Top 5 Produk</h3>
              <p className="mt-0.5 text-xs text-slate-400">
                {topProductMode === "stok"
                  ? "Urutan berdasarkan jumlah unit terbanyak"
                  : "Urutan berdasarkan valuasi harga jual tertinggi"}
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0B1120] p-1 text-xs">
              <button
                type="button"
                onClick={() => setTopProductMode("stok")}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  topProductMode === "stok"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Stok
              </button>
              <button
                type="button"
                onClick={() => setTopProductMode("nilai")}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  topProductMode === "nilai"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Nilai Aset
              </button>
            </div>
          </div>

          {loading ? (
            <p className="py-6 text-sm text-slate-400">Memuat data produk...</p>
          ) : topProducts.length === 0 ? (
            <p className="py-6 text-sm text-slate-400">
              Belum ada produk terdaftar.
            </p>
          ) : (
            <div className="space-y-4">
              {topProducts.map((product, index) => {
                const metric =
                  topProductMode === "stok"
                    ? Number(product.stok) || 0
                    : product.assetValue;
                const percentage = (metric / maxTopMetric) * 100;

                return (
                  <div key={product.id} className="space-y-2">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0B1120] text-[11px] font-bold text-slate-300">
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-100">
                            {product.nama}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {product.category?.nama ?? "Tanpa kategori"} ·{" "}
                            {product.stok} {product.satuan}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 font-bold text-white tabular-nums">
                        {topProductMode === "stok"
                          ? `${Number(product.stok).toLocaleString("id-ID")} ${product.satuan}`
                          : formatCompactRupiah(product.assetValue)}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-[#0B1120]">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          topProductMode === "stok"
                            ? "bg-linear-to-r from-blue-500 to-violet-500"
                            : "bg-linear-to-r from-emerald-500 to-cyan-400"
                        }`}
                        style={{ width: `${Math.max(percentage, metric > 0 ? 5 : 0)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Category Portfolio */}
        <section className="rounded-2xl border border-white/[0.07] bg-linear-to-b from-[#152038]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 sm:p-6">
          <div className="mb-5">
            <h3 className="text-base font-bold text-white">
              Portofolio Kategori
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Distribusi produk & nilai persediaan · klik untuk filter
            </p>
          </div>

          {loading ? (
            <p className="py-6 text-sm text-slate-400">Memuat kategori...</p>
          ) : categoryDistribution.length === 0 ? (
            <p className="py-6 text-sm text-slate-400">
              Belum ada kategori terdaftar.
            </p>
          ) : (
            <div className="space-y-3.5">
              {categoryDistribution.slice(0, 5).map((cat) => {
                const widthPct = (cat.totalValue / maxCategoryValue) * 100;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className="group block w-full rounded-xl border border-white/[0.05] bg-[#0B1120]/50 p-3 text-left transition hover:border-blue-400/35 hover:bg-[#0B1120]/90"
                  >
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate font-semibold text-slate-100 group-hover:text-blue-300">
                          {cat.nama}
                        </span>
                        <span className="rounded-md bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">
                          {cat.sharePercent}%
                        </span>
                        {cat.lowCount > 0 && (
                          <span className="rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                            {cat.lowCount} menipis
                          </span>
                        )}
                      </div>

                      <span className="shrink-0 text-xs font-bold text-emerald-400 tabular-nums">
                        {formatCompactRupiah(cat.totalValue)}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                      <span>
                        {cat.productCount} produk ·{" "}
                        {cat.totalUnits.toLocaleString("id-ID")} unit
                      </span>
                      <span className="text-blue-400 opacity-0 transition group-hover:opacity-100">
                        Buka →
                      </span>
                    </div>

                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-emerald-400 to-teal-400 transition-all duration-500"
                        style={{
                          width: `${cat.totalValue > 0 ? Math.max(widthPct, 6) : 0}%`,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Operations Row: Timeline Feed + Priority Restock Center */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Timeline Feed */}
        <section className="rounded-2xl border border-white/[0.07] bg-linear-to-b from-[#152038]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 sm:p-6 xl:col-span-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white">
                Timeline Aktivitas Stok
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                5 pergerakan keluar-masuk terbaru
              </p>
            </div>

            <button
              type="button"
              onClick={onViewAllStockHistory}
              className="rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-blue-300 transition hover:border-blue-400/40 hover:bg-blue-500/10"
            >
              Lihat Semua →
            </button>
          </div>

          {loading ? (
            <p className="py-6 text-sm text-slate-400">Memuat aktivitas...</p>
          ) : latestMovements.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/[0.08] py-10 text-center text-sm text-slate-400">
              Belum ada aktivitas pergerakan stok.
            </div>
          ) : (
            <div className="relative space-y-4 pl-6 before:absolute before:top-2 before:bottom-2 before:left-[9px] before:w-px before:bg-white/[0.08]">
              {latestMovements.map((movement) => {
                const isIn = movement.jenis === "MASUK";

                return (
                  <div
                    key={movement.id}
                    className="relative flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.05] bg-[#0B1120]/55 px-4 py-3"
                  >
                    <span
                      className={`absolute -left-6 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full ring-4 ring-[#131C33] ${
                        isIn
                          ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]"
                          : "bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.75)]"
                      }`}
                    />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {movement.product?.nama ?? "-"}{" "}
                        <span className="text-xs font-normal text-slate-500">
                          {movement.product?.kode ?? ""}
                        </span>
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-400">
                        {formatRelativeTime(movement.tanggal)}
                        {movement.catatan ? ` · ${movement.catatan}` : ""}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                        isIn
                          ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/25"
                          : "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/25"
                      }`}
                    >
                      {isIn ? "+" : "-"}
                      {movement.jumlah} {movement.product?.satuan ?? ""}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Priority Restock Center */}
        <section className="rounded-2xl border border-white/[0.07] bg-linear-to-b from-[#152038]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 sm:p-6 xl:col-span-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white">
                Pusat Prioritas Restock
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Produk yang perlu segera ditambah stoknya
              </p>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-xs font-bold tabular-nums ${
                lowStockProducts.length === 0
                  ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/25"
                  : "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/25"
              }`}
            >
              {lowStockProducts.length === 0
                ? "Semua Aman"
                : `${lowStockProducts.length} Perlu Aksi`}
            </span>
          </div>

          {loading ? (
            <p className="py-6 text-sm text-slate-400">Memeriksa stok...</p>
          ) : prioritizedLowStock.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.05] px-5 py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-400/25">
                <IconCheckShield />
              </div>
              <p className="mt-3 text-sm font-bold text-emerald-300">
                Kondisi Persediaan Prima
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-400">
                Seluruh produk aktif saat ini memiliki jumlah stok di atas batas minimum.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {prioritizedLowStock.map((product) => {
                const stok = Number(product.stok);
                const minimum = Math.max(Number(product.stokMinimum), 1);
                const fillPct = Math.min(100, Math.max(0, (stok / minimum) * 100));
                const status =
                  stok <= 0
                    ? "Habis"
                    : stok <= minimum * 0.5
                    ? "Kritis"
                    : "Menipis";
                const badgeClass =
                  status === "Habis"
                    ? "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30"
                    : status === "Kritis"
                    ? "bg-orange-500/15 text-orange-300 ring-1 ring-orange-500/30"
                    : "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30";
                const barClass =
                  status === "Habis"
                    ? "bg-rose-500"
                    : status === "Kritis"
                    ? "bg-orange-400"
                    : "bg-amber-400";

                return (
                  <div
                    key={product.id}
                    className="rounded-xl border border-white/[0.06] bg-[#0B1120]/60 p-3.5 transition hover:border-amber-400/30"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-semibold text-white">
                            {product.nama}
                          </p>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${badgeClass}`}
                          >
                            {status}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
                          Sisa{" "}
                          <span className="font-semibold text-slate-200">
                            {product.stok} {product.satuan}
                          </span>{" "}
                          dari min. {product.stokMinimum}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onQuickRestock(product)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500 hover:text-slate-950"
                      >
                        <IconPlus className="h-3.5 w-3.5" />
                        Restock
                      </button>
                    </div>

                    <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full ${barClass}`}
                        style={{ width: `${stok > 0 ? Math.max(fillPct, 8) : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              {lowStockProducts.length > prioritizedLowStock.length && (
                <p className="pt-1 text-center text-xs text-slate-400">
                  +{lowStockProducts.length - prioritizedLowStock.length} produk menipis lainnya di tab Produk
                </p>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Expiry Alert Center (H-30 / H-7 / Expired) */}
      {!loading && expiringProducts.length > 0 && (
        <section className="relative overflow-hidden rounded-2xl border border-rose-500/25 bg-linear-to-b from-[#1A1C33]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 sm:p-6">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-linear-to-r from-rose-500 via-amber-400 to-transparent" />

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white">
                Peringatan Kedaluwarsa (H-30 &amp; H-7)
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Prioritaskan penjualan atau catat pemusnahan barang yang mendekati / melewati tanggal kedaluwarsa
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {expiredCount > 0 && (
                <span className="rounded-full bg-rose-500/15 px-2.5 py-1 text-xs font-bold text-rose-300 ring-1 ring-rose-500/30 tabular-nums">
                  {expiredCount} Expired
                </span>
              )}
              {criticalExpiryCount > 0 && (
                <span className="rounded-full bg-orange-500/15 px-2.5 py-1 text-xs font-bold text-orange-300 ring-1 ring-orange-500/30 tabular-nums">
                  {criticalExpiryCount} H-7
                </span>
              )}
              {soonExpiryCount > 0 && (
                <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-300 ring-1 ring-amber-500/30 tabular-nums">
                  {soonExpiryCount} H-30
                </span>
              )}
              {onViewExpiringProducts && (
                <button
                  type="button"
                  onClick={onViewExpiringProducts}
                  className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-1 text-xs font-semibold text-slate-200 transition hover:border-blue-400/40 hover:text-white"
                >
                  Lihat di Produk →
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {expiringProducts.slice(0, 6).map((product) => {
              const isExpired = product.expiry.status === "EXPIRED";
              const isCritical = product.expiry.status === "CRITICAL";
              const pillClass = isExpired
                ? "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30"
                : isCritical
                ? "bg-orange-500/15 text-orange-300 ring-1 ring-orange-500/30"
                : "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30";

              return (
                <div
                  key={product.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#0B1120]/70 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {product.nama}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
                        {product.kode} · Stok{" "}
                        <span className="font-semibold text-slate-200">
                          {product.stok} {product.satuan}
                        </span>
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${pillClass}`}
                    >
                      {product.expiry.label}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5 text-xs">
                    <span className="text-slate-400 tabular-nums">
                      Tgl Exp: {product.expiry.shortDate}
                    </span>

                    {isExpired && Number(product.stok) > 0 && onQuickRecordExpired ? (
                      <button
                        type="button"
                        onClick={() => onQuickRecordExpired(product)}
                        className="rounded-lg bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/30 transition hover:bg-rose-500 hover:text-white"
                      >
                        Catat Rusak/Exp
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onViewExpiringProducts}
                        className="font-semibold text-blue-300 hover:text-blue-200"
                      >
                        Cek Katalog →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
