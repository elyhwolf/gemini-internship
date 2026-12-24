/* ============================================================================
   CHESS-2253 — INTERACTIVE TOURNAMENT UI & WEB WORKER CONTROLLER
   ============================================================================ */

import {
  BISHOP, BLACK, ChessBoard, KNIGHT, PAWN, QUEEN, ROOK, START_FEN, WHITE,
  WP, WN, WB, WR, WQ, WK, BP, BN, BB, BR, BQ, BK,
  makePiece, moveCap, moveFlag, moveFrom, movePromo, moveTo, moveToUci, pieceType,
  FLAG_CASTLE
} from './engine.js?v=1';

// Clean inline SVG Staunton piece glyphs (Wikipedia/Cburnett style)
const PIECE_SVGS = {
  [WP]: `<svg viewBox="0 0 45 45"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#fff" stroke="#18181b" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  [WN]: `<svg viewBox="0 0 45 45"><g fill="#fff" stroke="#18181b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/><circle cx="15" cy="15.5" r="1" fill="#18181b"/></g></svg>`,
  [WB]: `<svg viewBox="0 0 45 45"><g fill="#fff" stroke="#18181b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none"/></g></svg>`,
  [WR]: `<svg viewBox="0 0 45 45"><g fill="#fff" stroke="#18181b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none"/></g></svg>`,
  [WQ]: `<svg viewBox="0 0 45 45"><g fill="#fff" stroke="#18181b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.5"/><circle cx="14" cy="9" r="2.5"/><circle cx="22.5" cy="8" r="2.5"/><circle cx="31" cy="9" r="2.5"/><circle cx="39" cy="12" r="2.5"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/></g></svg>`,
  [WK]: `<svg viewBox="0 0 45 45"><g fill="#fff" stroke="#18181b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" fill="none"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/><path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" fill="none"/></g></svg>`,
  [BP]: `<svg viewBox="0 0 45 45"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#18181b" stroke="#09090b" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  [BN]: `<svg viewBox="0 0 45 45"><g fill="#18181b" stroke="#09090b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/><circle cx="15" cy="15.5" r="1.2" fill="#e2e8f0" stroke="none"/><path d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z" fill="#e2e8f0" stroke="none" opacity="0.25"/></g></svg>`,
  [BB]: `<svg viewBox="0 0 45 45"><g fill="#18181b" stroke="#09090b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none" stroke="#e2e8f0"/></g></svg>`,
  [BR]: `<svg viewBox="0 0 45 45"><g fill="#18181b" stroke="#09090b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12.5 32l1.5-2.5h17l1.5 2.5h-20zM12 36v-4h21v4H12z"/><path d="M14 29.5v-13h17v13H14z"/><path d="M14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z"/><path d="M12 35.5h21M13 31.5h19M14 29.5h17M14 16.5h17M11 14h23" fill="none" stroke="#e2e8f0" stroke-width="1.1"/></g></svg>`,
  [BQ]: `<svg viewBox="0 0 45 45"><g fill="#18181b" stroke="#09090b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.5"/><circle cx="14" cy="9" r="2.5"/><circle cx="22.5" cy="8" r="2.5"/><circle cx="31" cy="9" r="2.5"/><circle cx="39" cy="12" r="2.5"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path d="M11 30c3.5-1 19.5-1 23 0M12 33.5c6-1 15-1 21 0" fill="none" stroke="#e2e8f0" stroke-width="1.1"/></g></svg>`,
  [BK]: `<svg viewBox="0 0 45 45"><g fill="#18181b" stroke="#09090b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" fill="none" stroke="#18181b" stroke-width="1.8"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/><path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" fill="none" stroke="#e2e8f0" stroke-width="1.1"/></g></svg>`
};

// Lightweight Web Audio wooden piece sounds
let audioCtx = null;
function playSound(type) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    if (type === 'capture') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.085);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now); osc.stop(now + 0.095);
    } else if (type === 'check') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.14);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now); osc.stop(now + 0.16);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.055);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.start(now); osc.stop(now + 0.065);
    }
  } catch (_) {}
}

