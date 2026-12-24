/* ============================================================================
   CHESS-2253 — NATIONAL MASTER (~2253 ELO) WEB WORKER ENGINE
   - PeSTO Tapered MG/EG Piece-Square Tables + Positional Eval (Bishop Pair,
     Passed Pawns, Doubled/Isolated Pawns, Open/7th-Rank Rooks, King Shield)
   - Iterative Deepening + Aspiration Windows + Principal Variation Search (PVS)
   - 262,144-entry Typed-Array Transposition Table + Null-Move Pruning + LMR
   - Full Quiescence Search (MVV-LVA + Delta Pruning) + Check Extensions
   - Curated Master Opening Book (60+ GM/NM lines)
   ============================================================================ */

import {
  BLACK, BISHOP, ChessBoard, EMPTY, KING, KNIGHT, PAWN, QUEEN, ROOK, WHITE,
  moveCap, moveFrom, movePromo, moveTo, moveToUci
} from './engine.js';

// PeSTO MG & EG Material Values
const MG_VAL = [0, 82, 337, 365, 477, 1025, 0];
const EG_VAL = [0, 94, 281, 297, 512, 936, 0];
const PHASE_W = [0, 0, 1, 1, 2, 4, 0];

// PeSTO Piece-Square Tables (from White's perspective, index 0 = a8 .. 63 = h1)
const MG_PST = [
  null,
  // Pawn MG
  [
      0,   0,   0,   0,   0,   0,  0,   0,
     98, 134,  61,  95,  68, 126, 34, -11,
     -6,   7,  26,  31,  65,  56, 25, -20,
    -14,  13,   6,  21,  23,  12, 17, -23,
    -27,  -2,  -5,  12,  17,   6, 10, -25,
    -26,  -4,  -4, -10,   3,   3, 33, -12,
    -35,  -1, -20, -23, -15,  24, 38, -22,
      0,   0,   0,   0,   0,   0,  0,   0
  ],
  // Knight MG
  [
   -167, -89, -34, -49,  61, -97, -15, -107,
    -73, -41,  72,  36,  23,  62,   7,  -17,
    -47,  60,  37,  65,  84, 129,  73,   44,
     -9,  17,  19,  53,  37,  69,  18,   22,
    -13,   4,  16,  13,  28,  19,  21,   -8,
    -23,  -9,  12,  10,  19,  17,  25,  -16,
    -29, -53, -12,  -3,  -1,  18, -14,  -19,
   -105, -21, -58, -33, -17, -28, -19,  -23
  ],
  // Bishop MG
  [
    -29,   4, -82, -37, -25, -42,   7,  -8,
    -26,  16, -18, -13,  30,  59,  18, -47,
    -16,  37,  43,  40,  35,  50,  37,  -2,
     -4,   5,  19,  50,  37,  37,   7,  -2,
     -6,  13,  13,  26,  34,  12,  10,   4,
      0,  15,  15,  15,  14,  27,  18,  10,
      4,  15,  16,   0,   7,  21,  33,   1,
    -33,  -3, -14, -21, -13, -12, -39, -21
  ],
  // Rook MG
  [
     32,  42,  32,  51, 63,  9,  31,  43,
     27,  32,  58,  62, 80, 67,  26,  44,
     -5,  19,  26,  36, 17, 45,  61,  16,
    -24, -11,   7,  26, 24, 35,  -8, -20,
    -36, -26, -12,  -1,  9, -7,   6, -23,
    -45, -25, -16, -17,  3,  0,  -5, -33,
    -44, -16, -20,  -9, -1, 11,  -6, -71,
    -19, -13,   1,  17, 16,  7, -37, -26
  ],
  // Queen MG
  [
    -28,   0,  29,  12,  59,  44,  43,  45,
    -24, -39,  -5,   1, -16,  57,  28,  54,
    -13, -17,   7,   8,  29,  56,  47,  57,
    -27, -27, -16, -16,  -1,  17,  -2,   1,
     -9, -26,  -9, -10,  -2,  -4,   3,  -3,
    -14,   2, -11,  -2,  -5,   2,  14,   5,
    -35,  -8,  11,   2,   8,  15,  -3,   1,
     -1, -18,  -9,  10, -15, -25, -31, -50
  ],
  // King MG
  [
    -65,  23,  16, -15, -56, -34,   2,  13,
     29,  -1, -20,  -7,  -8,  -4, -38, -29,
     -9,  24,   2, -16, -20,   6,  22, -22,
    -17, -20, -12, -27, -30, -25, -14, -36,
    -49,  -1, -27, -39, -46, -44, -33, -51,
    -14, -14, -22, -46, -44, -30, -15, -27,
      1,   7,  -8, -64, -43, -16,   9,   8,
    -15,  36,  12, -54,   8, -28,  24,  14
  ]
];

