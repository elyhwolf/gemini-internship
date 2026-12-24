/* ============================================================================
   CHESS-2253 — CORE 0x88 CHESS ENGINE (BOARD, RULES, ZOBRIST, SAN, FEN)
   Zero-dependency, high-speed 0x88 mailbox representation shared by UI & Worker.
   ============================================================================ */

export const WHITE = 0;
export const BLACK = 1;

// Piece codes: 1..6 = White P,N,B,R,Q,K; 9..14 = Black P,N,B,R,Q,K (bit 3 = color)
export const EMPTY = 0;
export const WP = 1, WN = 2, WB = 3, WR = 4, WQ = 5, WK = 6;
export const BP = 9, BN = 10, BB = 11, BR = 12, BQ = 13, BK = 14;

export const PAWN = 1, KNIGHT = 2, BISHOP = 3, ROOK = 4, QUEEN = 5, KING = 6;

export const CASTLE_WK = 1;
export const CASTLE_WQ = 2;
export const CASTLE_BK = 4;
export const CASTLE_BQ = 8;

// Move encoding (32-bit int):
// bits 0..6: from (0x88), bits 7..13: to (0x88), bits 14..17: captured, bits 18..21: promo, bits 22..24: flags
export const FLAG_EP = 1;
export const FLAG_CASTLE = 2;
export const FLAG_DOUBLE_PAWN = 4;

export const encodeMove = (from, to, cap = 0, promo = 0, flag = 0) =>
  (from) | (to << 7) | (cap << 14) | (promo << 18) | (flag << 22);
export const moveFrom = (m) => m & 0x7f;
export const moveTo = (m) => (m >>> 7) & 0x7f;
export const moveCap = (m) => (m >>> 14) & 0xf;
export const movePromo = (m) => (m >>> 18) & 0xf;
export const moveFlag = (m) => (m >>> 22) & 0x7;

export const pieceColor = (p) => (p >= 9 ? BLACK : WHITE);
export const pieceType = (p) => p & 7;
export const makePiece = (color, type) => (color === WHITE ? type : (type | 8));

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const KNIGHT_OFFSETS = [-33, -31, -18, -14, 14, 18, 31, 33];
const BISHOP_OFFSETS = [-17, -15, 15, 17];
const ROOK_OFFSETS = [-16, -1, 1, 16];
const QUEEN_OFFSETS = [-17, -16, -15, -1, 1, 15, 16, 17];

// Castle rights mask per 0x88 square
const CASTLE_MASK = new Uint8Array(128).fill(15);
CASTLE_MASK[0x00] &= ~CASTLE_BQ;
CASTLE_MASK[0x04] &= ~(CASTLE_BK | CASTLE_BQ);
CASTLE_MASK[0x07] &= ~CASTLE_BK;
CASTLE_MASK[0x70] &= ~CASTLE_WQ;
CASTLE_MASK[0x74] &= ~(CASTLE_WK | CASTLE_WQ);
CASTLE_MASK[0x77] &= ~CASTLE_WK;

// Deterministic PRNG (xorshift32) for Zobrist keys (64-bit split into hi/lo Uint32)
const ZOBRIST_PIECE_HI = new Uint32Array(16 * 128);
const ZOBRIST_PIECE_LO = new Uint32Array(16 * 128);
const ZOBRIST_CASTLE_HI = new Uint32Array(16);
const ZOBRIST_CASTLE_LO = new Uint32Array(16);
const ZOBRIST_EP_HI = new Uint32Array(16);
const ZOBRIST_EP_LO = new Uint32Array(16);
let ZOBRIST_SIDE_HI = 0;
let ZOBRIST_SIDE_LO = 0;

