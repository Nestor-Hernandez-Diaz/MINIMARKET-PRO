-- =============================================================================
-- SISTEMA DE VENTAS MINIMARKET PRO - ESQUEMA SAAS MULTITENANT
-- Motor: MySQL / MariaDB
-- Versión: 1.0.0
-- Autor: Arquitecto de Sistemas (Gemini AI)
-- =============================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "-05:00"; -- Hora Perú

-- =============================================================================
-- 1. MÓDULO SAAS & CONFIGURACIÓN GLOBAL (Superadmin)
-- =============================================================================

-- Tabla de Planes de Suscripción
CREATE TABLE `saas_plans` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(50) NOT NULL COMMENT 'Ej: Emprendedor, Pyme, Full',
  `price` DECIMAL(10,2) NOT NULL,
  `limit_users` INT DEFAULT 1,
  `limit_invoices_month` INT DEFAULT 100,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de Empresas (Tenants / Clientes del Software)
CREATE TABLE `companies` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `plan_id` INT NOT NULL,
  `ruc` VARCHAR(11) NOT NULL UNIQUE,
  `razon_social` VARCHAR(255) NOT NULL,
  `nombre_comercial` VARCHAR(255),
  `direccion_fiscal` TEXT,
  `logo_path` VARCHAR(255) DEFAULT NULL,
  `sol_user` VARCHAR(50) COMMENT 'Usuario secundario SUNAT',
  `sol_pass` VARCHAR(255) COMMENT 'Clave SOL encriptada',
  `certificate_path` VARCHAR(255) COMMENT 'Ruta al archivo .pfx',
  `certificate_pass` VARCHAR(255),
  `production_ready` BOOLEAN DEFAULT FALSE COMMENT '0=Demo/Beta, 1=Producción SUNAT',
  `status` ENUM('ACTIVE', 'SUSPENDED', 'CANCELLED') DEFAULT 'ACTIVE',
  `subscription_end` DATE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`plan_id`) REFERENCES `saas_plans`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sucursales por Empresa (Soporte Multi-sucursal)
CREATE TABLE `branches` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `company_id` BIGINT NOT NULL,
  `name` VARCHAR(100) NOT NULL COMMENT 'Ej: Tienda Principal, Almacén Norte',
  `address` TEXT NOT NULL,
  `phone` VARCHAR(20),
  `cod_domicilio_fiscal` VARCHAR(4) DEFAULT '0000' COMMENT 'Código de establecimiento SUNAT',
  `is_active` BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 2. SEGURIDAD Y USUARIOS
-- =============================================================================