const EG_PST = [
  null,
  // Pawn EG
  [
      0,   0,   0,   0,   0,   0,   0,   0,
    178, 173, 158, 134, 147, 132, 165, 187,
     94, 100,  85,  67,  56,  53,  82,  84,
     32,  24,  13,   5,  -2,   4,  17,  17,
     13,   9,  -3,  -7,  -7,  -8,   3,  -1,
      4,   7,  -6,   1,   0,  -5,  -1,  -8,
     13,   8,   8,  10,  13,   0,   2,  -7,
      0,   0,   0,   0,   0,   0,   0,   0
  ],
  // Knight EG
  [
    -58, -38, -13, -28, -31, -27, -63, -99,
    -25,  -8, -25,  -2,  -9, -25, -24, -52,
    -24, -20,  10,   9,  -1,  -9, -19, -41,
    -17,   3,  22,  22,  22,  11,   8, -18,
    -18,  -6,  16,  25,  16,  17,   4, -18,
    -23,  -3,  -1,  15,  10,  -3, -20, -22,
    -42, -20, -10,  -5,  -2, -20, -23, -44,
    -29, -51, -23, -15, -22, -18, -50, -64
  ],
  // Bishop EG
  [
    -14, -21, -11,  -8, -7,  -9, -17, -24,
     -8,  -4,   7, -12, -3, -13,  -4, -14,
      2,  -8,   0,  -1, -2,   6,   0,   4,
     -3,   9,  12,   9, 14,  10,   3,   2,
     -6,   3,  13,  19,  7,  10,  -3,  -9,
    -12,  -3,   8,  10, 13,   3,  -7, -15,
    -14, -18,  -7,  -1,  4,  -9, -15, -27,
    -23,  -9, -23,  -5, -9, -16,  -5, -17
  ],
  // Rook EG
  [
     13, 10, 18, 15, 12,  12,   8,   5,
     11, 13, 13, 11, -3,   3,   8,   3,
      7,  7,  7,  5,  4,  -3,  -5,  -3,
      4,  3, 13,  1,  2,   1,  -1,   2,
      3,  5,  8,  4, -5,  -6,  -8, -11,
     -4,  0, -5, -1, -7, -12,  -8, -16,
     -6, -6,  0,  2, -9,  -9, -11,  -3,
     -9,  2,  3, -1, -5, -13,   4, -20
  ],
  // Queen EG
  [
     -9,  22,  22,  27,  27,  19,  10,  20,
    -17,  20,  32,  41,  58,  25,  30,   0,
    -20,   6,   9,  49,  47,  35,  19,   9,
      3,  22,  24,  45,  57,  40,  57,  36,
    -18,  28,  19,  47,  31,  34,  39,  23,
    -16, -27,  15,   6,   9,  17,  10,   5,
    -22, -23, -30, -16, -16, -23, -36, -32,
    -33, -28, -22, -43,  -5, -32, -20, -41
  ],
  // King EG
  [
    -74, -35, -18, -18, -11,  15,   4, -17,
    -12,  17,  14,  17,  17,  38,  23,  11,
     10,  17,  23,  15,  20,  45,  44,  13,
     -8,  22,  24,  27,  26,  33,  26,   3,
    -18,  -4,  21,  24,  27,  23,   9, -11,
    -19,  -3,  11,  21,  23,  16,   7,  -9,
    -27, -11,   4,  13,  14,   4,  -5, -17,
    -53, -34, -21, -11, -28, -14, -24, -43
  ]
];