(() => {
  let seed = 0x9e3779b9;
  const nextU32 = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return seed >>> 0;
  };
  for (let i = 0; i < 16 * 128; i++) {
    ZOBRIST_PIECE_HI[i] = nextU32();
    ZOBRIST_PIECE_LO[i] = nextU32();
  }
  for (let i = 0; i < 16; i++) {
    ZOBRIST_CASTLE_HI[i] = nextU32();
    ZOBRIST_CASTLE_LO[i] = nextU32();
    ZOBRIST_EP_HI[i] = nextU32();
    ZOBRIST_EP_LO[i] = nextU32();
  }
  ZOBRIST_SIDE_HI = nextU32();
  ZOBRIST_SIDE_LO = nextU32();
})();

export function sqToAlgebraic(sq) {
  const f = sq & 7;
  const r = 8 - (sq >>> 4);
  return 'abcdefgh'[f] + r;
}

export function algebraicToSq(str) {
  if (!str || str.length < 2) return -1;
  const f = str.charCodeAt(0) - 97;
  const r = 8 - parseInt(str[1], 10);
  if (f < 0 || f > 7 || r < 0 || r > 7) return -1;
  return (r << 4) | f;
}

export function moveToUci(m) {
  let s = sqToAlgebraic(moveFrom(m)) + sqToAlgebraic(moveTo(m));
  const promo = movePromo(m);
  if (promo) s += ['', '', 'n', 'b', 'r', 'q'][pieceType(promo)];
  return s;
}

export class ChessBoard {
  constructor(fen = START_FEN) {
    this.board = new Uint8Array(128);
    this.turn = WHITE;
    this.castling = 0;
    this.epSq = -1;
    this.halfmove = 0;
    this.fullmove = 1;
    this.kingSq = new Int16Array([0x74, 0x04]);
    this.hashHi = 0;
    this.hashLo = 0;
    this.history = [];
    this.loadFen(fen);
  }

  loadFen(fen) {
    this.board.fill(EMPTY);
    this.history = [];
    const parts = fen.trim().split(/\s+/);
    const rows = parts[0].split('/');
    for (let r = 0; r < 8; r++) {
      let f = 0;
      for (const ch of rows[r]) {
        if (ch >= '1' && ch <= '8') {
          f += ch.charCodeAt(0) - 48;
        } else {
          const sq = (r << 4) | f;
          const map = { P: WP, N: WN, B: WB, R: WR, Q: WQ, K: WK, p: BP, n: BN, b: BB, r: BR, q: BQ, k: BK };
          const p = map[ch] || EMPTY;
          this.board[sq] = p;
          if (p === WK) this.kingSq[WHITE] = sq;
          if (p === BK) this.kingSq[BLACK] = sq;
          f++;
        }
      }
    }
    this.turn = parts[1] === 'b' ? BLACK : WHITE;
    this.castling = 0;
    if (parts[2]) {
      if (parts[2].includes('K')) this.castling |= CASTLE_WK;
      if (parts[2].includes('Q')) this.castling |= CASTLE_WQ;
      if (parts[2].includes('k')) this.castling |= CASTLE_BK;
      if (parts[2].includes('q')) this.castling |= CASTLE_BQ;
    }
    this.epSq = parts[3] && parts[3] !== '-' ? algebraicToSq(parts[3]) : -1;
    this.halfmove = parts[4] ? parseInt(parts[4], 10) : 0;
    this.fullmove = parts[5] ? parseInt(parts[5], 10) : 1;
    this._computeHash();
  }

  toFen() {
    const chars = { [WP]: 'P', [WN]: 'N', [WB]: 'B', [WR]: 'R', [WQ]: 'Q', [WK]: 'K', [BP]: 'p', [BN]: 'n', [BB]: 'b', [BR]: 'r', [BQ]: 'q', [BK]: 'k' };
    let fen = '';
    for (let r = 0; r < 8; r++) {
      let empty = 0;
      for (let f = 0; f < 8; f++) {
        const p = this.board[(r << 4) | f];
        if (!p) empty++;
        else {
          if (empty) { fen += empty; empty = 0; }
          fen += chars[p];
        }
      }
      if (empty) fen += empty;
      if (r < 7) fen += '/';
    }
    let c = '';
    if (this.castling & CASTLE_WK) c += 'K';
    if (this.castling & CASTLE_WQ) c += 'Q';
    if (this.castling & CASTLE_BK) c += 'k';
    if (this.castling & CASTLE_BQ) c += 'q';
    if (!c) c = '-';
    const ep = this.epSq !== -1 ? sqToAlgebraic(this.epSq) : '-';
    return `${fen} ${this.turn === WHITE ? 'w' : 'b'} ${c} ${ep} ${this.halfmove} ${this.fullmove}`;
  }