// App State
const board = new ChessBoard(START_FEN);
const worker = new Worker('/chess-2253/worker.js?v=1', { type: 'module' });

let playerColor = WHITE;
let flipped = false;
let selectedSq = -1;
let legalMoves = board.generateLegalMoves();
let moveLog = []; // { san, uci, from, to }
let hintMove = null;
let autoPlay = false;
let thinking = false;
let reqCounter = 0;
let activeReqId = 0;
let pendingHintReqId = 0;
let gameOver = false;

// Clocks (in ms)
let baseMs = 300000;
let incMs = 3000;
let clocks = [baseMs, baseMs];
let lastTick = performance.now();

// DOM refs
const boardEl = document.getElementById('chessboard');
const evalBarWhite = document.getElementById('evalBarWhite');
const evalLabelTop = document.getElementById('evalLabelTop');
const evalLabelBottom = document.getElementById('evalLabelBottom');
const metricEval = document.getElementById('metricEval');
const metricDepth = document.getElementById('metricDepth');
const metricNps = document.getElementById('metricNps');
const pvLine = document.getElementById('pvLine');
const engineStateEl = document.getElementById('engineState');
const moveListEl = document.getElementById('moveList');
const moveCountEl = document.getElementById('moveCount');
const statusBanner = document.getElementById('statusBanner');
const statusTitle = document.getElementById('statusTitle');
const statusSub = document.getElementById('statusSub');
const promoDialog = document.getElementById('promoDialog');
const promoChoices = document.getElementById('promoChoices');

function formatClock(ms) {
  if (baseMs === 0) return '∞';
  const clamped = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function updatePlayerStrips() {
  const topColor = flipped ? WHITE : BLACK;
  const botColor = flipped ? BLACK : WHITE;
  const topIsEng = autoPlay || topColor !== playerColor;
  const botIsEng = autoPlay || botColor !== playerColor;

  document.getElementById('topAvatar').textContent = topIsEng ? 'NM' : 'YOU';
  document.getElementById('topAvatar').classList.toggle('is-engine', topIsEng);
  document.getElementById('topName').innerHTML = topIsEng
    ? 'Engine 2253 <span class="tag">2253</span>'
    : 'Player';

  document.getElementById('bottomAvatar').textContent = botIsEng ? 'NM' : 'YOU';
  document.getElementById('bottomAvatar').classList.toggle('is-engine', botIsEng);
  document.getElementById('bottomName').innerHTML = botIsEng
    ? 'Engine 2253 <span class="tag">2253</span>'
    : 'Player';

  // Captured pieces material diff
  const counts = { [WP]: 0, [WN]: 0, [WB]: 0, [WR]: 0, [WQ]: 0, [BP]: 0, [BN]: 0, [BB]: 0, [BR]: 0, [BQ]: 0 };
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const p = board.board[(r << 4) | f];
      if (p in counts) counts[p]++;
    }
  }
  const wMat = counts[WP] + counts[WN] * 3 + counts[WB] * 3 + counts[WR] * 5 + counts[WQ] * 9;
  const bMat = counts[BP] + counts[BN] * 3 + counts[BB] * 3 + counts[BR] * 5 + counts[BQ] * 9;
  const diff = wMat - bMat;

  const topCap = document.getElementById('topCaptured');
  const botCap = document.getElementById('bottomCaptured');
  topCap.textContent = (topColor === WHITE && diff > 0) ? `+${diff}` : ((topColor === BLACK && diff < 0) ? `+${-diff}` : '');
  botCap.textContent = (botColor === WHITE && diff > 0) ? `+${diff}` : ((botColor === BLACK && diff < 0) ? `+${-diff}` : '');

  const topClockEl = document.getElementById('topClock');
  const botClockEl = document.getElementById('bottomClock');
  topClockEl.textContent = formatClock(clocks[topColor]);
  botClockEl.textContent = formatClock(clocks[botColor]);
  topClockEl.classList.toggle('is-active', !gameOver && board.turn === topColor);
  botClockEl.classList.toggle('is-active', !gameOver && board.turn === botColor);
  topClockEl.classList.toggle('is-low', baseMs > 0 && clocks[topColor] < 30000);
  botClockEl.classList.toggle('is-low', baseMs > 0 && clocks[botColor] < 30000);
}