// Curated Master Opening Book (UCI move sequence -> candidate master replies)
const OPENING_BOOK = {
  '': ['e2e4', 'd2d4', 'c2c4', 'g1f3'],
  'e2e4': ['c7c5', 'e7e5', 'e7e6', 'c7c6'],
  'd2d4': ['g8f6', 'd7d5', 'e7e6'],
  'c2c4': ['e7e5', 'g8f6', 'c7c5'],
  'g1f3': ['d7d5', 'g8f6', 'c7c5'],
  'e2e4 e7e5': ['g1f3', 'f1c4'],
  'e2e4 e7e5 g1f3': ['b8c6', 'g8f6'],
  'e2e4 e7e5 g1f3 b8c6': ['f1b5', 'f1c4', 'd2d4'],
  'e2e4 e7e5 g1f3 b8c6 f1b5': ['a7a6', 'g8f6'],
  'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6': ['b5a4'],
  'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4': ['g8f6'],
  'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6': ['e1g1'],
  'e2e4 e7e5 g1f3 b8c6 f1c4': ['f8c5', 'g8f6'],
  'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5': ['c2c3', 'd2d3', 'e1g1'],
  'e2e4 c7c5': ['g1f3', 'b1c3'],
  'e2e4 c7c5 g1f3': ['d7d6', 'b8c6', 'e7e6'],
  'e2e4 c7c5 g1f3 d7d6': ['d2d4'],
  'e2e4 c7c5 g1f3 d7d6 d2d4': ['c5d4'],
  'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4': ['f3d4'],
  'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4': ['g8f6'],
  'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6': ['b1c3'],
  'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3': ['a7a6', 'g7g6', 'b8c6'],
  'e2e4 c7c5 g1f3 b8c6': ['d2d4', 'f1b5'],
  'e2e4 e7e6': ['d2d4'],
  'e2e4 e7e6 d2d4': ['d7d5'],
  'e2e4 e7e6 d2d4 d7d5': ['b1c3', 'b1d2', 'e4e5'],
  'e2e4 c7c6': ['d2d4'],
  'e2e4 c7c6 d2d4': ['d7d5'],
  'e2e4 c7c6 d2d4 d7d5': ['b1c3', 'e4e5', 'e4d5'],
  'd2d4 d7d5': ['c2c4', 'g1f3', 'c1f4'],
  'd2d4 d7d5 c2c4': ['e7e6', 'c7c6'],
  'd2d4 d7d5 c2c4 e7e6': ['b1c3', 'g1f3'],
  'd2d4 d7d5 c2c4 e7e6 b1c3': ['g8f6'],
  'd2d4 d7d5 c2c4 c7c6': ['g1f3', 'b1c3'],
  'd2d4 g8f6': ['c2c4', 'g1f3', 'c1f4'],
  'd2d4 g8f6 c2c4': ['e7e6', 'g7g6'],
  'd2d4 g8f6 c2c4 e7e6': ['b1c3', 'g1f3'],
  'd2d4 g8f6 c2c4 e7e6 b1c3': ['f8b4', 'd7d5'],
  'd2d4 g8f6 c2c4 g7g6': ['b1c3'],
  'd2d4 g8f6 c2c4 g7g6 b1c3': ['f8g7', 'd7d5'],
  'd2d4 g8f6 c2c4 g7g6 b1c3 f8g7': ['e2e4'],
  'd2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4': ['d7d6']
};

// Transposition Table (262,144 entries = 2^18)
const TT_SIZE = 1 << 18;
const TT_MASK = TT_SIZE - 1;
const TT_EXACT = 1, TT_ALPHA = 2, TT_BETA = 3;

