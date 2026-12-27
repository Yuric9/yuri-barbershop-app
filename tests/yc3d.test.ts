import assert from "node:assert/strict";
import { test } from "node:test";
import { availabilityLabel, cartTotal, isPromo, shareLink, normalizeWhatsapp, orderMessage, promosFirst, whatsappLink } from "../lib/domain/yc3d.ts";

test("normalizeWhatsapp aceita número com DDD e acrescenta o 55", () => {
  assert.equal(normalizeWhatsapp("(62) 99999-8888"), "5562999998888");
  assert.equal(normalizeWhatsapp("5562999998888"), "5562999998888");
  assert.equal(normalizeWhatsapp("1234"), "");
});

test("cartTotal soma preço vezes quantidade", () => {
  assert.equal(cartTotal([{ name: "A", priceCents: 1990, quantity: 2 }, { name: "B", priceCents: 500, quantity: 1 }]), 4480);
});

test("orderMessage lista itens, total, detalhes e nome", () => {
  const text = orderMessage([{ name: "Vaso", priceCents: 2790, quantity: 2 }], "cor preta", "Ana");
  assert.match(text, /2x Vaso/);
  assert.match(text, /Total: R\$\s?55,80/);
  assert.match(text, /Detalhes: cor preta/);
  assert.match(text, /Nome: Ana/);
});

test("whatsappLink monta o link do wa.me e fica vazio sem número", () => {
  assert.equal(whatsappLink("", "oi"), "");
  assert.equal(whatsappLink("62999998888", "oi tudo"), "https://wa.me/5562999998888?text=oi%20tudo");
});

test("isPromo só vale quando o preço antigo é maior que o atual", () => {
  assert.equal(isPromo({ priceCents: 2990, oldPriceCents: 5990 }), true);
  assert.equal(isPromo({ priceCents: 2990, oldPriceCents: 0 }), false);
  assert.equal(isPromo({ priceCents: 2990, oldPriceCents: 2990 }), false);
});

test("promosFirst coloca as promoções na frente e mantém a ordem do resto", () => {
  const list = [
    { id: 1, priceCents: 1000, oldPriceCents: 0 },
    { id: 2, priceCents: 1000, oldPriceCents: 2000 },
    { id: 3, priceCents: 1000, oldPriceCents: 0 },
  ];
  assert.deepEqual(promosFirst(list).map((p) => p.id), [2, 1, 3]);
});

test("availabilityLabel mostra pronta entrega ou sob encomenda com o prazo", () => {
  assert.equal(availabilityLabel("pronta"), "Pronta entrega");
  assert.equal(availabilityLabel("encomenda", "5 dias úteis"), "Sob encomenda · 5 dias úteis");
  assert.equal(availabilityLabel("encomenda", "  "), "Sob encomenda");
});

test("shareLink monta o link de compartilhar sem número", () => {
  const link = shareLink("Vaso", 2990, "https://exemplo.com/yc3d#peca-1");
  assert.ok(link.startsWith("https://wa.me/?text="));
  assert.match(decodeURIComponent(link), /Vaso, R\$\s?29,90\. https:\/\/exemplo\.com\/yc3d#peca-1/);
});
