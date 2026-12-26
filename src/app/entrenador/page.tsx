import type { Metadata } from "next";
import Link from "next/link";
import InteractiveChessAcademy from "@/components/InteractiveChessAcademy";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Tablero de Ajedrez Interactivo, Problemas Tácticos y Simulador",
  description: `Practica gratis en ${SITE_DOMAIN}: aprende movimientos legales de cada pieza, resuelve 15 problemas de estrategia y jaque mate, juega contra el motor IA y entrena 8 aperturas tendencia.`,
  alternates: { canonical: `${SITE_URL}/entrenador/` },
};

export default function EntrenadorPage() {
  return (
    <div className="pb-16">
      <InteractiveChessAcademy compactHeading />
      <div className="wrap mt-4">
        <div className="rounded-3xl border border-[#e5d2bf] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-black text-[#261810]">
              ¿Quieres pasar del tablero digital a piezas físicas reales?
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#563d2d]">
              Usa nuestro selector por edad, experiencia, presupuesto y espacio disponible para encontrar el tamaño Staunton exacto.
            </p>
          </div>
          <Link
            href="/selector-de-tableros/"
            className="rounded-full bg-[#261810] px-5 py-3 text-xs font-extrabold text-[#faf3ec] hover:bg-[#3d281c]"
          >
            Ir al Selector de Tableros →
          </Link>
        </div>
      </div>
    </div>
  );
}
