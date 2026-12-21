/*
  Warnings:

  - You are about to drop the column `payment_status` on the `order` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[product_name,product_size_id]` on the table `Product` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `order` DROP COLUMN `payment_status`,
    ADD COLUMN `order_status` ENUM('Pending', 'Paid', 'Cancelled') NOT NULL DEFAULT 'Pending',
    ALTER COLUMN `updated_at` DROP DEFAULT;

-- CreateIndex
CREATE UNIQUE INDEX `Product_product_name_product_size_id_key` ON `Product`(`product_name`, `product_size_id`);
