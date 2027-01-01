"use client";

import { useEffect, useMemo, useState } from "react";
import type { ArticleProduct, TransactionalSubtype } from "@/lib/types";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonSearchAlternatives,
  fetchAmazonVariations,
  formatFetchedAtES,
  pickBestLiveItem,
  type AmazonLiveProduct,
  type AmazonProductVariation,
} from "@/lib/amazon-creators-client";
import AmazonProductCard from "@/components/AmazonProductCard";
import AmazonButton from "@/components/AmazonButton";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  articleType: "transactional" | "informational";
  transactionalSubtype: TransactionalSubtype | null;
}

export default function AmazonLiveComparisonBlock({
  products,
  articleType,
  transactionalSubtype,
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [loadingLive, setLoadingLive] = useState(false);
  const [liveByIdx, setLiveByIdx] = useState<Record<number, AmazonLiveProduct>>({});
  const [altsByIdx, setAltsByIdx] = useState<Record<number, AmazonLiveProduct[]>>({});
  const [varsByIdx, setVarsByIdx] = useState<Record<number, AmazonProductVariation[]>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setRegion(detail);
    };
    window.addEventListener("mpa-region-change", onChange);
    return () => window.removeEventListener("mpa-region-change", onChange);
  }, []);

  useEffect(() => {
    if (region !== "ES" || products.length === 0) {
      setLoadingLive(false);
      return;
    }

    let cancelled = false;
    setLoadingLive(true);

    const asins = products.map((p) => p.asinES).filter(Boolean) as string[];
    const searchQueries = products
      .filter((p) => !p.asinES && p.queryES)
      .map((p) => p.queryES);
    const firstAsin = asins[0] || null;

    (async () => {
      const bundle = await fetchAmazonBundle({
        asins,
        searchQueries,
        variationAsin: firstAsin,
        country: "ES",
      });
      if (cancelled) return;

      const resolvedLive: Record<number, AmazonLiveProduct> = {};
      const resolvedAlts: Record<number, AmazonLiveProduct[]> = {};
      const resolvedVars: Record<number, AmazonProductVariation[]> = {};

      if (firstAsin && bundle.variations.length > 1) {
        const firstIdx = products.findIndex(
          (p) => p.asinES && p.asinES.toUpperCase() === firstAsin.toUpperCase()
        );
        if (firstIdx >= 0) resolvedVars[firstIdx] = bundle.variations;
      }

      const oosFollowups: Promise<void>[] = [];

      products.forEach((prod, idx) => {
        const asinKey = prod.asinES?.trim().toUpperCase();
        if (asinKey && bundle.items[asinKey]) {
          const item = bundle.items[asinKey];
          resolvedLive[idx] = item;
          if (item.is_out_of_stock && prod.queryES) {
            oosFollowups.push(
              fetchAmazonSearchAlternatives(prod.queryES, item.asin).then((alts) => {
                if (!cancelled && alts.length > 0) {
                  setAltsByIdx((prev) => ({ ...prev, [idx]: alts }));
                }
              })
            );
          }
        } else if (prod.queryES) {
          const results = bundle.searches[prod.queryES.trim()] || [];
          const best = pickBestLiveItem(results);
          if (best) {
            resolvedLive[idx] = best;
            const alts = results.filter(
              (r) => r.asin !== best.asin && r.in_stock && !r.is_out_of_stock
            );
            if (alts.length > 0) resolvedAlts[idx] = alts;
          }
        }
      });

      setLiveByIdx(resolvedLive);
      setAltsByIdx(resolvedAlts);
      setVarsByIdx(resolvedVars);
      setLoadingLive(false);

      // Fetch variations for top resolved product(s) that weren't fetched in initial bundle
      const varTargets = Object.entries(resolvedLive)
        .slice(0, 2)
        .filter(([idxStr, item]) => item?.asin && !resolvedVars[Number(idxStr)]);

      for (const [idxStr, item] of varTargets) {
        const idx = Number(idxStr);
        fetchAmazonVariations(item.asin).then((vRes) => {
          if (!cancelled && vRes.variations.length > 1) {
            setVarsByIdx((prev) => ({ ...prev, [idx]: vRes.variations }));
          }
        });
      }

      if (oosFollowups.length > 0) {
        await Promise.all(oosFollowups);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [region, products]);

  const anyLiveWithPriceES = useMemo(() => {
    if (region !== "ES") return false;
    return Object.values(liveByIdx).some((item) => Boolean(item?.price_display));
  }, [region, liveByIdx]);

  const latestFetchedFormatted = useMemo(() => {
    if (region !== "ES") return null;
    const timestamps = Object.values(liveByIdx)
      .filter((i) => Boolean(i?.price_display && i?.fetched_at))
      .map((i) => i.fetched_at)
      .sort()
      .reverse();
    return timestamps[0] ? formatFetchedAtES(timestamps[0]) : null;
  }, [region, liveByIdx]);

  const heading =
    articleType === "transactional"
      ? transactionalSubtype === "single-product"
        ? "Ficha Técnica del Modelo y Alternativas en Amazon"
        : transactionalSubtype === "vs-comparison"
          ? "Modelos Enfrentados en Amazon"
          : "Mejores Modelos Seleccionados en Amazon"
      : "Equipamiento de Ajedrez Recomendado para Practicar";

  return (
    <section id="modelos-analizados" className="scroll-mt-24 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-black tracking-tight text-[#261810] sm:text-3xl">
            {heading}
          </h2>
          <p className="mt-1.5 text-xs text-[#563d2d]">
            {region === "ES"
              ? "Datos verificados para Amazon España (EUR) con detección automática de tienda España / USA-Latam."
              : "Tienda Amazon USA / Latinoamérica activa. Pulsa en cada modelo para consultar precio y disponibilidad actualizados."}
          </p>
        </div>

        {products.length > 1 && (
          <div
            className="inline-flex shrink-0 items-center self-start rounded-full border border-[#e5d2bf] bg-[#f6ebe0] p-1 text-xs font-bold"
            role="tablist"
            aria-label="Modo de visualización de productos"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
              className={`rounded-full px-3.5 py-1.5 transition-colors cursor-pointer ${
                viewMode === "cards"
                  ? "bg-[#261810] text-[#faf3ec]"
                  : "text-[#563d2d] hover:text-[#261810]"
              }`}
            >
              ▦ Tarjetas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={`rounded-full px-3.5 py-1.5 transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-[#261810] text-[#faf3ec]"
                  : "text-[#563d2d] hover:text-[#261810]"
              }`}
            >
              ▤ Tabla Comparativa
            </button>
          </div>
        )}
      </div>

      {viewMode === "table" && products.length > 1 ? (
        <div className="space-y-3">
          <div className="mpa-table-wrap shadow-xs">
            <table className="mpa-table">
              <thead>
                <tr>
                  <th>Modelo</th>
                  <th>Ideal para</th>
                  <th>Especificaciones</th>
                  {anyLiveWithPriceES && <th>Precio Amazon.es</th>}
                  <th>Ver oferta</th>
                </tr>
              </thead>
              <tbody>
                {products.map((prod, idx) => {
                  const live = region === "ES" ? liveByIdx[idx] || null : null;
                  const imgUrl = live?.image_medium_url || live?.image_large_url || null;
                  const isLiveES = Boolean(region === "ES" && live);
                  const showPrice = Boolean(
                    isLiveES && live?.price_display && !live?.is_out_of_stock
                  );

                  return (
                    <tr key={`${prod.name}-${idx}`}>
                      <td className="min-w-[210px]">
                        <div className="flex items-center gap-3">
                          {region === "ES" && imgUrl && (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#e5d2bf] bg-white p-1.5">
                              <img
                                src={imgUrl}
                                alt={prod.name}
                                loading="lazy"
                                className="max-h-full max-w-full object-contain"
                              />
                            </div>
                          )}
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono text-[10px] font-black text-[#c4793a]">
                                #{idx + 1}
                              </span>
                              {prod.badge && (
                                <span className="rounded-full bg-[#e8c39e]/60 px-2 py-0.5 text-[10px] font-extrabold text-[#261810]">
                                  {prod.badge}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 font-display text-sm font-black leading-snug text-[#261810]">
                              {prod.name}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="text-xs text-[#3a271c]">{prod.bestFor}</td>
                      <td className="text-xs text-[#563d2d]">
                        {[prod.sizeOrFormat, prod.materialOrTech, prod.levelOrStandard]
                          .filter(Boolean)
                          .join(" · ") || prod.keySpecs.slice(0, 2).join(" · ")}
                      </td>
                      {anyLiveWithPriceES && (
                        <td className="whitespace-nowrap">
                          {showPrice && live ? (
                            <div>
                              <div className="flex items-baseline gap-1.5">
                                <span className="font-display text-base font-black text-[#261810]">
                                  {live.price_display}
                                </span>
                                {live.savings_percentage && live.savings_percentage > 0 ? (
                                  <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-white">
                                    -{live.savings_percentage}%
                                  </span>
                                ) : null}
                              </div>
                              {live.list_price_display &&
                                live.list_price_display !== live.price_display && (
                                  <span className="block font-mono text-[10px] text-[#7a5e4d] line-through">
                                    {live.list_price_display}
                                  </span>
                                )}
                              {live.in_stock && (
                                <span className="mt-0.5 inline-block font-mono text-[10px] font-bold text-emerald-700">
                                  ✓ En stock
                                </span>
                              )}
                            </div>
                          ) : live?.is_out_of_stock ? (
                            <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-extrabold text-amber-900">
                              Sin stock
                            </span>
                          ) : (
                            <span className="text-[11px] text-[#7a5e4d]">Consultar en Amazon</span>
                          )}
                        </td>
                      )}
                      <td className="whitespace-nowrap">
                        <AmazonButton
                          queryES={prod.queryES}
                          queryUS={prod.queryUS}
                          asinES={prod.asinES}
                          asinUS={prod.asinUS}
                          liveUrl={live?.detail_page_url}
                          livePrice={live?.price_display}
                          isLiveES={isLiveES}
                          outOfStock={Boolean(live?.is_out_of_stock)}
                          regionOverride={region}
                          compact
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {latestFetchedFormatted && (
            <p className="text-[11px] text-[#7a5e4d]">
              Precios y disponibilidad de Amazon.es actualizados el {latestFetchedFormatted} (CET).
              Los precios y la disponibilidad están sujetos a cambios en Amazon.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {products.map((prod, idx) => (
            <AmazonProductCard
              key={`${prod.name}-${idx}`}
              product={prod}
              index={products.length > 1 ? idx : undefined}
              region={region}
              liveProduct={region === "ES" ? liveByIdx[idx] || null : null}
              alternatives={region === "ES" ? altsByIdx[idx] || [] : []}
              variations={region === "ES" ? varsByIdx[idx] || [] : []}
              loadingLive={region === "ES" && loadingLive && !liveByIdx[idx]}
            />
          ))}
        </div>
      )}
    </section>
  );
}
