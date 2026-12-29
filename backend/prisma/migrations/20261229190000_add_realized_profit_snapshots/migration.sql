-- AlterTable
ALTER TABLE `StockMovement`
    ADD COLUMN `alasan` VARCHAR(20) NOT NULL DEFAULT 'LAINNYA',
    ADD COLUMN `hargaBeliSnapshot` DECIMAL(12, 2) NULL,
    ADD COLUMN `hargaJualSnapshot` DECIMAL(12, 2) NULL;

-- CreateIndex
CREATE INDEX `StockMovement_alasan_tanggal_idx` ON `StockMovement`(`alasan`, `tanggal`);

-- Backfill price snapshots from linked Product for historical rows
UPDATE `StockMovement` sm
INNER JOIN `Product` p ON p.`id` = sm.`productId`
SET
    sm.`hargaBeliSnapshot` = p.`hargaBeli`,
    sm.`hargaJualSnapshot` = p.`hargaJual`
WHERE sm.`hargaBeliSnapshot` IS NULL OR sm.`hargaJualSnapshot` IS NULL;

-- Backfill transaction reasons cleanly for existing history
UPDATE `StockMovement`
SET `alasan` = 'PENYESUAIAN'
WHERE `alasan` = 'LAINNYA'
  AND (`catatan` LIKE '%edit produk%' OR `catatan` LIKE '%Penyesuaian%' OR `catatan` LIKE '%opname%');

UPDATE `StockMovement`
SET `alasan` = 'RESTOCK'
WHERE `alasan` = 'LAINNYA' AND `jenis` = 'MASUK';

UPDATE `StockMovement`
SET `alasan` = 'PENJUALAN'
WHERE `alasan` = 'LAINNYA' AND `jenis` = 'KELUAR';