function updateEvalBar(scoreCp) {
  let label = '0.0';
  let whitePct = 50;
  if (Math.abs(scoreCp) > 28000) {
    const plies = 29000 - Math.abs(scoreCp);
    const movesToMate = Math.max(1, Math.ceil(plies / 2));
    label = (scoreCp > 0 ? '+' : '-') + `M${movesToMate}`;
    whitePct = scoreCp > 0 ? 98 : 2;
  } else {
    const pawns = scoreCp / 100;
    label = (pawns >= 0 ? '+' : '') + pawns.toFixed(1);
    whitePct = Math.max(4, Math.min(96, 50 + (50 * (2 / (1 + Math.exp(-0.004 * scoreCp)) - 1))));
  }
  evalBarWhite.style.height = `${whitePct.toFixed(1)}%`;
  metricEval.textContent = label;
  if (whitePct >= 50) {
    evalLabelBottom.textContent = label;
    evalLabelTop.textContent = '';
  } else {
    evalLabelTop.textContent = label;
    evalLabelBottom.textContent = '';
  }
}

function renderMoveList() {
  moveCountEl.textContent = `${moveLog.length} ${moveLog.length === 1 ? 'ply' : 'plies'}`;
  let html = '';
  for (let i = 0; i < moveLog.length; i += 2) {
    const num = (i >> 1) + 1;
    const w = moveLog[i];
    const b = moveLog[i + 1];
    html += `<div class="move-num">${num}.</div>`;
    html += `<div class="move-cell${i === moveLog.length - 1 ? ' is-latest' : ''}">${w.san}</div>`;
    html += `<div class="move-cell${b && i + 1 === moveLog.length - 1 ? ' is-latest' : ''}">${b ? b.san : ''}</div>`;
  }
  moveListEl.innerHTML = html;
  moveListEl.scrollTop = moveListEl.scrollHeight;
}

function renderBoard() {
  boardEl.innerHTML = '';
  const last = moveLog.length ? moveLog[moveLog.length - 1] : null;
  const inCheckKing = board.inCheck() ? board.kingSq[board.turn] : -1;

  const targetMap = new Map();
  if (selectedSq !== -1) {
    for (const m of legalMoves) {
      if (moveFrom(m) === selectedSq) {
        const to = moveTo(m);
        if (!targetMap.has(to)) targetMap.set(to, []);
        targetMap.get(to).push(m);
      }
    }
  }

  for (let vr = 0; vr < 8; vr++) {
    for (let vf = 0; vf < 8; vf++) {
      const r = flipped ? 7 - vr : vr;
      const f = flipped ? 7 - vf : vf;
      const sq = (r << 4) | f;
      const isLight = (r + f) % 2 === 0;
      const div = document.createElement('div');
      div.className = `sq ${isLight ? 'is-light' : 'is-dark'}`;
      div.dataset.sq = String(sq);

      if (last && (last.from === sq || last.to === sq)) div.classList.add('is-last');
      if (hintMove && (hintMove.from === sq || hintMove.to === sq)) div.classList.add('is-hint');
      if (selectedSq === sq) div.classList.add('is-selected');
      if (inCheckKing === sq) div.classList.add('is-check');

      if (targetMap.has(sq)) {
        const hasCap = moveCap(targetMap.get(sq)[0]) !== 0;
        div.classList.add(hasCap ? 'is-legal-cap' : 'is-legal');
      }

      if (vf === 0) {
        const rc = document.createElement('span');
        rc.className = 'coord coord-rank';
        rc.textContent = String(8 - r);
        div.appendChild(rc);
      }
      if (vr === 7) {
        const fc = document.createElement('span');
        fc.className = 'coord coord-file';
        fc.textContent = 'abcdefgh'[f];
        div.appendChild(fc);
      }

      const p = board.board[sq];
      if (p) {
        const wrap = document.createElement('div');
        wrap.className = 'piece-svg';
        wrap.innerHTML = PIECE_SVGS[p];
        div.appendChild(wrap);
      }
      boardEl.appendChild(div);
    }
  }
  updatePlayerStrips();
}