-- Roles del Sistema
CREATE TABLE `roles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `company_id` BIGINT DEFAULT NULL COMMENT 'NULL = Rol Global Superadmin',
  `name` VARCHAR(50) NOT NULL COMMENT 'Admin, Cajero, Almacenero',
  `permissions` JSON COMMENT 'Array de permisos: ["pos.access", "inventory.edit"]'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Usuarios (Acceso al Sistema)
CREATE TABLE `users` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `company_id` BIGINT DEFAULT NULL COMMENT 'NULL = Superadmin del Software',
  `branch_id` BIGINT DEFAULT NULL COMMENT 'Sucursal asignada',
  `role_id` INT NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `avatar_url` VARCHAR(255),
  `is_active` BOOLEAN DEFAULT TRUE,
  `last_login` TIMESTAMP NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`branch_id`) REFERENCES `branches`(`id`),
  FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 3. CATÁLOGOS SUNAT (Tablas Maestras Estáticas)
-- =============================================================================

-- Tipos de Documento Identidad (DNI, RUC, Pasaporte)
CREATE TABLE `sunat_identity_document_types` (
  `id` VARCHAR(1) PRIMARY KEY, -- '1', '6', etc.
  `description` VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

-- Tipos de Afectación IGV (Gravado, Exonerado, Inafecto)
CREATE TABLE `sunat_igv_types` (
  `id` VARCHAR(2) PRIMARY KEY, -- '10', '20', etc.
  `description` VARCHAR(100) NOT NULL,
  `tax_code` VARCHAR(4) DEFAULT '1000' -- Código tributo (1000=IGV, 9997=EXO)
) ENGINE=InnoDB;

-- Unidades de Medida (ISO)
CREATE TABLE `sunat_unit_types` (
  `code` VARCHAR(3) PRIMARY KEY, -- NIU, KGM, LTR
  `description` VARCHAR(50) NOT NULL
) ENGINE=InnoDB;

-- =============================================================================
-- 4. INVENTARIO Y LOGÍSTICA
-- =============================================================================

-- Categorías de Productos
CREATE TABLE `categories` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `company_id` BIGINT NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT,
  `is_active` BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Productos
CREATE TABLE `products` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `company_id` BIGINT NOT NULL,
  `category_id` BIGINT,
  `sunat_unit_code` VARCHAR(3) DEFAULT 'NIU',
  `sunat_igv_type_id` VARCHAR(2) DEFAULT '10',
  `barcode` VARCHAR(50) UNIQUE,
  `internal_code` VARCHAR(50),
  `name` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `image_path` VARCHAR(255),
  
  -- Precios
  `purchase_price` DECIMAL(10,4) DEFAULT 0.0000 COMMENT 'Costo Unitario Promedio',
  `sale_price` DECIMAL(10,2) NOT NULL COMMENT 'Precio venta público',
  `sale_price_min` DECIMAL(10,2) DEFAULT NULL COMMENT 'Precio mínimo permitido',
  
  -- Lógica Stock
  `stock_control` BOOLEAN DEFAULT TRUE,
  `stock_min` INT DEFAULT 5,
  `has_batches` BOOLEAN DEFAULT FALSE COMMENT 'Si usa Lotes/Vencimientos',
  
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`sunat_unit_code`) REFERENCES `sunat_unit_types`(`code`),
  FOREIGN KEY (`sunat_igv_type_id`) REFERENCES `sunat_igv_types`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Stock por Sucursal (Separado para Multi-sucursal)
CREATE TABLE `product_warehouse` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `branch_id` BIGINT NOT NULL,
  `product_id` BIGINT NOT NULL,
  `current_stock` DECIMAL(12,4) DEFAULT 0,
  UNIQUE KEY `unique_stock` (`branch_id`, `product_id`),
  FOREIGN KEY (`branch_id`) REFERENCES `branches`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Lotes y Vencimientos
CREATE TABLE `batches` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `product_id` BIGINT NOT NULL,
  `branch_id` BIGINT NOT NULL,
  `batch_code` VARCHAR(50) NOT NULL,
  `expiration_date` DATE,
  `quantity` DECIMAL(12,4) NOT NULL,
  `cost` DECIMAL(10,4),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- KARDEX (Historial de Movimientos Físico/Valorado)
CREATE TABLE `kardex` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `company_id` BIGINT NOT NULL,
  `branch_id` BIGINT NOT NULL,
  `product_id` BIGINT NOT NULL,
  `type` ENUM('IN', 'OUT') NOT NULL,
  `concept` VARCHAR(50) NOT NULL COMMENT 'VENTA, COMPRA, AJUSTE, TRASLADO',
  `reference_doc` VARCHAR(50) COMMENT 'Nro Boleta, Factura, Guía',
  
  -- Movimiento
  `quantity` DECIMAL(12,4) NOT NULL,
  `cost_unit` DECIMAL(12,4) NOT NULL,
  `total_cost` DECIMAL(12,4) GENERATED ALWAYS AS (quantity * cost_unit) STORED,
  
  -- Saldo después del movimiento (Snapshot)
  `balance_stock` DECIMAL(12,4) NOT NULL,
  `balance_cost_unit` DECIMAL(12,4) NOT NULL, -- Costo Promedio Ponderado en ese instante
  
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `user_id` BIGINT NOT NULL, -- Quién hizo el movimiento
  
  INDEX `idx_kardex_product` (`product_id`),
  INDEX `idx_kardex_date` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================================================
-- 5. VENTAS Y FACTURACIÓN (POS & SUNAT)
-- =============================================================================

-- Series de Comprobantes (F001, B001)
CREATE TABLE `document_series` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `branch_id` BIGINT NOT NULL,
  `document_type_id` VARCHAR(2) NOT NULL COMMENT '01=Factura, 03=Boleta, 07=NotaCredito',
  `serie` VARCHAR(4) NOT NULL COMMENT 'Ej: F001',
  `current_number` INT DEFAULT 0,
  `is_active` BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (`branch_id`) REFERENCES `branches`(`id`)
) ENGINE=InnoDB;

-- Clientes (CRM)
CREATE TABLE `customers` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `company_id` BIGINT NOT NULL,
  `identity_document_type_id` VARCHAR(1) NOT NULL,
  `identity_number` VARCHAR(15) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `address` TEXT,
  `email` VARCHAR(100),
  `phone` VARCHAR(20),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_customer` (`company_id`, `identity_number`)
) ENGINE=InnoDB;

