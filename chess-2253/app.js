/* ============================================================================
   CHESSMASTER 2253 ACADEMY — CHESS.COM-STYLE DRILLS, OPENINGS & LESSONS UI
   ============================================================================ */

import {
  BISHOP, BLACK, ChessBoard, KNIGHT, QUEEN, ROOK, START_FEN, WHITE,
  WP, WN, WB, WR, WQ, WK, BP, BN, BB, BR, BQ, BK,
  algebraicToSq, makePiece, moveCap, moveFrom, movePromo, moveTo, moveToUci, pieceType
} from './engine.js?v=1';
import { DRILL_PUZZLES, ENDGAME_DRILLS, LESSONS, OPENINGS } from './curriculum.js?v=1';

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

// Web Audio crisp Chess.com-style sounds
let audioCtx = null;
function playSfx(type) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.connect(g); g.connect(audioCtx.destination);
    if (type === 'correct') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523, now);
      osc.frequency.setValueAtTime(659, now + 0.07);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now); osc.stop(now + 0.23);
    } else if (type === 'wrong') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.linearRampToValueAtTime(115, now + 0.16);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now); osc.stop(now + 0.19);
    } else if (type === 'capture') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.08);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now); osc.stop(now + 0.095);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(250, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.05);
      g.gain.setValueAtTime(0.15, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.start(now); osc.stop(now + 0.06);
    }
  } catch (_) {}
}

// Persistent Progress
const STORAGE_KEY = 'chess2253_academy_v1';
const progress = (() => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      rating: raw.rating || 1450,
      streak: raw.streak || 0,
      completed: new Set(Array.isArray(raw.completed) ? raw.completed : [])
    };
  } catch (_) {
    return { rating: 1450, streak: 0, completed: new Set() };
  }
})();

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      rating: progress.rating,
      streak: progress.streak,
      completed: [...progress.completed]
    }));
  } catch (_) {}
  const total = OPENINGS.length + DRILL_PUZZLES.length + ENDGAME_DRILLS.length + LESSONS.length;
  document.getElementById('statRating').textContent = String(progress.rating);
  document.getElementById('statStreak').textContent = String(progress.streak);
  document.getElementById('statDone').textContent = `${progress.completed.size} / ${total}`;
  document.getElementById('youRatingChip').textContent = String(progress.rating);
}

// Core Engine & Web Worker
const board = new ChessBoard(START_FEN);
const worker = new Worker('/chess-2253/worker.js?v=1', { type: 'module' });

let mode = 'openings'; // 'openings' | 'tactics' | 'endgames' | 'lessons' | 'play'
let activeIdx = 0;
let stepIdx = 0;
let playerColor = WHITE;
let flipped = false;
let selectedSq = -1;
let legalMoves = board.generateLegalMoves();
let moveLog = [];
let arrows = []; // [{ fromSq, toSq, color }]
let sqBadge = null; // { sq, symbol, cls }
let thinking = false;
let gameOver = false;
let reqId = 0;
let activeSearchId = 0;
let hintSearchId = 0;
let wrongAttempts = 0;

// Clocks (used in Play 2253 mode)
let baseMs = 300000;
let incMs = 3000;
let clocks = [baseMs, baseMs];
let lastTick = performance.now();

// DOM
const boardEl = document.getElementById('chessboard');
const boardFrame = document.getElementById('boardFrame');
const glideLayer = document.getElementById('glideLayer');
const arrowLayer = document.getElementById('arrowLayer');
const boardToast = document.getElementById('boardToast');
const stepProgressWrap = document.getElementById('stepProgressWrap');
const stepGoalPill = document.getElementById('stepGoalPill');
const stepCounter = document.getElementById('stepCounter');
const stepFill = document.getElementById('stepFill');
const evalBarWhite = document.getElementById('evalBarWhite');
const evalLabelTop = document.getElementById('evalLabelTop');
const evalLabelBottom = document.getElementById('evalLabelBottom');
const panelKicker = document.getElementById('panelKicker');
const panelTitle = document.getElementById('panelTitle');
const modeBadge = document.getElementById('modeBadge');
const coachVerdict = document.getElementById('coachVerdict');
const coachText = document.getElementById('coachText');
const lessonBullets = document.getElementById('lessonBullets');
const actionBar = document.getElementById('actionBar');
const primaryActionBtn = document.getElementById('primaryActionBtn');
const secondaryActionBtn = document.getElementById('secondaryActionBtn');
const sparFromHereBtn = document.getElementById('sparFromHereBtn');
const playControls = document.getElementById('playControls');
const catalogWrap = document.getElementById('catalogWrap');
const catalogTitle = document.getElementById('catalogTitle');
const catalogProgress = document.getElementById('catalogProgress');
const catalogList = document.getElementById('catalogList');
const moveStrip = document.getElementById('moveStrip');
const promoDialog = document.getElementById('promoDialog');
const promoChoices = document.getElementById('promoChoices');

