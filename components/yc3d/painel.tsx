"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "../../lib/client/api";
import { centsToInput, formatMoney } from "../../lib/domain/money";
import { YC3D_CATEGORIES } from "../../lib/domain/yc3d";

type Product = {
  id: number;
  name: string;
  description: string;
  category: string;
  priceCents: number;
  oldPriceCents: number;
  imageKey: string;
  active: boolean;
  sort: number;
};

type Form = { name: string; description: string; category: string; price: string; oldPrice: string; imageKey: string; active: boolean; sort: string };

const EMPTY: Form = { name: "", description: "", category: YC3D_CATEGORIES[0], price: "", oldPrice: "", imageKey: "", active: true, sort: "0" };
const imageUrl = (key: string) => `/api/upload?key=${encodeURIComponent(key)}`;
const message = (error: unknown) => (error instanceof Error ? error.message : "Não foi possível concluir.");

export default function Painel() {
  const [products, setProducts] = useState<Product[]>([]);
  const [whatsapp, setWhatsapp] = useState("");
  const [form, setForm] = useState<Form>(EMPTY);
  const [editing, setEditing] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api<{ products: Product[]; whatsapp: string }>("/api/yc3d/admin");
      setProducts(data.products);
      setWhatsapp(data.whatsapp.replace(/^55/, ""));
    } catch (failure) {
      setError(message(failure));
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const { key } = await api<{ key: string }>("/api/upload", { method: "POST", body });
      set("imageKey", key);
    } catch (failure) {
      setError(message(failure));
    } finally {
      setBusy(false);
    }
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const body = { ...form, sort: Number(form.sort) || 0 };
      if (editing) await api(`/api/yc3d/admin/${editing}`, { method: "PATCH", body });
      else await api("/api/yc3d/admin", { method: "POST", body });
      setNotice(editing ? "Peça atualizada." : "Peça adicionada à vitrine.");
      setForm(EMPTY);
      setEditing(null);
      await load();
    } catch (failure) {
      setError(message(failure));
    } finally {
      setBusy(false);
    }
  }

  function edit(product: Product) {
    setEditing(product.id);
    setForm({
      name: product.name,
      description: product.description,
      category: product.category,
      price: centsToInput(product.priceCents).replace(".", ","),
      oldPrice: product.oldPriceCents > 0 ? centsToInput(product.oldPriceCents).replace(".", ",") : "",
      imageKey: product.imageKey,
      active: product.active,
      sort: String(product.sort),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(product: Product) {
    if (!window.confirm(`Apagar "${product.name}" da vitrine?`)) return;
    setBusy(true);
    setError("");
    try {
      await api(`/api/yc3d/admin/${product.id}`, { method: "DELETE" });
      await load();
    } catch (failure) {
      setError(message(failure));
    } finally {
      setBusy(false);
    }
  }

  async function saveWhatsapp(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api("/api/yc3d/admin/config", { method: "PUT", body: { whatsapp } });
      setNotice("WhatsApp salvo.");
    } catch (failure) {
      setError(message(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="yc">
      <main className="painel">
        <p className="sub"><Link href="/">← Voltar ao sistema da barbearia</Link></p>
        <h1>Painel da vitrine</h1>
        <p className="sub">
          Cadastre as peças que aparecem em <Link href="/yc3d">/yc3d</Link>.
        </p>
        <div aria-live="polite">
          {error ? <p className="erro">{error}</p> : null}
          {notice ? <p className="okmsg">{notice}</p> : null}
        </div>

        <form className="bloco" onSubmit={save}>
          <h2>{editing ? "Editar peça" : "Nova peça"}</h2>
          <label>
            Nome
            <input id="yc-p-nome" name="nome" autoComplete="off" value={form.name} onChange={(e) => set("name", e.target.value)} required maxLength={120} />
          </label>
          <div className="linha">
            <label>
              Categoria
              <select id="yc-p-cat" value={form.category} onChange={(e) => set("category", e.target.value)}>
                {YC3D_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Preço (R$)
              <input id="yc-p-preco" name="preco" autoComplete="off" inputMode="decimal" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="19,90…" required />
            </label>
          </div>
          <label>
            Preço antigo, para promoção (opcional)
            <input id="yc-p-antigo" name="preco-antigo" autoComplete="off" inputMode="decimal" value={form.oldPrice} onChange={(e) => set("oldPrice", e.target.value)} placeholder="59,90…" />
            <small>Preencha para a peça aparecer em destaque como &quot;de R$ 59,90 por R$ 29,90&quot;. Deixe vazio para tirar da promoção.</small>
          </label>
          <label>
            Descrição curta
            <textarea id="yc-p-desc" name="descricao" autoComplete="off" rows={2} value={form.description} onChange={(e) => set("description", e.target.value)} maxLength={600} />
          </label>
          <label>
            Foto (JPEG, PNG ou WebP até 5 MB)
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void upload(e.target.files?.[0])} />
          </label>
          { }
          {form.imageKey ? <img className="preview-foto" src={imageUrl(form.imageKey)} alt="Foto da peça" /> : null}
          <div className="linha">
            <label>
              Ordem na vitrine
              <input id="yc-p-ordem" name="ordem" autoComplete="off" type="number" min={0} max={9999} value={form.sort} onChange={(e) => set("sort", e.target.value)} />
            </label>
            <label className="check">
              <input id="yc-p-ativo" type="checkbox" checked={form.active} onChange={(e) => set("active", e.target.checked)} />
              Mostrar na vitrine
            </label>
          </div>
          <div className="acoes-painel">
            <button className="bzap" type="submit" disabled={busy}>{busy ? "Salvando…" : editing ? "Salvar alterações" : "Adicionar peça"}</button>
            {editing ? (
              <button className="editar" type="button" onClick={() => { setEditing(null); setForm(EMPTY); }}>
                Cancelar
              </button>
            ) : null}
          </div>
        </form>

        <section className="bloco">
          <h2>Peças cadastradas ({products.length})</h2>
          {products.length === 0 ? <p className="sub">Nenhuma peça ainda.</p> : null}
          {products.map((p) => (
            <div className="lista-item" key={p.id}>
              <div className="mini">
                { }
                {p.imageKey ? <img src={imageUrl(p.imageKey)} alt="" /> : <span className="sem-foto">sem foto</span>}
              </div>
              <div className="nm">
                {p.name}
                <small>
                  {p.category} · {formatMoney(p.priceCents)}
                  {p.oldPriceCents > p.priceCents ? ` · promoção (de ${formatMoney(p.oldPriceCents)})` : ""}
                  {p.active ? "" : " · oculta"}
                </small>
              </div>
              <button className="editar" onClick={() => edit(p)}>Editar</button>
              <button className="apagar" onClick={() => void remove(p)} disabled={busy}>Apagar</button>
            </div>
          ))}
        </section>

        <form className="bloco" onSubmit={saveWhatsapp}>
          <h2>WhatsApp que recebe os pedidos</h2>
          <label>
            Número com DDD, só números
            <input id="yc-zap" name="whatsapp" autoComplete="off" inputMode="numeric" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="62999998888…" />
          </label>
          <div className="acoes-painel">
            <button className="bzap" type="submit" disabled={busy}>{busy ? "Salvando…" : "Salvar WhatsApp"}</button>
          </div>
        </form>
      </main>
    </div>
  );
}
