import { StatCard } from "./ui.jsx";

export default function DashboardPage({
  products,
  categories,
  stockMovements = [],
  loading,
  onQuickAddProduct,
  onQuickRecordStock,
  onQuickExportExcel,
  onQuickRestock,
  onSelectCategory,
  onViewAllStockHistory,
}) {
  const lowStockProducts = products.filter(
    (product) => product.stok <= product.stokMinimum
  );
  const safeStockProducts = products.filter(
    (product) => Number(product.stok) > Number(product.stokMinimum)
  );
  const totalStock = products.reduce(
    (total, product) => total + Number(product.stok || 0),
    0
  );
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

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const recent7DaysMovements = stockMovements.filter(
    (movement) => new Date(movement.tanggal) >= sevenDaysAgo
  );
  const recentInUnits = recent7DaysMovements
    .filter((m) => m.jenis === "MASUK")
    .reduce((sum, m) => sum + (Number(m.jumlah) || 0), 0);
  const recentOutUnits = recent7DaysMovements
    .filter((m) => m.jenis === "KELUAR")
    .reduce((sum, m) => sum + (Number(m.jumlah) || 0), 0);

  const latestMovements = stockMovements.slice(0, 5);

  const stockChartData = [...products]
    .sort((a, b) => Number(b.stok) - Number(a.stok))
    .slice(0, 5);
  const maxStock = Math.max(
    ...stockChartData.map((product) => Number(product.stok)),
    1
  );

  const categoryDistribution = categories
    .map((category) => {
      const catProducts = products.filter(
        (p) =>
          Number(p.categoryId) === Number(category.id) ||
          Number(p.category?.id) === Number(category.id)
      );
      const catStock = catProducts.reduce(
        (sum, p) => sum + (Number(p.stok) || 0),
        0
      );
      return {
        id: category.id,
        nama: category.nama,
        productCount: catProducts.length,
        totalUnits: catStock,
      };
    })
    .sort((a, b) => b.productCount - a.productCount || b.totalUnits - a.totalUnits);

  const maxCategoryProducts = Math.max(
    ...categoryDistribution.map((c) => c.productCount),
    1
  );

  return (
    <>
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700/70 bg-[#151E33] px-5 py-4 shadow-lg shadow-black/10">
        <div>
          <h3 className="text-sm font-bold text-white">Aksi Cepat</h3>
          <p className="text-xs text-slate-400">
            Pintasan untuk aktivitas harian toko Anda.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onQuickAddProduct}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            + Tambah Produk
          </button>
          <button
            type="button"
            onClick={onQuickRecordStock}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
          >
            🔄 Catat Stok
          </button>
          <button
            type="button"
            onClick={onQuickExportExcel}
            className="rounded-xl border border-slate-600 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500 hover:bg-slate-700"
          >
            📊 Ekspor Excel
          </button>
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-lg font-bold">Ringkasan Inventaris</h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            icon="📦"
            label="Total Produk"
            value={loading ? "..." : products.length}
            description={
              loading
                ? "Memuat..."
                : `${totalStock.toLocaleString("id-ID")} total unit · ${categories.length} kategori`
            }
            color="emerald"
          />

          <StatCard
            icon="⚠️"
            label="Stok Menipis"
            value={loading ? "..." : lowStockProducts.length}
            description="Produk di bawah atau sama dengan batas minimum"
            color="amber"
          />

          <StatCard
            icon="🔄"
            label="Aktivitas 7 Hari"
            value={loading ? "..." : recent7DaysMovements.length}
            description={
              loading
                ? "Memuat..."
                : `+${recentInUnits.toLocaleString("id-ID")} masuk · -${recentOutUnits.toLocaleString("id-ID")} keluar`
            }
            color="blue"
          />

          <StatCard
            icon="💰"
            label="Nilai Modal"
            value={
              loading
                ? "..."
                : `Rp ${totalInventoryValue.toLocaleString("id-ID")}`
            }
            description="Estimasi nilai stok berdasarkan harga beli"
            color="blue"
          />

          <StatCard
            icon="💵"
            label="Potensi Penjualan"
            value={
              loading
                ? "..."
                : `Rp ${totalSellingValue.toLocaleString("id-ID")}`
            }
            description="Estimasi nilai stok berdasarkan harga jual"
            color="amber"
          />

          <StatCard
            icon="📈"
            label="Estimasi Laba Kotor"
            value={
              loading
                ? "..."
                : `Rp ${estimatedProfit.toLocaleString("id-ID")}`
            }
            description={
              loading
                ? "Memuat..."
                : `Estimasi margin ${profitMarginPercent}% dari nilai modal`
            }
            color="emerald"
          />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-700/70 bg-[#151E33] p-5 shadow-lg shadow-black/10">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-white">Kesehatan Stok</h3>
            <p className="text-sm text-slate-400">
              Persentase produk dengan stok di atas batas minimum
            </p>
          </div>
          <span
            className={`text-xl font-bold ${
              stockHealth >= 70
                ? "text-emerald-400"
                : stockHealth >= 40
                ? "text-amber-400"
                : "text-red-400"
            }`}
          >
            {loading ? "..." : `${stockHealth}%`}
          </span>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              stockHealth >= 70
                ? "bg-emerald-500"
                : stockHealth >= 40
                ? "bg-amber-500"
                : "bg-red-500"
            }`}
            style={{ width: `${stockHealth}%` }}
          />
        </div>

        <p className="mt-2 text-xs text-slate-400">
          {loading
            ? "Memuat data..."
            : `${safeStockProducts.length} aman · ${lowStockProducts.length} menipis dari total ${products.length} produk`}
        </p>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-700/70 bg-[#151E33] p-5 shadow-lg shadow-black/10">
          <div className="mb-5">
            <h3 className="font-bold text-white">Grafik Stok Produk</h3>
            <p className="mt-1 text-sm text-slate-400">
              5 produk dengan jumlah stok terbanyak
            </p>
          </div>

          {loading ? (
            <p className="text-sm text-slate-400">Memuat grafik...</p>
          ) : stockChartData.length === 0 ? (
            <p className="text-sm text-slate-400">
              Belum ada data produk untuk ditampilkan.
            </p>
          ) : (
            <div className="space-y-4">
              {stockChartData.map((product) => {
                const stok = Number(product.stok) || 0;
                const percentage = (stok / maxStock) * 100;

                return (
                  <div key={product.id}>
                    <div className="mb-1.5 flex justify-between gap-3 text-sm">
                      <span className="truncate font-medium text-slate-300">
                        {product.nama}
                      </span>
                      <span className="shrink-0 font-bold text-white">
                        {stok} {product.satuan}
                      </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-blue-500 to-violet-500 transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-700/70 bg-[#151E33] p-5 shadow-lg shadow-black/10">
          <div className="mb-5">
            <h3 className="font-bold text-white">Distribusi per Kategori</h3>
            <p className="mt-1 text-sm text-slate-400">
              Klik kategori untuk melihat daftar produknya
            </p>
          </div>

          {loading ? (
            <p className="text-sm text-slate-400">Memuat kategori...</p>
          ) : categoryDistribution.length === 0 ? (
            <p className="text-sm text-slate-400">
              Belum ada kategori yang terdaftar.
            </p>
          ) : (
            <div className="space-y-4">
              {categoryDistribution.slice(0, 6).map((cat) => {
                const percentage = (cat.productCount / maxCategoryProducts) * 100;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className="block w-full text-left transition hover:opacity-90"
                  >
                    <div className="mb-1.5 flex justify-between gap-3 text-sm">
                      <span className="truncate font-medium text-slate-300 hover:text-blue-300">
                        🗂️ {cat.nama}
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-slate-300">
                        {cat.productCount} produk ·{" "}
                        {cat.totalUnits.toLocaleString("id-ID")} unit
                      </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                        style={{ width: `${cat.productCount > 0 ? Math.max(percentage, 6) : 0}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-slate-700/70 bg-[#151E33] p-5 shadow-lg shadow-black/10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-white">Aktivitas Stok Terbaru</h3>
            <p className="mt-1 text-sm text-slate-400">
              5 transaksi keluar-masuk stok terakhir
            </p>
          </div>

          <button
            type="button"
            onClick={onViewAllStockHistory}
            className="rounded-xl border border-blue-500/30 bg-blue-500/10 px-3.5 py-2 text-xs font-semibold text-blue-300 transition hover:bg-blue-500/20"
          >
            Lihat semua →
          </button>
        </div>

        {loading ? (
          <p className="py-4 text-sm text-slate-400">Memuat aktivitas stok...</p>
        ) : latestMovements.length === 0 ? (
          <p className="py-4 text-sm text-slate-400">
            Belum ada transaksi pergerakan stok.
          </p>
        ) : (
          <div className="divide-y divide-slate-700/60">
            {latestMovements.map((movement) => (
              <div
                key={movement.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {movement.product?.nama ?? "-"}{" "}
                    <span className="text-xs font-normal text-slate-400">
                      ({movement.product?.kode ?? "-"})
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {new Date(movement.tanggal).toLocaleString("id-ID")}
                    {movement.catatan ? ` · ${movement.catatan}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      movement.jenis === "MASUK"
                        ? "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/20"
                        : "bg-red-500/15 text-red-400 ring-1 ring-red-500/20"
                    }`}
                  >
                    {movement.jenis === "MASUK" ? "+" : "-"}
                    {movement.jumlah} {movement.product?.satuan ?? ""}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {lowStockProducts.length > 0 && (
        <section className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 shadow-lg shadow-black/10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-amber-300">
                ⚠️ Perhatian: Stok Menipis
              </h3>
              <p className="mt-1 text-sm text-amber-200/80">
                {lowStockProducts.length} produk perlu segera diperiksa atau di-restock.
              </p>
            </div>

            <span className="rounded-full bg-amber-500/20 px-3 py-1 text-sm font-bold text-amber-300 ring-1 ring-amber-400/30">
              {lowStockProducts.length} Produk
            </span>
          </div>

          <div className="space-y-3">
            {[...lowStockProducts]
              .sort((a, b) => Number(a.stok) - Number(b.stok))
              .map((product) => {
                const stok = Number(product.stok);
                const minimum = Number(product.stokMinimum);
                const status =
                  stok <= 0
                    ? "Habis"
                    : stok <= minimum * 0.5
                    ? "Kritis"
                    : "Menipis";
                const statusColor =
                  status === "Habis"
                    ? "bg-red-500/15 text-red-300 ring-1 ring-red-500/30"
                    : status === "Kritis"
                    ? "bg-orange-500/15 text-orange-300 ring-1 ring-orange-500/30"
                    : "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30";

                return (
                  <div
                    key={product.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700/80 bg-[#10172A] p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-white">{product.nama}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        Sisa{" "}
                        <span className="font-semibold text-amber-300">
                          {product.stok} {product.satuan}
                        </span>{" "}
                        · Minimum {product.stokMinimum}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${statusColor}`}
                      >
                        {status}
                      </span>

                      <button
                        type="button"
                        onClick={() => onQuickRestock(product)}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                      >
                        + Restock
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      )}
    </>
  );
}
