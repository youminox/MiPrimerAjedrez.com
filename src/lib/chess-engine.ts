export type Color = "w" | "b";
export type PieceType = "p" | "n" | "b" | "r" | "q" | "k";

export interface Piece {
  type: PieceType;
  color: Color;
}

export interface ChessMove {
  from: number; // 0..63 (0 = a8, 63 = h1)
  to: number;
  piece: PieceType;
  color: Color;
  captured?: PieceType;
  promotion?: PieceType;
  isCastle?: "K" | "Q";
  isEnPassant?: boolean;
  san?: string;
}

export interface GameState {
  board: (Piece | null)[];
  turn: Color;
  castling: { wK: boolean; wQ: boolean; bK: boolean; bQ: boolean };
  enPassant: number | null;
  halfmove: number;
  fullmove: number;
}

export const INITIAL_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export const PIECE_UNICODE: Record<Color, Record<PieceType, string>> = {
  w: { k: "♔", q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" },
  b: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" },
};

export const PIECE_NAME_ES: Record<PieceType, string> = {
  k: "Rey",
  q: "Dama",
  r: "Torre",
  b: "Alfil",
  n: "Caballo",
  p: "Peón",
};

const SPANISH_LETTER: Record<PieceType, string> = {
  k: "R",
  q: "D",
  r: "T",
  b: "A",
  n: "C",
  p: "",
};

const PIECE_VALUE: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

const CENTER_BONUS = [
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 5, 5, 5, 5, 5, 5, 0,
  0, 5, 12, 16, 16, 12, 5, 0,
  0, 5, 16, 26, 26, 16, 5, 0,
  0, 5, 16, 26, 26, 16, 5, 0,
  0, 5, 12, 16, 16, 12, 5, 0,
  0, 5, 5, 5, 5, 5, 5, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
];

export function sqToCoords(sq: number): [number, number] {
  return [Math.floor(sq / 8), sq % 8];
}

export function coordsToSq(r: number, c: number): number {
  return r * 8 + c;
}

export function sqToAlgebraic(sq: number): string {
  const [r, c] = sqToCoords(sq);
  return `${"abcdefgh"[c]}${8 - r}`;
}

export function algebraicToSq(alg: string): number {
  const file = "abcdefgh".indexOf(alg[0]);
  const rank = 8 - parseInt(alg[1], 10);
  return rank * 8 + file;
}

export function parseFen(fen: string): GameState {
  const parts = fen.trim().split(/\s+/);
  const rows = parts[0].split("/");
  const board: (Piece | null)[] = new Array(64).fill(null);
  let idx = 0;
  for (const row of rows) {
    for (const ch of row) {
      if (ch >= "1" && ch <= "8") {
        idx += parseInt(ch, 10);
      } else {
        const isUpper = ch === ch.toUpperCase();
        board[idx++] = {
          color: isUpper ? "w" : "b",
          type: ch.toLowerCase() as PieceType,
        };
      }
    }
  }
  const turn: Color = parts[1] === "b" ? "b" : "w";
  const cast = parts[2] || "-";
  const ep = parts[3] && parts[3] !== "-" ? algebraicToSq(parts[3]) : null;
  return {
    board,
    turn,
    castling: {
      wK: cast.includes("K"),
      wQ: cast.includes("Q"),
      bK: cast.includes("k"),
      bQ: cast.includes("q"),
    },
    enPassant: ep,
    halfmove: parseInt(parts[4] || "0", 10) || 0,
    fullmove: parseInt(parts[5] || "1", 10) || 1,
  };
}

export function cloneState(s: GameState): GameState {
  return {
    board: s.board.map((p) => (p ? { ...p } : null)),
    turn: s.turn,
    castling: { ...s.castling },
    enPassant: s.enPassant,
    halfmove: s.halfmove,
    fullmove: s.fullmove,
  };
}

export function opposite(color: Color): Color {
  return color === "w" ? "b" : "w";
}

export function isSquareAttacked(board: (Piece | null)[], sq: number, byColor: Color): boolean {
  const [r, c] = sqToCoords(sq);

  // Pawn attacks
  const pawnDir = byColor === "w" ? 1 : -1;
  const pr = r + pawnDir;
  if (pr >= 0 && pr < 8) {
    for (const dc of [-1, 1]) {
      const pc = c + dc;
      if (pc >= 0 && pc < 8) {
        const p = board[coordsToSq(pr, pc)];
        if (p && p.color === byColor && p.type === "p") return true;
      }
    }
  }

  // Knight attacks
  const knightD: [number, number][] = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightD) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = board[coordsToSq(nr, nc)];
      if (p && p.color === byColor && p.type === "n") return true;
    }
  }

  // King attacks
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[coordsToSq(nr, nc)];
        if (p && p.color === byColor && p.type === "k") return true;
      }
    }
  }

  // Diagonal rays (Bishop / Queen)
  const diagD: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagD) {
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = board[coordsToSq(nr, nc)];
      if (p) {
        if (p.color === byColor && (p.type === "b" || p.type === "q")) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  // Orthogonal rays (Rook / Queen)
  const orthoD: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of orthoD) {
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = board[coordsToSq(nr, nc)];
      if (p) {
        if (p.color === byColor && (p.type === "r" || p.type === "q")) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  return false;
}

export function findKing(board: (Piece | null)[], color: Color): number {
  for (let i = 0; i < 64; i++) {
    const p = board[i];
    if (p && p.color === color && p.type === "k") return i;
  }
  return -1;
}

export function isInCheck(board: (Piece | null)[], color: Color): boolean {
  const kSq = findKing(board, color);
  if (kSq < 0) return false;
  return isSquareAttacked(board, kSq, opposite(color));
}

export function applyMove(state: GameState, move: ChessMove): GameState {
  const next = cloneState(state);
  const { board } = next;
  const moving = board[move.from];
  if (!moving) return next;

  board[move.from] = null;

  if (move.isEnPassant) {
    const [toR, toC] = sqToCoords(move.to);
    const capR = moving.color === "w" ? toR + 1 : toR - 1;
    board[coordsToSq(capR, toC)] = null;
  }

  if (move.isCastle) {
    const row = moving.color === "w" ? 7 : 0;
    if (move.isCastle === "K") {
      board[coordsToSq(row, 5)] = board[coordsToSq(row, 7)];
      board[coordsToSq(row, 7)] = null;
    } else {
      board[coordsToSq(row, 3)] = board[coordsToSq(row, 0)];
      board[coordsToSq(row, 0)] = null;
    }
  }

  board[move.to] = {
    color: moving.color,
    type: move.promotion || moving.type,
  };

  // Update castling rights
  if (moving.type === "k") {
    if (moving.color === "w") {
      next.castling.wK = false;
      next.castling.wQ = false;
    } else {
      next.castling.bK = false;
      next.castling.bQ = false;
    }
  }
  if (move.from === 63 || move.to === 63) next.castling.wK = false;
  if (move.from === 56 || move.to === 56) next.castling.wQ = false;
  if (move.from === 7 || move.to === 7) next.castling.bK = false;
  if (move.from === 0 || move.to === 0) next.castling.bQ = false;

  // Update enPassant square
  const [fromR, fromC] = sqToCoords(move.from);
  const [toR] = sqToCoords(move.to);
  if (moving.type === "p" && Math.abs(toR - fromR) === 2) {
    next.enPassant = coordsToSq((fromR + toR) / 2, fromC);
  } else {
    next.enPassant = null;
  }

  next.halfmove = moving.type === "p" || move.captured ? 0 : state.halfmove + 1;
  if (state.turn === "b") next.fullmove = state.fullmove + 1;
  next.turn = opposite(state.turn);

  return next;
}

export function generateLegalMoves(state: GameState, filterFrom?: number): ChessMove[] {
  const pseudo: ChessMove[] = [];
  const { board, turn, castling, enPassant } = state;

  const startIdx = filterFrom !== undefined ? filterFrom : 0;
  const endIdx = filterFrom !== undefined ? filterFrom + 1 : 64;

  for (let sq = startIdx; sq < endIdx; sq++) {
    const p = board[sq];
    if (!p || p.color !== turn) continue;
    const [r, c] = sqToCoords(sq);

    if (p.type === "p") {
      const dir = turn === "w" ? -1 : 1;
      const startRow = turn === "w" ? 6 : 1;
      const promoRow = turn === "w" ? 0 : 7;

      const oneR = r + dir;
      if (oneR >= 0 && oneR < 8) {
        const oneSq = coordsToSq(oneR, c);
        if (!board[oneSq]) {
          if (oneR === promoRow) {
            pseudo.push({ from: sq, to: oneSq, piece: "p", color: turn, promotion: "q" });
          } else {
            pseudo.push({ from: sq, to: oneSq, piece: "p", color: turn });
            if (r === startRow) {
              const twoSq = coordsToSq(r + dir * 2, c);
              if (!board[twoSq]) {
                pseudo.push({ from: sq, to: twoSq, piece: "p", color: turn });
              }
            }
          }
        }

        for (const dc of [-1, 1]) {
          const nc = c + dc;
          if (nc < 0 || nc >= 8) continue;
          const capSq = coordsToSq(oneR, nc);
          const target = board[capSq];
          if (target && target.color !== turn) {
            if (oneR === promoRow) {
              pseudo.push({ from: sq, to: capSq, piece: "p", color: turn, captured: target.type, promotion: "q" });
            } else {
              pseudo.push({ from: sq, to: capSq, piece: "p", color: turn, captured: target.type });
            }
          } else if (enPassant !== null && capSq === enPassant) {
            pseudo.push({ from: sq, to: capSq, piece: "p", color: turn, captured: "p", isEnPassant: true });
          }
        }
      }
    } else if (p.type === "n") {
      const deltas: [number, number][] = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1],
      ];
      for (const [dr, dc] of deltas) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
        const to = coordsToSq(nr, nc);
        const target = board[to];
        if (!target || target.color !== turn) {
          pseudo.push({ from: sq, to, piece: "n", color: turn, captured: target?.type });
        }
      }
    } else if (p.type === "b" || p.type === "r" || p.type === "q") {
      const dirs: [number, number][] = [];
      if (p.type === "b" || p.type === "q") dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
      if (p.type === "r" || p.type === "q") dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
      for (const [dr, dc] of dirs) {
        let nr = r + dr;
        let nc = c + dc;
        while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
          const to = coordsToSq(nr, nc);
          const target = board[to];
          if (!target) {
            pseudo.push({ from: sq, to, piece: p.type, color: turn });
          } else {
            if (target.color !== turn) {
              pseudo.push({ from: sq, to, piece: p.type, color: turn, captured: target.type });
            }
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
    } else if (p.type === "k") {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
          const to = coordsToSq(nr, nc);
          const target = board[to];
          if (!target || target.color !== turn) {
            pseudo.push({ from: sq, to, piece: "k", color: turn, captured: target?.type });
          }
        }
      }

      // Castling
      const row = turn === "w" ? 7 : 0;
      const opp = opposite(turn);
      if (sq === coordsToSq(row, 4) && !isSquareAttacked(board, sq, opp)) {
        const canK = turn === "w" ? castling.wK : castling.bK;
        const canQ = turn === "w" ? castling.wQ : castling.bQ;
        if (
          canK &&
          !board[coordsToSq(row, 5)] &&
          !board[coordsToSq(row, 6)] &&
          !isSquareAttacked(board, coordsToSq(row, 5), opp) &&
          !isSquareAttacked(board, coordsToSq(row, 6), opp)
        ) {
          pseudo.push({ from: sq, to: coordsToSq(row, 6), piece: "k", color: turn, isCastle: "K" });
        }
        if (
          canQ &&
          !board[coordsToSq(row, 3)] &&
          !board[coordsToSq(row, 2)] &&
          !board[coordsToSq(row, 1)] &&
          !isSquareAttacked(board, coordsToSq(row, 3), opp) &&
          !isSquareAttacked(board, coordsToSq(row, 2), opp)
        ) {
          pseudo.push({ from: sq, to: coordsToSq(row, 2), piece: "k", color: turn, isCastle: "Q" });
        }
      }
    }
  }

  const legal: ChessMove[] = [];
  for (const m of pseudo) {
    const after = applyMove(state, m);
    if (!isInCheck(after.board, turn)) {
      legal.push({ ...m, san: formatSanEs(m, after) });
    }
  }
  return legal;
}

