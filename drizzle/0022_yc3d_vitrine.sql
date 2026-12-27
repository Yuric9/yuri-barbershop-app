-- Vitrine da YC Soluções 3D (página pública /yc3d).
-- Peças cadastradas pelo painel /yc3d/painel e configurações simples (WhatsApp).
CREATE TABLE IF NOT EXISTS `yc3d_products` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL,
  `description` text DEFAULT '' NOT NULL,
  `category` text DEFAULT 'Loja' NOT NULL,
  `price_cents` integer NOT NULL,
  `image_key` text DEFAULT '' NOT NULL,
  `active` integer DEFAULT 1 NOT NULL,
  `sort` integer DEFAULT 0 NOT NULL,
  `created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `yc3d_settings` (
  `key` text PRIMARY KEY NOT NULL,
  `value` text DEFAULT '' NOT NULL
);
