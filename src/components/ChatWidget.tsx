"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import { formatFetchedAtES } from "@/lib/amazon-creators-client";

interface ChatRecommendedProduct {
  title: string;
  badge?: string | null;
  reason?: string | null;
  asin?: string | null;
  url: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean;
  is_out_of_stock?: boolean;
  fetched_at?: string | null;
  region?: AmazonStoreRegion;
  live?: boolean;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: ChatRecommendedProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el entrenador y asesor de MiPrimerAjedrez.com. Pregúntame sobre reglas (enroque, captura al paso, ahogado), aperturas (Italiana, Londres, Siciliana), problemas tácticos o qué tablero, reloj FIDE o libro de ajedrez conviene para tu edad y presupuesto.";

const INITIAL_SUGGESTIONS = [
  "¿Qué tablero de ajedrez me recomiendas para un niño de 7 años?",
  "¿Chessnut Air o DGT Pegasus para jugar en Chess.com y Lichess?",
  "¿Cómo empezar a estudiar aperturas si tengo 900 ELO?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("mpa-visitor");
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegionChange = (e: Event) => {
      const detail = (e as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setRegion(detail);
    };
    window.addEventListener("mpa-region-change", onRegionChange);

    try {
      let vid = localStorage.getItem("mpa_visitor_id");
      if (!vid) {
        vid = `mpa-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("mpa_visitor_id", vid);
      }
      setVisitorId(vid);
    } catch {
      // ignore storage errors
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
      window.removeEventListener("mpa-region-change", onRegionChange);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function trackProductClick(prod: ChatRecommendedProduct) {
    try {
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          action: "track_click",
          session_id: sessionId,
          visitor_id: visitorId,
          article_slug: prod.asin || "chat-product",
          article_title: prod.title,
          category: "chat-product",
          target_url: prod.url,
          page_url: typeof window !== "undefined" ? window.location.href : "",
        }),
      }).catch(() => {});
    } catch {
      // ignore tracking errors
    }
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const activeRegion = detectUserAmazonRegion();
      setRegion(activeRegion);

      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          region: activeRegion,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        const recProducts = Array.isArray(data.recommended_products)
          ? (data.recommended_products as ChatRecommendedProduct[])
          : [];
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            recommended_products: recProducts,
          },
        ]);
        if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este instante. Prueba en unos segundos o utiliza nuestro Tablero Interactivo y Selector de Tableros en la portada.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Error temporal de conexión. Mientras tanto, practica en el Tablero Interactivo o consulta nuestro Selector de Tableros por edad y presupuesto.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open ? (
        <div className="flex h-[540px] w-[375px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-[#261810]/15 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#261810] px-4 py-3 text-[#faf3ec]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e8c39e] text-sm font-black text-[#261810]">
                ♞
              </span>
              <div>
                <p className="font-display text-sm font-extrabold leading-tight">
                  Entrenador MiPrimerAjedrez
                </p>
                <p className="font-mono text-[10px] text-[#e8c39e]">
                  En línea · Reglas, Aperturas &amp; Tableros ({region})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="rounded-lg px-2 py-1 text-xs text-[#e8c39e] hover:bg-white/10 hover:text-white cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#faf3ec] p-3.5 text-xs">
            {messages.map((m, idx) => {
              const liveTimestamps =
                m.recommended_products
                  ?.filter(
                    (p) =>
                      (p.region || region) === "ES" &&
                      p.live === true &&
                      p.price_display &&
                      p.fetched_at
                  )
                  .map((p) => p.fetched_at as string) || [];
              const latestMsgTs = liveTimestamps[0]
                ? formatFetchedAtES(liveTimestamps[0])
                : null;

              return (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    m.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap ${
                      m.role === "user"
                        ? "bg-[#261810] text-[#faf3ec]"
                        : "border border-[#e5d2bf] bg-white text-[#261810] shadow-xs"
                    }`}
                  >
                    {m.content}
                  </div>

                  {m.role === "assistant" &&
                    m.recommended_products &&
                    m.recommended_products.length > 0 && (
                      <div className="mt-2 w-full max-w-[94%] space-y-2">
                        {m.recommended_products.map((prod, pIdx) => {
                          const prodRegion = prod.region || region;
                          const isLiveES = Boolean(
                            prodRegion === "ES" &&
                              prod.live === true &&
                              prod.price_display &&
                              !prod.is_out_of_stock
                          );
                          const imgKey = `${idx}-${pIdx}-${prod.asin || prod.title}`;
                          const showImg = Boolean(
                            prod.image_url && !brokenImages[imgKey]
                          );

                          return (
                            <div
                              key={imgKey}
                              className="flex gap-2.5 rounded-2xl border border-[#e5d2bf] bg-white p-2.5 shadow-xs"
                            >
                              {showImg && prod.image_url && (
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#f0e1d3] bg-white p-1">
                                  <img
                                    src={prod.image_url}
                                    alt={prod.title}
                                    loading="lazy"
                                    onError={() =>
                                      setBrokenImages((prev) => ({
                                        ...prev,
                                        [imgKey]: true,
                                      }))
                                    }
                                    className="max-h-full max-w-full object-contain"
                                  />
                                </div>
                              )}

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1">
                                  {prod.badge && (
                                    <span className="rounded-full bg-[#e8c39e]/70 px-2 py-0.5 text-[9px] font-extrabold uppercase text-[#261810]">
                                      {prod.badge}
                                    </span>
                                  )}
                                  {isLiveES && prod.in_stock && (
                                    <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-emerald-800">
                                      ✓ En stock
                                    </span>
                                  )}
                                  {prodRegion === "ES" &&
                                    prod.live === true &&
                                    prod.is_out_of_stock && (
                                      <span className="rounded-full bg-amber-100 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-amber-900">
                                        Sin stock
                                      </span>
                                    )}
                                </div>

                                <p className="mt-1 line-clamp-2 font-display text-[12px] font-black leading-snug text-[#261810]">
                                  {prod.title}
                                </p>

                                {prod.reason && (
                                  <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[#563d2d]">
                                    {prod.reason}
                                  </p>
                                )}

                                {isLiveES && (
                                  <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                                    <span className="font-display text-sm font-black text-[#261810]">
                                      {prod.price_display}
                                    </span>
                                    {prod.list_price_display &&
                                      prod.list_price_display !== prod.price_display && (
                                        <span className="font-mono text-[10px] text-[#7a5e4d] line-through">
                                          {prod.list_price_display}
                                        </span>
                                      )}
                                    {prod.savings_percentage && prod.savings_percentage > 0 ? (
                                      <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-white">
                                        -{prod.savings_percentage}%
                                      </span>
                                    ) : null}
                                  </div>
                                )}

                                <a
                                  href={prod.url}
                                  target="_blank"
                                  rel="nofollow sponsored noopener noreferrer"
                                  onClick={() => trackProductClick(prod)}
                                  className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#261810] px-3 py-1 text-[10px] font-extrabold text-[#faf3ec] hover:bg-[#3d281c] transition-colors"
                                >
                                  <span>
                                    {prodRegion === "ES"
                                      ? "Ver en Amazon.es →"
                                      : "Ver en Amazon.com →"}
                                  </span>
                                </a>
                              </div>
                            </div>
                          );
                        })}

                        {latestMsgTs && (
                          <p className="px-1 text-[9px] leading-tight text-[#7a5e4d]">
                            Precios de Amazon.es actualizados el {latestMsgTs} (CET). Sujetos a cambios.
                          </p>
                        )}
                      </div>
                    )}
                </div>
              );
            })}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#e5d2bf] bg-white px-3.5 py-2 text-[#7a5e4d]">
                  Calculando jugada y recomendaciones...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#e5d2bf] bg-white px-3 py-2">
              {suggestions.slice(0, 3).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="rounded-full border border-[#e5d2bf] bg-[#faf3ec] px-2.5 py-1 text-[10px] font-semibold text-[#563d2d] hover:border-[#c4793a] hover:text-[#261810] cursor-pointer text-left"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#e5d2bf] bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ej: Qué tablero Staunton comprar o cómo jugar Londres..."
              className="flex-1 rounded-full border border-[#e5d2bf] bg-[#faf3ec]/50 px-3.5 py-2 text-xs text-[#261810] outline-none focus:border-[#261810]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-full bg-[#261810] px-4 py-2 text-xs font-extrabold text-[#faf3ec] hover:bg-[#3d281c] disabled:opacity-50 cursor-pointer"
            >
              Enviar
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2.5 rounded-full border border-[#e8c39e]/50 bg-[#261810] px-4 py-3 text-xs font-extrabold text-[#faf3ec] shadow-xl hover:bg-[#3d281c] transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e8c39e] text-xs text-[#261810]">
            ♞
          </span>
          <span>¿Duda de ajedrez?</span>
        </button>
      )}
    </div>
  );
}