function formatSanEs(move: ChessMove, after: GameState): string {
  if (move.isCastle === "K") return "O-O";
  if (move.isCastle === "Q") return "O-O-O";
  const dest = sqToAlgebraic(move.to);
  const fromFile = sqToAlgebraic(move.from)[0];
  let base = "";
  if (move.piece === "p") {
    base = move.captured ? `${fromFile}x${dest}` : dest;
    if (move.promotion) base += `=${SPANISH_LETTER[move.promotion]}`;
  } else {
    base = `${SPANISH_LETTER[move.piece]}${move.captured ? "x" : ""}${dest}`;
  }
  if (isInCheck(after.board, after.turn)) {
    base += "+";
  }
  return base;
}

export function getGameOutcome(state: GameState): "playing" | "checkmate" | "stalemate" {
  const moves = generateLegalMoves(state);
  if (moves.length > 0) return "playing";
  return isInCheck(state.board, state.turn) ? "checkmate" : "stalemate";
}

function evaluateBoard(state: GameState): number {
  let score = 0;
  for (let i = 0; i < 64; i++) {
    const p = state.board[i];
    if (!p) continue;
    const base = PIECE_VALUE[p.type] + (p.type !== "k" ? CENTER_BONUS[i] : 0);
    score += p.color === "w" ? base : -base;
  }
  return score;
}

