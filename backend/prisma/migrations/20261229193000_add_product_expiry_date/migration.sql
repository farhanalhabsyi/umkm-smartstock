-- AlterTable
ALTER TABLE `Product` ADD COLUMN `tanggalKedaluwarsa` DATETIME(3) NULL;

-- CreateIndex
CREATE INDEX `Product_tanggalKedaluwarsa_idx` ON `Product`(`tanggalKedaluwarsa`);
