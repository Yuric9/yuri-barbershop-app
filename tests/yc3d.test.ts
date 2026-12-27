import assert from "node:assert/strict";
import { test } from "node:test";
import { cartTotal, normalizeWhatsapp, orderMessage, whatsappLink } from "../lib/domain/yc3d.ts";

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