function minimax(
  state: GameState,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean
): number {
  if (depth === 0) return evaluateBoard(state);
  const moves = generateLegalMoves(state);
  if (moves.length === 0) {
    if (isInCheck(state.board, state.turn)) {
      return maximizing ? -50000 - depth : 50000 + depth;
    }
    return 0;
  }

  // Order captures first for faster alpha-beta pruning
  moves.sort((a, b) => (b.captured ? PIECE_VALUE[b.captured] : 0) - (a.captured ? PIECE_VALUE[a.captured] : 0));

  if (maximizing) {
    let best = -Infinity;
    for (const m of moves) {
      const val = minimax(applyMove(state, m), depth - 1, alpha, beta, false);
      if (val > best) best = val;
      if (val > alpha) alpha = val;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const m of moves) {
      const val = minimax(applyMove(state, m), depth - 1, alpha, beta, true);
      if (val < best) best = val;
      if (val < beta) beta = val;
      if (beta <= alpha) break;
    }
    return best;
  }
}

export type BotDifficulty = "iniciacion" | "club" | "avanzado";

export function chooseBotMove(state: GameState, level: BotDifficulty): ChessMove | null {
  const moves = generateLegalMoves(state);
  if (!moves.length) return null;

  if (level === "iniciacion") {
    // 55% natural/random, 45% shallow greedy capture
    if (Math.random() < 0.55) {
      return moves[Math.floor(Math.random() * moves.length)];
    }
  }

  const depth = level === "avanzado" ? 3 : level === "club" ? 2 : 1;
  const maximizing = state.turn === "w";
  let bestMove = moves[0];
  let bestVal = maximizing ? -Infinity : Infinity;

  for (const m of moves) {
    const val = minimax(applyMove(state, m), depth - 1, -Infinity, Infinity, !maximizing) + (Math.random() * 8 - 4);
    if (maximizing ? val > bestVal : val < bestVal) {
      bestVal = val;
      bestMove = m;
    }
  }
  return bestMove;
}

