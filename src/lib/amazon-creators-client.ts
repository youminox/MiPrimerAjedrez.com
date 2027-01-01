import { AMAZON_TAG_ES, AMAZON_TAG_US, type AmazonStoreRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface AmazonLiveProduct {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonProductVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleResponse {
  ok: boolean;
  country: AmazonStoreRegion;
  partner_tag: string;
  live: boolean;
  reason?: string;
  items: Record<string, AmazonLiveProduct>;
  searches: Record<string, AmazonLiveProduct[]>;
  dimensions: string[];
  variations: AmazonProductVariation[];
}

export interface AmazonVariationsResult {
  asin: string;
  live: boolean;
  dimensions: string[];
  variations: AmazonProductVariation[];
}

const ASIN_RE = /^[A-Z0-9]{10}$/;
const MAX_QUERIES_PER_BUNDLE = 6;
const MAX_ASINS_PER_BUNDLE = 10;

const itemCache = new Map<string, AmazonLiveProduct>();
const searchCache = new Map<string, AmazonLiveProduct[]>();
const variationsCache = new Map<string, AmazonVariationsResult>();

const inFlightBundleCalls = new Map<string, Promise<AmazonBundleResponse>>();
const inFlightVariationCalls = new Map<string, Promise<AmazonVariationsResult>>();

function normAsin(asin?: string | null): string | null {
  if (!asin) return null;
  const clean = asin.trim().toUpperCase();
  return ASIN_RE.test(clean) ? clean : null;
}

function normQuery(q?: string | null): string {
  return (q || "").trim();
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

async function postSingleBundle(params: {
  asins: string[];
  searchQueries: string[];
  variationAsin?: string;
}): Promise<AmazonBundleResponse> {
  const key = JSON.stringify({
    a: [...params.asins].sort(),
    q: [...params.searchQueries].sort(),
    v: params.variationAsin || "",
  });

  const existing = inFlightBundleCalls.get(key);
  if (existing) return existing;

  const promise = (async (): Promise<AmazonBundleResponse> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bundle",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          asins: params.asins,
          search_queries: params.searchQueries,
          ...(params.variationAsin ? { variation_asin: params.variationAsin } : {}),
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.ok) {
        return {
          ok: false,
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          live: false,
          reason: data?.reason || data?.error || `http_${res.status}`,
          items: {},
          searches: {},
          dimensions: [],
          variations: [],
        };
      }

      const items = (data.items || {}) as Record<string, AmazonLiveProduct>;
      const searches = (data.searches || {}) as Record<string, AmazonLiveProduct[]>;
      const dimensions = Array.isArray(data.dimensions) ? (data.dimensions as string[]) : [];
      const variations = Array.isArray(data.variations)
        ? (data.variations as AmazonProductVariation[])
        : [];

      for (const [asin, prod] of Object.entries(items)) {
        if (prod && asin) itemCache.set(asin.toUpperCase(), prod);
      }
      for (const [q, list] of Object.entries(searches)) {
        if (Array.isArray(list)) {
          searchCache.set(q, list);
          for (const prod of list) {
            if (prod?.asin) itemCache.set(prod.asin.toUpperCase(), prod);
          }
        }
      }
      if (params.variationAsin) {
        variationsCache.set(params.variationAsin, {
          asin: params.variationAsin,
          live: variations.length > 0,
          dimensions,
          variations,
        });
      }

      return {
        ok: true,
        country: "ES",
        partner_tag: String(data.partner_tag || AMAZON_TAG_ES),
        live: Boolean(data.live),
        reason: data.reason,
        items,
        searches,
        dimensions,
        variations,
      };
    } catch {
      return {
        ok: false,
        country: "ES",
        partner_tag: AMAZON_TAG_ES,
        live: false,
        reason: "network_error",
        items: {},
        searches: {},
        dimensions: [],
        variations: [],
      };
    } finally {
      inFlightBundleCalls.delete(key);
    }
  })();

  inFlightBundleCalls.set(key, promise);
  return promise;
}

/**
 * Deduplicated, in-memory cached client for Amazon Creators API (ES only).
 * Strict Hybrid Mode: for US region returns live: false without network calls or prices.
 */