let toastTimer = null;
function showToast(text, isError = false, ms = 1600) {
  boardToast.textContent = text;
  boardToast.classList.toggle('is-error', isError);
  boardToast.hidden = false;
  if (isError && boardFrame) {
    boardFrame.classList.remove('is-shake');
    void boardFrame.offsetWidth;
    boardFrame.classList.add('is-shake');
  }
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { boardToast.hidden = true; }, ms);
}

function updateStepProgress(goalText, current, total) {
  if (!stepProgressWrap) return;
  if (mode === 'play' || total <= 0) {
    stepProgressWrap.hidden = true;
    return;
  }
  stepProgressWrap.hidden = false;
  stepGoalPill.textContent = goalText;
  const clamped = Math.min(current, total);
  stepCounter.textContent = clamped >= total ? 'COMPLETE' : `Step ${clamped} / ${total}`;
  stepFill.style.width = `${Math.round((clamped / total) * 100)}%`;
}

function setCoach(text, verdict = null, verdictKind = 'is-good', bullets = null) {
  coachText.textContent = text;
  if (verdict) {
    coachVerdict.textContent = verdict;
    coachVerdict.className = `coach-verdict ${verdictKind}`;
    coachVerdict.hidden = false;
  } else {
    coachVerdict.hidden = true;
  }
  if (bullets && bullets.length) {
    lessonBullets.innerHTML = bullets.map((b) => `<li>${b}</li>`).join('');
    lessonBullets.hidden = false;
  } else {
    lessonBullets.hidden = true;
  }
}

function updateEvalBar(scoreCp) {
  let label = '0.0';
  let whitePct = 50;
  if (Math.abs(scoreCp) > 28000) {
    const m = Math.max(1, Math.ceil((29000 - Math.abs(scoreCp)) / 2));
    label = (scoreCp > 0 ? '+' : '-') + `M${m}`;
    whitePct = scoreCp > 0 ? 98 : 2;
  } else {
    const p = scoreCp / 100;
    label = (p >= 0 ? '+' : '') + p.toFixed(1);
    whitePct = Math.max(5, Math.min(95, 50 + (50 * (2 / (1 + Math.exp(-0.004 * scoreCp)) - 1))));
  }
  evalBarWhite.style.height = `${whitePct.toFixed(1)}%`;
  const mEval = document.getElementById('metricEval');
  if (mEval) mEval.textContent = label;
  if (whitePct >= 50) {
    evalLabelBottom.textContent = label;
    evalLabelTop.textContent = '';
  } else {
    evalLabelTop.textContent = label;
    evalLabelBottom.textContent = '';
  }
}

function renderArrows() {
  if (!arrows.length) { arrowLayer.innerHTML = ''; return; }
  let defs = '<defs>';
  let body = '';
  arrows.forEach((a, i) => {
    const col = a.color || 'rgba(255, 170, 0, 0.84)';
    const r1 = a.fromSq >>> 4, f1 = a.fromSq & 7;
    const r2 = a.toSq >>> 4, f2 = a.toSq & 7;
    const x1 = (flipped ? 7 - f1 : f1) * 100 + 50;
    const y1 = (flipped ? 7 - r1 : r1) * 100 + 50;
    const x2 = (flipped ? 7 - f2 : f2) * 100 + 50;
    const y2 = (flipped ? 7 - r2 : r2) * 100 + 50;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ex = x2 - (dx / len) * 24;
    const ey = y2 - (dy / len) * 24;
    defs += `<marker id="ah-${i}" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto"><polygon points="0 0, 4 2, 0 4" fill="${col}"/></marker>`;
    body += `<line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width="14" stroke-linecap="round" marker-end="url(#ah-${i})"/>`;
  });
  defs += '</defs>';
  arrowLayer.innerHTML = defs + body;
}

function renderMoveStrip() {
  if (!moveLog.length) {
    moveStrip.textContent = 'No moves played yet.';
    return;
  }
  let s = '';
  for (let i = 0; i < moveLog.length; i += 2) {
    s += `${(i >> 1) + 1}. ${moveLog[i].san}`;
    if (moveLog[i + 1]) s += ` ${moveLog[i + 1].san}  `;
  }
  moveStrip.textContent = s.trim();
  moveStrip.scrollTop = moveStrip.scrollHeight;
}

