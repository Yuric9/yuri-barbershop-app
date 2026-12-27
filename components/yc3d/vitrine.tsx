"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { formatMoney } from "../../lib/domain/money";
import { availabilityLabel, cartTotal, isPromo, orderMessage, shareLink, whatsappLink } from "../../lib/domain/yc3d";

export type VitrineProduct = {
  id: number;
  name: string;
  description: string;
  category: string;
  priceCents: number;
  oldPriceCents: number;
  imageKey: string;
  availability: string;
  leadTime: string;
};

const CART_KEY = "yc3d-carrinho";
const PROMO = "Promoções";
const imageUrl = (key: string) => `/api/upload?key=${encodeURIComponent(key)}`;
const INSTAGRAM = "https://www.instagram.com/ycsolucoes3d/";
const ADDRESS = "Av. dos Flamboyant, qd 11, lt 16, St. Pontakayana, Trindade-GO, 75384-173";
const MAPS = "https://www.google.com/maps/search/?api=1&query=-16.6388488%2C-49.4330712";

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

const CREATIONS = [
  ["Decoração", "Luminárias, vasos, quadros e peças para deixar a casa com a sua cara."],
  ["Eventos", "Lembrancinhas, topos de bolo e enfeites personalizados para festas."],
  ["Expositores", "Suportes e displays para organizar e mostrar produtos na sua loja."],
  ["Sob medida", "Peças de reposição, organizadores e o que mais você precisar."],
] as const;

function WhatsappIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.7 14.9L2 22l5.2-1.3A10 10 0 1 0 12 2zm0 2a8 8 0 1 1-4.1 14.9l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 0 1 12 4z" />
      <path d="M8.6 7.5c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.4l.8 1.9c.1.2.1.4 0 .6l-.5.7c-.1.2-.1.3 0 .5.5.9 1.4 1.8 2.4 2.3.2.1.3.1.5 0l.7-.8c.1-.2.4-.2.6-.1l1.8.9c.2.1.4.2.4.4 0 .5-.2 1.3-.8 1.6-.6.4-1.5.6-3.3-.2-2.2-1-3.6-3.2-3.8-3.5-.1-.2-.9-1.2-.9-2.3 0-1 .5-1.5.7-1.7z" />
    </svg>
  );
}

function Thumb({ product }: { product: VitrineProduct }) {
   
  return product.imageKey ? <img src={imageUrl(product.imageKey)} alt={product.name} width={400} height={400} loading="lazy" decoding="async" /> : <span className="sem-foto">sem foto</span>;
}

