import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Política de Privacidad — ${SITE_DOMAIN}`,
  description: `Política de privacidad, protección de datos y uso de cookies en ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <article className="py-12 sm:py-16">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-3xl border border-[#e5d2bf] bg-white p-5 sm:p-10 text-sm sm:text-[15px] leading-relaxed text-[#3a271c] break-words">
        <h1 className="font-display text-3xl font-black text-[#261810] sm:text-4xl">
          Política de Privacidad
        </h1>
        <p>
          La presente Política de Privacidad describe cómo <strong>{SITE_DOMAIN}</strong>, sitio web propiedad de <strong>{LEGAL_OWNER.name}</strong>, domiciliado en {LEGAL_OWNER.address} y con correo electrónico de contacto{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c4793a] underline">
            {LEGAL_OWNER.email}
          </a>
          , trata la información cuando navegas por nuestra plataforma.
        </p>
        <h2 className="font-display text-xl font-black text-[#261810]">1. Datos recopilados</h2>
        <p>
          Puedes utilizar el tablero interactivo, los ejercicios de ajedrez, el selector de tableros y leer todas nuestras guías sin registrarte ni entregar datos personales. Únicamente almacenamos preferencias técnicas locales en tu navegador (como la tienda Amazon seleccionada ES o US/Latam en <code>localStorage</code>) y los mensajes que envíes voluntariamente en el chat online para ofrecerte respuesta.
        </p>
        <h2 className="font-display text-xl font-black text-[#261810]">2. Publicidad (Google AdSense) y Enlaces de Terceros (Amazon)</h2>
        <p>
          Este sitio utiliza Google AdSense para mostrar anuncios relevantes y enlaces del Programa de Afiliados de Amazon. Google y sus socios pueden utilizar cookies para mostrar anuncios basados en visitas anteriores a este u otros sitios web. Puedes gestionar o inhabilitar la publicidad personalizada desde la configuración de anuncios de Google.
        </p>
        <h2 className="font-display text-xl font-black text-[#261810]">3. Derechos del usuario y contacto</h2>
        <p>
          Puedes solicitar el acceso, rectificación o eliminación de cualquier consulta enviada por correo o chat escribiendo directamente a{" "}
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
