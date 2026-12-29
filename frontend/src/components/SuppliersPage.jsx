import { useState } from "react";
import { FormField, inputClass } from "./ui.jsx";
import {
  buildRestockWhatsAppMessage,
  buildWhatsAppUrl,
  formatRupiah,
  normalizeWhatsAppPhone,
} from "../utils/exportReports.js";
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

function IconTruck({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="3" width="15" height="13" rx="1.5" />
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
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

function IconPhone({ className = "h-3.5 w-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function IconMapPin({ className = "h-3.5 w-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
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

export default function SuppliersPage({
  businessName,
  suppliers,
  products,
  loading,
  showForm,
  editingId,
  form,
  saving,
  onToggleForm,
  onFormChange,
  onFormSubmit,
  onFormCancel,
  onEdit,
  onDelete,
  onSelectSupplierProducts,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebouncedValue(searchTerm, 350);
  const [sortBy, setSortBy] = useState("RESTOCK");

  const enrichedSuppliers = suppliers.map((supplier) => {
    const linkedProducts = products.filter(
      (p) =>
        Number(p.supplierId) === Number(supplier.id) ||
        Number(p.supplier?.id) === Number(supplier.id)
    );
    const totalProduk = linkedProducts.length;
    const totalUnits = linkedProducts.reduce(
      (sum, p) => sum + (Number(p.stok) || 0),
      0
    );
    const totalModalValue = linkedProducts.reduce(
      (sum, p) => sum + (Number(p.hargaBeli) || 0) * (Number(p.stok) || 0),
      0
    );
    const restockItems = linkedProducts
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
      });
    const restockCost = restockItems.reduce(
      (sum, item) => sum + item.estimatedCost,
      0
    );

    return {
      ...supplier,
      totalProduk,
      totalUnits,
      totalModalValue,
      restockItems,
      restockCount: restockItems.length,
      restockCost,
    };
  });

  const activeSupplierCount = enrichedSuppliers.filter(
    (s) => s.totalProduk > 0
  ).length;
  const linkedProductCount = products.filter(
    (p) => p.supplierId != null || p.supplier?.id != null
  ).length;
  const suppliersNeedingRestock = enrichedSuppliers.filter(
    (s) => s.restockCount > 0
  ).length;

  const filteredSuppliers = enrichedSuppliers
    .filter((supplier) => {
      const keyword = debouncedSearch.trim().toLowerCase();
      if (!keyword) return true;
      return (
        supplier.nama.toLowerCase().includes(keyword) ||
        (supplier.telepon ?? "").toLowerCase().includes(keyword) ||
        (supplier.alamat ?? "").toLowerCase().includes(keyword) ||
        (supplier.catatan ?? "").toLowerCase().includes(keyword)
      );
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
          return (
            b.restockCount - a.restockCount ||
            b.totalProduk - a.totalProduk ||
            a.nama.localeCompare(b.nama, "id")
          );
      }
    });

  return (
    <div className="space-y-6">
      {/* Executive Supplier Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-linear-to-br from-[#16223D] via-[#121C33] to-[#0E1629] p-6 shadow-2xl shadow-black/30">
        <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-emerald-500/12 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-48 w-48 rounded-full bg-blue-500/12 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <IconTruck className="h-3.5 w-3.5" />
              Mitra Pengadaan & Grosir
            </div>
            <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-white">
              Manajemen Supplier
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Simpan kontak WhatsApp supplier, hubungkan ke produk, dan kirim pesanan restock sekali klik.
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleForm}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-linear-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:from-emerald-400 hover:to-teal-400"
          >
            {showForm ? <IconX /> : <IconPlus className="h-3.5 w-3.5" />}
            {showForm ? "Tutup Form" : "Tambah Supplier"}
          </button>
        </div>

        {/* 4 Live KPI Strip */}
        <div className="relative mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Total Supplier
            </p>
            <p className="mt-1 text-xl font-bold text-white tabular-nums">
              {loading ? "..." : suppliers.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Supplier Aktif
            </p>
            <p className="mt-1 text-xl font-bold text-blue-300 tabular-nums">
              {loading ? "..." : activeSupplierCount}
              <span className="ml-1 text-xs font-normal text-slate-500">
                / {suppliers.length}
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Produk Terhubung
            </p>
            <p className="mt-1 text-xl font-bold text-emerald-300 tabular-nums">
              {loading ? "..." : linkedProductCount}
              <span className="ml-1 text-xs font-normal text-slate-500">
                / {products.length}
              </span>
            </p>
          </div>

          <div
            className={`rounded-2xl border px-4 py-3 backdrop-blur-sm ${
              suppliersNeedingRestock > 0
                ? "border-amber-500/25 bg-amber-500/[0.06]"
                : "border-emerald-500/20 bg-emerald-500/[0.05]"
            }`}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Perlu Order Restock
            </p>
            <p
              className={`mt-1 text-xl font-bold tabular-nums ${
                suppliersNeedingRestock > 0
                  ? "text-amber-300"
                  : "text-emerald-300"
              }`}
            >
              {loading
                ? "..."
                : suppliersNeedingRestock === 0
                ? "Semua Aman"
                : `${suppliersNeedingRestock} supplier`}
            </p>
          </div>
        </div>
      </section>

      {/* Add / Edit Supplier Form */}
      {showForm && (
        <form
          onSubmit={onFormSubmit}
          className="relative overflow-hidden rounded-2xl border border-emerald-500/25 bg-linear-to-b from-[#152038] to-[#10182B] p-5 text-white shadow-2xl shadow-black/30 sm:p-6"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-linear-to-r from-emerald-400 via-teal-400 to-blue-500" />

          <div className="mb-5">
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-400/25">
              {editingId !== null ? "Mode Edit" : "Supplier Baru"}
            </span>
            <h4 className="mt-2 text-lg font-bold text-white">
              {editingId !== null
                ? "Perbarui Data Supplier"
                : "Tambah Mitra Supplier Baru"}
            </h4>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Nama Supplier / Distributor" required>
              <input
                name="nama"
                value={form.nama}
                onChange={onFormChange}
                placeholder="Contoh: Distributor Sembako Jaya"
                maxLength={150}
                required
                className={inputClass}
              />
            </FormField>

            <FormField label="Nomor WhatsApp / Telepon">
              <input
                name="telepon"
                type="tel"
                value={form.telepon}
                onChange={onFormChange}
                placeholder="Contoh: 081234567890"
                maxLength={30}
                className={inputClass}
              />
            </FormField>

            <FormField label="Alamat Supplier">
              <input
                name="alamat"
                value={form.alamat}
                onChange={onFormChange}
                placeholder="Contoh: Jl. Pasar Induk No. 12"
                maxLength={255}
                className={inputClass}
              />
            </FormField>

            <FormField label="Catatan (Jadwal kirim, min. order, tempo)">
              <input
                name="catatan"
                value={form.catatan}
                onChange={onFormChange}
                placeholder="Contoh: Kirim Senin & Kamis, tempo 7 hari"
                maxLength={255}
                className={inputClass}
              />
            </FormField>
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-white/[0.06] pt-4">
            <button
              type="button"
              onClick={onFormCancel}
              className="rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/[0.08]"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={saving || !form.nama.trim()}
              className="rounded-xl bg-linear-to-r from-emerald-500 to-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:from-emerald-400 hover:to-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Menyimpan..."
                : editingId !== null
                ? "Simpan Perubahan"
                : "Simpan Supplier"}
            </button>
          </div>
        </form>
      )}

      {/* Supplier Directory Grid */}
      <section className="rounded-2xl border border-white/[0.07] bg-linear-to-b from-[#152038]/95 to-[#11192D]/95 p-5 shadow-xl shadow-black/20 sm:p-6">
        {suppliers.length > 0 && (
          <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-8">
              <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500">
                <IconSearch />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Cari nama supplier, nomor WA, alamat, atau catatan..."
                className={`${inputClass} pl-10 pr-9`}
              />
              {searchTerm && (
                <button
                  type="button"
                  aria-label="Hapus pencarian supplier"
                  onClick={() => setSearchTerm("")}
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
                aria-label="Urutkan supplier"
                className={inputClass}
              >
                <option value="RESTOCK">Urutkan: Prioritas Restock</option>
                <option value="PRODUK">Urutkan: Produk Terbanyak</option>
                <option value="NAMA">Urutkan: Nama A – Z</option>
                <option value="TERBARU">Urutkan: Terbaru</option>
              </select>
            </div>
          </div>
        )}

        {loading ? (
          <p className="py-12 text-center text-sm text-slate-400">
            Memuat daftar supplier...
          </p>
        ) : suppliers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/[0.1] py-12 text-center">
            <p className="text-sm font-semibold text-slate-300">
              Belum ada supplier terdaftar
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Klik tombol &ldquo;Tambah Supplier&rdquo; di atas untuk mencatat distributor atau grosir langganan Anda.
            </p>
          </div>
        ) : filteredSuppliers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/[0.1] py-12 text-center text-sm text-slate-400">
            Supplier &ldquo;{searchTerm}&rdquo; tidak ditemukan.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {filteredSuppliers.map((supplier) => {
              const hasValidWa = Boolean(normalizeWhatsAppPhone(supplier.telepon));
              const waOrderMessage =
                supplier.restockCount > 0
                  ? buildRestockWhatsAppMessage({
                      businessName,
                      supplierName: supplier.nama,
                      items: supplier.restockItems,
                      totalCost: supplier.restockCost,
                    })
                  : `Halo ${supplier.nama}, kami dari ${businessName || "SmartStock"} ingin menanyakan ketersediaan barang.`;

              return (
                <div
                  key={supplier.id}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0E1629]/85 p-5 shadow-lg shadow-black/20 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-400/35 hover:bg-[#111B32]"
                >
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-linear-to-r from-emerald-500/70 via-blue-500/50 to-transparent opacity-50 transition-opacity group-hover:opacity-100" />

                  <div>
                    <div className="mb-4 flex items-start justify-between gap-2">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-300 ring-1 ring-emerald-400/25">
                        <IconTruck className="h-5 w-5" />
                      </div>

                      {supplier.restockCount > 0 ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-300 ring-1 ring-amber-500/25">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                          {supplier.restockCount} perlu restock
                        </span>
                      ) : (
                        <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[11px] font-semibold text-slate-400 ring-1 ring-white/[0.08] tabular-nums">
                          {supplier.totalProduk} produk
                        </span>
                      )}
                    </div>

                    <h4 className="truncate text-base font-bold text-white">
                      {supplier.nama}
                    </h4>

                    <div className="mt-2.5 space-y-1.5 text-xs text-slate-400">
                      <p className="flex items-center gap-2">
                        <IconPhone className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <span className="truncate text-slate-200 tabular-nums">
                          {supplier.telepon || "Belum ada nomor WA/telepon"}
                        </span>
                      </p>

                      {supplier.alamat && (
                        <p className="flex items-start gap-2">
                          <IconMapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
                          <span className="line-clamp-2">{supplier.alamat}</span>
                        </p>
                      )}

                      {supplier.catatan && (
                        <p className="rounded-lg border border-white/[0.05] bg-[#0B1120]/60 px-2.5 py-1.5 text-[11px] text-slate-400">
                          {supplier.catatan}
                        </p>
                      )}
                    </div>

                    <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-xl border border-white/[0.05] bg-[#0B1120]/70 p-2.5 text-xs tabular-nums">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">
                          Produk Dipasok
                        </p>
                        <p className="mt-0.5 font-semibold text-slate-200">
                          {supplier.totalProduk} item ·{" "}
                          {supplier.totalUnits.toLocaleString("id-ID")} unit
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">
                          Nilai Modal
                        </p>
                        <p className="mt-0.5 font-bold text-blue-300">
                          {formatCompactRupiah(supplier.totalModalValue)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-white/[0.06] pt-3">
                    <div className="flex flex-wrap gap-2">
                      {supplier.totalProduk > 0 && (
                        <button
                          type="button"
                          onClick={() => onSelectSupplierProducts(supplier.id)}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-blue-400/40 hover:text-white"
                        >
                          Lihat Produk →
                        </button>
                      )}

                      {(hasValidWa || supplier.restockCount > 0) && (
                        <a
                          href={buildWhatsAppUrl(supplier.telepon, waOrderMessage)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500 hover:text-slate-950"
                        >
                          <IconMessage />
                          {supplier.restockCount > 0 ? "Order WA" : "Chat WA"}
                        </a>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(supplier)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-500/12 px-3 py-1.5 text-xs font-semibold text-blue-300 ring-1 ring-blue-500/25 transition hover:bg-blue-500 hover:text-white"
                      >
                        <IconEdit />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(supplier)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-rose-500/12 px-3 py-1.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/25 transition hover:bg-rose-500 hover:text-white"
                      >
                        <IconTrash />
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
