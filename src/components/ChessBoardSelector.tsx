"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import AmazonButton from "@/components/AmazonButton";

type ExperienceLevel = "nino-cero" | "hogar" | "club-torneo" | "online-ia";
type AgeGroup = "3-7" | "8-14" | "adulto" | "regalo";
type BudgetTier = "economico" | "medio" | "alto" | "premium";
type SpaceType = "viaje" | "compacto" | "mesa-salon" | "enrollable";

interface BoardRecommendation {
  name: string;
  tag: string;
  squareMm: string;
  kingMm: string;
  stauntonSize: string;
  why: string;
  priceRange: string;
  queryES: string;
  queryUS: string;
  reviewSlug: string;
}

const CATALOG: (BoardRecommendation & {
  exp: ExperienceLevel[];
  ages: AgeGroup[];
  budgets: BudgetTier[];
  spaces: SpaceType[];
})[] = [
  {
    name: "Story Time Chess: El Juego Educativo",
    tag: "Mejor Iniciación Infantil (3–7 años)",
    squareMm: "42 mm ilustrado",
    kingMm: "70 mm con personajes",
    stauntonSize: "Didáctico + Staunton reversible",
    why: "Enseña el movimiento de cada pieza mediante cuentos cortos y tablero de doble cara sin frustrar a los más pequeños.",
    priceRange: "35 – 50 €/$",
    queryES: "Story Time Chess ajedrez niños español",
    queryUS: "Story Time Chess board game",
    reviewSlug: "story-time-chess-juego-analisis",
    exp: ["nino-cero"],
    ages: ["3-7", "8-14"],
    budgets: ["economico", "medio"],
    spaces: ["compacto", "mesa-salon"],
  },
  {
    name: "Winning Moves No Stress Chess",
    tag: "Aprender Jugando en Familia",
    squareMm: "44 mm guiado",
    kingMm: "76 mm Staunton escolar",
    stauntonSize: "Staunton Nº 3/4",
    why: "Incluye cartas de acción que indican qué pieza mover y un tablero reversible que pasa de nivel guiado a ajedrez estándar.",
    priceRange: "20 – 30 €/$",
    queryES: "No Stress Chess ajedrez cartas",
    queryUS: "Winning Moves No Stress Chess",
    reviewSlug: "no-stress-chess-analisis-opiniones",
    exp: ["nino-cero", "hogar"],
    ages: ["3-7", "8-14"],
    budgets: ["economico", "medio"],
    spaces: ["compacto", "mesa-salon"],
  },
  {
    name: "Amerous Ajedrez Magnético de Madera 15\"",
    tag: "Top Calidad-Precio Hogar y Viaje",
    squareMm: "40 mm en nogal/arce",
    kingMm: "76 mm magnético con 2 damas",
    stauntonSize: "Staunton Nº 4 compacto",
    why: "Madera plegable de 38×38 cm con imanes ocultos firmes, bandeja troquelada EVA para cada pieza y dos damas extra.",
    priceRange: "30 – 45 €/$",
    queryES: "Amerous ajedrez magnetico madera 15 pulgadas",
    queryUS: "Amerous 15 inch magnetic wooden chess set",
    reviewSlug: "amerous-ajedrez-magnetico-madera-15-pulgadas",
    exp: ["nino-cero", "hogar"],
    ages: ["8-14", "adulto", "regalo"],
    budgets: ["economico", "medio"],
    spaces: ["viaje", "compacto"],
  },
  {
    name: "Wegiel Ambassador 54 cm (Artesanía Europea)",
    tag: "Mejor Madera Artesanal de Salón",
    squareMm: "55 mm pirograbado",
    kingMm: "110 mm Staunton tallado",
    stauntonSize: "Staunton Nº 6 (Salón/Regalo)",
    why: "Fabricado a mano en Polonia en madera de haya y abedul con coordenadas algebraicas, cierre metálico y cuna interior de fieltro.",
    priceRange: "85 – 120 €/$",
    queryES: "Wegiel Ambassador ajedrez madera 54 cm",
    queryUS: "Wegiel Ambassador wooden chess set",
    reviewSlug: "wegiel-ambassador-54-cm-analisis",
    exp: ["hogar", "club-torneo"],
    ages: ["adulto", "regalo"],
    budgets: ["alto", "medio"],
    spaces: ["mesa-salon"],
  },
  {
    name: "WE Games / DGT Set de Torneo FIDE Plomado",
    tag: "Estándar Oficial de Club y Torneo",
    squareMm: "55 – 57 mm enrollable",
    kingMm: "95 mm triple peso",
    stauntonSize: "Staunton Nº 5 FIDE",
    why: "Tablero de vinilo o silicona lavable con coordenadas y piezas Staunton plomadas irrompibles con bolsa de transporte.",
    priceRange: "25 – 55 €/$",
    queryES: "ajedrez torneo FIDE piezas staunton plomadas vinilo bolsa",
    queryUS: "WE Games tournament Staunton weighted chess set rollup",
    reviewSlug: "mejores-sets-ajedrez-torneo-fide",
    exp: ["club-torneo", "hogar"],
    ages: ["8-14", "adulto"],
    budgets: ["economico", "medio"],
    spaces: ["enrollable", "mesa-salon"],
  },
  {
    name: "Chessnut Air (Smart Board RFID Bluetooth)",
    tag: "Mejor Tablero Electrónico Calidad-Precio",
    squareMm: "35 mm madera con LEDs",
    kingMm: "65 mm sensores RFID",
    stauntonSize: "Smart Board Compacto",
    why: "Reconoce cada pieza individualmente, se conecta en segundos a Chess.com y Lichess e ilumina la jugada rival con LEDs discretos.",
    priceRange: "199 – 249 €/$",
    queryES: "Chessnut Air tablero ajedrez electronico",
    queryUS: "Chessnut Air electronic chess board",
    reviewSlug: "chessnut-air-analisis-opiniones",
    exp: ["online-ia", "hogar", "club-torneo"],
    ages: ["8-14", "adulto", "regalo"],
    budgets: ["premium", "alto"],
    spaces: ["compacto", "viaje", "mesa-salon"],
  },
  {
    name: "DGT Centaur (Entrenador Autónomo e-Ink)",
    tag: "Mejor Ajedrez Electrónico Sin Pantallas",
    squareMm: "48 mm sensores de tacto",
    kingMm: "86 mm piezas plomadas",
    stauntonSize: "Staunton Nº 5 Adaptativo",
    why: "No necesita móvil ni ordenador: su motor Stockfish adaptativo ajusta automáticamente la dificultad a tu fuerza real en cada partida.",
    priceRange: "349 – 429 €/$",
    queryES: "DGT Centaur ajedrez electronico",
    queryUS: "DGT Centaur smart chess board",
    reviewSlug: "dgt-centaur-analisis-opiniones",
    exp: ["online-ia", "club-torneo", "hogar"],
    ages: ["adulto", "regalo"],
    budgets: ["premium"],
    spaces: ["mesa-salon"],
  },
  {
    name: "House of Staunton Grandmaster Madera Noble",
    tag: "Colección y Lujo de Torneo",
    squareMm: "57 mm nogal / arce",
    kingMm: "101 mm (4.0\") triple peso",
    stauntonSize: "Staunton Nº 6 Lujo",
    why: "Acabado de ebanistería con piezas torneadas, base de billar pesada y doble dama para jugadores exigentes y regalos memorables.",
    priceRange: "180 – 320 €/$",
    queryES: "House of Staunton ajedrez madera piezas pesadas",
    queryUS: "House of Staunton Grandmaster chess set",
    reviewSlug: "house-of-staunton-grandmaster-analisis",
    exp: ["club-torneo", "hogar"],
    ages: ["adulto", "regalo"],
    budgets: ["premium", "alto"],
    spaces: ["mesa-salon"],
  },
  {
    name: "Peradix Ajedrez Magnético Plegable 25×25 cm",
    tag: "Ultraportátil Económico de Viaje",
    squareMm: "28 mm magnético",
    kingMm: "49 mm viaje",
    stauntonSize: "Bolsillo / Mochila",
    why: "Cabe en cualquier mochila o bandeja de avión, resiste golpes y mantiene las piezas firmes en trayectos con movimiento.",
    priceRange: "14 – 22 €/$",
    queryES: "Peradix ajedrez magnetico plegable viaje",
    queryUS: "Peradix magnetic travel folding chess set",
    reviewSlug: "mejores-ajedreces-magneticos-viaje",
    exp: ["nino-cero", "hogar"],
    ages: ["8-14", "adulto"],
    budgets: ["economico"],
    spaces: ["viaje"],
  },
];