function renderBoard(glideInfo = null) {
  boardEl.innerHTML = '';
  const last = moveLog.length ? moveLog[moveLog.length - 1] : null;
  const checkKing = board.inCheck() ? board.kingSq[board.turn] : -1;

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
      const div = document.createElement('div');
      div.className = `sq ${(r + f) % 2 === 0 ? 'is-light' : 'is-dark'}`;
      div.dataset.sq = String(sq);
      if (last && (last.from === sq || last.to === sq)) div.classList.add('is-last');
      if (selectedSq === sq) div.classList.add('is-selected');
      if (checkKing === sq) div.classList.add('is-check');
      if (targetMap.has(sq)) {
        div.classList.add(moveCap(targetMap.get(sq)[0]) ? 'is-legal-cap' : 'is-legal');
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
        const w = document.createElement('div');
        w.className = 'piece-svg' + (glideInfo && glideInfo.to === sq ? ' is-hidden-for-glide' : '');
        w.innerHTML = PIECE_SVGS[p];
        div.appendChild(w);
      }
      if (sqBadge && sqBadge.sq === sq) {
        const bd = document.createElement('span');
        bd.className = `move-badge-dot ${sqBadge.cls}`;
        bd.textContent = sqBadge.symbol;
        div.appendChild(bd);
      }
      boardEl.appendChild(div);
    }
  }

  // Smooth 220ms GPU piece-glide animation from origin -> destination square!
  if (glideInfo && glideLayer) {
    glideLayer.innerHTML = '';
    const r1 = glideInfo.from >>> 4, f1 = glideInfo.from & 7;
    const r2 = glideInfo.to >>> 4, f2 = glideInfo.to & 7;
    const vx1 = flipped ? 7 - f1 : f1;
    const vy1 = flipped ? 7 - r1 : r1;
    const vx2 = flipped ? 7 - f2 : f2;
    const vy2 = flipped ? 7 - r2 : r2;
    const gp = document.createElement('div');
    gp.className = 'glide-piece';
    gp.innerHTML = `<div class="piece-svg">${PIECE_SVGS[glideInfo.piece]}</div>`;
    gp.style.transform = `translate3d(${vx1 * 100}%, ${vy1 * 100}%, 0)`;
    glideLayer.appendChild(gp);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        gp.style.transform = `translate3d(${vx2 * 100}%, ${vy2 * 100}%, 0)`;
      });
    });
    setTimeout(() => {
      gp.remove();
      const destPiece = boardEl.querySelector(`.sq[data-sq="${glideInfo.to}"] .piece-svg`);
      if (destPiece) destPiece.classList.remove('is-hidden-for-glide');
    }, 225);
  }

  renderArrows();
  updateClocksUI();
}

function updateHighlightsOnly() {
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
  boardEl.querySelectorAll('.sq').forEach((div) => {
    const sq = Number(div.dataset.sq);
    div.classList.toggle('is-selected', selectedSq === sq);
    div.classList.remove('is-legal', 'is-legal-cap');
    if (targetMap.has(sq)) {
      div.classList.add(moveCap(targetMap.get(sq)[0]) ? 'is-legal-cap' : 'is-legal');
    }
  });
}

function formatClock(ms) {
  if (baseMs === 0) return '∞';
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

function updateClocksUI() {
  const showClocks = mode === 'play';
  const topEl = document.getElementById('topClock');
  const botEl = document.getElementById('bottomClock');
  topEl.hidden = !showClocks;
  botEl.hidden = !showClocks;
  if (!showClocks) return;
  const topColor = flipped ? WHITE : BLACK;
  const botColor = flipped ? BLACK : WHITE;
  topEl.textContent = formatClock(clocks[topColor]);
  botEl.textContent = formatClock(clocks[botColor]);
  topEl.classList.toggle('is-active', !gameOver && board.turn === topColor);
  botEl.classList.toggle('is-active', !gameOver && board.turn === botColor);
  topEl.classList.toggle('is-low', baseMs > 0 && clocks[topColor] < 30000);
  botEl.classList.toggle('is-low', baseMs > 0 && clocks[botColor] < 30000);
}

function applyBoardMove(m, skipGlide = false) {
  const san = board.moveToSan(m, legalMoves);
  const from = moveFrom(m);
  const to = moveTo(m);
  const cap = moveCap(m);
  const uci = moveToUci(m);
  const mover = board.turn;
  const movedPiece = movePromo(m) || board.board[from];
  board.makeMove(m);
  if (mode === 'play' && baseMs > 0 && moveLog.length >= 2) clocks[mover] += incMs;
  moveLog.push({ san, uci, from, to });
  selectedSq = -1;
  legalMoves = board.generateLegalMoves();
  playSfx(cap ? 'capture' : 'move');
  renderBoard(skipGlide ? null : { from, to, piece: movedPiece });
  renderMoveStrip();
  return san;
}

/* ============================================================================
   MODE LOADERS (OPENINGS, TACTICS, ENDGAMES, LESSONS, PLAY 2253)
   ============================================================================ */
function renderCatalog() {
  if (mode === 'play') {
    catalogWrap.hidden = true;
    playControls.hidden = false;
    actionBar.hidden = true;
    return;
  }
  catalogWrap.hidden = false;
  playControls.hidden = true;
  actionBar.hidden = false;

  const list = mode === 'openings' ? OPENINGS
    : (mode === 'tactics' ? DRILL_PUZZLES
      : (mode === 'endgames' ? ENDGAME_DRILLS : LESSONS));

  const titles = {
    openings: 'OPENINGS & GAMBITS THAT WORK',
    tactics: 'HIGH-IMPACT TACTIC DRILLS',
    endgames: 'LIVE ENDGAME DRILLS (VS 2253)',
    lessons: 'INTERACTIVE MASTER LESSONS'
  };
  catalogTitle.textContent = titles[mode];
  const doneCount = list.filter((it) => progress.completed.has(it.id)).length;
  catalogProgress.textContent = `${doneCount} / ${list.length}`;

  catalogList.innerHTML = list.map((it, idx) => {
    const done = progress.completed.has(it.id);
    const sub = mode === 'openings' ? `${it.side === 'w' ? 'Play as White' : 'Play as Black'} · ${it.winRate}`
      : (mode === 'tactics' ? `${it.theme}`
        : (mode === 'endgames' ? `${it.tag} · ${it.elo} ELO` : it.level));
    const dotCls = mode === 'openings' ? (it.side === 'w' ? 'is-w' : 'is-b') : 'is-t';
    return `<button type="button" class="cat-item${idx === activeIdx ? ' is-selected' : ''}" data-idx="${idx}">
      <div class="cat-item-left">
        <span class="side-dot ${dotCls}"></span>
        <div>
          <span class="cat-item-title">${it.name || it.title}</span>
          <span class="cat-item-sub">${sub}</span>
        </div>
      </div>
      <span class="cat-pill${done ? ' is-done' : ''}">${done ? 'DONE' : (it.eco || it.elo || 'GO')}</span>
    </button>`;
  }).join('');

  catalogList.querySelectorAll('.cat-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeIdx = Number(btn.dataset.idx);
      loadCurrentItem();
    });
  });
}

