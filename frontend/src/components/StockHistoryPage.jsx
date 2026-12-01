import { useState } from "react";
import { FormField, Pagination, inputClass } from "./ui.jsx";

const PAGE_SIZE = 15;

function toLocalDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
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
  const projectedStock = selectedProduct && validQty
    ? stockForm.jenis === "MASUK"
      ? currentStock + parsedQty
      : currentStock - parsedQty
    : null;
  const isInsufficientStock =
    selectedProduct &&
    stockForm.jenis === "KELUAR" &&
    validQty &&
    parsedQty > currentStock;

  function applyDatePreset(daysBack) {
    const today = new Date();
    const start = new Date();
    start.setDate(today.getDate() - daysBack);
    onStockDateFromChange(toLocalDateInput(start));
    onStockDateToChange(toLocalDateInput(today));
    setPage(1);
  }

  const filteredStockMovements = stockMovements.filter((movement) => {
    const keyword = stockSearch.trim().toLowerCase();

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
    <>
      <section className="rounded-2xl border border-slate-700/70 bg-[#151E33] p-5 shadow-lg shadow-black/10 sm:p-6">
        <div>
          <h3 className="text-lg font-bold text-white">Pergerakan Stok</h3>
          <p className="mt-1 text-sm text-slate-400">
            Catat penambahan atau pengurangan stok produk untuk{" "}
            <span className="font-medium text-slate-200">
              {businessName || "usaha Anda"}
            </span>
            .
          </p>
        </div>

        <form
          onSubmit={onStockSubmit}
          className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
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

          <FormField label="Jenis Pergerakan" required>
            <select
              name="jenis"
              value={stockForm.jenis}
              onChange={onStockChange}
              required
              className={inputClass}
            >
              <option value="MASUK">Stok Masuk (+)</option>
              <option value="KELUAR">Stok Keluar (-)</option>
            </select>
          </FormField>

          <FormField label="Jumlah" required>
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
          </FormField>

          <FormField label="Catatan">
            <input
              name="catatan"
              value={stockForm.catatan}
              onChange={onStockChange}
              maxLength={255}
              placeholder="Contoh: Pembelian supplier / penjualan harian"
              className={inputClass}
            />
          </FormField>

          {selectedProduct && projectedStock !== null && (
            <div
              className={`sm:col-span-2 rounded-xl border px-4 py-3 text-sm ${
                isInsufficientStock
                  ? "border-red-500/30 bg-red-500/10 text-red-300"
                  : "border-slate-700 bg-[#10172A] text-slate-300"
              }`}
            >
              {isInsufficientStock ? (
                <p>
                  ⚠️ Stok tidak mencukupi! Stok tersedia saat ini hanya{" "}
                  <span className="font-bold text-white">
                    {currentStock} {selectedProduct.satuan}
                  </span>
                  .
                </p>
              ) : (
                <p>
                  Preview stok{" "}
                  <span className="font-semibold text-white">
                    {selectedProduct.nama}
                  </span>
                  :{" "}
                  <span className="font-semibold text-slate-200">
                    {currentStock} {selectedProduct.satuan}
                  </span>{" "}
                  →{" "}
                  <span
                    className={`font-bold ${
                      stockForm.jenis === "MASUK"
                        ? "text-emerald-400"
                        : "text-amber-300"
                    }`}
                  >
                    {projectedStock} {selectedProduct.satuan}
                  </span>
                </p>
              )}
            </div>
          )}

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={
                stockSaving || products.length === 0 || isInsufficientStock
              }
              className="rounded-xl bg-linear-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:from-blue-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {stockSaving ? "Menyimpan..." : "Simpan Pergerakan Stok"}
            </button>

            {!loading && products.length === 0 && (
              <p className="mt-3 text-sm text-amber-300">
                Belum ada produk di toko ini. Tambahkan produk terlebih dahulu
                untuk mencatat pergerakan stok.
              </p>
            )}
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-700/70 bg-[#151E33] p-5 shadow-lg shadow-black/10 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-lg font-bold text-white">
                Riwayat Pergerakan Stok
              </h3>
              <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-semibold text-blue-300 ring-1 ring-blue-500/20">
                {loading
                  ? "..."
                  : `${filteredStockMovements.length} / ${stockMovements.length} transaksi`}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-400">
              Catatan transaksi stok masuk dan keluar untuk{" "}
              <span className="font-medium text-slate-200">
                {businessName || "usaha Anda"}
              </span>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onExportStockCSV(filteredStockMovements)}
              disabled={filteredStockMovements.length === 0}
              className="rounded-xl border border-slate-700 bg-[#10172A] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-blue-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Ekspor CSV
            </button>
            <button
              type="button"
              onClick={() => onExportStockExcel(filteredStockMovements)}
              disabled={filteredStockMovements.length === 0}
              className="rounded-xl border border-slate-700 bg-[#10172A] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Ekspor Excel
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-700/80 bg-[#10172A] px-4 py-3">
            <p className="text-xs text-slate-400">Transaksi Ditampilkan</p>
            <p className="mt-1 text-xl font-bold text-white">
              {loading ? "..." : filteredStockMovements.length.toLocaleString("id-ID")}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3">
            <p className="text-xs text-emerald-300/80">Total Unit Masuk</p>
            <p className="mt-1 text-xl font-bold text-emerald-400">
              {loading ? "..." : `+${totalMasukUnits.toLocaleString("id-ID")}`}
            </p>
          </div>
          <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3">
            <p className="text-xs text-red-300/80">Total Unit Keluar</p>
            <p className="mt-1 text-xl font-bold text-red-400">
              {loading ? "..." : `-${totalKeluarUnits.toLocaleString("id-ID")}`}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3 rounded-xl border border-slate-700 bg-[#10172A] p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Pencarian
              </span>
              <input
                type="text"
                value={stockSearch}
                onChange={(e) => {
                  onStockSearchChange(e.target.value);
                  setPage(1);
                }}
                placeholder="Produk, kode, atau catatan..."
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Jenis Transaksi
              </span>
              <select
                value={stockTypeFilter}
                onChange={(e) => {
                  onStockTypeFilterChange(e.target.value);
                  setPage(1);
                }}
                className={inputClass}
              >
                <option value="SEMUA">Semua Jenis</option>
                <option value="MASUK">Stok Masuk</option>
                <option value="KELUAR">Stok Keluar</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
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

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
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

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500">Periode cepat:</span>
              <button
                type="button"
                onClick={() => applyDatePreset(0)}
                className="rounded-lg border border-slate-700 bg-[#151E33] px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-blue-500 hover:text-white"
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={() => applyDatePreset(7)}
                className="rounded-lg border border-slate-700 bg-[#151E33] px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-blue-500 hover:text-white"
              >
                7 Hari
              </button>
              <button
                type="button"
                onClick={() => applyDatePreset(30)}
                className="rounded-lg border border-slate-700 bg-[#151E33] px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-blue-500 hover:text-white"
              >
                30 Hari
              </button>
            </div>

            {hasActiveStockFilter && (
              <button
                type="button"
                onClick={() => {
                  onResetStockFilters();
                  setPage(1);
                }}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-700 bg-[#10172A] text-slate-400">
                <th className="px-3 py-3 font-semibold">Tanggal</th>
                <th className="px-3 py-3 font-semibold">Produk</th>
                <th className="px-3 py-3 font-semibold">Jenis</th>
                <th className="px-3 py-3 font-semibold">Jumlah</th>
                <th className="px-3 py-3 font-semibold">Catatan</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    Memuat riwayat stok...
                  </td>
                </tr>
              ) : filteredStockMovements.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    {hasActiveStockFilter
                      ? "Tidak ada riwayat stok yang sesuai dengan filter."
                      : "Belum ada riwayat pergerakan stok."}
                  </td>
                </tr>
              ) : (
                paginatedMovements.map((movement) => (
                  <tr
                    key={movement.id}
                    className="border-b border-slate-700/60 transition-colors hover:bg-slate-800/70 last:border-0"
                  >
                    <td className="px-3 py-4 text-slate-300">
                      {new Date(movement.tanggal).toLocaleString("id-ID")}
                    </td>
                    <td className="px-3 py-4">
                      <p className="font-semibold text-white">
                        {movement.product?.nama ?? "-"}
                      </p>
                      <p className="text-xs text-slate-400">
                        {movement.product?.kode ?? "-"}
                      </p>
                    </td>
                    <td className="px-3 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          movement.jenis === "MASUK"
                            ? "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/20"
                            : "bg-red-500/15 text-red-400 ring-1 ring-red-500/20"
                        }`}
                      >
                        {movement.jenis === "MASUK"
                          ? "Stok Masuk"
                          : "Stok Keluar"}
                      </span>
                    </td>
                    <td className="px-3 py-4 font-semibold">
                      <span
                        className={
                          movement.jenis === "MASUK"
                            ? "text-emerald-400"
                            : "text-red-400"
                        }
                      >
                        {movement.jenis === "MASUK" ? "+" : "-"}
                        {movement.jumlah} {movement.product?.satuan ?? ""}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-slate-300">
                      {movement.catatan || "-"}
                    </td>
                  </tr>
                ))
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
    </>
  );
}
