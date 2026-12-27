import { eq } from "drizzle-orm";
import { getDb } from "../../../../../db";
import { yc3dProducts } from "../../../../../db/yc3d-schema";
import { adminRoute, idParam, notFound, ok, readBody } from "../../../../../lib/server/http";
import { yc3dFields } from "../../../../../lib/server/yc3d-fields";

export const dynamic = "force-dynamic";

export const PATCH = adminRoute<{ id: string }>(async ({ request, params }) => {
  const id = idParam(params.id);
  const { price, ...input } = await readBody(request, yc3dFields.partial());
  const [updated] = await getDb()
    .update(yc3dProducts)
    .set({ ...input, ...(price !== undefined ? { priceCents: price } : {}) })
    .where(eq(yc3dProducts.id, id))
    .returning();
  if (!updated) throw notFound("Peça");
  return ok({ product: updated });
});

export const DELETE = adminRoute<{ id: string }>(async ({ params }) => {
  const id = idParam(params.id);
  const [removed] = await getDb().delete(yc3dProducts).where(eq(yc3dProducts.id, id)).returning();
  if (!removed) throw notFound("Peça");
  return ok({ removed: true });
});