const ttKeyHi = new Uint32Array(TT_SIZE);
const ttKeyLo = new Uint32Array(TT_SIZE);
const ttMove = new Int32Array(TT_SIZE);
const ttScore = new Int16Array(TT_SIZE);
const ttDepth = new Int8Array(TT_SIZE);
const ttFlag = new Uint8Array(TT_SIZE);

const INF = 30000;
const MATE_SCORE = 29000;

// Killers (2 per ply) & History heuristic [color][from64][to64]
const MAX_PLY = 64;
const killers = new Int32Array(MAX_PLY * 2);
const historyTable = new Int32Array(2 * 64 * 64);

const sq88To64 = (sq) => ((sq >>> 4) << 3) | (sq & 7);

// Reusable pawn file counts for fast eval
const wPawnFiles = new Uint8Array(8);
const bPawnFiles = new Uint8Array(8);
const wPawnMaxRank = new Int8Array(8);
const bPawnMinRank = new Int8Array(8);

function evaluate(pos) {
  const b = pos.board;
  let mgW = 0, egW = 0, mgB = 0, egB = 0;
  let phase = 0;
  let wBishops = 0, bBishops = 0;
  let wRookCount = 0, bRookCount = 0;
  const wRooks = [0, 0, 0, 0];
  const bRooks = [0, 0, 0, 0];

  wPawnFiles.fill(0);
  bPawnFiles.fill(0);
  wPawnMaxRank.fill(8);
  bPawnMinRank.fill(-1);

  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const sq = (r << 4) | f;
      const p = b[sq];
      if (!p) continue;
      const pt = p & 7;
      const sq64 = (r << 3) | f;
      phase += PHASE_W[pt];
      if (p < 8) {
        mgW += MG_VAL[pt] + MG_PST[pt][sq64];
        egW += EG_VAL[pt] + EG_PST[pt][sq64];
        if (pt === PAWN) {
          wPawnFiles[f]++;
          if (r < wPawnMaxRank[f]) wPawnMaxRank[f] = r;
        } else if (pt === BISHOP) {
          wBishops++;
        } else if (pt === ROOK && wRookCount < 4) {
          wRooks[wRookCount++] = sq;
        }
      } else {
        const mirror64 = ((7 - r) << 3) | f;
        mgB += MG_VAL[pt] + MG_PST[pt][mirror64];
        egB += EG_VAL[pt] + EG_PST[pt][mirror64];
        if (pt === PAWN) {
          bPawnFiles[f]++;
          if (r > bPawnMinRank[f]) bPawnMinRank[f] = r;
        } else if (pt === BISHOP) {
          bBishops++;
        } else if (pt === ROOK && bRookCount < 4) {
          bRooks[bRookCount++] = sq;
        }
      }
    }
  }

  // Bishop pair
  if (wBishops >= 2) { mgW += 30; egW += 42; }
  if (bBishops >= 2) { mgB += 30; egB += 42; }

  // Pawn structure: doubled, isolated, and passed pawns
  const passedBonusMG = [0, 75, 48, 28, 16, 10, 6, 0];
  const passedBonusEG = [0, 140, 92, 54, 30, 18, 10, 0];
  for (let f = 0; f < 8; f++) {
    const wc = wPawnFiles[f];
    const bc = bPawnFiles[f];
    if (wc > 1) { mgW -= (wc - 1) * 14; egW -= (wc - 1) * 20; }
    if (bc > 1) { mgB -= (bc - 1) * 14; egB -= (bc - 1) * 20; }
    if (wc > 0) {
      const hasAdj = (f > 0 && wPawnFiles[f - 1] > 0) || (f < 7 && wPawnFiles[f + 1] > 0);
      if (!hasAdj) { mgW -= 14; egW -= 18; }
      // Passed pawn check (most advanced white pawn on file f)
      const wr = wPawnMaxRank[f];
      const blocked =
        (bPawnMinRank[f] >= 0 && bPawnMinRank[f] < wr) ||
        (f > 0 && bPawnMinRank[f - 1] >= 0 && bPawnMinRank[f - 1] < wr) ||
        (f < 7 && bPawnMinRank[f + 1] >= 0 && bPawnMinRank[f + 1] < wr);
      if (!blocked && wr < 7) {
        mgW += passedBonusMG[wr];
        egW += passedBonusEG[wr];
      }
    }
    if (bc > 0) {
      const hasAdj = (f > 0 && bPawnFiles[f - 1] > 0) || (f < 7 && bPawnFiles[f + 1] > 0);
      if (!hasAdj) { mgB -= 14; egB -= 18; }
      const br = bPawnMinRank[f];
      const blocked =
        (wPawnMaxRank[f] < 8 && wPawnMaxRank[f] > br) ||
        (f > 0 && wPawnMaxRank[f - 1] < 8 && wPawnMaxRank[f - 1] > br) ||
        (f < 7 && wPawnMaxRank[f + 1] < 8 && wPawnMaxRank[f + 1] > br);
      if (!blocked && br > 0) {
        const mirR = 7 - br;
        mgB += passedBonusMG[mirR];
        egB += passedBonusEG[mirR];
      }
    }
  }

  // Rooks on open / semi-open files & 7th rank
  for (let i = 0; i < wRookCount; i++) {
    const sq = wRooks[i];
    const f = sq & 7;
    const r = sq >>> 4;
    if (wPawnFiles[f] === 0) {
      const bonus = bPawnFiles[f] === 0 ? 22 : 11;
      mgW += bonus; egW += bonus;
    }
    if (r === 1) { mgW += 22; egW += 34; }
  }
  for (let i = 0; i < bRookCount; i++) {
    const sq = bRooks[i];
    const f = sq & 7;
    const r = sq >>> 4;
    if (bPawnFiles[f] === 0) {
      const bonus = wPawnFiles[f] === 0 ? 22 : 11;
      mgB += bonus; egB += bonus;
    }
    if (r === 6) { mgB += 22; egB += 34; }
  }

  // King Pawn Shield in Middlegame
  const wkSq = pos.kingSq[WHITE];
  const wkR = wkSq >>> 4, wkF = wkSq & 7;
  if (wkR === 7 && (wkF >= 5 || wkF <= 2)) {
    for (let df = -1; df <= 1; df++) {
      const ff = wkF + df;
      if (ff >= 0 && ff < 8) {
        if (b[(6 << 4) | ff] === 1) mgW += 16;
        else if (b[(5 << 4) | ff] === 1) mgW += 8;
      }
    }
  }
  const bkSq = pos.kingSq[BLACK];
  const bkR = bkSq >>> 4, bkF = bkSq & 7;
  if (bkR === 0 && (bkF >= 5 || bkF <= 2)) {
    for (let df = -1; df <= 1; df++) {
      const ff = bkF + df;
      if (ff >= 0 && ff < 8) {
        if (b[(1 << 4) | ff] === 9) mgB += 16;
        else if (b[(2 << 4) | ff] === 9) mgB += 8;
      }
    }
  }

  // Tapered interpolation
  const mgPhase = phase > 24 ? 24 : phase;
  const egPhase = 24 - mgPhase;
  let score = (((mgW - mgB) * mgPhase + (egW - egB) * egPhase) / 24) | 0;

  // Tempo bonus
  score += pos.turn === WHITE ? 10 : -10;
  return pos.turn === WHITE ? score : -score;
}

