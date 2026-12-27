import { z } from "zod";
import { normalizeWhatsapp } from "../../../../../lib/domain/yc3d";
import { ApiError, adminRoute, ok, readBody } from "../../../../../lib/server/http";
import { setYc3dWhatsapp } from "../../../../../lib/server/yc3d";

export const dynamic = "force-dynamic";

export const PUT = adminRoute(async ({ request }) => {
  const { whatsapp } = await readBody(request, z.object({ whatsapp: z.string().trim().max(30) }));
  const normalized = whatsapp ? normalizeWhatsapp(whatsapp) : "";
  if (whatsapp && !normalized) throw new ApiError(400, "Informe o WhatsApp com DDD, só números. Ex.: 62999998888");
  await setYc3dWhatsapp(normalized);
  return ok({ whatsapp: normalized });
});
