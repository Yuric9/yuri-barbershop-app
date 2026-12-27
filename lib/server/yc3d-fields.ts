import { z } from "zod";
import { moneyCents, text } from "./validation";

/** Campos de uma peça da vitrine (sem valor padrão, para servir ao PATCH). */
export const yc3dFields = z.object({
  name: text("o nome da peça"),
  description: z.string().trim().max(600),
  category: text("a categoria", 40),
  price: moneyCents,
  imageKey: z.string().max(500),
  active: z.boolean(),
  sort: z.coerce.number().int().min(0).max(9999),
});
