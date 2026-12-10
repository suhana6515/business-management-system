/*
  Warnings:

  - Added the required column `product_size_id` to the `Order` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `order` ADD COLUMN `product_size_id` INTEGER NOT NULL,
    ALTER COLUMN `updated_at` DROP DEFAULT;

-- AddForeignKey
ALTER TABLE `Order` ADD CONSTRAINT `Order_product_size_id_fkey` FOREIGN KEY (`product_size_id`) REFERENCES `Product_Size`(`product_size_id`) ON DELETE RESTRICT ON UPDATE CASCADE;