-- Sesiones de Caja (Apertura y Cierre)
CREATE TABLE `pos_sessions` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `branch_id` BIGINT NOT NULL,
  `user_id` BIGINT NOT NULL,
  `opened_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `closed_at` TIMESTAMP NULL,
  `initial_cash` DECIMAL(10,2) DEFAULT 0.00,
  `final_cash` DECIMAL(10,2) DEFAULT 0.00, -- Lo que contó el cajero
  `system_cash` DECIMAL(10,2) DEFAULT 0.00, -- Lo que dice el sistema
  `status` ENUM('OPEN', 'CLOSED') DEFAULT 'OPEN',
  FOREIGN KEY (`branch_id`) REFERENCES `branches`(`id`)
) ENGINE=InnoDB;

-- Ventas (Cabecera)
CREATE TABLE `sales` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `company_id` BIGINT NOT NULL,
  `branch_id` BIGINT NOT NULL,
  `pos_session_id` BIGINT, -- Puede ser nulo si es venta web
  `customer_id` BIGINT NOT NULL,
  `user_id` BIGINT NOT NULL,
  
  -- Documento
  `document_type_id` VARCHAR(2) NOT NULL,
  `serie` VARCHAR(4) NOT NULL,
  `number` INT NOT NULL,
  `issue_date` DATE NOT NULL,
  `issue_time` TIME NOT NULL,
  
  -- Totales
  `total_gravado` DECIMAL(10,2) DEFAULT 0.00,
  `total_exonerado` DECIMAL(10,2) DEFAULT 0.00,
  `total_inafecto` DECIMAL(10,2) DEFAULT 0.00,
  `total_igv` DECIMAL(10,2) DEFAULT 0.00,
  `total_icbper` DECIMAL(10,2) DEFAULT 0.00, -- Bolsas
  `total_discount` DECIMAL(10,2) DEFAULT 0.00,
  `total_sale` DECIMAL(10,2) NOT NULL,
  
  -- Estado
  `payment_status` ENUM('PENDING', 'PAID', 'CANCELLED') DEFAULT 'PAID',
  `sunat_status` ENUM('PENDING', 'SENT', 'ACCEPTED', 'OBSERVED', 'REJECTED', 'ANNULLED') DEFAULT 'PENDING',
  
  -- SUNAT Response Fields
  `sunat_xml_path` VARCHAR(255),
  `sunat_cdr_path` VARCHAR(255),
  `sunat_pdf_path` VARCHAR(255),
  `sunat_error` TEXT,
  `hash_cpe` VARCHAR(255),
  
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`),
  FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Detalle de Venta
CREATE TABLE `sale_details` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `sale_id` BIGINT NOT NULL,
  `product_id` BIGINT NOT NULL,
  `description` VARCHAR(255) NOT NULL, -- Guardar nombre al momento de venta (snapshot)
  `quantity` DECIMAL(12,4) NOT NULL,
  `unit_price` DECIMAL(10,4) NOT NULL, -- Precio unitario (inc IGV)
  `subtotal` DECIMAL(10,2) NOT NULL,
  `igv_type_id` VARCHAR(2) NOT NULL,
  FOREIGN KEY (`sale_id`) REFERENCES `sales`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`)
) ENGINE=InnoDB;

-- Pagos de la Venta
CREATE TABLE `sale_payments` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `sale_id` BIGINT NOT NULL,
  `payment_method` ENUM('CASH', 'VISA', 'MASTERCARD', 'YAPE', 'PLIN', 'TRANSFER') NOT NULL,
  `amount` DECIMAL(10,2) NOT NULL,
  `reference` VARCHAR(50) COMMENT 'Nro operación Yape/Tarjeta',
  FOREIGN KEY (`sale_id`) REFERENCES `sales`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =============================================================================
-- 6. WEB CLIENTE & PEDIDOS
-- =============================================================================

CREATE TABLE `web_customers` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `company_id` BIGINT NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `name` VARCHAR(100),
  `phone` VARCHAR(20),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE `web_orders` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `company_id` BIGINT NOT NULL,
  `web_customer_id` BIGINT NOT NULL,
  `branch_id` BIGINT NOT NULL COMMENT 'Sucursal que despacha',
  `total` DECIMAL(10,2) NOT NULL,
  `status` ENUM('PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED') DEFAULT 'PENDING',
  `delivery_type` ENUM('PICKUP', 'DELIVERY') NOT NULL,
  `address_delivery` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`)
) ENGINE=InnoDB;

-- =============================================================================
-- 7. SEEDERS (Datos Iniciales Obligatorios)
-- =============================================================================

-- Datos Maestros SUNAT
INSERT INTO `sunat_identity_document_types` VALUES 
('1', 'DNI'), ('6', 'RUC'), ('4', 'Carnet Extranjería'), ('0', 'Sin Documento');

INSERT INTO `sunat_igv_types` VALUES 
('10', 'Gravado - Operación Onerosa', '1000'),
('20', 'Exonerado - Operación Onerosa', '9997'),
('30', 'Inafecto - Operación Onerosa', '9998');

INSERT INTO `sunat_unit_types` VALUES 
('NIU', 'Unidad (Bienes)'), ('KGM', 'Kilogramos'), ('LTR', 'Litros'), ('ZZ', 'Servicio');

-- Plan por Defecto
INSERT INTO `saas_plans` (`name`, `price`, `limit_users`) VALUES ('Plan Demo', 0.00, 1);

-- Usuario Superadmin (Password: 'admin123' - DEBES encriptarlo en prod)
-- Nota: En producción, usar Hash bcrypt. Aquí texto plano solo como placeholder.
-- INSERT INTO `users` ...

COMMIT;