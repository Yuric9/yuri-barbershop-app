import { z } from "zod";
import { max } from "drizzle-orm";
import { getDb } from "../../../../../db";
import { yc3dCategories } from "../../../../../db/yc3d-schema";
import { ApiError, adminRoute, ok, readBody } from "../../../../../lib/server/http";
import { text } from "../../../../../lib/server/validation";
import { listYc3dCategories } from "../../../../../lib/server/yc3d";

export const dynamic = "force-dynamic";

export const GET = adminRoute(async () => ok({ categories: await listYc3dCategories() }));

export const POST = adminRoute(async ({ request }) => {
  const { name } = await readBody(request, z.object({ name: text("o nome da categoria", 40) }));
  const db = getDb();
  const existing = await listYc3dCategories();
  if (existing.some((category) => category.name.toLowerCase() === name.toLowerCase())) {
    throw new ApiError(400, "Já existe uma categoria com esse nome.");
  }
  const [{ last }] = await db.select({ last: max(yc3dCategories.sort) }).from(yc3dCategories);
  const [created] = await db.insert(yc3dCategories).values({ name, sort: (last ?? 0) + 1 }).returning();
  return ok({ category: created }, 201);
});
