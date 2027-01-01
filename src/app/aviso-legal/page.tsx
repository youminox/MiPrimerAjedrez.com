import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto — ${SITE_DOMAIN}`,
  description: `Datos legales del titular ${LEGAL_OWNER.name} y vías oficiales de contacto de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <article className="py-12 sm:py-16">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-3xl border border-[#e5d2bf] bg-white p-5 sm:p-10 text-sm sm:text-[15px] leading-relaxed text-[#3a271c] break-words">
        <h1 className="font-display text-3xl font-black text-[#261810] sm:text-4xl">
          Aviso Legal y Contacto
        </h1>
        <p>
          En cumplimiento de la normativa vigente de transparencia digital y servicios de la sociedad de la información, se informa que el sitio web <strong>{SITE_DOMAIN}</strong> es propiedad de:
        </p>
        <ul className="space-y-2 rounded-2xl border border-[#e5d2bf] bg-[#faf3ec] p-5 text-sm text-[#261810]">
          <li><strong>Titular y Propietario Legal:</strong> {LEGAL_OWNER.name}</li>
          <li><strong>Domicilio:</strong> {LEGAL_OWNER.address}</li>
          <li>
            <strong>Correo Electrónico:</strong>{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c4793a] underline">
              {LEGAL_OWNER.email}
            </a>
          </li>
          <li><strong>Dominio:</strong> {SITE_DOMAIN}</li>
        </ul>
        <p>
          Para consultas editoriales, solicitudes de corrección de datos técnicos o contacto comercial, escríbenos a{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c4793a] underline">
            {LEGAL_OWNER.email}
          </a>{" "}
          o consulta la{" "}
          <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#261810] underline">
            página oficial del propietario
          </Link>
          .
        </p>
      </div>
      </div>
    </article>
  );
}
