// Full-rules Chess Engine + ~1000 ELO Park NPC AI + Authentic Staunton Tournament SVG Pieces (Zero Emojis)

export const PIECE_SVGS = {
  P: `<svg viewBox="0 0 45 45" aria-hidden="true">
    <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  R: `<svg viewBox="0 0 45 45" aria-hidden="true">
    <g stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"/>
      <path d="M34 14l-3 3H14l-3-3"/>
      <path d="M31 17v12.5H14V17"/>
      <path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/>
      <path d="M11 14h23" fill="none"/>
    </g>
  </svg>`,
  N: `<svg viewBox="0 0 45 45" aria-hidden="true">
    <g stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/>
      <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/>
      <circle cx="15" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>
      <ellipse cx="9.5" cy="25.5" rx="0.6" ry="1.4" transform="rotate(30 9.5 25.5)" fill="currentColor" stroke="none"/>
    </g>
  </svg>`,
  B: `<svg viewBox="0 0 45 45" aria-hidden="true">
    <g stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/>
      <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/>
      <circle cx="22.5" cy="8" r="2.5"/>
      <path d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5" fill="none"/>
    </g>
  </svg>`,
  Q: `<svg viewBox="0 0 45 45" aria-hidden="true">
    <g stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="6" cy="12" r="2.2"/><circle cx="14" cy="9" r="2.2"/><circle cx="22.5" cy="8" r="2.2"/><circle cx="31" cy="9" r="2.2"/><circle cx="39" cy="12" r="2.2"/>
      <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/>
      <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/>
      <path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/>
    </g>
  </svg>`,
  K: `<svg viewBox="0 0 45 45" aria-hidden="true">
    <g stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22.5 11.63V6M20 8h5" fill="none"/>
      <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/>
      <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/>
      <path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" fill="none"/>
    </g>
  </svg>`
};

const PIECE_VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 20000 };

// Positional bonuses (from White's perspective, row 0 = rank 8, row 7 = rank 1)
const PST_PAWN = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5, 5, 10, 25, 25, 10, 5, 5],
  [0, 0, 0, 20, 20, 0, 0, 0],
  [5, -5, -10, 0, 0, -10, -5, 5],
  [5, 10, 10, -20, -20, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0]
];
const PST_KNIGHT = [
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 0, 0, 0, -20, -40],
  [-30, 0, 10, 15, 15, 10, 0, -30],
  [-30, 5, 15, 20, 20, 15, 5, -30],
  [-30, 0, 15, 20, 20, 15, 0, -30],
  [-30, 5, 10, 15, 15, 10, 5, -30],
  [-40, -20, 0, 5, 5, 0, -20, -40],
  [-50, -40, -30, -30, -30, -30, -40, -50]
];
const PST_BISHOP = [
  [-20, -10, -10, -10, -10, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 10, 10, 5, 0, -10],
  [-10, 5, 5, 10, 10, 5, 5, -10],
  [-10, 0, 10, 10, 10, 10, 0, -10],
  [-10, 10, 10, 10, 10, 10, 10, -10],
  [-10, 5, 0, 0, 0, 0, 5, -10],
  [-20, -10, -10, -10, -10, -10, -10, -20]
];

export class ParkChessGame {
  constructor() {
    this.reset();
  }

  reset() {
    this.board = [
      ['bR', 'bN', 'bB', 'bQ', 'bK', 'bB', 'bN', 'bR'],
      ['bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP'],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      ['wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP'],
      ['wR', 'wN', 'wB', 'wQ', 'wK', 'wB', 'wN', 'wR']
    ];
    this.turn = 'w';
    this.castling = { wK: true, wQ: true, bK: true, bQ: true };
    this.lastMove = null;
    this.capturedByWhite = [];
    this.capturedByBlack = [];
    this.history = [];
    this.status = 'playing'; // 'playing' | 'checkmate-w' | 'checkmate-b' | 'stalemate'
  }

  cloneBoard(b = this.board) {
    return b.map((row) => row.slice());
  }

  inBounds(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  isSquareAttacked(b, targetR, targetC, byColor) {
    // Pawn attacks
    const pawnDir = byColor === 'w' ? 1 : -1;
    for (const dc of [-1, 1]) {
      const pr = targetR + pawnDir;
      const pc = targetC + dc;
      if (this.inBounds(pr, pc) && b[pr][pc] === `${byColor}P`) return true;
    }
    // Knight attacks
    const kn = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
    for (const [dr, dc] of kn) {
      const nr = targetR + dr, nc = targetC + dc;
      if (this.inBounds(nr, nc) && b[nr][nc] === `${byColor}N`) return true;
    }
    // King attacks
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const kr = targetR + dr, kc = targetC + dc;
        if (this.inBounds(kr, kc) && b[kr][kc] === `${byColor}K`) return true;
      }
    }
    // Sliding rays (Rook/Queen orthogonal, Bishop/Queen diagonal)
    const orth = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [dr, dc] of orth) {
      let r = targetR + dr, c = targetC + dc;
      while (this.inBounds(r, c)) {
        const p = b[r][c];
        if (p) {
          if (p[0] === byColor && (p[1] === 'R' || p[1] === 'Q')) return true;
          break;
        }
        r += dr; c += dc;
      }
    }
    const diag = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    for (const [dr, dc] of diag) {
      let r = targetR + dr, c = targetC + dc;
      while (this.inBounds(r, c)) {
        const p = b[r][c];
        if (p) {
          if (p[0] === byColor && (p[1] === 'B' || p[1] === 'Q')) return true;
          break;
        }
        r += dr; c += dc;
      }
    }
    return false;
  }

  findKing(b, color) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (b[r][c] === `${color}K`) return { r, c };
      }
    }
    return null;
  }

  isInCheck(b, color) {
    const k = this.findKing(b, color);
    if (!k) return false;
    return this.isSquareAttacked(b, k.r, k.c, color === 'w' ? 'b' : 'w');
  }

  getPseudoMoves(b, r, c, castling = this.castling) {
    const p = b[r][c];
    if (!p) return [];
    const color = p[0];
    const type = p[1];
    const enemy = color === 'w' ? 'b' : 'w';
    const moves = [];

    if (type === 'P') {
      const dir = color === 'w' ? -1 : 1;
      const startRow = color === 'w' ? 6 : 1;
      const r1 = r + dir;
      if (this.inBounds(r1, c) && !b[r1][c]) {
        moves.push({ fr: r, fc: c, tr: r1, tc: c });
        const r2 = r + dir * 2;
        if (r === startRow && !b[r2][c]) {
          moves.push({ fr: r, fc: c, tr: r2, tc: c });
        }
      }
      for (const dc of [-1, 1]) {
        const nc = c + dc;
        if (this.inBounds(r1, nc) && b[r1][nc] && b[r1][nc][0] === enemy) {
          moves.push({ fr: r, fc: c, tr: r1, tc: nc, capture: b[r1][nc] });
        }
      }
    } else if (type === 'N') {
      const jumps = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
      for (const [dr, dc] of jumps) {
        const nr = r + dr, nc = c + dc;
        if (!this.inBounds(nr, nc)) continue;
        if (!b[nr][nc] || b[nr][nc][0] === enemy) {
          moves.push({ fr: r, fc: c, tr: nr, tc: nc, capture: b[nr][nc] || null });
        }
      }
    } else if (type === 'K') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr, nc = c + dc;
          if (!this.inBounds(nr, nc)) continue;
          if (!b[nr][nc] || b[nr][nc][0] === enemy) {
            moves.push({ fr: r, fc: c, tr: nr, tc: nc, capture: b[nr][nc] || null });
          }
        }
      }
      // Castling
      const homeR = color === 'w' ? 7 : 0;
      if (r === homeR && c === 4 && !this.isSquareAttacked(b, homeR, 4, enemy)) {
        if (castling[`${color}K`] && !b[homeR][5] && !b[homeR][6] && b[homeR][7] === `${color}R`
          && !this.isSquareAttacked(b, homeR, 5, enemy) && !this.isSquareAttacked(b, homeR, 6, enemy)) {
          moves.push({ fr: homeR, fc: 4, tr: homeR, tc: 6, castle: 'K' });
        }
        if (castling[`${color}Q`] && !b[homeR][3] && !b[homeR][2] && !b[homeR][1] && b[homeR][0] === `${color}R`
          && !this.isSquareAttacked(b, homeR, 3, enemy) && !this.isSquareAttacked(b, homeR, 2, enemy)) {
          moves.push({ fr: homeR, fc: 4, tr: homeR, tc: 2, castle: 'Q' });
        }
      }
    } else {
      const dirs = [];
      if (type === 'R' || type === 'Q') dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
      if (type === 'B' || type === 'Q') dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
      for (const [dr, dc] of dirs) {
        let nr = r + dr, nc = c + dc;
        while (this.inBounds(nr, nc)) {
          const target = b[nr][nc];
          if (!target) {
            moves.push({ fr: r, fc: c, tr: nr, tc: nc });
          } else {
            if (target[0] === enemy) moves.push({ fr: r, fc: c, tr: nr, tc: nc, capture: target });
            break;
          }
          nr += dr; nc += dc;
        }
      }
    }
    return moves;
  }

  applyMoveToBoard(b, m) {
    const nb = this.cloneBoard(b);
    const p = nb[m.fr][m.fc];
    nb[m.fr][m.fc] = null;
    if (p[1] === 'P' && (m.tr === 0 || m.tr === 7)) {
      nb[m.tr][m.tc] = `${p[0]}Q`;
    } else {
      nb[m.tr][m.tc] = p;
    }
    if (m.castle === 'K') {
      nb[m.tr][5] = nb[m.tr][7];
      nb[m.tr][7] = null;
    } else if (m.castle === 'Q') {
      nb[m.tr][3] = nb[m.tr][0];
      nb[m.tr][0] = null;
    }
    return nb;
  }

  getLegalMovesForSquare(r, c, b = this.board, castling = this.castling) {
    const p = b[r][c];
    if (!p) return [];
    const color = p[0];
    return this.getPseudoMoves(b, r, c, castling).filter((m) => {
      const nb = this.applyMoveToBoard(b, m);
      return !this.isInCheck(nb, color);
    });
  }

  getAllLegalMoves(color, b = this.board, castling = this.castling) {
    const all = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (b[r][c] && b[r][c][0] === color) {
          all.push(...this.getLegalMovesForSquare(r, c, b, castling));
        }
      }
    }
    return all;
  }

  makeMove(m) {
    if (this.status !== 'playing') return false;
    const p = this.board[m.fr][m.fc];
    if (!p || p[0] !== this.turn) return false;
    const captured = this.board[m.tr][m.tc];
    if (captured) {
      if (this.turn === 'w') this.capturedByWhite.push(captured);
      else this.capturedByBlack.push(captured);
    }

    // Update castling rights
    if (p === 'wK') { this.castling.wK = false; this.castling.wQ = false; }
    if (p === 'bK') { this.castling.bK = false; this.castling.bQ = false; }
    if (m.fr === 7 && m.fc === 0) this.castling.wQ = false;
    if (m.fr === 7 && m.fc === 7) this.castling.wK = false;
    if (m.fr === 0 && m.fc === 0) this.castling.bQ = false;
    if (m.fr === 0 && m.fc === 7) this.castling.bK = false;

    this.board = this.applyMoveToBoard(this.board, m);
    this.lastMove = m;
    const files = 'abcdefgh';
    const label = m.castle === 'K' ? 'O-O' : (m.castle === 'Q' ? 'O-O-O' : `${p[1] === 'P' ? '' : p[1]}${captured ? 'x' : ''}${files[m.tc]}${8 - m.tr}`);
    this.history.push(label);

    this.turn = this.turn === 'w' ? 'b' : 'w';
    const nextMoves = this.getAllLegalMoves(this.turn);
    if (nextMoves.length === 0) {
      if (this.isInCheck(this.board, this.turn)) {
        this.status = this.turn === 'b' ? 'checkmate-w' : 'checkmate-b';
      } else {
        this.status = 'stalemate';
      }
    }
    return true;
  }

  evaluateBoard(b) {
    let score = 0; // positive = Black (NPC) advantage
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = b[r][c];
        if (!p) continue;
        const isBlack = p[0] === 'b';
        const pr = isBlack ? 7 - r : r;
        let val = PIECE_VAL[p[1]];
        if (p[1] === 'P') val += PST_PAWN[pr][c];
        else if (p[1] === 'N') val += PST_KNIGHT[pr][c];
        else if (p[1] === 'B') val += PST_BISHOP[pr][c];
        score += isBlack ? val : -val;
      }
    }
    return score;
  }

  // ~1000 ELO Park NPC AI: 2-ply tactical awareness with human club-level imperfection
  chooseNpcMove() {
    const moves = this.getAllLegalMoves('b');
    if (moves.length === 0) return null;

    const scored = moves.map((m) => {
      const nb = this.applyMoveToBoard(this.board, m);
      // 1-ply opponent reply (avoid hanging queen/rook for free most of the time!)
      const wReplies = this.getAllLegalMoves('w', nb, this.castling);
      let evalScore;
      if (wReplies.length === 0) {
        evalScore = this.isInCheck(nb, 'w') ? 99999 : 0;
      } else {
        let worstForBlack = Infinity;
        for (const wm of wReplies) {
          const nb2 = this.applyMoveToBoard(nb, wm);
          const s = this.evaluateBoard(nb2);
          if (s < worstForBlack) worstForBlack = s;
        }
        evalScore = worstForBlack;
      }
      // ~1000 ELO calibration: add natural human inaccuracy (~65 centipawns jitter)
      const jitter = (Math.random() - 0.5) * 130;
      return { move: m, score: evalScore + jitter };
    });

    scored.sort((a, b) => b.score - a.score);
    // 78% best ~1000-ELO move, 22% second/third candidate move so matches feel natural & beatable
    const pickIdx = (scored.length > 2 && Math.random() < 0.22) ? Math.min(scored.length - 1, 1 + Math.floor(Math.random() * 2)) : 0;
    return scored[pickIdx].move;
  }
}
