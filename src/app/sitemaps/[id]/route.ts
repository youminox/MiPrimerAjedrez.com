import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, LAUNCH_DATE_ISO, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

function renderUrlSet(urls: { loc: string; lastmod: string; changefreq: string; priority: string }[]) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const published = getPublishedArticleIndex();
  const latestDate =
    published
      .map((a) => a.releaseAt)
      .filter(Boolean)
      .sort()
      .pop() || LAUNCH_DATE_ISO;

  if (id === "pages.xml") {
    const corePages = [
      { loc: `${SITE_URL}/`, lastmod: latestDate, changefreq: "daily", priority: "1.0" },
      { loc: `${SITE_URL}/entrenador/`, lastmod: LAUNCH_DATE_ISO, changefreq: "weekly", priority: "0.95" },
      { loc: `${SITE_URL}/selector-de-tableros/`, lastmod: LAUNCH_DATE_ISO, changefreq: "weekly", priority: "0.95" },
      { loc: `${SITE_URL}/guias/`, lastmod: latestDate, changefreq: "daily", priority: "0.85" },
      { loc: `${SITE_URL}/mapa-del-sitio/`, lastmod: latestDate, changefreq: "daily", priority: "0.7" },
      { loc: `${SITE_URL}/carlos-eden-lingan-borja/`, lastmod: LAUNCH_DATE_ISO, changefreq: "monthly", priority: "0.75" },
      { loc: `${SITE_URL}/sobre-nosotros/`, lastmod: LAUNCH_DATE_ISO, changefreq: "monthly", priority: "0.6" },
      { loc: `${SITE_URL}/aviso-afiliados-amazon/`, lastmod: LAUNCH_DATE_ISO, changefreq: "monthly", priority: "0.4" },
      { loc: `${SITE_URL}/politica-de-privacidad/`, lastmod: LAUNCH_DATE_ISO, changefreq: "monthly", priority: "0.3" },
      { loc: `${SITE_URL}/terminos-y-condiciones/`, lastmod: LAUNCH_DATE_ISO, changefreq: "monthly", priority: "0.3" },
      { loc: `${SITE_URL}/aviso-legal/`, lastmod: LAUNCH_DATE_ISO, changefreq: "monthly", priority: "0.3" },
      ...CLUSTERS.map((c) => {
        const clusterLatest =
          published
            .filter((a) => a.cluster === c.id)
            .map((a) => a.releaseAt)
            .sort()
            .pop() || LAUNCH_DATE_ISO;
        return {
          loc: `${SITE_URL}/categoria/${c.id}/`,
          lastmod: clusterLatest,
          changefreq: "daily",
          priority: "0.85",
        };
      }),
    ];

    return new Response(renderUrlSet(corePages), {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
      },
    });
  }

  if (id === "transaccionales.xml") {
    const items = published
      .filter((a) => a.type === "transactional")
      .map((a) => ({
        loc: `${SITE_URL}/${a.slug}/`,
        lastmod: a.updatedAt || a.releaseAt || LAUNCH_DATE_ISO,
        changefreq: "weekly",
        priority: a.requiresImage ? "0.9" : "0.8",
      }));

    return new Response(renderUrlSet(items), {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
      },
    });
  }

  if (id === "informativos.xml") {
    const items = published
      .filter((a) => a.type === "informational")
      .map((a) => ({
        loc: `${SITE_URL}/${a.slug}/`,
        lastmod: a.updatedAt || a.releaseAt || LAUNCH_DATE_ISO,
        changefreq: "weekly",
        priority: "0.75",
      }));

    return new Response(renderUrlSet(items), {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
      },
    });
  }

  return new Response("Not Found", { status: 404 });
}
