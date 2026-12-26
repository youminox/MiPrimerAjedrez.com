"use client";

import Link from "next/link";
import { scrollToAcademy, scrollToBoardSelector } from "@/lib/chat-constants";

export default function HeroJunoStage({
  activeCount,
  imagesCount,
}: {
  activeCount: number;
  imagesCount: number;
}) {
  return (
    <section className="juno-hero pt-6 pb-10 sm:pt-10 sm:pb-14">
      <div className="wrap relative z-10">
        {/* Top oversized lowercase brand wordmark inspired by Juno */}
        <div className="text-center">
          <p className="font-display text-4xl font-black tracking-[-0.05em] text-[#261810] lowercase sm:text-6xl">
            miprimerajedrez
          </p>
          <p className="mt-1 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#563d2d]">
            Academia Interactiva en Español · Tablero 8×8, Táctica &amp; Comparativas Amazon
          </p>
        </div>

        {/* Main 2-column Juno composition */}
        <div className="mt-8 grid items-center gap-10 lg:grid-cols-12 lg:gap-6">
          {/* Left Visual Centerpiece: White Ring + Tilted 3D Staunton King & Knight + 3 Floating Cream Badges */}
          <div className="relative mx-auto flex w-full max-w-[440px] items-center justify-center py-6 lg:col-span-6">
            {/* Handwritten callout + curved arrow */}
            <div className="pointer-events-none absolute -top-2 left-2 z-20 sm:left-6">
              <p className="font-script-note text-xl font-bold leading-none text-[#261810] sm:text-2xl">
                Aprende jugando.
                <br />
                Elige sin equivocarte.
              </p>
              <svg
                width="54"
                height="44"
                viewBox="0 0 54 44"
                fill="none"
                className="mt-1 ml-6 text-[#261810]"
                aria-hidden="true"
              >
                <path
                  d="M8 4C18 14 26 24 22 38M22 38L14 31M22 38L31 32"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Signature Pure White Circular Ring */}
            <div className="relative flex h-[310px] w-[310px] items-center justify-center sm:h-[380px] sm:w-[380px]">
              <svg
                viewBox="0 0 400 400"
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <circle
                  cx="200"
                  cy="200"
                  r="176"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="12"
                  className="juno-ring-stroke"
                />
              </svg>

              {/* Centerpiece Tilted 3D Staunton Walnut King + Maple Knight */}
              <div className="juno-piece-float relative z-10 flex items-center justify-center">
                <svg
                  width="260"
                  height="310"
                  viewBox="0 0 260 310"
                  fill="none"
                  role="img"
                  aria-label="Ilustración 3D de Rey Staunton en nogal oscuro y Caballo Staunton en arce dorado sobre base de torneo"
                  className="drop-shadow-[0_24px_30px_rgba(38,24,16,0.3)]"
                >
                  <defs>
                    <linearGradient id="walnutKing" x1="62" y1="30" x2="178" y2="275" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#5C3D2B" />
                      <stop offset="35%" stopColor="#3B2418" />
                      <stop offset="72%" stopColor="#24150E" />
                      <stop offset="100%" stopColor="#140B07" />
                    </linearGradient>
                    <linearGradient id="brassAccent" x1="80" y1="20" x2="160" y2="90" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#F8DE9D" />
                      <stop offset="48%" stopColor="#E2B455" />
                      <stop offset="100%" stopColor="#A67428" />
                    </linearGradient>
                    <linearGradient id="mapleKnight" x1="145" y1="120" x2="235" y2="280" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#FFF7EE" />
                      <stop offset="45%" stopColor="#F2D7B6" />
                      <stop offset="82%" stopColor="#D3A679" />
                      <stop offset="100%" stopColor="#A57347" />
                    </linearGradient>
                  </defs>

                  {/* Staunton King Cross Finial */}
                  <rect x="112" y="16" width="12" height="36" rx="4" fill="url(#brassAccent)" />
                  <rect x="100" y="25" width="36" height="11" rx="4" fill="url(#brassAccent)" />
                  {/* King Crown & Collar */}
                  <path
                    d="M84 62C84 53 98 48 118 48C138 48 152 53 152 62L144 96H92L84 62Z"
                    fill="url(#walnutKing)"
                  />
                  <rect x="86" y="94" width="64" height="10" rx="5" fill="url(#brassAccent)" />
                  {/* King Tapered Stem */}
                  <path
                    d="M96 104H140L154 222H82L96 104Z"
                    fill="url(#walnutKing)"
                  />
                  {/* Specular wood highlight */}
                  <path
                    d="M103 108L94 218"
                    stroke="#FFFFFF"
                    strokeOpacity="0.18"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  {/* King Weighted Tournament Base */}
                  <rect x="70" y="220" width="96" height="14" rx="7" fill="#3B2418" />
                  <path
                    d="M62 246C62 238 69 233 78 233H158C167 233 174 238 174 246V266C174 272 169 276 162 276H74C67 276 62 272 62 266V246Z"
                    fill="url(#walnutKing)"
                  />
                  <rect x="66" y="274" width="104" height="6" rx="3" fill="#3D6348" />
                  <text
                    x="118"
                    y="174"
                    textAnchor="middle"
                    fill="#E8C39E"
                    fontFamily="monospace"
                    fontSize="11"
                    fontWeight="800"
                    letterSpacing="1.6"
                  >
                    STAUNTON
                  </text>
                  <text
                    x="118"
                    y="192"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontFamily="sans-serif"
                    fontSize="16"
                    fontWeight="900"
                  >
                    Nº 5 FIDE
                  </text>

                  {/* Foreground Maple Staunton Knight */}
                  <g transform="translate(128, 128)">
                    <path
                      d="M52 16C68 18 82 32 88 52C92 67 89 88 81 106H34C38 89 48 80 54 68C44 68 32 75 24 72C16 69 14 58 22 49L40 31L36 17C42 15 47 15 52 16Z"
                      fill="url(#mapleKnight)"
                      stroke="#261810"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    <circle cx="44" cy="40" r="3.5" fill="#261810" />
                    <rect x="26" y="106" width="64" height="12" rx="6" fill="#D3A679" stroke="#261810" strokeWidth="2" />
                    <rect x="20" y="118" width="76" height="22" rx="8" fill="url(#mapleKnight)" stroke="#261810" strokeWidth="2.5" />
                    <rect x="24" y="140" width="68" height="5" rx="2.5" fill="#3D6348" />
                  </g>
                </svg>
              </div>

              {/* 3 Floating Cream Circular Stat Badges overlapping left arc */}
              <div className="juno-badge-float-1 absolute -left-2 top-[22%] z-20 flex h-20 w-20 flex-col items-center justify-center rounded-full border border-white/80 bg-[#f6ebe0] text-center shadow-lg sm:-left-6 sm:h-24 sm:w-24">
                <span className="font-display text-lg font-black leading-none text-[#261810] sm:text-xl">
                  8×8
                </span>
                <span className="mt-1 text-[10px] font-bold leading-tight text-[#563d2d]">
                  tablero vivo
                </span>
              </div>

              <div className="juno-badge-float-2 absolute -left-4 top-[52%] z-20 flex h-20 w-20 flex-col items-center justify-center rounded-full border border-white/80 bg-[#f6ebe0] text-center shadow-lg sm:-left-8 sm:h-24 sm:w-24">
                <span className="font-display text-lg font-black leading-none text-[#261810] sm:text-xl">
                  15+
                </span>
                <span className="mt-1 text-[10px] font-bold leading-tight text-[#563d2d]">
                  retos táctica
                </span>
              </div>

              <div className="juno-badge-float-3 absolute left-6 bottom-[1%] z-20 flex h-20 w-20 flex-col items-center justify-center rounded-full border border-white/80 bg-[#f6ebe0] text-center shadow-lg sm:left-4 sm:h-24 sm:w-24">
                <span className="font-display text-lg font-black leading-none text-[#261810] sm:text-xl">
                  FIDE
                </span>
                <span className="mt-1 text-[10px] font-bold leading-tight text-[#563d2d]">
                  guía medidas
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Two-Tone Condensed Stacked Display Headline + Copy + Wavy Underline + Pill CTAs */}
          <div className="lg:col-span-6">
            <h1 className="font-display text-5xl font-black uppercase leading-[0.93] tracking-[-0.03em] sm:text-7xl">
              <span className="block text-white drop-shadow-[0_2px_10px_rgba(38,24,16,0.08)]">
                TU PRIMER
              </span>
              <span className="block text-[#261810]">AJEDREZ,</span>
              <span className="block text-[#261810]">BIEN JUGADO</span>
            </h1>

            <p className="mt-5 max-w-lg text-base font-medium leading-relaxed text-[#3a271c] sm:text-lg">
              Aprende movimientos, resuelve problemas de estrategia y entrena partidas desde cero con nuestro tablero interactivo. Además, encuentra el tablero de madera, electrónico, reloj FIDE o libro exacto para tu edad y presupuesto.
            </p>

            {/* Hand-drawn white wavy underline inspired by Juno */}
            <svg
              width="190"
              height="14"
              viewBox="0 0 190 14"
              fill="none"
              className="mt-4 text-white"
              aria-hidden="true"
            >
              <path
                d="M3 8C19 2 35 12 51 7C67 2 83 12 99 7C115 2 131 12 147 7C163 2 177 10 187 6"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToAcademy({ tab: "movements" })}
                className="inline-flex items-center gap-3 rounded-full bg-[#261810] px-6 py-3.5 text-sm font-extrabold text-[#faf3ec] shadow-lg hover:bg-[#3d281c] transition-transform hover:-translate-y-0.5 cursor-pointer"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e8c39e] text-xs font-black text-[#261810]">
                  →
                </span>
                <span>Practicar en el Tablero</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToBoardSelector()}
                className="inline-flex items-center gap-2 rounded-full bg-[#f6ebe0] px-5 py-3.5 text-sm font-extrabold text-[#261810] hover:bg-white transition-colors cursor-pointer"
              >
                <span>Elegir mi Tablero Ideal</span>
              </button>
            </div>

            <div className="mt-6 flex flex-wrap gap-2 text-xs font-bold text-[#4b3528]">
              <span className="rounded-full bg-white/55 px-3 py-1">
                ✓ {activeCount} guías activas hoy
              </span>
              <span className="rounded-full bg-white/55 px-3 py-1">
                ✓ {imagesCount} comparativas visuales Amazon
              </span>
              <span className="rounded-full bg-white/55 px-3 py-1">
                ✓ Niños, jóvenes y adultos
              </span>
            </div>
          </div>
        </div>

        {/* Bottom-pinned Juno Pill Navigation Strip inside Hero */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#261810]/12 pt-5">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="#entrenador-ajedrez"
              className="rounded-full bg-[#ddb288] px-4 py-2 text-xs font-extrabold text-[#261810] hover:bg-[#261810] hover:text-[#faf3ec] transition-colors"
            >
              Tablero Interactivo
            </a>
            <a
              href="#selector-tableros"
              className="rounded-full bg-[#ddb288] px-4 py-2 text-xs font-extrabold text-[#261810] hover:bg-[#261810] hover:text-[#faf3ec] transition-colors"
            >
              Selector de Tableros
            </a>
            <a
              href="#claves-ajedrez"
              className="rounded-full bg-[#ddb288] px-4 py-2 text-xs font-extrabold text-[#261810] hover:bg-[#261810] hover:text-[#faf3ec] transition-colors"
            >
              Claves FIDE
            </a>
            <a
              href="#analisis-visuales"
              className="rounded-full bg-[#ddb288] px-4 py-2 text-xs font-extrabold text-[#261810] hover:bg-[#261810] hover:text-[#faf3ec] transition-colors"
            >
              Top 20 Análisis
            </a>
          </div>

          <Link
            href="/entrenador/"
            className="inline-flex items-center gap-2 rounded-full bg-[#f6ebe0] py-1.5 pl-1.5 pr-4 text-xs font-extrabold text-[#261810] shadow-xs hover:bg-white transition-colors"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#261810] text-xs text-[#faf3ec]">
              →
            </span>
            <span>Abrir Academia Completa</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
