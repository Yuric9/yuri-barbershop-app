-- Promoção na vitrine da YC Soluções 3D: preço antigo ("de") de cada peça.
-- 0 = sem promoção. Quando for maior que o preço atual, a peça aparece em destaque.
ALTER TABLE `yc3d_products` ADD COLUMN `old_price_cents` integer DEFAULT 0 NOT NULL;
