import type { Metadata } from "next";
import Link from "next/link";
import Painel from "../../../components/yc3d/painel";
import "../../../components/yc3d/yc3d.css";
import { getCurrentUser, isAdmin } from "../../../lib/server/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Painel da vitrine | YC Soluções 3D", robots: { index: false, follow: false } };

/** Painel da vitrine: usa o mesmo login de administrador do sistema da barbearia. */
export default async function Yc3dPainelPage() {
  const user = await getCurrentUser();
  if (!isAdmin(user)) {
    return (
      <div className="yc">
        <main className="painel">
          <h1>Painel da vitrine</h1>
          <p className="sub">Entre com o login de administrador do sistema da barbearia e depois volte para esta página.</p>
          <Link className="bzap" href="/">Entrar no sistema</Link>
        </main>
      </div>
    );
  }
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      {/* Fontes só da vitrine: o sistema da barbearia continua com as fontes dele. */}
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap" precedence="default" />
      <Painel />
    </>
  );
}