function showGameOver(title, sub) {
  gameOver = true;
  thinking = false;
  engineStateEl.textContent = 'FINISHED';
  engineStateEl.classList.remove('is-thinking');
  statusTitle.textContent = title;
  statusSub.textContent = sub;
  statusBanner.hidden = false;
  updatePlayerStrips();
}

function executeMove(m) {
  const san = board.moveToSan(m, legalMoves);
  const from = moveFrom(m);
  const to = moveTo(m);
  const cap = moveCap(m);
  const uci = moveToUci(m);
  const mover = board.turn;

  board.makeMove(m);
  if (baseMs > 0 && moveLog.length >= 2) clocks[mover] += incMs;

  moveLog.push({ san, uci, from, to });
  selectedSq = -1;
  hintMove = null;
  legalMoves = board.generateLegalMoves();

  if (board.inCheck()) playSound('check');
  else if (cap) playSound('capture');
  else playSound('move');

  renderBoard();
  renderMoveList();

  const status = board.getGameStatus();
  if (status.over) {
    const winner = status.result === '1-0' ? 'White wins' : (status.result === '0-1' ? 'Black wins' : 'Draw');
    showGameOver(status.reason, `${status.result} · ${winner}`);
    return;
  }

  if (autoPlay || board.turn !== playerColor) {
    requestEngineMove();
  }
}

function requestEngineMove(isHint = false) {
  if (gameOver) return;
  reqCounter++;
  if (isHint) {
    pendingHintReqId = reqCounter;
  } else {
    activeReqId = reqCounter;
    thinking = true;
  }
  engineStateEl.textContent = isHint ? 'ANALYZING' : 'THINKING';
  engineStateEl.classList.add('is-thinking');

  // Dynamic time management: ~1.1s–1.6s per move for sharp ~2253 Elo play
  const timeMs = isHint ? 1200 : (baseMs > 0 ? Math.min(1650, Math.max(450, clocks[board.turn] / 36)) : 1400);
  worker.postMessage({
    type: 'search',
    reqId: reqCounter,
    fen: board.toFen(),
    uciHistory: moveLog.map((x) => x.uci),
    timeMs
  });
}

worker.onmessage = (e) => {
  const msg = e.data;
  if (msg.type === 'info') {
    updateEvalBar(msg.score);
    metricDepth.textContent = String(msg.depth);
    metricNps.textContent = msg.nps >= 1000 ? `${Math.round(msg.nps / 1000)}k` : String(msg.nps);
    if (msg.pv?.length) pvLine.textContent = `PV: ${msg.pv.join(' ')}`;
  } else if (msg.type === 'bestmove') {
    engineStateEl.textContent = 'READY';
    engineStateEl.classList.remove('is-thinking');
    if (msg.reqId === pendingHintReqId && msg.uci) {
      const m = board.findMoveByUci(msg.uci);
      if (m) {
        hintMove = { from: moveFrom(m), to: moveTo(m) };
        pvLine.textContent = `2253 Hint: ${msg.san} (${msg.pv.join(' ')})`;
        renderBoard();
      }
      return;
    }
    if (msg.reqId !== activeReqId || gameOver) return;
    thinking = false;
    updateEvalBar(msg.score);
    metricDepth.textContent = msg.book ? 'BOOK' : String(msg.depth);
    if (msg.nps) metricNps.textContent = msg.nps >= 1000 ? `${Math.round(msg.nps / 1000)}k` : String(msg.nps);
    pvLine.textContent = msg.book ? `Book: ${msg.san}` : `PV: ${msg.pv.join(' ')}`;
    if (msg.uci) {
      const m = board.findMoveByUci(msg.uci);
      if (m) executeMove(m);
    }
  }
};

