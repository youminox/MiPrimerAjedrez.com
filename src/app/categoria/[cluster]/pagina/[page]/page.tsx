import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { getClusterById, ITEMS_PER_HUB_PAGE, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string; page: string }>;
}): Promise<Metadata> {
  const { cluster, page } = await params;
  const meta = getClusterById(cluster);
  const num = parseInt(page, 10) || 1;
  if (!meta) return {};
  return {
    title: `${meta.seoTitle} — Página ${num}`,
    description: meta.seoDescription,
    alternates: { canonical: `${SITE_URL}/categoria/${meta.id}/pagina/${num}/` },
    robots: { index: true, follow: true },
  };
}

export default async function ClusterPaginatedPage({
  params,
}: {
  params: Promise<{ cluster: string; page: string }>;
}) {
  const { cluster, page } = await params;
  const meta = getClusterById(cluster);
  if (!meta) notFound();

  const num = parseInt(page, 10);
  const articles = getPublishedArticlesByCluster(meta.id);
  const totalPages = Math.max(1, Math.ceil(articles.length / ITEMS_PER_HUB_PAGE));
  if (!Number.isFinite(num) || num < 1 || num > totalPages) notFound();

  return (
    <ClusterHubView
      title={meta.name}
      subtitle={meta.description}
      badge={`${meta.icon} ${meta.badge}`}
      articles={articles}
      currentPage={num}
      basePath={`/categoria/${meta.id}`}
    />
  );
}
