import { useState } from "react";
import {
  buildRestockWhatsAppMessage,
  buildWhatsAppUrl,
  formatRupiah,
  summarizeRealizedFinancials,
} from "../utils/exportReports.js";

function IconFileText({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );
}

function IconPrinter({ className = "h-3.5 w-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 6 2 18 2 18 9" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="8" />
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

function IconShoppingCart({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  );
}

function IconMessage({ className = "h-3.5 w-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

function exportRestockListCSV(items, businessName) {
  const escapeCSV = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const headers = [
    "Kode Produk",
    "Nama Produk",
    "Kategori",
    "Supplier",
    "Stok Saat Ini",
    "Stok Minimum",
    "Saran Beli",
    "Satuan",
    "Harga Beli",
    "Estimasi Biaya",
  ];

  const rows = items.map((item) => [
    item.kode,
    item.nama,
    item.category?.nama ?? "-",
    item.supplier?.nama ?? "-",
    item.stok,
    item.stokMinimum,
    item.suggestedQty,
    item.satuan,
    item.hargaBeli,
    item.estimatedCost,
  ]);

  const csvContent = [
    headers.map(escapeCSV).join(";"),
    ...rows.map((r) => r.map(escapeCSV).join(";")),
  ].join("\r\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const slug = (businessName || "smartstock")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  link.href = url;
  link.download = `daftar-restock-${slug || "smartstock"}-${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function ReportsPage({
  businessName,
  products,
  categories,
  suppliers = [],
  stockMovements,
  loading,
  onExportProductsExcel,
  onExportStockExcel,
  onQuickRestock,
}) {
  const [period, setPeriod] = useState("30D");
  const [copiedSupplierKey, setCopiedSupplierKey] = useState("");

  const now = new Date();
  const periodMovements = stockMovements.filter((m) => {
    if (period === "ALL") return true;
    const d = new Date(m.tanggal);
    if (period === "MONTH") {
      return (
        d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      );
    }
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 30);
    return d >= cutoff;
  });

  const periodInUnits = periodMovements
    .filter((m) => m.jenis === "MASUK")
    .reduce((sum, m) => sum + (Number(m.jumlah) || 0), 0);
  const periodOutUnits = periodMovements
    .filter((m) => m.jenis === "KELUAR")
    .reduce((sum, m) => sum + (Number(m.jumlah) || 0), 0);

  const realized = summarizeRealizedFinancials(periodMovements);

  const totalModal = products.reduce(
    (sum, p) => sum + (Number(p.hargaBeli) || 0) * (Number(p.stok) || 0),
    0
  );
  const totalJual = products.reduce(
    (sum, p) => sum + (Number(p.hargaJual) || 0) * (Number(p.stok) || 0),
    0
  );
  const totalLaba = totalJual - totalModal;
  const marginPct = totalModal > 0 ? Math.round((totalLaba / totalModal) * 100) : 0;

  // Restock shopping list
  const restockItems = products
    .filter((p) => Number(p.stok) <= Number(p.stokMinimum))
    .map((p) => {
      const stok = Number(p.stok) || 0;
      const min = Math.max(Number(p.stokMinimum) || 1, 1);
      const suggestedQty = Math.max(1, min * 2 - stok);
      const hargaBeli = Number(p.hargaBeli) || 0;
      return {
        ...p,
        suggestedQty,
        estimatedCost: suggestedQty * hargaBeli,
      };
    })
    .sort((a, b) => Number(a.stok) - Number(b.stok) || b.estimatedCost - a.estimatedCost);

  const totalRestockCost = restockItems.reduce(
    (sum, item) => sum + item.estimatedCost,
    0
  );

  // Group restock items by supplier for 1-click WhatsApp ordering
  const supplierById = new Map(suppliers.map((s) => [Number(s.id), s]));
  const restockBySupplierMap = new Map();
  for (const item of restockItems) {
    const rawId = item.supplierId ?? item.supplier?.id ?? null;
    const key = rawId !== null ? `sup-${rawId}` : "unassigned";
    if (!restockBySupplierMap.has(key)) {
      const supObj = rawId !== null ? supplierById.get(Number(rawId)) || item.supplier : null;
      restockBySupplierMap.set(key, {
        key,
        supplierId: rawId,
        nama: supObj?.nama || "Belum Ada Supplier",
        telepon: supObj?.telepon || null,
        items: [],
        totalCost: 0,
      });
    }
    const group = restockBySupplierMap.get(key);
    group.items.push(item);
    group.totalCost += item.estimatedCost;
  }
  const restockSupplierGroups = Array.from(restockBySupplierMap.values()).sort(
    (a, b) =>
      Number(b.supplierId !== null) - Number(a.supplierId !== null) ||
      b.totalCost - a.totalCost
  );

  async function handleCopyRestockMessage(groupKey, message) {
    try {
      await navigator.clipboard.writeText(message);
      setCopiedSupplierKey(groupKey);
      setTimeout(() => {
        setCopiedSupplierKey((prev) => (prev === groupKey ? "" : prev));
      }, 2500);
    } catch {
      // ignore clipboard errors
    }
  }

  // Category financial summary
  const categoryReport = categories
    .map((cat) => {
      const catProducts = products.filter(
        (p) =>
          Number(p.categoryId) === Number(cat.id) ||
          Number(p.category?.id) === Number(cat.id)
      );
      const units = catProducts.reduce((s, p) => s + (Number(p.stok) || 0), 0);
      const modal = catProducts.reduce(
        (s, p) => s + (Number(p.hargaBeli) || 0) * (Number(p.stok) || 0),
        0
      );
      const jual = catProducts.reduce(
        (s, p) => s + (Number(p.hargaJual) || 0) * (Number(p.stok) || 0),
        0
      );
      return {
        id: cat.id,
        nama: cat.nama,
        count: catProducts.length,
        units,
        modal,
        jual,
        laba: jual - modal,
      };
    })
    .sort((a, b) => b.jual - a.jual);

  return (
    <div className="space-y-6">
      {/* Executive Reports Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-linear-to-br from-[#16223D] via-[#121C33] to-[#0E1629] p-6 shadow-2xl shadow-black/30">
        <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-emerald-500/12 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-blue-500/12 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <IconFileText className="h-3.5 w-3.5" />
              Pusat Laporan · {businessName || "SmartStock"}
            </div>
            <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-white">
              Laporan & Perencanaan Restock
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Rekap valuasi keuangan, estimasi belanja restock, dan ekspor laporan siap cetak.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportProductsExcel}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-400/40 hover:bg-white/[0.08]"
            >
              <IconDownload />
              Excel Produk
            </button>

            <button
              type="button"
              onClick={() => onExportStockExcel(periodMovements)}
              disabled={periodMovements.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-blue-400/40 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <IconDownload />
              Excel Riwayat
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-linear-to-r from-blue-500 to-violet-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:from-blue-400 hover:to-violet-400"
            >
              <IconPrinter />
              Cetak Halaman
            </button>
          </div>
        </div>

        {/* Period Switcher + 4 Financial KPIs */}
        <div className="relative mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0B1120] p-1 text-xs">
              {[
                { id: "MONTH", label: "Bulan Ini" },
                { id: "30D", label: "30 Hari Terakhir" },
                { id: "ALL", label: "Semua Waktu" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPeriod(tab.id)}
                  className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                    period === tab.id
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <p className="text-xs text-slate-400 tabular-nums">
              Arus periode:{" "}
              <span className="font-semibold text-emerald-400">
                +{periodInUnits.toLocaleString("id-ID")} masuk
              </span>{" "}
              ·{" "}
              <span className="font-semibold text-rose-400">
                -{periodOutUnits.toLocaleString("id-ID")} keluar
              </span>{" "}
              ({periodMovements.length} transaksi)
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Nilai Modal Gudang
              </p>
              <p className="mt-1 text-xl font-bold text-white tabular-nums">
                {loading ? "..." : formatRupiah(totalModal)}
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Potensi Jual Stok
              </p>
              <p className="mt-1 text-xl font-bold text-blue-300 tabular-nums">
                {loading ? "..." : formatRupiah(totalJual)}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80">
                Potensi Laba Stok ({marginPct}%)
              </p>
              <p className="mt-1 text-xl font-bold text-emerald-300 tabular-nums">
                {loading ? "..." : formatRupiah(totalLaba)}
              </p>
            </div>

            <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] px-4 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300/80">
                Estimasi Biaya Restock
              </p>
              <p className="mt-1 text-xl font-bold text-amber-300 tabular-nums">
                {loading ? "..." : formatRupiah(totalRestockCost)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Realized Revenue & Profit Section */}
      <section className="rounded-2xl border border-white/[0.07] bg-linear-to-b from-[#152038]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 sm:p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">
              Laporan Omzet & Laba Realisasi
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Dihitung dari transaksi keluar berstatus Penjualan menggunakan snapshot harga saat transaksi terjadi
            </p>
          </div>
          <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300 ring-1 ring-blue-500/25 tabular-nums">
            {realized.salesCount} transaksi penjualan · {realized.salesUnits.toLocaleString("id-ID")} unit
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-blue-500/20 bg-blue-500/[0.06] px-4 py-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-300/80">
              Omzet Penjualan
            </p>
            <p className="mt-1 text-xl font-bold text-blue-300 tabular-nums">
              {loading ? "..." : formatRupiah(realized.omzet)}
            </p>
            <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
              {realized.salesUnits.toLocaleString("id-ID")} unit terjual
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#0B1120]/60 px-4 py-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              HPP / Modal Terjual
            </p>
            <p className="mt-1 text-xl font-bold text-white tabular-nums">
              {loading ? "..." : formatRupiah(realized.hpp)}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Berdasarkan snapshot harga beli
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] px-4 py-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80">
              Laba Kotor Realisasi ({realized.marginRealisasiPct}%)
            </p>
            <p
              className={`mt-1 text-xl font-bold tabular-nums ${
                realized.labaRealisasi >= 0 ? "text-emerald-300" : "text-rose-400"
              }`}
            >
              {loading
                ? "..."
                : `${realized.labaRealisasi >= 0 ? "+" : ""}${formatRupiah(
                    realized.labaRealisasi
                  )}`}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Omzet dikurangi HPP terjual
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#0B1120]/60 px-4 py-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Belanja Restock / Rusak
            </p>
            <p className="mt-1 text-lg font-bold text-amber-300 tabular-nums">
              {loading ? "..." : formatRupiah(realized.restockCost)}
            </p>
            <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
              {realized.restockUnits.toLocaleString("id-ID")} unit restock
              {realized.damagedLoss > 0
                ? ` · Rugi rusak ${formatRupiah(realized.damagedLoss)}`
                : " · 0 barang rusak"}
            </p>
          </div>
        </div>

        <div className="mt-5">
          {loading ? (
            <p className="py-6 text-center text-sm text-slate-400">
              Menghitung performa penjualan...
            </p>
          ) : realized.byProduct.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/[0.1] py-8 text-center">
              <p className="text-sm font-semibold text-slate-300">
                Belum ada transaksi Penjualan pada periode ini
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Catat stok keluar dengan alasan &ldquo;Penjualan&rdquo; di menu Riwayat Stok atau pilih periode &ldquo;Semua Waktu&rdquo;.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-white/[0.06]">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.07] bg-[#0B1120]/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="px-4 py-3">Produk Terjual</th>
                    <th className="px-4 py-3 text-right">Qty Terjual</th>
                    <th className="px-4 py-3 text-right">Omzet</th>
                    <th className="px-4 py-3 text-right">HPP (Modal)</th>
                    <th className="px-4 py-3 text-right">Laba Realisasi</th>
                    <th className="px-4 py-3 text-right">Margin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] tabular-nums">
                  {realized.byProduct.map((row) => (
                    <tr
                      key={row.productId}
                      className="transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-white">{row.nama}</p>
                        <p className="font-mono text-[11px] text-slate-400">
                          {row.kode}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-right text-slate-300">
                        {row.unitsSold.toLocaleString("id-ID")} {row.satuan}
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-blue-300">
                        {formatRupiah(row.omzet)}
                      </td>
                      <td className="px-4 py-3.5 text-right text-slate-300">
                        {formatRupiah(row.hpp)}
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-bold ${
                          row.laba >= 0 ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {row.laba >= 0 ? "+" : ""}
                        {formatRupiah(row.laba)}
                      </td>
                      <td className="px-4 py-3.5 text-right text-xs font-semibold text-slate-300">
                        {row.marginPct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-white/[0.1] bg-[#0B1120]/80 font-bold tabular-nums">
                    <td className="px-4 py-3.5 text-white">Total Realisasi</td>
                    <td className="px-4 py-3.5 text-right text-white">
                      {realized.salesUnits.toLocaleString("id-ID")} unit
                    </td>
                    <td className="px-4 py-3.5 text-right text-blue-300">
                      {formatRupiah(realized.omzet)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-200">
                      {formatRupiah(realized.hpp)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-emerald-400">
                      {realized.labaRealisasi >= 0 ? "+" : ""}
                      {formatRupiah(realized.labaRealisasi)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-200">
                      {realized.marginRealisasiPct}%
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Restock Shopping List */}
      <section className="rounded-2xl border border-white/[0.07] bg-linear-to-b from-[#152038]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 text-amber-300 ring-1 ring-amber-400/25">
              <IconShoppingCart />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Daftar Belanja Restock Otomatis
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Saran pembelian agar stok kembali aman (target 2× stok minimum)
              </p>
            </div>
          </div>

          {restockItems.length > 0 && (
            <button
              type="button"
              onClick={() => exportRestockListCSV(restockItems, businessName)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/12 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20"
            >
              <IconDownload />
              Unduh Daftar Belanja (CSV)
            </button>
          )}
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-400">
            Menghitung kebutuhan restock...
          </p>
        ) : restockItems.length === 0 ? (
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.05] py-8 text-center">
            <p className="text-sm font-bold text-emerald-300">
              Tidak ada produk yang perlu di-restock saat ini
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Seluruh stok produk berada di atas batas minimum.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {restockSupplierGroups.length > 0 && (
              <div className="no-print grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {restockSupplierGroups.map((group) => {
                  const waMessage = buildRestockWhatsAppMessage({
                    businessName,
                    supplierName:
                      group.supplierId !== null ? group.nama : null,
                    items: group.items,
                    totalCost: group.totalCost,
                  });
                  const isCopied = copiedSupplierKey === group.key;

                  return (
                    <div
                      key={group.key}
                      className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B1120]/70 p-4"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="truncate text-sm font-bold text-white">
                            {group.nama}
                          </h4>
                          <span className="shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-300 ring-1 ring-amber-500/25 tabular-nums">
                            {group.items.length} item
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-400 tabular-nums">
                          {group.telepon
                            ? `WA: ${group.telepon}`
                            : "Nomor WA belum diatur"}
                        </p>
                        <p className="mt-2 text-xs text-slate-400">
                          Estimasi order:{" "}
                          <span className="font-bold text-amber-300 tabular-nums">
                            {formatRupiah(group.totalCost)}
                          </span>
                        </p>
                      </div>

                      <div className="mt-3 flex gap-2 border-t border-white/[0.06] pt-3">
                        <a
                          href={buildWhatsAppUrl(group.telepon, waMessage)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500 hover:text-slate-950"
                        >
                          <IconMessage />
                          Order via WA
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyRestockMessage(group.key, waMessage)
                          }
                          className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.08]"
                        >
                          {isCopied ? "Tersalin ✓" : "Salin"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="overflow-x-auto rounded-xl border border-white/[0.06]">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.07] bg-[#0B1120]/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="px-4 py-3">Produk</th>
                    <th className="px-4 py-3">Supplier</th>
                    <th className="px-4 py-3">Sisa / Min</th>
                    <th className="px-4 py-3">Saran Beli</th>
                    <th className="px-4 py-3">Harga Beli</th>
                    <th className="px-4 py-3 text-right">Estimasi Biaya</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {restockItems.map((item) => (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-white">{item.nama}</p>
                        <p className="text-xs text-slate-400">
                          {item.kode} · {item.category?.nama ?? "-"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-300">
                        {item.supplier?.nama ? (
                          <span className="inline-flex rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-300">
                            {item.supplier.nama}
                          </span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums">
                        <span
                          className={`font-bold ${
                            Number(item.stok) <= 0
                              ? "text-rose-400"
                              : "text-amber-300"
                          }`}
                        >
                          {item.stok}
                        </span>{" "}
                        <span className="text-slate-500">
                          / {item.stokMinimum} {item.satuan}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-bold text-emerald-400 tabular-nums">
                        +{item.suggestedQty} {item.satuan}
                      </td>
                      <td className="px-4 py-3.5 text-slate-300 tabular-nums">
                        {formatRupiah(item.hargaBeli)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-amber-300 tabular-nums">
                        {formatRupiah(item.estimatedCost)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => onQuickRestock(item)}
                          className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500 hover:text-slate-950"
                        >
                          + Restock
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-white/[0.1] bg-[#0B1120]/80 font-bold">
                    <td colSpan={5} className="px-4 py-3.5 text-slate-300">
                      Total Estimasi Modal Restock ({restockItems.length} produk)
                    </td>
                    <td className="px-4 py-3.5 text-right text-amber-300 tabular-nums">
                      {formatRupiah(totalRestockCost)}
                    </td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Category Financial Breakdown */}
      <section className="rounded-2xl border border-white/[0.07] bg-linear-to-b from-[#152038]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 sm:p-6">
        <div className="mb-5">
          <h3 className="text-base font-bold text-white">
            Rekap Valuasi & Laba per Kategori
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Ringkasan nilai modal, potensi penjualan, dan margin per kategori
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/[0.06]">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.07] bg-[#0B1120]/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3 text-right">Produk</th>
                <th className="px-4 py-3 text-right">Total Unit</th>
                <th className="px-4 py-3 text-right">Nilai Modal</th>
                <th className="px-4 py-3 text-right">Potensi Jual</th>
                <th className="px-4 py-3 text-right">Estimasi Laba</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] tabular-nums">
              {categoryReport.map((row) => (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-white/[0.03]"
                >
                  <td className="px-4 py-3.5 font-semibold text-white">
                    {row.nama}
                  </td>
                  <td className="px-4 py-3.5 text-right text-slate-300">
                    {row.count}
                  </td>
                  <td className="px-4 py-3.5 text-right text-slate-300">
                    {row.units.toLocaleString("id-ID")}
                  </td>
                  <td className="px-4 py-3.5 text-right text-slate-300">
                    {formatRupiah(row.modal)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-blue-300">
                    {formatRupiah(row.jual)}
                  </td>
                  <td
                    className={`px-4 py-3.5 text-right font-bold ${
                      row.laba >= 0 ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {formatRupiah(row.laba)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-white/[0.1] bg-[#0B1120]/80 font-bold tabular-nums">
                <td className="px-4 py-3.5 text-white">Total Keseluruhan</td>
                <td className="px-4 py-3.5 text-right text-white">
                  {products.length}
                </td>
                <td className="px-4 py-3.5 text-right text-white">
                  {products
                    .reduce((s, p) => s + (Number(p.stok) || 0), 0)
                    .toLocaleString("id-ID")}
                </td>
                <td className="px-4 py-3.5 text-right text-slate-200">
                  {formatRupiah(totalModal)}
                </td>
                <td className="px-4 py-3.5 text-right text-blue-300">
                  {formatRupiah(totalJual)}
                </td>
                <td className="px-4 py-3.5 text-right text-emerald-400">
                  {formatRupiah(totalLaba)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}
