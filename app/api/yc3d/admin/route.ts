import { getDb } from "../../../../db";
import { yc3dProducts } from "../../../../db/yc3d-schema";
import { adminRoute, ok, readBody } from "../../../../lib/server/http";
import { yc3dFields } from "../../../../lib/server/yc3d-fields";
import { getYc3dWhatsapp, listYc3dProducts } from "../../../../lib/server/yc3d";

export const dynamic = "force-dynamic";


export const GET = adminRoute(async () => {
  const [products, whatsapp] = await Promise.all([listYc3dProducts(false), getYc3dWhatsapp()]);
  return ok({ products, whatsapp });
});

export const POST = adminRoute(async ({ request }) => {
  const { price, ...input } = await readBody(
    request,
    yc3dFields.partial({ description: true, imageKey: true, active: true, sort: true }),
  );
  const [created] = await getDb()
    .insert(yc3dProducts)
    .values({ ...input, priceCents: price, active: input.active ?? true, createdAt: new Date().toISOString() })
    .returning();
  return ok({ product: created }, 201);
});