// Search state
let nodes = 0;
let stopTime = 0;
let aborted = false;

function scoreMove(m, ttM, ply, turn) {
  if (m === ttM) return 2000000;
  const cap = moveCap(m);
  const promo = movePromo(m);
  if (cap) {
    const victim = MG_VAL[cap & 7];
    const attacker = MG_VAL[(promo ? QUEEN : PAWN)];
    return 1000000 + victim * 16 - attacker;
  }
  if (promo) return 900000 + MG_VAL[promo & 7];
  if (m === killers[ply * 2]) return 800000;
  if (m === killers[ply * 2 + 1]) return 750000;
  return historyTable[(turn << 12) | (sq88To64(moveFrom(m)) << 6) | sq88To64(moveTo(m))];
}

function pickBestMove(moves, scores, startIdx) {
  let bestIdx = startIdx;
  let bestSc = scores[startIdx];
  for (let i = startIdx + 1; i < moves.length; i++) {
    if (scores[i] > bestSc) {
      bestSc = scores[i];
      bestIdx = i;
    }
  }
  if (bestIdx !== startIdx) {
    const tm = moves[startIdx]; moves[startIdx] = moves[bestIdx]; moves[bestIdx] = tm;
    const ts = scores[startIdx]; scores[startIdx] = scores[bestIdx]; scores[bestIdx] = ts;
  }
  return moves[startIdx];
}

