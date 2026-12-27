/** Acesso ao banco da vitrine da YC Soluções 3D. */
import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "../../db";
import { yc3dCategories, yc3dProducts, yc3dSettings } from "../../db/yc3d-schema";
import { YC3D_CATEGORIES } from "../domain/yc3d";

export type Yc3dProduct = typeof yc3dProducts.$inferSelect;
export type Yc3dCategory = typeof yc3dCategories.$inferSelect;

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

/**
 * Categorias na ordem do painel. Se a tabela ainda não existir no banco
 * (migração 0024 não aplicada), usa as categorias padrão para a vitrine
 * continuar funcionando.
 */
export async function listYc3dCategories(): Promise<Yc3dCategory[]> {
  try {
    return await getDb().select().from(yc3dCategories).orderBy(asc(yc3dCategories.sort), asc(yc3dCategories.id));
  } catch (error) {
    console.error("yc3d-categories", error);
    return YC3D_CATEGORIES.map((name, index) => ({ id: -(index + 1), name, sort: index + 1 }));
  }
}
