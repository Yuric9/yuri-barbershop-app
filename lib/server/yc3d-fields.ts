import { z } from "zod";
import { toCents } from "../domain/money";
import { moneyCents, text } from "./validation";

/** Preço antigo opcional: vazio ou 0 = sem promoção. */
const optionalMoneyCents = z
  .union([z.number(), z.string(), z.null()])
  .transform((value, context) => {
    if (value === null || value === "" || value === 0) return 0;
    const cents = toCents(value);
    if (cents === null || cents < 0) {
      context.addIssue({ code: "custom", message: "Informe um preço antigo válido ou deixe em branco." });
      return z.NEVER;
    }
    return cents;
  });

/** Campos de uma peça da vitrine (sem valor padrão, para servir ao PATCH). */
export const yc3dFields = z.object({
  name: text("o nome da peça"),
  description: z.string().trim().max(600),
  category: text("a categoria", 40),
  price: moneyCents,
  oldPrice: optionalMoneyCents,
  imageKey: z.string().max(500),
  active: z.boolean(),
  availability: z.enum(["pronta", "encomenda"], { error: "Escolha pronta entrega ou sob encomenda." }),
  leadTime: z.string().trim().max(40, "Prazo muito longo."),
  sort: z.coerce.number().int().min(0).max(9999),
});