function promptPromotion(choices) {
  promoChoices.innerHTML = '';
  const color = board.turn;
  const order = [QUEEN, ROOK, BISHOP, KNIGHT];
  for (const pt of order) {
    const m = choices.find((x) => pieceType(movePromo(x)) === pt);
    if (!m) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'promo-btn';
    btn.innerHTML = `<div class="piece-svg">${PIECE_SVGS[makePiece(color, pt)]}</div>`;
    btn.addEventListener('click', () => {
      promoDialog.close();
      executeMove(m);
    });
    promoChoices.appendChild(btn);
  }
  promoDialog.showModal();
}

function tryUserMove(fromSq, toSq) {
  const matches = legalMoves.filter((m) => moveFrom(m) === fromSq && moveTo(m) === toSq);
  if (matches.length === 0) return false;
  if (matches.length > 1) {
    promptPromotion(matches);
  } else {
    executeMove(matches[0]);
  }
  return true;
}

// Pointer Drag-and-Drop + Click-to-Move
let dragState = null;

function sqFromClientPoint(x, y) {
  const rect = boardEl.getBoundingClientRect();
  if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return -1;
  const vf = Math.floor(((x - rect.left) / rect.width) * 8);
  const vr = Math.floor(((y - rect.top) / rect.height) * 8);
  const r = flipped ? 7 - vr : vr;
  const f = flipped ? 7 - vf : vf;
  return (r << 4) | f;
}

boardEl.addEventListener('pointerdown', (e) => {
  if (gameOver || thinking || autoPlay || board.turn !== playerColor) return;
  const sq = sqFromClientPoint(e.clientX, e.clientY);
  if (sq === -1) return;

  // If clicking a legal destination of already-selected piece, move immediately
  if (selectedSq !== -1 && tryUserMove(selectedSq, sq)) return;

  const p = board.board[sq];
  const isOurs = p !== 0 && (playerColor === WHITE ? p < 8 : p >= 8);
  if (!isOurs) {
    selectedSq = -1;
    renderBoard();
    return;
  }

  selectedSq = sq;
  renderBoard();

  const ghost = document.createElement('div');
  ghost.className = 'drag-ghost';
  ghost.innerHTML = PIECE_SVGS[p];
  ghost.style.left = `${e.clientX}px`;
  ghost.style.top = `${e.clientY}px`;
  document.body.appendChild(ghost);
  dragState = { fromSq: sq, ghost, startX: e.clientX, startY: e.clientY, moved: false };
});

window.addEventListener('pointermove', (e) => {
  if (!dragState) return;
  if (Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) > 6) {
    dragState.moved = true;
  }
  dragState.ghost.style.left = `${e.clientX}px`;
  dragState.ghost.style.top = `${e.clientY}px`;
});

window.addEventListener('pointerup', (e) => {
  if (!dragState) return;
  const { fromSq, ghost, moved } = dragState;
  ghost.remove();
  dragState = null;
  if (moved) {
    const toSq = sqFromClientPoint(e.clientX, e.clientY);
    if (toSq !== -1 && toSq !== fromSq) {
      tryUserMove(fromSq, toSq);
    }
  }
});

