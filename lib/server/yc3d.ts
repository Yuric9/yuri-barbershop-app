/** Acesso ao banco da vitrine da YC Soluções 3D. */
import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "../../db";
import { yc3dProducts, yc3dSettings } from "../../db/yc3d-schema";

export type Yc3dProduct = typeof yc3dProducts.$inferSelect;

/** Peças da vitrine, na ordem escolhida no painel (as mais novas primeiro no empate). */
export async function listYc3dProducts(onlyActive: boolean) {
  const query = getDb().select().from(yc3dProducts);
  const filtered = onlyActive ? query.where(eq(yc3dProducts.active, true)) : query;
  return filtered.orderBy(asc(yc3dProducts.sort), desc(yc3dProducts.id));
}

export async function getYc3dWhatsapp() {
  const [row] = await getDb().select().from(yc3dSettings).where(eq(yc3dSettings.key, "whatsapp")).limit(1);
  return row?.value ?? "";
}

export async function setYc3dWhatsapp(value: string) {
  await getDb()
    .insert(yc3dSettings)
    .values({ key: "whatsapp", value })
    .onConflictDoUpdate({ target: yc3dSettings.key, set: { value } });
}
