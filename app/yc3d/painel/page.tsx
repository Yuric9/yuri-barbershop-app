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
  return <Painel />;
}
