import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon — ${SITE_DOMAIN}`,
  description: `Divulgación oficial del Programa de Afiliados de Amazon en ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <article className="py-12 sm:py-16">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-3xl border border-[#e5d2bf] bg-white p-5 sm:p-10 text-sm sm:text-[15px] leading-relaxed text-[#3a271c] break-words">
        <h1 className="font-display text-3xl font-black text-[#261810] sm:text-4xl">
          Aviso de Afiliados de Amazon
        </h1>
        <p className="font-semibold text-[#261810]">
          En calidad de Afiliado de Amazon, {SITE_DOMAIN} (propiedad de {LEGAL_OWNER.name}) obtiene ingresos por las compras adscritas que cumplen los requisitos aplicables.
        </p>
        <p>
          <strong>{SITE_DOMAIN}</strong> participa en el Programa de Afiliados de Amazon Services LLC y Amazon EU S.à r.l., programas de publicidad para afiliados diseñados para ofrecer a los sitios web un modo de obtener comisiones por publicidad mediante la creación de enlaces hacia <strong>Amazon.es</strong> (identificador de seguimiento <code>charlielingan-21</code>) y <strong>Amazon.com</strong> (identificador de seguimiento <code>charlielingan-20</code>).
        </p>
        <p>
          El uso de estos enlaces de afiliado <strong>nunca supone ningún coste adicional</strong> para el comprador: el precio del producto en Amazon es exactamente el mismo que si accedieras directamente. Todas las recomendaciones y comparativas se redactan con criterio técnico independiente.
        </p>
        <p>
          Los precios y la disponibilidad de los productos mostrados pueden variar con el tiempo en Amazon; la información definitiva aplicable a cada compra es la que figura en el sitio web de Amazon en el momento de realizar el pedido. Amazon y el logotipo de Amazon son marcas comerciales de Amazon.com, Inc. o de sus sociedades filiales.
        </p>
        <p>
          Titular: <strong>{LEGAL_OWNER.name}</strong>, domiciliado en {LEGAL_OWNER.address}. Contacto:{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c4793a] underline">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>
      </div>
      </div>
    </article>
  );
}
