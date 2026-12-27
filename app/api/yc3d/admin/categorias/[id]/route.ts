import { z } from "zod";
import { count, eq } from "drizzle-orm";
import { getDb } from "../../../../../../db";
import { yc3dCategories, yc3dProducts } from "../../../../../../db/yc3d-schema";
import { ApiError, adminRoute, idParam, notFound, ok, readBody } from "../../../../../../lib/server/http";
import { text } from "../../../../../../lib/server/validation";

export const dynamic = "force-dynamic";

async function findCategory(id: number) {
  const [category] = await getDb().select().from(yc3dCategories).where(eq(yc3dCategories.id, id)).limit(1);
  if (!category) throw notFound("Categoria");
  return category;
}

/** Renomeia a categoria e leva junto as peças que estavam nela. */
export const PATCH = adminRoute<{ id: string }>(async ({ request, params }) => {
  const id = idParam(params.id);
  const { name } = await readBody(request, z.object({ name: text("o nome da categoria", 40) }));
  const db = getDb();
  const category = await findCategory(id);
  if (category.name === name) return ok({ category });
  const all = await db.select().from(yc3dCategories);
  if (all.some((other) => other.id !== id && other.name.toLowerCase() === name.toLowerCase())) {
    throw new ApiError(400, "Já existe uma categoria com esse nome.");
  }
  const [renamed] = await db.batch([
    db.update(yc3dCategories).set({ name }).where(eq(yc3dCategories.id, id)).returning(),
    db.update(yc3dProducts).set({ category: name }).where(eq(yc3dProducts.category, category.name)),
  ]);
  return ok({ category: renamed[0] });
});

/**
 * Apaga a categoria. Se houver peças nela, é preciso informar `moveTo`
 * (id de outra categoria) para onde as peças vão: nenhuma peça se perde.
 */
export const DELETE = adminRoute<{ id: string }>(async ({ request, params }) => {
  const id = idParam(params.id);
  const db = getDb();
  const category = await findCategory(id);
  const [{ total }] = await db.select({ total: count() }).from(yc3dProducts).where(eq(yc3dProducts.category, category.name));
  const moveParam = new URL(request.url).searchParams.get("moveTo");
  if (total > 0 && !moveParam) {
    throw new ApiError(400, `Essa categoria tem ${total} peça(s). Escolha para qual categoria elas vão antes de apagar.`);
  }
  if (total > 0) {
    const target = await findCategory(idParam(moveParam ?? ""));
    if (target.id === id) throw new ApiError(400, "Escolha uma categoria diferente para mover as peças.");
    await db.batch([
      db.update(yc3dProducts).set({ category: target.name }).where(eq(yc3dProducts.category, category.name)),
      db.delete(yc3dCategories).where(eq(yc3dCategories.id, id)),
    ]);
    return ok({ removed: true, moved: total, to: target.name });
  }
  await db.delete(yc3dCategories).where(eq(yc3dCategories.id, id));
  return ok({ removed: true, moved: 0 });
});
