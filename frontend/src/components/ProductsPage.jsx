import { useState } from "react";
import { FormField, Pagination, inputClass } from "./ui.jsx";
import { formatRupiah } from "../utils/exportReports.js";

const PAGE_SIZE = 15;

export default function ProductsPage({
  products,
  categories,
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
  onSearchChange,
  onStockFilterChange,
  onSelectCategoryFilter,
  onClearCategoryFilter,
  onToggleArchived,
  onToggleForm,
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

  const filteredProducts = products.filter((product) => {
    const keyword = searchTerm.trim().toLowerCase();

    const matchesSearch =
      !keyword ||
      product.nama.toLowerCase().includes(keyword) ||
      product.kode.toLowerCase().includes(keyword) ||
      (product.category?.nama ?? "").toLowerCase().includes(keyword);

    const stok = Number(product.stok);
    const minimum = Number(product.stokMinimum);
    const isEmpty = stok <= 0;
    const isLow = stok > 0 && stok <= minimum;

    const matchesStock =
      stockFilter === "SEMUA" ||
      (stockFilter === "HABIS" && isEmpty) ||
      (stockFilter === "MENIPIS" && (isEmpty || isLow)) ||
      (stockFilter === "AMAN" && stok > minimum);

    const matchesCategory =
      selectedCategoryId === null ||
      Number(product.categoryId ?? product.category?.id) ===
        Number(selectedCategoryId);

    return matchesSearch && matchesStock && matchesCategory;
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
      default:
        return Number(b.id) - Number(a.id);
    }
  });

  const hasActiveFilter =
    Boolean(searchTerm.trim()) ||
    stockFilter !== "SEMUA" ||
    selectedCategoryId !== null ||
    sortBy !== "TERBARU";

  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = sortedProducts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <section className="rounded-2xl border border-slate-700/70 bg-[#151E33] p-5 shadow-lg shadow-black/10 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-lg font-bold text-white">Daftar Produk</h3>
            <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-semibold text-blue-300 ring-1 ring-blue-500/20">
              {loading
                ? "..."
                : `${sortedProducts.length} / ${products.length} produk`}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Kelola katalog, harga, margin, dan stok inventaris toko Anda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportCSV}
            className="rounded-xl border border-slate-700 bg-[#10172A] px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-blue-500 hover:text-white"
          >
            Ekspor CSV
          </button>

          <button
            type="button"
            onClick={onExportExcel}
            className="rounded-xl border border-slate-700 bg-[#10172A] px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-500 hover:text-white"
          >
            Ekspor Excel
          </button>

          <button
            type="button"
            onClick={onToggleArchived}
            className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
              showArchived
                ? "border-purple-400/40 bg-purple-500/20 text-purple-200"
                : "border-slate-700 bg-[#10172A] text-slate-200 hover:border-purple-500 hover:text-white"
            }`}
          >
            {showArchived ? "Tutup Arsip" : "Produk Diarsipkan"}
          </button>

          <button
            type="button"
            onClick={onToggleForm}
            className="rounded-xl bg-linear-to-r from-emerald-600 to-teal-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:from-emerald-500 hover:to-teal-500"
          >
            {showForm ? "Tutup Form" : "+ Tambah Produk"}
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-slate-700 bg-[#10172A] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => {
            onSearchChange(e.target.value);
            setPage(1);
          }}
          placeholder="Cari nama, kode, atau kategori..."
          className={inputClass}
        />

        <select
          value={selectedCategoryId === null ? "" : String(selectedCategoryId)}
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

        <select
          value={stockFilter}
          onChange={(e) => {
            onStockFilterChange(e.target.value);
            setPage(1);
          }}
          aria-label="Filter status stok"
          className={inputClass}
        >
          <option value="SEMUA">Semua Status Stok</option>
          <option value="AMAN">Stok Aman</option>
          <option value="MENIPIS">Stok Menipis & Habis</option>
          <option value="HABIS">Stok Habis (0)</option>
        </select>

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
        </select>

        {hasActiveFilter && (
          <div className="sm:col-span-2 lg:col-span-4">
            <button
              type="button"
              onClick={() => {
                onSearchChange("");
                onStockFilterChange("SEMUA");
                onClearCategoryFilter();
                setSortBy("TERBARU");
                setPage(1);
              }}
              className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
            >
              Reset Filter & Urutan
            </button>
          </div>
        )}
      </div>

      {showArchived && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-purple-500/30 bg-[#10172A] shadow-lg shadow-black/10">
          <div className="flex items-center justify-between border-b border-slate-700 bg-[#151E33] px-5 py-4">
            <div>
              <h3 className="text-base font-bold text-white">
                Produk Diarsipkan
              </h3>
              <p className="text-xs text-slate-400">
                Produk yang diarsipkan tetap tersimpan dan bisa dipulihkan kapan saja.
              </p>
            </div>

            <span className="rounded-full bg-purple-500/15 px-3 py-1 text-xs font-semibold text-purple-300 ring-1 ring-purple-500/20">
              {archivedProducts.length} produk
            </span>
          </div>

          {archivedProducts.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-400">
              Belum ada produk yang diarsipkan.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#151E33]/60 text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Kode</th>
                    <th className="px-5 py-3">Nama Produk</th>
                    <th className="px-5 py-3">Kategori</th>
                    <th className="px-5 py-3">Stok</th>
                    <th className="px-5 py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60">
                  {archivedProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="transition-colors hover:bg-slate-800/70"
                    >
                      <td className="px-5 py-3 text-slate-300">
                        {product.kode}
                      </td>
                      <td className="px-5 py-3 font-medium text-white">
                        {product.nama}
                      </td>
                      <td className="px-5 py-3 text-slate-300">
                        {product.category?.nama ?? "-"}
                      </td>
                      <td className="px-5 py-3 text-slate-300">
                        {product.stok} {product.satuan}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => onRestore(product.id)}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                          >
                            Pulihkan
                          </button>
                          <button
                            type="button"
                            onClick={() => onPermanentDelete(product)}
                            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
                          >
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
        </div>
      )}

      {showForm && (
        <form
          onSubmit={onFormSubmit}
          className="mt-6 rounded-2xl border border-slate-700 bg-[#10172A] p-5 text-white shadow-lg shadow-black/10 sm:p-6"
        >
          <h4 className="mb-5 text-base font-bold text-white">
            {editingId !== null ? "Edit Produk" : "Form Produk Baru"}
          </h4>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FormField label="Kode Produk" required>
              <input
                name="kode"
                value={form.kode}
                onChange={onFormChange}
                placeholder="Contoh: P1"
                maxLength={50}
                required
                className={inputClass}
              />
            </FormField>

            <FormField label="Nama Produk" required>
              <input
                name="nama"
                value={form.nama}
                onChange={onFormChange}
                placeholder="Contoh: Mi Instan"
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
                placeholder="pcs, botol, bungkus..."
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
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={onFormCancel}
              className="rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={saving || categories.length === 0}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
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
              Belum ada kategori. Tambahkan kategori terlebih dahulu.
            </p>
          )}
        </form>
      )}

      <div className="mt-6">
        {loading ? (
          <p className="py-10 text-center text-slate-500">
            Memuat data produk...
          </p>
        ) : products.length === 0 ? (
          <p className="py-10 text-center text-slate-500">
            Belum ada produk yang terdaftar.
          </p>
        ) : sortedProducts.length === 0 ? (
          <p className="py-10 text-center text-slate-400">
            Tidak ada produk yang cocok dengan pencarian/filter.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-700 bg-[#10172A] text-slate-400">
                    <th className="px-3 py-3 font-semibold">Produk</th>
                    <th className="px-3 py-3 font-semibold">Kategori</th>
                    <th className="px-3 py-3 font-semibold">Harga & Margin</th>
                    <th className="px-3 py-3 font-semibold">Stok</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    <th className="px-3 py-3 font-semibold">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedProducts.map((product) => {
                    const stok = Number(product.stok);
                    const minimum = Number(product.stokMinimum);
                    const isEmpty = stok <= 0;
                    const isLow = stok > 0 && stok <= minimum;
                    const margin =
                      (Number(product.hargaJual) || 0) -
                      (Number(product.hargaBeli) || 0);

                    return (
                      <tr
                        key={product.id}
                        className="border-b border-slate-700/60 transition-colors hover:bg-slate-800/70 last:border-0"
                      >
                        <td className="px-3 py-4">
                          <p className="font-semibold text-white">
                            {product.nama}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {product.kode}
                          </p>
                        </td>

                        <td className="px-3 py-4">
                          <span className="rounded-lg border border-slate-700 bg-[#10172A] px-2.5 py-1 text-xs text-slate-300">
                            {product.category?.nama ?? "-"}
                          </span>
                        </td>

                        <td className="px-3 py-4">
                          <p className="font-semibold text-slate-100">
                            {formatRupiah(product.hargaJual)}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            Beli {formatRupiah(product.hargaBeli)} ·{" "}
                            <span
                              className={
                                margin >= 0
                                  ? "text-emerald-400"
                                  : "text-red-400"
                              }
                            >
                              {margin >= 0 ? "+" : ""}
                              {formatRupiah(margin)}
                            </span>
                          </p>
                        </td>

                        <td className="px-3 py-4">
                          <p className="font-semibold text-slate-200">
                            {product.stok} {product.satuan}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Min. {product.stokMinimum}
                          </p>
                        </td>

                        <td className="px-3 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                              isEmpty
                                ? "bg-red-500/15 text-red-400 ring-1 ring-red-500/25"
                                : isLow
                                ? "bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/25"
                                : "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25"
                            }`}
                          >
                            {isEmpty
                              ? "Stok Habis"
                              : isLow
                              ? "Stok Menipis"
                              : "Stok Aman"}
                          </span>
                        </td>

                        <td className="px-3 py-4">
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => onQuickRestock(product)}
                              className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-medium text-emerald-400 transition hover:bg-emerald-500/25"
                            >
                              + Stok
                            </button>

                            <button
                              type="button"
                              onClick={() => onEdit(product)}
                              className="rounded-lg border border-blue-500/30 bg-blue-500/15 px-2.5 py-1.5 text-xs font-medium text-blue-400 transition hover:bg-blue-500/25"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => onDelete(product)}
                              className="rounded-lg border border-red-500/30 bg-red-500/15 px-2.5 py-1.5 text-xs font-medium text-red-400 transition hover:bg-red-500/25"
                            >
                              Arsipkan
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
  );
}
