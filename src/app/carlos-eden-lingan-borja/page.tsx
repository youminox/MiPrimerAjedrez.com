import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${LEGAL_OWNER.name} — Propietario y Responsable Editorial de ${SITE_DOMAIN}`,
  description: `Página oficial de ${LEGAL_OWNER.name} (Charlie Lingan), fundador, propietario legal y director editorial de ${SITE_DOMAIN}. Transparencia editorial, trayectoria y contacto directo.`,
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
};

export default function OwnerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    name: `${LEGAL_OWNER.name} — Propietario Editorial de ${SITE_DOMAIN}`,
    inLanguage: "es",
    mainEntity: {
      "@type": "Person",
      name: LEGAL_OWNER.name,
      alternateName: "Charlie Lingan",
      jobTitle: "Fundador y Director Editorial",
      email: `mailto:${LEGAL_OWNER.email}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lima",
        addressCountry: "PE",
      },
      sameAs: ["https://charlielingan.com"],
      worksFor: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <article className="pb-20">
        <header className="border-b border-[#261810]/10 bg-[#e8c39e]/65 py-12 sm:py-16">
          <div className="wrap max-w-4xl">
            <span className="inline-flex rounded-full bg-[#261810] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#e8c39e]">
              Transparencia Editorial · E-E-A-T Verificado
            </span>
            <h1 className="mt-4 font-display text-3xl font-black leading-tight tracking-tight text-[#261810] sm:text-5xl">
              {LEGAL_OWNER.name}
            </h1>
            <p className="mt-3 text-base sm:text-lg font-medium leading-relaxed text-[#3a271c]">
              Propietario legal, fundador y responsable editorial de <strong>{SITE_DOMAIN}</strong>. Domiciliado en {LEGAL_OWNER.address}.
            </p>
          </div>
        </header>

        <div className="wrap max-w-4xl mt-10 space-y-8">
          <section className="mpa-card rounded-[2rem] border border-[#e5d2bf] bg-white p-7 sm:p-9 shadow-sm">
            <h2 className="font-display text-2xl font-black tracking-tight text-[#261810] sm:text-3xl">
              Por qué creamos {SITE_DOMAIN}
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#3a271c]">
              Cuando un niño, joven o adulto decide acercarse por primera vez al ajedrez —o dar el salto de partidas ocasionales a entrenar de verdad—, suele encontrarse con dos barreras muy concretas: por un lado, manuales excesivamente densos para dar los primeros pasos; por otro, cientos de tableros, relojes digitales, smart boards y libros en Amazon donde resulta difícil saber si las piezas Staunton tienen el peso adecuado, si el tamaño del escaque cumple la proporción FIDE o qué modelo merece realmente la pena según la edad y el presupuesto.
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-[#3a271c]">
              Creamos <strong>{SITE_DOMAIN}</strong> con la convicción genuina de ofrecer una plataforma gratuita, clara y honesta en español: un tablero interactivo para aprender movimientos, resolver problemas tácticos y practicar aperturas desde el primer minuto, acompañado de guías educativas rigurosas y comparativas transparentes de productos reales disponibles en Amazon España y USA/Latinoamérica.
            </p>
          </section>

          <section className="mpa-card rounded-[2rem] border border-[#e5d2bf] bg-white p-7 sm:p-9 shadow-sm">
            <h2 className="font-display text-2xl font-black tracking-tight text-[#261810] sm:text-3xl">
              Trayectoria y respaldo empresarial de Charlie Lingan
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#3a271c]">
              Mi nombre completo es <strong>{LEGAL_OWNER.name}</strong>, aunque en internet y en el ecosistema de negocios digitales muchos lectores y socios me conocen como <strong>Charlie Lingan</strong>. Desde Lima, Perú, desarrollo proyectos editoriales, herramientas interactivas y marcas comerciales con foco en utilidad práctica, claridad técnica y honestidad hacia el usuario.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#e5d2bf] bg-[#faf3ec] p-5">
                <span className="font-mono text-[11px] font-extrabold uppercase text-[#c4793a]">
                  E-commerce &amp; Marca
                </span>
                <h3 className="mt-1 font-display text-lg font-black text-[#261810]">You Minox</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#563d2d]">
                  Proyecto comercial enfocado en productos de cuidado personal, experiencia de compra directa y acompañamiento cercano al cliente.
                </p>
              </div>
              <div className="rounded-2xl border border-[#e5d2bf] bg-[#faf3ec] p-5">
                <span className="font-mono text-[11px] font-extrabold uppercase text-[#3d6348]">
                  Retail &amp; Producto
                </span>
                <h3 className="mt-1 font-display text-lg font-black text-[#261810]">Venzzio</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#563d2d]">
                  Iniciativa de comercio electrónico y selección de catálogo orientada a calidad funcional, logística ágil y servicio postventa.
                </p>
              </div>
              <div className="rounded-2xl border border-[#e5d2bf] bg-[#faf3ec] p-5">
                <span className="font-mono text-[11px] font-extrabold uppercase text-[#8e4b2b]">
                  Servicios &amp; Operación
                </span>
                <h3 className="mt-1 font-display text-lg font-black text-[#261810]">Proflimsa</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#563d2d]">
                  Respaldo empresarial en soluciones operativas y gestión profesional de servicios que aporta rigor organizativo a cada proyecto.
                </p>
              </div>
            </div>

            <p className="mt-6 text-[15px] leading-relaxed text-[#3a271c]">
              Si deseas conocer más sobre mi trabajo, publicaciones y proyectos digitales, puedes visitar mi web oficial en{" "}
              <a
                href="https://charlielingan.com"
                className="font-extrabold text-[#c4793a] underline decoration-[#c4793a]/50 underline-offset-4 hover:text-[#261810]"
              >
                charlielingan.com
              </a>
              .
            </p>
          </section>

          <section className="rounded-[2rem] bg-[#261810] p-7 sm:p-9 text-[#faf3ec] shadow-md">
            <h2 className="font-display text-2xl font-black tracking-tight text-white sm:text-3xl">
              Contacto directo y compromiso con el lector
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#e5d2bf]/90">
              Si tienes cualquier duda sobre qué tablero de ajedrez comprar para casa, colegio o torneo, quieres sugerir una guía o necesitas escribirme directamente por consultas editoriales o legales de {SITE_DOMAIN}, puedes contactarme en mi correo personal:
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <a
                href={`mailto:${LEGAL_OWNER.email}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#e8c39e] px-6 py-3 text-xs sm:text-sm font-extrabold text-[#261810] hover:bg-white transition-colors"
              >
                ✉️ {LEGAL_OWNER.email}
              </a>
              <Link
                href="/sobre-nosotros/"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-xs font-extrabold text-white hover:border-[#e8c39e]"
              >
                Ver Metodología Editorial →
              </Link>
            </div>
          </section>
        </div>
      </article>
    </>
  );
}