export default function Vitrine({ products, whatsapp, categories: categoryOrder }: { products: VitrineProduct[]; whatsapp: string; categories: string[] }) {
  const [filter, setFilter] = useState("Todos");
  const [cart, setCart] = useState<Record<number, number>>({});
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [details, setDetails] = useState("");
  const [announce, setAnnounce] = useState("");
  const [pageUrl, setPageUrl] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(CART_KEY) || "{}") as unknown;
      const saved: Record<number, number> = {};
      if (raw && typeof raw === "object") {
        for (const [id, quantity] of Object.entries(raw as Record<string, unknown>)) {
          if (Number.isInteger(Number(id)) && typeof quantity === "number" && quantity > 0 && quantity < 1000) saved[Number(id)] = Math.floor(quantity);
        }
      }
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCart(saved);
    } catch {
      // Sem localStorage: o carrinho só vale enquanto a página estiver aberta.
    }
  }, []);

  function save(next: Record<number, number>) {
    setCart(next);
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(next));
    } catch {
      // Ignora: navegador sem armazenamento.
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPageUrl(`${window.location.origin}${window.location.pathname}`);
  }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function change(id: number, delta: number) {
    const next = { ...cart, [id]: (cart[id] || 0) + delta };
    if (next[id] <= 0) delete next[id];
    save(next);
    const product = byId.get(id);
    if (product) setAnnounce(delta > 0 ? `${product.name} adicionado ao carrinho.` : `${product.name} removido do carrinho.`);
  }

  const categories = useMemo(() => {
    const used = new Set(products.map((p) => p.category));
    const ordered = [...categoryOrder.filter((c) => used.has(c)), ...[...used].filter((c) => !categoryOrder.includes(c))];
    return ["Todos", ...(products.some(isPromo) ? [PROMO] : []), ...ordered];
  }, [products, categoryOrder]);

  const visible = products.filter((p) => filter === "Todos" || (filter === PROMO ? isPromo(p) : p.category === filter));
  const lines = Object.entries(cart)
    .map(([id, quantity]) => ({ product: byId.get(Number(id)), quantity }))
    .filter((line): line is { product: VitrineProduct; quantity: number } => Boolean(line.product));
  const cartLines = lines.map(({ product, quantity }) => ({ name: product.name, priceCents: product.priceCents, quantity }));
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = cartTotal(cartLines);
  const sendLink = lines.length ? whatsappLink(whatsapp, orderMessage(cartLines, details, name)) : "";
  const ideaLink = whatsappLink(whatsapp, "Olá! Quero uma peça sob medida impressa em 3D.");

  return (
    <div className="yc">
      <p className="sr-only" aria-live="polite">{announce}</p>
      <div className="topo">
        <div className="wrap">
          { }
          <img src="/yc3d/logo.png" alt="" width={34} height={34} />
          <b translate="no">YC Soluções 3D</b>
          <button className="carrinho-btn" onClick={() => setOpen(true)} aria-label={`Abrir carrinho, ${count} ${count === 1 ? "item" : "itens"}`}>
            Carrinho <span className="badge" aria-hidden="true">{count}</span>
          </button>
        </div>
      </div>

      <div className="wrap">
        <section className="hero">
          <div>
            <h1>
              Soluções em <span>impressão 3D</span>
            </h1>
            <p>Criamos peças sob encomenda, do jeito que você imaginar: decoração, lembrancinhas e itens para eventos, expositores para lojas, organizadores e peças sob medida. Em Trindade-GO.</p>
            <div className="acoes">
              {ideaLink ? (
                <a className="bzap" href={ideaLink} target="_blank" rel="noopener noreferrer">
                  <WhatsappIcon />
                  Peça sob medida
                </a>
              ) : null}
              <a className="binsta" href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
                <InstagramIcon />
                @ycsolucoes3d
              </a>
            </div>
          </div>
          { }
          <img className="logo" src="/yc3d/logo.png" alt="Logo da YC Soluções 3D" width={132} height={132} fetchPriority="high" />
        </section>

        <section className="vitrine" id="vitrine">
          <div className="vt">
            <h2>Vitrine</h2>
            <p>Escolha as peças, adicione ao carrinho e faça o pedido.</p>
            <p className="personaliza"><b>Dá para personalizar:</b> nome, cor ou tamanho. Escreva o que quiser no campo de detalhes do carrinho e a gente combina pelo WhatsApp.</p>
          </div>
          <div className="chips">
            {categories.map((c) => (
              <button key={c} className={`chip ${c === filter ? "on" : ""}`} aria-pressed={c === filter} onClick={() => setFilter(c)}>
                {c}
              </button>
            ))}
          </div>
          <div className="grid">
            {visible.length === 0 ? <div className="vazio-vitrine">As peças aparecem aqui em breve.</div> : null}
            {visible.map((p) => (
              <div className={`card ${isPromo(p) ? "promo" : ""}`} key={p.id} id={`peca-${p.id}`}>
                <div className="foto">
                  <Thumb product={p} />
                  {isPromo(p) ? <span className="selo">Promoção</span> : null}
                </div>
                <div className="info">
                  <span className="cat">{p.category}</span>
                  <span className={`disp ${p.availability === "pronta" ? "pronta" : ""}`}>{availabilityLabel(p.availability, p.leadTime)}</span>
                  <b>{p.name}</b>
                  {p.description ? <p>{p.description}</p> : null}
                  {isPromo(p) ? (
                    <div className="preco">
                      <s aria-label={`De ${formatMoney(p.oldPriceCents)}`}>de {formatMoney(p.oldPriceCents)}</s>
                      <span>por {formatMoney(p.priceCents)}</span>
                    </div>
                  ) : (
                    <div className="preco">{formatMoney(p.priceCents)}</div>
                  )}
                  <button className={`add ${cart[p.id] ? "ok" : ""}`} onClick={() => change(p.id, 1)} aria-label={`Adicionar ${p.name} ao carrinho`}>
                    {cart[p.id] ? `No carrinho · ${cart[p.id]}` : "Adicionar"}
                  </button>
                  {pageUrl ? (
                    <a className="compartilhar" href={shareLink(p.name, p.priceCents, `${pageUrl}#peca-${p.id}`)} target="_blank" rel="noopener noreferrer" aria-label={`Compartilhar ${p.name} no WhatsApp`}>
                      <WhatsappIcon />
                      Compartilhar
                    </a>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="como" aria-labelledby="yc-como">
          <h2 id="yc-como">Como funciona</h2>
          <div className="passos">
            <div className="passo"><span className="num">01</span><p><b>Escolha as peças</b> e coloque no carrinho.</p></div>
            <div className="passo"><span className="num">02</span><p><b>Envie o pedido</b> pelo WhatsApp.</p></div>
            <div className="passo"><span className="num">03</span><p><b>Combine</b> cor, prazo e entrega com a gente.</p></div>
          </div>
        </section>

        <section className="entrega" aria-labelledby="yc-entrega">
          <h2 id="yc-entrega">Entrega</h2>
          <ul>
            <li><b>Retirada no local</b>No <a href="#onde-estamos">endereço abaixo</a>.</li>
            <li><b>Entrega em Trindade e região</b>Até 15 km, com taxa.</li>
            <li><b>Envio para todo o Brasil</b>Pelos Correios, com frete por conta do cliente, combinado pelo WhatsApp.</li>
          </ul>
        </section>

        <section className="fatos">
          <h2>O que a gente cria</h2>
          <ul>
            {CREATIONS.map(([title, text]) => (
              <li key={title}><b>{title}</b>{text}</li>
            ))}
          </ul>
        </section>

        <section className="sob-medida">
          <p>
            <b>Peças sob medida:</b> mande a ideia, o tamanho e as medidas pelo WhatsApp que a gente faz o orçamento.
          </p>
          {ideaLink ? (
            <a className="bzap" href={ideaLink} target="_blank" rel="noopener noreferrer">
              <WhatsappIcon />
              Pedir orçamento
            </a>
          ) : null}
        </section>

        <section className="local" id="onde-estamos" aria-labelledby="yc-local">
          <h2 id="yc-local">Onde estamos</h2>
          <p>{ADDRESS}</p>
          <p className="local-obs">No mesmo endereço da Yuri Barbershop.</p>
          <a className="binsta" href={MAPS} target="_blank" rel="noopener noreferrer">Como chegar</a>
        </section>

        <footer>
          <p>YC Soluções 3D · Trindade-GO</p>
          <p><a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">@ycsolucoes3d</a></p>
        </footer>
      </div>

      {count > 0 && !open ? (
        <div className="barra">
          <button onClick={() => setOpen(true)}>
            <span>Ver carrinho ({count} {count === 1 ? "item" : "itens"})</span>
            <span>{formatMoney(total)}</span>
          </button>
        </div>
      ) : null}

      {open ? (
        <>
          <div className="fundo" onClick={() => setOpen(false)} />
          <aside className="gaveta" role="dialog" aria-modal="true" aria-labelledby="yc-pedido-titulo">
            <div className="g-top">
              <b id="yc-pedido-titulo">Seu pedido</b>
              <button ref={closeRef} className="fechar" onClick={() => setOpen(false)} aria-label="Fechar carrinho">×</button>
            </div>
            <div className="itens">
              {lines.length === 0 ? <div className="vazio">Seu carrinho está vazio.<br />Escolha uma peça na vitrine.</div> : null}
              {lines.map(({ product, quantity }) => (
                <div className="item" key={product.id}>
                  <div className="mini"><Thumb product={product} /></div>
                  <div className="nm">{product.name}<small>{formatMoney(product.priceCents * quantity)}</small></div>
                  <div className="qtd">
                    <button onClick={() => change(product.id, -1)} aria-label={`Diminuir ${product.name}`}>−</button>
                    <span aria-live="polite">{quantity}</span>
                    <button onClick={() => change(product.id, 1)} aria-label={`Aumentar ${product.name}`}>+</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="g-fim">
              <label className="sr-only" htmlFor="yc-nome">Seu nome</label>
              <input id="yc-nome" name="nome" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome (opcional)" />
              <label className="sr-only" htmlFor="yc-obs">Detalhes do pedido</label>
              <textarea id="yc-obs" name="detalhes" autoComplete="off" rows={2} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Nome, cor, tamanho ou outro detalhe (opcional)" />
              <div className="total"><span>Total</span><span>{formatMoney(total)}</span></div>
              <a className="enviar" href={sendLink || undefined} aria-disabled={!sendLink} target="_blank" rel="noopener noreferrer">
                Enviar pedido pelo WhatsApp
              </a>
              <p className="aviso">{whatsapp ? "O pagamento e a entrega são combinados na conversa." : "O WhatsApp da loja ainda não foi configurado."}</p>
            </div>
          </aside>
        </>
      ) : null}
    </div>
  );
}
