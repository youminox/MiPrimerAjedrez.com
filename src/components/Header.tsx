"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  detectUserAmazonRegion,
  setUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import { openChessChat } from "@/lib/chat-constants";

export default function Header() {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setRegion(detail);
    };
    window.addEventListener("mpa-region-change", onChange);
    return () => window.removeEventListener("mpa-region-change", onChange);
  }, []);

  const toggleRegion = (next: AmazonStoreRegion) => {
    setRegion(next);
    setUserAmazonRegion(next);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#261810]/10 bg-[#faf3ec]/92 backdrop-blur-md">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#261810] text-base font-black text-[#e8c39e] shadow-sm transition-transform group-hover:scale-105">
            ♞
          </span>
          <span className="font-display text-base sm:text-lg font-black tracking-tight text-[#261810] lowercase">
            miprimerajedrez<span className="text-[#c4793a]">.com</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegación principal">
          <Link
            href="/entrenador/"
            className="rounded-full px-3.5 py-2 text-xs font-bold text-[#261810] hover:bg-[#e8c39e]/50 transition-colors"
          >
            Tablero Interactivo
          </Link>
          <Link
            href="/selector-de-tableros/"
            className="rounded-full px-3.5 py-2 text-xs font-bold text-[#563d2d] hover:bg-[#e8c39e]/50 hover:text-[#261810] transition-colors"
          >
            Selector Tableros
          </Link>
          <Link
            href="/categoria/tableros-electronicos/"
            className="rounded-full px-3.5 py-2 text-xs font-bold text-[#563d2d] hover:bg-[#e8c39e]/50 hover:text-[#261810] transition-colors"
          >
            Electrónicos
          </Link>
          <Link
            href="/categoria/ajedrez-de-madera/"
            className="rounded-full px-3.5 py-2 text-xs font-bold text-[#563d2d] hover:bg-[#e8c39e]/50 hover:text-[#261810] transition-colors"
          >
            Madera
          </Link>
          <Link
            href="/categoria/libros-aperturas-tactica/"
            className="rounded-full px-3.5 py-2 text-xs font-bold text-[#563d2d] hover:bg-[#e8c39e]/50 hover:text-[#261810] transition-colors"
          >
            Aperturas y Táctica
          </Link>
          <Link
            href="/guias/"
            className="rounded-full px-3.5 py-2 text-xs font-bold text-[#563d2d] hover:bg-[#e8c39e]/50 hover:text-[#261810] transition-colors"
          >
            Guías
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <div
            className="inline-flex items-center rounded-full border border-[#261810]/15 bg-[#f6ebe0] p-0.5 text-[11px] font-bold"
            role="group"
            aria-label="Tienda Amazon preferida"
          >
            <button
              type="button"
              onClick={() => toggleRegion("ES")}
              className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
                region === "ES"
                  ? "bg-[#261810] text-[#faf3ec]"
                  : "text-[#563d2d] hover:text-[#261810]"
              }`}
            >
              ES
            </button>
            <button
              type="button"
              onClick={() => toggleRegion("US")}
              className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
                region === "US"
                  ? "bg-[#261810] text-[#faf3ec]"
                  : "text-[#563d2d] hover:text-[#261810]"
              }`}
            >
              US/Latam
            </button>
          </div>

          <button
            type="button"
            onClick={() => openChessChat()}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#261810] px-4 py-2 text-xs font-extrabold text-[#faf3ec] hover:bg-[#3d281c] transition-colors cursor-pointer"
          >
            <span>♟️</span>
            <span>Entrenador IA</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Abrir menú"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#261810]/15 bg-white text-sm font-bold text-[#261810] lg:hidden cursor-pointer"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-[#261810]/10 bg-[#faf3ec] px-5 py-4 lg:hidden">
          <div className="flex flex-col gap-2 text-sm font-bold text-[#261810]">
            <Link href="/entrenador/" onClick={() => setMenuOpen(false)} className="rounded-xl bg-[#e8c39e]/55 px-3.5 py-2.5">
              ♟️ Tablero Interactivo, Problemas y Simulador
            </Link>
            <Link href="/selector-de-tableros/" onClick={() => setMenuOpen(false)} className="rounded-xl bg-[#f6ebe0] px-3.5 py-2.5">
              🎯 Selector Inteligente de Tableros
            </Link>
            <Link href="/categoria/tableros-electronicos/" onClick={() => setMenuOpen(false)} className="px-3.5 py-2">
              🤖 Tableros Electrónicos y Smart Boards
            </Link>
            <Link href="/categoria/ajedrez-de-madera/" onClick={() => setMenuOpen(false)} className="px-3.5 py-2">
              🪵 Ajedreces de Madera y Staunton
            </Link>
            <Link href="/categoria/ajedrez-magnetico-viaje/" onClick={() => setMenuOpen(false)} className="px-3.5 py-2">
              🧭 Ajedreces Magnéticos y de Viaje
            </Link>
            <Link href="/categoria/relojes-de-ajedrez/" onClick={() => setMenuOpen(false)} className="px-3.5 py-2">
              ⏱️ Relojes de Ajedrez Digitales FIDE
            </Link>
            <Link href="/categoria/piezas-torneo-accesorios/" onClick={() => setMenuOpen(false)} className="px-3.5 py-2">
              🏆 Piezas Staunton, Torneo y Accesorios
            </Link>
            <Link href="/categoria/ajedrez-ninos-tematicos/" onClick={() => setMenuOpen(false)} className="px-3.5 py-2">
              🧒 Ajedrez para Niños y Sets Temáticos
            </Link>
            <Link href="/categoria/libros-aperturas-tactica/" onClick={() => setMenuOpen(false)} className="px-3.5 py-2">
              ⚔️ Libros, Aperturas y Táctica
            </Link>
            <Link href="/categoria/estrategia-finales-entrenamiento/" onClick={() => setMenuOpen(false)} className="px-3.5 py-2">
              📘 Estrategia, Finales y Entrenamiento ELO
            </Link>
            <Link href="/guias/" onClick={() => setMenuOpen(false)} className="px-3.5 py-2">
              📚 Todas las Guías
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
