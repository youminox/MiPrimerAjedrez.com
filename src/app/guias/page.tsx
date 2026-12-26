import type { Metadata } from "next";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Todas las Guías y Comparativas de Ajedrez Publicadas",
  description: `Explora el archivo completo de reseñas de tableros, relojes FIDE, libros y guías de reglas, aperturas, táctica y finales activas hoy en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default function GuiasPage() {
  const articles = getPublishedArticleIndex().sort((a, b) => {
    if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });

  return (
    <ClusterHubView
      title="Todas las Guías y Comparativas de Ajedrez"
      subtitle="Explora nuestros análisis de tableros electrónicos, madera Staunton, relojes digitales FIDE, libros y guías educativas sobre aperturas, táctica y finales."
      badge="Archivo Editorial Activo"
      articles={articles}
      currentPage={1}
      basePath="/guias"
    />
  );
}
