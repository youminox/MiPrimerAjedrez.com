"use client";

import { useEffect, useRef, useState } from "react";

const BENEFIT_CARDS = [
  {
    side: "left",
    tilt: "juno-tilt-left",
    icon: "📐",
    title: "PROPORCIÓN FIDE 75%",
    doodle: "squiggle",
    text: "La base del Rey debe medir entre el 75% y el 78% del escaque. Para un Rey Staunton Nº 5 (90–95 mm), elige casillas de 50 a 55 mm y evita tableros apretados donde chocan las piezas.",
  },
  {
    side: "right",
    tilt: "juno-tilt-right",
    icon: "🤖",
    title: "SENSORES RFID REALES",
    doodle: "zigzag",
    text: "Un smart board con reconocimiento individual RFID (Chessnut Air/Pro) detecta qué pieza levantas al instante, permitiendo montar ejercicios tácticos sin presionar cada casilla.",
  },
  {
    side: "left",
    tilt: "juno-tilt-left",
    icon: "⏱️",
    title: "INCREMENTO FISCHER",
    doodle: "heart",
    text: "Para club o torneos escolares asegúrate de que tu reloj digital admita bonus Fischer (+2s, +3s o +30s por jugada) y retardo Bronstein, como el DGT 2500, DGT 3000 o Leap PQ9907S.",
  },
  {
    side: "right",
    tilt: "juno-tilt-right",
    icon: "🪵",
    title: "MADERA VS IMÁN",
    doodle: "cross",
    text: "Si juegas en casa, prioriza madera pesada con fieltro verde y doble dama; si viajas en tren o avión, exige imanes de neodimio ocultos con bandeja interior troquelada.",
  },
];

