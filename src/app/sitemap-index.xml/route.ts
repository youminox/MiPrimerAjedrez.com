import { getPublishedArticleIndex } from "@/lib/articles";
import { LAUNCH_DATE_ISO, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

function maxDate(dates: string[]): string {
  const valid = dates.filter(Boolean).sort();
  return valid.length > 0 ? valid[valid.length - 1] : LAUNCH_DATE_ISO;
}

export async function GET() {
  const published = getPublishedArticleIndex();
  const trans = published.filter((a) => a.type === "transactional");
  const info = published.filter((a) => a.type === "informational");

  const entries = [
    { loc: `${SITE_URL}/sitemaps/pages.xml`, lastmod: maxDate(published.map((a) => a.releaseAt)) },
    { loc: `${SITE_URL}/sitemaps/transaccionales.xml`, lastmod: maxDate(trans.map((a) => a.releaseAt)) },
    { loc: `${SITE_URL}/sitemaps/informativos.xml`, lastmod: maxDate(info.map((a) => a.releaseAt)) },
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `  <sitemap>\n    <loc>${e.loc}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n  </sitemap>`).join("\n")}
</sitemapindex>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