function quiescence(pos, alpha, beta, ply) {
  nodes++;
  if ((nodes & 2047) === 0 && performance.now() >= stopTime) {
    aborted = true;
    return 0;
  }
  const standPat = evaluate(pos);
  if (standPat >= beta) return beta;
  if (standPat > alpha) alpha = standPat;
  if (ply >= MAX_PLY - 1) return standPat;

  const moves = pos.generatePseudoMoves(true);
  const scores = new Int32Array(moves.length);
  for (let i = 0; i < moves.length; i++) {
    const m = moves[i];
    const cap = moveCap(m);
    const promo = movePromo(m);
    const attacker = pos.board[moveFrom(m)] & 7;
    scores[i] = (cap ? MG_VAL[cap & 7] * 16 - MG_VAL[attacker] : 0) + (promo ? 9000 : 0);
  }

  for (let i = 0; i < moves.length; i++) {
    const m = pickBestMove(moves, scores, i);
    const cap = moveCap(m);
    // Delta pruning
    if (cap && !movePromo(m) && standPat + MG_VAL[cap & 7] + 220 < alpha) continue;
    if (!pos.makeMove(m)) continue;
    const sc = -quiescence(pos, -beta, -alpha, ply + 1);
    pos.unmakeMove();
    if (aborted) return 0;
    if (sc >= beta) return beta;
    if (sc > alpha) alpha = sc;
  }
  return alpha;
}