export interface MovementLesson {
  id: string;
  title: string;
  badge: string;
  fen: string;
  highlightSq: string;
  explanation: string;
  tip: string;
}

export const MOVEMENT_LESSONS: MovementLesson[] = [
  {
    id: "caballo",
    title: "El Salto en L del Caballo",
    badge: "Básico · Valor 3 pts",
    fen: "4k3/8/8/8/3N4/8/8/4K3 w - - 0 1",
    highlightSq: "d4",
    explanation:
      "El Caballo avanza dos casillas en línea recta y una hacia un lado formando una 'L'. Es la única pieza que puede saltar sobre otras piezas propias o rivales y siempre cambia el color de su casilla en cada jugada.",
    tip: "Haz clic en el Caballo de d4: desde el centro controla 8 casillas, mientras que en una esquina solo controla 2.",
  },
  {
    id: "alfil",
    title: "Las Diagonales del Alfil",
    badge: "Básico · Valor 3 pts",
    fen: "4k3/8/8/8/3B4/8/8/4K3 w - - 0 1",
    highlightSq: "d4",
    explanation:
      "El Alfil se desplaza tantas casillas libres como quiera en línea diagonal. Cada bando empieza con un alfil de casillas claras y otro de casillas oscuras; jamás pueden cambiar de color.",
    tip: "Pulsa el Alfil en d4 y observa cómo atraviesa el tablero de esquina a esquina cuando no hay peones bloqueándolo.",
  },
  {
    id: "torre",
    title: "Columnas y Filas de la Torre",
    badge: "Básico · Valor 5 pts",
    fen: "4k3/8/8/8/3R4/8/8/4K3 w - - 0 1",
    highlightSq: "d4",
    explanation:
      "La Torre avanza en línea recta hacia delante, atrás, izquierda o derecha tantas casillas libres como desee. En el medio juego y el final es vital situarla en columnas abiertas y en la séptima fila.",
    tip: "Prueba a mover la Torre desde d4 hasta la fila 8 para dar jaque al rey negro.",
  },
  {
    id: "dama",
    title: "El Poder Total de la Dama",
    badge: "Básico · Valor 9 pts",
    fen: "4k3/8/8/8/3Q4/8/8/4K3 w - - 0 1",
    highlightSq: "d4",
    explanation:
      "La Dama combina el movimiento de la Torre y del Alfil: puede moverse en horizontal, vertical y diagonal cualquier número de casillas libres. Evita sacarla demasiado pronto en la apertura para que no la persigan piezas menores.",
    tip: "Desde d4 la Dama domina 27 casillas a la vez. Haz clic sobre ella para comprobar su alcance.",
  },
  {
    id: "enroque",
    title: "Enroque Corto (O-O) y Largo (O-O-O)",
    badge: "Regla Especial",
    fen: "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1",
    highlightSq: "e1",
    explanation:
      "Es la única jugada donde mueves dos piezas a la vez: el Rey avanza dos casillas hacia la Torre y la Torre salta por encima colocándose a su lado. Requiere que ninguno se haya movido antes, sin piezas entre ambos y sin pasar por casillas en jaque.",
    tip: "Haz clic en el Rey blanco en e1 y muévelo a g1 (enroque corto) o c1 (enroque largo).",
  },
  {
    id: "al-paso",
    title: "Captura al Paso (En Passant)",
    badge: "Regla Especial",
    fen: "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1",
    highlightSq: "e5",
    explanation:
      "Cuando un peón rival avanza dos casillas desde su fila inicial y queda justo al lado de tu peón en quinta fila, puedes capturarlo en el turno inmediatamente siguiente moviéndote en diagonal a la casilla que saltó (d6).",
    tip: "Haz clic en el peón blanco de e5: verás habilitada la captura especial en d6 que elimina al peón negro de d5.",
  },
  {
    id: "coronacion",
    title: "Coronación del Peón en 8ª Fila",
    badge: "Regla Especial",
    fen: "4k3/1P6/8/8/8/8/8/4K3 w - - 0 1",
    highlightSq: "b7",
    explanation:
      "Si consigues llevar un peón hasta la última fila del tablero (fila 8 con blancas o fila 1 con negras), se transforma inmediatamente en una Dama, Torre, Alfil o Caballo — incluso si ya tienes otra Dama sobre el tablero.",
    tip: "Lleva el peón blanco de b7 a b8 para ver cómo corona en Dama al instante.",
  },
];

