import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import HeroJunoStage from "@/components/home/HeroJunoStage";
import CurvedMarqueeDivider from "@/components/home/CurvedMarqueeDivider";
import InteractiveChessAcademy from "@/components/InteractiveChessAcademy";
import ChessBoardSelector from "@/components/ChessBoardSelector";
import StickyChessScrollSection from "@/components/home/StickyChessScrollSection";
import EquipmentLineupShowcase from "@/components/home/EquipmentLineupShowcase";
import AmazonHomeShowcase from "@/components/home/AmazonHomeShowcase";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Aprende Ajedrez con Tablero Interactivo, Problemas y Guías Amazon`,
  description:
    "Plataforma en español para aprender ajedrez paso a paso: tablero interactivo, ejercicios de movimientos, problemas tácticos, simulador de partidas, selector de tableros y comparativas en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Academia Interactiva de Ajedrez y Comparativas`,
    description:
      "Tablero interactivo 8×8, retos tácticos, simulador de aperturas y análisis de tableros electrónicos, ajedreces de madera, relojes FIDE y libros.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Qué tamaño de tablero y piezas Staunton conviene para empezar a jugar al ajedrez?",
    a: "Para un hogar o club, el estándar reglamentario FIDE es el Staunton Nº 5: Rey de 90 a 95 mm sobre escaques de 50 a 55 mm (tablero de 48 a 54 cm). Si tienes poco espacio en escritorio o buscas algo para niños pequeños, un Staunton Nº 4 con tablero de 35 a 40 cm resulta muy cómodo sin perder proporción.",
  },
  {
    q: "¿Vale la pena comprar un tablero electrónico inteligente como Chessnut Air o DGT Centaur?",
    a: "Sí, según cómo entrenes. Si juegas a diario en Chess.com o Lichess y quieres descansar la vista de pantallas, Chessnut Air o DGT Pegasus transmiten tus jugadas sobre piezas reales por Bluetooth. Si prefieres jugar sin móvil ni conexión contra un motor que se adapta a tu nivel real, DGT Centaur es la referencia autónoma.",
  },
  {
    q: "¿Qué reloj de ajedrez necesito si quiero jugar con incremento Fischer o ir a un torneo?",
    a: "Necesitas un reloj digital que soporte bonus Fischer (añadir segundos tras cada jugada, como 3+2 o 15+10). Los modelos homologados FIDE más fiables son el DGT 2500, DGT 3000 y DGT 2010; si buscas una opción económica para club o casa, Leap PQ9907S y PQ9918 cubren todos los modos por menos de la mitad de precio.",
  },
  {
    q: "¿Cuál es la mejor forma de enseñar ajedrez a niños de 4 a 10 años?",
    a: "Empieza enseñando una sola pieza por sesión mediante mini-juegos (por ejemplo, solo peones o peones + caballo) antes de poner las 32 piezas. En nuestra Academia Interactiva arriba puedes practicar pieza por pieza, y juegos como Story Time Chess o No Stress Chess facilitan enormemente la primera etapa.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);
  const publishedSlugs = published.map((a) => a.slug);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: "Charlie Lingan",
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Hero Juno ("Protein Iced Tea") Adapted to Staunton Walnut & Maple */}
      <HeroJunoStage
        activeCount={published.length}
        imagesCount={featuredWithPhotos.length}
      />

      {/* 2. Curved Arched Walnut Marquee Divider */}
      <CurvedMarqueeDivider />

      {/* 3. Interactive Chess Academy: 8x8 Board, Movements, Tactical Puzzles & Game/Opening Simulator */}
      <InteractiveChessAcademy />

      {/* 4. Interactive Board Selector by Experience, Age, Budget & Space */}
      <ChessBoardSelector publishedSlugs={publishedSlugs} />

      {/* 5. Juno Sticky Staunton King + Flowing White Wave + 4 Alternating Tilted Maple Cards */}
      <StickyChessScrollSection />

      {/* 6. Juno 3-Line Equipment Showcase */}
      <EquipmentLineupShowcase />

      {/* 6b. Live Amazon Creators API ES Flagship Chess Showcase */}
      <AmazonHomeShowcase publishedSlugs={publishedSlugs} />

      {/* 7. Mandatory Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="scroll-mt-20 border-y border-[#e5d2bf] bg-white py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="reveal flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <span className="font-script-note text-2xl font-bold text-[#c4793a]">
                  selección editorial con análisis técnico real
                </span>
                <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-[#261810] sm:text-5xl">
                  Top 20 Rankings y Análisis Destacados en Amazon
                </h2>
                <p className="mt-2.5 text-sm sm:text-base text-[#563d2d]">
                  Reseñas y comparativas a fondo de los tableros electrónicos, ajedreces de madera Staunton, juegos magnéticos, relojes FIDE, sets infantiles y libros mejor valorados en Amazon España y USA/Latinoamérica.
                </p>
              </div>
              <Link
                href="/guias/"
                className="inline-flex items-center gap-2 rounded-full bg-[#261810] px-5 py-2.5 text-xs font-extrabold text-[#faf3ec] hover:bg-[#3d281c] self-start"
              >
                Ver todas las guías →
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  className="mpa-card group flex flex-col overflow-hidden rounded-3xl border border-[#e5d2bf] bg-[#faf3ec]/55"
                >
                  <div className="relative overflow-hidden bg-[#e8c39e]/30">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="aspect-[3/2] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {item.transactionalSubtype && (
                      <span className="absolute left-3 top-3 rounded-full bg-[#261810]/90 px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase text-[#e8c39e]">
                        {SUBTYPE_LABELS[item.transactionalSubtype]}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="font-display text-base font-black leading-snug text-[#261810] group-hover:text-[#c4793a] transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#563d2d] line-clamp-2">
                        {item.metaDescription}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[#e5d2bf] pt-3 text-[11px] font-bold text-[#261810]">
                      <span>{item.readTime}</span>
                      <span className="group-hover:translate-x-0.5 transition-transform">
                        Ver análisis →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. 8 Thematic Cluster Hubs Bento Grid */}
      <section id="categorias" className="scroll-mt-20 py-16 sm:py-24">
        <div className="wrap">
          <div className="reveal max-w-2xl">
            <span className="font-script-note text-2xl font-bold text-[#c4793a]">
              arquitectura por silos temáticos
            </span>
            <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-[#261810] sm:text-5xl">
              Explora las 8 Categorías Especializadas
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((c) => (
              <Link
                key={c.id}
                href={`/categoria/${c.id}/`}
                className="mpa-card group flex flex-col justify-between rounded-3xl border border-[#e5d2bf] bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e8c39e]/50 text-xl">
                      {c.icon}
                    </span>
                    <span className="rounded-full bg-[#faf3ec] px-3 py-1 font-mono text-[11px] font-bold text-[#563d2d]">
                      {countByCluster.get(c.id) || 0} activas
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-black leading-snug text-[#261810] group-hover:text-[#c4793a] transition-colors">
                    {c.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#563d2d]">
                    {c.description}
                  </p>
                </div>
                <p className="mt-4 border-t border-[#f0e3d6] pt-3 font-mono text-[10px] font-bold text-[#8a5d41]">
                  {c.badge}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Featured Trending Informational Guides */}
      {featuredInfos.length > 0 && (
        <section id="guias" className="scroll-mt-20 border-t border-[#e5d2bf] bg-[#f6ebe0]/70 py-16 sm:py-24">
          <div className="wrap">
            <div className="reveal flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <span className="font-script-note text-2xl font-bold text-[#c4793a]">
                  tendencias en Google Trends en español
                </span>
                <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-[#261810] sm:text-5xl">
                  Guías de Reglas, Aperturas, Táctica y Finales
                </h2>
              </div>
              <Link
                href="/guias/"
                className="rounded-full border border-[#261810]/20 bg-white px-5 py-2.5 text-xs font-extrabold text-[#261810] hover:border-[#261810] self-start"
              >
                Explorar índice completo →
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  className="mpa-card group flex flex-col justify-between rounded-3xl border border-[#e5d2bf] bg-white p-5"
                >
                  <div>
                    <span className="inline-flex rounded-full bg-[#e8c39e]/50 px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase text-[#261810]">
                      Guía Educativa
                    </span>
                    <h3 className="mt-3 font-display text-base font-black leading-snug text-[#261810] group-hover:text-[#c4793a] transition-colors">
                      {info.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#563d2d] line-clamp-3">
                      {info.metaDescription}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-[#f0e3d6] text-[11px] font-bold text-[#261810]">
                    <span>{info.readTime}</span>
                    <span>Leer →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10. E-E-A-T Editorial Trust + Home FAQ Accordion */}
      <section className="py-16 sm:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="rounded-[2.25rem] bg-[#261810] p-7 sm:p-8 text-[#faf3ec]">
              <span className="font-script-note text-2xl font-bold text-[#e8c39e]">
                criterio editorial transparente
              </span>
              <h2 className="mt-1 font-display text-3xl font-black leading-tight text-white">
                Cómo Evaluamos Tableros, Relojes y Métodos de Ajedrez
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#e5d2bf]">
                En <strong>{SITE_DOMAIN}</strong> auditamos las especificaciones reales de cada fabricante: proporción base/escaque FIDE (75–78%), lastre de piezas Staunton, tipo de sensores electrónicos (RFID individual vs presión), homologación FIDE en relojes digitales y claridad pedagógica en libros en español.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link
                  href="/sobre-nosotros/"
                  className="rounded-full bg-[#e8c39e] px-5 py-2.5 text-xs font-black text-[#261810] hover:bg-white transition-colors"
                >
                  Nuestra Metodología
                </Link>
                <Link
                  href="/carlos-eden-lingan-borja/"
                  className="rounded-full border border-white/25 px-5 py-2.5 text-xs font-extrabold text-white hover:border-[#e8c39e]"
                >
                  Propietario Editorial
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-2xl font-black tracking-tight text-[#261810] sm:text-3xl">
              Dudas Frecuentes sobre Ajedrez y Equipamiento
            </h2>
            {HOME_FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl border border-[#e5d2bf] bg-white p-5 open:shadow-xs"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-black text-[#261810]">
                  <span>{faq.q}</span>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f6ebe0] text-sm font-black text-[#261810] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#563d2d]">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
