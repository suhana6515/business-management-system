/*
  Warnings:

  - You are about to drop the column `created_At` on the `order` table. All the data in the column will be lost.
  - You are about to drop the column `order_status` on the `order` table. All the data in the column will be lost.
  - You are about to alter the column `total_amount` on the `order` table. The data in that column could be lost. The data in that column will be cast from `Int` to `Decimal(10,2)`.
  - A unique constraint covering the columns `[order_code]` on the table `Order` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `customer_name` to the `Order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `customer_number` to the `Order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `order_code` to the `Order` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `order` DROP COLUMN `created_At`,
    DROP COLUMN `order_status`,
    ADD COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `customer_name` VARCHAR(50) NOT NULL,
    ADD COLUMN `customer_number` VARCHAR(20) NOT NULL,
    ADD COLUMN `order_code` VARCHAR(20) NOT NULL,
    ADD COLUMN `payment_status` ENUM('Pending', 'Completed') NOT NULL DEFAULT 'Pending',
    MODIFY `total_amount` DECIMAL(10, 2) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Order_order_code_key` ON `Order`(`order_code`);
