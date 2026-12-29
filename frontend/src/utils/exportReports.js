export function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

export function normalizeWhatsAppPhone(phone) {
  if (!phone) return null;
  let digits = String(phone).replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("0")) {
    digits = `62${digits.slice(1)}`;
  } else if (digits.startsWith("8")) {
    digits = `62${digits}`;
  }
  return digits.length >= 9 ? digits : null;
}

export function buildWhatsAppUrl(phone, message = "") {
  const digits = normalizeWhatsAppPhone(phone);
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return digits ? `https://wa.me/${digits}${query}` : `https://wa.me/${query}`;
}

export function buildRestockWhatsAppMessage({
  businessName,
  supplierName,
  items,
  totalCost,
}) {
  const toko = businessName?.trim() || "Toko Kami";
  const greeting = supplierName
    ? `Halo ${supplierName}, kami dari *${toko}* ingin memesan restock barang berikut:`
    : `Daftar Belanja Restock *${toko}*:`;

  const lines = items.map(
    (item, idx) =>
      `${idx + 1}. ${item.nama} (${item.kode}) — *${item.suggestedQty} ${item.satuan}* (est. ${formatRupiah(item.estimatedCost)})`
  );

  return [
    greeting,
    "",
    ...lines,
    "",
    `Total estimasi: *${formatRupiah(totalCost)}*`,
    "Mohon konfirmasi ketersediaan & total harga ya. Terima kasih!",
  ].join("\n");
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCSV(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

export function exportProductsCSV(allProducts) {
  const headers = [
    "Kode Produk",
    "Nama Produk",
    "Kategori",
    "Harga Jual",
    "Stok",
    "Satuan",
    "Stok Minimum",
    "Status Stok",
    "Status Produk",
  ];

  const rows = allProducts.map((product) => [
    product.kode,
    product.nama,
    product.category?.nama ?? "-",
    product.hargaJual,
    product.stok,
    product.satuan,
    product.stokMinimum,
    product.stok <= product.stokMinimum ? "Stok Menipis" : "Stok Aman",
    product.statusProduk,
  ]);

  const csvContent = [
    headers.map(escapeCSV).join(";"),
    ...rows.map((row) => row.map(escapeCSV).join(";")),
  ].join("\r\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  downloadBlob(blob, `laporan-stok-${new Date().toISOString().slice(0, 10)}.csv`);
}

export async function exportProductsExcel(allProducts, businessNameRaw) {
  const businessName = businessNameRaw?.trim() || "SmartStock";
  const safeFooterBusinessName = businessName.replace(/&/g, "&&");

  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "SmartStock";
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet("Data Produk");

  worksheet.mergeCells("A1:I1");
  const title = worksheet.getCell("A1");
  title.value = `DATA PRODUK ${businessName}`;
  title.font = {
    name: "Arial",
    size: 16,
    bold: true,
    color: { argb: "FFFFFFFF" },
  };
  title.alignment = { horizontal: "center", vertical: "middle" };
  title.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF123B2A" },
  };
  worksheet.getRow(1).height = 32;

  worksheet.mergeCells("A2:I2");
  worksheet.getCell("A2").value =
    `Laporan Inventaris ${businessName} | ${new Date().toLocaleDateString("id-ID")}`;
  worksheet.getCell("A2").alignment = { horizontal: "center" };
  worksheet.getCell("A2").font = { italic: true, color: { argb: "FF555555" } };

  const headers = [
    "Kode Produk",
    "Nama Produk",
    "Kategori",
    "Harga Jual",
    "Stok",
    "Satuan",
    "Stok Minimum",
    "Status Stok",
    "Status Produk",
  ];

  worksheet.addRow([]);
  const headerRow = worksheet.addRow(headers);

  headerRow.height = 28;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF1B543B" },
    };
    cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
    cell.border = {
      top: { style: "thin", color: { argb: "FFB7C9D6" } },
      bottom: { style: "thin", color: { argb: "FFB7C9D6" } },
      left: { style: "thin", color: { argb: "FFB7C9D6" } },
      right: { style: "thin", color: { argb: "FFB7C9D6" } },
    };
  });

  allProducts.forEach((product, index) => {
    const row = worksheet.addRow([
      product.kode,
      product.nama,
      product.category?.nama ?? "-",
      Number(product.hargaJual) || 0,
      Number(product.stok) || 0,
      product.satuan,
      Number(product.stokMinimum) || 0,
      Number(product.stok) <= Number(product.stokMinimum)
        ? "Stok Menipis"
        : "Stok Aman",
      product.statusProduk,
    ]);

    row.eachCell((cell) => {
      cell.border = {
        top: { style: "thin", color: { argb: "FFD0D7DE" } },
        bottom: { style: "thin", color: { argb: "FFD0D7DE" } },
        left: { style: "thin", color: { argb: "FFD0D7DE" } },
        right: { style: "thin", color: { argb: "FFD0D7DE" } },
      };

      if (index % 2 === 0) {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFEAF2F8" },
        };
      }

      cell.alignment = { vertical: "middle" };
    });

    row.getCell(4).numFmt = '"Rp" #,##0';
    row.getCell(5).alignment = { horizontal: "center" };
    row.getCell(7).alignment = { horizontal: "center" };
    row.getCell(8).alignment = { horizontal: "center" };
    row.getCell(9).alignment = { horizontal: "center" };
  });

  const activeProducts = allProducts.filter(
    (product) => product.statusProduk === "Aktif"
  );
  const activeCount = activeProducts.length;
  const lowStockCount = activeProducts.filter(
    (product) => Number(product.stok) <= Number(product.stokMinimum)
  ).length;
  const totalStockValue = activeProducts.reduce(
    (total, product) =>
      total + (Number(product.hargaJual) || 0) * (Number(product.stok) || 0),
    0
  );

  worksheet.addRow([]);
  const summaryTitleRow = worksheet.addRow(["RINGKASAN INVENTARIS"]);
  const summaryTitleNumber = summaryTitleRow.number;
  worksheet.mergeCells(`A${summaryTitleNumber}:C${summaryTitleNumber}`);
  summaryTitleRow.height = 22;

  const titleCell = worksheet.getCell(`A${summaryTitleNumber}`);
  titleCell.value = "RINGKASAN INVENTARIS";
  titleCell.font = {
    name: "Arial",
    bold: true,
    color: { argb: "FFFFFFFF" },
    size: 10,
  };
  titleCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF123B2A" },
  };
  titleCell.alignment = { vertical: "middle", horizontal: "center" };

  const summaryRows = [
    ["Total Produk Aktif", activeCount],
    ["Produk dengan Stok Menipis", lowStockCount],
    ["Estimasi Nilai Jual Persediaan", totalStockValue],
  ];

  summaryRows.forEach(([label, value], index) => {
    const row = worksheet.addRow([]);
    const rowNumber = row.number;
    worksheet.mergeCells(`A${rowNumber}:B${rowNumber}`);
    row.height = 24;

    const labelCell = worksheet.getCell(`A${rowNumber}`);
    labelCell.value = label;
    labelCell.font = { name: "Arial", bold: true, size: 10 };
    labelCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };

    const valueCell = worksheet.getCell(`C${rowNumber}`);
    valueCell.value = value;
    valueCell.font = {
      name: "Arial",
      bold: true,
      size: 10,
      color: { argb: "FF24547A" },
    };
    valueCell.alignment = { vertical: "middle", horizontal: "right", indent: 1 };
    valueCell.numFmt = index === 2 ? '"Rp" #,##0' : "#,##0";

    for (let col = 1; col <= 3; col++) {
      const cell = worksheet.getCell(rowNumber, col);
      cell.border = {
        top: { style: "thin", color: { argb: "FFD0D7DE" } },
        bottom: { style: "thin", color: { argb: "FFD0D7DE" } },
        left: { style: "thin", color: { argb: "FFD0D7DE" } },
        right: { style: "thin", color: { argb: "FFD0D7DE" } },
      };

      if (index % 2 === 0) {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFEAF2F8" },
        };
      }
    }
  });

  worksheet.columns = [
    { width: 18 },
    { width: 28 },
    { width: 22 },
    { width: 18 },
    { width: 12 },
    { width: 14 },
    { width: 18 },
    { width: 18 },
    { width: 20 },
  ];

  worksheet.autoFilter = { from: "A4", to: `I${worksheet.rowCount}` };
  worksheet.views = [{ state: "frozen", ySplit: 4 }];
  worksheet.pageSetup = {
    paperSize: 9,
    orientation: "landscape",
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    margins: {
      left: 0.25,
      right: 0.25,
      top: 0.5,
      bottom: 0.5,
      header: 0.2,
      footer: 0.2,
    },
  };
  worksheet.pageSetup.printTitlesRow = "1:4";
  worksheet.pageSetup.printArea = `A1:I${worksheet.rowCount}`;
  worksheet.headerFooter.oddFooter =
    `&L${safeFooterBusinessName} - Laporan Inventaris&RHalaman &P dari &N`;

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  downloadBlob(
    blob,
    `laporan-stok-${new Date().toISOString().slice(0, 10)}.xlsx`
  );
}

