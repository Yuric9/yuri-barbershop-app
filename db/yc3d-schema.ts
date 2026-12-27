import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** Peças da vitrine da YC Soluções 3D (página pública /yc3d). */
export const yc3dProducts = sqliteTable("yc3d_products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  category: text("category").notNull().default("Loja"),
  priceCents: integer("price_cents").notNull(),
  /** Preço antigo ("de"), em centavos. 0 = sem promoção. */
  oldPriceCents: integer("old_price_cents").notNull().default(0),
  imageKey: text("image_key").notNull().default(""),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  sort: integer("sort").notNull().default(0),
  createdAt: text("created_at").notNull(),
});

/** Configurações da vitrine (por enquanto, só o número do WhatsApp). */
export const yc3dSettings = sqliteTable("yc3d_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
});