export interface ChessPuzzle {
  id: string;
  title: string;
  level: "Principiante" | "Intermedio" | "Avanzado";
  theme: string;
  fen: string;
  solutionUci: string[]; // e.g. ["d1h5"] or ["c4f7", "e8f7", "d1d8"]
  hint: string;
  explanation: string;
}

export const TACTICAL_PUZZLES: ChessPuzzle[] = [
  {
    id: "mate-pasillo-1",
    title: "Mate del Pasillo en 1",
    level: "Principiante",
    theme: "Mate en primera fila",
    fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
    solutionUci: ["d1d8"],
    hint: "El rey negro está atrapado detrás de sus propios tres peones sin ninguna casilla de escape.",
    explanation: "Td8# es jaque mate inmediato porque los peones negros de f7, g7 y h7 bloquean la huida de su propio rey.",
  },
  {
    id: "mate-pastor-remate",
    title: "Remate del Mate del Pastor",
    level: "Principiante",
    theme: "Ataque al punto f7",
    fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
    solutionUci: ["h5f7"],
    hint: "El peón de f7 solo está defendido por el rey negro y tu Alfil de c4 apoya a la Dama.",
    explanation: "Dxf7# da jaque mate porque el Rey negro no puede capturar la Dama al estar defendida por el Alfil de c4.",
  },
  {
    id: "mate-beso-muerte",
    title: "El Beso de la Muerte",
    level: "Principiante",
    theme: "Coordinación Dama + Alfil",
    fen: "5rk1/5ppp/8/8/2B5/8/5PPP/4Q1K1 w - - 0 1",
    solutionUci: ["e1e8"],
    hint: "Aprovecha la debilidad de la octava fila: si entras en e8, la torre negra de f8 está clavada o indefensa.",
    explanation: "De8 fuerza el cambio o mate en la octava fila; con el Alfil dominando la diagonal a2-g8 el control es total.",
  },
  {
    id: "mate-dama-apoyada",
    title: "Mate con Dama apoyada por Caballo",
    level: "Principiante",
    theme: "Mate en g7",
    fen: "r4rk1/ppp2ppp/8/4N3/8/5Q2/PPP2PPP/R4RK1 w - - 0 1",
    solutionUci: ["f3f7"],
    hint: "El Caballo en e5 controla f7 y g6. Busca una entrada directa con la Dama.",
    explanation: "Dxf7+ gana material decisivo y abre un ataque imparable contra el enroque negro apoyado por el Caballo de e5.",
  },
  {
    id: "horquilla-caballo-real",
    title: "Horquilla Real de Caballo",
    level: "Principiante",
    theme: "Ataque doble (Tenedor)",
    fen: "r3k3/ppp2ppp/8/8/3N4/8/PPP2PPP/R3K3 w Qq - 0 1",
    solutionUci: ["d4b5"],
    hint: "No busques solo el rey: mira la casilla c7 donde puedes amenazar rey y torre, o empieza saltando a b5.",
    explanation: "Cb5 prepara la terrible horquilla en c7 amenazando al Rey de e8 y a la Torre de a8 simultáneamente.",
  },
  {
    id: "horquilla-directa-c7",
    title: "Tenedor Directo en c7",
    level: "Principiante",
    theme: "Horquilla Rey + Torre",
    fen: "r3k3/ppp2ppp/8/1N6/8/8/PPP2PPP/4K3 w q - 0 1",
    solutionUci: ["b5c7"],
    hint: "Una sola casilla de salto da jaque al Rey y ataca la Torre sin defensa.",
    explanation: "Cxc7+ es el clásico tenedor real: el Rey negro debe apartarse y las blancas capturan gratis la Torre de a8.",
  },
  {
    id: "clavada-alfil-dama",
    title: "Clavada Letal sobre la Dama",
    level: "Intermedio",
    theme: "Clavada absoluta",
    fen: "4k3/4q3/8/8/1B6/8/8/4K2R w K - 0 1",
    solutionUci: ["b4e7"],
    hint: "La Dama negra no puede moverse libremente si detrás está su propio Rey.",
    explanation: "Axe7 captura directamente la Dama indefensa en la columna e; las clavadas y rayos X sobre el rey deciden partidas.",
  },
  {
    id: "enfilada-torre",
    title: "Enfilada (Rayos X) en la Columna",
    level: "Intermedio",
    theme: "Enfilada Rey y Dama",
    fen: "8/8/8/3k4/8/3q4/8/R5K1 w - - 0 1",
    solutionUci: ["a1d1"],
    hint: "Coloca tu Torre en la columna d dando jaque o clavando a la Dama contra su propio Rey.",
    explanation: "Td1! clava a la Dama negra de d3 contra el Rey de d5 en la misma columna: las negras pierden la Dama.",
  },
  {
    id: "mate-coz-patron",
    title: "Mate de la Coz (Ahogado de Caballo)",
    level: "Intermedio",
    theme: "Patrón de Philidor",
    fen: "6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1",
    solutionUci: ["h6f7"],
    hint: "El Rey negro en h8 está encerrado por su propia Torre en g8 y sus peones de g7 y h7.",
    explanation: "Cf7# es el célebre Mate de la Coz: ninguna pieza negra puede capturar el Caballo y el Rey está totalmente encerrado.",
  },
  {
    id: "mate-arabe",
    title: "El Mate Árabe (Torre + Caballo)",
    level: "Intermedio",
    theme: "Coordinación clásica",
    fen: "7k/8/5N2/8/8/8/1R6/6K1 w - - 0 1",
    solutionUci: ["b2b8"],
    hint: "Tu Caballo en f6 quita la casilla g8 y defiende h7. ¿Dónde entra la Torre?",
    explanation: "Tb8# da jaque mate en la octava fila porque el Caballo en f6 cubre exactamente la casilla de escape h7 y g8.",
  },
  {
    id: "sacrificio-griego-h7",
    title: "El Regalo Griego (Axh7+)",
    level: "Intermedio",
    theme: "Demolición del enroque",
    fen: "r1bq1rk1/ppp2ppp/2n1pn2/3p4/3P4/2NBPN2/PPP2PPP/R2QK2R w KQ - 0 1",
    solutionUci: ["d3h7"],
    hint: "Cuando no hay Caballo defensor en f6 o puedes atraer al Rey a h7, el Alfil golpea primero.",
    explanation: "Axh7+ inicia el patrón del Sacrificio Griego para exponer al rey negro antes de saltar con Cg5+ y entrar con Dh5.",
  },
  {
    id: "desviacion-defensor",
    title: "Desviación de la Torre Defensora",
    level: "Avanzado",
    theme: "Desviación táctica",
    fen: "3r2k1/5ppp/8/8/8/8/5PPP/3R1QK1 w - - 0 1",
    solutionUci: ["d1d8"],
    hint: "La Torre negra de d8 es la única defensora de la octava fila.",
    explanation: "Txd8#! Aprovecha que la Torre negra está sobrecargada o sin apoyo real en la fila 8 para definir la partida.",
  },
  {
    id: "mate-anastasia",
    title: "Patrón del Mate de Anastasia",
    level: "Avanzado",
    theme: "Torre + Caballo en borde",
    fen: "5rk1/4Nppp/8/8/8/7R/6PP/6K1 w - - 0 1",
    solutionUci: ["h3h7"],
    hint: "El Caballo en e7 controla g8 y g6. Busca abrir la columna h con la Torre.",
    explanation: "Txh7 abre la columna del rey contra la esquina; la cooperación entre un Caballo en e7 y una Torre en columna h es letal.",
  },
  {
    id: "oposicion-final-peon",
    title: "Ganar la Oposición en Final de Peones",
    level: "Avanzado",
    theme: "Finales de Reyes y Peones",
    fen: "4k3/8/4P3/4K3/8/8/8/8 w - - 0 1",
    solutionUci: ["e5d6"],
    hint: "No empujes el peón todavía; adelanta tu Rey por delante del peón para ocupar las casillas críticas d6 o f6.",
    explanation: "Rd6! ocupa una casilla clave delante del peón, impide al rey negro frenar la coronación y asegura la victoria teórica.",
  },
  {
    id: "coronacion-con-jaque",
    title: "Promoción Decisiva en 8ª Fila",
    level: "Avanzado",
    theme: "Final de peón pasado",
    fen: "6k1/4P3/5K2/8/8/8/8/8 w - - 0 1",
    solutionUci: ["e7e8"],
    hint: "Tu Rey en f6 protege la casilla de coronación e8 y controla g7.",
    explanation: "e8=D+ corona con jaque inmediato y permite dar jaque mate en pocas jugadas con Rey y Dama.",
  },
];