function loadCurrentItem() {
  activeSearchId = ++reqId;
  thinking = false;
  gameOver = false;
  selectedSq = -1;
  moveLog = [];
  arrows = [];
  sqBadge = null;
  stepIdx = 0;
  wrongAttempts = 0;
  boardToast.hidden = true;

  renderCatalog();

  if (mode === 'openings') {
    const op = OPENINGS[activeIdx];
    board.loadFen(START_FEN);
    legalMoves = board.generateLegalMoves();
    playerColor = op.side === 'w' ? WHITE : BLACK;
    flipped = playerColor === BLACK;
    panelKicker.textContent = `${op.side === 'w' ? 'WHITE' : 'BLACK'} REPERTOIRE · ${op.tag}`;
    panelTitle.textContent = op.name;
    modeBadge.textContent = op.eco;
    primaryActionBtn.textContent = 'Show Hint Arrow';
    secondaryActionBtn.textContent = 'Restart Line';
    sparFromHereBtn.hidden = false;
    sparFromHereBtn.textContent = 'Play vs 2253';
    updateEvalBar(0);
    updateStepProgress('Follow the green arrow on the board', 0, Math.ceil(op.steps.length / 2));
    setCoach(op.summary, 'YOUR TURN', 'is-good');
    renderBoard();
    renderMoveStrip();
    // If Black opening, automatically play White's opening move!
    if (playerColor === BLACK) {
      setTimeout(() => playScriptedOpeningReply(op), 420);
    } else {
      showOpeningHintArrow(op, true);
    }
  } else if (mode === 'tactics') {
    const puz = DRILL_PUZZLES[activeIdx];
    board.loadFen(puz.fen);
    legalMoves = board.generateLegalMoves();
    playerColor = board.turn;
    flipped = playerColor === BLACK;
    panelKicker.textContent = puz.theme;
    panelTitle.textContent = puz.title;
    modeBadge.textContent = `${puz.elo} ELO`;
    primaryActionBtn.textContent = 'Show Hint Arrow';
    secondaryActionBtn.textContent = 'Next Drill';
    sparFromHereBtn.hidden = false;
    sparFromHereBtn.textContent = 'Retry';
    updateEvalBar(playerColor === WHITE ? 250 : -250);
    updateStepProgress('Find the winning move (no hint shown)', 0, Math.ceil(puz.solution.length / 2));
    setCoach(puz.prompt, 'FIND THE BEST MOVE', 'is-brilliant');
    renderBoard();
    renderMoveStrip();
  } else if (mode === 'endgames') {
    const eg = ENDGAME_DRILLS[activeIdx];
    board.loadFen(eg.fen);
    legalMoves = board.generateLegalMoves();
    playerColor = eg.side === 'w' ? WHITE : BLACK;
    flipped = playerColor === BLACK;
    worker.postMessage({ type: 'clear' });
    panelKicker.textContent = `LIVE ENDGAME DRILL · ${eg.tag}`;
    panelTitle.textContent = eg.title;
    modeBadge.textContent = 'VS 2253';
    primaryActionBtn.textContent = '2253 Hint Arrow';
    secondaryActionBtn.textContent = 'Reset Drill';
    sparFromHereBtn.hidden = true;
    updateEvalBar(200);
    updateStepProgress('Beat the 2253 Engine from here', 0, 1);
    setCoach(`${eg.goal} Tip: ${eg.tip}`, 'LIVE VS 2253', 'is-good');
    renderBoard();
    renderMoveStrip();
  } else if (mode === 'lessons') {
    const les = LESSONS[activeIdx];
    board.loadFen(les.quizFen);
    legalMoves = board.generateLegalMoves();
    playerColor = board.turn;
    flipped = playerColor === BLACK;
    arrows = (les.arrows || []).map(([a, b]) => ({
      fromSq: algebraicToSq(a),
      toSq: algebraicToSq(b),
      color: 'rgba(255, 170, 0, 0.82)'
    }));
    panelKicker.textContent = `MASTER LESSON · ${les.level}`;
    panelTitle.textContent = les.title;
    modeBadge.textContent = `${activeIdx + 1} / ${LESSONS.length}`;
    primaryActionBtn.textContent = 'Next Lesson';
    secondaryActionBtn.textContent = 'Show Quiz Hint';
    sparFromHereBtn.hidden = true;
    updateEvalBar(0);
    updateStepProgress('Read the 3 rules, then play the quiz move', 0, 1);
    setCoach(les.quizPrompt, 'INTERACTIVE LESSON', 'is-brilliant', les.bullets);
    renderBoard();
    renderMoveStrip();
  } else if (mode === 'play') {
    startPlayModeGame(START_FEN);
  }
}

