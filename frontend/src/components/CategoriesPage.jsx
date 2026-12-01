import { inputClass } from "./ui.jsx";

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
  return (
    <section className="rounded-2xl border border-slate-700/70 bg-[#151E33] p-5 shadow-lg shadow-black/10 sm:p-6">
      <div className="mb-5">
        <h3 className="text-lg font-bold text-white">Manajemen Kategori</h3>
        <p className="mt-1 text-sm text-slate-400">
          Daftar kategori produk yang tersedia di SmartStock.
        </p>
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
            placeholder="Contoh: Makanan"
            className={inputClass}
            disabled={categorySaving}
          />

          <button
            type="submit"
            disabled={categorySaving || !newCategoryName.trim()}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {categorySaving ? "Menyimpan..." : "+ Simpan Kategori"}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {categories.map((category) => {
          const totalProduk = products.filter(
            (product) =>
              Number(product.categoryId) === Number(category.id) ||
              Number(product.category?.id) === Number(category.id)
          ).length;

          const isEditingThis =
            Number(editingCategoryId) === Number(category.id);

          return (
            <div
              key={category.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-700 bg-[#10172A] p-5 transition hover:border-blue-500/60"
            >
              {isEditingThis ? (
                <form
                  onSubmit={(event) => onUpdateCategory(event, category.id)}
                  className="space-y-3"
                >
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
                      disabled={categoryUpdating || !editingCategoryName.trim()}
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
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-2xl">
                      🗂️
                    </div>

                    <h4 className="font-bold text-white hover:text-blue-300">
                      {category.nama}
                    </h4>

                    <p className="mt-2 text-sm text-slate-400">
                      {totalProduk} produk terdaftar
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
                      onClick={() => onDeleteCategory(category)}
                      className="flex-1 rounded-lg border border-red-500/30 bg-red-500/15 px-3 py-1.5 text-xs font-medium text-red-300 transition hover:bg-red-500/25"
                    >
                      Hapus
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