function Doodle({ type }: { type: string }) {
  if (type === "squiggle") {
    return (
      <svg width="42" height="12" viewBox="0 0 42 12" fill="none" aria-hidden="true">
        <path d="M2 7C8 2 14 10 20 6C26 2 32 10 40 5" stroke="#261810" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === "zigzag") {
    return (
      <svg width="40" height="12" viewBox="0 0 40 12" fill="none" aria-hidden="true">
        <path d="M2 10L9 2L16 10L23 2L30 10L38 2" stroke="#261810" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (type === "heart") {
    return (
      <svg width="24" height="20" viewBox="0 0 24 20" fill="none" aria-hidden="true">
        <path d="M12 17.5C12 17.5 3 12 3 6.5C3 3.8 5.2 2 7.6 2C9.4 2 11 3 12 4.6C13 3 14.6 2 16.4 2C18.8 2 21 3.8 21 6.5C21 12 12 17.5 12 17.5Z" stroke="#261810" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 4L16 16M16 4L4 16" stroke="#261810" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export default function StickyChessScrollSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [tiltDeg, setTiltDeg] = useState(-8);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height + window.innerHeight;
      const progress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / total));
      setTiltDeg(Math.sin(progress * Math.PI * 2) * 11);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section
      id="claves-ajedrez"
      ref={sectionRef}
      className="relative overflow-x-clip bg-[#faf3ec] py-16 sm:py-24"
    >
      {/* Flowing Pure White Wave Path behind sticky Staunton piece */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <path
          d="M-40 120 C 320 40, 480 340, 740 380 C 1020 420, 1180 180, 1480 260"
          stroke="#FFFFFF"
          strokeWidth="72"
          strokeLinecap="round"
          fill="none"
          opacity="0.88"
        />
        <path
          d="M-60 660 C 280 560, 560 820, 860 720 C 1140 620, 1280 780, 1500 710"
          stroke="#FFFFFF"
          strokeWidth="62"
          strokeLinecap="round"
          fill="none"
          opacity="0.85"
        />
      </svg>

      <div className="wrap relative z-10">
        <div className="text-center mb-10">
          <span className="font-script-note text-2xl font-bold text-[#c4793a]">
            criterio de club antes de comprar tu tablero
          </span>
          <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-[#261810] sm:text-5xl">
            4 Reglas que Separan un Buen Ajedrez de un Juguete
          </h2>
        </div>

        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Alternating Cards */}
          <div className="space-y-8 lg:col-span-4 lg:space-y-24 lg:pt-4">
            {[BENEFIT_CARDS[0], BENEFIT_CARDS[2]].map((card) => (
              <div
                key={card.title}
                className={`${card.tilt} rounded-[2rem] bg-[#e8c39e] p-6 sm:p-7 shadow-[0_18px_40px_-20px_rgba(38,24,16,0.28)]`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl shadow-xs">
                  {card.icon}
                </div>
                <h3 className="mt-4 font-display text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
                  {card.title}
                </h3>
                <div className="mt-2">
                  <Doodle type={card.doodle} />
                </div>
                <p className="mt-3 text-sm font-medium leading-relaxed text-[#261810]">
                  {card.text}
                </p>
              </div>
            ))}
          </div>

          {/* Center Sticky Animated Staunton King */}
          <div className="hidden lg:col-span-4 lg:flex lg:justify-center">
            <div className="sticky top-28 flex flex-col items-center">
              <div
                className="transition-transform duration-150 ease-out"
                style={{ transform: `rotate(${tiltDeg.toFixed(2)}deg)` }}
              >
                <svg
                  width="190"
                  height="310"
                  viewBox="0 0 190 310"
                  fill="none"
                  aria-hidden="true"
                  className="drop-shadow-[0_28px_32px_rgba(38,24,16,0.24)]"
                >
                  <defs>
                    <linearGradient id="stickyBrass" x1="55" y1="15" x2="135" y2="100" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#F9DF9B" />
                      <stop offset="50%" stopColor="#E2B455" />
                      <stop offset="100%" stopColor="#A67428" />
                    </linearGradient>
                    <linearGradient id="stickyWalnut" x1="35" y1="80" x2="155" y2="290" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#5C3D2B" />
                      <stop offset="40%" stopColor="#352015" />
                      <stop offset="100%" stopColor="#180D08" />
                    </linearGradient>
                  </defs>
                  <rect x="89" y="10" width="12" height="36" rx="4" fill="url(#stickyBrass)" />
                  <rect x="77" y="19" width="36" height="11" rx="4" fill="url(#stickyBrass)" />
                  <path d="M60 58C60 48 75 43 95 43C115 43 130 48 130 58L122 96H68L60 58Z" fill="url(#stickyWalnut)" />
                  <rect x="64" y="94" width="62" height="10" rx="5" fill="url(#stickyBrass)" />
                  <path d="M72 104H118L134 236H56L72 104Z" fill="url(#stickyWalnut)" />
                  <rect x="44" y="236" width="102" height="16" rx="8" fill="#3B2418" />
                  <rect x="34" y="252" width="122" height="32" rx="12" fill="url(#stickyWalnut)" />
                  <rect x="40" y="284" width="110" height="7" rx="3.5" fill="#3D6348" />
                  <text x="95" y="176" textAnchor="middle" fill="#FFFFFF" fontFamily="sans-serif" fontSize="18" fontWeight="900">
                    miprimerajedrez
                  </text>
                  <text x="95" y="200" textAnchor="middle" fill="#E8C39E" fontFamily="monospace" fontSize="10" fontWeight="700">
                    ESTÁNDAR FIDE · 75–78%
                  </text>
                </svg>
              </div>
              <p className="mt-4 font-script-note text-2xl font-bold text-[#261810]">
                proporción exacta de torneo
              </p>
            </div>
          </div>

          {/* Right Alternating Cards */}
          <div className="space-y-8 lg:col-span-4 lg:space-y-24 lg:pt-20">
            {[BENEFIT_CARDS[1], BENEFIT_CARDS[3]].map((card) => (
              <div
                key={card.title}
                className={`${card.tilt} rounded-[2rem] bg-[#e8c39e] p-6 sm:p-7 shadow-[0_18px_40px_-20px_rgba(38,24,16,0.28)]`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl shadow-xs">
                  {card.icon}
                </div>
                <h3 className="mt-4 font-display text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
                  {card.title}
                </h3>
                <div className="mt-2">
                  <Doodle type={card.doodle} />
                </div>
                <p className="mt-3 text-sm font-medium leading-relaxed text-[#261810]">
                  {card.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