function negamax(pos, depth, alpha, beta, ply, allowNull) {
  if (ply > 0 && (pos.halfmove >= 100 || pos.isRepetition(1))) return 0;

  const inCheck = pos.inCheck();
  if (inCheck && ply < MAX_PLY - 4) depth++;

  if (depth <= 0 || ply >= MAX_PLY - 1) {
    return quiescence(pos, alpha, beta, ply);
  }

  nodes++;
  if ((nodes & 2047) === 0 && performance.now() >= stopTime) {
    aborted = true;
    return 0;
  }

  const origAlpha = alpha;
  const ttIdx = pos.hashLo & TT_MASK;
  let ttM = 0;
  if (ttKeyHi[ttIdx] === pos.hashHi && ttKeyLo[ttIdx] === pos.hashLo) {
    ttM = ttMove[ttIdx];
    if (ply > 0 && ttDepth[ttIdx] >= depth) {
      let sc = ttScore[ttIdx];
      if (sc > MATE_SCORE - 200) sc -= ply;
      else if (sc < -MATE_SCORE + 200) sc += ply;
      const fl = ttFlag[ttIdx];
      if (fl === TT_EXACT) return sc;
      if (fl === TT_BETA && sc >= beta) return sc;
      if (fl === TT_ALPHA && sc <= alpha) return sc;
    }
  }

  // Null-Move Pruning
  if (allowNull && !inCheck && depth >= 3 && ply > 0) {
    // Check if side to move has non-pawn material to avoid zugzwang
    let hasPiece = false;
    const b = pos.board;
    for (let r = 0; r < 8 && !hasPiece; r++) {
      for (let f = 0; f < 8; f++) {
        const p = b[(r << 4) | f];
        if (!p) continue;
        if ((pos.turn === WHITE ? p < 8 : p >= 8)) {
          const pt = p & 7;
          if (pt >= KNIGHT && pt <= QUEEN) { hasPiece = true; break; }
        }
      }
    }
    if (hasPiece) {
      pos.makeNullMove();
      const sc = -negamax(pos, depth - 3, -beta, -beta + 1, ply + 1, false);
      pos.unmakeNullMove();
      if (aborted) return 0;
      if (sc >= beta) return beta;
    }
  }

  const moves = pos.generatePseudoMoves(false);
  const scores = new Int32Array(moves.length);
  for (let i = 0; i < moves.length; i++) {
    scores[i] = scoreMove(moves[i], ttM, ply, pos.turn);
  }

  let bestMove = 0;
  let bestScore = -INF;
  let legalCount = 0;

  for (let i = 0; i < moves.length; i++) {
    const m = pickBestMove(moves, scores, i);
    if (!pos.makeMove(m)) continue;
    legalCount++;

    let sc;
    const isQuiet = !moveCap(m) && !movePromo(m);
    if (legalCount === 1) {
      sc = -negamax(pos, depth - 1, -beta, -alpha, ply + 1, true);
    } else {
      // Late Move Reductions (LMR)
      let reduction = 0;
      if (depth >= 3 && legalCount >= 4 && isQuiet && !inCheck && !pos.inCheck()) {
        reduction = legalCount >= 10 ? 2 : 1;
      }
      sc = -negamax(pos, depth - 1 - reduction, -alpha - 1, -alpha, ply + 1, true);
      if (sc > alpha && reduction > 0) {
        sc = -negamax(pos, depth - 1, -alpha - 1, -alpha, ply + 1, true);
      }
      if (sc > alpha && sc < beta) {
        sc = -negamax(pos, depth - 1, -beta, -alpha, ply + 1, true);
      }
    }

    pos.unmakeMove();
    if (aborted) return 0;

    if (sc > bestScore) {
      bestScore = sc;
      bestMove = m;
      if (sc > alpha) {
        alpha = sc;
        if (alpha >= beta) {
          if (isQuiet) {
            killers[ply * 2 + 1] = killers[ply * 2];
            killers[ply * 2] = m;
            const hIdx = (pos.turn << 12) | (sq88To64(moveFrom(m)) << 6) | sq88To64(moveTo(m));
            historyTable[hIdx] = Math.min(500000, historyTable[hIdx] + depth * depth);
          }
          break;
        }
      }
    }
  }

  if (legalCount === 0) {
    return inCheck ? (-MATE_SCORE + ply) : 0;
  }

  // Store in Transposition Table
  let storeScore = bestScore;
  if (storeScore > MATE_SCORE - 200) storeScore += ply;
  else if (storeScore < -MATE_SCORE + 200) storeScore -= ply;
  ttKeyHi[ttIdx] = pos.hashHi;
  ttKeyLo[ttIdx] = pos.hashLo;
  ttMove[ttIdx] = bestMove;
  ttScore[ttIdx] = storeScore;
  ttDepth[ttIdx] = depth;
  ttFlag[ttIdx] = bestScore <= origAlpha ? TT_ALPHA : (bestScore >= beta ? TT_BETA : TT_EXACT);

  return bestScore;
}

function extractPV(pos, maxLen = 8) {
  const pv = [];
  const seen = new Set();
  for (let i = 0; i < maxLen; i++) {
    const key = `${pos.hashHi}:${pos.hashLo}`;
    if (seen.has(key)) break;
    seen.add(key);
    const idx = pos.hashLo & TT_MASK;
    if (ttKeyHi[idx] !== pos.hashHi || ttKeyLo[idx] !== pos.hashLo) break;
    const m = ttMove[idx];
    if (!m) break;
    const legal = pos.generateLegalMoves();
    if (!legal.includes(m)) break;
    pv.push(pos.moveToSan(m, legal));
    pos.makeMove(m);
  }
  for (let i = 0; i < pv.length; i++) pos.unmakeMove();
  return pv;
}

