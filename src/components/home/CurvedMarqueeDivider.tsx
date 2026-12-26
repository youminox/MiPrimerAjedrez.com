const TICKER_ITEMS = [
  "CHESSNUT AIR & PRO RFID",
  "DGT CENTAUR & PEGASUS",
  "STAUNTON Nº 5 REY 95 MM",
  "WEGIEL AMBASSADOR 54 CM",
  "RELOJ FIDE DGT 2500 & 3000",
  "LEAP PQ9907S INCREMENTO FISCHER",
  "SISTEMA LONDRES & GAMBITO DE DAMA",
  "APERTURA ITALIANA & RUY LÓPEZ",
  "AMEROUS MAGNÉTICO MADERA 15\"",
  "STORY TIME CHESS & LEGO 40719",
];

export default function CurvedMarqueeDivider() {
  const repeated = [...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <div className="relative overflow-hidden bg-[#faf3ec]">
      <div className="h-8 bg-[#e8c39e]" aria-hidden="true" />

      <div className="relative -mt-6">
        <div
          className="relative -mx-8 -rotate-1 bg-[#261810] py-4 shadow-md sm:py-5"
          style={{ borderRadius: "100% 100% 0 0 / 28px 28px 0 0" }}
        >
          <div className="juno-marquee-track flex items-center gap-8 whitespace-nowrap font-display text-sm font-black uppercase tracking-wider text-[#faf3ec] sm:text-base">
            {repeated.map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-8">
                <span>{item}</span>
                <span className="text-[#e8c39e]">•</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="wrap pt-5 text-center">
        <p className="font-script-note text-2xl font-bold text-[#261810] sm:text-3xl">
          mueve tu primera pieza aquí abajo y descubre tu nivel real
        </p>
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          className="mx-auto mt-1 text-[#261810]"
          aria-hidden="true"
        >
          <path
            d="M16 4C14 12 18 19 16 27M16 27L10 21M16 27L22 21"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
