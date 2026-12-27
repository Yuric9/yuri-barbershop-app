import { eq } from "drizzle-orm";
import { getDb } from "../../../../../db";
import { yc3dProducts } from "../../../../../db/yc3d-schema";
import { ApiError, adminRoute, idParam, notFound, ok, readBody } from "../../../../../lib/server/http";
import { yc3dFields } from "../../../../../lib/server/yc3d-fields";

export const dynamic = "force-dynamic";

export const PATCH = adminRoute<{ id: string }>(async ({ request, params }) => {
  const id = idParam(params.id);
  const { price, oldPrice, ...input } = await readBody(request, yc3dFields.partial());
  if (oldPrice && price !== undefined && oldPrice <= price) {
    throw new ApiError(400, "O preço antigo precisa ser maior que o preço atual.");
  }
  const [updated] = await getDb()
    .update(yc3dProducts)
    .set({
      ...input,
      ...(price !== undefined ? { priceCents: price } : {}),
      ...(oldPrice !== undefined ? { oldPriceCents: oldPrice } : {}),
    })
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
