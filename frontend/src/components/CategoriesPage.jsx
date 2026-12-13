import { useState } from "react";
import { inputClass } from "./ui.jsx";
import { formatRupiah } from "../utils/exportReports.js";
import { useDebouncedValue } from "../utils/useDebouncedValue.js";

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

function IconFolder({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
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

function IconSearch({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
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
  const debouncedCategorySearch = useDebouncedValue(categorySearch, 350);
  const [sortBy, setSortBy] = useState("VALUASI");

  const enrichedCategories = categories.map((category) => {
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
      (sum, p) => sum + (Number(p.hargaJual) || 0) * (Number(p.stok) || 0),
      0
    );
    const lowStockCount = catProducts.filter(
      (p) => Number(p.stok) <= Number(p.stokMinimum)
    ).length;

    return {
      ...category,
      totalProduk,
      totalUnits,
      totalNilaiJual,
      lowStockCount,
    };
  });

  const totalCatalogValue = enrichedCategories.reduce(
    (sum, c) => sum + c.totalNilaiJual,
    0
  );
  const activeCategoryCount = enrichedCategories.filter(
    (c) => c.totalProduk > 0
  ).length;
  const topCategory = [...enrichedCategories].sort(
    (a, b) => b.totalNilaiJual - a.totalNilaiJual || b.totalProduk - a.totalProduk
  )[0];
  const maxCategoryValue = Math.max(
    ...enrichedCategories.map((c) => c.totalNilaiJual),
    1
  );

  const filteredCategories = enrichedCategories
    .filter((category) => {
      const keyword = debouncedCategorySearch.trim().toLowerCase();
      return !keyword || category.nama.toLowerCase().includes(keyword);
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "PRODUK":
          return b.totalProduk - a.totalProduk || b.totalUnits - a.totalUnits;
        case "NAMA":
          return a.nama.localeCompare(b.nama, "id");
        case "TERBARU":
          return Number(b.id) - Number(a.id);
        default:
          return b.totalNilaiJual - a.totalNilaiJual || b.totalProduk - a.totalProduk;
      }
    });

  return (
    <div className="space-y-6">
      {/* Executive Category Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-linear-to-br from-[#16223D] via-[#121C33] to-[#0E1629] p-6 shadow-2xl shadow-black/30">
        <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-violet-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-48 w-48 rounded-full bg-blue-500/12 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-300">
              <IconFolder className="h-3.5 w-3.5" />
              Organisasi Katalog
            </div>
            <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-white">
              Manajemen Kategori
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Kelompokkan produk agar inventaris, margin, dan analisis stok lebih terstruktur.
            </p>
          </div>

          {/* Inline Add Category Form */}
          <form
            onSubmit={onCreateCategory}
            className="flex w-full flex-col gap-2.5 sm:flex-row lg:max-w-md"
          >
            <input
              id="new-category-name"
              type="text"
              value={newCategoryName}
              onChange={(event) => onNewCategoryNameChange(event.target.value)}
              maxLength={100}
              placeholder="Nama kategori baru..."
              className={inputClass}
              disabled={categorySaving}
            />
            <button
              type="submit"
              disabled={categorySaving || !newCategoryName.trim()}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-linear-to-r from-blue-500 to-violet-500 px-4 py-3 text-xs font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:from-blue-400 hover:to-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <IconPlus className="h-3.5 w-3.5" />
              {categorySaving ? "Menyimpan..." : "Tambah"}
            </button>
          </form>
        </div>

        {/* 4 Live KPI Strip */}
        <div className="relative mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Total Kategori
            </p>
            <p className="mt-1 text-xl font-bold text-white tabular-nums">
              {categories.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Kategori Terisi
            </p>
            <p className="mt-1 text-xl font-bold text-blue-300 tabular-nums">
              {activeCategoryCount}
              <span className="ml-1 text-xs font-normal text-slate-500">
                / {categories.length}
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Kategori Terbesar
            </p>
            <p className="mt-1 truncate text-base font-bold text-violet-300">
              {topCategory ? topCategory.nama : "-"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Total Valuasi
            </p>
            <p className="mt-1 truncate text-xl font-bold text-emerald-300 tabular-nums">
              {formatCompactRupiah(totalCatalogValue)}
            </p>
          </div>
        </div>
      </section>

      {/* Category Grid Container */}
      <section className="rounded-2xl border border-white/[0.07] bg-linear-to-b from-[#152038]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 sm:p-6">
        {categories.length > 0 && (
          <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-8">
              <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500">
                <IconSearch />
              </span>
              <input
                type="text"
                value={categorySearch}
                onChange={(event) => setCategorySearch(event.target.value)}
                placeholder="Cari nama kategori..."
                className={`${inputClass} pl-10 pr-9`}
              />
              {categorySearch && (
                <button
                  type="button"
                  aria-label="Hapus pencarian kategori"
                  onClick={() => setCategorySearch("")}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <IconX />
                </button>
              )}
            </div>

            <div className="md:col-span-4">
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                aria-label="Urutkan kategori"
                className={inputClass}
              >
                <option value="VALUASI">Urutkan: Valuasi Tertinggi</option>
                <option value="PRODUK">Urutkan: Produk Terbanyak</option>
                <option value="NAMA">Urutkan: Nama A – Z</option>
                <option value="TERBARU">Urutkan: Terbaru</option>
              </select>
            </div>
          </div>
        )}

        {categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/[0.1] py-12 text-center">
            <p className="text-sm font-semibold text-slate-300">
              Belum ada kategori terdaftar
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Gunakan form di atas untuk menambahkan kategori pertama usaha Anda.
            </p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/[0.1] py-12 text-center text-sm text-slate-400">
            Kategori &ldquo;{categorySearch}&rdquo; tidak ditemukan.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredCategories.map((category) => {
              const isEditingThis =
                Number(editingCategoryId) === Number(category.id);
              const valSharePct =
                totalCatalogValue > 0
                  ? Math.round((category.totalNilaiJual / totalCatalogValue) * 100)
                  : 0;
              const barWidth = (category.totalNilaiJual / maxCategoryValue) * 100;

              return (
                <div
                  key={category.id}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0E1629]/85 p-5 shadow-lg shadow-black/20 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400/35 hover:bg-[#111B32]"
                >
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-linear-to-r from-blue-500/70 via-violet-500/50 to-transparent opacity-50 transition-opacity group-hover:opacity-100" />

                  {isEditingThis ? (
                    <form
                      onSubmit={(event) => onUpdateCategory(event, category.id)}
                      className="space-y-3"
                    >
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-300">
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
                          className="flex-1 rounded-xl bg-linear-to-r from-emerald-500 to-teal-500 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:from-emerald-400 hover:to-teal-400 disabled:opacity-50"
                        >
                          {categoryUpdating ? "Menyimpan..." : "Simpan"}
                        </button>
                        <button
                          type="button"
                          onClick={onCancelEditCategory}
                          className="rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.08]"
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
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/12 text-blue-300 ring-1 ring-blue-400/25">
                            <IconFolder className="h-5 w-5" />
                          </div>

                          {category.lowStockCount > 0 ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-300 ring-1 ring-amber-500/25">
                              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                              {category.lowStockCount} menipis
                            </span>
                          ) : (
                            <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[11px] font-semibold text-slate-400 ring-1 ring-white/[0.08] tabular-nums">
                              {valSharePct}% aset
                            </span>
                          )}
                        </div>

                        <h4 className="truncate text-base font-bold text-white transition group-hover:text-blue-300">
                          {category.nama}
                        </h4>

                        <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-white/[0.05] bg-[#0B1120]/70 p-2.5 text-xs tabular-nums">
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-slate-500">
                              Katalog
                            </p>
                            <p className="mt-0.5 font-semibold text-slate-200">
                              {category.totalProduk} produk ·{" "}
                              {category.totalUnits.toLocaleString("id-ID")} unit
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] uppercase tracking-wider text-slate-500">
                              Potensi Jual
                            </p>
                            <p className="mt-0.5 font-bold text-emerald-400">
                              {formatCompactRupiah(category.totalNilaiJual)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-linear-to-r from-blue-500 to-emerald-400 transition-all duration-500"
                            style={{
                              width: `${
                                category.totalNilaiJual > 0
                                  ? Math.max(barWidth, 6)
                                  : 0
                              }%`,
                            }}
                          />
                        </div>

                        <p className="mt-3 text-xs font-semibold text-blue-400/90 group-hover:text-blue-300">
                          Lihat produk dalam kategori →
                        </p>
                      </button>

                      <div className="mt-4 flex gap-2 border-t border-white/[0.06] pt-3">
                        <button
                          type="button"
                          onClick={() => onStartEditCategory(category)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-500/12 px-3 py-1.5 text-xs font-semibold text-blue-300 ring-1 ring-blue-500/25 transition hover:bg-blue-500 hover:text-white"
                        >
                          <IconEdit />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={category.totalProduk > 0}
                          title={
                            category.totalProduk > 0
                              ? "Tidak dapat dihapus karena masih digunakan produk aktif"
                              : "Hapus kategori"
                          }
                          onClick={() => onDeleteCategory(category)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-rose-500/12 px-3 py-1.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/25 transition hover:bg-rose-500 hover:text-white disabled:cursor-not-allowed disabled:bg-white/[0.03] disabled:text-slate-500 disabled:ring-white/[0.06]"
                        >
                          <IconTrash />
                          {category.totalProduk > 0 ? "Dipakai" : "Hapus"}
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
    </div>
  );
}
