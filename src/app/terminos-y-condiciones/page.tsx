import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Términos y Condiciones de Uso — ${SITE_DOMAIN}`,
  description: `Condiciones de acceso, uso de herramientas interactivas y propiedad intelectual de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosCondicionesPage() {
  return (
    <article className="py-12 sm:py-16">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-3xl border border-[#e5d2bf] bg-white p-5 sm:p-10 text-sm sm:text-[15px] leading-relaxed text-[#3a271c] break-words">
        <h1 className="font-display text-3xl font-black text-[#261810] sm:text-4xl">
          Términos y Condiciones de Uso
        </h1>
        <p>
          El acceso y uso de <strong>{SITE_DOMAIN}</strong>, propiedad de <strong>{LEGAL_OWNER.name}</strong> ({LEGAL_OWNER.address}, correo{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c4793a] underline">
            {LEGAL_OWNER.email}
          </a>
          ), implica la aceptación de estos términos de uso.
        </p>
        <h2 className="font-display text-xl font-black text-[#261810]">1. Finalidad informativa y educativa</h2>
        <p>
          El tablero interactivo, los ejercicios tácticos, el simulador de partidas, el selector de tableros y las guías editoriales tienen carácter educativo e informativo. Aunque revisamos con rigor todas las especificaciones técnicas, las condiciones finales de venta, envío y garantía de cualquier producto corresponden exclusivamente a Amazon o al vendedor correspondiente.
        </p>
        <h2 className="font-display text-xl font-black text-[#261810]">2. Propiedad intelectual</h2>
        <p>
          Los textos, tablas comparativas, código de las herramientas interactivas y diseño visual de {SITE_DOMAIN} pertenecen a {LEGAL_OWNER.name}. Queda prohibida la reproducción masiva o automatizada sin autorización escrita previa. Las marcas mencionadas (DGT, Chessnut, Millennium, Wegiel, Leap, LEGO, etc.) pertenecen a sus respectivos propietarios.
        </p>
      </div>
      </div>
    </article>
  );
}
