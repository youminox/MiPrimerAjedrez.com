#!/usr/bin/env node
/**
 * Builds data/seo-plan.json for MiPrimerAjedrez.com:
 * - 250 unique articles (130 transactional + 120 informational, 0% cannibalization)
 * - Exactly 20 requiresImage: true transactional items (all in Day-1 indexed wave)
 * - 50 Day-1 indexed articles (20%, 6-7 active in every one of the 8 clusters)
 * - 200 Vault articles (80%) dripped daily across 120 days (2026-12-27 to 2027-04-25, 50/month)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_PATH = path.join(ROOT, "data", "seo-plan.json");
const LAUNCH_DATE = "2026-12-26";

function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// Helper for concise entry authoring
// [cluster, subtype, slug, primaryKeyword, title, metaDescription, amazonBrandsModels, requiresImage, uniqueVisualBrief, day1Flag]
const TRANSACTIONAL_SPECS = [
  // =========================================================================
  // CLUSTER 1: tableros-electronicos (24 trans, 4 images, 5 Day-1)
  // =========================================================================
  [
    "tableros-electronicos", "top-ranking", "mejores-tableros-ajedrez-electronicos",
    "mejores tableros de ajedrez electronicos",
    "Mejores Tableros de Ajedrez Electrónicos y Smart Boards",
    "Comparativa real de los mejores tableros de ajedrez electrónicos en Amazon: Chessnut Air, DGT Centaur, DGT Pegasus, Millennium eONE y Square Off Pro.",
    ["Chessnut Air", "DGT Centaur", "DGT Pegasus", "Millennium eONE", "Square Off Pro"],
    true, "Modern wooden electronic smart chessboard with glowing warm square LEDs and Staunton pieces on an oak study desk", true,
  ],
  [
    "tableros-electronicos", "top-ranking", "mejores-computadoras-ajedrez-sin-pantallas",
    "mejores computadoras de ajedrez",
    "Mejores Computadoras de Ajedrez Autónomas sin Móvil ni Pantalla",
    "Ranking de computadoras y ordenadores de ajedrez autónomos para entrenar sin móvil: DGT Centaur, Millennium The King Performance, ChessGenius Pro y Lexibook.",
    ["DGT Centaur", "Millennium The King Performance", "Millennium ChessGenius Pro", "Lexibook ChessMan Elite"],
    false, null, true,
  ],
  [
    "tableros-electronicos", "product-type", "tableros-ajedrez-electronicos-chess-com-lichess",
    "tableros ajedrez electronicos compatibles chess.com lichess",
    "Tableros Electrónicos Compatibles con Chess.com y Lichess",
    "Qué tableros inteligentes funcionan de verdad en Chess.com y Lichess por Bluetooth sin cortes: Chessnut Air, Chessnut Pro, DGT Pegasus y Millennium eONE.",
    ["Chessnut Air", "Chessnut Pro", "DGT Pegasus", "Millennium eONE"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "product-type", "tableros-ajedrez-roboticos-movimiento-autonomo",
    "tablero ajedrez robotico piezas se mueven solas",
    "Tableros de Ajedrez Robóticos con Movimiento Autónomo",
    "Análisis de tableros de ajedrez cuyas piezas se mueven solas mediante imán motorizado: Square Off, ChessUp y alternativas inteligentes en Amazon.",
    ["Square Off Pro", "Square Off Grand Kingdom", "Chessnut Evo", "DGT Centaur"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "product-type", "tableros-ajedrez-electronicos-ninos-principiantes",
    "ajedrez electronico para niños principiantes",
    "Mejores Ajedreces Electrónicos para Niños y Principiantes",
    "Comparativa de tableros electrónicos con luces guía, voz y niveles bajos para aprender desde cero: Lexibook ChessMan Elite, Millennium ChessGenius y Chessnut Go.",
    ["Lexibook ChessMan Elite CG1300", "Lexibook Harry Potter Electronic", "Millennium ChessGenius", "Chessnut Go"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "brand", "mejores-tableros-ajedrez-dgt",
    "mejores tableros ajedrez dgt",
    "Mejores Tableros de Ajedrez DGT: Centaur, Pegasus y e-Board",
    "Guía completa de la marca oficial FIDE Digital Game Technology (DGT): diferencias entre DGT Centaur, DGT Pegasus y Smart Board en Amazon.",
    ["DGT Centaur", "DGT Pegasus", "DGT Smart Board", "DGT e-Board Walnut"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "brand", "mejores-tableros-ajedrez-chessnut",
    "tableros ajedrez chessnut comparativa modelos",
    "Mejores Tableros Inteligentes Chessnut: Air, Go, Pro y Evo",
    "Comparamos toda la gama Chessnut con reconocimiento individual RFID: qué diferencia al Air, Go, Pro y Evo y cuál elegir según tu uso.",
    ["Chessnut Air", "Chessnut Go", "Chessnut Pro", "Chessnut Evo"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "brand", "mejores-computadoras-ajedrez-millennium",
    "ajedrez electronico millennium modelos",
    "Mejores Computadoras de Ajedrez Millennium: Guía de Gama Alemana",
    "Comparativa de la gama Millennium en Amazon: eONE Bluetooth, ChessGenius, ChessGenius Pro y The King Performance de madera.",
    ["Millennium eONE", "Millennium ChessGenius", "Millennium ChessGenius Pro", "Millennium The King Performance"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "single-product", "dgt-centaur-analisis-opiniones",
    "dgt centaur analisis opiniones",
    "DGT Centaur: Análisis, Opiniones y Motor Stockfish Adaptativo",
    "Prueba a fondo del tablero electrónico DGT Centaur: pantalla e-Ink, sensores circulares, juego sin móvil, pros, contras y rivales en Amazon.",
    ["DGT Centaur", "Millennium The King Performance", "Chessnut Evo"],
    true, "Matte dark gray and white autonomous electronic chessboard with glowing circular rings around squares and weighted Staunton pieces in warm natural light", true,
  ],
  [
    "tableros-electronicos", "single-product", "dgt-pegasus-analisis-opiniones",
    "dgt pegasus analisis opiniones",
    "DGT Pegasus: Análisis, Conectividad Online y Opiniones Reales",
    "Análisis técnico del tablero Bluetooth DGT Pegasus para jugar en Lichess y Chess.com: sensores, luces LED, app DGT Chess, pros y contras.",
    ["DGT Pegasus", "Chessnut Air", "Millennium eONE"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "single-product", "chessnut-air-analisis-opiniones",
    "chessnut air analisis opiniones",
    "Chessnut Air: Análisis a Fondo del Smart Board RFID Más Vendido",
    "Todo sobre el tablero inteligente Chessnut Air: sensores RFID por pieza, compatibilidad con Chess.com y Lichess, batería y comparativa frente a rivales.",
    ["Chessnut Air", "DGT Pegasus", "Millennium eONE"],
    true, "Compact wooden smart chess board with warm wood squares, subtle LED corner lights, and sleek smartphone resting nearby on minimalist birch table", true,
  ],
  [
    "tableros-electronicos", "single-product", "chessnut-pro-analisis-opiniones",
    "chessnut pro analisis opiniones",
    "Chessnut Pro: Análisis del Smart Board de Madera Tamaño Torneo",
    "Reseña técnica del Chessnut Pro (escaques de 55 mm y piezas Staunton de madera con chip RFID): para quién compensa frente al Chessnut Air.",
    ["Chessnut Pro", "Chessnut Air", "DGT Smart Board"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "single-product", "chessnut-go-analisis-opiniones",
    "chessnut go analisis opiniones",
    "Chessnut Go: Análisis del Tablero Electrónico Magnético de Viaje",
    "Opiniones y ficha técnica del Chessnut Go ultraportátil con imanes, reconocimiento RFID y conexión Bluetooth para jugar online en cualquier viaje.",
    ["Chessnut Go", "Chessnut Air", "Millennium eONE"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "single-product", "chessnut-evo-analisis-opiniones",
    "chessnut evo analisis opiniones",
    "Chessnut Evo: Análisis del Tablero con Pantalla Android e IA",
    "Evaluamos el Chessnut Evo con pantalla táctil integrada, motores Maia y Stockfish y entrenamiento de partidas sin necesidad de teléfono externo.",
    ["Chessnut Evo", "DGT Centaur", "Chessnut Pro"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "single-product", "millennium-eone-analisis-opiniones",
    "millennium eone analisis opiniones",
    "Millennium eONE: Análisis del Tablero Online Compacto Alemán",
    "Análisis detallado del Millennium eONE: 81 LEDs integrados, sensores de presión suaves, autonomía USB-C y rendimiento real en Lichess y Chess.com.",
    ["Millennium eONE", "Chessnut Air", "DGT Pegasus"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "single-product", "millennium-chessgenius-analisis-opiniones",
    "millennium chessgenius analisis",
    "Millennium ChessGenius: Análisis de la Computadora Portátil de 2000 ELO",
    "Reseña completa del Millennium ChessGenius: tablero de presión compacto, niveles para principiantes y club, modo entrenador y uso con pilas.",
    ["Millennium ChessGenius", "Millennium ChessGenius Pro", "Lexibook ChessMan Elite"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "single-product", "millennium-chessgenius-pro-analisis",
    "millennium chessgenius pro analisis",
    "Millennium ChessGenius Pro: Análisis, ELO Real y Opiniones",
    "Comprobamos qué mejora el Millennium ChessGenius Pro frente a la versión básica: procesador ARM más rápido, pantalla retroiluminada y >2200 ELO.",
    ["Millennium ChessGenius Pro", "Millennium ChessGenius", "Millennium The King Performance"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "single-product", "millennium-the-king-performance-analisis",
    "millennium the king performance analisis",
    "Millennium The King Performance: Análisis del Tablero de Madera con IA",
    "Reseña del ordenador de ajedrez de madera real Millennium The King Performance: motor de Johan de Koning, personalidades humanas y sensores de 81 LEDs.",
    ["Millennium The King Performance", "DGT Centaur", "Chessnut Pro"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "single-product", "square-off-pro-analisis-opiniones",
    "square off pro analisis opiniones",
    "Square Off Pro: Análisis del Tablero Enrollable Inteligente",
    "Evaluamos el Square Off Pro de silicona enrollable tamaño torneo con LEDs integrados, bolsa portátil y conexión a app para partidas online.",
    ["Square Off Pro", "Chessnut Air", "DGT Pegasus"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "single-product", "lexibook-chessman-elite-cg1300-analisis",
    "lexibook chessman elite cg1300 analisis",
    "Lexibook ChessMan Elite CG1300: Análisis del Ajedrez Electrónico Escolar",
    "Opiniones del Lexibook ChessMan Elite CG1300 con 64 niveles de dificultad, 16 LEDs indicadores, modo aprendizaje y botón de ayuda para niños.",
    ["Lexibook ChessMan Elite CG1300", "Millennium ChessGenius", "Lexibook ChessLight"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "vs-comparison", "chessnut-air-vs-dgt-pegasus",
    "chessnut air vs dgt pegasus",
    "Chessnut Air vs DGT Pegasus: Qué Smart Board Comprar",
    "Comparativa cara a cara entre Chessnut Air y DGT Pegasus: sensores RFID vs detección de movimiento, tamaño de escaque, apps y relación calidad-precio.",
    ["Chessnut Air", "DGT Pegasus"],
    true, "Two modern electronic smart chessboards arranged side by side on a sunlit architectural desk comparing compact wood finish and minimalist matte finish", true,
  ],
  [
    "tableros-electronicos", "vs-comparison", "dgt-centaur-vs-millennium-the-king-performance",
    "dgt centaur vs millennium the king performance",
    "DGT Centaur vs Millennium The King Performance: Duelo Sin Móvil",
    "Enfrentamos los dos mejores tableros autónomos de ajedrez: Stockfish adaptativo en e-Ink frente al motor clásico de personalidades en madera real.",
    ["DGT Centaur", "Millennium The King Performance"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "vs-comparison", "chessnut-air-vs-millennium-eone",
    "chessnut air vs millennium eone",
    "Chessnut Air vs Millennium eONE: Comparativa de Smart Boards",
    "Duelo técnico entre Chessnut Air (madera con RFID) y Millennium eONE (sensores de presión y 81 LEDs): cuál conviene para blitz y estudio.",
    ["Chessnut Air", "Millennium eONE"],
    false, null, false,
  ],
  [
    "tableros-electronicos", "vs-comparison", "millennium-chessgenius-vs-chessgenius-pro",
    "millennium chessgenius vs chessgenius pro",
    "Millennium ChessGenius vs ChessGenius Pro: Diferencias Reales",
    "Comparamos velocidad de cálculo, pantalla, niveles ELO y precio entre Millennium ChessGenius estándar y la edición Pro para decidir sin gastar de más.",
    ["Millennium ChessGenius", "Millennium ChessGenius Pro"],
    false, null, false,
  ],

  // =========================================================================
  // CLUSTER 2: ajedrez-de-madera (22 trans, 4 images, 5 Day-1)
  // =========================================================================
  [
    "ajedrez-de-madera", "top-ranking", "mejores-tableros-ajedrez-madera",
    "mejores tableros de ajedrez de madera",
    "Mejores Tableros y Juegos de Ajedrez de Madera Calidad-Precio",
    "Ranking verificado de los mejores ajedreces de madera en Amazon: Wegiel Ambassador, House of Staunton, Philos, Cayro y Yellow Mountain Imports.",
    ["Wegiel Ambassador", "House of Staunton Grandmaster", "Philos Nogal", "Cayro Madera Deluxe", "Yellow Mountain Imports"],
    true, "Handcrafted walnut and maple wooden chessboard with polished carved Staunton pieces resting on a sunlit library table", true,
  ],
  [
    "ajedrez-de-madera", "top-ranking", "mejores-ajedreces-lujo-regalar",
    "mejores ajedreces de lujo madera para regalar",
    "Mejores Ajedreces de Lujo y Madera Noble para Regalar",
    "Selección de juegos de ajedrez de alta gama en madera noble, piezas pesadas Staunton y estuches artesanales para regalos memorables en Amazon.",
    ["House of Staunton Grandmaster", "Wegiel Ambassador 54 cm", "Wegiel Consul 48 cm", "Philos Staunton Palisandro"],
    false, null, true,
  ],
  [
    "ajedrez-de-madera", "product-type", "tableros-ajedrez-madera-plegables-fieltro",
    "tablero ajedrez madera plegable con fieltro",
    "Mejores Tableros de Ajedrez de Madera Plegables con Estuche",
    "Comparativa de ajedreces de madera plegables con cierre metálico y bandeja interior de fieltro verde para guardar cada pieza protegida.",
    ["Wegiel Senator 41 cm", "Wegiel Ambassador 54 cm", "Yellow Mountain Imports Folding", "Peradix 3 en 1 Madera"],
    false, null, false,
  ],
  [
    "ajedrez-de-madera", "product-type", "ajedrez-madera-profesional-staunton-5-6",
    "ajedrez madera profesional staunton 5 y 6",
    "Juegos de Ajedrez de Madera Profesionales Staunton Nº 5 y Nº 6",
    "Guía de compra de tableros de madera reglamentarios con escaque de 50 a 58 mm y piezas Staunton Nº 5 y Nº 6 plomadas con doble dama.",
    ["Wegiel Tournament Nº 5", "House of Staunton Club Wooden", "Philos Staunton Nº 5", "DGT Wooden Board Walnut"],
    false, null, false,
  ],
  [
    "ajedrez-de-madera", "product-type", "ajedrez-damas-backgammon-3-en-1-madera",
    "ajedrez damas backgammon 3 en 1 madera",
    "Mejores Juegos 3 en 1 de Madera: Ajedrez, Damas y Backgammon",
    "Analizamos los estuches de madera plegables 3 en 1 más vendidos en Amazon (Peradix, Philos, Cayro y Amerous) revisando acabados y tamaño real.",
    ["Peradix 3 en 1 Madera 38 cm", "Philos 3 en 1 Haya", "Cayro 3 en 1 Madera", "Amerous 3 en 1 Madera"],
    false, null, false,
  ],
  [
    "ajedrez-de-madera", "product-type", "mesas-ajedrez-madera-cajones",
    "mesa de ajedrez de madera con cajones",
    "Mesas de Ajedrez de Madera y Tableros con Cajones de Almacenaje",
    "Comparativa de tableros de salón con cajones deslizantes y mesas auxiliares de madera para mantener tu ajedrez siempre montado y ordenado.",
    ["WE Games Chess Set with Drawers", "Yellow Mountain Imports Drawer Chess", "Philos Tablero con Cajones"],
    false, null, false,
  ],
  [
    "ajedrez-de-madera", "product-type", "tableros-ajedrez-madera-economicos",
    "ajedrez de madera barato menos de 40 euros",
    "Mejores Ajedreces de Madera Económicos por Menos de 40 €/$",
    "Qué juegos de ajedrez de madera real merecen la pena con presupuesto ajustado: Cayro, Peradix, Philos básico y Amerous en Amazon.",
    ["Cayro Ajedrez Madera 30 cm", "Peradix Madera Plegable", "Amerous 12 Pulgadas", "Philos Madera Escolar"],
    false, null, false,
  ],
  [
    "ajedrez-de-madera", "brand", "mejores-ajedreces-madera-wegiel",
    "mejores ajedreces madera wegiel",
    "Mejores Ajedreces de Madera Wegiel: Ambassador, Senator y Consul",
    "Guía completa del fabricante artesanal polaco M. Wegiel: comparamos tamaños, maderas de haya y abedul, peso y acabados de toda su colección.",
    ["Wegiel Ambassador 54 cm", "Wegiel Senator 41 cm", "Wegiel Consul 48 cm", "Wegiel Tournament Nº 5"],
    true, "European handcrafted wooden chess box opened showing custom green felt fitted slots and tall carved birch Staunton pieces on warm tabletop", true,
  ],
  [
    "ajedrez-de-madera", "brand", "mejores-ajedreces-yellow-mountain-imports",
    "ajedrez yellow mountain imports modelos",
    "Mejores Ajedreces Yellow Mountain Imports: Madera y Viaje",
    "Revisión completa de los tableros más buscados de Yellow Mountain Imports en Amazon: sets de palisandro, plegables con fieltro y magnéticos.",
    ["Yellow Mountain Imports Folding Wood", "Yellow Mountain Imports Magnetic Velour", "Yellow Mountain Imports Staunton Club"],
    false, null, false,
  ],
  [
    "ajedrez-de-madera", "brand", "mejores-ajedreces-madera-philos",
    "ajedrez madera philos comparativa",
    "Mejores Juegos de Ajedrez de Madera Philos: Calidad Alemana",
    "Analizamos el catálogo de la marca alemana Philos en Amazon España y Europa: estuches de nogal y arce, Staunton escolares y 3 en 1.",
    ["Philos 2612 Estuche Madera", "Philos Staunton Nogal Arce", "Philos 3 en 1 Madera", "Philos Magnético Madera"],
    false, null, false,
  ],
  [
    "ajedrez-de-madera", "brand", "mejores-ajedreces-cayro",
    "ajedrez cayro madera modelos",
    "Mejores Ajedreces Cayro: Madera Deluxe, Escolar y Caja Metálica",
    "Guía de compra de la marca española Cayro en Amazon: modelos de madera barnizada, kits escolares con caja y versiones magnéticas de viaje.",
    ["Cayro Ajedrez Madera Deluxe", "Cayro Staunton Nº 5", "Cayro Magnético Caja Metálica", "Cayro 3 en 1 Madera"],
    false, null, false,
  ],
  [
    "ajedrez-de-madera", "single-product", "wegiel-ambassador-54-cm-analisis",
    "wegiel ambassador 54 cm analisis",
    "Wegiel Ambassador 54 cm: Análisis del Ajedrez Artesanal Europeo",
    "Reseña a fondo del icónico Wegiel Ambassador de 54×54 cm: Rey de 110 mm, pirograbado artesanal, cuna de fieltro verde, pros, contras y rivales.",
    ["Wegiel Ambassador 54 cm", "Wegiel Consul 48 cm", "Wegiel Senator 41 cm"],
    true, "Large 54 cm handcrafted wooden chess board with burnt ornamental border details and tall polished wooden King and Queen in warm afternoon window light", true,
  ],
  [
    "ajedrez-de-madera", "single-product", "wegiel-senator-41-cm-analisis",
    "wegiel senator 41 cm analisis",
    "Wegiel Senator 41 cm: Análisis del Ajedrez Plegable de Haya y Abedul",
    "Evaluamos el Wegiel Senator de 41×41 cm con piezas Staunton de 80 mm: el tamaño intermedio más equilibrado para jugar en cualquier mesa.",
    ["Wegiel Senator 41 cm", "Wegiel Ambassador 54 cm", "Philos Estuche Madera"],
    false, null, false,
  ],
  [
    "ajedrez-de-madera", "single-product", "wegiel-tournament-5-6-analisis",
    "wegiel tournament 5 6 madera analisis",
    "Wegiel Tournament Nº 5 y Nº 6: Análisis del Tablero de Club en Madera",
    "Análisis del Wegiel Tournament de caoba y sicómoro con piezas Staunton reglamentarias plomadas: ideal para partidas serias en casa y clubes.",
    ["Wegiel Tournament Nº 5", "Wegiel Tournament Nº 6", "House of Staunton Club"],
    false, null, false,
  ],
  [
    "ajedrez-de-madera", "single-product", "wegiel-consul-48-cm-analisis",
    "wegiel consul 48 cm analisis",
    "Wegiel Consul 48 cm: Análisis, Medidas Reales y Opiniones",
    "Todo sobre el Wegiel Consul de 48×48 cm: el punto exacto entre el Senator compacto y el gran Ambassador, con piezas de 85 mm talladas a mano.",
    ["Wegiel Consul 48 cm", "Wegiel Ambassador 54 cm", "Wegiel Senator 41 cm"],
    false, null, false,
  ],
  [
    "ajedrez-de-madera", "single-product", "house-of-staunton-grandmaster-analisis",
    "house of staunton grandmaster analisis",
    "House of Staunton Grandmaster: Análisis del Juego Pesado de Colección",
    "Reseña detallada del set House of Staunton Grandmaster: triple peso, madera noble torneada, fieltro de billar, doble dama y comparativa de lujo.",
    ["House of Staunton Grandmaster", "Wegiel Tournament Nº 6", "Yellow Mountain Imports Staunton"],
    true, "Close-up luxury Staunton rosewood and boxwood weighted chess knight and king on a rich dark walnut tournament chessboard with crisp daylight", true,
  ],
  [
    "ajedrez-de-madera", "single-product", "philos-estuche-madera-nogal-arce-analisis",
    "philos ajedrez estuche madera nogal arce",
    "Philos Estuche de Madera Nogal y Arce: Análisis y Opiniones",
    "Evaluamos el clásico set Philos con tablero de nogal y arce y piezas Staunton con fieltro: relación calidad-precio para familias y aficionados.",
    ["Philos Estuche Madera Nogal Arce", "Wegiel Senator 41 cm", "Cayro Madera Deluxe"],
    false, null, false,
  ],
  [
    "ajedrez-de-madera", "single-product", "cayro-ajedrez-madera-deluxe-analisis",
    "cayro ajedrez madera deluxe analisis",
    "Cayro Ajedrez de Madera Deluxe: Análisis, Tamaño y Opiniones",
    "Análisis del ajedrez Cayro de madera con estuche y cierre metálico en Amazon España: medidas reales, resistencia para uso escolar y familiar.",
    ["Cayro Ajedrez Madera Deluxe", "Philos Estuche Madera", "Peradix Madera 3 en 1"],
    false, null, false,
  ],
  [
    "ajedrez-de-madera", "single-product", "peradix-ajedrez-madera-3-en-1-analisis",
    "peradix ajedrez madera plegable 3 en 1",
    "Peradix Ajedrez de Madera Plegable 3 en 1 (38 cm): Análisis Real",
    "Probamos el superventas de Amazon Peradix 3 en 1 (ajedrez, damas y backgammon): calidad del acabado, sujeción de las piezas y pros/contras.",
    ["Peradix Madera Plegable 3 en 1", "Amerous 15 Pulgadas", "Cayro 3 en 1"],
    false, null, false,
  ],
  [
    "ajedrez-de-madera", "single-product", "yellow-mountain-imports-ajedrez-madera-plegable",
    "yellow mountain imports ajedrez madera plegable",
    "Yellow Mountain Imports Madera Plegable: Análisis y Especificaciones",
    "Reseña del juego de ajedrez plegable de madera con ranuras de fieltro de Yellow Mountain Imports: durabilidad de bisagras, peso y ergonomía.",
    ["Yellow Mountain Imports Folding Wood", "Wegiel Senator 41 cm", "Amerous 15 Pulgadas"],
    false, null, false,
  ],
  [
    "ajedrez-de-madera", "vs-comparison", "wegiel-ambassador-vs-wegiel-senator",
    "wegiel ambassador vs wegiel senator",
    "Wegiel Ambassador vs Wegiel Senator: Diferencias y Cuál Elegir",
    "Comparamos los dos modelos más vendidos de Wegiel (54 cm frente a 41 cm): espacio en mesa, altura del Rey, peso de las piezas y comodidad diaria.",
    ["Wegiel Ambassador 54 cm", "Wegiel Senator 41 cm"],
    false, null, false,
  ],
  [
    "ajedrez-de-madera", "vs-comparison", "wegiel-vs-philos-ajedrez-madera",
    "wegiel vs philos ajedrez madera",
    "Wegiel vs Philos: Qué Marca Europea de Ajedrez de Madera Conviene",
    "Enfrentamos la artesanía polaca de Wegiel contra la precisión alemana de Philos en acabados, maderas, variedad Staunton y precio en Amazon.",
    ["Wegiel Ambassador", "Wegiel Senator", "Philos Nogal Arce"],
    false, null, false,
  ],

  // =========================================================================
  // CLUSTER 3: ajedrez-magnetico-viaje (14 trans, 2 images, 3 Day-1)
  // =========================================================================
  [
    "ajedrez-magnetico-viaje", "top-ranking", "mejores-ajedreces-magneticos-viaje",
    "mejores ajedreces magneticos de viaje",
    "Mejores Ajedreces Magnéticos y de Viaje en Amazon (Madera y Bolsillo)",
    "Comparativa de los mejores ajedreces magnéticos con imán firme para coche, tren y avión: Amerous 15\", Yellow Mountain Velour, Peradix y Aquamarine.",
    ["Amerous 15 Pulgadas", "Yellow Mountain Imports Velour", "Peradix Magnético ABS", "Aquamarine Games Madera"],
    true, "Folding wooden magnetic travel chess set partially open beside a leather passport wallet on a sunlit cafe stone table", true,
  ],
  [
    "ajedrez-magnetico-viaje", "product-type", "ajedrez-magnetico-madera-plegable",
    "ajedrez magnetico de madera plegable",
    "Mejores Ajedreces Magnéticos de Madera Plegables con Imán Fuerte",
    "Selección de tableros de madera real con imanes ocultos que sujetan las piezas incluso al inclinar el tablero: Amerous, Aquamarine y Philos.",
    ["Amerous 15 Pulgadas", "Aquamarine Games Magnético", "Philos Magnético Madera", "Yellow Mountain Imports Madera Magnético"],
    false, null, true,
  ],
  [
    "ajedrez-magnetico-viaje", "product-type", "mini-ajedrez-bolsillo-cartera-magnetica",
    "mini ajedrez de bolsillo cartera magnetica",
    "Mini Ajedrez de Bolsillo y Carteras Magnéticas para Avión o Tren",
    "Análisis de ajedreces planos tipo billetera y cajas mini de menos de 20 cm que caben en el bolsillo para estudiar posiciones en cualquier trayecto.",
    ["Magnetic Travel Wallet Chess", "Cayro Magnético Metálico", "Philos Bolsillo Cartera", "Yellow Mountain Imports Mini"],
    false, null, false,
  ],
  [
    "ajedrez-magnetico-viaje", "product-type", "ajedrez-magnetico-impermeable-playa-camping",
    "ajedrez magnetico playa camping impermeable",
    "Ajedreces Magnéticos Resistentes para Playa, Piscina y Camping",
    "Qué tableros magnéticos en plástico ABS lavable y silicona resisten humedad, arena y viento sin estropear la madera en vacaciones.",
    ["Peradix ABS 25 cm", "Yellow Mountain Imports Travel ABS", "Cayro Caja Metálica"],
    false, null, false,
  ],
  [
    "ajedrez-magnetico-viaje", "product-type", "tableros-ajedrez-murales-magneticos-profesores",
    "tablero ajedrez mural magnetico demostracion clases",
    "Tableros Murales Magnéticos de Demostración para Profesores y Clubes",
    "Comparativa de tableros colgantes de 70 a 90 cm con piezas magnéticas planas de alta visibilidad y funda de transporte para escuelas de ajedrez.",
    ["WE Games Mural Demostración", "House of Staunton Demo Board", "DGT Demonstration Board"],
    false, null, false,
  ],
  [
    "ajedrez-magnetico-viaje", "brand", "mejores-ajedreces-magneticos-amerous",
    "ajedrez magnetico amerous modelos tamaños",
    "Mejores Ajedreces Magnéticos Amerous: Comparativa 12\", 15\" y 3 en 1",
    "Revisamos todos los tamaños de la marca Amerous en Amazon: diferencias entre 12 y 15 pulgadas, potencia del imán, ranuras EVA y doble dama.",
    ["Amerous 15 Pulgadas", "Amerous 12 Pulgadas", "Amerous 3 en 1 Magnético"],
    false, null, false,
  ],
  [
    "ajedrez-magnetico-viaje", "single-product", "amerous-ajedrez-magnetico-madera-15-pulgadas",
    "amerous ajedrez magnetico madera 15 pulgadas",
    "Amerous Ajedrez Magnético de Madera 15\": Análisis y Opiniones",
    "Prueba detallada del superventas Amerous de 15 pulgadas (38×38 cm): fuerza magnética real, dos damas adicionales, espuma interior y rivales.",
    ["Amerous 15 Pulgadas", "Peradix Madera Plegable", "Yellow Mountain Imports Folding"],
    true, "Overhead 45-degree shot of a folding 15-inch magnetic walnut wood chessboard with EVA foam storage slots and extra queens on a warm study desk", true,
  ],
  [
    "ajedrez-magnetico-viaje", "single-product", "yellow-mountain-imports-magnetico-velour",
    "yellow mountain imports ajedrez magnetico viaje",
    "Yellow Mountain Imports Magnético de Viaje: Análisis Compacto",
    "Reseña del set magnético de viaje Yellow Mountain Imports con piezas bien fijadas, compartimento interno y peso pluma para mochilas.",
    ["Yellow Mountain Imports Magnetic Travel", "Peradix ABS 25 cm", "Amerous 12 Pulgadas"],
    false, null, false,
  ],
  [
    "ajedrez-magnetico-viaje", "single-product", "peradix-ajedrez-magnetico-plegable-25-cm",
    "peradix ajedrez magnetico plegable 25 cm",
    "Peradix Ajedrez Magnético Plegable 25×25 cm: Análisis Económico",
    "Opiniones del tablero magnético de bolsillo Peradix en ABS resistente: sujeción de imanes, ligereza y relación calidad-precio para niños y viajes.",
    ["Peradix ABS 25 cm", "Cayro Magnético Caja Metálica", "Yellow Mountain Imports Travel"],
    false, null, false,
  ],
  [
    "ajedrez-magnetico-viaje", "single-product", "aquamarine-games-ajedrez-magnetico-madera",
    "aquamarine games ajedrez magnetico madera",
    "Aquamarine Games Ajedrez Magnético de Madera: Análisis y Medidas",
    "Evaluamos el ajedrez plegable magnético de madera Aquamarine Games disponible en Amazon España: acabados, tamaño de casilla y portabilidad.",
    ["Aquamarine Games Magnético Madera", "Amerous 15 Pulgadas", "Cayro Madera"],
    false, null, false,
  ],
  [
    "ajedrez-magnetico-viaje", "single-product", "cayro-ajedrez-magnetico-caja-metalica",
    "cayro ajedrez magnetico caja metalica",
    "Cayro Ajedrez Magnético en Caja Metálica: Análisis de Bolsillo",
    "Reseña del ajedrez ultracompacto Cayro en lata metálica imantada: durabilidad en mochilas escolares, visibilidad de fichas y precio en Amazon.",
    ["Cayro Magnético Caja Metálica", "Peradix ABS 25 cm", "Philos Cartera Magnética"],
    false, null, false,
  ],
  [
    "ajedrez-magnetico-viaje", "single-product", "philos-ajedrez-magnetico-viaje-madera",
    "philos ajedrez magnetico madera viaje",
    "Philos Ajedrez Magnético de Viaje en Madera: Análisis Europeo",
    "Análisis del estuche compacto magnético Philos con madera natural y piezas con fieltro e imán integrado para llevar partidas en vacaciones.",
    ["Philos Magnético Madera", "Aquamarine Games Magnético", "Amerous 12 Pulgadas"],
    false, null, false,
  ],
  [
    "ajedrez-magnetico-viaje", "single-product", "cartera-ajedrez-magnetico-plano-viaje",
    "cartera ajedrez magnetico plano bolsillo",
    "Cartera de Ajedrez Magnético Plano (Wallet Chess): Análisis Real",
    "¿Sirve un ajedrez tipo billetera con piezas planas magnéticas para estudiar libros de táctica en avión o tren? Ventajas, límites y mejores modelos.",
    ["Magnetic Travel Wallet Chess", "Cayro Magnético Caja Metálica", "Peradix ABS 25 cm"],
    false, null, false,
  ],
  [
    "ajedrez-magnetico-viaje", "vs-comparison", "amerous-15-vs-peradix-madera-magnetico",
    "amerous 15 vs peradix ajedrez madera",
    "Amerous 15\" vs Peradix Madera: Qué Ajedrez Plegable Sujeta Mejor",
    "Comparativa directa entre los dos superventas de madera plegable en Amazon: potencia magnética, ranuras interiores, doble dama y acabado.",
    ["Amerous 15 Pulgadas", "Peradix Madera Plegable"],
    false, null, false,
  ],

  // =========================================================================
  // CLUSTER 4: relojes-de-ajedrez (18 trans, 3 images, 4 Day-1)
  // =========================================================================
  [
    "relojes-de-ajedrez", "top-ranking", "mejores-relojes-ajedrez-digitales",
    "mejores relojes de ajedrez digitales",
    "Mejores Relojes de Ajedrez Digitales y Homologados FIDE",
    "Ranking actualizado de los mejores relojes de ajedrez en Amazon: DGT 3000, DGT 2500, DGT 2010, Leap PQ9907S, Leap PQ9918 y KK9908.",
    ["DGT 2500", "DGT 3000", "DGT 2010", "Leap PQ9907S", "Leap PQ9918"],
    true, "Digital tournament chess clock with dual matte buttons placed beside dark wooden Staunton pieces on a classic chess club table", true,
  ],
  [
    "relojes-de-ajedrez", "product-type", "relojes-ajedrez-baratos-incremento-fischer",
    "relojes ajedrez baratos incremento fischer",
    "Mejores Relojes de Ajedrez Baratos con Incremento Fischer (<30 €/$)",
    "Comparativa de temporizadores económicos para club, colegio y blitz con bonus Fischer y retardo Bronstein sin pagar sobrecoste profesional.",
    ["Leap PQ9907S", "Leap PQ9918", "DGT 1002 Bonus", "Leap KK9908"],
    false, null, false,
  ],
  [
    "relojes-de-ajedrez", "product-type", "relojes-ajedrez-mecanicos-analogicos-madera",
    "reloj de ajedrez mecanico analogico cuerda madera",
    "Mejores Relojes de Ajedrez Mecánicos y Analógicos de Cuerda",
    "Guía de relojes de ajedrez clásicos sin pilas con banderita roja y caja de madera (Philos, Insa, BHB): cuándo tienen sentido frente a los digitales.",
    ["Philos Reloj Mecánico Madera", "Insa Reloj Analógico Torneo", "DGT 2500"],
    false, null, false,
  ],
  [
    "relojes-de-ajedrez", "product-type", "relojes-ajedrez-oficiales-homologados-fide",
    "relojes ajedrez oficiales homologados fide",
    "Relojes de Ajedrez Oficiales Homologados FIDE para Torneos",
    "Qué modelos están aprobados por la Federación Internacional de Ajedrez para torneos válidos para ELO: DGT 2500, DGT 3000, DGT 2010 y Leap KK9908.",
    ["DGT 2500", "DGT 3000", "DGT 2010", "Leap KK9908"],
    false, null, false,
  ],
  [
    "relojes-de-ajedrez", "brand", "mejores-relojes-ajedrez-dgt",
    "relojes ajedrez dgt modelos comparativa",
    "Mejores Relojes de Ajedrez DGT: Comparativa 1002, 2010, 2500 y 3000",
    "Todas las diferencias dentro de la gama oficial DGT en Amazon para elegir exactamente el modelo que exige tu club, escuela o torneo.",
    ["DGT 3000", "DGT 2500", "DGT 2010", "DGT 1002 Bonus", "DGT Easy Plus"],
    false, null, false,
  ],
  [
    "relojes-de-ajedrez", "brand", "mejores-relojes-ajedrez-leap",
    "relojes ajedrez leap comparativa modelos",
    "Mejores Relojes de Ajedrez Leap: PQ9907S, PQ9918 y KK9908",
    "Comparamos los relojes digitales Leap más vendidos en Amazon: modos programables, calidad de palanca, pitido opcional y durabilidad en blitz.",
    ["Leap PQ9907S", "Leap PQ9918", "Leap KK9908"],
    false, null, false,
  ],
  [
    "relojes-de-ajedrez", "single-product", "dgt-3000-reloj-ajedrez-analisis",
    "dgt 3000 reloj ajedrez analisis",
    "DGT 3000: Análisis del Reloj Oficial FIDE con Conexión a e-Board",
    "Ficha técnica y prueba real del DGT 3000: 25 ritmos preprogramados, segundos visibles desde el inicio, conexión a tableros electrónicos y 5 años de garantía.",
    ["DGT 3000", "DGT 2500", "DGT 2010"],
    true, "Tight macro editorial shot of a sleek burgundy-and-cream tournament digital chess timer positioned next to a weighted walnut rook on a wooden table", true,
  ],
  [
    "relojes-de-ajedrez", "single-product", "dgt-2500-reloj-ajedrez-analisis",
    "dgt 2500 reloj ajedrez analisis",
    "DGT 2500: Análisis del Nuevo Estándar Oficial FIDE",
    "Revisamos a fondo el DGT 2500 que sustituye al legendario 2010: pantalla de mayor contraste, bandera visual inmediata y 30 opciones preajustadas.",
    ["DGT 2500", "DGT 3000", "DGT 2010"],
    false, null, true,
  ],
  [
    "relojes-de-ajedrez", "single-product", "dgt-2010-reloj-ajedrez-analisis",
    "dgt 2010 reloj ajedrez analisis",
    "DGT 2010: Análisis del Reloj FIDE Más Resistente de la Historia",
    "Por qué el DGT 2010 sigue siendo el favorito de miles de clubes de ajedrez: robustez en blitz, configuración rápida de Fischer y dónde comprarlo.",
    ["DGT 2010", "DGT 2500", "Leap PQ9918"],
    false, null, false,
  ],
  [
    "relojes-de-ajedrez", "single-product", "dgt-1002-bonus-reloj-analisis",
    "dgt 1002 bonus reloj ajedrez analisis",
    "DGT 1002 Bonus: Análisis del Reloj Compacto con Incremento Fischer",
    "Evaluamos el DGT 1002 Bonus frente al básico DGT 1001: por qué sí incluye incremento por jugada y cuándo conviene para colegios y hogar.",
    ["DGT 1002 Bonus", "DGT Easy Plus", "Leap PQ9907S"],
    false, null, false,
  ],
  [
    "relojes-de-ajedrez", "single-product", "dgt-easy-plus-reloj-analisis",
    "dgt easy plus reloj ajedrez analisis",
    "DGT Easy Plus: Análisis del Temporizador Escolar para Niños",
    "Reseña del reloj DGT Easy Plus de manejo intuitivo con botones grandes, cuenta atrás y delay para aulas de ajedrez y familias.",
    ["DGT Easy Plus", "DGT 1002 Bonus", "Leap PQ9907S"],
    false, null, false,
  ],
  [
    "relojes-de-ajedrez", "single-product", "leap-pq9907s-reloj-ajedrez-analisis",
    "leap pq9907s reloj ajedrez analisis",
    "Leap PQ9907S: Análisis del Reloj Digital Económico Más Vendido",
    "Prueba completa del Leap PQ9907S en Amazon: configuración de bonus y delay paso a paso, tacto de balancín, autonomía con 1 pila AA y pros/contras.",
    ["Leap PQ9907S", "Leap PQ9918", "DGT 1002 Bonus"],
    true, "Compact matte black digital chess timer with balanced rocker switch resting beside a maple chessboard in bright diffused daylight", true,
  ],
  [
    "relojes-de-ajedrez", "single-product", "leap-pq9918-reloj-ajedrez-analisis",
    "leap pq9918 reloj ajedrez analisis",
    "Leap PQ9918: Análisis del Reloj Avanzado de 38 Modos Programables",
    "Revisamos el Leap PQ9918 profesional: 38 controles de tiempo preinstalados, botón silencioso, modo torneo multietapa y relación calidad-precio.",
    ["Leap PQ9918", "Leap KK9908", "DGT 2500"],
    false, null, false,
  ],
  [
    "relojes-de-ajedrez", "single-product", "leap-kk9908-reloj-ajedrez-analisis",
    "leap kk9908 reloj ajedrez analisis",
    "Leap KK9908: Análisis del Reloj Homologado con Conteo de Jugadas",
    "Análisis técnico del Leap KK9908 con pantalla amplia, contador de movimientos, modos FIDE oficiales y precio competitivo frente a DGT.",
    ["Leap KK9908", "DGT 2500", "Leap PQ9918"],
    false, null, false,
  ],
  [
    "relojes-de-ajedrez", "single-product", "philos-reloj-ajedrez-analogico-madera",
    "philos reloj ajedrez analogico madera",
    "Philos Reloj de Ajedrez Analógico de Madera: Análisis Clásico",
    "Opiniones del temporizador mecánico de cuerda Philos en caja de madera: encanto retro sin pilas, precisión de bandera y limitaciones frente al digital.",
    ["Philos Reloj Mecánico Madera", "DGT 2500", "Leap PQ9907S"],
    false, null, false,
  ],
  [
    "relojes-de-ajedrez", "vs-comparison", "dgt-2500-vs-dgt-3000",
    "dgt 2500 vs dgt 3000",
    "DGT 2500 vs DGT 3000: Diferencias Reales y Cuál Comprar",
    "Comparamos los dos relojes oficiales FIDE de DGT: pantalla, bandera, compatibilidad con e-Boards, modos de tiempo y diferencia de precio.",
    ["DGT 2500", "DGT 3000"],
    false, null, false,
  ],
  [
    "relojes-de-ajedrez", "vs-comparison", "dgt-2010-vs-leap-pq9918",
    "dgt 2010 vs leap pq9918",
    "DGT 2010 vs Leap PQ9918: ¿Compensa Pagar un Reloj Oficial DGT?",
    "Enfrentamos el clásico FIDE DGT 2010 contra el económico Leap PQ9918 en durabilidad, botones de blitz, facilidad de programación y presupuesto.",
    ["DGT 2010", "Leap PQ9918"],
    false, null, false,
  ],
  [
    "relojes-de-ajedrez", "vs-comparison", "leap-pq9907s-vs-leap-kk9908",
    "leap pq9907s vs leap kk9908",
    "Leap PQ9907S vs Leap KK9908: Comparativa de Relojes Económicos",
    "Cuál de los dos relojes Leap elegir según si juegas blitz rápido en casa o necesitas contador de jugadas y modos FIDE para club.",
    ["Leap PQ9907S", "Leap KK9908"],
    false, null, false,
  ],

  // =========================================================================
  // CLUSTER 5: piezas-torneo-accesorios (13 trans, 2 images, 3 Day-1)
  // =========================================================================
  [
    "piezas-torneo-accesorios", "top-ranking", "mejores-sets-ajedrez-torneo-fide",
    "mejores sets ajedrez torneo fide",
    "Mejores Sets de Ajedrez de Torneo FIDE (Piezas + Tablero + Bolsa)",
    "Comparativa de los mejores kits completos de torneo reglamentario en Amazon: piezas Staunton triple peso con doble dama, vinilo/silicona y bolsa.",
    ["WE Games Ultimate Tournament Set", "DGT Official Plastic Set", "House of Staunton Quiver Set", "Cayro Staunton Nº 5"],
    true, "Complete tournament chess kit with weighted matte black and ivory Staunton pieces arranged on a green-and-cream roll-up mat beside a canvas carry bag", true,
  ],
  [
    "piezas-torneo-accesorios", "product-type", "piezas-ajedrez-staunton-plomadas-sueltas",
    "piezas ajedrez staunton plomadas triple peso",
    "Mejores Piezas de Ajedrez Staunton Plomadas (Doble y Triple Peso)",
    "Guía de compra de juegos de 34 piezas Staunton sueltas con doble dama y fieltro verde: diferencias entre peso simple, doble y triple peso.",
    ["House of Staunton Triple Weighted", "WE Games Triple Weighted Pieces", "DGT Weighted Plastic Pieces"],
    false, null, true,
  ],
  [
    "piezas-torneo-accesorios", "product-type", "tableros-ajedrez-enrollables-vinilo-silicona",
    "tablero ajedrez enrollable vinilo silicona",
    "Mejores Tableros de Ajedrez Enrollables de Vinilo y Silicona",
    "Análisis de tableros portátiles reglamentarios de escaque 50–57 mm con coordenadas algebraicas en vinilo y silicona que siempre quedan planos.",
    ["WE Games Silicone Chess Board", "House of Staunton Vinyl Roll-Up", "DGT Roll-Up Chess Mat"],
    true, "Flexible forest-green and cream silicone roll-up tournament chess mat partially unrolled on a clean oak club table with weighted ivory pieces", true,
  ],
  [
    "piezas-torneo-accesorios", "product-type", "tableros-ajedrez-mousepad-antideslizante",
    "tablero ajedrez mousepad neopreno antideslizante",
    "Tableros de Ajedrez Tipo Mousepad (Neopreno) para Blitz y Club",
    "Por qué los tableros de neopreno/mousepad lavables ganan adeptos en torneos rápidos: tacto acolchado, cero arrugas y mejores modelos en Amazon.",
    ["House of Staunton Mousepad Board", "WE Games Neoprene Chess Mat", "US Chess Mousepad Board"],
    false, null, false,
  ],
  [
    "piezas-torneo-accesorios", "product-type", "bolsas-transporte-ajedrez-torneo",
    "bolsa transporte ajedrez torneo piezas reloj",
    "Mejores Bolsas y Estuches de Transporte para Ajedrez de Torneo",
    "Comparativa de bolsas tipo quiver, maletines acolchados con hueco para reloj DGT y tubos rígidos para llevar tu set a cualquier torneo.",
    ["House of Staunton Deluxe Tournament Bag", "WE Games Chess Carry Bag", "DGT Chess Bag"],
    false, null, false,
  ],
  [
    "piezas-torneo-accesorios", "product-type", "planillas-anotacion-cuadernos-ajedrez",
    "planillas anotacion partidas ajedrez cuaderno",
    "Mejores Cuadernos y Planillas de Anotación de Partidas de Ajedrez",
    "Selección de libretas de 50 y 100 partidas en notación algebraica con diagramas y tapas duras para torneos FIDE y revisión post-partida.",
    ["Cuaderno Partidas Ajedrez FIDE 100", "House of Staunton Scorebook", "Libreta Táctica y Anotación"],
    false, null, false,
  ],
  [
    "piezas-torneo-accesorios", "product-type", "piezas-ajedrez-madera-staunton-repuesto",
    "piezas ajedrez madera staunton sueltas",
    "Piezas de Ajedrez de Madera Staunton Sueltas (Boj, Acacia y Ébano)",
    "Cómo elegir piezas sueltas de madera torneada y plomada compatibles con tu tablero actual según el diámetro exacto de la base del Rey.",
    ["House of Staunton Wooden Pieces", "Royal Chess Mall Staunton Wood", "Philos Piezas Staunton Madera"],
    false, null, false,
  ],
  [
    "piezas-torneo-accesorios", "brand", "mejores-sets-house-of-staunton",
    "house of staunton sets piezas torneo",
    "House of Staunton: Guía de Piezas de Torneo, Madera y Kits Club",
    "Recorrido por las gamas de House of Staunton disponibles en Amazon: desde sus sets de plástico triple peso hasta piezas de ébano y palisandro.",
    ["House of Staunton Quiver Combination", "House of Staunton Grandmaster", "House of Staunton Triple Weighted"],
    false, null, false,
  ],
  [
    "piezas-torneo-accesorios", "single-product", "dgt-set-oficial-fide-piezas-tablero",
    "dgt juego ajedrez oficial fide plastico",
    "DGT Set Oficial de Torneo (Piezas Plomadas + Tablero): Análisis",
    "Evaluamos el set reglamentario oficial de DGT en Amazon: peso real de las piezas, acabado mate sin brillos y estabilidad en partidas rápidas.",
    ["DGT Official Plastic Chess Set", "WE Games Ultimate Tournament Set", "House of Staunton Quiver Set"],
    false, null, false,
  ],
  [
    "piezas-torneo-accesorios", "single-product", "we-games-ultimate-tournament-staunton-set",
    "we games ultimate tournament staunton set",
    "WE Games Ultimate Tournament Staunton Set: Análisis Completo",
    "Prueba del kit de torneo WE Games con piezas triple peso de 95 mm, tablero enrollable con coordenadas y bolsa con compartimentos.",
    ["WE Games Ultimate Tournament Set", "House of Staunton Quiver Set", "DGT Official Plastic Set"],
    false, null, false,
  ],
  [
    "piezas-torneo-accesorios", "single-product", "house-of-staunton-quiver-tournament-set",
    "house of staunton quiver tournament chess set",
    "House of Staunton Quiver Tournament Set: Análisis de Club",
    "Reseña del kit de competición más famoso de EEUU disponible en Amazon: bolsa tipo carcaj, 34 piezas triple peso y tablero vinilo 57 mm.",
    ["House of Staunton Quiver Combination", "WE Games Ultimate Tournament Set", "DGT Official Plastic Set"],
    false, null, false,
  ],
  [
    "piezas-torneo-accesorios", "single-product", "cayro-piezas-staunton-5-plomadas",
    "cayro piezas staunton 5 plomadas",
    "Cayro Piezas Staunton Nº 5 Plomadas: Análisis para Colegios y Club",
    "Opiniones de las piezas reglamentarias Cayro Staunton Nº 5 con base afelpada y peso equilibrado para escuelas de ajedrez y torneos locales.",
    ["Cayro Staunton Nº 5 Plomadas", "DGT Plastic Pieces", "WE Games Triple Weighted"],
    false, null, false,
  ],
  [
    "piezas-torneo-accesorios", "vs-comparison", "tablero-silicona-vs-vinilo-enrollable",
    "tablero ajedrez silicona vs vinilo enrollable",
    "Tablero de Ajedrez de Silicona vs Vinilo Enrollable: Cuál Dura Más",
    "Comparamos memoria de pliegue, deslizamiento de piezas, peso, limpieza y precio entre los tableros de silicona y los clásicos de vinilo.",
    ["WE Games Silicone Board", "House of Staunton Vinyl Roll-Up", "Mousepad Neoprene Board"],
    false, null, false,
  ],

  // =========================================================================
  // CLUSTER 6: ajedrez-ninos-tematicos (17 trans, 3 images, 4 Day-1)
  // =========================================================================
  [
    "ajedrez-ninos-tematicos", "top-ranking", "mejores-juegos-ajedrez-para-ninos",
    "mejores juegos ajedrez para niños",
    "Mejores Juegos de Ajedrez para Niños por Edades (3 a 12 Años)",
    "Guía y ranking de los mejores ajedreces infantiles en Amazon: Story Time Chess, No Stress Chess, DGT Starter Box, LEGO 40719 y madera escolar.",
    ["Story Time Chess", "Winning Moves No Stress Chess", "DGT Starter Box", "LEGO 40719", "Cayro Escolar"],
    true, "Warm wooden children's educational chess set arranged on a bright family living room table with colorful learning tokens and friendly carved pieces", true,
  ],
  [
    "ajedrez-ninos-tematicos", "top-ranking", "mejores-ajedreces-tematicos-coleccion",
    "mejores ajedreces tematicos coleccion",
    "Mejores Ajedreces Temáticos y de Colección en Amazon",
    "Selección de ajedreces oficiales de películas y videojuegos: Harry Potter Noble Collection, El Señor de los Anillos, Super Mario, Star Wars y LEGO.",
    ["Noble Collection Harry Potter", "Noble Collection Señor de los Anillos", "USAopoly Super Mario", "Star Wars Chess", "LEGO 40719"],
    false, null, true,
  ],
  [
    "ajedrez-ninos-tematicos", "product-type", "ajedrez-educativo-cartas-guias-movimientos",
    "ajedrez educativo guias movimientos niños",
    "Ajedreces Educativos con Guías de Movimientos y Cartas para Aprender",
    "Comparamos juegos diseñados específicamente para enseñar a mover cada pieza sin frustración: No Stress Chess, Story Time Chess y tableros guiados.",
    ["Winning Moves No Stress Chess", "Story Time Chess", "ThinkFun Solitaire Chess", "DGT Starter Box"],
    false, null, false,
  ],
  [
    "ajedrez-ninos-tematicos", "product-type", "ajedrez-gigante-jardin-suelo-exterior",
    "ajedrez gigante jardin suelo exterior",
    "Mejores Ajedreces Gigantes de Jardín y Suelo para Patios y Colegios",
    "Guía de compra de piezas gigantes resistentes a lluvia y sol (30 a 64 cm de altura) con tapete de nailon o losetas para jardín y escuelas.",
    ["MegaChess Giant Chess Set", "WE Games Giant Outdoor Chess", "Uber Games Ajedrez Gigante"],
    false, null, false,
  ],
  [
    "ajedrez-ninos-tematicos", "product-type", "ajedrez-cristal-marmol-metal-decorativo",
    "ajedrez cristal marmol metal decorativo",
    "Ajedreces de Cristal, Mármol y Metal Decorativos: Pros y Modelos",
    "Qué tener en cuenta antes de comprar un ajedrez decorativo de cristal esmerilado, mármol/ónix o metal pulido para salón y cuáles destacan en Amazon.",
    ["Ajedrez Cristal Esmerilado 35 cm", "Radicaln Ajedrez Mármol Ónix", "Ajedrez Metal Dorado/Plateado"],
    false, null, false,
  ],
  [
    "ajedrez-ninos-tematicos", "product-type", "ajedrez-3-4-jugadores-variantes-modernas",
    "ajedrez para 3 y 4 jugadores tablero",
    "Ajedrez para 3 y 4 Jugadores: Mejores Tableros y Variantes en Amazon",
    "Análisis de los juegos de ajedrez de 4 jugadores (tablero en cruz) y 3 jugadores (tablero circular/hexagonal) para noches de juegos en familia.",
    ["Four Player Chess Set", "3 Man Chess Circular", "ThinkFun Solitaire Chess"],
    false, null, false,
  ],
  [
    "ajedrez-ninos-tematicos", "single-product", "story-time-chess-juego-analisis",
    "story time chess analisis opiniones",
    "Story Time Chess: Análisis del Método con Cuentos para Niños (3+ Años)",
    "Opiniones y análisis pedagógico de Story Time Chess: cómo consigue que niños de 3 a 7 años dominen las reglas reales con cuentos y tablero reversible.",
    ["Story Time Chess", "Winning Moves No Stress Chess", "DGT Starter Box"],
    true, "Playful children's storytelling chess setup with illustrated reversible board and tactile kid-friendly wooden chess pieces on a sunlit birch table", true,
  ],
  [
    "ajedrez-ninos-tematicos", "single-product", "no-stress-chess-analisis-opiniones",
    "no stress chess analisis opiniones",
    "Winning Moves No Stress Chess: Análisis del Ajedrez con Cartas",
    "Reseña completa de No Stress Chess: cómo funcionan sus 56 cartas de acción, tablero de doble cara y cuándo pasar al modo estándar.",
    ["Winning Moves No Stress Chess", "Story Time Chess", "DGT Starter Box"],
    false, null, false,
  ],
  [
    "ajedrez-ninos-tematicos", "single-product", "thinkfun-solitaire-chess-analisis",
    "thinkfun solitaire chess analisis",
    "ThinkFun Solitaire Chess: Análisis del Juego Lógico de 1 Jugador",
    "Evaluamos Solitaire Chess de ThinkFun con 60 retos progresivos de capturas: por qué dispara la visión táctica de niños y adultos en solitario.",
    ["ThinkFun Solitaire Chess", "No Stress Chess", "Story Time Chess"],
    false, null, false,
  ],
  [
    "ajedrez-ninos-tematicos", "single-product", "lego-40719-ajedrez-tradicional-analisis",
    "lego 40719 juego ajedrez tradicional analisis",
    "LEGO 40719 Juego de Ajedrez Tradicional: Análisis de sus 743 Piezas",
    "Prueba a fondo del set construible LEGO 40719 (ajedrez y damas): firmeza de las piezas al jugar, almacenaje interno, edad recomendada y precio.",
    ["LEGO 40719 Traditional Chess Set", "Noble Collection Harry Potter", "USAopoly Super Mario Chess"],
    true, "Brick-built traditional geometric black-and-white chess set assembled on a clean modern tabletop with spare interlocking checker pieces nearby", true,
  ],
  [
    "ajedrez-ninos-tematicos", "single-product", "harry-potter-wizard-chess-noble-collection",
    "ajedrez harry potter noble collection analisis",
    "Ajedrez Mágico de Harry Potter (The Noble Collection): Análisis Real",
    "Reseña de la réplica oficial del Ajedrez Mágico de La Piedra Filosofal: detalle de las 32 esculturas, tamaño del tablero y diferencias entre ediciones.",
    ["The Noble Collection Harry Potter Wizard Chess", "Lexibook Harry Potter Electronic Chess", "LEGO 40719"],
    false, null, false,
  ],
  [
    "ajedrez-ninos-tematicos", "single-product", "lexibook-harry-potter-ajedrez-electronico",
    "lexibook harry potter ajedrez electronico",
    "Lexibook Harry Potter Ajedrez Electrónico Luminoso: Análisis Infantil",
    "Evaluamos el ajedrez electrónico con temática Harry Potter de Lexibook: 64 niveles de dificultad, luces LED de ayuda y facilidad de uso para niños.",
    ["Lexibook Harry Potter Electronic Chess", "Lexibook ChessMan Elite CG1300", "Noble Collection Harry Potter"],
    false, null, false,
  ],
  [
    "ajedrez-ninos-tematicos", "single-product", "senor-de-los-anillos-ajedrez-noble-collection",
    "ajedrez señor de los anillos noble collection",
    "Ajedrez El Señor de los Anillos (Noble Collection): Análisis Detallado",
    "Reseña del set oficial de la Tierra Media con figuras esculpidas de Gandalf, Aragorn, Gollum y Nazgûl: calidad de materiales y jugabilidad.",
    ["Noble Collection Lord of the Rings Chess", "Noble Collection Harry Potter", "Star Wars Chess"],
    false, null, false,
  ],
  [
    "ajedrez-ninos-tematicos", "single-product", "super-mario-ajedrez-coleccionista-analisis",
    "ajedrez super mario coleccionista analisis",
    "Super Mario Collector's Chess Set (USAopoly): Análisis y Opiniones",
    "Probamos el ajedrez oficial de Super Mario con Mario, Luigi, Peach y Bowser: acabado de figuras en vinilo, claridad de roles y regalo ideal.",
    ["USAopoly Super Mario Chess", "LEGO 40719", "Noble Collection Harry Potter"],
    false, null, false,
  ],
  [
    "ajedrez-ninos-tematicos", "single-product", "star-wars-ajedrez-edicion-coleccionista",
    "ajedrez star wars analisis opiniones",
    "Ajedrez Star Wars (Imperio vs Rebeldes): Análisis de Figuras y Tablero",
    "Análisis de las ediciones oficiales de ajedrez de Star Wars en Amazon: diferenciación clara de piezas durante la partida y nivel de detalle.",
    ["Star Wars Chess Set", "Noble Collection Harry Potter", "USAopoly Super Mario Chess"],
    false, null, false,
  ],
  [
    "ajedrez-ninos-tematicos", "single-product", "dgt-starter-box-ajedrez-analisis",
    "dgt starter box ajedrez analisis",
    "DGT Starter Box: Análisis del Maletín Oficial de Iniciación FIDE",
    "Todo sobre el DGT Starter Box (tablero de cartón grueso, piezas Staunton oficiales, guía paso a paso y reloj opcional) para escuelas y familias.",
    ["DGT Starter Box", "No Stress Chess", "Cayro Escolar"],
    false, null, false,
  ],
  [
    "ajedrez-ninos-tematicos", "vs-comparison", "story-time-chess-vs-no-stress-chess",
    "story time chess vs no stress chess",
    "Story Time Chess vs No Stress Chess: Cuál Enseña Mejor a Niños",
    "Comparativa directa por edades, autonomía de juego, transición al ajedrez clásico y precio entre los dos juegos educativos más premiados.",
    ["Story Time Chess", "Winning Moves No Stress Chess"],
    false, null, false,
  ],

  // =========================================================================
  // CLUSTER 7: libros-aperturas-tactica (12 trans, 1 image, 2 Day-1)
  // =========================================================================
  [
    "libros-aperturas-tactica", "top-ranking", "mejores-libros-ajedrez-espanol",
    "mejores libros de ajedrez en español",
    "Mejores Libros de Ajedrez en Español por Nivel (de 0 a 2000 ELO)",
    "Guía definitiva de libros de ajedrez en Amazon España y USA: Capablanca, Bobby Fischer, Roberto Grau, Jesús de la Villa, Nimzowitsch y Polgár.",
    ["Fundamentos del Ajedrez Capablanca", "Bobby Fischer Te Enseña Ajedrez", "Tratado General Roberto Grau", "Los 100 Finales Jesús de la Villa", "El Método Zugzwang"],
    true, "Stack of classic linen hardcover chess training books beside a wooden Staunton knight and a cup of coffee on a sunlit study desk", true,
  ],
  [
    "libros-aperturas-tactica", "product-type", "mejores-libros-ajedrez-ninos-principiantes",
    "mejores libros ajedrez niños principiantes",
    "Mejores Libros de Ajedrez para Niños y Padres que Enseñan desde Cero",
    "Selección de manuales ilustrados y amenos en español para iniciar a niños y jóvenes sin aburrirlos: Murray Chandler, Bobby Fischer y Antonio Gude.",
    ["Cómo Ganar a tu Papá al Ajedrez Murray Chandler", "Bobby Fischer Te Enseña Ajedrez", "Escuela de Ajedrez Antonio Gude"],
    false, null, true,
  ],
  [
    "libros-aperturas-tactica", "product-type", "mejores-libros-aperturas-ajedrez-espanol",
    "mejores libros aperturas ajedrez español",
    "Mejores Libros de Aperturas de Ajedrez en Español para Repertorio",
    "Qué libros enseñan a comprender las ideas detrás de las aperturas sin memorizar variantes sin sentido: Paul van der Sterren, Kasparov y repertorios.",
    ["Fundamentos de las Aperturas Paul van der Sterren", "El Método Zugzwang", "Tratado General de Ajedrez"],
    false, null, false,
  ],
  [
    "libros-aperturas-tactica", "product-type", "mejores-libros-tactica-problemas-ajedrez",
    "mejores libros tactica problemas ajedrez",
    "Mejores Libros de Táctica y Cuadernos de Problemas de Ajedrez",
    "Ranking de los libros de combinaciones y ejercicios más efectivos para disparar tu cálculo: László Polgár 5334, Antonio Gude y El Método Pájaro Carpintero.",
    ["Chess 5334 Problems László Polgár", "Escuela de Táctica Antonio Gude", "El Método Pájaro Carpintero Axel Smith"],
    false, null, false,
  ],
  [
    "libros-aperturas-tactica", "single-product", "bobby-fischer-te-ensena-ajedrez-analisis",
    "bobby fischer te enseña ajedrez analisis",
    "Bobby Fischer Te Enseña Ajedrez: Análisis del Clásico de Mates",
    "Por qué este manual programado sigue siendo el mejor libro de ejercicios visuales de mate en 1, 2 y 3 jugadas para principiantes absolutos.",
    ["Bobby Fischer Te Enseña Ajedrez", "Fundamentos del Ajedrez Capablanca", "Cómo Ganar a tu Papá al Ajedrez"],
    false, null, false,
  ],
  [
    "libros-aperturas-tactica", "single-product", "el-metodo-zugzwang-daniel-munoz-analisis",
    "el metodo zugzwang libro analisis",
    "El Método Zugzwang de Daniel Muñoz: Análisis y Opiniones Reales",
    "Evaluamos el best-seller español de entrenamiento práctico para jugadores de club (1000 a 1800 ELO): plan semanal, aperturas y ejercicios.",
    ["El Método Zugzwang Daniel Muñoz", "Ajedrez Lógico Irving Chernev", "Curso Yusupov"],
    false, null, false,
  ],
  [
    "libros-aperturas-tactica", "single-product", "chess-5334-problems-laszlo-polgar-analisis",
    "laszlo polgar 5334 problemas ajedrez analisis",
    "Chess: 5334 Problems de László Polgár — Análisis del Manual Táctico",
    "Por qué la obra monumental de László Polgár funciona igual de bien para hispanohablantes gracias a sus diagramas universales de mate en 1, 2 y 3.",
    ["Chess 5334 Problems László Polgár", "Escuela de Táctica Antonio Gude", "Bobby Fischer Te Enseña Ajedrez"],
    false, null, false,
  ],
  [
    "libros-aperturas-tactica", "single-product", "escuela-de-ajedrez-antonio-gude-analisis",
    "escuela de ajedrez antonio gude analisis",
    "Escuela de Ajedrez y Escuela de Táctica de Antonio Gude: Análisis",
    "Reseña de la colección didáctica en español más completa de Tutor Ediciones: estructura por niveles, ejercicios comentados y progresión real.",
    ["Escuela de Ajedrez 1 Antonio Gude", "Escuela de Táctica Antonio Gude", "Tratado General Roberto Grau"],
    false, null, false,
  ],
  [
    "libros-aperturas-tactica", "single-product", "como-ganar-a-tu-papa-al-ajedrez-analisis",
    "como ganar a tu papa al ajedrez murray chandler",
    "Cómo Ganar a tu Papá al Ajedrez (Murray Chandler): Análisis",
    "Evaluamos los 50 jaques mate mortales explicados con humor e ilustraciones por Murray Chandler: ideal para niños de 7 a 13 años y adultos novatos.",
    ["Cómo Ganar a tu Papá al Ajedrez", "Trucos de Ajedrez para Niños Murray Chandler", "Bobby Fischer Te Enseña Ajedrez"],
    false, null, false,
  ],
  [
    "libros-aperturas-tactica", "single-product", "el-metodo-pajaro-carpintero-ajedrez-analisis",
    "el metodo pajaro carpintero ajedrez libro",
    "El Método Pájaro Carpintero (Axel Smith y Hans Tikkanen): Análisis",
    "Reseña del método de repetición espaciada de 1,128 ejercicios tácticos que llevó a Tikkanen al título de Gran Maestro: para qué ELO funciona.",
    ["El Método Pájaro Carpintero", "Chess 5334 Problems László Polgár", "El Método Zugzwang"],
    false, null, false,
  ],
  [
    "libros-aperturas-tactica", "single-product", "1001-ejercicios-tactica-principiantes-analisis",
    "1001 ejercicios tactica ajedrez principiantes",
    "1001 Ejercicios de Táctica de Ajedrez para Principiantes: Análisis",
    "Revisión del cuaderno clásico de entrenamiento por motivos tácticos (clavadas, horquillas, descubiertas y mates) para consolidar 1000–1400 ELO.",
    ["1001 Ejercicios de Táctica para Principiantes", "Escuela de Táctica Antonio Gude", "Bobby Fischer Te Enseña Ajedrez"],
    false, null, false,
  ],
  [
    "libros-aperturas-tactica", "vs-comparison", "bobby-fischer-vs-laszlo-polgar-libro",
    "bobby fischer te enseña ajedrez vs 5334 problemas polgar",
    "Bobby Fischer Te Enseña Ajedrez vs 5334 Problemas de Polgár",
    "Cuál de estos dos clásicos de ejercicios visuales comprar primero según tu nivel actual, paciencia de estudio y presupuesto en Amazon.",
    ["Bobby Fischer Te Enseña Ajedrez", "Chess 5334 Problems László Polgár"],
    false, null, false,
  ],

  // =========================================================================
  // CLUSTER 8: estrategia-finales-entrenamiento (10 trans, 1 image, 2 Day-1)
  // =========================================================================
  [
    "estrategia-finales-entrenamiento", "product-type", "mejores-libros-estrategia-posicional-ajedrez",
    "mejores libros estrategia posicional ajedrez",
    "Mejores Libros de Estrategia y Juego Posicional de Ajedrez",
    "Comparativa de las obras cumbre para entender planes, estructuras de peones y desequilibrios: Nimzowitsch, Silman, Chernev, Bronstein y Rowson.",
    ["Mi Sistema Aron Nimzowitsch", "Cómo Reevaluar tu Ajedrez Jeremy Silman", "Ajedrez Lógico Irving Chernev", "Los Siete Pecados Capitales Jonathan Rowson"],
    false, null, true,
  ],
  [
    "estrategia-finales-entrenamiento", "product-type", "mejores-libros-finales-ajedrez-espanol",
    "mejores libros de finales de ajedrez español",
    "Mejores Libros de Finales de Ajedrez en Español (Básico a Club)",
    "De finales imprescindibles a técnica magistral: Jesús de la Villa, Jeremy Silman, Mark Dvoretsky y Capablanca explicados por tramo ELO.",
    ["Los 100 Finales que Hay que Saber Jesús de la Villa", "El Método Silman de Finales", "Manual de Finales Mark Dvoretsky"],
    false, null, false,
  ],
  [
    "estrategia-finales-entrenamiento", "single-product", "fundamentos-del-ajedrez-capablanca-analisis",
    "fundamentos del ajedrez capablanca analisis",
    "Fundamentos del Ajedrez de Capablanca: Análisis del Manual Eterno",
    "Reseña en profundidad de la obra maestra didáctica de José Raúl Capablanca: mejores ediciones en español en notación algebraica y cómo estudiarlo.",
    ["Fundamentos del Ajedrez José Raúl Capablanca", "Tratado General de Ajedrez Roberto Grau", "Ajedrez Lógico Irving Chernev"],
    true, "Open classic chess study book beside an heirloom walnut chessboard showing an endgame king and pawn position in golden study light", true,
  ],
  [
    "estrategia-finales-entrenamiento", "single-product", "tratado-general-ajedrez-roberto-grau-analisis",
    "tratado general de ajedrez roberto grau analisis",
    "Tratado General de Ajedrez de Roberto Grau (Tomos I–IV): Análisis",
    "Evaluamos los cuatro tomos de la obra más célebre escrita originalmente en español: qué enseña cada tomo y con cuál empezar.",
    ["Tratado General de Ajedrez Tomo 1 Roberto Grau", "Tratado General de Ajedrez Colección", "Fundamentos del Ajedrez Capablanca"],
    false, null, false,
  ],
  [
    "estrategia-finales-entrenamiento", "single-product", "mi-sistema-aron-nimzowitsch-analisis",
    "mi sistema aron nimzowitsch analisis",
    "Mi Sistema de Aron Nimzowitsch: Análisis y Cuándo Leerlo",
    "Todo sobre la biblia del juego posicional (profilaxis, bloqueo, sobreprotección y cadenas de peones): mejores traducciones modernas al español.",
    ["Mi Sistema Aron Nimzowitsch", "Cómo Reevaluar tu Ajedrez Jeremy Silman", "Ajedrez Lógico Irving Chernev"],
    false, null, false,
  ],
  [
    "estrategia-finales-entrenamiento", "single-product", "ajedrez-logico-jugada-a-jugada-chernev",
    "ajedrez logico jugada a jugada irving chernev",
    "Ajedrez Lógico: Jugada a Jugada (Irving Chernev) — Análisis",
    "Por qué comentar cada una de las jugadas de 33 partidas clásicas convierte a este libro en uno de los saltos más rápidos de 1000 a 1500 ELO.",
    ["Ajedrez Lógico Jugada a Jugada Irving Chernev", "Fundamentos del Ajedrez Capablanca", "El Método Zugzwang"],
    false, null, false,
  ],
  [
    "estrategia-finales-entrenamiento", "single-product", "los-100-finales-que-hay-que-saber-jesus-villa",
    "los 100 finales que hay que saber jesus de la villa",
    "Los 100 Finales que Hay que Saber (Jesús de la Villa): Análisis",
    "Reseña del libro de finales en español más premiado internacionalmente: por qué ahorra cientos de horas centrándose solo en lo que ocurre en partidas reales.",
    ["Los 100 Finales que Hay que Saber Jesús de la Villa", "El Método Silman de Finales", "Manual de Finales Dvoretsky"],
    false, null, false,
  ],
  [
    "estrategia-finales-entrenamiento", "single-product", "mis-geniales-predecesores-kasparov-analisis",
    "mis geniales predecesores garry kasparov analisis",
    "Mis Geniales Predecesores de Garry Kasparov: Análisis de la Colección",
    "Análisis de los cinco volúmenes históricos donde Kasparov disecciona las partidas de Steinitz, Lasker, Capablanca, Alekhine, Tal, Fischer y Karpov.",
    ["Mis Geniales Predecesores Tomo 1 Kasparov", "Zúrich 1953 David Bronstein", "Fundamentos del Ajedrez Capablanca"],
    false, null, false,
  ],
  [
    "estrategia-finales-entrenamiento", "single-product", "curso-entrenamiento-artur-yusupov-analisis",
    "curso entrenamiento ajedrez artur yusupov",
    "Curso de Entrenamiento de Artur Yusupov (Fundamentos 1–3): Análisis",
    "Evaluamos el programa de estudio paso a paso del Gran Maestro Yusupov con 24 capítulos por volumen y test puntuable para subir de 1500 a 2000 ELO.",
    ["Fundamentos 1 Artur Yusupov", "Más Allá de los Fundamentos Yusupov", "El Método Zugzwang"],
    false, null, false,
  ],
  [
    "estrategia-finales-entrenamiento", "vs-comparison", "capablanca-vs-roberto-grau-primer-libro",
    "capablanca fundamentos vs tratado general roberto grau",
    "Capablanca vs Roberto Grau: Qué Libro Clásico de Ajedrez Leer Primero",
    "Comparamos brevedad, profundidad en finales, enfoque didáctico y ediciones en español de las dos mayores obras de iniciación de la historia.",
    ["Fundamentos del Ajedrez José Raúl Capablanca", "Tratado General de Ajedrez Roberto Grau"],
    false, null, false,
  ],
];

// =========================================================================
// INFORMATIONAL SPECS (120 Google Trends & evergreen Spanish chess guides)
// [cluster, slug, primaryKeyword, title, metaDescription, contextualAmazonModels, day1Flag]
// =========================================================================
const INFORMATIONAL_SPECS = [
  // Cluster 1: tableros-electronicos (12 info, 2 Day-1)
  [
    "tableros-electronicos", "como-funciona-tablero-ajedrez-electronico-rfid-vs-presion",
    "como funciona tablero ajedrez electronico rfid presion",
    "Cómo Funciona un Tablero Electrónico: Sensores RFID vs Presión",
    "Explicación técnica clara de las 4 tecnologías de detección en smart boards (RFID individual, presión, campo magnético y óptico) y cuál falla menos.",
    ["Chessnut Air", "Millennium eONE"], true,
  ],
  [
    "tableros-electronicos", "como-analizar-tus-partidas-con-stockfish",
    "como analizar partidas de ajedrez con stockfish",
    "Cómo Analizar tus Partidas de Ajedrez con y sin Motor Stockfish",
    "Método paso a paso para revisar tus derrotas sin depender ciegamente de la barra de evaluación y corregir errores tácticos repetitivos.",
    ["DGT Centaur", "El Método Zugzwang Daniel Muñoz"], true,
  ],
  [
    "tableros-electronicos", "diferencia-elo-chess-com-lichess-fide",
    "diferencia elo chess.com lichess y fide",
    "Diferencia Real entre el ELO de Chess.com, Lichess y FIDE",
    "Tabla de equivalencias aproximadas entre puntuaciones Glicko-2 (Lichess), Glicko-1 (Chess.com) y ELO oficial FIDE presencial.",
    ["Chessnut Air", "DGT 2500"], false,
  ],
  [
    "tableros-electronicos", "como-conectar-tablero-fisico-chess-com-lichess",
    "como conectar tablero ajedrez fisico a chess.com y lichess",
    "Cómo Conectar un Tablero Físico a Chess.com y Lichess Paso a Paso",
    "Guía práctica de vinculación Bluetooth, configuración de API en Lichess, tiempos recomendados (10+5 o 15+10) y cómo evitar desconexiones.",
    ["Chessnut Air", "DGT Pegasus"], false,
  ],
  [
    "tableros-electronicos", "ajedrez-a-la-ciega-ejercicios-visualizacion",
    "como jugar ajedrez a la ciega ejercicios",
    "Ajedrez a la Ciega: Ejercicios de Visualización y Coordenadas",
    "Técnicas progresivas para memorizar colores de casillas, diagonales y calcular 4 jugadas sin mover las piezas sobre el tablero.",
    ["DGT Centaur", "Chessnut Go"], false,
  ],
  [
    "tableros-electronicos", "como-entrenar-ajedrez-contra-bots-sin-vicios",
    "entrenar ajedrez contra la maquina sirve",
    "Entrenar contra la Máquina o IA: Cómo Evitar Malos Hábitos",
    "Por qué los bots tradicionales cometen errores artificiales y cómo usar motores humanos (Maia) o tableros adaptativos para progresar de verdad.",
    ["DGT Centaur", "Chessnut Evo"], false,
  ],
  [
    "tableros-electronicos", "que-es-notacion-pgn-y-fen-ajedrez",
    "que es archivo pgn y fen en ajedrez",
    "Qué son los Formatos PGN y FEN en Ajedrez y Cómo Usarlos",
    "Aprende a guardar, importar y compartir partidas completas (.pgn) y posiciones exactas (código FEN) en bases de datos y tableros electrónicos.",
    ["Chessnut Pro", "Millennium eONE"], false,
  ],
  [
    "tableros-electronicos", "que-son-blunders-errores-imprecisiones-ajedrez",
    "que es un blunder en ajedrez",
    "Qué es un Blunder, Error e Imprecisión: Cómo Reducir Errores Graves",
    "Aprende la escala de centipeones de los motores y aplica un protocolo mental de 3 segundos antes de soltar la pieza para dejar de colgar material.",
    ["Chessnut Air", "1001 Ejercicios de Táctica"], false,
  ],
  [
    "tableros-electronicos", "mejor-ritmo-para-mejorar-ajedrez-online",
    "mejor ritmo de tiempo para mejorar en ajedrez",
    "Qué Ritmo de Juego Online Mejora Más tu Ajedrez (Bullet vs Rápidas)",
    "Por qué jugar solo bullet 1+0 estanca tu cálculo y qué combinación de 15+10, rápidas y táctica diaria dispara tu ELO en 90 días.",
    ["DGT Pegasus", "DGT 2500"], false,
  ],
  [
    "tableros-electronicos", "como-evitar-fatiga-visual-ajedrez-online",
    "jugar ajedrez sin pantallas fatiga visual",
    "Jugar Ajedrez Online sin Pantallas: Ventajas Cognitivas del Tablero Real",
    "Por qué pasar del tablero 2D al tablero 3D físico mejora el reconocimiento espacial en torneos presenciales y reduce el cansancio ocular.",
    ["Chessnut Air", "Wegiel Senator 41 cm"], false,
  ],
  [
    "tableros-electronicos", "que-es-precision-caps-en-ajedrez",
    "que significa precision en analisis ajedrez",
    "Qué Significa el Porcentaje de Precisión en tus Partidas de Ajedrez",
    "Cómo interpretar correctamente una precisión del 70%, 85% o 95% según la complejidad táctica de la partida y por qué no siempre refleja tu nivel real.",
    ["Chessnut Evo", "El Método Zugzwang"], false,
  ],
  [
    "tableros-electronicos", "como-crear-base-datos-partidas-propias",
    "como crear base de datos de partidas de ajedrez",
    "Cómo Organizar tu Propia Base de Datos de Partidas y Aperturas",
    "Estructura práctica para clasificar tus partidas ganadas y perdidas con blancas y negras y detectar patrones recurrentes cada mes.",
    ["Chessnut Pro", "Cuaderno Partidas Ajedrez FIDE"], false,
  ],

  // Cluster 2: ajedrez-de-madera (10 info, 2 Day-1)
  [
    "ajedrez-de-madera", "como-colocar-tablero-y-piezas-de-ajedrez",
    "como colocar el tablero y las piezas de ajedrez",
    "Cómo Colocar el Tablero y las Piezas de Ajedrez Correctamente",
    "Regla infalible de la casilla blanca a la derecha y 'la Dama en su color' para montar las 32 piezas sin errores desde el primer día.",
    ["Wegiel Senator 41 cm", "Cayro Madera Deluxe"], true,
  ],
  [
    "ajedrez-de-madera", "medidas-oficiales-fide-tablero-piezas-staunton",
    "medidas oficiales tablero y piezas ajedrez staunton",
    "Medidas Oficiales FIDE de Tableros y Piezas Staunton (Nº 3 al Nº 6)",
    "Tabla completa de proporciones exactas: relación base del Rey/escaque (75–78%), altura en mm de cada tamaño Staunton y espacio de mesa necesario.",
    ["Wegiel Tournament Nº 5", "House of Staunton Grandmaster"], true,
  ],
  [
    "ajedrez-de-madera", "como-limpiar-cuidar-tablero-ajedrez-madera",
    "como limpiar y cuidar un tablero de ajedrez de madera",
    "Cómo Limpiar, Hidratar y Conservar un Ajedrez de Madera Noble",
    "Guía de mantenimiento seguro con cera de abeja, paño de microfibra y control de humedad para evitar grietas y proteger el fieltro de las piezas.",
    ["Wegiel Ambassador 54 cm", "Philos Nogal Arce"], false,
  ],
  [
    "ajedrez-de-madera", "valor-de-las-piezas-de-ajedrez",
    "valor de las piezas de ajedrez",
    "Valor de las Piezas de Ajedrez: Escala Clásica y Valor Dinámico",
    "Por qué el Peón vale 1, Caballo y Alfil 3, Torre 5 y Dama 9 — y en qué posiciones exactas un Alfil vale 3.5 o una Torre atrapada vale menos.",
    ["Wegiel Consul 48 cm", "Fundamentos del Ajedrez Capablanca"], false,
  ],
  [
    "ajedrez-de-madera", "historia-diseno-piezas-staunton-ajedrez",
    "historia piezas staunton ajedrez",
    "Historia del Diseño Staunton (1849): Por Qué es el Estándar Mundial",
    "Cómo Nathaniel Cooke y Howard Staunton crearon las siluetas inconfundibles que hoy exige la FIDE en todos los campeonatos del mundo.",
    ["House of Staunton Grandmaster", "Wegiel Tournament Nº 5"], false,
  ],
  [
    "ajedrez-de-madera", "tipos-madera-tableros-ajedrez-nogal-palisandro-haya",
    "mejores maderas para tablero y piezas de ajedrez",
    "Tipos de Madera en Ajedrez: Haya, Nogal, Arce, Boj, Palisandro y Ébano",
    "Diferencias reales de densidad, veta, contraste visual y precio entre las maderas usadas por Wegiel, Philos y House of Staunton.",
    ["Wegiel Ambassador 54 cm", "House of Staunton Grandmaster"], false,
  ],
  [
    "ajedrez-de-madera", "por-que-importa-el-peso-piezas-plomadas",
    "piezas de ajedrez plomadas ventajas peso",
    "Piezas Plomadas en Ajedrez: Simple, Doble y Triple Peso Explicados",
    "Cómo influye el centro de gravedad bajo y el peso real en gramos en la estabilidad durante apuros de tiempo y partidas blitz.",
    ["House of Staunton Triple Weighted", "Wegiel Tournament Nº 5"], false,
  ],
  [
    "ajedrez-de-madera", "tablero-con-coordenadas-o-sin-coordenadas",
    "tablero ajedrez con coordenadas o sin coordenadas",
    "Tablero con Coordenadas Algebraicas o Sin Ellas: Qué Conviene",
    "Por qué los principiantes, niños y jugadores que estudian libros progresan más rápido con letras a–h y números 1–8 impresos en el borde.",
    ["Wegiel Senator 41 cm", "WE Games Ultimate Tournament Set"], false,
  ],
  [
    "ajedrez-de-madera", "como-reparar-fieltro-base-piezas-ajedrez",
    "como cambiar fieltro base piezas de ajedrez",
    "Cómo Reemplazar el Fieltro de las Piezas de Ajedrez en Casa",
    "Tutorial paso a paso para despegar fieltro desgastado, cortar círculos de paño de billar verde y adherirlos sin manchar la madera.",
    ["Philos Estuche Madera", "Cayro Madera Deluxe"], false,
  ],
  [
    "ajedrez-de-madera", "origen-historia-del-ajedrez-chaturanga",
    "origen e historia del ajedrez resumen",
    "Origen e Historia del Ajedrez: Del Chaturanga Indio a la Era Moderna",
    "Recorrido claro desde la India del siglo VI, la expansión persa y árabe (Shatranj) hasta el nacimiento de la Dama moderna en la España del siglo XV.",
    ["Wegiel Ambassador 54 cm", "Mis Geniales Predecesores Kasparov"], false,
  ],

  // Cluster 3: ajedrez-magnetico-viaje (12 info, 3 Day-1)
  [
    "ajedrez-magnetico-viaje", "como-se-juega-al-ajedrez-reglas-basicas",
    "como se juega al ajedrez reglas basicas",
    "Cómo se Juega al Ajedrez desde Cero: Reglas Oficiales Completas",
    "Guía clara para aprender a jugar hoy mismo: objetivo del jaque mate, colocación, movimientos, turnos, capturas y reglas especiales.",
    ["Amerous 15 Pulgadas", "No Stress Chess"], true,
  ],
  [
    "ajedrez-magnetico-viaje", "reglas-del-enroque-corto-y-largo",
    "reglas del enroque en ajedrez cuando no se puede",
    "Reglas del Enroque Corto y Largo: Los 5 Casos en los que NO es Legal",
    "Aprende exactamente cuándo puedes enrocar (O-O y O-O-O), por qué la Torre sí puede estar amenazada y por qué el Rey no puede cruzar jaque.",
    ["Amerous 15 Pulgadas", "Peradix ABS 25 cm"], true,
  ],
  [
    "ajedrez-magnetico-viaje", "captura-al-paso-en-passant-ajedrez",
    "que es captura al paso en passant ajedrez",
    "Captura al Paso (En Passant) en Ajedrez: Regla Exacta y Ejemplos",
    "Domina la jugada más malentendida del ajedrez: las 3 condiciones obligatorias para capturar al paso y por qué pierdes el derecho si esperas un turno.",
    ["Amerous 15 Pulgadas", "Fundamentos del Ajedrez Capablanca"], true,
  ],
  [
    "ajedrez-magnetico-viaje", "diferencia-jaque-jaque-mate-rey-ahogado",
    "diferencia entre jaque jaque mate y rey ahogado",
    "Diferencia entre Jaque, Jaque Mate y Rey Ahogado (Tablas)",
    "Cómo salir de un jaque (mover, cubrir o capturar) y cómo evitar el error clásico de ahogar al rival cuando tienes Dama de ventaja.",
    ["Yellow Mountain Imports Travel", "Bobby Fischer Te Enseña Ajedrez"], false,
  ],
  [
    "ajedrez-magnetico-viaje", "formas-de-hacer-tablas-empate-ajedrez",
    "todas las formas de hacer tablas empate en ajedrez",
    "Las 6 Formas Oficiales de Hacer Tablas (Empate) en Ajedrez",
    "Rey ahogado, triple repetición de posición, regla de las 50 jugadas, material insuficiente, acuerdo mutuo y jaque continuo explicados con ejemplos.",
    ["Aquamarine Games Magnético", "DGT 2500"], false,
  ],
  [
    "ajedrez-magnetico-viaje", "coronacion-promocion-peon-ajedrez",
    "coronacion promocion del peon en ajedrez",
    "Coronación del Peón en Ajedrez: Reglas y Cuándo Subpromocionar a Caballo",
    "Puedes tener dos o más Damas a la vez al coronar un peón; descubre además los casos tácticos donde coronar Caballo o Torre evita el ahogado.",
    ["Amerous 15 Pulgadas", "Los 100 Finales Jesús de la Villa"], false,
  ],
  [
    "ajedrez-magnetico-viaje", "material-insuficiente-tablas-ajedrez",
    "material insuficiente para dar jaque mate ajedrez",
    "Material Insuficiente en Ajedrez: Qué Piezas NO Pueden Dar Mate",
    "Rey + Caballo o Rey + Alfil son tablas automáticas, pero qué ocurre con dos Caballos, Alfil y Caballo o cuando se cae la bandera del reloj.",
    ["Peradix ABS 25 cm", "Los 100 Finales Jesús de la Villa"], false,
  ],
  [
    "ajedrez-magnetico-viaje", "regla-triple-repeticion-y-50-jugadas",
    "regla triple repeticion y 50 jugadas ajedrez",
    "Regla de Triple Repetición y de las 50 Jugadas: Cómo Reclamarlas",
    "Aprende por qué las 3 repeticiones no necesitan ser consecutivas y qué movimientos reinician el contador oficial de las 50 jugadas.",
    ["Cayro Magnético Caja Metálica", "Cuaderno Partidas Ajedrez FIDE"], false,
  ],
  [
    "ajedrez-magnetico-viaje", "ajedrez-960-fischer-random-reglas",
    "que es ajedrez 960 fischer random reglas",
    "Ajedrez 960 (Fischer Random / Freestyle): Reglas y Enroque Especial",
    "Cómo funciona la modalidad de moda impulsada por Bobby Fischer y Magnus Carlsen con 960 posiciones iniciales y cero memorización de aperturas.",
    ["Amerous 15 Pulgadas", "DGT 3000"], false,
  ],
  [
    "ajedrez-magnetico-viaje", "como-jugar-ajedrez-en-avion-tren-viajes",
    "jugar ajedrez en avion o tren consejos",
    "Consejos para Jugar y Estudiar Ajedrez en Avión, Tren o Vacaciones",
    "Qué tamaño de tablero magnético cabe en una bandeja de avión, cómo evitar perder piezas pequeñas y qué ejercicios llevar para estudiar sin internet.",
    ["Yellow Mountain Imports Magnetic Travel", "Magnetic Travel Wallet Chess"], false,
  ],
  [
    "ajedrez-magnetico-viaje", "cuantas-casillas-piezas-tiene-ajedrez",
    "cuantas casillas y piezas tiene el ajedrez",
    "Cuántas Casillas, Filas, Columnas y Piezas Tiene un Tablero de Ajedrez",
    "Anatomía completa del tablero 8×8: centro amplio y restringido, flanco de rey, flanco de dama, diagonales largas y nomenclatura exacta.",
    ["Amerous 15 Pulgadas", "Cayro Madera Deluxe"], false,
  ],
  [
    "ajedrez-magnetico-viaje", "errores-reglas-mas-comunes-principiantes",
    "errores de reglas mas comunes en ajedrez",
    "Los 8 Mitos y Errores de Reglas Más Comunes entre Principiantes",
    "Desmentimos mitos clásicos: ¿se puede capturar al Rey?, ¿hay que avisar 'jaque' en torneo?, ¿se puede coronar sin haber perdido tu Dama?",
    ["Peradix ABS 25 cm", "No Stress Chess"], false,
  ],

  // Cluster 4: relojes-de-ajedrez (12 info, 2 Day-1)
  [
    "relojes-de-ajedrez", "ritmos-de-juego-ajedrez-clasico-rapido-blitz-bullet",
    "ritmos de juego en ajedrez clasico rapido blitz bullet",
    "Ritmos de Juego en Ajedrez: Clásico, Rápido, Blitz y Bullet Explicados",
    "Clasificación oficial FIDE por minutos totales e incremento por jugada (3+2, 10+5, 90+30) y cómo adaptar tu estrategia a cada ritmo.",
    ["DGT 2500", "Leap PQ9907S"], true,
  ],
  [
    "relojes-de-ajedrez", "incremento-fischer-vs-retardo-bronstein",
    "incremento fischer vs retardo bronstein reloj ajedrez",
    "Incremento Fischer vs Retardo Bronstein en Relojes de Ajedrez",
    "Diferencia exacta entre sumar segundos acumulables tras mover (Fischer) y congelar el reloj unos segundos antes de descontar (Bronstein/Simple Delay).",
    ["DGT 3000", "Leap PQ9918"], true,
  ],
  [
    "relojes-de-ajedrez", "como-configurar-reloj-ajedrez-dgt-leap",
    "como configurar reloj ajedrez dgt y leap",
    "Cómo Configurar un Reloj de Ajedrez Digital (Modos Blitz, Rápidas y FIDE)",
    "Guía práctica de los ajustes más usados en clubes y casas: 3+2, 5+0, 10+5, 15+10 y 90+30 sin pelearte con el manual.",
    ["DGT 2500", "Leap PQ9907S"], false,
  ],
  [
    "relojes-de-ajedrez", "gestion-del-tiempo-y-apuro-zeitnot",
    "gestion del tiempo en ajedrez apuro zeitnot",
    "Gestión del Tiempo en Ajedrez: Cómo Evitar y Jugar el Zeitnot",
    "Regla práctica de distribución de minutos entre apertura, medio juego y final para no perder posiciones ganadas por caída de bandera.",
    ["DGT 2500", "El Método Zugzwang"], false,
  ],
  [
    "relojes-de-ajedrez", "regla-pieza-tocada-pieza-movida-fide",
    "regla pieza tocada pieza movida ajedrez fide",
    "Regla de Pieza Tocada, Pieza Movida (y Cómo Decir 'Compongo')",
    "Normativa oficial FIDE sobre tocar una pieza propia o rival, cómo ajustar una pieza mal centrada diciendo 'compongo' y cómo pulsar el reloj correctamente.",
    ["DGT 2500", "WE Games Ultimate Tournament Set"], false,
  ],
  [
    "relojes-de-ajedrez", "titulos-oficiales-fide-cm-mf-mi-gm",
    "titulos oficiales fide ajedrez gm mi mf cm",
    "Títulos Oficiales FIDE Explicados: CM, MF, MI y Gran Maestro (GM)",
    "Requisitos exactos de ELO mínimo y normas internacionales necesarios para obtener cada título vitalicio de la Federación Internacional de Ajedrez.",
    ["DGT 3000", "Curso de Entrenamiento Artur Yusupov"], false,
  ],
  [
    "relojes-de-ajedrez", "que-pasa-si-se-acaba-el-tiempo-ajedrez",
    "que pasa si se acaba el tiempo en ajedrez",
    "Qué Ocurre al Caer la Bandera del Reloj: Victoria o Tablas Reglamentarias",
    "Cuándo pierdes automáticamente al quedarte sin tiempo y en qué casos concretos la FIDE decreta tablas si el rival no tiene mate posible.",
    ["DGT 2500", "Leap KK9908"], false,
  ],
  [
    "relojes-de-ajedrez", "como-jugar-blitz-sin-colgar-piezas",
    "como mejorar en ajedrez blitz 3 y 5 minutos",
    "Cómo Mejorar en Ajedrez Blitz (3+2 y 5+0) sin Perder Calidad",
    "Técnicas prácticas de juego rápido: esquema de apertura automático, seguridad del rey, jugadas profilácticas rápidas y gestión del incremento.",
    ["Leap PQ9907S", "House of Staunton Mousepad Board"], false,
  ],
  [
    "relojes-de-ajedrez", "que-es-armagedon-en-ajedrez",
    "que es una partida armagedon en ajedrez",
    "Qué es una Partida Armagedón en Ajedrez y Por Qué Decide Torneos",
    "Reglas del desempate definitivo donde las Blancas reciben más tiempo pero están obligadas a ganar porque las tablas clasifican a las Negras.",
    ["DGT 3000", "DGT 2500"], false,
  ],
  [
    "relojes-de-ajedrez", "reglas-jugada-ilegal-en-torneo-fide",
    "que pasa si haces una jugada ilegal en ajedrez fide",
    "Jugada Ilegal en Torneo FIDE: Penalización de Tiempo y Derrota",
    "Cuántos minutos se bonifican al rival en la primera jugada ilegal, qué cambia en blitz y por qué la segunda ilegal supone pérdida inmediata.",
    ["DGT 2500", "DGT Official Plastic Set"], false,
  ],
  [
    "relojes-de-ajedrez", "con-que-mano-se-pulsa-el-reloj-ajedrez",
    "con que mano se pulsa el reloj de ajedrez",
    "Normas Oficiales del Reloj en Torneo: Qué Mano Usar y Dónde Colocarlo",
    "Por qué debes pulsar siempre con la misma mano con la que moviste la pieza, cómo se decide el lado del reloj y qué sucede en el enroque.",
    ["DGT 2500", "Leap PQ9918"], false,
  ],
  [
    "relojes-de-ajedrez", "ajedrez-bullet-1-minuto-consejos",
    "como jugar ajedrez bullet 1 minuto consejos",
    "Ajedrez Bullet (1+0): Premoves, Táctica Instantánea y Gestión de Reloj",
    "Claves prácticas para sobrevivir en partidas de 60 segundos sin desordenar tus piezas ni perder en el último segundo.",
    ["Leap PQ9907S", "Chessnut Air"], false,
  ],

  // Cluster 5: piezas-torneo-accesorios (12 info, 3 Day-1)
  [
    "piezas-torneo-accesorios", "notacion-algebraica-ajedrez-guia-completa",
    "como leer y escribir notacion algebraica ajedrez",
    "Notación Algebraica en Ajedrez: Cómo Leer y Anotar Partidas Fácil",
    "Domina los símbolos en español (R, D, T, A, C), capturas (x), jaque (+), mate (#), enroque (O-O) y desambiguación para leer cualquier libro.",
    ["Cuaderno Partidas Ajedrez FIDE", "WE Games Ultimate Tournament Set"], true,
  ],
  [
    "piezas-torneo-accesorios", "que-es-sistema-elo-fide-como-se-calcula",
    "que es el elo en ajedrez y como se calcula",
    "Qué es el ELO en Ajedrez, Cómo se Calcula y Qué Significa Cada Franja",
    "Explicación sencilla de la fórmula de Arpad Elo, factor K (10, 20 y 40) y tabla real de niveles desde 800 ELO principiante hasta 2500+ Gran Maestro.",
    ["DGT Official Plastic Set", "DGT 2500"], true,
  ],
  [
    "piezas-torneo-accesorios", "como-preparar-primer-torneo-presencial-ajedrez",
    "consejos para tu primer torneo presencial de ajedrez",
    "Cómo Prepararte para tu Primer Torneo Presencial FIDE o Escolar",
    "Lista práctica de qué llevar, cómo funciona el sistema suizo de emparejamientos, etiqueta en sala de juego y cómo controlar los nervios en la ronda 1.",
    ["WE Games Ultimate Tournament Set", "House of Staunton Deluxe Tournament Bag"], true,
  ],
  [
    "piezas-torneo-accesorios", "sistema-suizo-vs-round-robin-torneos-ajedrez",
    "como funciona sistema suizo en torneos ajedrez",
    "Sistema Suizo vs Liga (Round-Robin) y Desempates Buchholz Explicados",
    "Entiende cómo te emparejan en un torneo abierto de 7 o 9 rondas y por qué el Buchholz o Sonneborn-Berger deciden los trofeos en caso de empate.",
    ["Cuaderno Partidas Ajedrez FIDE", "DGT 2500"], false,
  ],
  [
    "piezas-torneo-accesorios", "psicologia-ajedrez-recuperarse-de-una-derrota",
    "psicologia en ajedrez como superar derrotas",
    "Psicología en Ajedrez: Cómo Recuperarte tras una Derrota o Tilt",
    "Herramientas concretas de control emocional para frenar rachas negativas online y volver concentrado a la siguiente ronda de un torneo.",
    ["Los Siete Pecados Capitales Jonathan Rowson", "WE Games Ultimate Tournament Set"], false,
  ],
  [
    "piezas-torneo-accesorios", "partidas-inmortales-mas-instructivas-historia",
    "mejores partidas inmortales de ajedrez comentadas",
    "Las 7 Partidas Inmortales Más Instructivas de la Historia del Ajedrez",
    "Qué enseñan hoy la Partida de la Ópera de Morphy, la Inmortal de Anderssen, la Siempreviva, Byrne-Fischer 1956 y Kasparov-Topalov 1999.",
    ["Mis Geniales Predecesores Kasparov", "Ajedrez Lógico Irving Chernev"], false,
  ],
  [
    "piezas-torneo-accesorios", "etiqueta-comportamiento-torneos-ajedrez",
    "normas de etiqueta en torneos de ajedrez",
    "Etiqueta Oficial en Torneos de Ajedrez: Cómo Ofrecer Tablas y Rendirse",
    "Cuándo y cómo ofrecer tablas correctamente sin molestar al rival, cómo abandonar con elegancia y normas sobre teléfonos móviles en sala.",
    ["House of Staunton Quiver Combination", "DGT 2500"], false,
  ],
  [
    "piezas-torneo-accesorios", "notacion-descriptiva-vs-algebraica-libros-antiguos",
    "notacion descriptiva ajedrez como leer libros antiguos",
    "Cómo Leer Notación Descriptiva en Libros Antiguos de Ajedrez (P4R)",
    "Guía rápida de conversión de la notación clásica (P4R, C3AR, A4AD) a notación algebraica moderna para disfrutar ediciones clásicas.",
    ["Tratado General de Ajedrez Roberto Grau", "Cuaderno Partidas Ajedrez FIDE"], false,
  ],
  [
    "piezas-torneo-accesorios", "como-federarse-obtener-elo-fide",
    "como federarse en ajedrez y sacar elo fide",
    "Cómo Federarse en Ajedrez y Conseguir tu Primer ELO FIDE Oficial",
    "Pasos concretos para inscribirte en un club local en España o Latinoamérica, jugar tus primeras 5 partidas evaluables y figurar en listas FIDE.",
    ["DGT Official Plastic Set", "House of Staunton Deluxe Tournament Bag"], false,
  ],
  [
    "piezas-torneo-accesorios", "como-limpiar-guardar-tablero-vinilo-silicona",
    "como quitar arrugas tablero ajedrez vinilo silicona",
    "Cómo Limpiar y Quitar Arrugas a un Tablero Enrollable de Vinilo",
    "Truco seguro para enrollarlo siempre con los escaques hacia fuera, limpiarlo con jabón neutro y devolverlo a plano perfecto.",
    ["WE Games Silicone Board", "House of Staunton Vinyl Roll-Up"], false,
  ],
  [
    "piezas-torneo-accesorios", "campeones-mundiales-ajedrez-lista-estilos",
    "campeones del mundo de ajedrez historia y estilos",
    "Campeones del Mundo de Ajedrez: Qué Aprender del Estilo de Cada Uno",
    "De Steinitz, Capablanca y Alekhine a Tal, Fischer, Karpov, Kasparov, Carlsen y Gukesh: la lección clave que dejó cada campeón.",
    ["Mis Geniales Predecesores Kasparov", "Fundamentos del Ajedrez Capablanca"], false,
  ],
  [
    "piezas-torneo-accesorios", "que-es-simultanea-ajedrez-como-jugarla",
    "como funciona una exhibicion de simultaneas ajedrez",
    "Exhibiciones de Simultáneas en Ajedrez: Reglas y Cómo Jugarlas",
    "Cómo se organiza una sesión simultánea en clubes o colegios y consejos para poner en aprietos a un maestro cuando te toca enfrentarlo.",
    ["Cayro Staunton Nº 5 Plomadas", "WE Games Ultimate Tournament Set"], false,
  ],

  // Cluster 6: ajedrez-ninos-tematicos (14 info, 2 Day-1)
  [
    "ajedrez-ninos-tematicos", "como-ensenar-ajedrez-a-ninos-paso-a-paso",
    "como enseñar ajedrez a niños paso a paso",
    "Cómo Enseñar Ajedrez a Niños de 4 a 10 Años Paso a Paso en Casa",
    "Método progresivo en 6 sesiones con mini-juegos de pocas piezas para que aprendan divirtiéndose sin memorizar todas las reglas el primer día.",
    ["Story Time Chess", "Winning Moves No Stress Chess"], true,
  ],
  [
    "ajedrez-ninos-tematicos", "como-mueve-el-caballo-en-ajedrez",
    "como mueve el caballo en ajedrez",
    "Cómo Mueve el Caballo en Ajedrez: El Salto en L, Trucos y Ejercicios",
    "Explicación visual muy clara para niños y principiantes sobre cómo salta el Caballo, por qué siempre alterna color de casilla y el reto del paseo del caballo.",
    ["No Stress Chess", "Cómo Ganar a tu Papá al Ajedrez"], true,
  ],
  [
    "ajedrez-ninos-tematicos", "como-mueve-el-peon-captura-ajedrez",
    "como mueve el peon en ajedrez",
    "Cómo Mueve el Peón en Ajedrez: Salida Doble, Captura Diagonal y Bloqueo",
    "Todo sobre la pieza más numerosa del tablero: por qué nunca retrocede, cómo captura en diagonal y el mini-juego de la Guerra de Peones para niños.",
    ["Story Time Chess", "DGT Starter Box"], false,
  ],
  [
    "ajedrez-ninos-tematicos", "como-mueven-torre-alfil-dama-rey",
    "como se mueven la torre alfil dama y rey",
    "Cómo se Mueven la Torre, el Alfil, la Dama y el Rey Explicado Fácil",
    "Guía ilustrada en palabras sencillas de las cuatro piezas mayores y menores con reglas nemotécnicas ideales para escolares y familias.",
    ["No Stress Chess", "DGT Starter Box"], false,
  ],
  [
    "ajedrez-ninos-tematicos", "beneficios-del-ajedrez-en-ninos-y-adultos",
    "beneficios del ajedrez en niños y adultos",
    "Beneficios Cognitivos del Ajedrez en Niños, Escolares y Adultos Mayores",
    "Qué dice la evidencia educativa sobre concentración, control de impulsos, memoria de trabajo, matemáticas y agilidad mental en todas las edades.",
    ["Story Time Chess", "ThinkFun Solitaire Chess"], false,
  ],
  [
    "ajedrez-ninos-tematicos", "mini-juegos-ajedrez-para-clases-y-casa",
    "mini juegos de ajedrez para niños principiantes",
    "7 Mini-Juegos de Ajedrez para Enseñar a Niños sin Abrumarlos",
    "Guerra de peones, captura la estrella, torres contra peones y caballo cazador: juegos de 5 minutos que fijan los movimientos al instante.",
    ["DGT Starter Box", "Story Time Chess"], false,
  ],
  [
    "ajedrez-ninos-tematicos", "a-que-edad-puede-aprender-ajedrez-un-nino",
    "a que edad pueden aprender ajedrez los niños",
    "¿A Qué Edad Puede Aprender Ajedrez un Niño? Guía de 3 a 12 Años",
    "Qué habilidades se pueden trabajar en preescolar (3–5 años), primaria (6–9) y preadolescencia (10–12) sin forzar sesiones demasiado largas.",
    ["Story Time Chess", "LEGO 40719 Traditional Chess Set"], false,
  ],
  [
    "ajedrez-ninos-tematicos", "ajedrez-y-tdah-concentracion-infantil",
    "ajedrez ayuda a niños con tdah concentracion",
    "Ajedrez y Atención Infantil: Cómo Ayuda a Mejorar la Pausa y el Foco",
    "Cómo estructurar sesiones cortas de 10–15 minutos con ejercicios visuales que entrenan el hábito de pensar antes de actuar.",
    ["ThinkFun Solitaire Chess", "No Stress Chess"], false,
  ],
  [
    "ajedrez-ninos-tematicos", "como-elegir-primer-ajedrez-para-regalar-nino",
    "que ajedrez regalar a un niño segun edad",
    "Cómo Elegir el Primer Ajedrez para Regalar a un Niño sin Equivocarte",
    "Criterios prácticos de tamaño de pieza, seguridad, legibilidad Staunton frente a figuras temáticas y por qué evitar tableros minúsculos.",
    ["DGT Starter Box", "LEGO 40719 Traditional Chess Set"], false,
  ],
  [
    "ajedrez-ninos-tematicos", "reglas-ajedrez-4-jugadores-en-familia",
    "como se juega ajedrez de 4 jugadores reglas",
    "Cómo se Juega al Ajedrez para 4 Jugadores (Equipos y Todos contra Todos)",
    "Reglas básicas del tablero en cruz, orden de turnos horario, eliminación de reyes y consejos para partidas familiares divertidas.",
    ["Four Player Chess Set", "Cayro Madera Deluxe"], false,
  ],
  [
    "ajedrez-ninos-tematicos", "como-motivar-nino-cuando-pierde-ajedrez",
    "como manejar frustracion niños pierden ajedrez",
    "Cómo Ayudar a un Niño a Manejar la Frustración al Perder al Ajedrez",
    "Estrategias de padres y monitores para jugar con ventaja de piezas, elogiar buenas jugadas y transformar cada derrota en curiosidad.",
    ["Cómo Ganar a tu Papá al Ajedrez", "No Stress Chess"], false,
  ],
  [
    "ajedrez-ninos-tematicos", "ajedrez-magico-harry-potter-diferencias-ajedrez-real",
    "ajedrez magico harry potter reglas reales",
    "El Ajedrez Mágico de Harry Potter: Análisis de la Partida de la Película",
    "Descubre la posición real diseñada por el MI Jeremy Silman para el sacrificio de Ron Weasley y cómo reproducirla en casa.",
    ["The Noble Collection Harry Potter Wizard Chess", "Lexibook Harry Potter Electronic Chess"], false,
  ],
  [
    "ajedrez-ninos-tematicos", "ejercicios-ajedrez-en-solitario-para-casa",
    "juegos y ejercicios ajedrez para una sola persona",
    "Cómo Practicar Ajedrez en Solitario en Casa: 5 Métodos Efectivos",
    "Desde problemas de captura única hasta reproducir partidas maestras tapando las jugadas y entrenar en nuestro tablero interactivo.",
    ["ThinkFun Solitaire Chess", "Bobby Fischer Te Enseña Ajedrez"], false,
  ],
  [
    "ajedrez-ninos-tematicos", "ajedrez-en-la-escuela-beneficios-curriculares",
    "ajedrez educativo en colegios beneficios",
    "Ajedrez Educativo en el Aula: Cómo Organizar un Club Escolar",
    "Material recomendado para aulas (tablero mural magnético, sets Staunton irrompibles y relojes escolares) y estructura de clases semanales.",
    ["WE Games Mural Demostración", "DGT Easy Plus"], false,
  ],

  // Cluster 7: libros-aperturas-tactica (26 info, 4 Day-1)
  [
    "libros-aperturas-tactica", "principios-de-oro-aperturas-ajedrez",
    "principios basicos de las aperturas de ajedrez",
    "Los 5 Principios de Oro de las Aperturas de Ajedrez (Sin Memorizar)",
    "Domina el control del centro, desarrollo rápido de piezas menores, seguridad del rey con enroque y conexión de torres en las primeras 10 jugadas.",
    ["Fundamentos del Ajedrez Capablanca", "El Método Zugzwang"], true,
  ],
  [
    "libros-aperturas-tactica", "apertura-italiana-ajedrez-guia-completa",
    "apertura italiana ajedrez como jugar",
    "Apertura Italiana (1.e4 e5 2.Cf3 Cc6 3.Ac4): Planes y Variantes",
    "Guía clara de la apertura más recomendada para principiantes y club: Giuoco Piano, Pianissimo, ataque sobre f7 y trampas habituales.",
    ["Ajedrez Lógico Irving Chernev", "Fundamentos de las Aperturas"], true,
  ],
  [
    "libros-aperturas-tactica", "sistema-londres-ajedrez-guia-completa",
    "sistema londres ajedrez guia completa",
    "Sistema Londres (1.d4 y Af4): Guía Completa para Ganar con Blancas",
    "Domina la apertura tendencia más sólida del ajedrez moderno: estructura piramidal, salto Ce5, ataque al enroque y respuestas contra ...c5.",
    ["El Método Zugzwang Daniel Muñoz", "Wegiel Senator 41 cm"], true,
  ],
  [
    "libros-aperturas-tactica", "mate-del-pastor-como-hacerlo-y-defenderlo",
    "mate del pastor ajedrez como defenderse",
    "Mate del Pastor en 4 Jugadas: Cómo se Hace y Cómo Castigarlo",
    "Aprende el patrón exacto sobre f7 y la refutación sencilla (g6 y Cf6) que deja a la Dama blanca perdida de tiempos desde el inicio.",
    ["Bobby Fischer Te Enseña Ajedrez", "Cómo Ganar a tu Papá al Ajedrez"], true,
  ],
  [
    "libros-aperturas-tactica", "apertura-espanola-ruy-lopez-guia",
    "apertura española ruy lopez ajedrez",
    "Apertura Española (Ruy López 3.Ab5): Ideas Clave y Variantes",
    "Entiende por qué la Española domina los campeonatos mundiales: Defensa Morphy, Variante del Cambio, Cerrada y el plan clásico c3-d4.",
    ["Fundamentos de las Aperturas", "Mis Geniales Predecesores Kasparov"], false,
  ],
  [
    "libros-aperturas-tactica", "gambito-de-dama-ajedrez-guia-planes",
    "gambito de dama ajedrez como jugar",
    "Gambito de Dama (1.d4 d5 2.c4): Aceptado, Rehusado y Planes Clave",
    "Por qué 2.c4 no es un sacrificio real de peón, cómo jugar contra el Gambito de Dama Aceptado y el ataque de minorías en el Rehusado.",
    ["Tratado General de Ajedrez Roberto Grau", "Ajedrez Lógico Irving Chernev"], false,
  ],
  [
    "libros-aperturas-tactica", "defensa-siciliana-ajedrez-guia-variantes",
    "defensa siciliana ajedrez variantes",
    "Defensa Siciliana (1.e4 c5): Najdorf, Dragón, Alapin y Planes",
    "Descubre por qué la Siciliana es la defensa más combativa contra 1.e4: asimetría central, columna c semiabierta y qué variante elegir según tu ELO.",
    ["El Método Zugzwang Daniel Muñoz", "Chessnut Air"], false,
  ],
  [
    "libros-aperturas-tactica", "defensa-caro-kann-ajedrez-guia",
    "defensa caro kann ajedrez como jugar",
    "Defensa Caro-Kann (1.e4 c6): Estructura Sólida contra 1.e4",
    "Guía práctica de la Variante del Avance, Clásica y del Cambio: cómo sacar tu alfil de c8 sin quedar encerrado y llegar a finales superiores.",
    ["Fundamentos de las Aperturas", "El Método Zugzwang"], false,
  ],
  [
    "libros-aperturas-tactica", "defensa-francesa-ajedrez-guia",
    "defensa francesa ajedrez planes variantes",
    "Defensa Francesa (1.e4 e6): Cadenas de Peones y Rupturas ...c5 y ...f6",
    "Cómo atacar la base de la cadena blanca en d4, manejar el alfil malo de c8 y enfrentar las variantes del Avance, Tarrasch y Winawer.",
    ["Mi Sistema Aron Nimzowitsch", "Fundamentos de las Aperturas"], false,
  ],
  [
    "libros-aperturas-tactica", "apertura-escocesa-y-gambito-escoces",
    "apertura escocesa ajedrez guia",
    "Apertura Escocesa (3.d4): Juego Abierto y Dinámico con Blancas",
    "Una alternativa directa a la Italiana y Española popularizada por Garry Kasparov para abrir el centro en la jugada 3 y evitar líneas largas.",
    ["Mis Geniales Predecesores Kasparov", "Ajedrez Lógico Irving Chernev"], false,
  ],
  [
    "libros-aperturas-tactica", "apertura-vienesa-y-gambito-vienes",
    "apertura vienesa y gambito vienes ajedrez",
    "Apertura Vienesa (2.Cc3) y Gambito Vienés: Arma Letal en Club y Online",
    "Cómo sorprender a rivales de 1...e5 combinando solidez con el ataque directo f4 sin caer en los riesgos del Gambito de Rey.",
    ["El Método Zugzwang", "Escuela de Táctica Antonio Gude"], false,
  ],
  [
    "libros-aperturas-tactica", "gambito-de-rey-ajedrez-ataque",
    "gambito de rey ajedrez como jugar",
    "Gambito de Rey (1.e4 e5 2.f4): Ideas Románticas y Defensa Exacta",
    "Cómo abrir la columna f para lanzar ataques fulminantes sobre f7 y cómo neutralizarlo con negras mediante 2...exf4 o el Contragambito Falkbeer.",
    ["Escuela de Táctica Antonio Gude", "Chess 5334 Problems László Polgár"], false,
  ],
  [
    "libros-aperturas-tactica", "ataque-higado-frito-fried-liver-attack",
    "ataque higado frito fried liver ajedrez",
    "Ataque Hígado Frito (Fried Liver): Ejecución y Defensa Polerio/Traxler",
    "Paso a paso del sacrificio Cxf7 en la Defensa de los Dos Caballos y cómo las negras castigan 4.Cg5 con 5...Ca5 o el contraataque Traxler.",
    ["Cómo Ganar a tu Papá al Ajedrez", "1001 Ejercicios de Táctica"], false,
  ],
  [
    "libros-aperturas-tactica", "gambito-evans-y-gambito-danes",
    "gambito evans y gambito danes ajedrez",
    "Gambito Evans y Gambito Danés: Sacrificios de Peón por Desarrollo",
    "Dos armas tácticas históricas que abren diagonales letales hacia el rey enemigo a cambio de uno o dos peones en las primeras 5 jugadas.",
    ["Ajedrez Lógico Irving Chernev", "Escuela de Táctica Antonio Gude"], false,
  ],
  [
    "libros-aperturas-tactica", "gambito-stafford-trampas-y-refutacion",
    "gambito stafford ajedrez trampas refutacion",
    "Gambito Stafford: Celadas Virales con Negras y Refutación Exacta",
    "Analizamos las trampas tácticas más famosas del Gambito Stafford en blitz y las 3 jugadas tranquilas (d3, Cc3, f3) que lo dejan sin compensación.",
    ["El Método Pájaro Carpintero", "1001 Ejercicios de Táctica"], false,
  ],
  [
    "libros-aperturas-tactica", "defensa-escandinava-y-pirc-guia",
    "defensa escandinava ajedrez como jugar",
    "Defensa Escandinava (1.e4 d5): Guía Práctica con 2...Dxd5 y 2...Cf6",
    "Cómo sacar de su preparación a jugadores de 1.e4 desde la primera jugada logrando estructuras parecidas a la Caro-Kann con alfil activo.",
    ["El Método Zugzwang", "Fundamentos de las Aperturas"], false,
  ],
  [
    "libros-aperturas-tactica", "defensa-india-de-rey-y-grunfeld",
    "defensa india de rey ajedrez planes",
    "Defensa India de Rey (1.d4 Cf6 2.c4 g6): Contraataque Hipermoderno",
    "Guía de la estructura clásica con fianchetto en g7, ruptura ...e5 y avalancha de peones ...f5–f4 sobre el enroque blanco.",
    ["Mis Geniales Predecesores Kasparov", "Zúrich 1953 David Bronstein"], false,
  ],
  [
    "libros-aperturas-tactica", "defensa-eslava-y-nimzoindia-contra-d4",
    "defensa eslava y nimzoindia contra d4",
    "Defensa Eslava y Nimzoindia: Dos Muros de Granito contra 1.d4",
    "Compara la solidez de 2...c6 (Eslava) con el control dinámico de e4 mediante 3...Ab4 (Nimzoindia) para elegir tu defensa definitiva contra peón de dama.",
    ["Fundamentos de las Aperturas", "Mi Sistema Aron Nimzowitsch"], false,
  ],
  [
    "libros-aperturas-tactica", "apertura-inglesa-catalana-y-reti",
    "apertura inglesa catalana y reti ajedrez",
    "Aperturas de Flanco: Inglesa (1.c4), Catalana y Réti Explicadas",
    "Cómo controlar el centro a distancia con el alfil en g2 y presionar el flanco de dama sin entrar en teoría forzada de 1.e4.",
    ["Curso de Entrenamiento Artur Yusupov", "Mi Sistema Aron Nimzowitsch"], false,
  ],
  [
    "libros-aperturas-tactica", "gambito-englund-y-gambito-budapest",
    "gambito englund y budapest ajedrez",
    "Gambito Englund y Gambito Budapest: Trampas contra 1.d4 y Cómo Pararlas",
    "Descubre la trampa clásica de la Dama en b4 del Englund, por qué el Budapest es más sano y cómo castigar ambos con blancas.",
    ["1001 Ejercicios de Táctica", "Escuela de Táctica Antonio Gude"], false,
  ],
  [
    "libros-aperturas-tactica", "mate-del-loco-mate-legal-y-pasillo",
    "mate del loco mate de legal y mate del pasillo",
    "Mate del Loco (2 Jugadas), Mate de Legal y Mate del Pasillo",
    "Los tres patrones de mate que todo jugador debe reconocer al instante para ganar miniaturas y blindar su primera fila con una ventana (h3/g3).",
    ["Bobby Fischer Te Enseña Ajedrez", "Cómo Ganar a tu Papá al Ajedrez"], false,
  ],
  [
    "libros-aperturas-tactica", "mate-de-la-coz-anastasia-y-boden",
    "mate de la coz ahogado caballo ajedrez",
    "Mate de la Coz, Mate de Anastasia y Mate de Boden Paso a Paso",
    "Aprende a ejecutar sacrificios de Dama para encerrar al rey enemigo con sus propias piezas y rematar con el caballo o los dos alfiles.",
    ["Chess 5334 Problems László Polgár", "Escuela de Táctica Antonio Gude"], false,
  ],
  [
    "libros-aperturas-tactica", "clavada-horquilla-y-enfilada-tactica",
    "clavada horquilla tenedor y enfilada ajedrez",
    "Clavada, Horquilla (Tenedor) y Enfilada: Los 3 Pilares de la Táctica",
    "Aprende a diferenciar clavada absoluta y relativa, detectar tenedores de caballo y peón, y explotar ataques en rayos X.",
    ["1001 Ejercicios de Táctica", "Escuela de Táctica Antonio Gude"], false,
  ],
  [
    "libros-aperturas-tactica", "ataque-a-la-descubierta-y-jaque-doble",
    "ataque a la descubierta y jaque doble ajedrez",
    "Ataque a la Descubierta, Jaque Doble y El Molino en Ajedrez",
    "Por qué un jaque doble solo se puede responder moviendo el Rey y cómo construir baterías letales de Torre/Alfil y Dama.",
    ["Chess 5334 Problems László Polgár", "El Método Pájaro Carpintero"], false,
  ],
  [
    "libros-aperturas-tactica", "desviacion-atraccion-y-jugada-intermedia",
    "desviacion atraccion y zwischenzug ajedrez",
    "Desviación, Atracción y Jugada Intermedia (Zwischenzug) en Ajedrez",
    "Los recursos tácticos que separan al jugador principiante del jugador de 1600+ ELO: sobrecarga de defensores y jaques intermedios.",
    ["El Método Pájaro Carpintero", "Escuela de Táctica Antonio Gude"], false,
  ],
  [
    "libros-aperturas-tactica", "sacrificio-griego-axh7-y-calculo-variantes",
    "sacrificio griego axh7 ajedrez condiciones",
    "Sacrificio Griego (Axh7+) y Método de Cálculo de Jugadas Candidatas",
    "Las 4 condiciones exactas para que Axh7+ sea ganador y el algoritmo de cálculo (jaques, capturas y amenazas) para calcular sin dejarte respuestas.",
    ["El Método Pájaro Carpintero", "Curso de Entrenamiento Artur Yusupov"], false,
  ],

  // Cluster 8: estrategia-finales-entrenamiento (22 info, 4 Day-1)
  [
    "estrategia-finales-entrenamiento", "como-dar-mate-rey-dama-y-rey-torre",
    "como hacer jaque mate con rey y dama o torre",
    "Cómo Hacer Jaque Mate con Rey y Dama y con Rey y Torre sin Ahogar",
    "Técnica mecánica de la caja y salto de caballo para empujar al rey rival al borde en menos de 15 jugadas sin cometer tablas por ahogado.",
    ["Los 100 Finales que Hay que Saber Jesús de la Villa", "Fundamentos del Ajedrez Capablanca"], true,
  ],
  [
    "estrategia-finales-entrenamiento", "oposicion-y-regla-del-cuadrado-finales-peones",
    "oposicion y regla del cuadrado ajedrez finales",
    "La Oposición y la Regla del Cuadrado en Finales de Peones",
    "Aprende en 5 minutos a saber sin calcular jugadas si tu Rey alcanza a un peón pasado y cómo ganar la oposición directa y distante.",
    ["Los 100 Finales que Hay que Saber Jesús de la Villa", "El Método Silman de Finales"], true,
  ],
  [
    "estrategia-finales-entrenamiento", "plan-entrenamiento-subir-800-a-1200-elo",
    "como subir de 800 a 1200 elo en ajedrez",
    "Plan Semanal para Subir de 800 a 1200 ELO sin Memorizar Aperturas",
    "Rutina realista de 30 minutos diarios basada en tácticas de 1–2 jugadas, control de errores graves y finales básicos que garantiza resultados.",
    ["El Método Zugzwang Daniel Muñoz", "Ajedrez Lógico Irving Chernev"], true,
  ],
  [
    "estrategia-finales-entrenamiento", "posicion-de-lucena-y-philidor-finales-torres",
    "posicion de lucena y philidor finales de torres",
    "Posición de Lucena y Posición de Philidor en Finales de Torres",
    "Los dos finales más repetidos de todo el ajedrez: cómo construir el puente para ganar con peón de más y cómo defender tablas con la 3ª fila.",
    ["Los 100 Finales que Hay que Saber Jesús de la Villa", "Manual de Finales Mark Dvoretsky"], true,
  ],
  [
    "estrategia-finales-entrenamiento", "como-subir-de-1200-a-1600-elo-ajedrez",
    "como subir de 1200 a 1600 elo ajedrez",
    "Cómo Superar el Estancamiento y Subir de 1200 a 1600 ELO",
    "Qué cambia al pasar de principiante a jugador intermedio de club: cálculo de 3 jugadas, estructuras de peones, profilaxis y revisión de partidas.",
    ["El Método Zugzwang Daniel Muñoz", "Curso de Entrenamiento Artur Yusupov"], false,
  ],
  [
    "estrategia-finales-entrenamiento", "que-es-zugzwang-en-ajedrez-ejemplos",
    "que es zugzwang en ajedrez ejemplos",
    "Qué es Zugzwang en Ajedrez: Ejemplos Claros en Finales y Medio Juego",
    "Entiende la situación donde cualquier jugada legal empeora tu posición y aprende la triangulación de Rey para ceder el turno al rival.",
    ["Los 100 Finales que Hay que Saber Jesús de la Villa", "Mi Sistema Aron Nimzowitsch"], false,
  ],
  [
    "estrategia-finales-entrenamiento", "peon-aislado-de-dama-iqp-estrategia",
    "peon aislado de dama iqp ajedrez estrategia",
    "Peón Aislado de Dama (IQP): Cómo Atacarlo y Cómo Jugar con Él",
    "Por qué el peón aislado da actividad y puestos avanzados en el medio juego pero se convierte en debilidad crítica al simplificar al final.",
    ["Mi Sistema Aron Nimzowitsch", "Cómo Reevaluar tu Ajedrez Jeremy Silman"], false,
  ],
  [
    "estrategia-finales-entrenamiento", "peones-doblados-colgantes-y-retrasados",
    "peones doblados colgantes y retrasados ajedrez",
    "Peones Doblados, Colgantes y Retrasados: Debilidades y Compensación",
    "Cómo evaluar estructuras de peones reales sin dogmas: cuándo unos peones doblados controlan casillas vitales y cuándo fijar un peón retrasado.",
    ["Tratado General de Ajedrez Roberto Grau", "Cómo Reevaluar tu Ajedrez Jeremy Silman"], false,
  ],
  [
    "estrategia-finales-entrenamiento", "alfil-bueno-vs-alfil-malo-ajedrez",
    "alfil bueno vs alfil malo ajedrez",
    "Alfil Bueno vs Alfil Malo: Regla de Color de los Peones y Cambios",
    "Aprende a detectar cuándo tu alfil choca contra tus propios peones, cómo liberarlo por fuera de la cadena o cambiarlo por una pieza activa rival.",
    ["Cómo Reevaluar tu Ajedrez Jeremy Silman", "Fundamentos del Ajedrez Capablanca"], false,
  ],
  [
    "estrategia-finales-entrenamiento", "caballo-en-puesto-avanzado-outpost",
    "caballo en puesto avanzado outpost ajedrez",
    "Caballo en Puesto Avanzado (Outpost) vs Alfil en Posiciones Abiertas",
    "Cómo crear agujeros en la estructura enemiga, instalar un caballo eterno en d5 o e5 y decidir cuándo el alfil supera al caballo.",
    ["Mi Sistema Aron Nimzowitsch", "Cómo Reevaluar tu Ajedrez Jeremy Silman"], false,
  ],
  [
    "estrategia-finales-entrenamiento", "la-pareja-de-alfiles-como-jugarla",
    "ventaja pareja de alfiles ajedrez como jugar",
    "La Pareja de Alfiles: Cómo Abrir la Posición y Explotar su Ventaja",
    "Cuándo vale la pareja de alfiles más de medio peón, por qué debes evitar posiciones cerradas y cómo neutralizarla si la tiene tu rival.",
    ["Fundamentos del Ajedrez Capablanca", "Ajedrez Lógico Irving Chernev"], false,
  ],
  [
    "estrategia-finales-entrenamiento", "columnas-abiertas-y-septima-fila-torres",
    "dominio columnas abiertas septima fila torres ajedrez",
    "Columnas Abiertas, Cañón de Alekhine e Invasión en Séptima Fila",
    "Cómo activar tus torres en el medio juego, doblar piezas pesadas y arrasar la base de peones enemigos desde la séptima fila.",
    ["Mi Sistema Aron Nimzowitsch", "Tratado General de Ajedrez Roberto Grau"], false,
  ],
  [
    "estrategia-finales-entrenamiento", "enroques-en-flancos-opuestos-ataque",
    "enroques flancos opuestos avalancha peones ajedrez",
    "Enroques en Flancos Opuestos: Cómo Ganar la Carrera de Peones",
    "Reglas de oro de las posiciones agudas con O-O frente a O-O-O: por qué cada tiempo cuenta y por qué no debes mover peones delante de tu propio rey.",
    ["Curso de Entrenamiento Artur Yusupov", "El Método Zugzwang"], false,
  ],
  [
    "estrategia-finales-entrenamiento", "profilaxis-en-ajedrez-que-es",
    "que es la profilaxis en ajedrez como aplicarla",
    "Profilaxis en Ajedrez: Cómo Anticipar y Frustrar el Plan del Rival",
    "La pregunta mágica de Tigran Petrosian y Anatoly Karpov ('¿qué quiere hacer mi oponente?') aplicada con ejemplos sencillos en tus partidas.",
    ["Mi Sistema Aron Nimzowitsch", "Mis Geniales Predecesores Kasparov"], false,
  ],
  [
    "estrategia-finales-entrenamiento", "cuando-cambiar-piezas-simplificacion-ajedrez",
    "cuando cambiar piezas en ajedrez estrategia",
    "Cuándo Cambiar Piezas y Cuándo Mantener la Tensión en Ajedrez",
    "Criterios claros para decidir intercambios: cambia piezas cuando tengas ventaja material o menos espacio, y evita cambios si estás atacando.",
    ["Ajedrez Lógico Irving Chernev", "Tratado General de Ajedrez Roberto Grau"], false,
  ],
  [
    "estrategia-finales-entrenamiento", "sacrificio-posicional-de-calidad-ajedrez",
    "sacrificio posicional de calidad ajedrez",
    "El Sacrificio Posicional de Calidad: Torre por Pieza Menor Dominante",
    "Cuándo entregar una Torre (5) por un Caballo o Alfil (3) + un peón o casillas oscuras débiles genera una ventaja estratégica imparable.",
    ["Curso de Entrenamiento Artur Yusupov", "Zúrich 1953 David Bronstein"], false,
  ],
  [
    "estrategia-finales-entrenamiento", "que-es-fianchetto-en-ajedrez-ventajas",
    "que es un fianchetto en ajedrez ventajas riesgos",
    "Qué es un Fianchetto en Ajedrez: Ventajas, Debilidades y Cómo Atacarlo",
    "Aprende a sacar máximo partido a los alfiles en g2/b2 y g7/b7 y cómo cambiar el alfil fianchetado del rival para explotar los huecos de color.",
    ["Fundamentos del Ajedrez Capablanca", "Cómo Reevaluar tu Ajedrez Jeremy Silman"], false,
  ],
  [
    "estrategia-finales-entrenamiento", "mate-con-dos-alfiles-y-alfil-caballo",
    "como dar mate con dos alfiles y alfil caballo",
    "Mate con Dos Alfiles (y por Qué Alfil y Caballo Requiere Técnica)",
    "Método sencillo paso a paso para acorralar al Rey con la pareja de alfiles y esquema básico del método en W con Alfil y Caballo.",
    ["Los 100 Finales que Hay que Saber Jesús de la Villa", "El Método Silman de Finales"], false,
  ],
  [
    "estrategia-finales-entrenamiento", "finales-alfiles-distinto-color-ajedrez",
    "finales de alfiles de distinto color ajedrez",
    "Alfiles de Distinto Color: Por Qué Empatan Finales y Arrasan Medio Juego",
    "Cómo defenderte con 2 peones de menos en finales puros de alfiles opuestos y por qué en el medio juego favorecen brutalmente al bando atacante.",
    ["Los 100 Finales que Hay que Saber Jesús de la Villa", "El Método Silman de Finales"], false,
  ],
  [
    "estrategia-finales-entrenamiento", "principio-de-las-dos-debilidades-finales",
    "principio de las dos debilidades ajedrez finales",
    "El Principio de las Dos Debilidades: Cómo Ganar Finales con Ventaja",
    "Por qué un solo objetivo se puede defender casi siempre y cómo abrir un segundo frente en el flanco opuesto para desbordar al rey rival.",
    ["El Método Silman de Finales", "Fundamentos del Ajedrez Capablanca"], false,
  ],
  [
    "estrategia-finales-entrenamiento", "como-elegir-tu-primer-repertorio-aperturas",
    "como elegir repertorio de aperturas ajedrez",
    "Cómo Elegir tu Primer Repertorio de Aperturas según tu Estilo",
    "Guía práctica para combinar 1 apertura con blancas y 2 defensas con negras (contra 1.e4 y 1.d4) sin ahogarte en teoría enciclopédica.",
    ["El Método Zugzwang Daniel Muñoz", "Fundamentos de las Aperturas"], false,
  ],
  [
    "estrategia-finales-entrenamiento", "plan-entrenamiento-1600-a-2000-elo",
    "como llegar a 2000 elo en ajedrez plan",
    "Hoja de Ruta de 1600 a 2000 ELO: Cálculo Profundo, Finales y Repertorio",
    "Qué hábitos técnicos distinguen al jugador de 1900–2000 ELO: estudio de partidas clásicas comentadas, finales de torres y cálculo sin mover piezas.",
    ["Curso de Entrenamiento Artur Yusupov", "Los 100 Finales que Hay que Saber Jesús de la Villa"], false,
  ],
];

// Verify raw counts
if (TRANSACTIONAL_SPECS.length !== 130) {
  throw new Error(`Expected 130 transactional specs, got ${TRANSACTIONAL_SPECS.length}`);
}
if (INFORMATIONAL_SPECS.length !== 120) {
  throw new Error(`Expected 120 informational specs, got ${INFORMATIONAL_SPECS.length}`);
}

const rawItems = [];
let idCounter = 1;

for (const s of TRANSACTIONAL_SPECS) {
  const [cluster, subtype, slug, primaryKeyword, title, metaDescription, amazonBrandsModels, requiresImage, uniqueVisualBrief, isDay1] = s;
  rawItems.push({
    id: idCounter++,
    type: "transactional",
    transactionalSubtype: subtype,
    cluster,
    slug,
    primaryKeyword,
    secondaryKeywords: [
      `${primaryKeyword} amazon`,
      `${primaryKeyword} opiniones`,
      `${primaryKeyword} precio`,
      `${amazonBrandsModels[0].toLowerCase()} español`,
    ],
    searchIntentSummary: `Intención comercial (${subtype}) enfocada en comparar y comprar ${primaryKeyword} en Amazon España y USA/Latam.`,
    title,
    metaDescription,
    relatedClusterSlugs: [],
    amazonBrandsModels,
    minWords: 1100,
    targetWords: "1200-1800",
    requiresImage: Boolean(requiresImage),
    uniqueVisualBrief: requiresImage ? uniqueVisualBrief : null,
    seoStatus: isDay1 ? "indexed" : "vault",
    releaseAt: isDay1 ? LAUNCH_DATE : "",
    status: "pending",
  });
}

for (const s of INFORMATIONAL_SPECS) {
  const [cluster, slug, primaryKeyword, title, metaDescription, contextualAmazonModels, isDay1] = s;
  rawItems.push({
    id: idCounter++,
    type: "informational",
    transactionalSubtype: null,
    cluster,
    slug,
    primaryKeyword,
    secondaryKeywords: [
      `${primaryKeyword} paso a paso`,
      `${primaryKeyword} ejemplos`,
      `${primaryKeyword} principiantes`,
    ],
    searchIntentSummary: `Intención informativa/educativa en español para resolver ${primaryKeyword} con ejemplos prácticos y guía paso a paso.`,
    title,
    metaDescription,
    relatedClusterSlugs: [],
    amazonBrandsModels: contextualAmazonModels,
    minWords: 850,
    targetWords: "900-1300",
    requiresImage: false,
    uniqueVisualBrief: null,
    seoStatus: isDay1 ? "indexed" : "vault",
    releaseAt: isDay1 ? LAUNCH_DATE : "",
    status: "pending",
  });
}

// Schedule 200 Vault articles in Round-Robin across clusters & alternating transactional/informational
const day1Items = rawItems.filter((i) => i.seoStatus === "indexed");
const vaultItems = rawItems.filter((i) => i.seoStatus === "vault");

if (day1Items.length !== 50 || vaultItems.length !== 200) {
  throw new Error(`Expected 50 Day-1 and 200 Vault, got ${day1Items.length} and ${vaultItems.length}`);
}

const clustersOrder = [
  "tableros-electronicos",
  "ajedrez-de-madera",
  "ajedrez-magnetico-viaje",
  "relojes-de-ajedrez",
  "piezas-torneo-accesorios",
  "ajedrez-ninos-tematicos",
  "libros-aperturas-tactica",
  "estrategia-finales-entrenamiento",
];

// Build buckets per cluster split by type
const transBuckets = new Map(clustersOrder.map((c) => [c, []]));
const infoBuckets = new Map(clustersOrder.map((c) => [c, []]));
for (const v of vaultItems) {
  if (v.type === "transactional") transBuckets.get(v.cluster).push(v);
  else infoBuckets.get(v.cluster).push(v);
}

const roundRobinVault = [];
let pickTrans = true;
while (roundRobinVault.length < vaultItems.length) {
  let addedInPass = false;
  for (const c of clustersOrder) {
    const primaryBucket = pickTrans ? transBuckets.get(c) : infoBuckets.get(c);
    const fallbackBucket = pickTrans ? infoBuckets.get(c) : transBuckets.get(c);
    if (primaryBucket.length > 0) {
      roundRobinVault.push(primaryBucket.shift());
      addedInPass = true;
    } else if (fallbackBucket.length > 0) {
      roundRobinVault.push(fallbackBucket.shift());
      addedInPass = true;
    }
    pickTrans = !pickTrans;
  }
  if (!addedInPass) break;
}

// Assign daily releaseAt across 120 days (2026-12-27 to 2027-04-25 -> 50 articles per 30 days)
for (let i = 0; i < roundRobinVault.length; i++) {
  const dayOffset = 1 + Math.floor((i * 120) / roundRobinVault.length); // 1..120
  roundRobinVault[i].releaseAt = addDays(LAUNCH_DATE, dayOffset);
}

// Order final plan: Day-1 (20 with images first, then other 30 Day-1), then Vault chronologically
const orderedPlan = [
  ...day1Items.filter((i) => i.requiresImage),
  ...day1Items.filter((i) => !i.requiresImage),
  ...roundRobinVault,
];

// Reassign clean sequential IDs 1..250
orderedPlan.forEach((item, idx) => {
  item.id = idx + 1;
});

// Populate safe relatedClusterSlugs (ONLY pointing to items with releaseAt <= item.releaseAt)
for (const item of orderedPlan) {
  const sameClusterEligible = orderedPlan.filter(
    (other) => other.slug !== item.slug && other.cluster === item.cluster && other.releaseAt <= item.releaseAt
  );
  const crossClusterDay1 = orderedPlan.filter(
    (other) => other.slug !== item.slug && other.cluster !== item.cluster && other.seoStatus === "indexed"
  );
  const picks = [];
  // Prefer pillar Day-1 transactional + informational in same cluster
  for (const cand of sameClusterEligible) {
    if (picks.length < 4) picks.push(cand.slug);
  }
  for (const cand of crossClusterDay1) {
    if (picks.length < 5) picks.push(cand.slug);
  }
  item.relatedClusterSlugs = picks;
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, "[\n" + orderedPlan.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n", "utf8");

console.log(`Generated data/seo-plan.json with ${orderedPlan.length} entries (${day1Items.length} Day-1 + ${roundRobinVault.length} Vault).`);