export interface OpeningLine {
  id: string;
  name: string;
  eco: string;
  forWhom: string;
  moves: { uci: string; comment: string }[];
}

export const OPENING_LINES: OpeningLine[] = [
  {
    id: "italiana",
    name: "Apertura Italiana (Giuoco Piano)",
    eco: "C50",
    forWhom: "Ideal principiantes y club",
    moves: [
      { uci: "e2e4", comment: "1.e4 — Ocupa el centro y libera Dama y Alfil de casillas claras." },
      { uci: "e7e5", comment: "1...e5 — Las negras responden reclamando igualdad central." },
      { uci: "g1f3", comment: "2.Cf3 — Desarrolla el Caballo atacando de inmediato el peón de e5." },
      { uci: "b8c6", comment: "2...Cc6 — Defiende e5 mientras saca una pieza hacia el centro." },
      { uci: "f1c4", comment: "3.Ac4 — La jugada de la Italiana: apunta directo al punto más débil, f7." },
      { uci: "f8c5", comment: "3...Ac5 — Las negras desarrollan su alfil activo antes de enrocar." },
      { uci: "c2c3", comment: "4.c3 — Prepara d4 para construir un centro clásico de peones." },
      { uci: "g8f6", comment: "4...Cf6 — Contraataca el peón de e4 y habilita el enroque corto." },
    ],
  },
  {
    id: "espanola",
    name: "Apertura Española (Ruy López)",
    eco: "C60",
    forWhom: "Clásica de élite y torneos",
    moves: [
      { uci: "e2e4", comment: "1.e4 — Control central directo." },
      { uci: "e7e5", comment: "1...e5 — Respuesta clásica abierta." },
      { uci: "g1f3", comment: "2.Cf3 — Presión sobre e5." },
      { uci: "b8c6", comment: "2...Cc6 — Defensa natural del peón central." },
      { uci: "f1b5", comment: "3.Ab5 — La Ruy López: presiona al defensor de e5 y prepara presión estratégica duradera." },
      { uci: "a7a6", comment: "3...a6 — Defensa Morphy: pregunta al alfil blanco sus intenciones." },
      { uci: "b5a4", comment: "4.Aa4 — Mantiene la tensión sobre la diagonal a4-e8." },
      { uci: "g8f6", comment: "4...Cf6 — Desarrollo clásico atacando e4." },
    ],
  },
  {
    id: "londres",
    name: "Sistema Londres",
    eco: "D02",
    forWhom: "Muy tendencia · Fácil de aprender",
    moves: [
      { uci: "d2d4", comment: "1.d4 — Controla las casillas centrales e5 y c5 con seguridad." },
      { uci: "d7d5", comment: "1...d5 — Respuesta simétrica clásica." },
      { uci: "c1f4", comment: "2.Af4 — Sello del Sistema Londres: saca el alfil antes de cerrar la cadena con e3." },
      { uci: "g8f6", comment: "2...Cf6 — Desarrollo natural del caballo rey." },
      { uci: "e2e3", comment: "3.e3 — Consolida la estructura sólida de peones." },
      { uci: "e7e6", comment: "3...e6 — Prepara el desarrollo del alfil de f8." },
      { uci: "g1f3", comment: "4.Cf3 — Refuerza el dominio de la casilla estratégica e5." },
      { uci: "c7c5", comment: "4...c5 — Las negras golpean el centro blanco para buscar contrajuego." },
    ],
  },
  {
    id: "gambito-dama",
    name: "Gambito de Dama",
    eco: "D06",
    forWhom: "Tendencia global · Control posicional",
    moves: [
      { uci: "d2d4", comment: "1.d4 — Apertura cerrada de máxima solidez." },
      { uci: "d7d5", comment: "1...d5 — Fija el centro." },
      { uci: "c2c4", comment: "2.c4 — El Gambito de Dama: ofrece el peón lateral para desviar el peón central d5." },
      { uci: "e7e6", comment: "2...e6 — Gambito de Dama Rehusado: mantiene fuerte el centro." },
      { uci: "b1c3", comment: "3.Cc3 — Suma presión directa sobre d5 y e4." },
      { uci: "g8f6", comment: "3...Cf6 — Defiende d5 y acelera el enroque." },
      { uci: "c1g5", comment: "4.Ag5 — Clava el caballo defensor de d5." },
      { uci: "f8e7", comment: "4...Ae7 — Rompe la clavada y queda listo para enrocar." },
    ],
  },
  {
    id: "siciliana",
    name: "Defensa Siciliana",
    eco: "B20",
    forWhom: "La defensa más luchadora con negras",
    moves: [
      { uci: "e2e4", comment: "1.e4 — Apertura de peón de rey." },
      { uci: "c7c5", comment: "1...c5 — La Defensa Siciliana: pelea por d4 asimétricamente buscando ganar con negras." },
      { uci: "g1f3", comment: "2.Cf3 — Prepara abrir el centro con d4." },
      { uci: "d7d6", comment: "2...d6 — Base de la variante Najdorf y Dragón." },
      { uci: "d2d4", comment: "3.d4 — Siciliana Abierta: las blancas buscan iniciativa y espacio." },
      { uci: "c5d4", comment: "3...cxd4 — Cambia un peón lateral por un peón central." },
      { uci: "f3d4", comment: "4.Cxd4 — Caballo centralizado dominante." },
      { uci: "g8f6", comment: "4...Cf6 — Ataca e4 forzando a las blancas a defenderlo con Cc3." },
    ],
  },
  {
    id: "caro-kann",
    name: "Defensa Caro-Kann",
    eco: "B10",
    forWhom: "Sólida y segura para subir ELO",
    moves: [
      { uci: "e2e4", comment: "1.e4 — Peón de rey." },
      { uci: "c7c6", comment: "1...c6 — Prepara ...d5 sin encerrar el alfil de casillas claras de c8." },
      { uci: "d2d4", comment: "2.d4 — Toma todo el centro." },
      { uci: "d7d5", comment: "2...d5 — Reta inmediatamente al peón de e4." },
      { uci: "b1c3", comment: "3.Cc3 — Variante Clásica defendiendo e4." },
      { uci: "d5e4", comment: "3...dxe4 — Limpia la tensión central." },
      { uci: "c3e4", comment: "4.Cxe4 — Caballo activo en el centro." },
      { uci: "c8f5", comment: "4...Af5 — Saca el alfil fuera de la cadena de peones antes de jugar ...e6." },
    ],
  },
  {
    id: "india-rey",
    name: "Defensa India de Rey",
    eco: "E60",
    forWhom: "Contraataque dinámico con fianchetto",
    moves: [
      { uci: "d2d4", comment: "1.d4 — Peón de dama." },
      { uci: "g8f6", comment: "1...Cf6 — Controla e4 de forma flexible." },
      { uci: "c2c4", comment: "2.c4 — Gana espacio en el flanco de dama." },
      { uci: "g7g6", comment: "2...g6 — Prepara el poderoso alfil en fianchetto en g7." },
      { uci: "b1c3", comment: "3.Cc3 — Prepara e4." },
      { uci: "f8g7", comment: "3...Ag7 — El 'dragón' de la gran diagonal a1-h8." },
      { uci: "e2e4", comment: "4.e4 — Centro clásico blanco completo." },
      { uci: "d7d6", comment: "4...d6 — Prepara ...O-O y la ruptura temática ...e5." },
    ],
  },
  {
    id: "stafford",
    name: "Gambito Stafford (Tendencia Blitz)",
    eco: "C42",
    forWhom: "Trampas tácticas y cómo refutarlo",
    moves: [
      { uci: "e2e4", comment: "1.e4 — Peón de rey." },
      { uci: "e7e5", comment: "1...e5 — Respuesta abierta." },
      { uci: "g1f3", comment: "2.Cf3 — Ataca e5." },
      { uci: "g8f6", comment: "2...Cf6 — Defensa Petrov." },
      { uci: "f3e5", comment: "3.Cxe5 — Captura el peón." },
      { uci: "b8c6", comment: "3...Cc6 — El Gambito Stafford: sacrifica un peón para acelerar desarrollo y celadas." },
      { uci: "e5c6", comment: "4.Cxc6 — Acepta el cambio." },
      { uci: "d7c6", comment: "4...dxc6 — Abre líneas para Dama y Alfiles; las blancas deben jugar 5.d3 o 5.Cc3 con calma." },
    ],
  },
];
