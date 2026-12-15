/*
  Warnings:

  - You are about to drop the column `product_size_id` on the `product` table. All the data in the column will be lost.
  - You are about to drop the column `quantity` on the `product` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE `product` DROP FOREIGN KEY `Product_product_size_id_fkey`;

-- DropIndex
DROP INDEX `Product_product_size_id_fkey` ON `product`;

-- AlterTable
ALTER TABLE `order` ALTER COLUMN `updated_at` DROP DEFAULT;

-- CreateTable
CREATE TABLE `Product_Quantity` (
    `quantity_id` INTEGER NOT NULL AUTO_INCREMENT,
    `quantity` INTEGER NOT NULL DEFAULT 0,
    `product_size_id` INTEGER NOT NULL,
    `product_id` INTEGER NOT NULL,

    UNIQUE INDEX `Product_Quantity_product_id_product_size_id_key`(`product_id`, `product_size_id`),
    PRIMARY KEY (`quantity_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO `Product_Quantity` (`quantity`, `product_size_id`, `product_id`)
SELECT p.`quantity`, p.`product_size_id`, p.`product_id`
FROM `Product` p
WHERE p.`product_size_id` IS NOT NULL;

-- AlterTable
ALTER TABLE `product` DROP COLUMN `product_size_id`,
    DROP COLUMN `quantity`;

-- AddForeignKey
ALTER TABLE `Product_Quantity` ADD CONSTRAINT `Product_Quantity_product_size_id_fkey` FOREIGN KEY (`product_size_id`) REFERENCES `Product_Size`(`product_size_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Product_Quantity` ADD CONSTRAINT `Product_Quantity_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `Product`(`product_id`) ON DELETE RESTRICT ON UPDATE CASCADE;
