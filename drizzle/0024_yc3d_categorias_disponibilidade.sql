-- Categorias da vitrine da YC Soluções 3D, editáveis no painel /yc3d/painel.
-- As peças guardam o nome da categoria (yc3d_products.category).
CREATE TABLE IF NOT EXISTS `yc3d_categories` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL,
  `sort` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `yc3d_categories_name_unique` ON `yc3d_categories` (`name`);
--> statement-breakpoint
INSERT OR IGNORE INTO `yc3d_categories` (`name`, `sort`) VALUES ('Loja', 1), ('Expositores', 2), ('Decoração e bandejas', 3);
--> statement-breakpoint
-- Disponibilidade de cada peça: "pronta" (pronta entrega) ou "encomenda" (sob encomenda), e o prazo em texto livre.
ALTER TABLE `yc3d_products` ADD COLUMN `availability` text DEFAULT 'encomenda' NOT NULL;
--> statement-breakpoint
ALTER TABLE `yc3d_products` ADD COLUMN `lead_time` text DEFAULT '' NOT NULL;
