"use client";

import { useEffect, useMemo, useState } from "react";
import {
  algebraicToSq,
  applyMove,
  chooseBotMove,
  generateLegalMoves,
  getGameOutcome,
  INITIAL_FEN,
  isInCheck,
  MOVEMENT_LESSONS,
  OPENING_LINES,
  parseFen,
  PIECE_NAME_ES,
  PIECE_UNICODE,
  sqToAlgebraic,
  sqToCoords,
  TACTICAL_PUZZLES,
  type BotDifficulty,
  type ChessMove,
  type GameState,
} from "@/lib/chess-engine";
import type { AcademyTabId } from "@/lib/chat-constants";

export default function InteractiveChessAcademy({ compactHeading = false }: { compactHeading?: boolean }) {
  const [activeTab, setActiveTab] = useState<AcademyTabId>("movements");

  // Mode 1: Movement lessons
  const [lessonIdx, setLessonIdx] = useState(0);
  const [lessonState, setLessonState] = useState<GameState>(() => parseFen(MOVEMENT_LESSONS[0].fen));
  const [lessonSelected, setLessonSelected] = useState<number | null>(() =>
    algebraicToSq(MOVEMENT_LESSONS[0].highlightSq)
  );
  const [lessonFeedback, setLessonFeedback] = useState<string>(MOVEMENT_LESSONS[0].tip);

  // Mode 2: Tactical & Strategic Puzzles
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [puzzleState, setPuzzleState] = useState<GameState>(() => parseFen(TACTICAL_PUZZLES[0].fen));
  const [puzzleSelected, setPuzzleSelected] = useState<number | null>(null);
  const [puzzleStatus, setPuzzleStatus] = useState<"idle" | "solved" | "wrong">("idle");
  const [showHint, setShowHint] = useState(false);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  // Mode 3: Game Simulator & Opening Explorer
  const [simSubMode, setSimSubMode] = useState<"bot" | "openings">("bot");
  const [botLevel, setBotLevel] = useState<BotDifficulty>("club");
  const [simState, setSimState] = useState<GameState>(() => parseFen(INITIAL_FEN));
  const [simHistory, setSimHistory] = useState<GameState[]>([]);
  const [simSanList, setSimSanList] = useState<string[]>([]);
  const [simSelected, setSimSelected] = useState<number | null>(null);
  const [lastMove, setLastMove] = useState<{ from: number; to: number } | null>(null);
  const [botThinking, setBotThinking] = useState(false);

  // Opening replay state
  const [openingIdx, setOpeningIdx] = useState(0);
  const [openingStep, setOpeningStep] = useState(0);

  useEffect(() => {
    const onSelect = (ev: Event) => {
      const detail = (ev as CustomEvent<{ tab?: AcademyTabId }>).detail;
      if (detail?.tab) setActiveTab(detail.tab);
    };
    window.addEventListener("mpa-select-academy", onSelect);
    return () => window.removeEventListener("mpa-select-academy", onSelect);
  }, []);

  const currentLesson = MOVEMENT_LESSONS[lessonIdx];
  const currentPuzzle = TACTICAL_PUZZLES[puzzleIdx];
  const currentOpening = OPENING_LINES[openingIdx];

  const openingState = useMemo(() => {
    let st = parseFen(INITIAL_FEN);
    for (let i = 0; i < openingStep && i < currentOpening.moves.length; i++) {
      const uci = currentOpening.moves[i].uci;
      const from = algebraicToSq(uci.slice(0, 2));
      const to = algebraicToSq(uci.slice(2, 4));
      const legal = generateLegalMoves(st, from).find((m) => m.to === to);
      if (legal) st = applyMove(st, legal);
    }
    return st;
  }, [currentOpening, openingStep]);

  const activeBoardState: GameState =
    activeTab === "movements"
      ? lessonState
      : activeTab === "puzzles"
        ? puzzleState
        : simSubMode === "openings"
          ? openingState
          : simState;

  const activeSelected: number | null =
    activeTab === "movements"
      ? lessonSelected
      : activeTab === "puzzles"
        ? puzzleSelected
        : simSubMode === "bot"
          ? simSelected
          : null;

  const legalTargets = useMemo(() => {
    if (activeSelected === null) return new Map<number, ChessMove>();
    const moves = generateLegalMoves(activeBoardState, activeSelected);
    return new Map(moves.map((m) => [m.to, m]));
  }, [activeBoardState, activeSelected]);

  function selectLesson(idx: number) {
    const l = MOVEMENT_LESSONS[idx];
    setLessonIdx(idx);
    setLessonState(parseFen(l.fen));
    setLessonSelected(algebraicToSq(l.highlightSq));
    setLessonFeedback(l.tip);
  }

  function selectPuzzle(idx: number) {
    const p = TACTICAL_PUZZLES[idx];
    setPuzzleIdx(idx);
    setPuzzleState(parseFen(p.fen));
    setPuzzleSelected(null);
    setPuzzleStatus("idle");
    setShowHint(false);
  }

  function resetBotGame() {
    setSimState(parseFen(INITIAL_FEN));
    setSimHistory([]);
    setSimSanList([]);
    setSimSelected(null);
    setLastMove(null);
    setBotThinking(false);
  }

  function undoBotMove() {
    if (simHistory.length === 0 || botThinking) return;
    const stepsBack = simHistory.length >= 2 ? 2 : 1;
    const prev = simHistory[simHistory.length - stepsBack];
    setSimState(prev);
    setSimHistory((h) => h.slice(0, -stepsBack));
    setSimSanList((s) => s.slice(0, -stepsBack));
    setSimSelected(null);
    setLastMove(null);
  }

  function handleSquareClick(sq: number) {
    if (activeTab === "simulator" && simSubMode === "openings") return;
    if (activeTab === "simulator" && botThinking) return;

    const piece = activeBoardState.board[sq];

    // If clicking a legal destination
    const move = legalTargets.get(sq);
    if (move) {
      if (activeTab === "movements") {
        const next = applyMove(lessonState, move);
        // Keep turn on white for free movement exploration unless game ended
        const keepPractice: GameState = { ...next, turn: "w" };
        setLessonState(keepPractice);
        setLessonSelected(move.to);
        setLessonFeedback(
          `¡Bien hecho! Jugaste ${move.san || `${sqToAlgebraic(move.from)}→${sqToAlgebraic(move.to)}`} con ${PIECE_NAME_ES[move.piece]}. Sigue moviendo o elige otra lección.`
        );
        return;
      }

      if (activeTab === "puzzles") {
        const uci = `${sqToAlgebraic(move.from)}${sqToAlgebraic(move.to)}`;
        const expected = currentPuzzle.solutionUci[0];
        if (uci === expected) {
          setPuzzleState(applyMove(puzzleState, move));
          setPuzzleSelected(null);
          setPuzzleStatus("solved");
          setSolvedIds((prev) => (prev.includes(currentPuzzle.id) ? prev : [...prev, currentPuzzle.id]));
        } else {
          setPuzzleSelected(null);
          setPuzzleStatus("wrong");
        }
        return;
      }

      if (activeTab === "simulator" && simSubMode === "bot") {
        const afterUser = applyMove(simState, move);
        const histWithUser = [...simHistory, simState];
        const sanWithUser = [...simSanList, move.san || sqToAlgebraic(move.to)];
        setSimState(afterUser);
        setSimHistory(histWithUser);
        setSimSanList(sanWithUser);
        setSimSelected(null);
        setLastMove({ from: move.from, to: move.to });

        if (getGameOutcome(afterUser) === "playing") {
          setBotThinking(true);
          window.setTimeout(() => {
            const reply = chooseBotMove(afterUser, botLevel);
            if (reply) {
              const afterBot = applyMove(afterUser, reply);
              setSimState(afterBot);
              setSimHistory([...histWithUser, afterUser]);
              setSimSanList([...sanWithUser, reply.san || sqToAlgebraic(reply.to)]);
              setLastMove({ from: reply.from, to: reply.to });
            }
            setBotThinking(false);
          }, 260);
        }
        return;
      }
    }

    // Selecting own piece
    if (piece && piece.color === activeBoardState.turn) {
      if (activeTab === "movements") setLessonSelected(sq);
      else if (activeTab === "puzzles") setPuzzleSelected(sq);
      else if (activeTab === "simulator") setSimSelected(sq);
    } else {
      if (activeTab === "movements") setLessonSelected(null);
      else if (activeTab === "puzzles") setPuzzleSelected(null);
      else if (activeTab === "simulator") setSimSelected(null);
    }
  }

  const simOutcome = activeTab === "simulator" && simSubMode === "bot" ? getGameOutcome(simState) : "playing";
  const inCheckColor = isInCheck(activeBoardState.board, activeBoardState.turn) ? activeBoardState.turn : null;

  return (
    <section
      id="entrenador-ajedrez"
      className="scroll-mt-20 py-14 sm:py-20 bg-[#faf3ec]"
    >
      <div className="wrap">
        <div className="text-center max-w-3xl mx-auto">
          <span className="font-script-note text-2xl font-bold text-[#c4793a]">
            entrena gratis sin registro ni descargas
          </span>
          {compactHeading ? (
            <h1 className="mt-1 font-display text-3xl font-black tracking-tight text-[#261810] sm:text-5xl">
              Tablero Interactivo, Problemas Tácticos y Simulador de Partidas
            </h1>
          ) : (
            <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-[#261810] sm:text-5xl">
              Tablero Interactivo, Problemas Tácticos y Simulador
            </h2>
          )}
          <p className="mt-2.5 text-sm sm:text-base text-[#563d2d]">
            Aprende cómo mueve cada pieza, resuelve 15 problemas reales de mate y táctica, o entrena contra nuestro motor ligero y reproduce las aperturas más buscadas en Google.
          </p>
        </div>

        {/* 3 Main Tabs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {(
            [
              { id: "movements", label: "1. Movimientos y Reglas" },
              { id: "puzzles", label: `2. Problemas de Estrategia (${solvedIds.length}/${TACTICAL_PUZZLES.length})` },
              { id: "simulator", label: "3. Simulador de Partidas y Aperturas" },
            ] as { id: AcademyTabId; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-5 py-2.5 text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? "bg-[#261810] text-[#faf3ec] shadow-md"
                  : "border border-[#e5d2bf] bg-white text-[#563d2d] hover:border-[#261810] hover:text-[#261810]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Main Interactive Stage */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12 items-start rounded-[2.25rem] border border-[#e5d2bf] bg-white p-5 sm:p-8 shadow-sm">
          {/* Left: 8x8 Interactive Chessboard */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="w-full max-w-[460px]">
              <div className="mb-2.5 flex items-center justify-between text-xs font-bold text-[#563d2d]">
                <span className="inline-flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      activeBoardState.turn === "w" ? "bg-[#e2b455] ring-2 ring-[#261810]" : "bg-[#261810]"
                    }`}
                  />
                  Turno: {activeBoardState.turn === "w" ? "Blancas" : "Negras"}
                </span>
                {inCheckColor && (
                  <span className="rounded-full bg-red-100 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-red-800">
                    ¡JAQUE!
                  </span>
                )}
                {botThinking && (
                  <span className="rounded-full bg-[#f6ebe0] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#c4793a]">
                    Motor pensando...
                  </span>
                )}
              </div>

              <div
                className="grid grid-cols-8 overflow-hidden rounded-2xl border-4 border-[#261810] shadow-lg select-none"
                role="grid"
                aria-label="Tablero interactivo de ajedrez 8 por 8"
              >
                {activeBoardState.board.map((piece, sq) => {
                  const [r, c] = sqToCoords(sq);
                  const isLight = (r + c) % 2 === 0;
                  const isSel = activeSelected === sq;
                  const isTarget = legalTargets.has(sq);
                  const isCapture = isTarget && Boolean(piece);
                  const isLast =
                    activeTab === "simulator" &&
                    simSubMode === "bot" &&
                    lastMove &&
                    (lastMove.from === sq || lastMove.to === sq);

                  return (
                    <button
                      key={sq}
                      type="button"
                      onClick={() => handleSquareClick(sq)}
                      aria-label={`Casilla ${sqToAlgebraic(sq)}${piece ? ` con ${PIECE_NAME_ES[piece.type]}` : ""}`}
                      className={`relative aspect-square flex items-center justify-center text-2xl sm:text-4xl transition-colors cursor-pointer ${
                        isSel
                          ? "bg-[#e2b455]"
                          : isLast
                            ? isLight
                              ? "bg-[#f2d68d]"
                              : "bg-[#c99e4c]"
                            : isLight
                              ? "bg-[#f3dfc7]"
                              : "bg-[#9c6943]"
                      }`}
                    >
                      {/* Algebraic Coordinates */}
                      {c === 0 && (
                        <span
                          className={`pointer-events-none absolute left-1 top-0.5 font-mono text-[9px] font-bold ${
                            isLight ? "text-[#7a5032]" : "text-[#f3dfc7]"
                          }`}
                        >
                          {8 - r}
                        </span>
                      )}
                      {r === 7 && (
                        <span
                          className={`pointer-events-none absolute bottom-0.5 right-1 font-mono text-[9px] font-bold ${
                            isLight ? "text-[#7a5032]" : "text-[#f3dfc7]"
                          }`}
                        >
                          {"abcdefgh"[c]}
                        </span>
                      )}

                      {/* Legal move marker */}
                      {isTarget && !isCapture && (
                        <span className="h-3 w-3 sm:h-3.5 sm:w-3.5 rounded-full bg-[#3d6348]/70 ring-2 ring-white/50" />
                      )}
                      {isCapture && (
                        <span className="pointer-events-none absolute inset-1 rounded-full border-4 border-[#3d6348]/80" />
                      )}

                      {piece && (
                        <span
                          className={`leading-none ${
                            piece.color === "w"
                              ? "text-white drop-shadow-[0_1.5px_1.5px_rgba(38,24,16,0.95)]"
                              : "text-[#1a100a] drop-shadow-[0_1px_1px_rgba(255,255,255,0.35)]"
                          }`}
                        >
                          {PIECE_UNICODE[piece.color][piece.type]}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <p className="mt-2.5 text-center font-mono text-[11px] text-[#7a5e4d]">
                Pulsa una pieza para ver sus casillas legales en verde y haz clic en el destino para moverla.
              </p>
            </div>
          </div>

          {/* Right: Contextual Control Panel */}
          <div className="lg:col-span-6 space-y-5">
            {activeTab === "movements" && (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {MOVEMENT_LESSONS.map((l, idx) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => selectLesson(idx)}
                      className={`rounded-full px-3 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                        lessonIdx === idx
                          ? "bg-[#261810] text-[#e8c39e]"
                          : "border border-[#e5d2bf] bg-[#faf3ec] text-[#563d2d] hover:border-[#261810]"
                      }`}
                    >
                      {l.title.split(" ")[0] === "El" || l.title.split(" ")[0] === "Las"
                        ? l.title.split(" ").slice(0, 3).join(" ")
                        : l.title.split("(")[0].trim()}
                    </button>
                  ))}
                </div>

                <div className="rounded-3xl border border-[#e5d2bf] bg-[#faf3ec] p-5">
                  <span className="inline-flex rounded-full bg-[#e8c39e] px-3 py-0.5 font-mono text-[10px] font-extrabold uppercase text-[#261810]">
                    {currentLesson.badge}
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-black text-[#261810]">
                    {currentLesson.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#3a271c]">
                    {currentLesson.explanation}
                  </p>
                  <div className="mt-4 rounded-2xl border border-[#3d6348]/25 bg-white p-3.5 text-xs font-semibold text-[#261810]">
                    💡 {lessonFeedback}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => selectLesson(lessonIdx)}
                      className="rounded-full border border-[#261810]/20 bg-white px-4 py-2 text-xs font-extrabold text-[#261810] hover:border-[#261810] cursor-pointer"
                    >
                      Reiniciar lección
                    </button>
                    <button
                      type="button"
                      onClick={() => selectLesson((lessonIdx + 1) % MOVEMENT_LESSONS.length)}
                      className="rounded-full bg-[#261810] px-4 py-2 text-xs font-extrabold text-[#faf3ec] hover:bg-[#3d281c] cursor-pointer"
                    >
                      Siguiente regla →
                    </button>
                  </div>
                </div>
              </>
            )}

            {activeTab === "puzzles" && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#261810] px-3 py-1 font-mono text-[11px] font-extrabold text-[#e8c39e]">
                    Problema #{puzzleIdx + 1} de {TACTICAL_PUZZLES.length} · {currentPuzzle.level}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#3d6348]">
                    Tema: {currentPuzzle.theme}
                  </span>
                </div>

                <div className="rounded-3xl border border-[#e5d2bf] bg-[#faf3ec] p-5">
                  <h3 className="font-display text-2xl font-black text-[#261810]">
                    {currentPuzzle.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#563d2d]">
                    Juegan las <strong>Blancas</strong>. Encuentra la mejor jugada táctica o de mate en el tablero.
                  </p>

                  {puzzleStatus === "solved" && (
                    <div className="mt-4 rounded-2xl border border-emerald-700/25 bg-emerald-50 p-4 text-xs text-emerald-950">
                      <p className="font-extrabold text-emerald-900">✓ ¡Excelente jugada! Problema resuelto.</p>
                      <p className="mt-1 leading-relaxed">{currentPuzzle.explanation}</p>
                    </div>
                  )}

                  {puzzleStatus === "wrong" && (
                    <div className="mt-4 rounded-2xl border border-amber-700/25 bg-amber-50 p-4 text-xs text-amber-950">
                      <p className="font-extrabold">✕ Esa no es la jugada más precisa. Inténtalo de nuevo o pide una pista.</p>
                    </div>
                  )}

                  {showHint && puzzleStatus !== "solved" && (
                    <div className="mt-4 rounded-2xl border border-[#c4793a]/30 bg-white p-3.5 text-xs text-[#261810]">
                      <strong>Pista táctica:</strong> {currentPuzzle.hint}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setShowHint(true)}
                      className="rounded-full border border-[#261810]/20 bg-white px-4 py-2 text-xs font-extrabold text-[#261810] hover:border-[#261810] cursor-pointer"
                    >
                      Ver pista
                    </button>
                    <button
                      type="button"
                      onClick={() => selectPuzzle(puzzleIdx)}
                      className="rounded-full border border-[#261810]/20 bg-white px-4 py-2 text-xs font-extrabold text-[#261810] hover:border-[#261810] cursor-pointer"
                    >
                      Reintentar
                    </button>
                    <button
                      type="button"
                      onClick={() => selectPuzzle((puzzleIdx + 1) % TACTICAL_PUZZLES.length)}
                      className="rounded-full bg-[#261810] px-4 py-2 text-xs font-extrabold text-[#faf3ec] hover:bg-[#3d281c] cursor-pointer"
                    >
                      Siguiente reto →
                    </button>
                  </div>
                </div>

                {/* Quick selector grid for all 15 puzzles */}
                <div className="grid grid-cols-5 gap-1.5">
                  {TACTICAL_PUZZLES.map((p, idx) => {
                    const done = solvedIds.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => selectPuzzle(idx)}
                        className={`rounded-xl py-2 font-mono text-xs font-extrabold transition-colors cursor-pointer ${
                          idx === puzzleIdx
                            ? "bg-[#261810] text-[#e8c39e]"
                            : done
                              ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                              : "bg-[#f6ebe0] text-[#563d2d] hover:bg-[#e8c39e]"
                        }`}
                      >
                        #{idx + 1} {done ? "✓" : ""}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {activeTab === "simulator" && (
              <>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSimSubMode("bot")}
                    className={`rounded-full px-4 py-2 text-xs font-extrabold cursor-pointer ${
                      simSubMode === "bot"
                        ? "bg-[#261810] text-[#e8c39e]"
                        : "border border-[#e5d2bf] bg-[#faf3ec] text-[#563d2d]"
                    }`}
                  >
                    Jugar Partida vs Motor IA
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimSubMode("openings")}
                    className={`rounded-full px-4 py-2 text-xs font-extrabold cursor-pointer ${
                      simSubMode === "openings"
                        ? "bg-[#261810] text-[#e8c39e]"
                        : "border border-[#e5d2bf] bg-[#faf3ec] text-[#563d2d]"
                    }`}
                  >
                    Reproductor de 8 Aperturas Tendencia
                  </button>
                </div>

                {simSubMode === "bot" ? (
                  <div className="rounded-3xl border border-[#e5d2bf] bg-[#faf3ec] p-5 space-y-4">
                    <div>
                      <p className="font-mono text-[11px] font-extrabold uppercase text-[#7a5e4d]">
                        Nivel del rival (juegas con Blancas)
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(
                          [
                            { id: "iniciacion", label: "Iniciación (~600 ELO)" },
                            { id: "club", label: "Club (~1200 ELO)" },
                            { id: "avanzado", label: "Avanzado (~1600 ELO)" },
                          ] as { id: BotDifficulty; label: string }[]
                        ).map((lvl) => (
                          <button
                            key={lvl.id}
                            type="button"
                            onClick={() => setBotLevel(lvl.id)}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold cursor-pointer ${
                              botLevel === lvl.id
                                ? "bg-[#c4793a] text-white"
                                : "border border-[#e5d2bf] bg-white text-[#563d2d]"
                            }`}
                          >
                            {lvl.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {simOutcome !== "playing" && (
                      <div className="rounded-2xl bg-[#261810] p-4 text-xs font-bold text-[#e8c39e]">
                        {simOutcome === "checkmate"
                          ? `¡Jaque Mate! Ganaron las ${simState.turn === "w" ? "Negras" : "Blancas"}.`
                          : "¡Tablas por Rey Ahogado!"}
                      </div>
                    )}

                    <div className="rounded-2xl border border-[#e5d2bf] bg-white p-3.5 min-h-[110px] max-h-[170px] overflow-y-auto">
                      <p className="font-mono text-[10px] font-extrabold uppercase text-[#7a5e4d]">
                        Planilla algebraica (Notación en español)
                      </p>
                      {simSanList.length === 0 ? (
                        <p className="mt-2 text-xs text-[#7a5e4d]">
                          Haz tu primera jugada con Blancas en el tablero (por ejemplo e4 o d4) para iniciar la partida.
                        </p>
                      ) : (
                        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-[#261810]">
                          {Array.from({ length: Math.ceil(simSanList.length / 2) }, (_, idx) => (
                            <span key={idx}>
                              <strong className="text-[#7a5e4d]">{idx + 1}.</strong> {simSanList[idx * 2]}{" "}
                              {simSanList[idx * 2 + 1] || ""}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={undoBotMove}
                        disabled={simHistory.length === 0 || botThinking}
                        className="rounded-full border border-[#261810]/20 bg-white px-4 py-2 text-xs font-extrabold text-[#261810] disabled:opacity-40 cursor-pointer"
                      >
                        ↩ Deshacer jugada
                      </button>
                      <button
                        type="button"
                        onClick={resetBotGame}
                        className="rounded-full bg-[#261810] px-4 py-2 text-xs font-extrabold text-[#faf3ec] hover:bg-[#3d281c] cursor-pointer"
                      >
                        Nueva partida
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-3xl border border-[#e5d2bf] bg-[#faf3ec] p-5 space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {OPENING_LINES.map((op, idx) => (
                        <button
                          key={op.id}
                          type="button"
                          onClick={() => {
                            setOpeningIdx(idx);
                            setOpeningStep(1);
                          }}
                          className={`rounded-full px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
                            openingIdx === idx
                              ? "bg-[#261810] text-[#e8c39e]"
                              : "border border-[#e5d2bf] bg-white text-[#563d2d]"
                          }`}
                        >
                          {op.name.split("(")[0].trim()}
                        </button>
                      ))}
                    </div>

                    <div>
                      <span className="font-mono text-[10px] font-extrabold uppercase text-[#c4793a]">
                        Código ECO {currentOpening.eco} · {currentOpening.forWhom}
                      </span>
                      <h3 className="mt-1 font-display text-xl font-black text-[#261810]">
                        {currentOpening.name}
                      </h3>
                      <p className="mt-2 rounded-2xl border border-[#e5d2bf] bg-white p-3.5 text-xs leading-relaxed text-[#261810]">
                        {openingStep === 0
                          ? "Posición inicial. Pulsa 'Siguiente jugada' para ver paso a paso las ideas estratégicas de esta apertura."
                          : currentOpening.moves[openingStep - 1].comment}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setOpeningStep((s) => Math.max(0, s - 1))}
                        disabled={openingStep === 0}
                        className="rounded-full border border-[#261810]/20 bg-white px-4 py-2 text-xs font-extrabold text-[#261810] disabled:opacity-40 cursor-pointer"
                      >
                        ← Anterior
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpeningStep((s) => Math.min(currentOpening.moves.length, s + 1))}
                        disabled={openingStep >= currentOpening.moves.length}
                        className="rounded-full bg-[#261810] px-4 py-2 text-xs font-extrabold text-[#faf3ec] disabled:opacity-40 cursor-pointer"
                      >
                        Siguiente jugada ({openingStep}/{currentOpening.moves.length}) →
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpeningStep(0)}
                        className="rounded-full border border-[#261810]/20 bg-white px-3.5 py-2 text-xs font-bold text-[#563d2d] cursor-pointer"
                      >
                        Reiniciar
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
