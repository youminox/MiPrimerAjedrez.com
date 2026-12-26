import Link from "next/link";

const LINEUP = [
  {
    id: "madera",
    scriptLabel: "Clásicos & Viaje",
    badge: "Wegiel · Staunton Nº 5 · Amerous",
    title: "Madera Noble y Magnéticos",
    desc: "Tableros artesanales europeos en haya, nogal y caoba, estuches plegables con fieltro y sets magnéticos de viaje que nunca pierden posición.",
    href: "/categoria/ajedrez-de-madera/",
    bg: "bg-[#f4d78b]",
    scale: "lg:scale-95",
    code: "STAUNTON",
  },
  {
    id: "electronicos",
    scriptLabel: "Entrena Online & IA",
    badge: "Chessnut · DGT · Millennium · Square Off",
    title: "Smart Boards y Electrónicos",
    desc: "Tableros con sensores RFID y LEDs para jugar partidas de Chess.com y Lichess sobre madera real o entrenar sin pantallas contra Stockfish.",
    href: "/categoria/tableros-electronicos/",
    bg: "bg-[#e8c39e]",
    scale: "lg:scale-105 lg:-translate-y-3",
    code: "RFID + IA",
  },
  {
    id: "torneo",
    scriptLabel: "Club & Progreso ELO",
    badge: "DGT 2500/3000 · Leap · Capablanca · Grau",
    title: "Relojes FIDE, Torneo y Libros",
    desc: "Temporizadores homologados con incremento Fischer, sets enrollables de vinilo/silicona plomados y manuales clásicos en español por nivel.",
    href: "/categoria/relojes-de-ajedrez/",
    bg: "bg-[#e7a994]",
    scale: "lg:scale-95",
    code: "FIDE + ELO",
  },
];

export default function EquipmentLineupShowcase() {
  return (
    <section
      id="lineas-equipamiento"
      className="relative overflow-hidden bg-[#faf3ec] py-16 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-6 top-12 hidden h-16 w-16 items-center justify-center rounded-full bg-[#e8c39e]/50 font-mono text-xs font-black text-[#261810]/45 blur-[1px] lg:flex"
      >
        e4
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-8 top-20 hidden h-20 w-20 items-center justify-center rounded-full bg-[#f4d78b]/50 font-mono text-xs font-black text-[#261810]/45 blur-[1px] lg:flex"
      >
        O-O
      </div>

      <div className="wrap relative z-10">
        <div className="mx-auto max-w-3xl text-center reveal">
          <h2 className="font-display text-4xl font-black leading-[1.02] tracking-[-0.03em] text-[#261810] sm:text-6xl">
            Equipamiento real, al ritmo de tu progreso.
            <span className="mt-1 block text-[#c4793a]">
              ¿Cómo prefieres jugar hoy?
            </span>
          </h2>
        </div>

        <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3 lg:gap-8">
          {LINEUP.map((item, idx) => (
            <div key={item.id} className="flex flex-col items-center">
              <div className="mb-3 flex flex-col items-center">
                <span className="font-script-note text-2xl font-bold text-[#261810]">
                  {item.scriptLabel}
                </span>
                <svg
                  width="36"
                  height="26"
                  viewBox="0 0 36 26"
                  fill="none"
                  className="text-[#261810]"
                  aria-hidden="true"
                >
                  <path
                    d={
                      idx === 0
                        ? "M6 2C12 10 18 16 24 22M24 22L16 21M24 22L23 14"
                        : idx === 2
                          ? "M30 2C24 10 18 16 12 22M12 22L20 21M12 22L13 14"
                          : "M18 2V22M18 22L12 16M18 22L24 16"
                    }
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <Link
                href={item.href}
                className={`mpa-card group flex h-full w-full flex-col justify-between rounded-[2.25rem] ${item.bg} p-7 text-left shadow-md ${item.scale}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white/80 px-3 py-1 font-mono text-[11px] font-black text-[#261810]">
                      {item.code}
                    </span>
                    <span className="text-[11px] font-extrabold text-[#261810]/75 text-right">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-2xl font-black tracking-tight text-[#261810] sm:text-3xl">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm font-medium leading-relaxed text-[#3a271c]">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-7 inline-flex items-center gap-2 font-display text-xs font-extrabold uppercase tracking-wider text-[#261810]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#261810] text-[#faf3ec] transition-transform group-hover:translate-x-1">
                    →
                  </span>
                  <span>Explorar comparativas</span>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