export default function ChessBoardSelector({
  publishedSlugs,
  standalone = false,
}: {
  publishedSlugs: string[];
  standalone?: boolean;
}) {
  const [exp, setExp] = useState<ExperienceLevel>("hogar");
  const [age, setAge] = useState<AgeGroup>("adulto");
  const [budget, setBudget] = useState<BudgetTier>("medio");
  const [space, setSpace] = useState<SpaceType>("mesa-salon");

  const pubSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

  const specSummary = useMemo(() => {
    if (space === "viaje") {
      return {
        escaque: "28 – 38 mm (tablero 25 a 32 cm)",
        rey: "50 – 65 mm (Staunton Nº 2–3 magnético)",
        material: "Madera plegable o ABS con imán fuerte",
      };
    }
    if (space === "compacto") {
      return {
        escaque: "38 – 45 mm (tablero 35 a 40 cm)",
        rey: "70 – 78 mm (Staunton Nº 4)",
        material: "Madera plegable con fieltro o Smart Board compacto",
      };
    }
    if (space === "enrollable" || exp === "club-torneo") {
      return {
        escaque: "50 – 57 mm reglamentario FIDE (tablero 50×50 cm)",
        rey: "90 – 97 mm (Staunton Nº 5 plomado)",
        material: "Silicona / vinilo antideslizante o madera de torneo",
      };
    }
    return {
      escaque: "48 – 55 mm (tablero 45 a 54 cm)",
      rey: "85 – 100 mm (Staunton Nº 5–6)",
      material: "Madera noble (haya, nogal, caoba) o Smart Board de salón",
    };
  }, [exp, space]);

  const recommendations = useMemo(() => {
    const scored = CATALOG.map((item) => {
      let score = 0;
      if (item.exp.includes(exp)) score += 4;
      if (item.ages.includes(age)) score += 3;
      if (item.budgets.includes(budget)) score += 3;
      if (item.spaces.includes(space)) score += 4;
      return { item, score };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 3).map((s) => s.item);
  }, [exp, age, budget, space]);

  return (
    <section
      id="selector-tableros"
      className="scroll-mt-20 border-y border-[#e5d2bf] bg-white py-14 sm:py-20"
    >
      <div className="wrap">
        <div className="max-w-3xl">
          <span className="font-script-note text-2xl font-bold text-[#c4793a]">
            configurador inteligente según tu espacio y presupuesto
          </span>
          {standalone ? (
            <h1 className="mt-1 font-display text-3xl font-black tracking-tight text-[#261810] sm:text-5xl">
              Selector Inteligente de Tableros de Ajedrez
            </h1>
          ) : (
            <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-[#261810] sm:text-5xl">
              ¿Qué Tablero de Ajedrez Comprar? Selector por Edad, Espacio y Nivel
            </h2>
          )}
          <p className="mt-2.5 text-sm sm:text-base text-[#563d2d]">
            Indica tu perfil en 4 clics y calculamos la medida exacta de escaque en milímetros, altura de Rey Staunton y los 3 modelos reales de Amazon que mejor encajan contigo.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-5 rounded-[2rem] border border-[#e5d2bf] bg-[#faf3ec] p-6">
            <div>
              <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#563d2d]">
                1. Experiencia y objetivo
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "nino-cero", label: "Empezar desde 0" },
                    { id: "hogar", label: "Jugar en casa" },
                    { id: "club-torneo", label: "Club / Torneo FIDE" },
                    { id: "online-ia", label: "Online / IA Smart" },
                  ] as { id: ExperienceLevel; label: string }[]
                ).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setExp(o.id)}
                    className={`rounded-2xl px-3 py-2.5 text-xs font-extrabold transition-colors cursor-pointer ${
                      exp === o.id
                        ? "bg-[#261810] text-[#e8c39e]"
                        : "border border-[#e5d2bf] bg-white text-[#563d2d] hover:border-[#261810]"
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#563d2d]">
                2. Edad / Destinatario
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "3-7", label: "Niños 3–7 años" },
                    { id: "8-14", label: "Jóvenes 8–14 años" },
                    { id: "adulto", label: "Adultos" },
                    { id: "regalo", label: "Regalo / Colección" },
                  ] as { id: AgeGroup; label: string }[]
                ).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setAge(o.id)}
                    className={`rounded-2xl px-3 py-2.5 text-xs font-extrabold transition-colors cursor-pointer ${
                      age === o.id
                        ? "bg-[#261810] text-[#e8c39e]"
                        : "border border-[#e5d2bf] bg-white text-[#563d2d] hover:border-[#261810]"
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#563d2d]">
                3. Presupuesto aproximado
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "economico", label: "Menos de 30 €/$" },
                    { id: "medio", label: "30 – 75 €/$" },
                    { id: "alto", label: "75 – 180 €/$" },
                    { id: "premium", label: "+180 €/$ (Smart/Lujo)" },
                  ] as { id: BudgetTier; label: string }[]
                ).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setBudget(o.id)}
                    className={`rounded-2xl px-3 py-2.5 text-xs font-extrabold transition-colors cursor-pointer ${
                      budget === o.id
                        ? "bg-[#261810] text-[#e8c39e]"
                        : "border border-[#e5d2bf] bg-white text-[#563d2d] hover:border-[#261810]"
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#563d2d]">
                4. Espacio disponible
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "viaje", label: "Bolsillo / Viaje" },
                    { id: "compacto", label: "Escritorio 30–40 cm" },
                    { id: "mesa-salon", label: "Mesa Salón 45–55 cm" },
                    { id: "enrollable", label: "Enrollable / Bolsa" },
                  ] as { id: SpaceType; label: string }[]
                ).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setSpace(o.id)}
                    className={`rounded-2xl px-3 py-2.5 text-xs font-extrabold transition-colors cursor-pointer ${
                      space === o.id
                        ? "bg-[#261810] text-[#e8c39e]"
                        : "border border-[#e5d2bf] bg-white text-[#563d2d] hover:border-[#261810]"
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-7 space-y-5">
            {/* Calculated Technical Specs Banner */}
            <div className="rounded-[2rem] bg-[#261810] p-6 text-[#faf3ec]">
              <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#e8c39e]">
                Especificación Óptima Calculada para tu Perfil
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-white/8 p-3.5">
                  <span className="block font-mono text-[10px] uppercase text-[#e8c39e]">Escaque Ideal</span>
                  <span className="mt-1 block text-xs font-bold text-white">{specSummary.escaque}</span>
                </div>
                <div className="rounded-2xl bg-white/8 p-3.5">
                  <span className="block font-mono text-[10px] uppercase text-[#e8c39e]">Altura de Rey</span>
                  <span className="mt-1 block text-xs font-bold text-white">{specSummary.rey}</span>
                </div>
                <div className="rounded-2xl bg-white/8 p-3.5">
                  <span className="block font-mono text-[10px] uppercase text-[#e8c39e]">Formato Clave</span>
                  <span className="mt-1 block text-xs font-bold text-white">{specSummary.material}</span>
                </div>
              </div>
            </div>

            {/* Top 3 Matching Amazon Models */}
            <div className="space-y-4">
              {recommendations.map((rec, idx) => (
                <div
                  key={rec.name}
                  className="mpa-card rounded-3xl border border-[#e5d2bf] bg-[#faf3ec]/70 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#261810] font-mono text-[11px] font-black text-[#e8c39e]">
                          #{idx + 1}
                        </span>
                        <span className="rounded-full bg-[#e8c39e]/70 px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase text-[#261810]">
                          {rec.tag}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-[#563d2d]">
                          {rec.priceRange}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-black text-[#261810]">
                        {rec.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#563d2d]">{rec.why}</p>
                      <p className="mt-2 font-mono text-[11px] text-[#3d6348] font-bold">
                        Escaque: {rec.squareMm} · Rey: {rec.kingMm} · {rec.stauntonSize}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <AmazonButton queryES={rec.queryES} queryUS={rec.queryUS} compact />
                    {pubSet.has(rec.reviewSlug) && (
                      <Link
                        href={`/${rec.reviewSlug}/`}
                        className="rounded-full border border-[#261810]/20 bg-white px-4 py-2 text-xs font-extrabold text-[#261810] hover:border-[#261810]"
                      >
                        Leer análisis completo →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
