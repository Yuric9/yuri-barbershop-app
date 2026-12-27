import type { Metadata, Viewport } from "next";
import Vitrine from "../../components/yc3d/vitrine";
import "../../components/yc3d/yc3d.css";
import { promosFirst } from "../../lib/domain/yc3d";
import { getYc3dWhatsapp, listYc3dCategories, listYc3dProducts } from "../../lib/server/yc3d";

export const dynamic = "force-dynamic";

export const viewport: Viewport = { themeColor: "#0b1323" };

export const metadata: Metadata = {
  title: "YC Soluções 3D | Vitrine",
  description:
    "Soluções em impressão 3D em Trindade-GO: decoração, itens para eventos, expositores e peças sob medida. Monte o carrinho e peça pelo WhatsApp.",
  robots: { index: true, follow: true },
  icons: { icon: "/yc3d/logo.png", apple: "/yc3d/logo.png" },
  manifest: null,
  appleWebApp: null,
  openGraph: {
    title: "YC Soluções 3D",
    description: "Peças impressas em 3D sob encomenda em Trindade-GO.",
    images: ["/yc3d/logo.png"],
  },
};

/** Vitrine pública da YC Soluções 3D: lê as peças ativas e o WhatsApp direto do banco. */
export default async function Yc3dPage() {
  const [rows, whatsapp, categoryRows] = await Promise.all([listYc3dProducts(true), getYc3dWhatsapp(), listYc3dCategories()]);
  const products = promosFirst(rows).map(({ id, name, description, category, priceCents, oldPriceCents, imageKey, availability, leadTime }) => ({
    id,
    name,
    description,
    category,
    priceCents,
    oldPriceCents,
    imageKey,
    availability,
    leadTime,
  }));
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      {/* Fontes só da vitrine: o sistema da barbearia continua com as fontes dele. */}
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap" precedence="default" />
      <Vitrine products={products} whatsapp={whatsapp} categories={categoryRows.map((c) => c.name)} />
    </>
  );
}