function showOpeningHintArrow(op, subtle = false) {
  const step = op.steps[stepIdx];
  if (!step) return;
  const m = board.findMoveByUci(step.uci);
  if (!m) return;
  arrows = [{
    fromSq: moveFrom(m),
    toSq: moveTo(m),
    color: subtle ? 'rgba(217, 155, 67, 0.78)' : 'rgba(56, 189, 248, 0.88)'
  }];
  renderArrows();
}

function playScriptedOpeningReply(op) {
  if (mode !== 'openings' || stepIdx >= op.steps.length) return;
  const step = op.steps[stepIdx];
  const m = board.findMoveByUci(step.uci);
  if (!m) return;
  applyBoardMove(m);
  stepIdx++;
  if (stepIdx >= op.steps.length) {
    finishOpening(op);
  } else {
    setCoach(`${step.coach} Now find your next move!`, 'OPPONENT PLAYED', 'is-good');
    showOpeningHintArrow(op, true);
  }
}

function finishOpening(op) {
  progress.completed.add(op.id);
  progress.streak++;
  saveProgress();
  renderCatalog();
  playSfx('correct');
  arrows = [];
  renderArrows();
  updateStepProgress('Line mastered! Ready to spar vs 2253', 1, 1);
  setCoach(`${op.steps[op.steps.length - 1].coach} Line mastered! Click "Play vs 2253" to practice navigating this exact position live!`, 'LINE MASTERED!!', 'is-brilliant');
  primaryActionBtn.textContent = 'Next Opening';
  showToast(`${op.name} Mastered!`, false, 2000);
}

