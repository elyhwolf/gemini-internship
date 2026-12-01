(() => {
  'use strict';

  /* =========================================================================
     PAINTDAILY CONSTANTS & CURATED COLOR ARCHIVE
     ========================================================================= */
  const TOTAL_TRIES = 5;
  const MAX_PER_TRY = 1000;
  const MAX_TOTAL_SCORE = TOTAL_TRIES * MAX_PER_TRY; // 5,000 exact max
  const STORAGE_KEY = 'paintDailyAtelier_v1';
  const EPOCH_UTC_DAY = Math.floor(Date.UTC(2026, 10, 30) / 86400000);

  const CURATED_NAMES = [
    'Venetian Terracotta', 'Kyoto Matcha', 'Adriatic Cobalt', 'Dusty Periwinkle',
    'Burnt Persimmon', 'Nordic Pine', 'Warm Ochre', 'Velvet Aubergine',
    'Coastal Sage', 'Sunbaked Clay', 'Electric Cerulean', 'Saffron Honey',
    'Pressed Fig', 'Seafoam Glass', 'Canyon Coral', 'Midnight Teal',
    'Smoked Paprika', 'Wisteria Mist', 'Olive Grove', 'Cinnamon Fig',
    'Glacier Slate', 'Amber Resin', 'Rosewood Ink', 'Pistachio Cream',
    'Indigo Denim', 'Apricot Sorbet', 'Moss Velvet', 'Bordeaux Plum',
    'Tangerine Peel', 'Harbor Petrol', 'Lavish Lilac', 'Marigold Dusk'
  ];

  /* =========================================================================
     WEB AUDIO CHIMES
     ========================================================================= */
  let soundEnabled = true;
  let audioCtx = null;

  function playTone(freq, duration = 0.08, type = 'sine', gainVal = 0.06) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {
      // ignore
    }
  }

  function playStepSound() { playTone(460, 0.045, 'triangle', 0.045); }
  function playRevealSound(pts) {
    if (pts >= 900) {
      playTone(523.25, 0.1, 'triangle', 0.07);
      setTimeout(() => playTone(659.25, 0.12, 'triangle', 0.07), 80);
      setTimeout(() => playTone(783.99, 0.2, 'triangle', 0.08), 160);
    } else if (pts >= 700) {
      playTone(440, 0.1, 'triangle', 0.06);
      setTimeout(() => playTone(554.37, 0.14, 'triangle', 0.06), 90);
    } else {
      playTone(310, 0.14, 'triangle', 0.05);
    }
  }

  /* =========================================================================
     PERCEPTUAL COLOR MATH (HSL -> RGB -> XYZ -> CIELAB ΔE76)
     ========================================================================= */
  function hslToRgb(h, s, l) {
    const s1 = s / 100;
    const l1 = l / 100;
    const c = (1 - Math.abs(2 * l1 - 1)) * s1;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l1 - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return [
      Math.round((r + m) * 255),
      Math.round((g + m) * 255),
      Math.round((b + m) * 255)
    ];
  }

  function rgbToHex([r, g, b]) {
    return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  function rgbToLab([r, g, b]) {
    const lin = [r, g, b].map((v) => {
      const c = v / 255;
      return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    const x = (lin[0] * 0.4124564 + lin[1] * 0.3575761 + lin[2] * 0.1804375) / 0.95047;
    const y = (lin[0] * 0.2126729 + lin[1] * 0.7151522 + lin[2] * 0.0721750) / 1.00000;
    const z = (lin[0] * 0.0193339 + lin[1] * 0.1191920 + lin[2] * 0.9503041) / 1.08883;

    const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const fx = f(x), fy = f(y), fz = f(z);
    return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
  }

  function computeDeltaE(hslA, hslB) {
    // True CIEDE2000 (ΔE00) — corrects Lab blue/purple distortion for human-accurate scoring
    const [L1, a1, b1] = rgbToLab(hslToRgb(hslA.h, hslA.s, hslA.l));
    const [L2, a2, b2] = rgbToLab(hslToRgb(hslB.h, hslB.s, hslB.l));

    const deg = (r) => (r * 180) / Math.PI;
    const rad = (d) => (d * Math.PI) / 180;

    const avgL = (L1 + L2) / 2;
    const C1 = Math.hypot(a1, b1);
    const C2 = Math.hypot(a2, b2);
    const avgC = (C1 + C2) / 2;
    const avgC7 = Math.pow(avgC, 7);
    const G = 0.5 * (1 - Math.sqrt(avgC7 / (avgC7 + Math.pow(25, 7))));

    const a1p = a1 * (1 + G);
    const a2p = a2 * (1 + G);
    const C1p = Math.hypot(a1p, b1);
    const C2p = Math.hypot(a2p, b2);
    const avgCp = (C1p + C2p) / 2;

    const h1p = (a1p === 0 && b1 === 0) ? 0 : (deg(Math.atan2(b1, a1p)) + 360) % 360;
    const h2p = (a2p === 0 && b2 === 0) ? 0 : (deg(Math.atan2(b2, a2p)) + 360) % 360;

    const dLp = L2 - L1;
    const dCp = C2p - C1p;
    let dhp = 0;
    if (C1p * C2p !== 0) {
      if (Math.abs(h2p - h1p) <= 180) dhp = h2p - h1p;
      else if (h2p - h1p > 180) dhp = (h2p - h1p) - 360;
      else dhp = (h2p - h1p) + 360;
    }
    const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin(rad(dhp / 2));

    let avgHp = h1p + h2p;
    if (C1p * C2p !== 0) {
      if (Math.abs(h1p - h2p) <= 180) avgHp = (h1p + h2p) / 2;
      else if (h1p + h2p < 360) avgHp = (h1p + h2p + 360) / 2;
      else avgHp = (h1p + h2p - 360) / 2;
    }

    const T = 1
      - 0.17 * Math.cos(rad(avgHp - 30))
      + 0.24 * Math.cos(rad(2 * avgHp))
      + 0.32 * Math.cos(rad(3 * avgHp + 6))
      - 0.20 * Math.cos(rad(4 * avgHp - 63));

    const dTheta = 30 * Math.exp(-Math.pow((avgHp - 275) / 25, 2));
    const avgCp7 = Math.pow(avgCp, 7);
    const RC = 2 * Math.sqrt(avgCp7 / (avgCp7 + Math.pow(25, 7)));
    const SL = 1 + (0.015 * Math.pow(avgL - 50, 2)) / Math.sqrt(20 + Math.pow(avgL - 50, 2));
    const SC = 1 + 0.045 * avgCp;
    const SH = 1 + 0.015 * avgCp * T;
    const RT = -Math.sin(rad(2 * dTheta)) * RC;

    return Math.sqrt(
      Math.pow(dLp / SL, 2) +
      Math.pow(dCp / SC, 2) +
      Math.pow(dHp / SH, 2) +
      RT * (dCp / SC) * (dHp / SH)
    );
  }

  function scoreFromDeltaE(deltaE) {
    if (deltaE <= 1.2) return MAX_PER_TRY;
    const adjusted = deltaE - 1.2;
    const raw = MAX_PER_TRY * Math.exp(-Math.pow(adjusted / 26.0, 1.35));
    return Math.max(0, Math.min(MAX_PER_TRY, Math.round(raw)));
  }

  function getTryRank(pts) {
    if (pts === 1000) return { label: 'EXACT 1,000 MATCH', color: '#1b6b48' };
    if (pts >= 940) return { label: 'PANTONE BULLSEYE', color: '#1b6b48' };
    if (pts >= 850) return { label: 'RAZOR SHARP', color: '#247353' };
    if (pts >= 700) return { label: 'VERY CLOSE', color: '#2c5ba8' };
    if (pts >= 500) return { label: 'IN THE NEIGHBORHOOD', color: '#9c6718' };
    return { label: 'OFF-SHADE', color: '#a82c22' };
  }

  function getFinalRank(total) {
    if (total >= 4900) return 'Superhuman Eye';
    if (total >= 4750) return 'Chromatic Grandmaster';
    if (total >= 4300) return 'Pantone Sniper';
    if (total >= 3700) return 'Studio Colorist';
    if (total >= 3000) return 'Sharp Eye';
    if (total >= 2200) return 'Casual Painter';
    return 'Color Apprentice';
  }

  function scoreToPrecisionBar(pts) {
    const filled = Math.max(0, Math.min(10, Math.round(pts / 100)));
    return '[' + '#'.repeat(filled) + '-'.repeat(10 - filled) + ']';
  }

  /* =========================================================================
     DATE, SEEDED DAILY PALETTE & STORAGE
     ========================================================================= */
  function getTodayUtcDay() {
    const now = new Date();
    return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  }

  function getTodayKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getDailyNumber() {
    return Math.max(1, getTodayUtcDay() - EPOCH_UTC_DAY + 1);
  }

  function pad3(n) {
    return String(n).padStart(3, '0');
  }

  function makeSeededRng(seed) {
    let s = (seed >>> 0) || 1;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function generatePalette(seed) {
    const rng = makeSeededRng(seed);
    const baseHue = Math.floor(rng() * 360);
    const usedNames = new Set();
    const palette = [];

    for (let i = 0; i < TOTAL_TRIES; i++) {
      const sectorHue = (baseHue + i * 72 + Math.floor(rng() * 38) - 19 + 360) % 360;
      const s = 32 + Math.floor(rng() * 62);
      const l = 22 + Math.floor(rng() * 56);

      let name = CURATED_NAMES[Math.floor(rng() * CURATED_NAMES.length)];
      let tries = 0;
      while (usedNames.has(name) && tries < 20) {
        name = CURATED_NAMES[Math.floor(rng() * CURATED_NAMES.length)];
        tries++;
      }
      usedNames.add(name);
      palette.push({ h: sectorHue, s, l, name });
    }
    return palette;
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {
      // ignore
    }
    return { bestScore: 0, streak: 0, lastCompletedDate: null, dailyHistory: {} };
  }

  function saveStore(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      // ignore
    }
  }

  let store = loadStore();

  const state = {
    isPractice: false,
    practiceRun: 0,
    palette: [],
    currentTry: 0,
    phase: 'study',
    results: []
  };

  function getTotalScore() {
    return state.results.reduce((sum, r) => sum + r.pts, 0);
  }

  function startDailyGame() {
    state.isPractice = false;
    state.palette = generatePalette(getTodayUtcDay() * 131 + 17);
    const todayKey = getTodayKey();
    const saved = store.dailyHistory[todayKey];

    if (saved && Array.isArray(saved.results) && saved.results.length === TOTAL_TRIES) {
      state.results = saved.results;
      state.currentTry = TOTAL_TRIES - 1;
      state.phase = 'summary';
    } else {
      state.results = [];
      state.currentTry = 0;
      state.phase = 'study';
    }
    renderAll();
  }

  function startPracticeGame() {
    state.isPractice = true;
    state.practiceRun += 1;
    state.palette = generatePalette(Date.now() ^ (state.practiceRun * 9973));
    state.results = [];
    state.currentTry = 0;
    state.phase = 'study';
    playStepSound();
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* =========================================================================
     DYNAMIC HSL MIXER CONSOLE
     ========================================================================= */
  function getPlayerHsl() {
    return {
      h: Number(document.getElementById('inputH').value),
      s: Number(document.getElementById('inputS').value),
      l: Number(document.getElementById('inputL').value)
    };
  }

  function updateSliderVisuals() {
    const { h, s, l } = getPlayerHsl();
    const hex = rgbToHex(hslToRgb(h, s, l));

    document.getElementById('guessFill').style.backgroundColor = hex;
    document.getElementById('guessCode').textContent = hex;
    document.getElementById('readoutH').textContent = `${h}°`;
    document.getElementById('readoutS').textContent = `${s}%`;
    document.getElementById('readoutL').textContent = `${l}%`;

    document.getElementById('inputS').style.background =
      `linear-gradient(90deg, hsl(${h}, 0%, ${l}%), hsl(${h}, 100%, ${l}%))`;
    document.getElementById('inputL').style.background =
      `linear-gradient(90deg, hsl(${h}, ${s}%, 8%), hsl(${h}, ${s}%, 50%), hsl(${h}, ${s}%, 92%))`;
  }

  function resetSlidersToCenter() {
    document.getElementById('inputH').value = 180;
    document.getElementById('inputS').value = 50;
    document.getElementById('inputL').value = 50;
    updateSliderVisuals();
  }

  /* =========================================================================
     RENDERING
     ========================================================================= */
  function renderHeaderStats() {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
    document.getElementById('editionLabel').textContent = state.isPractice
      ? `PRACTICE SET #${pad3(state.practiceRun)} · ${dateStr}`
      : `EDITION NO. ${pad3(getDailyNumber())} · ${dateStr}`;
    document.getElementById('streakVal').textContent = String(store.streak);
    document.getElementById('bestVal').textContent = store.bestScore.toLocaleString();
    document.getElementById('modeBadge').textContent = state.isPractice ? 'PRACTICE SCORE' : 'DAILY SCORE';
  }

  function renderTriesStrip() {
    const track = document.getElementById('triesTrack');
    track.innerHTML = '';
    for (let i = 0; i < TOTAL_TRIES; i++) {
      const chip = document.createElement('div');
      chip.className = 'try-chip';
      if (state.phase !== 'summary' && i === state.currentTry) chip.classList.add('is-active');

      const res = state.results[i];
      if (res) {
        chip.innerHTML = `
          <div class="try-chip-dots">
            <span style="background:${res.targetHex}"></span>
            <span style="background:${res.guessHex}"></span>
          </div>
          <span class="try-chip-pts">${res.pts}</span>
        `;
      } else {
        chip.innerHTML = `
          <div class="try-chip-dots"><span></span></div>
          <span class="try-chip-pts">0${i + 1}</span>
        `;
      }
      track.appendChild(chip);
    }
    document.getElementById('totalScoreVal').textContent = getTotalScore().toLocaleString();
  }

  function setAmbientAccent(color) {
    document.documentElement.style.setProperty('--ambient', color);
  }

  function renderStage() {
    const stageEl = document.getElementById('gameStage');
    const summaryEl = document.getElementById('summaryCard');

    if (state.phase === 'summary') {
      stageEl.hidden = true;
      summaryEl.hidden = false;
      setAmbientAccent('#141311');
      renderSummary();
      return;
    }

    stageEl.hidden = false;
    summaryEl.hidden = true;

    const target = state.palette[state.currentTry];
    const targetHex = rgbToHex(hslToRgb(target.h, target.s, target.l));
    const swatchStage = document.getElementById('swatchStage');
    const targetFill = document.getElementById('targetFill');
    const targetVeil = document.getElementById('targetVeil');
    const targetCode = document.getElementById('targetCode');
    const targetLot = document.getElementById('targetLot');
    const guessCard = document.getElementById('guessCard');
    const revealPanel = document.getElementById('revealPanel');

    const studyControls = document.getElementById('studyControls');
    const mixControls = document.getElementById('mixControls');
    const revealControls = document.getElementById('revealControls');

    const tryNumStr = `0${state.currentTry + 1}`;
    document.getElementById('colorTitle').textContent = target.name;
    targetLot.textContent = `LOT ${tryNumStr} / 05`;

    if (state.phase === 'study') {
      setAmbientAccent(targetHex);
      document.getElementById('tryKicker').textContent = `SPECIMEN ${tryNumStr} / 05 · OBSERVE`;
      document.getElementById('phasePill').textContent = 'STUDY SWATCH';

      swatchStage.hidden = false;
      swatchStage.classList.remove('is-split');
      targetFill.style.backgroundColor = targetHex;
      targetVeil.hidden = true;
      targetCode.textContent = 'MEMORIZE';
      guessCard.hidden = true;
      revealPanel.hidden = true;

      studyControls.hidden = false;
      mixControls.hidden = true;
      revealControls.hidden = true;
      return;
    }

    if (state.phase === 'mix') {
      setAmbientAccent('#141311');
      document.getElementById('tryKicker').textContent = `SPECIMEN ${tryNumStr} / 05 · RECONSTRUCT`;
      document.getElementById('phasePill').textContent = 'SHUTTER CLOSED';

      swatchStage.hidden = false;
      swatchStage.classList.add('is-split');
      targetFill.style.backgroundColor = '#161615';
      targetVeil.hidden = false;
      targetCode.textContent = 'CONCEALED';
      guessCard.hidden = false;
      revealPanel.hidden = true;

      studyControls.hidden = true;
      mixControls.hidden = false;
      revealControls.hidden = true;

      document.getElementById('lockGuessBtn').textContent = `Lock In Try ${tryNumStr}`;
      updateSliderVisuals();
      return;
    }

    if (state.phase === 'reveal') {
      const res = state.results[state.currentTry];
      const rank = getTryRank(res.pts);
      setAmbientAccent(res.targetHex);

      document.getElementById('tryKicker').textContent = `SPECIMEN ${tryNumStr} / 05 · COMPARISON`;
      document.getElementById('phasePill').textContent = `${res.targetHex} / ${res.guessHex}`;

      swatchStage.hidden = true;
      revealPanel.hidden = false;

      document.getElementById('seamTarget').style.backgroundColor = res.targetHex;
      document.getElementById('seamGuess').style.backgroundColor = res.guessHex;
      document.getElementById('revealPts').textContent = `+${res.pts.toLocaleString()}`;
      const rankEl = document.getElementById('revealRank');
      rankEl.textContent = rank.label;
      rankEl.style.color = rank.color;
      document.getElementById('revealDelta').textContent =
        `${res.pct}% match · ΔE ${res.deltaE.toFixed(1)} · ${res.targetHex} vs ${res.guessHex}`;

      const bar = document.getElementById('closenessBarFill');
      bar.style.width = '0%';
      bar.style.backgroundColor = rank.color;
      requestAnimationFrame(() => {
        bar.style.width = `${Math.round((res.pts / MAX_PER_TRY) * 100)}%`;
      });

      studyControls.hidden = true;
      mixControls.hidden = true;
      revealControls.hidden = false;

      const nextBtn = document.getElementById('nextTryBtn');
      nextBtn.textContent = state.currentTry < TOTAL_TRIES - 1
        ? `Next Specimen (0${state.currentTry + 2} / 05)`
        : 'View Final Ledger & Share';
    }
  }

  function buildShareText() {
    const total = getTotalScore();
    const rank = getFinalRank(total);
    const label = state.isPractice ? `PRACTICE #${pad3(state.practiceRun)}` : `NO. ${pad3(getDailyNumber())}`;
    const lines = state.results.map(
      (r, i) => `0${i + 1}  ${scoreToPrecisionBar(r.pts)}  ${String(r.pts).padStart(4, ' ')} / ${MAX_PER_TRY}`
    );
    return [
      `PAINTDAILY — ${label}`,
      `SCORE: ${total.toLocaleString()} / ${MAX_TOTAL_SCORE.toLocaleString()} (${rank.toUpperCase()})`,
      '',
      ...lines,
      '',
      `STREAK: ${store.streak} DAY${store.streak === 1 ? '' : 'S'}`
    ].join('\n');
  }

  function renderSummary() {
    const total = getTotalScore();
    const rank = getFinalRank(total);
    const avgPct = Math.round((state.results.reduce((s, r) => s + r.pct, 0) / TOTAL_TRIES) * 10) / 10;

    document.getElementById('summaryKicker').textContent = state.isPractice
      ? `PAINTDAILY PRACTICE #${pad3(state.practiceRun)} COMPLETE`
      : `PAINTDAILY EDITION #${pad3(getDailyNumber())} COMPLETE`;
    document.getElementById('summaryRankTitle').textContent = rank;
    document.getElementById('summaryFinalScore').textContent = total.toLocaleString();
    document.getElementById('summarySub').textContent = `Average perceptual accuracy: ${avgPct}% across 5 specimens`;

    const wrap = document.getElementById('summarySwatches');
    wrap.innerHTML = '';
    state.results.forEach((r, idx) => {
      const card = document.createElement('div');
      card.className = 'sum-card';
      card.innerHTML = `
        <div class="sum-pair">
          <div style="background:${r.targetHex}" title="Target ${r.targetHex}"></div>
          <div style="background:${r.guessHex}" title="Your Mix ${r.guessHex}"></div>
        </div>
        <span class="sum-pts">${r.pts} / 1,000</span>
        <span class="sum-name">0${idx + 1} ${r.name}</span>
      `;
      wrap.appendChild(card);
    });

    document.getElementById('sharePreviewText').textContent = buildShareText();
    document.getElementById('shareToast').textContent = '';
  }

  function renderAll() {
    renderHeaderStats();
    renderTriesStrip();
    renderStage();
  }

  /* =========================================================================
     ACTIONS & PROGRESSION
     ========================================================================= */
  function beginMixing() {
    if (state.phase !== 'study') return;
    playStepSound();
    state.phase = 'mix';
    resetSlidersToCenter();
    renderStage();
  }

  function lockInGuess() {
    if (state.phase !== 'mix') return;
    const target = state.palette[state.currentTry];
    const guess = getPlayerHsl();
    const targetHex = rgbToHex(hslToRgb(target.h, target.s, target.l));
    const guessHex = rgbToHex(hslToRgb(guess.h, guess.s, guess.l));
    const deltaE = computeDeltaE(target, guess);
    const pts = scoreFromDeltaE(deltaE);
    const pct = Math.round((pts / MAX_PER_TRY) * 1000) / 10;

    state.results.push({
      name: target.name,
      target,
      guess,
      targetHex,
      guessHex,
      deltaE,
      pts,
      pct
    });

    playRevealSound(pts);
    state.phase = 'reveal';
    renderAll();
  }

  function advanceAfterReveal() {
    if (state.phase !== 'reveal') return;
    playStepSound();

    if (state.currentTry < TOTAL_TRIES - 1) {
      state.currentTry += 1;
      state.phase = 'study';
      renderAll();
      return;
    }

    state.phase = 'summary';
    const total = getTotalScore();
    if (total > store.bestScore) store.bestScore = total;

    if (!state.isPractice) {
      const todayKey = getTodayKey();
      if (!store.dailyHistory[todayKey]) {
        const y = new Date();
        y.setDate(y.getDate() - 1);
        const yKey = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
        store.streak = store.lastCompletedDate === yKey ? store.streak + 1 : 1;
        store.lastCompletedDate = todayKey;
      }
      store.dailyHistory[todayKey] = { score: total, results: state.results };
    }

    saveStore(store);
    renderAll();
  }

  /* =========================================================================
     SHARE: CLIPBOARD LEDGER & EXPORTABLE SWATCH PLATE PNG
     ========================================================================= */
  function handleCopyShare() {
    const text = buildShareText();
    const toast = document.getElementById('shareToast');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => {
          playStepSound();
          toast.textContent = 'LEDGER COPIED TO CLIPBOARD — READY TO SHARE.';
        },
        () => {
          toast.textContent = 'CLIPBOARD BLOCKED — COPY THE LEDGER ABOVE.';
        }
      );
    } else {
      toast.textContent = 'COPY THE LEDGER ABOVE TO SHARE.';
    }
  }

  function handleDownloadPng() {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 560;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f2ede3';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#fbf9f4';
    ctx.strokeStyle = '#141311';
    ctx.lineWidth = 3;
    ctx.fillRect(36, 36, 888, 488);
    ctx.strokeRect(36, 36, 888, 488);

    const total = getTotalScore();
    const rank = getFinalRank(total);
    const label = state.isPractice ? `PRACTICE SET #${pad3(state.practiceRun)}` : `EDITION NO. ${pad3(getDailyNumber())}`;

    ctx.fillStyle = '#141311';
    ctx.font = '46px Georgia, serif';
    ctx.fillText('PaintDaily', 72, 108);

    ctx.fillStyle = '#767167';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(label, 72, 136);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#141311';
    ctx.font = 'bold 42px monospace';
    ctx.fillText(`${total.toLocaleString()} / 5,000`, 888, 108);
    ctx.fillStyle = '#1b6b48';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(rank.toUpperCase(), 888, 136);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#141311';
    ctx.fillRect(72, 160, 816, 1.5);

    const cardW = 152;
    const gap = 14;
    const startX = 72;
    const startY = 192;

    state.results.forEach((r, i) => {
      const x = startX + i * (cardW + gap);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, startY, cardW, 250);
      ctx.strokeStyle = '#141311';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, startY, cardW, 250);

      ctx.fillStyle = r.targetHex;
      ctx.fillRect(x + 8, startY + 8, (cardW - 16) / 2, 174);
      ctx.fillStyle = r.guessHex;
      ctx.fillRect(x + 8 + (cardW - 16) / 2, startY + 8, (cardW - 16) / 2, 174);

      ctx.fillStyle = '#141311';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(`${r.pts} PTS`, x + 10, startY + 212);

      ctx.fillStyle = '#767167';
      ctx.font = '600 12px monospace';
      ctx.fillText(`${r.targetHex} / ${r.guessHex}`, x + 10, startY + 234);
    });

    ctx.fillStyle = '#767167';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(`LEFT: TARGET SPECIMEN  |  RIGHT: YOUR MIX  |  STREAK: ${store.streak}`, 72, 488);

    const link = document.createElement('a');
    link.download = `paintdaily-${getTodayKey()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();

    playStepSound();
    document.getElementById('shareToast').textContent = 'SWATCH PLATE SAVED AS PNG.';
  }

  /* =========================================================================
     MIDNIGHT CLOCK & EVENT LISTENERS
     ========================================================================= */
  function startMidnightClock() {
    const el = document.getElementById('nextResetClock');
    if (!el) return;
    function tick() {
      const now = new Date();
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      const diff = Math.max(0, Math.floor((midnight - now) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      el.textContent = `${h}:${m}:${s}`;
    }
    tick();
    setInterval(tick, 1000);
  }

  function setupListeners() {
    document.getElementById('startMixBtn').addEventListener('click', beginMixing);
    document.getElementById('lockGuessBtn').addEventListener('click', lockInGuess);
    document.getElementById('nextTryBtn').addEventListener('click', advanceAfterReveal);
    document.getElementById('resetSlidersBtn').addEventListener('click', () => {
      playStepSound();
      resetSlidersToCenter();
    });

    ['inputH', 'inputS', 'inputL'].forEach((id) => {
      document.getElementById(id).addEventListener('input', updateSliderVisuals);
    });

    document.getElementById('copyShareBtn').addEventListener('click', handleCopyShare);
    document.getElementById('downloadPngBtn').addEventListener('click', handleDownloadPng);
    document.getElementById('practiceModeBtn').addEventListener('click', startPracticeGame);

    const soundBtn = document.getElementById('soundBtn');
    const soundOnIcon = document.getElementById('soundOnIcon');
    const soundOffIcon = document.getElementById('soundOffIcon');
    soundBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      soundBtn.setAttribute('aria-pressed', String(soundEnabled));
      soundOnIcon.hidden = !soundEnabled;
      soundOffIcon.hidden = soundEnabled;
      if (soundEnabled) playStepSound();
    });

    const rulesDialog = document.getElementById('rulesDialog');
    document.getElementById('howToBtn').addEventListener('click', () => rulesDialog.showModal());
    document.getElementById('closeRulesBtn').addEventListener('click', () => rulesDialog.close());
    document.getElementById('gotItRulesBtn').addEventListener('click', () => rulesDialog.close());
    rulesDialog.addEventListener('click', (e) => {
      if (e.target === rulesDialog) rulesDialog.close();
    });

    document.addEventListener('keydown', (e) => {
      if (rulesDialog.open) return;
      if (e.key === 'Enter') {
        if (state.phase === 'study') {
          e.preventDefault();
          beginMixing();
        } else if (state.phase === 'reveal') {
          e.preventDefault();
          advanceAfterReveal();
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    setupListeners();
    startMidnightClock();
    startDailyGame();
  });
})();
