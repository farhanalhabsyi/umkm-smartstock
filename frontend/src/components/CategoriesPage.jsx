import { useState } from "react";
import { inputClass } from "./ui.jsx";
import { formatRupiah } from "../utils/exportReports.js";

export default function CategoriesPage({
  categories,
  products,
  newCategoryName,
  categorySaving,
  editingCategoryId,
  editingCategoryName,
  categoryUpdating,
  onNewCategoryNameChange,
  onCreateCategory,
  onStartEditCategory,
  onEditCategoryNameChange,
  onUpdateCategory,
  onCancelEditCategory,
  onDeleteCategory,
  onSelectCategory,
}) {
  const [categorySearch, setCategorySearch] = useState("");

  const filteredCategories = categories.filter((category) => {
    const keyword = categorySearch.trim().toLowerCase();
    return !keyword || category.nama.toLowerCase().includes(keyword);
  });

  return (
    <section className="rounded-2xl border border-slate-700/70 bg-[#151E33] p-5 shadow-lg shadow-black/10 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-lg font-bold text-white">Manajemen Kategori</h3>
            <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-semibold text-blue-300 ring-1 ring-blue-500/20">
              {categories.length} kategori
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Kelola pengelompokan produk dan pantau ringkasan stok per kategori.
          </p>
        </div>

        {categories.length > 0 && (
          <div className="w-full sm:w-64">
            <input
              type="text"
              value={categorySearch}
              onChange={(event) => setCategorySearch(event.target.value)}
              placeholder="Cari kategori..."
              className={inputClass}
            />
          </div>
        )}
      </div>

      <form
        onSubmit={onCreateCategory}
        className="mb-6 rounded-xl border border-slate-700 bg-[#10172A] p-4"
      >
        <label
          htmlFor="new-category-name"
          className="mb-2 block text-sm font-medium text-slate-300"
        >
          Tambah Kategori Baru
        </label>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="new-category-name"
            type="text"
            value={newCategoryName}
            onChange={(event) => onNewCategoryNameChange(event.target.value)}
            maxLength={100}
            placeholder="Contoh: Makanan Ringan"
            className={inputClass}
            disabled={categorySaving}
          />

          <button
            type="submit"
            disabled={categorySaving || !newCategoryName.trim()}
            className="shrink-0 rounded-xl bg-linear-to-r from-blue-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:from-blue-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {categorySaving ? "Menyimpan..." : "+ Simpan Kategori"}
          </button>
        </div>
      </form>

      {categories.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-700 py-10 text-center text-sm text-slate-400">
          Belum ada kategori yang terdaftar. Tambahkan kategori pertama Anda di atas.
        </p>
      ) : filteredCategories.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-700 py-10 text-center text-sm text-slate-400">
          Kategori &ldquo;{categorySearch}&rdquo; tidak ditemukan.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {filteredCategories.map((category) => {
            const catProducts = products.filter(
              (product) =>
                Number(product.categoryId) === Number(category.id) ||
                Number(product.category?.id) === Number(category.id)
            );
            const totalProduk = catProducts.length;
            const totalUnits = catProducts.reduce(
              (sum, p) => sum + (Number(p.stok) || 0),
              0
            );
            const totalNilaiJual = catProducts.reduce(
              (sum, p) =>
                sum + (Number(p.hargaJual) || 0) * (Number(p.stok) || 0),
              0
            );
            const lowStockCount = catProducts.filter(
              (p) => Number(p.stok) <= Number(p.stokMinimum)
            ).length;

            const isEditingThis =
              Number(editingCategoryId) === Number(category.id);

            return (
              <div
                key={category.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-700 bg-[#10172A] p-5 transition hover:border-blue-500/60 hover:bg-[#131d36]"
              >
                {isEditingThis ? (
                  <form
                    onSubmit={(event) => onUpdateCategory(event, category.id)}
                    className="space-y-3"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Ubah Nama Kategori
                    </p>
                    <input
                      type="text"
                      value={editingCategoryName}
                      onChange={(event) =>
                        onEditCategoryNameChange(event.target.value)
                      }
                      maxLength={100}
                      required
                      className={inputClass}
                      disabled={categoryUpdating}
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={
                          categoryUpdating || !editingCategoryName.trim()
                        }
                        className="flex-1 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {categoryUpdating ? "Menyimpan..." : "Simpan"}
                      </button>
                      <button
                        type="button"
                        onClick={onCancelEditCategory}
                        className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
                      >
                        Batal
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onSelectCategory(category.id)}
                      className="w-full text-left"
                    >
                      <div className="mb-4 flex items-start justify-between gap-2">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-2xl">
                          🗂️
                        </div>

                        {lowStockCount > 0 && (
                          <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-300 ring-1 ring-amber-500/25">
                            ⚠️ {lowStockCount} menipis
                          </span>
                        )}
                      </div>

                      <h4 className="truncate font-bold text-white transition group-hover:text-blue-300">
                        {category.nama}
                      </h4>

                      <p className="mt-1.5 text-sm text-slate-300">
                        {totalProduk} produk ·{" "}
                        <span className="text-slate-400">
                          {totalUnits.toLocaleString("id-ID")} unit
                        </span>
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Potensi jual:{" "}
                        <span className="font-medium text-emerald-400">
                          {formatRupiah(totalNilaiJual)}
                        </span>
                      </p>

                      <p className="mt-3 text-xs font-semibold text-blue-400/90 group-hover:text-blue-300">
                        Lihat produk →
                      </p>
                    </button>

                    <div className="mt-4 flex gap-2 border-t border-slate-800 pt-3">
                      <button
                        type="button"
                        onClick={() => onStartEditCategory(category)}
                        className="flex-1 rounded-lg border border-blue-500/30 bg-blue-500/15 px-3 py-1.5 text-xs font-medium text-blue-300 transition hover:bg-blue-500/25"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={totalProduk > 0}
                        title={
                          totalProduk > 0
                            ? "Tidak dapat dihapus karena masih digunakan produk aktif"
                            : "Hapus kategori"
                        }
                        onClick={() => onDeleteCategory(category)}
                        className="flex-1 rounded-lg border border-red-500/30 bg-red-500/15 px-3 py-1.5 text-xs font-medium text-red-300 transition hover:bg-red-500/25 disabled:cursor-not-allowed disabled:border-slate-700 disabled:bg-slate-800/60 disabled:text-slate-500"
                      >
                        {totalProduk > 0 ? "Dipakai" : "Hapus"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
