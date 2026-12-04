-- AlterTable
ALTER TABLE `user`
    ADD COLUMN `twoFactorEnabled` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `twoFactorVerifiedAt` DATETIME(3),
    ADD COLUMN `twoFactorSetupRequired` BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE `TwoFactorSession` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `codeHash` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `used` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `TwoFactorSession_userId_idx`(`userId`),
    INDEX `TwoFactorSession_expiresAt_idx`(`expiresAt`),
    INDEX `TwoFactorSession_used_idx`(`used`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `TwoFactorSession` ADD CONSTRAINT `TwoFactorSession_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON DELETE CASCADE;

-- Definir 2FA obrigatório para todos os moderadores existentes
UPDATE `user`
SET `twoFactorSetupRequired` = true
WHERE `tipo` = 'MODERATOR';
