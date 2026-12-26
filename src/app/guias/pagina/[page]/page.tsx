import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { ITEMS_PER_HUB_PAGE, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  const num = parseInt(page, 10) || 1;
  return {
    title: `Todas las Guías de Ajedrez — Página ${num}`,
    description: `Página ${num} del archivo de guías educativas y comparativas de ajedrez.`,
    alternates: { canonical: `${SITE_URL}/guias/pagina/${num}/` },
  };
}

export default async function GuiasPaginatedPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const num = parseInt(page, 10);
  const articles = getPublishedArticleIndex().sort((a, b) => {
    if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });
  const totalPages = Math.max(1, Math.ceil(articles.length / ITEMS_PER_HUB_PAGE));
  if (!Number.isFinite(num) || num < 1 || num > totalPages) notFound();

  return (
    <ClusterHubView
      title="Todas las Guías y Comparativas de Ajedrez"
      subtitle="Explora nuestros análisis de tableros electrónicos, madera Staunton, relojes digitales FIDE, libros y guías educativas sobre aperturas, táctica y finales."
      badge="Archivo Editorial Activo"
      articles={articles}
      currentPage={num}
      basePath="/guias"
    />
  );
}