function startNewGame() {
  activeReqId = ++reqCounter;
  pendingHintReqId = 0;
  thinking = false;
  gameOver = false;
  selectedSq = -1;
  hintMove = null;
  moveLog = [];
  statusBanner.hidden = true;

  playerColor = document.getElementById('sideSelect').value === 'b' ? BLACK : WHITE;
  flipped = playerColor === BLACK;
  const [bSec, iSec] = document.getElementById('clockSelect').value.split(':').map(Number);
  baseMs = bSec * 1000;
  incMs = iSec * 1000;
  clocks = [baseMs, baseMs];
  lastTick = performance.now();

  board.loadFen(START_FEN);
  legalMoves = board.generateLegalMoves();
  worker.postMessage({ type: 'clear' });

  updateEvalBar(0);
  metricDepth.textContent = '—';
  metricNps.textContent = '—';
  pvLine.textContent = 'Opening book ready · Make a move to begin.';
  engineStateEl.textContent = 'READY';
  engineStateEl.classList.remove('is-thinking');

  renderBoard();
  renderMoveList();

  if (autoPlay || board.turn !== playerColor) {
    requestEngineMove();
  }
}

// Toolbar buttons
document.getElementById('newGameBtn').addEventListener('click', startNewGame);
document.getElementById('sideSelect').addEventListener('change', startNewGame);
document.getElementById('clockSelect').addEventListener('change', startNewGame);

document.getElementById('flipBtn').addEventListener('click', () => {
  flipped = !flipped;
  renderBoard();
});

document.getElementById('hintBtn').addEventListener('click', () => {
  if (!gameOver && !thinking) requestEngineMove(true);
});

document.getElementById('undoBtn').addEventListener('click', () => {
  if (moveLog.length === 0) return;
  activeReqId = ++reqCounter;
  thinking = false;
  gameOver = false;
  statusBanner.hidden = true;
  // Undo back to player's turn (usually 2 plies)
  const plies = (!autoPlay && board.turn === playerColor && moveLog.length >= 2) ? 2 : 1;
  for (let i = 0; i < plies && moveLog.length > 0; i++) {
    board.unmakeMove();
    moveLog.pop();
  }
  selectedSq = -1;
  hintMove = null;
  legalMoves = board.generateLegalMoves();
  renderBoard();
  renderMoveList();
});

document.getElementById('autoPlayBtn').addEventListener('click', (e) => {
  autoPlay = !autoPlay;
  e.currentTarget.classList.toggle('is-active', autoPlay);
  e.currentTarget.textContent = autoPlay ? 'Stop Auto-Play' : '2253 vs 2253';
  updatePlayerStrips();
  if (autoPlay && !thinking && !gameOver) requestEngineMove();
});

document.getElementById('copyPgnBtn').addEventListener('click', async (e) => {
  let pgn = '';
  for (let i = 0; i < moveLog.length; i += 2) {
    pgn += `${(i >> 1) + 1}. ${moveLog[i].san}`;
    if (moveLog[i + 1]) pgn += ` ${moveLog[i + 1].san} `;
  }
  try {
    await navigator.clipboard.writeText(pgn.trim() || '*');
    const btn = e.currentTarget;
    btn.textContent = 'Copied PGN';
    setTimeout(() => { btn.textContent = 'Copy PGN'; }, 1400);
  } catch (_) {}
});

document.getElementById('copyFenBtn').addEventListener('click', async (e) => {
  try {
    await navigator.clipboard.writeText(board.toFen());
    const btn = e.currentTarget;
    btn.textContent = 'Copied FEN';
    setTimeout(() => { btn.textContent = 'Copy FEN'; }, 1400);
  } catch (_) {}
});

// Live Clock Loop
setInterval(() => {
  const now = performance.now();
  const dt = now - lastTick;
  lastTick = now;
  if (gameOver || baseMs === 0 || moveLog.length === 0) return;
  clocks[board.turn] -= dt;
  if (clocks[board.turn] <= 0) {
    clocks[board.turn] = 0;
    const winner = board.turn === WHITE ? 'Black wins on time' : 'White wins on time';
    showGameOver('Time Out', `${board.turn === WHITE ? '0-1' : '1-0'} · ${winner}`);
    return;
  }
  updatePlayerStrips();
}, 150);

// Init
renderBoard();
renderMoveList();
