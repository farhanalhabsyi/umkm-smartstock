import { StatCard } from "./ui.jsx";

export default function DashboardPage({ products, categories, loading }) {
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
  const stockHealth =
    products.length > 0
      ? Math.round((safeStockProducts.length / products.length) * 100)
      : 0;

  const stockChartData = [...products]
    .sort((a, b) => Number(b.stok) - Number(a.stok))
    .slice(0, 5);
  const maxStock = Math.max(
    ...stockChartData.map((product) => Number(product.stok)),
    1
  );

  return (
    <>
      <section>
        <h3 className="mb-4 text-lg font-bold">Ringkasan Inventaris</h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            icon="📦"
            label="Total Produk"
            value={loading ? "..." : products.length}
            description="Jenis produk terdaftar"
            color="emerald"
          />
          <StatCard
            icon="🗂️"
            label="Total Kategori"
            value={loading ? "..." : categories.length}
            description="Kategori produk"
            color="blue"
          />
          <StatCard
            icon="⚠️"
            label="Stok Menipis"
            value={loading ? "..." : lowStockProducts.length}
            description="Produk perlu diperiksa"
            color="amber"
          />
          <StatCard
            icon="📊"
            label="Total Stok"
            value={loading ? "..." : totalStock.toLocaleString("id-ID")}
            description="Jumlah seluruh unit produk"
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
            color="emerald"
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
            icon="❤️"
            label="Kesehatan Stok"
            value={loading ? "..." : `${stockHealth}%`}
            description="Persentase produk dengan stok aman"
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
          <span className="text-xl font-bold text-emerald-400">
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
            : `${safeStockProducts.length} dari ${products.length} produk memiliki stok aman`}
        </p>
      </section>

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
          <div className="space-y-5">
            {stockChartData.map((product) => {
              const stok = Number(product.stok) || 0;
              const percentage = (stok / maxStock) * 100;

              return (
                <div key={product.id}>
                  <div className="mb-2 flex justify-between gap-3 text-sm">
                    <span className="font-medium text-slate-300">
                      {product.nama}
                    </span>
                    <span className="font-bold text-white">
                      {stok} {product.satuan}
                    </span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-slate-800">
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

      {lowStockProducts.length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-amber-900">
                ⚠️ Perhatian: Stok Menipis
              </h3>
              <p className="mt-1 text-sm text-amber-700">
                {lowStockProducts.length} produk perlu segera diperiksa.
              </p>
            </div>

            <span className="rounded-full bg-amber-200 px-3 py-1 text-sm font-bold text-amber-900">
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
                    ? "bg-red-100 text-red-700"
                    : status === "Kritis"
                    ? "bg-orange-100 text-orange-700"
                    : "bg-amber-200 text-amber-800";

                return (
                  <div
                    key={product.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-white p-3"
                  >
                    <div>
                      <p className="font-semibold text-gray-800">
                        {product.nama}
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        Sisa {product.stok} {product.satuan} · Minimum{" "}
                        {product.stokMinimum}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${statusColor}`}
                    >
                      {status}
                    </span>
                  </div>
                );
              })}
          </div>
        </section>
      )}
    </>
  );
}
