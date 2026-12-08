/*
  Warnings:

  - You are about to alter the column `email` on the `admin` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `VarChar(50)`.
  - You are about to alter the column `category_name` on the `category` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `VarChar(50)`.
  - You are about to alter the column `product_name` on the `product` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `VarChar(50)`.
  - You are about to alter the column `size_name` on the `product_size` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `VarChar(20)`.
  - A unique constraint covering the columns `[category_name]` on the table `Category` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `admin` MODIFY `email` VARCHAR(50) NOT NULL;

-- AlterTable
ALTER TABLE `category` MODIFY `category_name` VARCHAR(50) NOT NULL;

-- AlterTable
ALTER TABLE `product` MODIFY `product_name` VARCHAR(50) NOT NULL;

-- AlterTable
ALTER TABLE `product_size` MODIFY `size_name` VARCHAR(20) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Category_category_name_key` ON `Category`(`category_name`);
