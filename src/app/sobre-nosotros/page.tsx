import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial — ${SITE_DOMAIN}`,
  description: `Conoce el propósito educativo de ${SITE_DOMAIN}, cómo investigamos y evaluamos tableros electrónicos, ajedreces de madera, relojes FIDE y libros en Amazon.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <article className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2.25rem] bg-[#e8c39e] p-7 sm:p-10">
          <span className="inline-flex rounded-full bg-[#261810] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#e8c39e]">
            Metodología Editorial E-E-A-T
          </span>
          <h1 className="mt-3 font-display text-3xl font-black tracking-tight text-[#261810] sm:text-5xl">
            Sobre {SITE_NAME} y Cómo Evaluamos los Productos
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#3a271c]">
            Plataforma independiente propiedad de <strong>{LEGAL_OWNER.name}</strong> ({LEGAL_OWNER.address}) dedicada a enseñar ajedrez en español y analizar equipamiento real de ajedrez con criterios verificables.
          </p>
        </header>

        <section className="rounded-3xl border border-[#e5d2bf] bg-white p-7 space-y-4 text-sm sm:text-[15px] leading-relaxed text-[#3a271c]">
          <h2 className="font-display text-2xl font-black text-[#261810]">
            1. Cómo investigamos y evaluamos cada producto de ajedrez
          </h2>
          <p>
            No publicamos fichas genéricas ni recomendamos productos sin contrastar sus especificaciones técnicas reales. Antes de incluir un tablero, reloj o libro en nuestras comparativas, verificamos cinco pilares técnicos:
          </p>
          <ul className="space-y-2 pl-5 list-disc">
            <li><strong>Proporciones Staunton FIDE:</strong> Relación entre el diámetro de la base del Rey y el tamaño del escaque (rango óptimo 75%–78%), altura del Rey en milímetros, plomado real (simple, doble o triple peso) y presencia de doble dama.</li>
            <li><strong>Tecnología en Smart Boards y Electrónicos:</strong> Diferenciamos claramente sensores RFID de reconocimiento individual (Chessnut, Certabo) frente a sensores de presión o magnéticos, compatibilidad real con Chess.com y Lichess, autonomía de batería y soporte de firmware.</li>
            <li><strong>Homologación y Reglas en Relojes Digitales:</strong> Verificamos si el temporizador incluye incremento Fischer, retardo Bronstein, conteo de jugadas y cumplimiento de estándares oficiales FIDE.</li>
            <li><strong>Materiales y Durabilidad:</strong> Tipo de madera (haya, nogal, caoba, palisandro, boj), acabado de fieltro en base, calidad del imán en sets de viaje y resistencia de vinilos/siliconas enrollables.</li>
            <li><strong>Utilidad Pedagógica en Libros y Juegos Infantiles:</strong> Nivel ELO real al que sirve cada obra, disponibilidad real de ediciones en español y claridad de notación algebraica.</li>
          </ul>
        </section>

        <section className="rounded-3xl border border-[#e5d2bf] bg-white p-7 space-y-4 text-sm sm:text-[15px] leading-relaxed text-[#3a271c]">
          <h2 className="font-display text-2xl font-black text-[#261810]">
            2. Independencia editorial y financiación transparente
          </h2>
          <p>
            <strong>{SITE_DOMAIN}</strong> es totalmente gratuito para todos los lectores. Mantenemos la plataforma, el tablero interactivo y el equipo editorial mediante publicidad de Google AdSense y el Programa de Afiliados de Amazon (`amazon.es` y `amazon.com`). Ninguna marca paga para aparecer en primer lugar en nuestros rankings: las ventajas y puntos débiles de cada modelo se exponen con total honestidad.
          </p>
          <p>
            Responsable editorial: <strong>{LEGAL_OWNER.name}</strong> · {LEGAL_OWNER.address} ·{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c4793a] underline">
              {LEGAL_OWNER.email}
            </a>
            . Puedes conocer más en nuestra{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#261810] underline">
              página oficial del propietario
            </Link>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
