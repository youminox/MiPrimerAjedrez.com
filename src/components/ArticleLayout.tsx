import Link from "next/link";
import ReadingProgress from "@/components/ReadingProgress";
import AmazonProductCard from "@/components/AmazonProductCard";
import { getClusterById, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS, type ArticleCardDTO, type ArticleData } from "@/lib/types";

function slugifyId(text: string, idx: number): string {
  const base = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || `seccion-${idx + 1}`;
}

export default function ArticleLayout({
  article,
  related,
  isPublished,
}: {
  article: ArticleData;
  related: ArticleCardDTO[];
  isPublished: boolean;
}) {
  const cluster = getClusterById(article.cluster);
  const showImage = Boolean(article.type === "transactional" && article.requiresImage && article.image);

  const tocItems: { id: string; label: string }[] = [];
  if (article.comparisonTable?.rows?.length) {
    tocItems.push({ id: "tabla-comparativa", label: "Tabla comparativa rápida" });
  }
  if (article.products && article.products.length > 0) {
    tocItems.push({
      id: "modelos-analizados",
      label:
        article.type === "transactional"
          ? article.transactionalSubtype === "single-product"
            ? "Análisis del modelo y alternativas"
            : "Modelos recomendados en Amazon"
          : "Equipamiento de ajedrez recomendado",
    });
  }
  article.sections.forEach((sec, idx) => {
    tocItems.push({ id: sec.id || slugifyId(sec.heading, idx), label: sec.heading });
  });
  if (article.buyersGuide?.heading) {
    tocItems.push({ id: "guia-de-compra", label: article.buyersGuide.heading });
  }
  if (article.faqs?.length) {
    tocItems.push({ id: "preguntas-frecuentes", label: "Preguntas frecuentes" });
  }

  const canonicalUrl = `${SITE_URL}/${article.slug}/`;
  const schemaGraph: Record<string, unknown>[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
        ...(cluster
          ? [
              {
                "@type": "ListItem",
                position: 2,
                name: cluster.shortName,
                item: `${SITE_URL}/categoria/${cluster.id}/`,
              },
              { "@type": "ListItem", position: 3, name: article.title, item: canonicalUrl },
            ]
          : [{ "@type": "ListItem", position: 2, name: article.title, item: canonicalUrl }]),
      ],
    },
    {
      "@type": "Article",
      headline: article.title,
      description: article.metaDescription,
      inLanguage: "es",
      datePublished: article.publishedAt || article.releaseAt,
      dateModified: article.updatedAt || article.releaseAt,
      mainEntityOfPage: canonicalUrl,
      ...(showImage && article.image ? { image: [`${SITE_URL}${article.image}`] } : {}),
      author: {
        "@type": "Person",
        name: LEGAL_OWNER.name,
        alternateName: "Charlie Lingan",
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  ];

  if (
    article.type === "transactional" &&
    article.products &&
    article.products.length > 1 &&
    (article.transactionalSubtype === "top-ranking" ||
      article.transactionalSubtype === "product-type" ||
      article.transactionalSubtype === "brand" ||
      article.transactionalSubtype === "vs-comparison")
  ) {
    schemaGraph.push({
      "@type": "ItemList",
      name: article.title,
      itemListOrder: "https://schema.org/ItemListOrderDescending",
      numberOfItems: article.products.length,
      itemListElement: article.products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
      })),
    });
  }

  const pubSet = new Set(related.map((r) => r.slug));

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ "@context": "https://schema.org", "@graph": schemaGraph }),
        }}
      />

      <article className="pb-20">
        {/* Header Hero: 2 clean variants (with verified WebP image vs editorial typographic header) */}
        <header className="border-b border-[#261810]/10 bg-[#e8c39e]/55 py-10 sm:py-14">
          <div className="wrap max-w-5xl">
            {/* Breadcrumbs */}
            <nav aria-label="Migas de pan" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#563d2d]">
              <Link href="/" className="hover:text-[#261810] underline-offset-4 hover:underline">
                Inicio
              </Link>
              <span>/</span>
              {cluster && (
                <>
                  <Link
                    href={`/categoria/${cluster.id}/`}
                    className="hover:text-[#261810] underline-offset-4 hover:underline"
                  >
                    {cluster.shortName}
                  </Link>
                  <span>/</span>
                </>
              )}
              <span className="text-[#261810] truncate max-w-[260px] sm:max-w-md">{article.title}</span>
            </nav>

            <div className="flex flex-wrap items-center gap-2">
              {cluster && (
                <Link
                  href={`/categoria/${cluster.id}/`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#261810] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#e8c39e]"
                >
                  <span>{cluster.icon}</span>
                  <span>{cluster.shortName}</span>
                </Link>
              )}
              <span className="inline-flex rounded-full bg-white/80 px-3 py-1 font-mono text-[11px] font-extrabold uppercase text-[#261810]">
                {article.type === "transactional" && article.transactionalSubtype
                  ? SUBTYPE_LABELS[article.transactionalSubtype]
                  : "Guía Educativa de Ajedrez"}
              </span>
              <span className="inline-flex rounded-full border border-[#261810]/15 bg-[#faf3ec]/80 px-3 py-1 font-mono text-[11px] font-bold text-[#563d2d]">
                {article.readTime} · Actualizado {article.updatedAt || article.releaseAt}
              </span>
              {!isPublished && (
                <span className="inline-flex rounded-full bg-amber-900 px-3 py-1 font-mono text-[10px] font-extrabold uppercase text-amber-100">
                  Programado en bóveda ({article.releaseAt})
                </span>
              )}
            </div>

            <h1 className="mt-4 font-display text-3xl font-black leading-[1.08] tracking-tight text-[#261810] sm:text-5xl">
              {article.title}
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#3a271c]">
              {article.metaDescription}
            </p>

            {/* Affiliate Disclosure Bar */}
            <p className="mt-4 rounded-2xl border border-[#261810]/10 bg-white/75 px-4 py-2.5 text-[11px] leading-relaxed text-[#563d2d]">
              <strong>Transparencia editorial:</strong> Como Afiliado de Amazon,{" "}
              <strong>{SITE_NAME}</strong> obtiene ingresos por las compras adscritas que cumplen los requisitos aplicables sin coste extra para ti. Analizamos especificaciones FIDE, medidas reales y compatibilidad de cada producto antes de recomendarlo.{" "}
              <Link href="/aviso-afiliados-amazon/" className="font-bold text-[#261810] underline">
                Ver aviso completo
              </Link>
              .
            </p>

            {/* Optional Verified Hero Image (ONLY for the 20 selected transactional articles) */}
            {showImage && article.image && (
              <div className="mt-7 overflow-hidden rounded-[2rem] border border-[#261810]/15 bg-[#261810] shadow-lg">
                <img
                  src={article.image}
                  alt={article.imageAlt || article.title}
                  width={article.imageWidth || 840}
                  height={article.imageHeight || 560}
                  className="aspect-[3/2] w-full max-h-[460px] object-cover"
                />
              </div>
            )}

            {/* Quick Technical Spec Strip if present */}
            {article.chessSpecBadge && (
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {article.chessSpecBadge.boardOrSquareSize && (
                  <div className="rounded-2xl border border-[#e5d2bf] bg-white px-4 py-3">
                    <span className="block font-mono text-[10px] font-bold uppercase text-[#7a5e4d]">
                      Escaque / Formato
                    </span>
                    <span className="text-xs font-extrabold text-[#261810]">
                      {article.chessSpecBadge.boardOrSquareSize}
                    </span>
                  </div>
                )}
                {article.chessSpecBadge.kingHeightOrStandard && (
                  <div className="rounded-2xl border border-[#e5d2bf] bg-white px-4 py-3">
                    <span className="block font-mono text-[10px] font-bold uppercase text-[#7a5e4d]">
                      Rey / Estándar
                    </span>
                    <span className="text-xs font-extrabold text-[#261810]">
                      {article.chessSpecBadge.kingHeightOrStandard}
                    </span>
                  </div>
                )}
                {article.chessSpecBadge.levelOrAudience && (
                  <div className="rounded-2xl border border-[#e5d2bf] bg-white px-4 py-3">
                    <span className="block font-mono text-[10px] font-bold uppercase text-[#7a5e4d]">
                      Perfil / Nivel ELO
                    </span>
                    <span className="text-xs font-extrabold text-[#261810]">
                      {article.chessSpecBadge.levelOrAudience}
                    </span>
                  </div>
                )}
                {article.chessSpecBadge.techOrMaterial && (
                  <div className="rounded-2xl border border-[#e5d2bf] bg-white px-4 py-3">
                    <span className="block font-mono text-[10px] font-bold uppercase text-[#7a5e4d]">
                      Material / Tecnología
                    </span>
                    <span className="text-xs font-extrabold text-[#261810]">
                      {article.chessSpecBadge.techOrMaterial}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Main Content Grid */}
        <div className="wrap max-w-5xl mt-10 grid gap-10 lg:grid-cols-12">
          {/* Primary Column */}
          <div className="lg:col-span-8 space-y-10">
            {/* Direct Answer / Quick Verdict Box (Featured Snippets + Retention) */}
            <section className="rounded-[2rem] border border-[#c4793a]/35 bg-white p-6 sm:p-7 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#261810] text-xs font-black text-[#e8c39e]">
                  ★
                </span>
                <h2 className="font-display text-lg font-black uppercase tracking-wide text-[#261810]">
                  {article.type === "transactional" ? "Veredicto Rápido y Puntos Clave" : "Respuesta Directa"}
                </h2>
              </div>
              <p className="mt-3 text-[15px] font-medium leading-relaxed text-[#261810]">
                {article.directAnswer}
              </p>
              {article.verdictBullets && article.verdictBullets.length > 0 && (
                <ul className="mt-4 space-y-2 border-t border-[#f0e3d6] pt-4 text-sm text-[#3a271c]">
                  {article.verdictBullets.map((b) => (
                    <li key={b} className="flex gap-2.5">
                      <span className="font-black text-[#c4793a]">▸</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Mobile TOC */}
            {tocItems.length > 0 && (
              <nav aria-label="Tabla de contenidos" className="rounded-3xl border border-[#e5d2bf] bg-[#f6ebe0]/80 p-5 lg:hidden">
                <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#563d2d]">
                  En esta guía
                </p>
                <ol className="mt-2.5 space-y-1.5 text-xs font-bold text-[#261810]">
                  {tocItems.map((item, i) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="hover:text-[#c4793a] hover:underline">
                        {i + 1}. {item.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            {/* Above-the-fold Comparison Table */}
            {article.comparisonTable && article.comparisonTable.rows?.length > 0 && (
              <section id="tabla-comparativa" className="scroll-mt-24">
                <h2 className="font-display text-2xl font-black tracking-tight text-[#261810] sm:text-3xl">
                  {article.comparisonTable.caption || "Tabla Comparativa Rápida"}
                </h2>
                <div className="mpa-table-wrap mt-4 shadow-xs">
                  <table className="mpa-table">
                    <thead>
                      <tr>
                        {article.comparisonTable.headers.map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {article.comparisonTable.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className={cIdx === 0 ? "font-bold text-[#261810]" : ""}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Recommended Amazon Products Block (Present in ALL articles: transactional & informational) */}
            {article.products && article.products.length > 0 && (
              <section id="modelos-analizados" className="scroll-mt-24 space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-black tracking-tight text-[#261810] sm:text-3xl">
                    {article.type === "transactional"
                      ? article.transactionalSubtype === "single-product"
                        ? "Ficha Técnica del Modelo y Alternativas en Amazon"
                        : article.transactionalSubtype === "vs-comparison"
                          ? "Modelos Enfrentados en Amazon"
                          : "Mejores Modelos Seleccionados en Amazon"
                      : "Equipamiento de Ajedrez Recomendado para Practicar"}
                  </h2>
                  <p className="mt-1.5 text-xs text-[#563d2d]">
                    Los botones detectan automáticamente si compras desde España (Amazon.es) o Estados Unidos / Latinoamérica (Amazon.com).
                  </p>
                </div>
                <div className="space-y-5">
                  {article.products.map((prod, idx) => (
                    <AmazonProductCard
                      key={`${prod.name}-${idx}`}
                      product={prod}
                      index={article.products.length > 1 ? idx : undefined}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Editorial Sections */}
            <div className="space-y-9">
              {article.sections.map((sec, idx) => {
                const secId = sec.id || slugifyId(sec.heading, idx);
                return (
                  <section key={secId} id={secId} className="scroll-mt-24">
                    {sec.level === 3 ? (
                      <h3 className="font-display text-xl font-black tracking-tight text-[#261810] sm:text-2xl">
                        {sec.heading}
                      </h3>
                    ) : (
                      <h2 className="font-display text-2xl font-black tracking-tight text-[#261810] sm:text-3xl">
                        {sec.heading}
                      </h2>
                    )}

                    {sec.paragraphs?.map((p, pIdx) => (
                      <p key={pIdx} className="mt-3.5 text-[15px] leading-[1.75] text-[#3a271c]">
                        {p}
                      </p>
                    ))}

                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul className="mt-4 space-y-2 rounded-2xl border border-[#e5d2bf] bg-white p-5 text-sm leading-relaxed text-[#3a271c]">
                        {sec.bullets.map((b, bIdx) => (
                          <li key={bIdx} className="flex gap-2.5">
                            <span className="font-black text-[#3d6348]">✓</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {sec.callout && (
                      <div className="mt-4 rounded-2xl border-l-4 border-[#c4793a] bg-[#f6ebe0] p-4 sm:p-5">
                        <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#a6542d]">
                          {sec.callout.label}
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#261810]">
                          {sec.callout.text}
                        </p>
                      </div>
                    )}

                    {sec.table && sec.table.rows?.length > 0 && (
                      <div className="mpa-table-wrap mt-5 shadow-xs">
                        <table className="mpa-table">
                          <thead>
                            <tr>
                              {sec.table.headers.map((h) => (
                                <th key={h}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {sec.table.rows.map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className={cIdx === 0 ? "font-bold text-[#261810]" : ""}>
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>

            {/* Optional Buyers Guide */}
            {article.buyersGuide && (
              <section
                id="guia-de-compra"
                className="scroll-mt-24 rounded-[2rem] border border-[#e5d2bf] bg-white p-6 sm:p-8 shadow-xs"
              >
                <span className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#c4793a]">
                  Guía Práctica de Elección
                </span>
                <h2 className="mt-1 font-display text-2xl font-black tracking-tight text-[#261810] sm:text-3xl">
                  {article.buyersGuide.heading}
                </h2>
                {article.buyersGuide.paragraphs.map((p, idx) => (
                  <p key={idx} className="mt-3 text-[15px] leading-relaxed text-[#3a271c]">
                    {p}
                  </p>
                ))}
                {article.buyersGuide.bullets && article.buyersGuide.bullets.length > 0 && (
                  <ul className="mt-4 space-y-2 text-sm text-[#261810]">
                    {article.buyersGuide.bullets.map((b, idx) => (
                      <li key={idx} className="flex gap-2">
                        <span className="font-black text-[#c4793a]">•</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {/* Interactive CTA Bridge to Chess Academy & Selector */}
            <section className="rounded-[2rem] bg-[#261810] p-6 sm:p-8 text-[#faf3ec]">
              <p className="font-script-note text-2xl font-bold text-[#e8c39e]">
                ponlo en práctica ahora mismo
              </p>
              <h2 className="mt-1 font-display text-2xl font-black text-white">
                Entrena en el Tablero Interactivo o Encuentra tu Equipo Ideal
              </h2>
              <p className="mt-2 text-sm text-[#e5d2bf]">
                Prueba jugadas legales, resuelve ejercicios tácticos de mate y horquilla o calcula el tamaño exacto de tablero Staunton para tu mesa y presupuesto.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/entrenador/"
                  className="rounded-full bg-[#e8c39e] px-5 py-2.5 text-xs font-black text-[#261810] hover:bg-white transition-colors"
                >
                  ♟️ Abrir Tablero Interactivo
                </Link>
                <Link
                  href="/selector-de-tableros/"
                  className="rounded-full border border-white/25 px-5 py-2.5 text-xs font-extrabold text-white hover:border-[#e8c39e]"
                >
                  🎯 Selector de Tableros
                </Link>
              </div>
            </section>

            {/* FAQs Accordion */}
            {article.faqs && article.faqs.length > 0 && (
              <section id="preguntas-frecuentes" className="scroll-mt-24">
                <h2 className="font-display text-2xl font-black tracking-tight text-[#261810] sm:text-3xl">
                  Preguntas Frecuentes
                </h2>
                <div className="mt-4 space-y-3">
                  {article.faqs.map((faq) => (
                    <details
                      key={faq.question}
                      className="group rounded-2xl border border-[#e5d2bf] bg-white p-5 open:shadow-xs"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-black text-[#261810]">
                        <span>{faq.question}</span>
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f6ebe0] text-sm font-black text-[#261810] transition-transform group-open:rotate-45">
                          +
                        </span>
                      </summary>
                      <p className="mt-3 text-sm leading-relaxed text-[#563d2d]">{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* E-E-A-T Author & Editorial Verification Box */}
            <section className="rounded-3xl border border-[#e5d2bf] bg-white p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#3d6348]">
                  Revisión Editorial E-E-A-T
                </span>
                <p className="mt-1 font-display text-base font-black text-[#261810]">
                  Equipo Editorial de {SITE_NAME} · Dirigido por {LEGAL_OWNER.name}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#563d2d]">
                  Contrastamos medidas Staunton FIDE, especificaciones reales de fabricantes y teoría ajedrecística verificada para ayudar a jugadores de habla hispana.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Link
                  href="/sobre-nosotros/"
                  className="rounded-full border border-[#261810]/20 px-4 py-2 text-xs font-extrabold text-[#261810] hover:border-[#261810]"
                >
                  Metodología
                </Link>
                <Link
                  href="/carlos-eden-lingan-borja/"
                  className="rounded-full bg-[#261810] px-4 py-2 text-xs font-extrabold text-[#faf3ec] hover:bg-[#3d281c]"
                >
                  Propietario
                </Link>
              </div>
            </section>
          </div>

          {/* Sticky Sidebar (Desktop TOC + Related Published Guides) */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="lg:sticky lg:top-24 space-y-6">
              {tocItems.length > 0 && (
                <nav
                  aria-label="Índice de la guía"
                  className="hidden lg:block rounded-3xl border border-[#e5d2bf] bg-white p-5 shadow-xs"
                >
                  <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#7a5e4d]">
                    Índice de Contenidos
                  </p>
                  <ol className="mt-3 space-y-2 text-xs font-bold text-[#261810]">
                    {tocItems.map((item, i) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="block rounded-lg px-2 py-1 hover:bg-[#faf3ec] hover:text-[#c4793a] transition-colors"
                        >
                          {i + 1}. {item.label}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              {related.length > 0 && (
                <div className="rounded-3xl border border-[#e5d2bf] bg-[#f6ebe0]/75 p-5">
                  <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#563d2d]">
                    Guías Relacionadas Activas
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {related
                      .filter((r) => pubSet.has(r.slug))
                      .slice(0, 6)
                      .map((rel) => (
                        <li key={rel.slug}>
                          <Link
                            href={`/${rel.slug}/`}
                            className="block rounded-2xl border border-[#e5d2bf] bg-white p-3.5 hover:border-[#c4793a] transition-colors"
                          >
                            <span className="block font-mono text-[10px] font-extrabold uppercase text-[#c4793a]">
                              {rel.type === "transactional" && rel.transactionalSubtype
                                ? SUBTYPE_LABELS[rel.transactionalSubtype]
                                : "Guía Educativa"}
                            </span>
                            <span className="mt-1 block font-display text-xs font-black leading-snug text-[#261810]">
                              {rel.title}
                            </span>
                          </Link>
                        </li>
                      ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>
      </article>
    </>
  );
}
