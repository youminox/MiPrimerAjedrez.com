"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import {
  fetchAmazonBundle,
  formatFetchedAtES,
  pickBestLiveItem,
  type AmazonLiveProduct,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface ShowcaseItem {
  id: string;
  name: string;
  badge: string;
  categoryLabel: string;
  bestFor: string;
  specs: string;
  queryES: string;
  queryUS: string;
  reviewSlug: string;
  fallbackHref: string;
}

const FLAGSHIP_CHESS_PRODUCTS: ShowcaseItem[] = [
  {
    id: "chessnut-air",
    name: "Chessnut Air (Smart Board RFID)",
    badge: "Top Smart Board",
    categoryLabel: "Electrónico Bluetooth",
    bestFor: "Jugar en Chess.com y Lichess sobre piezas físicas con LEDs",
    specs: "Reconocimiento RFID individual · Madera compacta · App iOS/Android/PC",
    queryES: "Chessnut Air tablero ajedrez electronico",
    queryUS: "Chessnut Air electronic chess board",
    reviewSlug: "chessnut-air-analisis-opiniones",
    fallbackHref: "/categoria/tableros-electronicos/",
  },
  {
    id: "wegiel-ambassador",
    name: "Wegiel Ambassador 54 cm",
    badge: "Top Madera Staunton",
    categoryLabel: "Artesanía Europea",
    bestFor: "Salón, regalo premium y partidas clásicas en madera noble",
    specs: "Haya y abedul pirograbado · Rey 110 mm · Interior con fieltro",
    queryES: "Wegiel Ambassador ajedrez madera 54 cm",
    queryUS: "Wegiel Ambassador wooden chess set",
    reviewSlug: "wegiel-ambassador-54-cm-analisis",
    fallbackHref: "/categoria/ajedrez-de-madera/",
  },
  {
    id: "dgt-2500",
    name: "DGT 2500 Reloj Oficial FIDE",
    badge: "Homologado FIDE",
    categoryLabel: "Reloj de Torneo",
    bestFor: "Torneos oficiales, clubes y partidas con incremento Fischer",
    specs: "Aprobado por la FIDE · Modos Bonus y Delay · Pantalla de alto contraste",
    queryES: "DGT 2500 reloj ajedrez digital FIDE",
    queryUS: "DGT 2500 official FIDE chess clock",
    reviewSlug: "relojes-ajedrez-oficiales-homologados-fide",
    fallbackHref: "/categoria/relojes-de-ajedrez/",
  },
  {
    id: "amerous-15",
    name: "Amerous Magnético Madera 15\"",
    badge: "Top Calidad-Precio",
    categoryLabel: "Hogar y Viaje",
    bestFor: "Primer tablero de madera serio para casa, escritorio y escapadas",
    specs: "38×38 cm plegable · Imanes ocultos · Incluye 2 damas extra",
    queryES: "Amerous ajedrez magnetico madera 15 pulgadas",
    queryUS: "Amerous 15 inch magnetic wooden chess set",
    reviewSlug: "amerous-ajedrez-magnetico-madera-15-pulgadas",
    fallbackHref: "/categoria/ajedrez-magnetico-viaje/",
  },
];

