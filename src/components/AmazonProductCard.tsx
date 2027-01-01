"use client";

import { useEffect, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import {
  formatFetchedAtES,
  type AmazonLiveProduct,
  type AmazonProductVariation,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface AmazonProductCardProps {
  product: ArticleProduct;
  index?: number;
  region?: AmazonStoreRegion;
  liveProduct?: AmazonLiveProduct | null;
  alternatives?: AmazonLiveProduct[];
  variations?: AmazonProductVariation[];
  loadingLive?: boolean;
}

export default function AmazonProductCard({
  product,
  index,
  region: regionProp,
  liveProduct = null,
  alternatives = [],
  variations = [],
  loadingLive = false,
}: AmazonProductCardProps) {
  const [detectedRegion, setDetectedRegion] = useState<AmazonStoreRegion>("ES");
  const [selectedVariationAsin, setSelectedVariationAsin] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (regionProp) return;
    setDetectedRegion(detectUserAmazonRegion());
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setDetectedRegion(detail);
    };
    window.addEventListener("mpa-region-change", onChange);
    return () => window.removeEventListener("mpa-region-change", onChange);
  }, [regionProp]);

  const region = regionProp || detectedRegion;
  const activeVariation =
    region === "ES" && selectedVariationAsin
      ? variations.find((v) => v.asin === selectedVariationAsin) || null
      : null;

  const effectiveImage =
    region === "ES"
      ? activeVariation?.image_url ||
        liveProduct?.image_large_url ||
        liveProduct?.image_medium_url ||
        null
      : null;

  useEffect(() => {
    setImgFailed(false);
  }, [effectiveImage]);

  const isLiveES = Boolean(region === "ES" && (liveProduct || activeVariation));
  const effectivePriceDisplay = isLiveES
    ? activeVariation?.price_display ?? liveProduct?.price_display ?? null
    : null;
  const effectiveListPriceDisplay = isLiveES
    ? activeVariation?.list_price_display ?? liveProduct?.list_price_display ?? null
    : null;
  const effectiveSavingsPct = isLiveES
    ? activeVariation?.savings_percentage ?? liveProduct?.savings_percentage ?? null
    : null;
  const effectiveInStock = isLiveES
    ? activeVariation
      ? activeVariation.in_stock
      : Boolean(liveProduct?.in_stock)
    : false;
  const effectiveOutOfStock = isLiveES
    ? activeVariation
      ? activeVariation.is_out_of_stock
      : Boolean(liveProduct?.is_out_of_stock)
    : false;
  const effectiveUrl = isLiveES
    ? activeVariation?.detail_page_url || liveProduct?.detail_page_url || null
    : null;
  const fetchedAtFormatted =
    isLiveES && effectivePriceDisplay ? formatFetchedAtES(liveProduct?.fetched_at) : null;

  const showLivePriceBlock = Boolean(isLiveES && effectivePriceDisplay && !effectiveOutOfStock);
  const showDiscount = Boolean(
    showLivePriceBlock &&
      effectiveSavingsPct !== null &&
      effectiveSavingsPct > 0
  );
  const showListPrice = Boolean(
    showLivePriceBlock &&
      effectiveListPriceDisplay &&
      effectiveListPriceDisplay !== effectivePriceDisplay
  );

  const visibleAlternatives =
    region === "ES" && effectiveOutOfStock
      ? alternatives.filter((alt) => alt.in_stock && !alt.is_out_of_stock).slice(0, 3)
      : [];

  return (
    <article className="mpa-card rounded-3xl border border-[#e5d2bf] bg-white p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {/* White-framed HD Product Photo (shown in ES when live image is available, clean fallback otherwise) */}
        {region === "ES" && (effectiveImage || loadingLive) && (
          <div className="shrink-0 sm:w-44">
            <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl border border-[#e5d2bf] bg-white p-3">
              {effectiveImage && !imgFailed ? (
                <img
                  src={effectiveImage}
                  alt={product.name}
                  loading="lazy"
                  onError={() => setImgFailed(true)}
                  className="max-h-full max-w-full object-contain transition-transform duration-300 hover:scale-105"
                />
              ) : loadingLive ? (
                <div className="h-24 w-24 animate-pulse rounded-xl bg-[#faf3ec]" />
              ) : (
                <div className="flex flex-col items-center justify-center text-center text-[#8a5d41]">
                  <span className="text-3xl" aria-hidden="true">
                    ♞
                  </span>
                  <span className="mt-1 font-mono text-[10px] font-bold uppercase">
                    Amazon.es
                  </span>
                </div>
              )}
              {showDiscount && (
                <span className="absolute left-2 top-2 rounded-full bg-emerald-600 px-2.5 py-0.5 font-mono text-[11px] font-black text-white shadow-xs">
                  -{effectiveSavingsPct}%
                </span>
              )}
            </div>
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {typeof index === "number" && (
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#261810] font-mono text-xs font-extrabold text-[#e8c39e]">
                    #{index + 1}
                  </span>
                )}
                {product.badge && (
                  <span className="inline-flex rounded-full bg-[#e8c39e]/65 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#261810]">
                    {product.badge}
                  </span>
                )}
                {showLivePriceBlock && effectiveInStock && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-emerald-800">
                    ✓ En stock
                  </span>
                )}
              </div>

              <h3 className="mt-2.5 font-display text-xl font-black tracking-tight text-[#261810]">
                {product.name}
              </h3>
              <p className="mt-1 text-xs font-semibold text-[#3d6348]">
                Ideal para: <span className="text-[#261810]">{product.bestFor}</span>
              </p>

              {/* Strict Hybrid Mode Live Pricing Block (ES + live + price_display ONLY) */}
              {showLivePriceBlock && (
                <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
                  <span className="font-display text-2xl font-black tracking-tight text-[#261810]">
                    {effectivePriceDisplay}
                  </span>
                  {showListPrice && (
                    <span className="font-mono text-xs font-semibold text-[#7a5e4d] line-through">
                      {effectiveListPriceDisplay}
                    </span>
                  )}
                  {showDiscount && (
                    <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[11px] font-extrabold text-white">
                      -{effectiveSavingsPct}%
                    </span>
                  )}
                </div>
              )}
            </div>

            <AmazonButton
              queryES={product.queryES}
              queryUS={product.queryUS}
              asinES={product.asinES}
              asinUS={product.asinUS}
              liveUrl={effectiveUrl}
              livePrice={effectivePriceDisplay}
              isLiveES={isLiveES}
              outOfStock={effectiveOutOfStock}
              regionOverride={region}
            />
          </div>

          {/* Interactive GetVariations Selector (ES only when variations.length > 1) */}
          {region === "ES" && variations.length > 1 && (
            <div className="mt-4 rounded-2xl border border-[#e5d2bf] bg-[#faf3ec]/70 p-3">
              <p className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#563d2d]">
                Versiones disponibles en Amazon España:
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {variations.slice(0, 8).map((v) => {
                  const isSelected = activeVariation?.asin === v.asin;
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() =>
                        setSelectedVariationAsin((prev) => (prev === v.asin ? null : v.asin))
                      }
                      className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#261810] text-[#e8c39e]"
                          : "border border-[#e5d2bf] bg-white text-[#261810] hover:border-[#c4793a]"
                      }`}
                    >
                      <span>{v.label}</span>
                      {v.price_display && !v.is_out_of_stock && (
                        <span className="ml-1.5 font-mono opacity-85">· {v.price_display}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Out-of-stock Amber Alert + Automatic In-Stock Alternatives via SearchItems */}
          {region === "ES" && effectiveOutOfStock && (
            <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4">
              <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
                ⚠ Temporalmente sin stock en Amazon España
              </p>
              <p className="mt-1 text-xs text-amber-950">
                Este modelo figura agotado en este momento en Amazon.es.
                {visibleAlternatives.length > 0
                  ? " Aquí tienes alternativas equivalentes disponibles ahora mismo en stock:"
                  : " Puedes comprobar disponibilidad actualizada o modelos similares en Amazon."}
              </p>

              {visibleAlternatives.length > 0 && (
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {visibleAlternatives.map((alt) => (
                    <a
                      key={alt.asin}
                      href={alt.detail_page_url || "#"}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="flex items-center gap-3 rounded-xl border border-amber-200 bg-white p-2.5 hover:border-[#c4793a] transition-colors"
                    >
                      {alt.image_medium_url || alt.image_large_url ? (
                        <img
                          src={alt.image_medium_url || alt.image_large_url || ""}
                          alt={alt.title || "Alternativa en stock"}
                          loading="lazy"
                          className="h-12 w-12 shrink-0 rounded-lg border border-[#f0e1d3] bg-white object-contain p-1"
                        />
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-[11px] font-bold leading-snug text-[#261810]">
                          {alt.title || alt.asin}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          {alt.price_display && (
                            <span className="font-mono text-xs font-black text-[#261810]">
                              {alt.price_display}
                            </span>
                          )}
                          <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-emerald-800">
                            ✓ En stock
                          </span>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {(product.sizeOrFormat || product.materialOrTech || product.levelOrStandard) && (
        <div className="mt-4 grid gap-2 rounded-2xl bg-[#faf3ec] p-3.5 sm:grid-cols-3">
          {product.sizeOrFormat && (
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#7a5e4d]">
                Medidas / Formato
              </span>
              <span className="text-xs font-bold text-[#261810]">{product.sizeOrFormat}</span>
            </div>
          )}
          {product.materialOrTech && (
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#7a5e4d]">
                Material / Tecnología
              </span>
              <span className="text-xs font-bold text-[#261810]">{product.materialOrTech}</span>
            </div>
          )}
          {product.levelOrStandard && (
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#7a5e4d]">
                Estándar / Nivel
              </span>
              <span className="text-xs font-bold text-[#261810]">{product.levelOrStandard}</span>
            </div>
          )}
        </div>
      )}

      <p className="mt-4 text-sm leading-relaxed text-[#3d291f]">{product.analysis}</p>

      {product.keySpecs && product.keySpecs.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {product.keySpecs.map((spec) => (
            <span
              key={spec}
              className="rounded-full border border-[#e5d2bf] bg-[#faf3ec] px-3 py-1 font-mono text-[11px] font-semibold text-[#563d2d]"
            >
              {spec}
            </span>
          ))}
        </div>
      )}

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-900/10 bg-emerald-50/70 p-3.5">
          <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-emerald-900">
            ✓ Puntos Fuertes
          </p>
          <ul className="mt-2 space-y-1.5 text-xs text-emerald-950">
            {product.pros.map((pro) => (
              <li key={pro} className="flex gap-2">
                <span className="font-bold text-emerald-700">+</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-amber-900/10 bg-amber-50/70 p-3.5">
          <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
            ✕ A Tener en Cuenta
          </p>
          <ul className="mt-2 space-y-1.5 text-xs text-amber-950">
            {product.cons.map((con) => (
              <li key={con} className="flex gap-2">
                <span className="font-bold text-amber-700">−</span>
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#f0e1d3] pt-4">
        <span className="text-[11px] text-[#7a5e4d]">
          {fetchedAtFormatted
            ? `Precio y disponibilidad en Amazon.es actualizados el ${fetchedAtFormatted} (CET). Sujetos a cambios.`
            : "Enlace de afiliado Amazon con detección automática España / USA-Latam"}
        </span>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={product.asinES}
          asinUS={product.asinUS}
          liveUrl={effectiveUrl}
          livePrice={effectivePriceDisplay}
          isLiveES={isLiveES}
          outOfStock={effectiveOutOfStock}
          regionOverride={region}
          compact
        />
      </div>
    </article>
  );
}