function handleUserMoveInMode(m) {
  const uci = moveToUci(m);

  if (mode === 'openings') {
    const op = OPENINGS[activeIdx];
    if (stepIdx >= op.steps.length) return;
    const expected = op.steps[stepIdx];
    if (uci !== expected.uci) {
      playSfx('wrong');
      sqBadge = { sq: moveTo(m), symbol: '✕', cls: 'is-wrong' };
      showToast('Follow the arrow for this opening line', true, 1200);
      setCoach(`Try the sharpest opening move! Hint: ${expected.coach}`, 'TRY AGAIN', 'is-wrong');
      showOpeningHintArrow(op, false);
      selectedSq = -1;
      renderBoard();
      return;
    }
    arrows = [];
    sqBadge = { sq: moveTo(m), symbol: stepIdx >= op.steps.length - 2 ? '!!' : '✓', cls: stepIdx >= op.steps.length - 2 ? 'is-brilliant' : 'is-best' };
    applyBoardMove(m);
    playSfx('correct');
    stepIdx++;
    const playerDone = Math.ceil(stepIdx / 2);
    const playerTotal = Math.ceil(op.steps.length / 2);
    updateStepProgress('Keep following the line', playerDone, playerTotal);
    if (stepIdx >= op.steps.length) {
      finishOpening(op);
    } else {
      setCoach(expected.coach, 'BEST MOVE!', 'is-good');
      setTimeout(() => playScriptedOpeningReply(op), 450);
    }
    return;
  }

  if (mode === 'tactics') {
    const puz = DRILL_PUZZLES[activeIdx];
    const expectedUci = puz.solution[stepIdx];
    if (uci !== expectedUci) {
      wrongAttempts++;
      progress.streak = 0;
      progress.rating = Math.max(800, progress.rating - 10);
      saveProgress();
      playSfx('wrong');
      sqBadge = { sq: moveTo(m), symbol: '✕', cls: 'is-wrong' };
      showToast('Inaccurate — try again!', true, 1100);
      setCoach(`Not quite! Scan Checks, Captures, and Threats (CCT) again, or click "Show Hint Arrow".`, 'BLUNDER · -10', 'is-wrong');
      selectedSq = -1;
      renderBoard();
      return;
    }
    arrows = [];
    const isFinal = stepIdx + 1 >= puz.solution.length;
    sqBadge = { sq: moveTo(m), symbol: isFinal ? '!!' : '✓', cls: isFinal ? 'is-brilliant' : 'is-best' };
    applyBoardMove(m);
    playSfx('correct');
    stepIdx++;
    updateStepProgress(isFinal ? 'Tactic solved!' : 'Finish the combination!', Math.ceil(stepIdx / 2), Math.ceil(puz.solution.length / 2));
    if (stepIdx >= puz.solution.length) {
      progress.completed.add(puz.id);
      progress.streak++;
      const gain = wrongAttempts === 0 ? 25 : 10;
      progress.rating += gain;
      saveProgress();
      renderCatalog();
      setCoach(puz.explanation, `BRILLIANT!! +${gain} ELO`, 'is-brilliant');
      primaryActionBtn.textContent = 'Next Tactic Drill';
      showToast(`Solved! +${gain} Drill Rating`, false, 1800);
    } else {
      setCoach('Great first move! Keep calculating — finish the combination!', 'BEST MOVE!', 'is-good');
      setTimeout(() => {
        if (mode !== 'tactics') return;
        const reply = board.findMoveByUci(puz.solution[stepIdx]);
        if (reply) {
          applyBoardMove(reply);
          stepIdx++;
        }
      }, 420);
    }
    return;
  }

  if (mode === 'lessons') {
    const les = LESSONS[activeIdx];
    if (!les.quizAnswer.includes(uci)) {
      playSfx('wrong');
      sqBadge = { sq: moveTo(m), symbol: '✕', cls: 'is-wrong' };
      showToast('Try the move shown in the lesson!', true, 1200);
      setCoach(`Look at the lesson principle again: ${les.quizPrompt}`, 'TRY AGAIN', 'is-wrong', les.bullets);
      selectedSq = -1;
      renderBoard();
      return;
    }
    arrows = [];
    sqBadge = { sq: moveTo(m), symbol: '!!', cls: 'is-brilliant' };
    applyBoardMove(m);
    playSfx('correct');
    updateStepProgress('Lesson mastered!', 1, 1);
    progress.completed.add(les.id);
    progress.streak++;
    saveProgress();
    renderCatalog();
    setCoach(les.quizFeedback, 'LESSON COMPLETE!', 'is-brilliant', les.bullets);
    showToast('Lesson Completed!', false, 1600);
    return;
  }

  // Live vs 2253 Engine (Endgame Drills OR Play 2253 mode)
  arrows = [];
  applyBoardMove(m);
  const st = board.getGameStatus();
  if (st.over) {
    handleLiveGameOver(st);
    return;
  }
  requestEngineSearch(false);
}

function handleLiveGameOver(st) {
  gameOver = true;
  thinking = false;
  const won = (st.result === '1-0' && playerColor === WHITE) || (st.result === '0-1' && playerColor === BLACK);
  if (mode === 'endgames' && won) {
    const eg = ENDGAME_DRILLS[activeIdx];
    progress.completed.add(eg.id);
    progress.streak++;
    progress.rating += 30;
    saveProgress();
    renderCatalog();
    playSfx('correct');
    setCoach(`You converted ${eg.title} against the 2253 Engine!`, 'DRILL PASSED · +30', 'is-brilliant');
    showToast('Endgame Converted vs 2253!', false, 2400);
  } else {
    const winner = st.result === '1-0' ? 'White wins' : (st.result === '0-1' ? 'Black wins' : 'Draw');
    setCoach(`${st.reason} (${st.result} · ${winner})`, st.reason.toUpperCase(), won ? 'is-brilliant' : 'is-wrong');
    showToast(`${st.reason} · ${winner}`, !won, 2600);
  }
}

function startPlayModeGame(fen = START_FEN, keepColor = false) {
  activeSearchId = ++reqId;
  thinking = false;
  gameOver = false;
  selectedSq = -1;
  arrows = [];
  moveLog = [];
  boardToast.hidden = true;
  board.loadFen(fen);
  legalMoves = board.generateLegalMoves();
  if (!keepColor) {
    playerColor = document.getElementById('sideSelect').value === 'b' ? BLACK : WHITE;
  }
  flipped = playerColor === BLACK;
  const [bSec, iSec] = document.getElementById('clockSelect').value.split(':').map(Number);
  baseMs = bSec * 1000;
  incMs = iSec * 1000;
  clocks = [baseMs, baseMs];
  lastTick = performance.now();
  worker.postMessage({ type: 'clear' });

  panelKicker.textContent = 'NATIONAL MASTER SPARRING';
  panelTitle.textContent = 'Play Engine 2253';
  modeBadge.textContent = '2253 ELO';
  sqBadge = null;
  updateStepProgress('', 0, 0);
  updateEvalBar(0);
  setCoach('Test your openings, gambits, and tactics against our 2253-strength Web Worker engine.', 'LIVE GAME', 'is-good');
  renderBoard();
  renderMoveStrip();

  if (board.turn !== playerColor) {
    requestEngineSearch(false);
  }
}