export default function AmazonHomeShowcase({
  publishedSlugs,
}: {
  publishedSlugs: string[];
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [liveMap, setLiveMap] = useState<Record<string, AmazonLiveProduct>>({});
  const [altsMap, setAltsMap] = useState<Record<string, AmazonLiveProduct[]>>({});
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);

  const pubSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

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
    if (region !== "ES") {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    fetchAmazonBundle({
      searchQueries: FLAGSHIP_CHESS_PRODUCTS.map((p) => p.queryES),
      country: "ES",
    }).then((bundle) => {
      if (cancelled) return;
      const nextLive: Record<string, AmazonLiveProduct> = {};
      const nextAlts: Record<string, AmazonLiveProduct[]> = {};

      for (const item of FLAGSHIP_CHESS_PRODUCTS) {
        const list = bundle.searches[item.queryES] || [];
        const best = pickBestLiveItem(list);
        if (best) {
          nextLive[item.id] = best;
          const alts = list.filter(
            (r) => r.asin !== best.asin && r.in_stock && !r.is_out_of_stock
          );
          if (alts.length > 0) nextAlts[item.id] = alts;
        }
      }

      setLiveMap(nextLive);
      setAltsMap(nextAlts);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [region]);

  const latestTimestamp = useMemo(() => {
    if (region !== "ES") return null;
    const dates = Object.values(liveMap)
      .filter((i) => Boolean(i?.price_display && i?.fetched_at))
      .map((i) => i.fetched_at)
      .sort()
      .reverse();
    return dates[0] ? formatFetchedAtES(dates[0]) : null;
  }, [region, liveMap]);

  return (
    <section
      id="vitrina-amazon"
      className="scroll-mt-20 border-t border-[#e5d2bf] bg-[#f6ebe0]/85 py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="reveal flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="font-script-note text-2xl font-bold text-[#c4793a]">
              selección verificada de equipamiento de ajedrez
            </span>
            <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-[#261810] sm:text-5xl">
              Equipamiento Estrella en Amazon
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#563d2d]">
              {region === "ES"
                ? "Los 4 referentes de nuestra comunidad —Smart Board RFID, madera artesanal europea, reloj homologado FIDE y tablero magnético— conectados con disponibilidad en Amazon España."
                : "Los 4 referentes de nuestra comunidad —Smart Board RFID, madera artesanal europea, reloj homologado FIDE y tablero magnético— con enlace directo a Amazon USA/Latam."}
            </p>
          </div>
          <Link
            href="/selector-de-tableros/"
            className="inline-flex items-center gap-2 rounded-full border border-[#261810]/20 bg-white px-5 py-2.5 text-xs font-extrabold text-[#261810] hover:border-[#261810] self-start"
          >
            🎯 Comparar según tu nivel →
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FLAGSHIP_CHESS_PRODUCTS.map((item) => {
            const live = region === "ES" ? liveMap[item.id] || null : null;
            const isLiveES = Boolean(region === "ES" && live);
            const imgUrl =
              isLiveES && !failedImgs[item.id]
                ? live?.image_large_url || live?.image_medium_url || null
                : null;
            const showPrice = Boolean(
              isLiveES && live?.price_display && !live?.is_out_of_stock
            );
            const showDiscount = Boolean(
              showPrice && live?.savings_percentage && live.savings_percentage > 0
            );
            const showListPrice = Boolean(
              showPrice &&
                live?.list_price_display &&
                live.list_price_display !== live.price_display
            );
            const oosAlt =
              isLiveES && live?.is_out_of_stock ? altsMap[item.id]?.[0] || null : null;
            const internalHref = pubSet.has(item.reviewSlug)
              ? `/${item.reviewSlug}/`
              : item.fallbackHref;

            return (
              <article
                key={item.id}
                className="mpa-card flex flex-col justify-between rounded-3xl border border-[#e5d2bf] bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#e8c39e]/65 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#261810]">
                      {item.badge}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-[#7a5e4d]">
                      {item.categoryLabel}
                    </span>
                  </div>

                  {/* White-framed HD Product Photo in ES */}
                  {region === "ES" && (imgUrl || loading) && (
                    <div className="relative mt-4 flex h-40 w-full items-center justify-center overflow-hidden rounded-2xl border border-[#f0e1d3] bg-white p-3">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={item.name}
                          loading="lazy"
                          onError={() =>
                            setFailedImgs((prev) => ({ ...prev, [item.id]: true }))
                          }
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <div className="h-24 w-24 animate-pulse rounded-xl bg-[#faf3ec]" />
                      )}
                      {showDiscount && live?.savings_percentage && (
                        <span className="absolute left-2 top-2 rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-black text-white">
                          -{live.savings_percentage}%
                        </span>
                      )}
                    </div>
                  )}

                  <h3 className="mt-4 font-display text-lg font-black leading-snug text-[#261810]">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#563d2d]">
                    {item.bestFor}
                  </p>
                  <p className="mt-2 font-mono text-[10px] font-semibold text-[#7a5e4d]">
                    {item.specs}
                  </p>

                  {/* Strict Hybrid Mode Price / Stock (ES + live + price_display ONLY) */}
                  {showPrice && live && (
                    <div className="mt-3.5 flex flex-wrap items-baseline gap-2">
                      <span className="font-display text-xl font-black text-[#261810]">
                        {live.price_display}
                      </span>
                      {showListPrice && (
                        <span className="font-mono text-xs text-[#7a5e4d] line-through">
                          {live.list_price_display}
                        </span>
                      )}
                      {live.in_stock && (
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-mono text-[10px] font-extrabold text-emerald-800">
                          ✓ En stock
                        </span>
                      )}
                    </div>
                  )}

                  {isLiveES && live?.is_out_of_stock && (
                    <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-2.5 text-[11px] text-amber-950">
                      <p className="font-extrabold text-amber-900">
                        ⚠ Temporalmente sin stock
                      </p>
                      {oosAlt && (
                        <a
                          href={oosAlt.detail_page_url || "#"}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="mt-1 inline-block font-bold text-[#261810] underline"
                        >
                          Ver alternativa en stock
                          {oosAlt.price_display ? ` (${oosAlt.price_display})` : ""} →
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-5 space-y-2.5 border-t border-[#f0e1d3] pt-4">
                  <AmazonButton
                    queryES={item.queryES}
                    queryUS={item.queryUS}
                    liveUrl={live?.detail_page_url}
                    livePrice={live?.price_display}
                    isLiveES={isLiveES}
                    outOfStock={Boolean(live?.is_out_of_stock)}
                    regionOverride={region}
                    compact
                    className="w-full"
                  />
                  <Link
                    href={internalHref}
                    className="block text-center text-[11px] font-extrabold text-[#563d2d] hover:text-[#c4793a] transition-colors"
                  >
                    {pubSet.has(item.reviewSlug)
                      ? "Leer análisis técnico completo →"
                      : "Explorar categoría completa →"}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {latestTimestamp && (
          <p className="mt-6 text-center text-[11px] text-[#7a5e4d]">
            Precios y disponibilidad de Amazon España actualizados el {latestTimestamp} (CET).
            Sujetos a cambios en Amazon. Como Afiliado de Amazon, MiPrimerAjedrez.com obtiene ingresos por las compras adscritas.
          </p>
        )}
      </div>
    </section>
  );
}
