-- DropIndex
DROP INDEX `Category_nama_key` ON `Category`;

-- DropIndex
DROP INDEX `Product_kode_key` ON `Product`;

-- AlterTable
ALTER TABLE `Category` ADD COLUMN `businessId` INTEGER NULL;

-- AlterTable
ALTER TABLE `Product` ADD COLUMN `businessId` INTEGER NULL;

-- CreateTable
CREATE TABLE `User` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(100) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `passwordHash` VARCHAR(255) NOT NULL,
    `emailVerifiedAt` DATETIME(3) NULL,
    `pendingBusinessName` VARCHAR(150) NULL,
    `pendingBusinessDescription` VARCHAR(255) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Business` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(150) NOT NULL,
    `deskripsi` VARCHAR(255) NULL,
    `ownerId` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Business_ownerId_key`(`ownerId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `EmailOtp` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `codeHash` VARCHAR(255) NOT NULL,
    `purpose` ENUM('REGISTER', 'PASSWORD_RESET') NOT NULL,
    `attempts` INTEGER NOT NULL DEFAULT 0,
    `expiresAt` DATETIME(3) NOT NULL,
    `usedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `EmailOtp_email_purpose_idx`(`email`, `purpose`),
    INDEX `EmailOtp_expiresAt_idx`(`expiresAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `Category_businessId_nama_key` ON `Category`(`businessId`, `nama`);

-- CreateIndex
CREATE INDEX `Product_businessId_idx` ON `Product`(`businessId`);

-- CreateIndex
CREATE UNIQUE INDEX `Product_businessId_kode_key` ON `Product`(`businessId`, `kode`);

-- AddForeignKey
ALTER TABLE `Business` ADD CONSTRAINT `Business_ownerId_fkey` FOREIGN KEY (`ownerId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Category` ADD CONSTRAINT `Category_businessId_fkey` FOREIGN KEY (`businessId`) REFERENCES `Business`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Product` ADD CONSTRAINT `Product_businessId_fkey` FOREIGN KEY (`businessId`) REFERENCES `Business`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- =========================================
-- BACKFILL DATA USAHA WR. TATI
-- =========================================

-- Buat Business WR. Tati.
INSERT INTO `Business` (
    `nama`,
    `deskripsi`,
    `ownerId`,
    `createdAt`,
    `updatedAt`
)
VALUES (
    'WR. Tati',
    'Usaha toko kelontong WR. Tati',
    NULL,
    CURRENT_TIMESTAMP(3),
    CURRENT_TIMESTAMP(3)
);

-- Hubungkan seluruh kategori lama ke Business WR. Tati.
UPDATE `Category`
SET `businessId` = (
    SELECT `id`
    FROM `Business`
    WHERE `nama` = 'WR. Tati'
      AND `ownerId` IS NULL
    ORDER BY `id` DESC
    LIMIT 1
)
WHERE `businessId` IS NULL;

-- Hubungkan seluruh produk lama ke Business WR. Tati.
UPDATE `Product`
SET `businessId` = (
    SELECT `id`
    FROM `Business`
    WHERE `nama` = 'WR. Tati'
      AND `ownerId` IS NULL
    ORDER BY `id` DESC
    LIMIT 1
)
WHERE `businessId` IS NULL;