export function exportStockCSV(movements) {
  const headers = [
    "Tanggal",
    "Kode Produk",
    "Nama Produk",
    "Jenis",
    "Jumlah",
    "Satuan",
    "Catatan",
  ];

  const rows = movements.map((movement) => [
    new Date(movement.tanggal).toLocaleString("id-ID"),
    movement.product?.kode ?? "-",
    movement.product?.nama ?? "-",
    movement.jenis === "MASUK" ? "Stok Masuk" : "Stok Keluar",
    movement.jumlah,
    movement.product?.satuan ?? "-",
    movement.catatan || "-",
  ]);

  const csvContent = [
    headers.map(escapeCSV).join(";"),
    ...rows.map((row) => row.map(escapeCSV).join(";")),
  ].join("\r\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  downloadBlob(
    blob,
    `riwayat-stok-${new Date().toISOString().slice(0, 10)}.csv`
  );
}

export async function exportStockExcel(movements, businessNameRaw) {
  const businessName = businessNameRaw?.trim() || "SmartStock";
  const safeFooterBusinessName = businessName.replace(/&/g, "&&");

  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "SmartStock";
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet("Riwayat Stok");

  worksheet.mergeCells("A1:G1");
  const title = worksheet.getCell("A1");
  title.value = `RIWAYAT PERGERAKAN STOK ${businessName}`;
  title.font = {
    name: "Arial",
    size: 15,
    bold: true,
    color: { argb: "FFFFFFFF" },
  };
  title.alignment = { horizontal: "center", vertical: "middle" };
  title.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF123B2A" },
  };
  worksheet.getRow(1).height = 30;

  worksheet.mergeCells("A2:G2");
  worksheet.getCell("A2").value =
    `Laporan Pergerakan Stok ${businessName} | ${new Date().toLocaleDateString("id-ID")}`;
  worksheet.getCell("A2").alignment = { horizontal: "center" };
  worksheet.getCell("A2").font = { italic: true, color: { argb: "FF555555" } };

  worksheet.addRow([]);
  const headerRow = worksheet.addRow([
    "Tanggal",
    "Kode Produk",
    "Nama Produk",
    "Jenis",
    "Jumlah",
    "Satuan",
    "Catatan",
  ]);

  headerRow.height = 26;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF1B543B" },
    };
    cell.alignment = { horizontal: "center", vertical: "middle" };
    cell.border = {
      top: { style: "thin", color: { argb: "FFB7C9D6" } },
      bottom: { style: "thin", color: { argb: "FFB7C9D6" } },
      left: { style: "thin", color: { argb: "FFB7C9D6" } },
      right: { style: "thin", color: { argb: "FFB7C9D6" } },
    };
  });

  let totalMasuk = 0;
  let totalKeluar = 0;

  movements.forEach((movement, index) => {
    const qty = Number(movement.jumlah) || 0;
    if (movement.jenis === "MASUK") totalMasuk += qty;
    else totalKeluar += qty;

    const row = worksheet.addRow([
      new Date(movement.tanggal).toLocaleString("id-ID"),
      movement.product?.kode ?? "-",
      movement.product?.nama ?? "-",
      movement.jenis === "MASUK" ? "Stok Masuk" : "Stok Keluar",
      qty,
      movement.product?.satuan ?? "-",
      movement.catatan || "-",
    ]);

    row.eachCell((cell) => {
      cell.border = {
        top: { style: "thin", color: { argb: "FFD0D7DE" } },
        bottom: { style: "thin", color: { argb: "FFD0D7DE" } },
        left: { style: "thin", color: { argb: "FFD0D7DE" } },
        right: { style: "thin", color: { argb: "FFD0D7DE" } },
      };
      if (index % 2 === 0) {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFEAF2F8" },
        };
      }
      cell.alignment = { vertical: "middle" };
    });

    row.getCell(4).alignment = { horizontal: "center" };
    row.getCell(5).alignment = { horizontal: "center" };
    row.getCell(6).alignment = { horizontal: "center" };
  });

  worksheet.addRow([]);
  const summaryTitle = worksheet.addRow(["RINGKASAN PERGERAKAN STOK"]);
  worksheet.mergeCells(`A${summaryTitle.number}:C${summaryTitle.number}`);
  summaryTitle.height = 22;
  const summaryCell = worksheet.getCell(`A${summaryTitle.number}`);
  summaryCell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 10 };
  summaryCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF123B2A" },
  };
  summaryCell.alignment = { horizontal: "center", vertical: "middle" };

  [
    ["Total Transaksi", movements.length],
    ["Total Unit Masuk", totalMasuk],
    ["Total Unit Keluar", totalKeluar],
  ].forEach(([label, value]) => {
    const row = worksheet.addRow([label, "", value]);
    worksheet.mergeCells(`A${row.number}:B${row.number}`);
    row.getCell(1).font = { bold: true, size: 10 };
    row.getCell(3).font = { bold: true, size: 10, color: { argb: "FF24547A" } };
    row.getCell(3).alignment = { horizontal: "right" };
    row.getCell(3).numFmt = "#,##0";
  });

  worksheet.columns = [
    { width: 22 },
    { width: 16 },
    { width: 28 },
    { width: 16 },
    { width: 12 },
    { width: 14 },
    { width: 32 },
  ];

  worksheet.views = [{ state: "frozen", ySplit: 4 }];
  worksheet.headerFooter.oddFooter =
    `&L${safeFooterBusinessName} - Riwayat Stok&RHalaman &P dari &N`;

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  downloadBlob(
    blob,
    `riwayat-stok-${new Date().toISOString().slice(0, 10)}.xlsx`
  );
}
