-- database dump

CREATE DATABASE IF NOT EXISTS `invoice_management`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `invoice_management`;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `invoice_items`;
DROP TABLE IF EXISTS `invoices`;
DROP TABLE IF EXISTS `catalog_items`;
DROP TABLE IF EXISTS `company_settings`;
DROP TABLE IF EXISTS `customers`;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE `customers` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(190) NOT NULL,
  `phone` VARCHAR(40) NULL,
  `address` VARCHAR(500) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `customers_email_key` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `company_settings` (
  `id` INT NOT NULL DEFAULT 1,
  `company_name` VARCHAR(160) NOT NULL,
  `email` VARCHAR(190) NULL,
  `phone` VARCHAR(40) NULL,
  `address` VARCHAR(500) NULL,
  `tax_number` VARCHAR(80) NULL,
  `currency` VARCHAR(3) NOT NULL DEFAULT 'EUR',
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `company_settings_singleton` CHECK (`id` = 1),
  CONSTRAINT `company_settings_currency` CHECK (`currency` IN ('EUR', 'USD', 'GBP', 'RSD', 'CHF'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `catalog_items` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `description` VARCHAR(500) NULL,
  `type` ENUM('PRODUCT', 'SERVICE') NOT NULL,
  `unit_price` DECIMAL(12,2) NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `catalog_items_name_key` (`name`),
  CONSTRAINT `catalog_items_positive_price` CHECK (`unit_price` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `invoices` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `invoice_number` VARCHAR(50) NOT NULL,
  `issue_date` DATE NOT NULL,
  `due_date` DATE NOT NULL,
  `total_amount` DECIMAL(12,2) NOT NULL,
  `status` ENUM('PAID', 'UNPAID', 'CANCELLED') NOT NULL DEFAULT 'UNPAID',
  `customer_id` INT NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `invoices_invoice_number_key` (`invoice_number`),
  KEY `invoices_customer_id_idx` (`customer_id`),
  CONSTRAINT `invoices_customer_id_fkey`
    FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `invoices_positive_total` CHECK (`total_amount` > 0),
  CONSTRAINT `invoices_valid_date_range` CHECK (`due_date` >= `issue_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `invoice_items` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `item_name` VARCHAR(120) NOT NULL,
  `item_type` ENUM('PRODUCT', 'SERVICE') NOT NULL,
  `quantity` DECIMAL(10,2) NOT NULL,
  `unit_price` DECIMAL(12,2) NOT NULL,
  `line_total` DECIMAL(12,2) NOT NULL,
  `invoice_id` INT NOT NULL,
  `catalog_item_id` INT NULL,
  PRIMARY KEY (`id`),
  KEY `invoice_items_invoice_id_idx` (`invoice_id`),
  KEY `invoice_items_catalog_item_id_idx` (`catalog_item_id`),
  CONSTRAINT `invoice_items_invoice_id_fkey`
    FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `invoice_items_catalog_item_id_fkey`
    FOREIGN KEY (`catalog_item_id`) REFERENCES `catalog_items` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `invoice_items_positive_quantity` CHECK (`quantity` > 0),
  CONSTRAINT `invoice_items_positive_unit_price` CHECK (`unit_price` > 0),
  CONSTRAINT `invoice_items_positive_line_total` CHECK (`line_total` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `company_settings` (`id`, `company_name`, `email`, `phone`, `address`, `tax_number`, `currency`) VALUES
  (1, 'Singinvoice Studio', 'office@singinvoice.rs', '+381 11 123 4567', 'Bulevar kralja Aleksandra 73, Belgrade, Serbia', 'PIB 100200300', 'EUR');

INSERT INTO `customers` (`id`, `name`, `email`, `phone`, `address`) VALUES
  (1, 'Northstar Design', 'hello@northstar.example', '+381 60 123 4001', 'Knez Mihailova 12, Belgrade'),
  (2, 'Bright Labs', 'finance@brightlabs.example', '+381 60 123 4002', 'Bulevar Oslobodjenja 45, Novi Sad'),
  (3, 'Mira Consulting', 'office@mira.example', '+381 60 123 4003', 'Cara Dusana 18, Nis'),
  (4, 'Oak & Co.', 'accounts@oakco.example', NULL, 'Zmaj Jovina 8, Subotica');

INSERT INTO `catalog_items` (`id`, `name`, `description`, `type`, `unit_price`) VALUES
  (1, 'Discovery workshop', 'Requirements and project discovery session', 'SERVICE', 480.00),
  (2, 'Interface design', 'UI/UX design billed per screen', 'SERVICE', 125.00),
  (3, 'Development sprint', 'One development sprint', 'SERVICE', 780.00),
  (4, 'Hosting setup', 'Production hosting configuration', 'SERVICE', 210.00),
  (5, 'Design system package', 'Reusable design system files', 'PRODUCT', 420.00),
  (6, 'Brand asset package', 'Complete export of brand assets', 'PRODUCT', 390.00),
  (7, 'Analytics dashboard', 'Ready-to-use analytics dashboard', 'PRODUCT', 725.50);

INSERT INTO `invoices` (`id`, `invoice_number`, `issue_date`, `due_date`, `total_amount`, `status`, `customer_id`) VALUES
  (1, 'INV-2026-1001', '2026-07-02', '2026-08-01', 1480.00, 'PAID', 1),
  (2, 'INV-2026-1002', '2026-07-18', '2026-08-17', 725.50, 'PAID', 2),
  (3, 'INV-2026-1003', '2026-08-01', '2026-08-31', 2340.00, 'UNPAID', 3),
  (4, 'INV-2026-1004', '2026-08-10', '2026-09-09', 890.00, 'UNPAID', 1),
  (5, 'INV-2026-1005', '2026-08-12', '2026-09-11', 420.00, 'CANCELLED', 4);

INSERT INTO `invoice_items` (`id`, `item_name`, `item_type`, `quantity`, `unit_price`, `line_total`, `invoice_id`, `catalog_item_id`) VALUES
  (1, 'Discovery workshop', 'SERVICE', 1.00, 480.00, 480.00, 1, 1),
  (2, 'Interface design', 'SERVICE', 8.00, 125.00, 1000.00, 1, 2),
  (3, 'Analytics dashboard', 'PRODUCT', 1.00, 725.50, 725.50, 2, 7),
  (4, 'Development sprint', 'SERVICE', 3.00, 780.00, 2340.00, 3, 3),
  (5, 'Interface design', 'SERVICE', 4.00, 125.00, 500.00, 4, 2),
  (6, 'Brand asset package', 'PRODUCT', 1.00, 390.00, 390.00, 4, 6),
  (7, 'Design system package', 'PRODUCT', 1.00, 420.00, 420.00, 5, 5);