function requestEngineSearch(isHint = false) {
  if (gameOver) return;
  reqId++;
  if (isHint) {
    hintSearchId = reqId;
  } else {
    activeSearchId = reqId;
    thinking = true;
  }
  const timeMs = isHint ? 1100 : (mode === 'endgames' ? 950 : 1350);
  worker.postMessage({
    type: 'search',
    reqId,
    fen: board.toFen(),
    uciHistory: mode === 'play' ? moveLog.map((x) => x.uci) : [],
    timeMs
  });
}

worker.onmessage = (e) => {
  const msg = e.data;
  if (msg.type === 'info') {
    updateEvalBar(msg.score);
    const dEl = document.getElementById('metricDepth');
    const nEl = document.getElementById('metricNps');
    const pEl = document.getElementById('pvLine');
    if (dEl) dEl.textContent = String(msg.depth);
    if (nEl) nEl.textContent = msg.nps >= 1000 ? `${Math.round(msg.nps / 1000)}k` : String(msg.nps);
    if (pEl && msg.pv?.length) pEl.textContent = `PV: ${msg.pv.join(' ')}`;
  } else if (msg.type === 'bestmove') {
    if (msg.reqId === hintSearchId && msg.uci) {
      const m = board.findMoveByUci(msg.uci);
      if (m) {
        arrows = [{ fromSq: moveFrom(m), toSq: moveTo(m), color: 'rgba(255, 170, 0, 0.88)' }];
        renderArrows();
        setCoach(`2253 Engine recommends ${msg.san} (Line: ${msg.pv.join(' ')})`, '2253 HINT', 'is-brilliant');
      }
      return;
    }
    if (msg.reqId !== activeSearchId || gameOver) return;
    thinking = false;
    updateEvalBar(msg.score);
    const pEl = document.getElementById('pvLine');
    if (pEl) pEl.textContent = msg.book ? `Book: ${msg.san}` : `PV: ${msg.pv.join(' ')}`;
    if (msg.uci) {
      const m = board.findMoveByUci(msg.uci);
      if (m) {
        applyBoardMove(m);
        const st = board.getGameStatus();
        if (st.over) handleLiveGameOver(st);
      }
    }
  }
};

// Board Interaction (Click + Drag)
function promptPromotion(choices) {
  promoChoices.innerHTML = '';
  const color = board.turn;
  for (const pt of [QUEEN, ROOK, BISHOP, KNIGHT]) {
    const m = choices.find((x) => pieceType(movePromo(x)) === pt);
    if (!m) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'promo-btn';
    btn.innerHTML = `<div class="piece-svg">${PIECE_SVGS[makePiece(color, pt)]}</div>`;
    btn.addEventListener('click', () => {
      promoDialog.close();
      handleUserMoveInMode(m);
    });
    promoChoices.appendChild(btn);
  }
  promoDialog.showModal();
}

function tryUserMove(fromSq, toSq) {
  const matches = legalMoves.filter((m) => moveFrom(m) === fromSq && moveTo(m) === toSq);
  if (!matches.length) return false;
  if (matches.length > 1) promptPromotion(matches);
  else handleUserMoveInMode(matches[0]);
  return true;
}

let dragState = null;
function sqFromPoint(x, y) {
  const rect = boardEl.getBoundingClientRect();
  if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return -1;
  const vf = Math.floor(((x - rect.left) / rect.width) * 8);
  const vr = Math.floor(((y - rect.top) / rect.height) * 8);
  const r = flipped ? 7 - vr : vr;
  const f = flipped ? 7 - vf : vf;
  return (r << 4) | f;
}

boardEl.addEventListener('pointerdown', (e) => {
  if (gameOver || thinking || board.turn !== playerColor) return;
  const sq = sqFromPoint(e.clientX, e.clientY);
  if (sq === -1) return;
  if (selectedSq !== -1 && tryUserMove(selectedSq, sq)) return;
  const p = board.board[sq];
  const isOurs = p !== 0 && (playerColor === WHITE ? p < 8 : p >= 8);
  if (!isOurs) { selectedSq = -1; updateHighlightsOnly(); return; }
  selectedSq = sq;
  updateHighlightsOnly();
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
  if (Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) > 6) dragState.moved = true;
  dragState.ghost.style.left = `${e.clientX}px`;
  dragState.ghost.style.top = `${e.clientY}px`;
});