  _computeHash() {
    let hi = 0, lo = 0;
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const sq = (r << 4) | f;
        const p = this.board[sq];
        if (p) {
          const idx = (p << 7) | sq;
          hi ^= ZOBRIST_PIECE_HI[idx];
          lo ^= ZOBRIST_PIECE_LO[idx];
        }
      }
    }
    hi ^= ZOBRIST_CASTLE_HI[this.castling];
    lo ^= ZOBRIST_CASTLE_LO[this.castling];
    if (this.epSq !== -1) {
      const ef = this.epSq & 7;
      hi ^= ZOBRIST_EP_HI[ef];
      lo ^= ZOBRIST_EP_LO[ef];
    }
    if (this.turn === BLACK) {
      hi ^= ZOBRIST_SIDE_HI;
      lo ^= ZOBRIST_SIDE_LO;
    }
    this.hashHi = hi >>> 0;
    this.hashLo = lo >>> 0;
  }

  isSquareAttacked(sq, byColor) {
    const b = this.board;
    // Pawns
    if (byColor === WHITE) {
      const p1 = sq + 15, p2 = sq + 17;
      if (!(p1 & 0x88) && b[p1] === WP) return true;
      if (!(p2 & 0x88) && b[p2] === WP) return true;
    } else {
      const p1 = sq - 15, p2 = sq - 17;
      if (!(p1 & 0x88) && b[p1] === BP) return true;
      if (!(p2 & 0x88) && b[p2] === BP) return true;
    }
    // Knights
    const kn = byColor === WHITE ? WN : BN;
    for (let i = 0; i < 8; i++) {
      const t = sq + KNIGHT_OFFSETS[i];
      if (!(t & 0x88) && b[t] === kn) return true;
    }
    // Bishops / Queens
    const bi = byColor === WHITE ? WB : BB;
    const qu = byColor === WHITE ? WQ : BQ;
    for (let i = 0; i < 4; i++) {
      const off = BISHOP_OFFSETS[i];
      let t = sq + off;
      while (!(t & 0x88)) {
        const p = b[t];
        if (p) {
          if (p === bi || p === qu) return true;
          break;
        }
        t += off;
      }
    }
    // Rooks / Queens
    const rk = byColor === WHITE ? WR : BR;
    for (let i = 0; i < 4; i++) {
      const off = ROOK_OFFSETS[i];
      let t = sq + off;
      while (!(t & 0x88)) {
        const p = b[t];
        if (p) {
          if (p === rk || p === qu) return true;
          break;
        }
        t += off;
      }
    }
    // King
    const kg = byColor === WHITE ? WK : BK;
    for (let i = 0; i < 8; i++) {
      const t = sq + QUEEN_OFFSETS[i];
      if (!(t & 0x88) && b[t] === kg) return true;
    }
    return false;
  }

  inCheck(color = this.turn) {
    return this.isSquareAttacked(this.kingSq[color], color ^ 1);
  }

  generatePseudoMoves(capturesOnly = false) {
    const moves = [];
    const b = this.board;
    const us = this.turn;
    const them = us ^ 1;
    const isUs = (p) => p !== 0 && (us === WHITE ? p < 8 : p >= 8);
    const isThem = (p) => p !== 0 && (them === WHITE ? p < 8 : p >= 8);

    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const sq = (r << 4) | f;
        const p = b[sq];
        if (!isUs(p)) continue;
        const pt = p & 7;

        if (pt === PAWN) {
          const dir = us === WHITE ? -16 : 16;
          const startRank = us === WHITE ? 6 : 1;
          const promoRank = us === WHITE ? 0 : 7;
          const one = sq + dir;
          if (!capturesOnly && !(one & 0x88) && b[one] === EMPTY) {
            if ((one >>> 4) === promoRank) {
              moves.push(encodeMove(sq, one, 0, makePiece(us, QUEEN)));
              moves.push(encodeMove(sq, one, 0, makePiece(us, ROOK)));
              moves.push(encodeMove(sq, one, 0, makePiece(us, BISHOP)));
              moves.push(encodeMove(sq, one, 0, makePiece(us, KNIGHT)));
            } else {
              moves.push(encodeMove(sq, one));
              if (r === startRank) {
                const two = one + dir;
                if (b[two] === EMPTY) moves.push(encodeMove(sq, two, 0, 0, FLAG_DOUBLE_PAWN));
              }
            }
          } else if (capturesOnly && !(one & 0x88) && b[one] === EMPTY && (one >>> 4) === promoRank) {
            moves.push(encodeMove(sq, one, 0, makePiece(us, QUEEN)));
          }
          // Captures + En Passant
          const capOffs = us === WHITE ? [-17, -15] : [15, 17];
          for (let ci = 0; ci < 2; ci++) {
            const to = sq + capOffs[ci];
            if (to & 0x88) continue;
            const target = b[to];
            if (isThem(target)) {
              if ((to >>> 4) === promoRank) {
                moves.push(encodeMove(sq, to, target, makePiece(us, QUEEN)));
                moves.push(encodeMove(sq, to, target, makePiece(us, ROOK)));
                moves.push(encodeMove(sq, to, target, makePiece(us, BISHOP)));
                moves.push(encodeMove(sq, to, target, makePiece(us, KNIGHT)));
              } else {
                moves.push(encodeMove(sq, to, target));
              }
            } else if (to === this.epSq) {
              moves.push(encodeMove(sq, to, makePiece(them, PAWN), 0, FLAG_EP));
            }
          }
        } else if (pt === KNIGHT) {
          for (let i = 0; i < 8; i++) {
            const to = sq + KNIGHT_OFFSETS[i];
            if (to & 0x88) continue;
            const t = b[to];
            if (t === EMPTY) {
              if (!capturesOnly) moves.push(encodeMove(sq, to));
            } else if (isThem(t)) {
              moves.push(encodeMove(sq, to, t));
            }
          }
        } else if (pt === KING) {
          for (let i = 0; i < 8; i++) {
            const to = sq + QUEEN_OFFSETS[i];
            if (to & 0x88) continue;
            const t = b[to];
            if (t === EMPTY) {
              if (!capturesOnly) moves.push(encodeMove(sq, to));
            } else if (isThem(t)) {
              moves.push(encodeMove(sq, to, t));
            }
          }
          // Castling
          if (!capturesOnly) {
            if (us === WHITE && sq === 0x74) {
              if ((this.castling & CASTLE_WK) && b[0x75] === EMPTY && b[0x76] === EMPTY && b[0x77] === WR) {
                if (!this.isSquareAttacked(0x74, BLACK) && !this.isSquareAttacked(0x75, BLACK) && !this.isSquareAttacked(0x76, BLACK)) {
                  moves.push(encodeMove(0x74, 0x76, 0, 0, FLAG_CASTLE));
                }
              }
              if ((this.castling & CASTLE_WQ) && b[0x73] === EMPTY && b[0x72] === EMPTY && b[0x71] === EMPTY && b[0x70] === WR) {
                if (!this.isSquareAttacked(0x74, BLACK) && !this.isSquareAttacked(0x73, BLACK) && !this.isSquareAttacked(0x72, BLACK)) {
                  moves.push(encodeMove(0x74, 0x72, 0, 0, FLAG_CASTLE));
                }
              }
            } else if (us === BLACK && sq === 0x04) {
              if ((this.castling & CASTLE_BK) && b[0x05] === EMPTY && b[0x06] === EMPTY && b[0x07] === BR) {
                if (!this.isSquareAttacked(0x04, WHITE) && !this.isSquareAttacked(0x05, WHITE) && !this.isSquareAttacked(0x06, WHITE)) {
                  moves.push(encodeMove(0x04, 0x06, 0, 0, FLAG_CASTLE));
                }
              }
              if ((this.castling & CASTLE_BQ) && b[0x03] === EMPTY && b[0x02] === EMPTY && b[0x01] === EMPTY && b[0x00] === BR) {
                if (!this.isSquareAttacked(0x04, WHITE) && !this.isSquareAttacked(0x03, WHITE) && !this.isSquareAttacked(0x02, WHITE)) {
                  moves.push(encodeMove(0x04, 0x02, 0, 0, FLAG_CASTLE));
                }
              }
            }
          }
        } else {
          // Sliding pieces: Bishop, Rook, Queen
          const offs = pt === BISHOP ? BISHOP_OFFSETS : (pt === ROOK ? ROOK_OFFSETS : QUEEN_OFFSETS);
          for (let i = 0; i < offs.length; i++) {
            const off = offs[i];
            let to = sq + off;
            while (!(to & 0x88)) {
              const t = b[to];
              if (t === EMPTY) {
                if (!capturesOnly) moves.push(encodeMove(sq, to));
              } else {
                if (isThem(t)) moves.push(encodeMove(sq, to, t));
                break;
              }
              to += off;
            }
          }
        }
      }
    }
    return moves;
  }

  makeMove(m) {
    const from = moveFrom(m);
    const to = moveTo(m);
    const cap = moveCap(m);
    const promo = movePromo(m);
    const flag = moveFlag(m);
    const b = this.board;
    const p = b[from];
    const us = this.turn;

    this.history.push({
      move: m,
      castling: this.castling,
      epSq: this.epSq,
      halfmove: this.halfmove,
      hashHi: this.hashHi,
      hashLo: this.hashLo
    });

    let hi = this.hashHi;
    let lo = this.hashLo;

    // Remove old castle & ep from hash
    hi ^= ZOBRIST_CASTLE_HI[this.castling];
    lo ^= ZOBRIST_CASTLE_LO[this.castling];
    if (this.epSq !== -1) {
      const ef = this.epSq & 7;
      hi ^= ZOBRIST_EP_HI[ef];
      lo ^= ZOBRIST_EP_LO[ef];
    }

    // Move piece
    b[from] = EMPTY;
    hi ^= ZOBRIST_PIECE_HI[(p << 7) | from];
    lo ^= ZOBRIST_PIECE_LO[(p << 7) | from];

    if (flag === FLAG_EP) {
      const epCapSq = us === WHITE ? to + 16 : to - 16;
      const epP = b[epCapSq];
      b[epCapSq] = EMPTY;
      hi ^= ZOBRIST_PIECE_HI[(epP << 7) | epCapSq];
      lo ^= ZOBRIST_PIECE_LO[(epP << 7) | epCapSq];
    } else if (cap) {
      hi ^= ZOBRIST_PIECE_HI[(cap << 7) | to];
      lo ^= ZOBRIST_PIECE_LO[(cap << 7) | to];
    }

    const placed = promo || p;
    b[to] = placed;
    hi ^= ZOBRIST_PIECE_HI[(placed << 7) | to];
    lo ^= ZOBRIST_PIECE_LO[(placed << 7) | to];

    if ((p & 7) === KING) {
      this.kingSq[us] = to;
      if (flag === FLAG_CASTLE) {
        let rFrom, rTo;
        if (to === 0x76) { rFrom = 0x77; rTo = 0x75; }
        else if (to === 0x72) { rFrom = 0x70; rTo = 0x73; }
        else if (to === 0x06) { rFrom = 0x07; rTo = 0x05; }
        else { rFrom = 0x00; rTo = 0x03; }
        const rk = b[rFrom];
        b[rFrom] = EMPTY;
        b[rTo] = rk;
        hi ^= ZOBRIST_PIECE_HI[(rk << 7) | rFrom] ^ ZOBRIST_PIECE_HI[(rk << 7) | rTo];
        lo ^= ZOBRIST_PIECE_LO[(rk << 7) | rFrom] ^ ZOBRIST_PIECE_LO[(rk << 7) | rTo];
      }
    }

    this.castling &= CASTLE_MASK[from] & CASTLE_MASK[to];
    hi ^= ZOBRIST_CASTLE_HI[this.castling];
    lo ^= ZOBRIST_CASTLE_LO[this.castling];

    if (flag === FLAG_DOUBLE_PAWN) {
      this.epSq = (from + to) >>> 1;
      const ef = this.epSq & 7;
      hi ^= ZOBRIST_EP_HI[ef];
      lo ^= ZOBRIST_EP_LO[ef];
    } else {
      this.epSq = -1;
    }

    this.halfmove = (cap || (p & 7) === PAWN) ? 0 : this.halfmove + 1;
    if (us === BLACK) this.fullmove++;

    this.turn = us ^ 1;
    hi ^= ZOBRIST_SIDE_HI;
    lo ^= ZOBRIST_SIDE_LO;
    this.hashHi = hi >>> 0;
    this.hashLo = lo >>> 0;

    // Legality check: did our move leave our own king in check?
    if (this.isSquareAttacked(this.kingSq[us], this.turn)) {
      this.unmakeMove();
      return false;
    }
    return true;
  }

  unmakeMove() {
    const h = this.history.pop();
    if (!h) return;
    const m = h.move;
    const from = moveFrom(m);
    const to = moveTo(m);
    const cap = moveCap(m);
    const promo = movePromo(m);
    const flag = moveFlag(m);
    const b = this.board;

    this.turn ^= 1;
    const us = this.turn;
    if (us === BLACK) this.fullmove--;

    this.castling = h.castling;
    this.epSq = h.epSq;
    this.halfmove = h.halfmove;
    this.hashHi = h.hashHi;
    this.hashLo = h.hashLo;

    const moved = promo ? makePiece(us, PAWN) : b[to];
    b[from] = moved;
    b[to] = flag === FLAG_EP ? EMPTY : cap;

    if (flag === FLAG_EP) {
      const epCapSq = us === WHITE ? to + 16 : to - 16;
      b[epCapSq] = cap;
    } else if ((moved & 7) === KING) {
      this.kingSq[us] = from;
      if (flag === FLAG_CASTLE) {
        let rFrom, rTo;
        if (to === 0x76) { rFrom = 0x77; rTo = 0x75; }
        else if (to === 0x72) { rFrom = 0x70; rTo = 0x73; }
        else if (to === 0x06) { rFrom = 0x07; rTo = 0x05; }
        else { rFrom = 0x00; rTo = 0x03; }
        b[rFrom] = b[rTo];
        b[rTo] = EMPTY;
      }
    }
  }

  makeNullMove() {
    this.history.push({
      move: 0,
      castling: this.castling,
      epSq: this.epSq,
      halfmove: this.halfmove,
      hashHi: this.hashHi,
      hashLo: this.hashLo
    });
    let hi = this.hashHi ^ ZOBRIST_SIDE_HI;
    let lo = this.hashLo ^ ZOBRIST_SIDE_LO;
    if (this.epSq !== -1) {
      const ef = this.epSq & 7;
      hi ^= ZOBRIST_EP_HI[ef];
      lo ^= ZOBRIST_EP_LO[ef];
    }
    this.epSq = -1;
    this.turn ^= 1;
    this.hashHi = hi >>> 0;
    this.hashLo = lo >>> 0;
  }

  unmakeNullMove() {
    const h = this.history.pop();
    if (!h) return;
    this.turn ^= 1;
    this.castling = h.castling;
    this.epSq = h.epSq;
    this.halfmove = h.halfmove;
    this.hashHi = h.hashHi;
    this.hashLo = h.hashLo;
  }

  generateLegalMoves(capturesOnly = false) {
    const pseudo = this.generatePseudoMoves(capturesOnly);
    const legal = [];
    for (let i = 0; i < pseudo.length; i++) {
      const m = pseudo[i];
      if (this.makeMove(m)) {
        legal.push(m);
        this.unmakeMove();
      }
    }
    return legal;
  }

  isRepetition(countNeeded = 2) {
    const len = this.history.length;
    if (len < 4) return false;
    let reps = 0;
    const stop = Math.max(0, len - this.halfmove);
    for (let i = len - 2; i >= stop; i -= 2) {
      if (this.history[i].hashHi === this.hashHi && this.history[i].hashLo === this.hashLo) {
        reps++;
        if (reps >= countNeeded) return true;
      }
    }
    return false;
  }

  isInsufficientMaterial() {
    let wMinors = 0, bMinors = 0;
    const b = this.board;
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const p = b[(r << 4) | f];
        if (!p) continue;
        const pt = p & 7;
        if (pt === PAWN || pt === ROOK || pt === QUEEN) return false;
        if (pt === KNIGHT || pt === BISHOP) {
          if (p < 8) wMinors++; else bMinors++;
        }
      }
    }
    return wMinors <= 1 && bMinors <= 1 && (wMinors + bMinors <= 1);
  }

  getGameStatus() {
    const legal = this.generateLegalMoves();
    if (legal.length === 0) {
      if (this.inCheck()) {
        return { over: true, result: this.turn === WHITE ? '0-1' : '1-0', reason: 'Checkmate' };
      }
      return { over: true, result: '1/2-1/2', reason: 'Stalemate' };
    }
    if (this.halfmove >= 100) return { over: true, result: '1/2-1/2', reason: '50-Move Rule' };
    if (this.isRepetition(2)) return { over: true, result: '1/2-1/2', reason: 'Threefold Repetition' };
    if (this.isInsufficientMaterial()) return { over: true, result: '1/2-1/2', reason: 'Insufficient Material' };
    return { over: false, result: '*', reason: '' };
  }

  moveToSan(m, legalMoves = null) {
    const from = moveFrom(m);
    const to = moveTo(m);
    const cap = moveCap(m);
    const promo = movePromo(m);
    const flag = moveFlag(m);
    const p = this.board[from];
    const pt = p & 7;

    let san = '';
    if (flag === FLAG_CASTLE) {
      san = (to & 7) === 6 ? 'O-O' : 'O-O-O';
    } else {
      const letters = ['', '', 'N', 'B', 'R', 'Q', 'K'];
      if (pt === PAWN) {
        if (cap) san += 'abcdefgh'[from & 7] + 'x';
        san += sqToAlgebraic(to);
        if (promo) san += '=' + letters[promo & 7];
      } else {
        san += letters[pt];
        // Disambiguation
        const all = legalMoves || this.generateLegalMoves();
        let sameFile = false, sameRank = false, ambig = false;
        for (let i = 0; i < all.length; i++) {
          const om = all[i];
          if (om === m) continue;
          if (moveTo(om) === to && this.board[moveFrom(om)] === p) {
            ambig = true;
            if ((moveFrom(om) & 7) === (from & 7)) sameFile = true;
            if ((moveFrom(om) >>> 4) === (from >>> 4)) sameRank = true;
          }
        }
        if (ambig) {
          if (!sameFile) san += 'abcdefgh'[from & 7];
          else if (!sameRank) san += (8 - (from >>> 4));
          else san += sqToAlgebraic(from);
        }
        if (cap) san += 'x';
        san += sqToAlgebraic(to);
      }
    }
    // Check / Checkmate suffix
    if (this.makeMove(m)) {
      if (this.inCheck()) {
        const replies = this.generateLegalMoves();
        san += replies.length === 0 ? '#' : '+';
      }
      this.unmakeMove();
    }
    return san;
  }

  findMoveByUci(uci) {
    const legal = this.generateLegalMoves();
    for (let i = 0; i < legal.length; i++) {
      if (moveToUci(legal[i]) === uci) return legal[i];
    }
    return 0;
  }
}
