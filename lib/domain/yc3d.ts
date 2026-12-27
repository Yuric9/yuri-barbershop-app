/** Regras puras da vitrine da YC Soluções 3D (carrinho e pedido pelo WhatsApp). */

// Sem importar money.ts: os testes rodam este arquivo direto no Node.
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const formatMoney = (cents: number) => currency.format(cents / 100);

export const YC3D_CATEGORIES = ["Loja", "Expositores", "Decoração e bandejas"] as const;

export type CartLine = { name: string; priceCents: number; quantity: number };

/** Só os dígitos do número; acrescenta o 55 do Brasil quando vier só com DDD. */
export function normalizeWhatsapp(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) return digits;
  return "";
}

export function cartTotal(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + line.priceCents * line.quantity, 0);
}

/** Texto do pedido que a pessoa envia pelo WhatsApp. */
export function orderMessage(lines: CartLine[], details = "", name = "") {
  const items = lines
    .filter((line) => line.quantity > 0)
    .map((line) => `• ${line.quantity}x ${line.name} (${formatMoney(line.priceCents * line.quantity)})`);
  let message = `Olá! Quero fazer este pedido na YC Soluções 3D:\n\n${items.join("\n")}\n\nTotal: ${formatMoney(cartTotal(lines))}`;
  if (details.trim()) message += `\nDetalhes: ${details.trim()}`;
  if (name.trim()) message += `\nNome: ${name.trim()}`;
  return message;
}

export function whatsappLink(number: string, message: string) {
  const phone = normalizeWhatsapp(number);
  return phone ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}` : "";
}

/** A peça está em promoção quando o preço antigo é maior que o atual. */
export function isPromo(product: { priceCents: number; oldPriceCents?: number }) {
  return (product.oldPriceCents ?? 0) > product.priceCents;
}

/** Peças em promoção primeiro; o resto mantém a ordem recebida. */
export function promosFirst<T extends { priceCents: number; oldPriceCents?: number }>(products: T[]) {
  return [...products.filter(isPromo), ...products.filter((p) => !isPromo(p))];
}

/** Texto do selo de disponibilidade: "Pronta entrega" ou "Sob encomenda", com o prazo se houver. */
export function availabilityLabel(availability: string, leadTime = "") {
  const base = availability === "pronta" ? "Pronta entrega" : "Sob encomenda";
  return leadTime.trim() ? `${base} · ${leadTime.trim()}` : base;
}

/** Mensagem para compartilhar uma peça no WhatsApp (sem número: a pessoa escolhe o contato). */
export function shareLink(name: string, priceCents: number, url: string) {
  const text = `Olha essa peça da YC Soluções 3D: ${name}, ${formatMoney(priceCents)}. ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
