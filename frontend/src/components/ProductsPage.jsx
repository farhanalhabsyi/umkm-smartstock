import { useState } from "react";
import { FormField, Pagination, inputClass } from "./ui.jsx";
import { formatRupiah, getExpiryMeta } from "../utils/exportReports.js";
import { useDebouncedValue } from "../utils/useDebouncedValue.js";

const PAGE_SIZE = 15;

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

function IconPackage({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16.5 9.4 7.55 4.24" />
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.29 7 12 12 20.71 7" />
      <line x1="12" y1="22" x2="12" y2="12" />
    </svg>
  );
}

function IconSearch({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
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

function IconDownload({ className = "h-3.5 w-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function IconArchive({ className = "h-3.5 w-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="21 8 21 21 3 21 3 8" />
      <rect x="1" y="3" width="22" height="5" />
      <line x1="10" y1="12" x2="14" y2="12" />
    </svg>
  );
}

function IconEdit({ className = "h-3.5 w-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function IconRotateCcw({ className = "h-3.5 w-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
    </svg>
  );
}

function IconTrash({ className = "h-3.5 w-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

function IconX({ className = "h-3.5 w-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function IconBarcode({ className = "h-3.5 w-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 5v14" />
      <path d="M7 5v14" />
      <path d="M11 5v14" />
      <path d="M15 5v14" />
      <path d="M19 5v14" />
      <path d="M21 5v14" />
    </svg>
  );
}

export default function ProductsPage({
  products,
  categories,
  suppliers = [],
  archivedProducts,
  loading,
  saving,
  showArchived,
  showForm,
  editingId,
  form,
  searchTerm,
  stockFilter,
  selectedCategoryId,
  selectedSupplierId = null,
  onSearchChange,
  onStockFilterChange,
  onSelectCategoryFilter,
  onClearCategoryFilter,
  onSelectSupplierFilter,
  onClearSupplierFilter,
  onToggleArchived,
  onToggleForm,
  onAutoGenerateCode,
  onOpenScanForCode,
  onOpenScanForSearch,
  onFormChange,
  onFormSubmit,
  onFormCancel,
  onEdit,
  onDelete,
  onQuickRestock,
  onRestore,
  onPermanentDelete,
  onExportCSV,
  onExportExcel,
}) {
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("TERBARU");
  const debouncedSearchTerm = useDebouncedValue(searchTerm, 350);

  const filteredProducts = products.filter((product) => {
    const keyword = debouncedSearchTerm.trim().toLowerCase();

    const matchesSearch =
      !keyword ||
      product.nama.toLowerCase().includes(keyword) ||
      product.kode.toLowerCase().includes(keyword) ||
      (product.category?.nama ?? "").toLowerCase().includes(keyword) ||
      (product.supplier?.nama ?? "").toLowerCase().includes(keyword);

    const stok = Number(product.stok);
    const minimum = Number(product.stokMinimum);
    const isEmpty = stok <= 0;
    const isLow = stok > 0 && stok <= minimum;
    const expiry = getExpiryMeta(product.tanggalKedaluwarsa);
    const isExpiring =
      Boolean(expiry) &&
      (expiry.status === "EXPIRED" ||
        expiry.status === "CRITICAL" ||
        expiry.status === "SOON");

    const matchesStock =
      stockFilter === "SEMUA" ||
      (stockFilter === "HABIS" && isEmpty) ||
      (stockFilter === "MENIPIS" && (isEmpty || isLow)) ||
      (stockFilter === "AMAN" && stok > minimum) ||
      (stockFilter === "EXPIRING" && isExpiring);

    const matchesCategory =
      selectedCategoryId === null ||
      Number(product.categoryId ?? product.category?.id) ===
        Number(selectedCategoryId);

    const matchesSupplier =
      selectedSupplierId === null ||
      Number(product.supplierId ?? product.supplier?.id) ===
        Number(selectedSupplierId);

    return matchesSearch && matchesStock && matchesCategory && matchesSupplier;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "STOK_ASC":
        return Number(a.stok) - Number(b.stok);
      case "STOK_DESC":
        return Number(b.stok) - Number(a.stok);
      case "NAMA_ASC":
        return a.nama.localeCompare(b.nama, "id");
      case "HARGA_DESC":
        return Number(b.hargaJual) - Number(a.hargaJual);
      case "HARGA_ASC":
        return Number(a.hargaJual) - Number(b.hargaJual);
      case "EXPIRY_ASC": {
        const expA = getExpiryMeta(a.tanggalKedaluwarsa);
        const expB = getExpiryMeta(b.tanggalKedaluwarsa);
        const scoreA = expA ? expA.daysLeft : Number.MAX_SAFE_INTEGER;
        const scoreB = expB ? expB.daysLeft : Number.MAX_SAFE_INTEGER;
        return scoreA - scoreB || Number(b.id) - Number(a.id);
      }
      default:
        return Number(b.id) - Number(a.id);
    }
  });

  const filteredTotalUnits = sortedProducts.reduce(
    (sum, p) => sum + (Number(p.stok) || 0),
    0
  );
  const filteredSellingValue = sortedProducts.reduce(
    (sum, p) => sum + (Number(p.hargaJual) || 0) * (Number(p.stok) || 0),
    0
  );
  const filteredEmptyCount = sortedProducts.filter(
    (p) => Number(p.stok) <= 0
  ).length;
  const filteredLowOnlyCount = sortedProducts.filter(
    (p) => Number(p.stok) > 0 && Number(p.stok) <= Number(p.stokMinimum)
  ).length;
  const filteredAttentionCount = filteredEmptyCount + filteredLowOnlyCount;

  const hasActiveFilter =
    Boolean(searchTerm.trim()) ||
    stockFilter !== "SEMUA" ||
    selectedCategoryId !== null ||
    selectedSupplierId !== null ||
    sortBy !== "TERBARU";

  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = sortedProducts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  // Live profit preview inside form
  const formBeli = Number(form.hargaBeli);
  const formJual = Number(form.hargaJual);
  const hasFormPrices =
    form.hargaBeli !== "" &&
    form.hargaJual !== "" &&
    Number.isFinite(formBeli) &&
    Number.isFinite(formJual);
  const formProfit = formJual - formBeli;
  const formMarginPct =
    formBeli > 0 ? Math.round((formProfit / formBeli) * 100) : 0;

  const statusTabs = [
    { id: "SEMUA", label: "Semua", count: products.length },
    {
      id: "AMAN",
      label: "Aman",
      count: products.filter((p) => Number(p.stok) > Number(p.stokMinimum)).length,
    },
    {
      id: "MENIPIS",
      label: "Menipis",
      count: products.filter((p) => Number(p.stok) <= Number(p.stokMinimum)).length,
    },
    {
      id: "HABIS",
      label: "Habis",
      count: products.filter((p) => Number(p.stok) <= 0).length,
    },
    {
      id: "EXPIRING",
      label: "Exp ≤ 30 Hr",
      count: products.filter((p) => {
        const exp = getExpiryMeta(p.tanggalKedaluwarsa);
        return (
          exp &&
          (exp.status === "EXPIRED" ||
            exp.status === "CRITICAL" ||
            exp.status === "SOON")
        );
      }).length,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Catalog Hero Header */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-linear-to-br from-[#16223D] via-[#121C33] to-[#0E1629] p-6 shadow-2xl shadow-black/30">
        <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-emerald-500/12 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-48 w-48 rounded-full bg-blue-500/12 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
              <IconPackage className="h-3.5 w-3.5" />
              Katalog Inventaris
            </div>
            <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-white">
              Manajemen Produk
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Kelola harga beli, harga jual, margin keuntungan, arsip, dan stok setiap produk.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenScanForSearch && (
              <button
                type="button"
                onClick={onOpenScanForSearch}
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-400/30 bg-blue-500/12 px-3.5 py-2.5 text-xs font-semibold text-blue-200 transition hover:border-blue-400/50 hover:bg-blue-500/20"
              >
                <IconBarcode />
                Scan Cari
              </button>
            )}

            <button
              type="button"
              onClick={onExportCSV}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-blue-400/40 hover:bg-white/[0.08]"
            >
              <IconDownload />
              CSV
            </button>

            <button
              type="button"
              onClick={onExportExcel}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-400/40 hover:bg-white/[0.08]"
            >
              <IconDownload />
              Excel
            </button>

            <button
              type="button"
              onClick={onToggleArchived}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                showArchived
                  ? "border-purple-400/40 bg-purple-500/20 text-purple-200"
                  : "border-white/[0.1] bg-white/[0.04] text-slate-200 hover:border-purple-400/40 hover:bg-white/[0.08]"
              }`}
            >
              <IconArchive />
              {showArchived ? "Tutup Arsip" : "Arsip"}
            </button>

            <button
              type="button"
              onClick={onToggleForm}
              className="inline-flex items-center gap-1.5 rounded-xl bg-linear-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:from-emerald-400 hover:to-teal-400"
            >
              {showForm ? <IconX /> : <IconPlus className="h-3.5 w-3.5" />}
              {showForm ? "Tutup Form" : "Tambah Produk"}
            </button>
          </div>
        </div>

        {/* 4 Live Mini KPI Strip */}
        <div className="relative mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Produk Tampil
            </p>
            <p className="mt-1 text-xl font-bold text-white tabular-nums">
              {loading ? "..." : sortedProducts.length.toLocaleString("id-ID")}
              <span className="ml-1.5 text-xs font-normal text-slate-500">
                / {products.length}
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Total Unit
            </p>
            <p className="mt-1 text-xl font-bold text-blue-300 tabular-nums">
              {loading ? "..." : filteredTotalUnits.toLocaleString("id-ID")}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Valuasi Jual
            </p>
            <p className="mt-1 truncate text-xl font-bold text-emerald-300 tabular-nums">
              {loading ? "..." : formatCompactRupiah(filteredSellingValue)}
            </p>
          </div>

          <div
            className={`rounded-2xl border px-4 py-3 backdrop-blur-sm ${
              filteredAttentionCount > 0
                ? "border-amber-500/25 bg-amber-500/[0.06]"
                : "border-emerald-500/20 bg-emerald-500/[0.05]"
            }`}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Perlu Perhatian
            </p>
            <p
              className={`mt-1 text-xl font-bold tabular-nums ${
                filteredEmptyCount > 0
                  ? "text-rose-300"
                  : filteredLowOnlyCount > 0
                  ? "text-amber-300"
                  : "text-emerald-300"
              }`}
            >
              {loading
                ? "..."
                : filteredAttentionCount === 0
                ? "Semua Aman"
                : `${filteredAttentionCount} produk`}
            </p>
          </div>
        </div>
      </section>

      {/* Archived Products Drawer */}
      {showArchived && (
        <section className="overflow-hidden rounded-2xl border border-purple-500/30 bg-linear-to-b from-[#171E36] to-[#11182C] shadow-xl shadow-black/25">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] bg-purple-500/[0.07] px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300 ring-1 ring-purple-400/25">
                <IconArchive className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  Produk Diarsipkan
                </h3>
                <p className="text-xs text-slate-400">
                  Data arsip tetap aman di database dan dapat dipulihkan kapan saja.
                </p>
              </div>
            </div>

            <span className="rounded-full bg-purple-500/15 px-3 py-1 text-xs font-semibold text-purple-200 ring-1 ring-purple-400/25 tabular-nums">
              {archivedProducts.length} produk
            </span>
          </div>

          {archivedProducts.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-400">
              Belum ada produk yang diarsipkan.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-white/[0.06] bg-[#0B1120]/50 text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Kode</th>
                    <th className="px-5 py-3">Nama Produk</th>
                    <th className="px-5 py-3">Kategori</th>
                    <th className="px-5 py-3">Stok</th>
                    <th className="px-5 py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {archivedProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="px-5 py-3 font-mono text-xs text-slate-300">
                        {product.kode}
                      </td>
                      <td className="px-5 py-3 font-semibold text-white">
                        {product.nama}
                      </td>
                      <td className="px-5 py-3 text-slate-300">
                        {product.category?.nama ?? "-"}
                      </td>
                      <td className="px-5 py-3 text-slate-300 tabular-nums">
                        {product.stok} {product.satuan}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => onRestore(product.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500 hover:text-slate-950"
                          >
                            <IconRotateCcw />
                            Pulihkan
                          </button>
                          <button
                            type="button"
                            onClick={() => onPermanentDelete(product)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/30 transition hover:bg-rose-500 hover:text-white"
                          >
                            <IconTrash />
                            Hapus Permanen
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Add / Edit Product Form */}
      {showForm && (
        <form
          onSubmit={onFormSubmit}
          className="relative overflow-hidden rounded-2xl border border-emerald-500/25 bg-linear-to-b from-[#152038] to-[#10182B] p-5 text-white shadow-2xl shadow-black/30 sm:p-6"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-linear-to-r from-emerald-400 via-teal-400 to-blue-500" />

          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-400/25">
                {editingId !== null ? "Mode Edit" : "Produk Baru"}
              </span>
              <h4 className="mt-2 text-lg font-bold text-white">
                {editingId !== null
                  ? "Perbarui Informasi Produk"
                  : "Tambah Produk ke Katalog"}
              </h4>
            </div>

            {hasFormPrices && (
              <div className="rounded-xl border border-white/[0.08] bg-[#0B1120]/80 px-3.5 py-2 text-xs tabular-nums">
                <span className="text-slate-400">Estimasi Laba/Unit: </span>
                <span
                  className={`font-bold ${
                    formProfit >= 0 ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {formProfit >= 0 ? "+" : ""}
                  {formatRupiah(formProfit)}
                </span>
                {formBeli > 0 && (
                  <span className="ml-1.5 text-slate-400">
                    ({formMarginPct}%)
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <label
                  htmlFor="product-code-input"
                  className="text-sm font-medium text-slate-300"
                >
                  Kode Produk
                  {editingId !== null ? (
                    <span className="ml-1 text-red-500">*</span>
                  ) : (
                    <span className="ml-2 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 ring-1 ring-emerald-400/25">
                      Otomatis
                    </span>
                  )}
                </label>

                <div className="flex items-center gap-1.5">
                  {onOpenScanForCode && (
                    <button
                      type="button"
                      onClick={onOpenScanForCode}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 transition hover:border-emerald-400/50 hover:bg-emerald-500/20"
                    >
                      <IconBarcode className="h-3 w-3" />
                      Scan
                    </button>
                  )}

                  {editingId === null && onAutoGenerateCode && (
                    <button
                      type="button"
                      onClick={onAutoGenerateCode}
                      className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-semibold text-blue-300 transition hover:border-blue-400/40 hover:bg-blue-500/15"
                    >
                      ↻ Auto
                    </button>
                  )}
                </div>
              </div>

              <input
                id="product-code-input"
                name="kode"
                value={form.kode}
                onChange={onFormChange}
                placeholder="Otomatis sesuai kategori (mis. MKN-001, MNM-001)"
                maxLength={50}
                required={editingId !== null}
                className={`${inputClass} font-mono`}
              />

              {editingId === null && (
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Otomatis mengikuti kategori (mis. Makanan → MKN-001, Minuman → MNM-001) — boleh diubah manual atau scan barcode.
                </p>
              )}
            </div>

            <FormField label="Nama Produk" required>
              <input
                name="nama"
                value={form.nama}
                onChange={onFormChange}
                placeholder="Contoh: Mi Instan Goreng"
                maxLength={150}
                required
                className={inputClass}
              />
            </FormField>

            <FormField label="Kategori" required>
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={onFormChange}
                required
                className={inputClass}
              >
                <option value="">Pilih kategori</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.nama}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Satuan" required>
              <input
                name="satuan"
                value={form.satuan}
                onChange={onFormChange}
                placeholder="pcs, botol, bungkus, dus..."
                maxLength={30}
                required
                className={inputClass}
              />
            </FormField>

            <FormField label="Harga Beli (Rp)" required>
              <input
                name="hargaBeli"
                type="number"
                min="0"
                step="0.01"
                value={form.hargaBeli}
                onChange={onFormChange}
                placeholder="2500"
                required
                className={inputClass}
              />
            </FormField>

            <FormField label="Harga Jual (Rp)" required>
              <input
                name="hargaJual"
                type="number"
                min="0"
                step="0.01"
                value={form.hargaJual}
                onChange={onFormChange}
                placeholder="3500"
                required
                className={inputClass}
              />
            </FormField>

            <FormField
              label={
                editingId !== null
                  ? "Stok Saat Ini (otomatis tercatat di riwayat jika diubah)"
                  : "Stok Awal"
              }
              required
            >
              <input
                name="stok"
                type="number"
                min="0"
                step="1"
                value={form.stok}
                onChange={onFormChange}
                required
                className={inputClass}
              />
            </FormField>

            <FormField label="Stok Minimum" required>
              <input
                name="stokMinimum"
                type="number"
                min="0"
                step="1"
                value={form.stokMinimum}
                onChange={onFormChange}
                required
                className={inputClass}
              />
            </FormField>

            <FormField label="Supplier (Opsional)">
              <select
                name="supplierId"
                value={form.supplierId ?? ""}
                onChange={onFormChange}
                className={inputClass}
              >
                <option value="">Tanpa supplier</option>
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.nama}
                    {supplier.telepon ? ` (${supplier.telepon})` : ""}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Tanggal Kedaluwarsa (Opsional)">
              <input
                name="tanggalKedaluwarsa"
                type="date"
                value={form.tanggalKedaluwarsa ?? ""}
                onChange={onFormChange}
                className={inputClass}
              />
            </FormField>
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-white/[0.06] pt-4">
            <button
              type="button"
              onClick={onFormCancel}
              className="rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/[0.08]"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={saving || categories.length === 0}
              className="rounded-xl bg-linear-to-r from-emerald-500 to-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:from-emerald-400 hover:to-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Menyimpan..."
                : editingId !== null
                ? "Simpan Perubahan"
                : "Simpan Produk"}
            </button>
          </div>

          {categories.length === 0 && (
            <p className="mt-3 text-sm text-amber-300">
              Belum ada kategori. Tambahkan kategori terlebih dahulu di tab Kategori.
            </p>
          )}
        </form>
      )}

      {/* Main Catalog Surface: Filters + Table */}
      <section className="rounded-2xl border border-white/[0.07] bg-linear-to-b from-[#152038]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 sm:p-6">
        {/* Status Pill Bar + Dropdown Filters */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap rounded-xl border border-white/[0.07] bg-[#0B1120] p-1">
              {statusTabs.map((tab) => {
                const active = stockFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      onStockFilterChange(tab.id);
                      setPage(1);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-white/[0.05] text-slate-500"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange("");
                  onStockFilterChange("SEMUA");
                  onClearCategoryFilter();
                  if (onClearSupplierFilter) onClearSupplierFilter();
                  setSortBy("TERBARU");
                  setPage(1);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-blue-400/40 hover:text-white"
              >
                <IconX className="h-3 w-3" />
                Reset Filter
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500">
                <IconSearch />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari produk, SKU, kategori, supplier..."
                className={`${inputClass} pl-10 pr-9`}
              />
              {searchTerm && (
                <button
                  type="button"
                  aria-label="Hapus pencarian"
                  onClick={() => {
                    onSearchChange("");
                    setPage(1);
                  }}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <IconX className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="md:col-span-3">
              <select
                value={
                  selectedCategoryId === null ? "" : String(selectedCategoryId)
                }
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) onClearCategoryFilter();
                  else onSelectCategoryFilter(Number(val));
                  setPage(1);
                }}
                aria-label="Filter kategori"
                className={inputClass}
              >
                <option value="">Semua Kategori</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.nama}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={
                  selectedSupplierId === null ? "" : String(selectedSupplierId)
                }
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) onClearSupplierFilter?.();
                  else onSelectSupplierFilter?.(Number(val));
                  setPage(1);
                }}
                aria-label="Filter supplier"
                className={inputClass}
              >
                <option value="">Semua Supplier</option>
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.nama}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                aria-label="Urutkan produk"
                className={inputClass}
              >
                <option value="TERBARU">Urutkan: Terbaru</option>
                <option value="STOK_ASC">Stok: Paling Sedikit</option>
                <option value="STOK_DESC">Stok: Paling Banyak</option>
                <option value="NAMA_ASC">Nama: A – Z</option>
                <option value="HARGA_DESC">Harga Jual: Tertinggi</option>
                <option value="HARGA_ASC">Harga Jual: Terendah</option>
                <option value="EXPIRY_ASC">Kedaluwarsa: Terdekat</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Table */}
        <div className="mt-6">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">
              Memuat katalog produk...
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/[0.1] py-12 text-center">
              <p className="text-sm font-semibold text-slate-300">
                Belum ada produk di katalog Anda
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Klik tombol &ldquo;Tambah Produk&rdquo; di atas untuk mulai mencatat persediaan.
              </p>
            </div>
          ) : sortedProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/[0.1] py-12 text-center">
              <p className="text-sm font-semibold text-slate-300">
                Tidak ada produk yang cocok
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Coba ubah kata kunci pencarian atau reset filter di atas.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto rounded-xl border border-white/[0.06]">
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.07] bg-[#0B1120]/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      <th className="px-4 py-3.5">Produk & SKU</th>
                      <th className="px-4 py-3.5">Kategori & Supplier</th>
                      <th className="px-4 py-3.5">Harga & Margin</th>
                      <th className="px-4 py-3.5">Level Stok</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/[0.05]">
                    {paginatedProducts.map((product) => {
                      const stok = Number(product.stok);
                      const minimum = Math.max(Number(product.stokMinimum), 1);
                      const isEmpty = stok <= 0;
                      const isLow = stok > 0 && stok <= Number(product.stokMinimum);
                      const expiry = getExpiryMeta(product.tanggalKedaluwarsa);
                      const hargaBeli = Number(product.hargaBeli) || 0;
                      const hargaJual = Number(product.hargaJual) || 0;
                      const margin = hargaJual - hargaBeli;
                      const marginPct =
                        hargaBeli > 0 ? Math.round((margin / hargaBeli) * 100) : null;
                      const stockBarPct = Math.min(
                        100,
                        Math.round((stok / (minimum * 2)) * 100)
                      );

                      const initials = (product.nama || "PR")
                        .trim()
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((w) => w[0]?.toUpperCase() || "")
                        .join("");

                      return (
                        <tr
                          key={product.id}
                          className="group transition-colors hover:bg-white/[0.03]"
                        >
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#0B1120] text-xs font-bold text-blue-300">
                                {initials || "PR"}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-white">
                                  {product.nama}
                                </p>
                                <span className="mt-0.5 inline-block rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[11px] text-slate-400">
                                  {product.kode}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex flex-col items-start gap-1">
                              <span className="inline-flex rounded-lg border border-white/[0.08] bg-[#0B1120]/70 px-2.5 py-1 text-xs font-medium text-slate-300">
                                {product.category?.nama ?? "-"}
                              </span>
                              {product.supplier?.nama && (
                                <span className="text-[11px] font-medium text-emerald-300/90">
                                  Supplier: {product.supplier.nama}
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="px-4 py-4 tabular-nums">
                            <p className="font-bold text-slate-100">
                              {formatRupiah(hargaJual)}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-400">
                              Beli {formatRupiah(hargaBeli)} ·{" "}
                              <span
                                className={
                                  margin >= 0
                                    ? "font-semibold text-emerald-400"
                                    : "font-semibold text-rose-400"
                                }
                              >
                                {margin >= 0 ? "+" : ""}
                                {formatRupiah(margin)}
                                {marginPct !== null ? ` (${marginPct}%)` : ""}
                              </span>
                            </p>
                          </td>

                          <td className="px-4 py-4 tabular-nums">
                            <div className="w-32">
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="font-bold text-slate-100">
                                  {product.stok}{" "}
                                  <span className="text-xs font-normal text-slate-400">
                                    {product.satuan}
                                  </span>
                                </span>
                                <span className="text-[11px] text-slate-500">
                                  Min {product.stokMinimum}
                                </span>
                              </div>
                              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
                                <div
                                  className={`h-full rounded-full ${
                                    isEmpty
                                      ? "bg-rose-500"
                                      : isLow
                                      ? "bg-amber-400"
                                      : "bg-emerald-400"
                                  }`}
                                  style={{
                                    width: `${stok > 0 ? Math.max(stockBarPct, 8) : 0}%`,
                                  }}
                                />
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex flex-col items-start gap-1.5">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                  isEmpty
                                    ? "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/25"
                                    : isLow
                                    ? "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/25"
                                    : "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/25"
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    isEmpty
                                      ? "bg-rose-400"
                                      : isLow
                                      ? "bg-amber-400"
                                      : "bg-emerald-400"
                                  }`}
                                />
                                {isEmpty
                                  ? "Stok Habis"
                                  : isLow
                                  ? "Stok Menipis"
                                  : "Stok Aman"}
                              </span>

                              {expiry && (
                                <span
                                  title={`Tanggal kedaluwarsa: ${expiry.shortDate}`}
                                  className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold tabular-nums ${
                                    expiry.status === "EXPIRED"
                                      ? "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30"
                                      : expiry.status === "CRITICAL"
                                      ? "bg-orange-500/15 text-orange-300 ring-1 ring-orange-500/30"
                                      : expiry.status === "SOON"
                                      ? "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30"
                                      : "bg-white/[0.04] text-slate-400 ring-1 ring-white/[0.08]"
                                  }`}
                                >
                                  {expiry.label}
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => onQuickRestock(product)}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/12 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/25 transition hover:bg-emerald-500 hover:text-slate-950"
                              >
                                <IconPlus className="h-3 w-3" />
                                Stok
                              </button>

                              <button
                                type="button"
                                onClick={() => onEdit(product)}
                                className="inline-flex items-center gap-1 rounded-lg bg-blue-500/12 px-2.5 py-1.5 text-xs font-semibold text-blue-300 ring-1 ring-blue-500/25 transition hover:bg-blue-500 hover:text-white"
                              >
                                <IconEdit className="h-3 w-3" />
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() => onDelete(product)}
                                className="inline-flex items-center gap-1 rounded-lg bg-rose-500/12 px-2.5 py-1.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/25 transition hover:bg-rose-500 hover:text-white"
                              >
                                <IconArchive className="h-3 w-3" />
                                Arsip
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <Pagination
                currentPage={safePage}
                totalItems={sortedProducts.length}
                pageSize={PAGE_SIZE}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </section>
    </div>
  );
}