window.addEventListener('pointerup', (e) => {
  if (!dragState) return;
  const { fromSq, ghost, moved } = dragState;
  ghost.remove();
  dragState = null;
  if (moved) {
    const toSq = sqFromPoint(e.clientX, e.clientY);
    if (toSq !== -1 && toSq !== fromSq) tryUserMove(fromSq, toSq);
  }
});

// Nav Tabs
document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    mode = btn.dataset.mode;
    activeIdx = 0;
    document.querySelectorAll('.nav-item').forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    loadCurrentItem();
  });
});

// Coach Action Buttons
primaryActionBtn.addEventListener('click', () => {
  if (mode === 'openings') {
    const op = OPENINGS[activeIdx];
    if (stepIdx >= op.steps.length) {
      activeIdx = (activeIdx + 1) % OPENINGS.length;
      loadCurrentItem();
    } else {
      showOpeningHintArrow(op, false);
    }
  } else if (mode === 'tactics') {
    const puz = DRILL_PUZZLES[activeIdx];
    if (stepIdx >= puz.solution.length) {
      activeIdx = (activeIdx + 1) % DRILL_PUZZLES.length;
      loadCurrentItem();
    } else {
      const m = board.findMoveByUci(puz.solution[stepIdx]);
      if (m) {
        arrows = [{ fromSq: moveFrom(m), toSq: moveTo(m), color: 'rgba(255, 170, 0, 0.9)' }];
        renderArrows();
      }
    }
  } else if (mode === 'endgames') {
    requestEngineSearch(true);
  } else if (mode === 'lessons') {
    activeIdx = (activeIdx + 1) % LESSONS.length;
    loadCurrentItem();
  }
});

secondaryActionBtn.addEventListener('click', () => {
  if (mode === 'tactics') {
    activeIdx = (activeIdx + 1) % DRILL_PUZZLES.length;
    loadCurrentItem();
  } else if (mode === 'lessons') {
    const les = LESSONS[activeIdx];
    const m = board.findMoveByUci(les.quizAnswer[0]);
    if (m) {
      arrows = [{ fromSq: moveFrom(m), toSq: moveTo(m), color: 'rgba(129, 182, 76, 0.9)' }];
      renderArrows();
    }
  } else {
    loadCurrentItem();
  }
});

sparFromHereBtn.addEventListener('click', () => {
  if (mode === 'tactics') {
    loadCurrentItem();
    return;
  }
  // Launch Play 2253 mode from the EXACT current opening position!
  const currentFen = board.toFen();
  const savedColor = playerColor;
  mode = 'play';
  document.querySelectorAll('.nav-item').forEach((b) => {
    const active = b.dataset.mode === 'play';
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
  });
  document.getElementById('sideSelect').value = savedColor === BLACK ? 'b' : 'w';
  renderCatalog();
  playerColor = savedColor;
  startPlayModeGame(currentFen, true);
  setCoach('Now play out this exact opening position live against the 2253 Engine!', 'LIVE SPARRING', 'is-brilliant');
});

// Play 2253 Mode Controls
document.getElementById('newGameBtn').addEventListener('click', () => startPlayModeGame(START_FEN));
document.getElementById('sideSelect').addEventListener('change', () => startPlayModeGame(START_FEN));
document.getElementById('clockSelect').addEventListener('change', () => startPlayModeGame(START_FEN));
document.getElementById('flipBtn').addEventListener('click', () => { flipped = !flipped; renderBoard(); });
document.getElementById('playHintBtn').addEventListener('click', () => { if (!gameOver && !thinking) requestEngineSearch(true); });
document.getElementById('undoBtn').addEventListener('click', () => {
  if (!moveLog.length) return;
  activeSearchId = ++reqId;
  thinking = false;
  gameOver = false;
  const plies = (board.turn === playerColor && moveLog.length >= 2) ? 2 : 1;
  for (let i = 0; i < plies && moveLog.length; i++) { board.unmakeMove(); moveLog.pop(); }
  legalMoves = board.generateLegalMoves();
  renderBoard();
  renderMoveStrip();
});

document.getElementById('copyFenBtn').addEventListener('click', async (e) => {
  try {
    await navigator.clipboard.writeText(board.toFen());
    const btn = e.currentTarget;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = 'Copy FEN'; }, 1200);
  } catch (_) {}
});

// Clock loop
setInterval(() => {
  const now = performance.now();
  const dt = now - lastTick;
  lastTick = now;
  if (mode !== 'play' || gameOver || baseMs === 0 || moveLog.length === 0) return;
  clocks[board.turn] -= dt;
  if (clocks[board.turn] <= 0) {
    clocks[board.turn] = 0;
    handleLiveGameOver({ over: true, result: board.turn === WHITE ? '0-1' : '1-0', reason: 'Time Out' });
    return;
  }
  updateClocksUI();
}, 150);

// Init
saveProgress();
loadCurrentItem();
