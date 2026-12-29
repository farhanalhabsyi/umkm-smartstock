import { useState } from "react";
import { FormField, Pagination, inputClass } from "./ui.jsx";
import {
  STOCK_REASON_LABELS,
  formatRupiah,
  getMovementPrices,
  getMovementReason,
} from "../utils/exportReports.js";
import { useDebouncedValue } from "../utils/useDebouncedValue.js";

const PAGE_SIZE = 15;

const REASON_OPTIONS_BY_TYPE = {
  MASUK: [
    { value: "RESTOCK", label: "Restock / Beli Supplier" },
    { value: "RETUR", label: "Retur Pelanggan" },
    { value: "PENYESUAIAN", label: "Penyesuaian Stok" },
    { value: "LAINNYA", label: "Lainnya" },
  ],
  KELUAR: [
    { value: "PENJUALAN", label: "Penjualan (Masuk Omzet)" },
    { value: "RUSAK", label: "Rusak / Kedaluwarsa" },
    { value: "PENYESUAIAN", label: "Penyesuaian Stok" },
    { value: "LAINNYA", label: "Lainnya" },
  ],
};

function toLocalDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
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

function IconDownload({ className = "h-3.5 w-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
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

function IconArrowUpCircle({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="16 12 12 8 8 12" />
      <line x1="12" y1="16" x2="12" y2="8" />
    </svg>
  );
}

function IconArrowDownCircle({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="8 12 12 16 16 12" />
      <line x1="12" y1="8" x2="12" y2="16" />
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

export default function StockHistoryPage({
  businessName,
  products,
  stockMovements,
  loading,
  stockSaving,
  stockForm,
  stockSearch,
  stockTypeFilter,
  stockDateFrom,
  stockDateTo,
  onStockChange,
  onStockSubmit,
  onOpenScanForStock,
  onStockSearchChange,
  onStockTypeFilterChange,
  onStockDateFromChange,
  onStockDateToChange,
  onResetStockFilters,
  onExportStockCSV,
  onExportStockExcel,
}) {
  const [page, setPage] = useState(1);

  const selectedProduct = products.find(
    (p) => Number(p.id) === Number(stockForm.productId)
  );
  const parsedQty = Number(stockForm.jumlah);
  const validQty = Number.isInteger(parsedQty) && parsedQty > 0;
  const currentStock = selectedProduct ? Number(selectedProduct.stok) : 0;
  const projectedStock =
    selectedProduct && validQty
      ? stockForm.jenis === "MASUK"
        ? currentStock + parsedQty
        : currentStock - parsedQty
      : null;
  const isInsufficientStock =
    selectedProduct &&
    stockForm.jenis === "KELUAR" &&
    validQty &&
    parsedQty > currentStock;
  const activeReason =
    stockForm.alasan ||
    (stockForm.jenis === "KELUAR" ? "PENJUALAN" : "RESTOCK");
  const reasonOptions =
    REASON_OPTIONS_BY_TYPE[stockForm.jenis] || REASON_OPTIONS_BY_TYPE.MASUK;
  const simulatedBuyValue =
    selectedProduct && validQty
      ? parsedQty * (Number(selectedProduct.hargaBeli) || 0)
      : 0;
  const simulatedSellValue =
    selectedProduct && validQty
      ? parsedQty * (Number(selectedProduct.hargaJual) || 0)
      : 0;
  const simulatedProfit = simulatedSellValue - simulatedBuyValue;

  function applyDatePreset(daysBack) {
    const today = new Date();
    const start = new Date();
    start.setDate(today.getDate() - daysBack);
    onStockDateFromChange(toLocalDateInput(start));
    onStockDateToChange(toLocalDateInput(today));
    setPage(1);
  }

  function setField(name, value) {
    onStockChange({ target: { name, value } });
  }

  const debouncedStockSearch = useDebouncedValue(stockSearch, 350);

  const filteredStockMovements = stockMovements.filter((movement) => {
    const keyword = debouncedStockSearch.trim().toLowerCase();

    const matchesSearch =
      !keyword ||
      (movement.product?.nama ?? "").toLowerCase().includes(keyword) ||
      (movement.product?.kode ?? "").toLowerCase().includes(keyword) ||
      (movement.catatan ?? "").toLowerCase().includes(keyword);

    const matchesType =
      stockTypeFilter === "SEMUA" || movement.jenis === stockTypeFilter;

    const movementDate = new Date(movement.tanggal);
    let matchesFrom = true;
    let matchesTo = true;

    if (stockDateFrom) {
      matchesFrom = movementDate >= new Date(`${stockDateFrom}T00:00:00`);
    }

    if (stockDateTo) {
      matchesTo = movementDate <= new Date(`${stockDateTo}T23:59:59.999`);
    }

    return matchesSearch && matchesType && matchesFrom && matchesTo;
  });

  const totalMasukUnits = filteredStockMovements
    .filter((m) => m.jenis === "MASUK")
    .reduce((sum, m) => sum + (Number(m.jumlah) || 0), 0);

  const totalKeluarUnits = filteredStockMovements
    .filter((m) => m.jenis === "KELUAR")
    .reduce((sum, m) => sum + (Number(m.jumlah) || 0), 0);

  const netUnits = totalMasukUnits - totalKeluarUnits;

  const hasActiveStockFilter =
    Boolean(stockSearch.trim()) ||
    stockTypeFilter !== "SEMUA" ||
    Boolean(stockDateFrom) ||
    Boolean(stockDateTo);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredStockMovements.length / PAGE_SIZE)
  );
  const safePage = Math.min(page, totalPages);
  const paginatedMovements = filteredStockMovements.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="space-y-6">
      {/* Executive Stock Ledger Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-linear-to-br from-[#16223D] via-[#121C33] to-[#0E1629] p-6 shadow-2xl shadow-black/30">
        <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-blue-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
              <IconArrows className="h-3.5 w-3.5" />
              Buku Besar Stok · {businessName || "SmartStock"}
            </div>
            <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-white">
              Pergerakan & Riwayat Stok
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Catat stok masuk/keluar secara real-time dan audit seluruh riwayat transaksi toko Anda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onExportStockCSV(filteredStockMovements)}
              disabled={filteredStockMovements.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-blue-400/40 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <IconDownload />
              Ekspor CSV
            </button>
            <button
              type="button"
              onClick={() => onExportStockExcel(filteredStockMovements)}
              disabled={filteredStockMovements.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-400/40 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <IconDownload />
              Ekspor Excel
            </button>
          </div>
        </div>

        {/* 4 Filtered KPI Tiles */}
        <div className="relative mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Transaksi Tampil
            </p>
            <p className="mt-1 text-xl font-bold text-white tabular-nums">
              {loading
                ? "..."
                : filteredStockMovements.length.toLocaleString("id-ID")}
              <span className="ml-1.5 text-xs font-normal text-slate-500">
                / {stockMovements.length}
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80">
              Total Unit Masuk
            </p>
            <p className="mt-1 text-xl font-bold text-emerald-400 tabular-nums">
              {loading ? "..." : `+${totalMasukUnits.toLocaleString("id-ID")}`}
            </p>
          </div>

          <div className="rounded-2xl border border-rose-500/20 bg-rose-500/[0.06] px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-300/80">
              Total Unit Keluar
            </p>
            <p className="mt-1 text-xl font-bold text-rose-400 tabular-nums">
              {loading ? "..." : `-${totalKeluarUnits.toLocaleString("id-ID")}`}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Arus Netto
            </p>
            <p
              className={`mt-1 text-xl font-bold tabular-nums ${
                netUnits >= 0 ? "text-blue-300" : "text-rose-300"
              }`}
            >
              {loading
                ? "..."
                : `${netUnits >= 0 ? "+" : ""}${netUnits.toLocaleString("id-ID")} unit`}
            </p>
          </div>
        </div>
      </section>

      {/* Stock Movement Entry Studio */}
      <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-linear-to-b from-[#152038]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 sm:p-6">
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-linear-to-r ${
            stockForm.jenis === "MASUK"
              ? "from-emerald-400 via-teal-400 to-transparent"
              : "from-rose-400 via-orange-400 to-transparent"
          }`}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">
              Catat Pergerakan Stok Baru
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Pilih jenis transaksi, produk, dan jumlah unit.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenScanForStock && (
              <button
                type="button"
                onClick={onOpenScanForStock}
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-400/30 bg-blue-500/12 px-3.5 py-2 text-xs font-semibold text-blue-200 transition hover:border-blue-400/50 hover:bg-blue-500/20"
              >
                <IconBarcode />
                Scan Barcode
              </button>
            )}

            {/* Segmented MASUK / KELUAR Selector */}
            <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0B1120] p-1">
            <button
              type="button"
              onClick={() => setField("jenis", "MASUK")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                stockForm.jenis === "MASUK"
                  ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <IconArrowUpCircle className="h-3.5 w-3.5" />
              Stok Masuk (+)
            </button>

            <button
              type="button"
              onClick={() => setField("jenis", "KELUAR")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                stockForm.jenis === "KELUAR"
                  ? "bg-rose-500 text-white shadow-md shadow-rose-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <IconArrowDownCircle className="h-3.5 w-3.5" />
              Stok Keluar (-)
            </button>
            </div>
          </div>
        </div>

        <form
          onSubmit={onStockSubmit}
          className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-12"
        >
          <div className="md:col-span-4">
            <FormField label="Pilih Produk" required>
              <select
                name="productId"
                value={stockForm.productId}
                onChange={onStockChange}
                required
                className={inputClass}
              >
                <option value="">Pilih produk</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.kode} - {product.nama} (Stok: {product.stok}{" "}
                    {product.satuan})
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="md:col-span-3">
            <FormField label="Alasan Transaksi" required>
              <select
                name="alasan"
                value={activeReason}
                onChange={onStockChange}
                className={inputClass}
              >
                {reasonOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="md:col-span-2">
            <FormField label="Jumlah Unit" required>
              <input
                name="jumlah"
                type="number"
                min="1"
                step="1"
                value={stockForm.jumlah}
                onChange={onStockChange}
                required
                className={inputClass}
              />
              <div className="mt-2 flex flex-wrap gap-1">
                {[1, 5, 10, 25].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setField("jumlah", String(preset))}
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold transition ${
                      Number(stockForm.jumlah) === preset
                        ? "border-blue-400/50 bg-blue-500/20 text-blue-200"
                        : "border-white/[0.08] bg-[#0B1120] text-slate-400 hover:text-white"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </FormField>
          </div>

          <div className="md:col-span-3">
            <FormField label="Catatan Transaksi">
              <input
                name="catatan"
                value={stockForm.catatan}
                onChange={onStockChange}
                maxLength={255}
                placeholder="Contoh: Restock supplier / terjual"
                className={inputClass}
              />
            </FormField>
          </div>

          {selectedProduct && projectedStock !== null && (
            <div
              className={`md:col-span-12 rounded-xl border px-4 py-3 text-sm ${
                isInsufficientStock
                  ? "border-rose-500/35 bg-rose-500/10 text-rose-200"
                  : "border-white/[0.08] bg-[#0B1120]/80 text-slate-300"
              }`}
            >
              {isInsufficientStock ? (
                <p className="font-medium">
                  Stok tidak mencukupi. Stok tersedia untuk{" "}
                  <span className="font-bold text-white">
                    {selectedProduct.nama}
                  </span>{" "}
                  saat ini hanya{" "}
                  <span className="font-bold text-rose-300 tabular-nums">
                    {currentStock} {selectedProduct.satuan}
                  </span>
                  .
                </p>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 tabular-nums">
                  <div className="space-y-0.5">
                    <p>
                      Simulasi stok{" "}
                      <span className="font-semibold text-white">
                        {selectedProduct.nama}
                      </span>
                    </p>
                    {stockForm.jenis === "KELUAR" && activeReason === "PENJUALAN" && (
                      <p className="text-xs text-slate-400">
                        Omzet:{" "}
                        <span className="font-semibold text-blue-300">
                          {formatRupiah(simulatedSellValue)}
                        </span>{" "}
                        · Laba Realisasi:{" "}
                        <span
                          className={`font-semibold ${
                            simulatedProfit >= 0 ? "text-emerald-400" : "text-rose-400"
                          }`}
                        >
                          {simulatedProfit >= 0 ? "+" : ""}
                          {formatRupiah(simulatedProfit)}
                        </span>
                      </p>
                    )}
                    {stockForm.jenis === "MASUK" && activeReason === "RESTOCK" && (
                      <p className="text-xs text-slate-400">
                        Estimasi nilai belanja modal:{" "}
                        <span className="font-semibold text-amber-300">
                          {formatRupiah(simulatedBuyValue)}
                        </span>
                      </p>
                    )}
                    {stockForm.jenis === "KELUAR" && activeReason === "RUSAK" && (
                      <p className="text-xs text-slate-400">
                        Estimasi kerugian modal:{" "}
                        <span className="font-semibold text-rose-400">
                          -{formatRupiah(simulatedBuyValue)}
                        </span>
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5 text-sm">
                    <span className="rounded-lg bg-white/[0.05] px-2.5 py-1 font-semibold text-slate-200">
                      {currentStock} {selectedProduct.satuan}
                    </span>
                    <span className="text-slate-500">→</span>
                    <span
                      className={`rounded-lg px-2.5 py-1 font-bold ${
                        stockForm.jenis === "MASUK"
                          ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                          : "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30"
                      }`}
                    >
                      {projectedStock} {selectedProduct.satuan}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
            {!loading && products.length === 0 ? (
              <p className="text-xs text-amber-300">
                Belum ada produk di toko ini. Tambahkan produk terlebih dahulu di tab Produk.
              </p>
            ) : (
              <p className="text-xs text-slate-500">
                Perubahan stok otomatis tercatat permanen di buku riwayat.
              </p>
            )}

            <button
              type="submit"
              disabled={
                stockSaving || products.length === 0 || isInsufficientStock
              }
              className={`rounded-xl px-5 py-2.5 text-sm font-semibold shadow-lg transition disabled:cursor-not-allowed disabled:opacity-50 ${
                stockForm.jenis === "MASUK"
                  ? "bg-linear-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400"
                  : "bg-linear-to-r from-rose-500 to-orange-500 text-white shadow-rose-500/20 hover:from-rose-400 hover:to-orange-400"
              }`}
            >
              {stockSaving
                ? "Menyimpan..."
                : stockForm.jenis === "MASUK"
                ? "Simpan Stok Masuk"
                : "Simpan Stok Keluar"}
            </button>
          </div>
        </form>
      </section>

      {/* Stock History Ledger */}
      <section className="rounded-2xl border border-white/[0.07] bg-linear-to-b from-[#152038]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 sm:p-6">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0B1120] p-1">
              {[
                { id: "SEMUA", label: "Semua" },
                { id: "MASUK", label: "Stok Masuk" },
                { id: "KELUAR", label: "Stok Keluar" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    onStockTypeFilterChange(tab.id);
                    setPage(1);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    stockTypeFilter === tab.id
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500">Periode:</span>
              {[
                { label: "Hari Ini", days: 0 },
                { label: "7 Hari", days: 7 },
                { label: "30 Hari", days: 30 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyDatePreset(preset.days)}
                  className="rounded-lg border border-white/[0.08] bg-[#0B1120] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-blue-400/50 hover:text-white"
                >
                  {preset.label}
                </button>
              ))}

              {hasActiveStockFilter && (
                <button
                  type="button"
                  onClick={() => {
                    onResetStockFilters();
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.05] px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.1]"
                >
                  <IconX className="h-3 w-3" />
                  Reset
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Pencarian
              </span>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500">
                  <IconSearch />
                </span>
                <input
                  type="text"
                  value={stockSearch}
                  onChange={(e) => {
                    onStockSearchChange(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Cari nama produk, kode SKU, atau catatan..."
                  className={`${inputClass} pl-10 pr-9`}
                />
                {stockSearch && (
                  <button
                    type="button"
                    aria-label="Hapus pencarian"
                    onClick={() => {
                      onStockSearchChange("");
                      setPage(1);
                    }}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                  >
                    <IconX />
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-3">
              <label className="block">
                <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Dari Tanggal
                </span>
                <input
                  type="date"
                  value={stockDateFrom}
                  onChange={(e) => {
                    onStockDateFromChange(e.target.value);
                    setPage(1);
                  }}
                  className={inputClass}
                />
              </label>
            </div>

            <div className="md:col-span-3">
              <label className="block">
                <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Sampai Tanggal
                </span>
                <input
                  type="date"
                  value={stockDateTo}
                  onChange={(e) => {
                    onStockDateToChange(e.target.value);
                    setPage(1);
                  }}
                  className={inputClass}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border border-white/[0.06]">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.07] bg-[#0B1120]/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="px-4 py-3.5">Waktu</th>
                <th className="px-4 py-3.5">Produk & SKU</th>
                <th className="px-4 py-3.5">Jenis & Alasan</th>
                <th className="px-4 py-3.5">Jumlah</th>
                <th className="px-4 py-3.5 text-right">Nilai (Snapshot)</th>
                <th className="px-4 py-3.5">Catatan</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/[0.05]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Memuat riwayat stok...
                  </td>
                </tr>
              ) : filteredStockMovements.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    {hasActiveStockFilter
                      ? "Tidak ada riwayat stok yang sesuai dengan filter."
                      : "Belum ada riwayat pergerakan stok."}
                  </td>
                </tr>
              ) : (
                paginatedMovements.map((movement) => {
                  const isIn = movement.jenis === "MASUK";
                  const reason = getMovementReason(movement);
                  const qty = Number(movement.jumlah) || 0;
                  const { hargaBeli, hargaJual } = getMovementPrices(movement);
                  const isSale = !isIn && reason === "PENJUALAN";
                  const isDamaged = !isIn && reason === "RUSAK";
                  const txValue = isSale ? qty * hargaJual : qty * hargaBeli;
                  const txProfit = isSale ? qty * (hargaJual - hargaBeli) : 0;

                  return (
                    <tr
                      key={movement.id}
                      className="transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="px-4 py-4 text-xs text-slate-300 tabular-nums">
                        {new Date(movement.tanggal).toLocaleString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-white">
                          {movement.product?.nama ?? "-"}
                        </p>
                        <span className="mt-0.5 inline-block rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[11px] text-slate-400">
                          {movement.product?.kode ?? "-"}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              isIn
                                ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/25"
                                : "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/25"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isIn ? "bg-emerald-400" : "bg-rose-400"
                              }`}
                            />
                            {isIn ? "Stok Masuk" : "Stok Keluar"}
                          </span>
                          <span className="text-[11px] font-medium text-slate-400">
                            {STOCK_REASON_LABELS[reason] ?? reason}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 font-bold tabular-nums">
                        <span
                          className={
                            isIn ? "text-emerald-400" : "text-rose-400"
                          }
                        >
                          {isIn ? "+" : "-"}
                          {qty.toLocaleString("id-ID")}{" "}
                          <span className="text-xs font-normal text-slate-400">
                            {movement.product?.satuan ?? ""}
                          </span>
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right tabular-nums">
                        <p
                          className={`text-xs font-bold ${
                            isSale
                              ? "text-blue-300"
                              : isDamaged
                              ? "text-rose-400"
                              : "text-slate-200"
                          }`}
                        >
                          {formatRupiah(txValue)}
                        </p>
                        {isSale && (
                          <p
                            className={`mt-0.5 text-[11px] font-semibold ${
                              txProfit >= 0 ? "text-emerald-400" : "text-rose-400"
                            }`}
                          >
                            Laba {txProfit >= 0 ? "+" : ""}
                            {formatRupiah(txProfit)}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4 text-slate-300">
                        {movement.catatan || (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={safePage}
          totalItems={filteredStockMovements.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </section>
    </div>
  );
}
