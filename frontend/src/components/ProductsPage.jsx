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
  onClearCategoryFilter,
  onToggleArchived,
  onToggleForm,
  onFormChange,
  onFormSubmit,
  onFormCancel,
  onEdit,
  onDelete,
  onRestore,
  onPermanentDelete,
  onExportCSV,
  onExportExcel,
}) {
  const [page, setPage] = useState(1);

  const filteredProducts = products.filter((product) => {
    const keyword = searchTerm.trim().toLowerCase();

    const matchesSearch =
      product.nama.toLowerCase().includes(keyword) ||
      product.kode.toLowerCase().includes(keyword) ||
      (product.category?.nama ?? "").toLowerCase().includes(keyword);

    const lowStock = product.stok <= product.stokMinimum;

    const matchesStock =
      stockFilter === "SEMUA" ||
      (stockFilter === "MENIPIS" && lowStock) ||
      (stockFilter === "AMAN" && !lowStock);

    const matchesCategory =
      selectedCategoryId === null ||
      Number(product.categoryId ?? product.category?.id) ===
        Number(selectedCategoryId);

    return matchesSearch && matchesStock && matchesCategory;
  });

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <section className="rounded-2xl border border-slate-700/70 bg-[#151E33] p-5 shadow-lg shadow-black/10 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="w-full space-y-3 lg:max-w-xl">
          <div>
            <h3 className="text-lg font-bold text-white">Daftar Produk</h3>
            <p className="mt-1 text-sm text-slate-400">
              Kelola inventaris toko kamu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClearCategoryFilter();
                setPage(1);
              }}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                selectedCategoryId === null
                  ? "bg-blue-600 text-white"
                  : "border border-slate-700 bg-[#10172A] text-slate-300 hover:border-blue-500"
              }`}
            >
              Semua Produk
            </button>

            {selectedCategoryId !== null && (
              <span className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-sm text-blue-300">
                Kategori:{" "}
                {categories.find(
                  (category) =>
                    Number(category.id) === Number(selectedCategoryId)
                )?.nama ?? "Dipilih"}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama, kode, atau kategori produk..."
              className="w-full rounded-xl border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
            <select
              value={stockFilter}
              onChange={(e) => {
                onStockFilterChange(e.target.value);
                setPage(1);
              }}
              className={inputClass}
            >
              <option value="SEMUA">Semua Status Stok</option>
              <option value="AMAN">Stok Aman</option>
              <option value="MENIPIS">Stok Menipis</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onExportCSV}
            className="rounded-xl bg-blue-600 px-4 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Ekspor CSV
          </button>

          <button
            type="button"
            onClick={onExportExcel}
            className="rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-700"
          >
            Ekspor Excel
          </button>

          <button
            type="button"
            onClick={onToggleArchived}
            className="rounded-xl bg-purple-600 px-4 py-2.5 font-semibold text-white transition hover:bg-purple-700"
          >
            {showArchived ? "Tutup Arsip" : "Produk Diarsipkan"}
          </button>

          <button
            type="button"
            onClick={onToggleForm}
            className="rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-700"
          >
            {showForm ? "Tutup Form" : "+ Tambah Produk"}
          </button>
        </div>
      </div>

      {showArchived && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-700/70 bg-[#151E33] shadow-lg shadow-black/10">
          <div className="flex items-center justify-between border-b border-slate-700 bg-[#10172A] px-5 py-4">
            <div>
              <h3 className="text-lg font-bold text-white">Produk Diarsipkan</h3>
              <p className="text-sm text-slate-400">
                Produk yang diarsipkan tetap tersimpan di database.
              </p>
            </div>

            <span className="rounded-full bg-purple-500/15 px-3 py-1 text-sm font-semibold text-purple-300 ring-1 ring-purple-500/20">
              {archivedProducts.length} produk
            </span>
          </div>

          {archivedProducts.length === 0 ? (
            <p className="px-5 py-8 text-center text-slate-400">
              Belum ada produk yang diarsipkan.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#10172A] text-slate-400">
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
                      <td className="px-5 py-3 text-slate-300">{product.kode}</td>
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
                            className="rounded-lg bg-emerald-600 px-3 py-2 font-semibold text-white transition hover:bg-emerald-700"
                          >
                            Pulihkan
                          </button>
                          <button
                            type="button"
                            onClick={() => onPermanentDelete(product)}
                            className="rounded-lg bg-red-600 px-3 py-2 font-semibold text-white transition hover:bg-red-700"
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
          className="mt-6 rounded-2xl border border-slate-700/70 bg-[#151E33] p-5 text-white shadow-lg shadow-black/10 sm:p-6"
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
              className="rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 font-semibold text-slate-200 transition hover:bg-slate-700"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={saving || categories.length === 0}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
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
        ) : filteredProducts.length === 0 ? (
          <p className="py-10 text-center text-slate-400">
            Tidak ada produk yang cocok dengan pencarian/filter.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-700 bg-[#10172A] text-slate-400">
                    <th className="px-3 py-3 font-semibold">Produk</th>
                    <th className="px-3 py-3 font-semibold">Kategori</th>
                    <th className="px-3 py-3 font-semibold">Harga Jual</th>
                    <th className="px-3 py-3 font-semibold">Stok</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    <th className="px-3 py-3 font-semibold">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedProducts.map((product) => {
                    const lowStock = product.stok <= product.stokMinimum;

                    return (
                      <tr
                        key={product.id}
                        className="border-b border-slate-700/60 transition-colors hover:bg-slate-800/70 last:border-0"
                      >
                        <td className="px-3 py-4">
                          <p className="font-semibold text-white">
                            {product.nama}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {product.kode}
                          </p>
                        </td>
                        <td className="px-3 py-4 text-slate-300">
                          {product.category?.nama ?? "-"}
                        </td>
                        <td className="px-3 py-4 font-medium text-slate-200">
                          {formatRupiah(product.hargaJual)}
                        </td>
                        <td className="px-3 py-4 text-slate-300">
                          {product.stok} {product.satuan}
                        </td>
                        <td className="px-3 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                              lowStock
                                ? "bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/20"
                                : "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/20"
                            }`}
                          >
                            {lowStock ? "Stok Menipis" : "Stok Aman"}
                          </span>
                        </td>
                        <td className="px-3 py-4">
                          <button
                            type="button"
                            onClick={() => onEdit(product)}
                            className="rounded-lg border border-blue-500/30 bg-blue-500/15 px-3 py-1.5 font-medium text-blue-400 transition hover:bg-blue-500/25"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => onDelete(product)}
                            className="ml-2 rounded-lg border border-red-500/30 bg-red-500/15 px-3 py-1.5 font-medium text-red-400 transition hover:bg-red-500/25"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={safePage}
              totalItems={filteredProducts.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </section>
  );
}