export async function fetchAmazonBundle(params: {
  asins?: (string | undefined | null)[];
  searchQueries?: (string | undefined | null)[];
  variationAsin?: string | null;
  country?: AmazonStoreRegion;
}): Promise<AmazonBundleResponse> {
  const country = params.country || "ES";
  if (country !== "ES") {
    return {
      ok: true,
      country: "US",
      partner_tag: AMAZON_TAG_US,
      live: false,
      items: {},
      searches: {},
      dimensions: [],
      variations: [],
    };
  }

  const uniqueAsins = Array.from(
    new Set((params.asins || []).map(normAsin).filter((v): v is string => Boolean(v)))
  );
  const uniqueQueries = Array.from(
    new Set((params.searchQueries || []).map(normQuery).filter(Boolean))
  );
  const varAsin = normAsin(params.variationAsin);

  const items: Record<string, AmazonLiveProduct> = {};
  const searches: Record<string, AmazonLiveProduct[]> = {};
  let dimensions: string[] = [];
  let variations: AmazonProductVariation[] = [];

  const missingAsins: string[] = [];
  for (const asin of uniqueAsins) {
    const cached = itemCache.get(asin);
    if (cached) items[asin] = cached;
    else missingAsins.push(asin);
  }

  const missingQueries: string[] = [];
  for (const q of uniqueQueries) {
    const cached = searchCache.get(q);
    if (cached) searches[q] = cached;
    else missingQueries.push(q);
  }

  let needVarAsin: string | undefined;
  if (varAsin) {
    const cachedVar = variationsCache.get(varAsin);
    if (cachedVar) {
      dimensions = cachedVar.dimensions;
      variations = cachedVar.variations;
    } else {
      needVarAsin = varAsin;
    }
  }

  if (missingAsins.length === 0 && missingQueries.length === 0 && !needVarAsin) {
    const hasAny =
      Object.keys(items).length > 0 ||
      Object.values(searches).some((list) => list.length > 0) ||
      variations.length > 0;
    return {
      ok: true,
      country: "ES",
      partner_tag: AMAZON_TAG_ES,
      live: hasAny,
      items,
      searches,
      dimensions,
      variations,
    };
  }

  const asinChunks = chunkArray(missingAsins, MAX_ASINS_PER_BUNDLE);
  const queryChunks = chunkArray(missingQueries, MAX_QUERIES_PER_BUNDLE);
  const totalCalls = Math.max(asinChunks.length, queryChunks.length, needVarAsin ? 1 : 0);

  const calls: Promise<AmazonBundleResponse>[] = [];
  for (let i = 0; i < totalCalls; i++) {
    calls.push(
      postSingleBundle({
        asins: asinChunks[i] || [],
        searchQueries: queryChunks[i] || [],
        variationAsin: i === 0 ? needVarAsin : undefined,
      })
    );
  }

  const responses = await Promise.all(calls);
  let firstReason: string | undefined;
  for (const res of responses) {
    Object.assign(items, res.items);
    Object.assign(searches, res.searches);
    if (res.variations.length > 0) {
      variations = res.variations;
      dimensions = res.dimensions;
    }
    if (!firstReason && res.reason) firstReason = res.reason;
  }

  const hasAnyLive =
    Object.keys(items).length > 0 ||
    Object.values(searches).some((list) => list.length > 0) ||
    variations.length > 0;

  return {
    ok: true,
    country: "ES",
    partner_tag: AMAZON_TAG_ES,
    live: hasAnyLive,
    reason: hasAnyLive ? undefined : firstReason,
    items,
    searches,
    dimensions,
    variations,
  };
}

export async function fetchAmazonVariations(asinRaw: string): Promise<AmazonVariationsResult> {
  const asin = normAsin(asinRaw);
  if (!asin) {
    return { asin: "", live: false, dimensions: [], variations: [] };
  }

  const cached = variationsCache.get(asin);
  if (cached) return cached;

  const existing = inFlightVariationCalls.get(asin);
  if (existing) return existing;

  const promise = (async (): Promise<AmazonVariationsResult> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "variations",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          asin,
        }),
      });
      const data = await res.json().catch(() => null);
      const result: AmazonVariationsResult = {
        asin,
        live: Boolean(data?.ok && Array.isArray(data?.variations) && data.variations.length > 0),
        dimensions: Array.isArray(data?.dimensions) ? data.dimensions : [],
        variations: Array.isArray(data?.variations) ? data.variations : [],
      };
      variationsCache.set(asin, result);
      return result;
    } catch {
      return { asin, live: false, dimensions: [], variations: [] };
    } finally {
      inFlightVariationCalls.delete(asin);
    }
  })();

  inFlightVariationCalls.set(asin, promise);
  return promise;
}

export async function fetchAmazonSearchAlternatives(
  query: string,
  excludeAsin?: string | null
): Promise<AmazonLiveProduct[]> {
  const clean = normQuery(query);
  if (!clean) return [];
  const bundle = await fetchAmazonBundle({ searchQueries: [clean], country: "ES" });
  const list = bundle.searches[clean] || [];
  const exclude = normAsin(excludeAsin);
  return list.filter((item) => item.in_stock && !item.is_out_of_stock && item.asin !== exclude);
}

export function pickBestLiveItem(list?: AmazonLiveProduct[] | null): AmazonLiveProduct | null {
  if (!list || list.length === 0) return null;
  const inStockWithPrice = list.find((i) => i.in_stock && !i.is_out_of_stock && i.price_display);
  if (inStockWithPrice) return inStockWithPrice;
  const inStock = list.find((i) => i.in_stock && !i.is_out_of_stock);
  return inStock || list[0] || null;
}

export function formatFetchedAtES(iso?: string | null): string | null {
  if (!iso) return null;
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return null;
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Madrid",
    }).format(dt);
  } catch {
    return dt.toISOString().slice(0, 16).replace("T", " ");
  }
}
