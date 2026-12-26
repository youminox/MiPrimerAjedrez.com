export const SITE_DOMAIN = "MiPrimerAjedrez.com";
export const SITE_NAME = "Mi Primer Ajedrez";
export const SITE_URL = "https://miprimerajedrez.com";
export const SITE_TAGLINE =
  "Aprende Ajedrez, Tablero Interactivo, Entrenador Táctico y Comparativas de Tableros en Amazon";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const LAUNCH_DATE_ISO = "2026-12-26";
export const ITEMS_PER_HUB_PAGE = 24;

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  domain: SITE_DOMAIN,
  url: SITE_URL,
};

export interface ClusterMeta {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  badge: string;
  accent: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "tableros-electronicos",
    name: "Tableros Electrónicos, Smart Boards e IA",
    shortName: "Tableros Electrónicos",
    icon: "🤖",
    badge: "Chessnut Air/Pro/Evo · DGT Centaur/Pegasus · Millennium · Stockfish",
    accent: "#C4793A",
    description:
      "Análisis técnicos de tableros inteligentes Bluetooth con sensores RFID o presión, computadoras autónomas sin móvil y guías de entrenamiento con Chess.com, Lichess y Stockfish.",
    seoTitle: "Tableros de Ajedrez Electrónicos, Smart Boards e IA — Guía y Análisis",
    seoDescription:
      "Compara Chessnut Air, Pro, Evo, DGT Centaur, DGT Pegasus, Millennium eONE, ChessGenius y Square Off Pro en Amazon España y USA/Latinoamérica.",
  },
  {
    id: "ajedrez-de-madera",
    name: "Ajedreces de Madera, Staunton y Colección",
    shortName: "Ajedreces de Madera",
    icon: "🪵",
    badge: "Wegiel · House of Staunton · Philos · Cayro · Yellow Mountain",
    accent: "#8E4B2B",
    description:
      "Juegos de ajedrez artesanales en haya, nogal, caoba y palisandro, medidas reglamentarias Staunton Nº 4–6, relación escaque-base y mantenimiento de maderas nobles.",
    seoTitle: "Ajedreces de Madera Artesanales, Plegables y Staunton — Comparativa",
    seoDescription:
      "Guía de compra de ajedreces de madera Wegiel Ambassador, Senator, House of Staunton, Philos, Cayro y Yellow Mountain Imports en Amazon.",
  },
  {
    id: "ajedrez-magnetico-viaje",
    name: "Ajedreces Magnéticos y de Viaje",
    shortName: "Magnéticos y Viaje",
    icon: "🧭",
    badge: "Amerous 15\" · Peradix · Aquamarine · Bolsillo · Reglas Clave",
    accent: "#3D6348",
    description:
      "Tableros magnéticos plegables de madera y bolsillo para tren, avión o vacaciones, murales de clase y guías prácticas de reglas especiales del ajedrez.",
    seoTitle: "Ajedreces Magnéticos y de Viaje (Madera y Bolsillo) — Mejores Modelos",
    seoDescription:
      "Compara ajedreces magnéticos Amerous, Peradix, Yellow Mountain Imports y Aquamarine Games junto a guías claras de enroque, captura al paso y tablas.",
  },
  {
    id: "relojes-de-ajedrez",
    name: "Relojes de Ajedrez Digitales y FIDE",
    shortName: "Relojes de Ajedrez",
    icon: "⏱️",
    badge: "DGT 3000 · DGT 2500 · DGT 2010 · Leap PQ9907S/PQ9918 · Fischer",
    accent: "#B85D38",
    description:
      "Relojes digitales homologados FIDE, temporizadores económicos con incremento Fischer y retardo Bronstein, relojes mecánicos y control del tiempo en blitz y torneos.",
    seoTitle: "Relojes de Ajedrez Digitales FIDE y Club (DGT y Leap) — Comparativa",
    seoDescription:
      "Análisis de relojes DGT 3000, DGT 2500, DGT 2010, DGT 1002 y Leap PQ9907S/PQ9918, más guías de incremento Fischer, ritmos blitz y apuros de tiempo.",
  },
  {
    id: "piezas-torneo-accesorios",
    name: "Piezas Staunton, Torneo y Accesorios",
    shortName: "Torneo y Accesorios",
    icon: "🏆",
    badge: "Staunton Triple Peso · Vinilo · Silicona · Mousepad · Bolsas · FIDE",
    accent: "#6B4E3D",
    description:
      "Equipamiento reglamentario de club y torneo: piezas Staunton plomadas con doble dama, tableros enrollables de vinilo/silicona, bolsas, planillas y notación algebraica.",
    seoTitle: "Sets de Ajedrez de Torneo FIDE, Piezas Plomadas y Accesorios",
    seoDescription:
      "Elige piezas Staunton triple peso, tableros enrollables de vinilo y silicona, bolsas de torneo y aprende notación algebraica y preparación FIDE.",
  },
  {
    id: "ajedrez-ninos-tematicos",
    name: "Ajedrez para Niños y Sets Temáticos",
    shortName: "Niños y Temáticos",
    icon: "🧒",
    badge: "Story Time Chess · No Stress Chess · LEGO 40719 · Harry Potter",
    accent: "#C27D2E",
    description:
      "Juegos educativos para iniciar a niños desde los 3 años, ediciones coleccionistas de Harry Potter, LEGO, Super Mario y Star Wars, y método paso a paso para enseñar a mover piezas.",
    seoTitle: "Ajedrez para Niños, Juegos Educativos y Sets Temáticos en Amazon",
    seoDescription:
      "Compara Story Time Chess, No Stress Chess, LEGO 40719 y ajedreces de Harry Potter o Star Wars junto con guías para enseñar ajedrez infantil en casa.",
  },
  {
    id: "libros-aperturas-tactica",
    name: "Libros, Aperturas y Táctica de Ajedrez",
    shortName: "Aperturas y Táctica",
    icon: "⚔️",
    badge: "Italiana · Ruy López · Siciliana · Sistema Londres · Gambitos · Mates",
    accent: "#9E3B2B",
    description:
      "Repertorios y tendencias más buscadas de aperturas, defensas y gambitos, patrones de jaque mate y motivos tácticos junto a los mejores libros de táctica en español.",
    seoTitle: "Aperturas, Defensas, Táctica y Libros de Ajedrez en Español",
    seoDescription:
      "Domina la Apertura Italiana, Ruy López, Siciliana, Caro-Kann, Sistema Londres, Gambito de Dama, mates rápidos y libros de táctica en español.",
  },
  {
    id: "estrategia-finales-entrenamiento",
    name: "Estrategia, Finales y Entrenamiento ELO",
    shortName: "Estrategia y Finales",
    icon: "📘",
    badge: "Capablanca · Grau · Silman · De la Villa · Lucena · Philidor · ELO",
    accent: "#3B5B6E",
    description:
      "Guías de estructuras de peones, juego posicional, finales teóricos obligatorios (Lucena, Philidor, oposición), planes para subir ELO y reseñas de manuales clásicos.",
    seoTitle: "Estrategia Posicional, Finales de Ajedrez y Libros Clásicos en Español",
    seoDescription:
      "Aprende estructuras de peones, finales fundamentales, planes de 800 a 1600 ELO y reseñas de Capablanca, Roberto Grau, Nimzowitsch, De la Villa y Silman.",
  },
];

export function getClusterById(id: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
