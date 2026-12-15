-- 1. Drop BOTH foreign keys on Product_Quantity first so MySQL unlocks the composite index
ALTER TABLE `Product_Quantity` DROP FOREIGN KEY `Product_Quantity_product_size_id_fkey`;
ALTER TABLE `Product_Quantity` DROP FOREIGN KEY `Product_Quantity_product_id_fkey`;

-- 2. Now MySQL allows dropping the composite unique index
DROP INDEX `Product_Quantity_product_id_product_size_id_key` ON `Product_Quantity`;

-- 3. Update Order table
ALTER TABLE `Order` ALTER COLUMN `updated_at` DROP DEFAULT;

-- 4. Add product_size_id as NULLABLE first on Product
ALTER TABLE `Product` ADD COLUMN `product_size_id` INTEGER NULL;

-- 5. Copy existing product_size_id values back from Product_Quantity to Product
UPDATE `Product` p
JOIN `Product_Quantity` pq ON pq.`product_id` = p.`product_id`
SET p.`product_size_id` = pq.`product_size_id`;

-- 6. Fallback check in case any Product didn't have a Product_Quantity row
UPDATE `Product`
SET `product_size_id` = (SELECT `product_size_id` FROM `Product_Size` LIMIT 1)
WHERE `product_size_id` IS NULL;

-- 7. Safely make product_size_id required on Product
ALTER TABLE `Product` MODIFY COLUMN `product_size_id` INTEGER NOT NULL;

-- 8. Safely drop product_size_id from Product_Quantity
ALTER TABLE `Product_Quantity` DROP COLUMN `product_size_id`;

-- 9. Create the new 1-to-1 unique index on product_id
CREATE UNIQUE INDEX `Product_Quantity_product_id_key` ON `Product_Quantity`(`product_id`);

-- 10. Re-add the product_id foreign key on Product_Quantity, and add the new foreign key on Product
ALTER TABLE `Product_Quantity` ADD CONSTRAINT `Product_Quantity_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `Product`(`product_id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `Product` ADD CONSTRAINT `Product_product_size_id_fkey` FOREIGN KEY (`product_size_id`) REFERENCES `Product_Size`(`product_size_id`) ON DELETE RESTRICT ON UPDATE CASCADE;
