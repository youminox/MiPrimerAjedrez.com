import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Mapa del Sitio — Todas las Guías y Categorías Activas`,
  description: `Índice HTML rastreable de ${SITE_DOMAIN}: portada, tablero interactivo, selector de tableros, 8 categorías especializadas y todos los artículos activos publicados hoy.`,
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
};

export default function MapaDelSitioPage() {
  const published = getPublishedArticleIndex();

  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-5xl">
        <div className="rounded-[2.25rem] bg-[#e8c39e] p-7 sm:p-10">
          <span className="inline-flex rounded-full bg-[#261810] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#e8c39e]">
            Índice HTML Completo
          </span>
          <h1 className="mt-3 font-display text-3xl font-black tracking-tight text-[#261810] sm:text-5xl">
            Mapa del Sitio de {SITE_DOMAIN}
          </h1>
          <p className="mt-3 max-w-3xl text-sm sm:text-base text-[#3a271c]">
            Acceso directo a la portada, el tablero interactivo con problemas y simulador, el selector de tableros, las 8 categorías de ajedrez, las páginas editoriales y los {published.length} artículos activos publicados hoy.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#e5d2bf] bg-white p-6">
            <h2 className="font-display text-xl font-black text-[#261810]">
              Páginas Principales y Herramientas
            </h2>
            <ul className="mt-4 space-y-2 text-sm font-semibold text-[#563d2d]">
              <li><Link href="/" className="hover:text-[#c4793a] underline">Portada — {SITE_DOMAIN}</Link></li>
              <li><Link href="/entrenador/" className="hover:text-[#c4793a] underline">Tablero Interactivo, Problemas Tácticos y Simulador</Link></li>
              <li><Link href="/selector-de-tableros/" className="hover:text-[#c4793a] underline">Selector Inteligente de Tableros de Ajedrez</Link></li>
              <li><Link href="/guias/" className="hover:text-[#c4793a] underline">Índice General de Guías y Comparativas</Link></li>
              <li><Link href="/sobre-nosotros/" className="hover:text-[#c4793a] underline">Sobre Nosotros y Metodología Editorial</Link></li>
              <li><Link href="/carlos-eden-lingan-borja/" className="hover:text-[#c4793a] underline">Propietario Editorial — CARLOS EDEN LINGAN BORJA</Link></li>
              <li><Link href="/aviso-afiliados-amazon/" className="hover:text-[#c4793a] underline">Aviso de Afiliados de Amazon</Link></li>
              <li><Link href="/politica-de-privacidad/" className="hover:text-[#c4793a] underline">Política de Privacidad</Link></li>
              <li><Link href="/terminos-y-condiciones/" className="hover:text-[#c4793a] underline">Términos y Condiciones</Link></li>
              <li><Link href="/aviso-legal/" className="hover:text-[#c4793a] underline">Aviso Legal y Contacto</Link></li>
            </ul>
          </div>

          <div className="rounded-3xl border border-[#e5d2bf] bg-white p-6">
            <h2 className="font-display text-xl font-black text-[#261810]">
              Las 8 Categorías Especializadas
            </h2>
            <ul className="mt-4 space-y-2 text-sm font-semibold text-[#563d2d]">
              {CLUSTERS.map((c) => (
                <li key={c.id}>
                  <Link href={`/categoria/${c.id}/`} className="hover:text-[#c4793a] underline">
                    {c.icon} {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 space-y-8">
          {CLUSTERS.map((cluster) => {
            const items = published.filter((a) => a.cluster === cluster.id);
            if (!items.length) return null;
            return (
              <div key={cluster.id} className="rounded-3xl border border-[#e5d2bf] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0e1d3] pb-3">
                  <h2 className="font-display text-xl font-black text-[#261810]">
                    <Link href={`/categoria/${cluster.id}/`} className="hover:text-[#c4793a]">
                      {cluster.icon} {cluster.name}
                    </Link>
                  </h2>
                  <span className="rounded-full bg-[#faf3ec] px-3 py-1 font-mono text-xs font-bold text-[#563d2d]">
                    {items.length} activas
                  </span>
                </div>
                <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 text-xs font-semibold text-[#3a271c]">
                  {items.map((a) => (
                    <li key={a.slug}>
                      <Link href={`/${a.slug}/`} className="hover:text-[#c4793a] hover:underline">
                        {a.type === "transactional" ? "★ " : "• "}
                        {a.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
