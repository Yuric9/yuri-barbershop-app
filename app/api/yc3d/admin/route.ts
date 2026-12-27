import { getDb } from "../../../../db";
import { yc3dProducts } from "../../../../db/yc3d-schema";
import { ApiError, adminRoute, ok, readBody } from "../../../../lib/server/http";
import { yc3dFields } from "../../../../lib/server/yc3d-fields";
import { getYc3dWhatsapp, listYc3dCategories, listYc3dProducts } from "../../../../lib/server/yc3d";

export const dynamic = "force-dynamic";


export const GET = adminRoute(async () => {
  const [products, whatsapp, categories] = await Promise.all([listYc3dProducts(false), getYc3dWhatsapp(), listYc3dCategories()]);
  return ok({ products, whatsapp, categories });
});

export const POST = adminRoute(async ({ request }) => {
  const { price, oldPrice, ...input } = await readBody(
    request,
    yc3dFields.partial({ description: true, imageKey: true, active: true, sort: true, oldPrice: true, availability: true, leadTime: true }),
  );
  if (oldPrice && oldPrice <= price) throw new ApiError(400, "O preço antigo precisa ser maior que o preço atual.");
  const [created] = await getDb()
    .insert(yc3dProducts)
    .values({ ...input, priceCents: price, oldPriceCents: oldPrice ?? 0, active: input.active ?? true, createdAt: new Date().toISOString() })
    .returning();
  return ok({ product: created }, 201);
});