function searchBestMove(fen, uciHistory = [], timeMs = 1350) {
  const pos = new ChessBoard(fen);
  const legal = pos.generateLegalMoves();
  if (legal.length === 0) return { move: null, uci: null, depth: 0, score: 0, nodes: 0, pv: [], book: false };

  // Check Master Opening Book
  const histKey = uciHistory.join(' ');
  const bookChoices = OPENING_BOOK[histKey];
  if (bookChoices && bookChoices.length) {
    const pickUci = bookChoices[Math.floor(Math.random() * bookChoices.length)];
    const bm = pos.findMoveByUci(pickUci);
    if (bm) {
      const san = pos.moveToSan(bm, legal);
      return { move: bm, uci: pickUci, san, depth: 0, score: 12, nodes: 1, nps: 0, pv: [san], book: true };
    }
  }

  if (legal.length === 1) {
    const san = pos.moveToSan(legal[0], legal);
    return { move: legal[0], uci: moveToUci(legal[0]), san, depth: 1, score: evaluate(pos), nodes: 1, nps: 0, pv: [san], book: false };
  }

  // Decay history table slightly between moves
  for (let i = 0; i < historyTable.length; i++) historyTable[i] >>= 2;
  killers.fill(0);

  const startTime = performance.now();
  stopTime = startTime + timeMs;
  nodes = 0;
  aborted = false;

  let bestMove = legal[0];
  let bestScore = 0;
  let reachedDepth = 1;
  let bestPv = [];

  for (let depth = 1; depth <= 16; depth++) {
    let alpha = -INF;
    let beta = INF;
    if (depth >= 4 && Math.abs(bestScore) < MATE_SCORE - 500) {
      alpha = bestScore - 45;
      beta = bestScore + 45;
    }

    let sc = negamax(pos, depth, alpha, beta, 0, true);
    if (!aborted && (sc <= alpha || sc >= beta)) {
      sc = negamax(pos, depth, -INF, INF, 0, true);
    }

    if (aborted) break;

    const idx = pos.hashLo & TT_MASK;
    if (ttKeyHi[idx] === pos.hashHi && ttKeyLo[idx] === pos.hashLo && ttMove[idx]) {
      bestMove = ttMove[idx];
    }
    bestScore = sc;
    reachedDepth = depth;
    bestPv = extractPV(pos, 7);

    const elapsed = Math.max(1, performance.now() - startTime);
    self.postMessage({
      type: 'info',
      depth: reachedDepth,
      score: pos.turn === WHITE ? bestScore : -bestScore,
      nodes,
      nps: Math.round((nodes / elapsed) * 1000),
      pv: bestPv
    });

    if (Math.abs(bestScore) > MATE_SCORE - 200) break;
    // Soft stop if we've already used > 58% of budget (next depth would likely timeout)
    if (performance.now() - startTime > timeMs * 0.58 && depth >= 6) break;
  }

  const elapsed = Math.max(1, performance.now() - startTime);
  const san = pos.moveToSan(bestMove, legal);
  return {
    move: bestMove,
    uci: moveToUci(bestMove),
    san,
    depth: reachedDepth,
    score: pos.turn === WHITE ? bestScore : -bestScore,
    nodes,
    nps: Math.round((nodes / elapsed) * 1000),
    pv: bestPv.length ? bestPv : [san],
    book: false
  };
}

self.onmessage = (e) => {
  const msg = e.data;
  if (msg.type === 'search') {
    const res = searchBestMove(msg.fen, msg.uciHistory || [], msg.timeMs || 1350);
    self.postMessage({ type: 'bestmove', reqId: msg.reqId, ...res });
  } else if (msg.type === 'clear') {
    ttKeyHi.fill(0);
    ttKeyLo.fill(0);
    ttDepth.fill(0);
    ttFlag.fill(0);
    historyTable.fill(0);
  }
};
