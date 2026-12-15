/* ============================================================================
   NOWHERE LINE — INTERACTIVE PLAYABLE ACTIVITY MODALS (v59)
   1. Dream Alley Watercolor Easel (live freehand painting canvas)
   2. Starlight Cyber-Claw Crane Machine (live physics claw grabber)
   3. Brass Valley Telescope & Aurora Spectrum Scanner (interactive optics)
   4. Amber Crossing Vintage Vinyl Crate (flip & spin playable synth records)
   ============================================================================ */

export function initPlayableActivityModals({ audio, announcePA }) {
  // --------------------------------------------------------------------------
  // 1. DREAM ALLEY WATERCOLOR EASEL
  // --------------------------------------------------------------------------
  const easelDlg = document.getElementById('easelDialog');
  const easelCanvas = document.getElementById('easelCanvas');
  const easelCtx = easelCanvas ? easelCanvas.getContext('2d') : null;
  const easelColorsEl = document.getElementById('easelColors');
  const easelBrushEl = document.getElementById('easelBrushSize');
  const PALETTE = ['#1e293b', '#dc2626', '#f97316', '#facc15', '#16a34a', '#0ea5e9', '#6366f1', '#ec4899', '#8b5a2b', '#fefcf6'];
  let brushColor = '#0ea5e9';
  let easelDrawing = false;
  let easelInit = false;

  function resetEaselCanvas() {
    if (!easelCtx) return;
    const g = easelCtx.createLinearGradient(0, 0, 0, easelCanvas.height);
    g.addColorStop(0, '#fef9ef');
    g.addColorStop(0.62, '#fde8c8');
    g.addColorStop(1, '#e6f4ea');
    easelCtx.fillStyle = g;
    easelCtx.fillRect(0, 0, easelCanvas.width, easelCanvas.height);
    // Subtle horizon pencil guide
    easelCtx.strokeStyle = 'rgba(120, 90, 60, 0.16)';
    easelCtx.lineWidth = 1;
    easelCtx.beginPath();
    easelCtx.moveTo(0, 210);
    easelCtx.lineTo(easelCanvas.width, 210);
    easelCtx.stroke();
  }

  if (easelColorsEl && easelCanvas) {
    PALETTE.forEach((col, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'easel-swatch' + (i === 5 ? ' is-active' : '');
      btn.style.background = col;
      btn.addEventListener('click', () => {
        brushColor = col;
        easelColorsEl.querySelectorAll('.easel-swatch').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
      });
      easelColorsEl.appendChild(btn);
    });

    const getPos = (e) => {
      const r = easelCanvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * easelCanvas.width,
        y: ((e.clientY - r.top) / r.height) * easelCanvas.height
      };
    };

    easelCanvas.addEventListener('pointerdown', (e) => {
      easelDrawing = true;
      easelCanvas.setPointerCapture(e.pointerId);
      const p = getPos(e);
      easelCtx.beginPath();
      easelCtx.moveTo(p.x, p.y);
      easelCtx.fillStyle = brushColor;
      easelCtx.arc(p.x, p.y, Number(easelBrushEl.value) * 0.5, 0, Math.PI * 2);
      easelCtx.fill();
    });
    easelCanvas.addEventListener('pointermove', (e) => {
      if (!easelDrawing) return;
      const p = getPos(e);
      easelCtx.strokeStyle = brushColor;
      easelCtx.lineWidth = Number(easelBrushEl.value);
      easelCtx.lineCap = 'round';
      easelCtx.lineJoin = 'round';
      easelCtx.lineTo(p.x, p.y);
      easelCtx.stroke();
      easelCtx.beginPath();
      easelCtx.moveTo(p.x, p.y);
    });
    const stopDraw = () => { easelDrawing = false; };
    easelCanvas.addEventListener('pointerup', stopDraw);
    easelCanvas.addEventListener('pointercancel', stopDraw);
  }

  document.getElementById('easelClearBtn')?.addEventListener('click', () => {
    resetEaselCanvas();
    audio.playServiceBell();
  });
  document.getElementById('closeEaselBtn')?.addEventListener('click', () => easelDlg.close());

  function openEasel() {
    if (!easelInit) { resetEaselCanvas(); easelInit = true; }
    if (!easelDlg.open) easelDlg.showModal();
  }

  // --------------------------------------------------------------------------
  // 2. STARLIGHT CYBER-CLAW CAPSULE CRANE
  // --------------------------------------------------------------------------
  const clawDlg = document.getElementById('clawDialog');
  const clawCanvas = document.getElementById('clawCanvas');
  const clawCtx = clawCanvas ? clawCanvas.getContext('2d') : null;
  const clawStatus = document.getElementById('clawStatus');
  const clawState = {
    x: 250, y: 46, phase: 'idle', moveDir: 0, grabbed: null, raf: null,
    capsules: []
  };

  function seedCapsules() {
    const prizes = [
      { name: 'Mini Train 2066A Capsule', color: '#38bdf8' },
      { name: 'Golden Capybara Plush', color: '#facc15' },
      { name: 'Neon Synth Keychain', color: '#ec4899' },
      { name: 'Aurora Crystal Orb', color: '#34d399' },
      { name: 'Starlight Conductor Pin', color: '#a855f7' },
      { name: 'Retro Ticket Token', color: '#f97316' }
    ];
    clawState.capsules = prizes.map((p, i) => ({
      ...p, x: 96 + i * 64 + (Math.random() - 0.5) * 14, y: 286 - (i % 2) * 14, caught: false
    }));
  }

  function renderClawFrame() {
    if (!clawDlg.open || !clawCtx) { clawState.raf = null; return; }
    const W = clawCanvas.width;
    const H = clawCanvas.height;
    if (clawState.phase === 'idle' && clawState.moveDir !== 0) {
      clawState.x = Math.max(66, Math.min(W - 66, clawState.x + clawState.moveDir * 3.8));
    } else if (clawState.phase === 'down') {
      clawState.y += 4.2;
      if (clawState.y >= 264) {
        let hit = null;
        for (const c of clawState.capsules) {
          if (!c.caught && Math.abs(c.x - clawState.x) < 26) { hit = c; break; }
        }
        clawState.grabbed = hit;
        clawState.phase = 'up';
        audio.playValidatorBeep();
      }
    } else if (clawState.phase === 'up') {
      clawState.y -= 3.6;
      if (clawState.grabbed) {
        clawState.grabbed.x = clawState.x;
        clawState.grabbed.y = clawState.y + 20;
      }
      if (clawState.y <= 46) {
        clawState.y = 46;
        clawState.phase = clawState.grabbed ? 'return' : 'idle';
        if (!clawState.grabbed && clawStatus) clawStatus.textContent = 'Missed! Line up directly over a glowing capsule and try again.';
      }
    } else if (clawState.phase === 'return') {
      clawState.x += (64 - clawState.x) * 0.08;
      if (clawState.grabbed) {
        clawState.grabbed.x = clawState.x;
        clawState.grabbed.y = clawState.y + 20;
      }
      if (Math.abs(clawState.x - 64) < 5) {
        if (clawState.grabbed) {
          clawState.grabbed.caught = true;
          const prizeName = clawState.grabbed.name;
          clawState.grabbed = null;
          audio.playSynthChord('dj');
          if (clawStatus) clawStatus.textContent = `PRIZE WON: ${prizeName}!`;
          announcePA(`Starlight Cyber-Claw: Won ${prizeName}!`);
          if (clawState.capsules.every((c) => c.caught)) seedCapsules();
        }
        clawState.phase = 'idle';
      }
    }

    // Draw cyber-claw cabinet
    clawCtx.fillStyle = '#071022';
    clawCtx.fillRect(0, 0, W, H);
    // Neon rail
    clawCtx.fillStyle = '#1e293b';
    clawCtx.fillRect(20, 22, W - 40, 12);
    // Prize chute on left
    clawCtx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    clawCtx.fillRect(20, 232, 72, 92);
    clawCtx.strokeStyle = '#38bdf8';
    clawCtx.strokeRect(20, 232, 72, 92);
    clawCtx.fillStyle = '#7dd3fc';
    clawCtx.font = 'bold 10px monospace';
    clawCtx.fillText('CHUTE', 37, 252);

    // Cable & claw pincers
    clawCtx.strokeStyle = '#94a3b8';
    clawCtx.lineWidth = 3;
    clawCtx.beginPath();
    clawCtx.moveTo(clawState.x, 34);
    clawCtx.lineTo(clawState.x, clawState.y);
    clawCtx.stroke();
    clawCtx.fillStyle = '#38bdf8';
    clawCtx.fillRect(clawState.x - 14, clawState.y - 6, 28, 12);
    const spread = clawState.phase === 'up' || clawState.phase === 'return' ? 11 : 19;
    clawCtx.strokeStyle = '#e2e8f0';
    clawCtx.lineWidth = 3;
    clawCtx.beginPath();
    clawCtx.moveTo(clawState.x - 8, clawState.y + 6);
    clawCtx.lineTo(clawState.x - spread, clawState.y + 24);
    clawCtx.moveTo(clawState.x + 8, clawState.y + 6);
    clawCtx.lineTo(clawState.x + spread, clawState.y + 24);
    clawCtx.stroke();

    // Floor & glowing capsules
    clawCtx.fillStyle = '#0f172a';
    clawCtx.fillRect(92, 304, W - 112, 20);
    for (const c of clawState.capsules) {
      if (c.caught) continue;
      clawCtx.beginPath();
      clawCtx.arc(c.x, c.y, 17, 0, Math.PI * 2);
      clawCtx.fillStyle = c.color;
      clawCtx.fill();
      clawCtx.beginPath();
      clawCtx.arc(c.x, c.y, 17, 0, Math.PI);
      clawCtx.fillStyle = 'rgba(255,255,255,0.42)';
      clawCtx.fill();
      clawCtx.strokeStyle = '#0f172a';
      clawCtx.lineWidth = 2;
      clawCtx.stroke();
    }
    clawState.raf = requestAnimationFrame(renderClawFrame);
  }

  function dropClaw() {
    if (clawState.phase !== 'idle') return;
    clawState.phase = 'down';
    audio.playServiceBell();
    if (clawStatus) clawStatus.textContent = 'Lowering cyber-claw...';
  }

  const bindHold = (id, dir) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerdown', () => { clawState.moveDir = dir; });
    el.addEventListener('pointerup', () => { clawState.moveDir = 0; });
    el.addEventListener('pointerleave', () => { clawState.moveDir = 0; });
  };
  bindHold('clawLeftBtn', -1);
  bindHold('clawRightBtn', 1);
  document.getElementById('clawDropBtn')?.addEventListener('click', dropClaw);
  document.getElementById('closeClawBtn')?.addEventListener('click', () => clawDlg.close());

  window.addEventListener('keydown', (e) => {
    if (!clawDlg?.open) return;
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') clawState.moveDir = -1;
    if (e.code === 'KeyD' || e.code === 'ArrowRight') clawState.moveDir = 1;
    if (e.code === 'Space') { e.preventDefault(); dropClaw(); }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'KeyA' || e.code === 'ArrowLeft' || e.code === 'KeyD' || e.code === 'ArrowRight') clawState.moveDir = 0;
  });

  function openClaw() {
    if (!clawState.capsules.length) seedCapsules();
    clawState.phase = 'idle';
    clawState.x = 250;
    clawState.y = 46;
    if (!clawDlg.open) clawDlg.showModal();
    if (!clawState.raf) renderClawFrame();
  }

  // --------------------------------------------------------------------------
  // 3. INTERACTIVE TELESCOPE / AURORA SPECTRUM SCANNER (3-Target Lock & Calibrate)
  // --------------------------------------------------------------------------
  const lensDlg = document.getElementById('lensDialog');
  const lensCanvas = document.getElementById('lensCanvas');
  const lensCtx = lensCanvas ? lensCanvas.getContext('2d') : null;
  const lensReadout = document.getElementById('lensReadout');
  const lensChecklist = document.getElementById('lensChecklist');
  const lensProgressPill = document.getElementById('lensProgressPill');
  const lensSnapBtn = document.getElementById('lensSnapBtn');

  const LENS_STARS = Array.from({ length: 78 }, (_, i) => ({
    x: ((i * 197.3) % 560),
    y: ((i * 89.7) % 270),
    r: 0.7 + (i % 3) * 0.55,
    phase: i * 0.9
  }));

  const LENS_TARGETS = {
    telescope: [
      { id: 'train', baseX: 155, baseY: 205, driftX: 28, driftY: 6, speed: 0.75, short: 'CAR 2066A', code: '42.4° N', name: 'Train 2066A Gliding Along Amber Valley', color: '#f59e0b' },
      { id: 'spire', baseX: 300, baseY: 122, driftX: 14, driftY: 10, speed: 0.55, short: 'CENTRAL SPIRE', code: '118.2° E', name: 'Downtown Central Spire & Clocktower', color: '#38bdf8' },
      { id: 'ridge', baseX: 432, baseY: 168, driftX: 18, driftY: 12, speed: 0.65, short: 'ALPINE RIDGE', code: '204.8° N', name: 'Snow-Capped Mountain Terrain Ridge', color: '#e2e8f0' }
    ],
    aurora: [
      { id: 'emerald', baseX: 158, baseY: 128, driftX: 26, driftY: 18, speed: 0.85, short: '557.7 nm O₂', code: 'EMERALD BAND', name: 'Emerald Solar-Wind Curtain (557.7 nm)', color: '#34d399' },
      { id: 'violet', baseX: 298, baseY: 106, driftX: 22, driftY: 16, speed: 0.95, short: '427.8 nm N₂+', code: 'VIOLET ION', name: 'Violet Nitrogen Ion Band (427.8 nm)', color: '#a855f7' },
      { id: 'crown', baseX: 424, baseY: 156, driftX: 20, driftY: 14, speed: 0.70, short: 'NORTHSTAR', code: 'POLAR CROWN', name: 'Polar Constellation: Northstar Crown', color: '#38bdf8' }
    ]
  };

  const lensState = {
    mode: 'telescope',
    cx: 280,
    cy: 165,
    raf: null,
    target: null,
    focus: 0,
    flash: 0,
    lastTime: 0,
    logged: new Set()
  };

  function syncLensChecklistUI() {
    const targets = LENS_TARGETS[lensState.mode] || LENS_TARGETS.telescope;
    const doneCount = lensState.logged.size;
    const allDone = doneCount >= targets.length;
    if (lensProgressPill) {
      lensProgressPill.textContent = allDone ? `SURVEY COMPLETE · ${doneCount} / ${targets.length}` : `SCANNED ${doneCount} / ${targets.length}`;
      lensProgressPill.classList.toggle('is-done', allDone);
    }
    if (lensChecklist) {
      lensChecklist.innerHTML = targets.map((tg) => {
        const logged = lensState.logged.has(tg.id);
        return `<div class="lens-chip${logged ? ' is-logged' : ''}">
          <strong>${logged ? '[OK] ' : ''}${tg.short}</strong>
          <span>${logged ? 'SIGNAL LOGGED' : tg.code}</span>
        </div>`;
      }).join('');
    }
    if (lensSnapBtn) {
      if (allDone) {
        lensSnapBtn.textContent = 'New Survey';
        lensSnapBtn.classList.remove('is-ready');
      } else {
        const ready = Boolean(lensState.target && !lensState.logged.has(lensState.target.id) && lensState.focus >= 0.95);
        lensSnapBtn.textContent = ready ? 'Capture Locked Signal' : 'Capture Signal';
        lensSnapBtn.classList.toggle('is-ready', ready);
      }
    }
  }

  function attemptLensCapture() {
    const targets = LENS_TARGETS[lensState.mode] || LENS_TARGETS.telescope;
    if (lensState.logged.size >= targets.length) {
      lensState.logged.clear();
      lensState.focus = 0;
      audio.playServiceBell();
      syncLensChecklistUI();
      return;
    }
    const tg = lensState.target;
    if (!tg) {
      audio.playMetalClank();
      if (lensReadout) lensReadout.textContent = 'No signal in reticle — move cursor onto a pulsing target ring first!';
      return;
    }
    if (lensState.logged.has(tg.id)) {
      audio.playValidatorBeep();
      if (lensReadout) lensReadout.textContent = `${tg.short} already logged — pan to another pulsing signal!`;
      return;
    }
    if (lensState.focus < 0.75) {
      audio.playMetalClank();
      if (lensReadout) lensReadout.textContent = `Hold reticle steady on ${tg.short} until focus reaches 100%!`;
      return;
    }
    lensState.logged.add(tg.id);
    lensState.flash = 1.0;
    lensState.focus = 0;
    audio.playSynthChord(lensState.mode === 'aurora' ? 'dj' : 'synth');
    syncLensChecklistUI();
    if (lensState.logged.size >= targets.length) {
      audio.playServiceBell();
      announcePA(`${lensState.mode === 'aurora' ? 'Aurora Spectrum Survey' : 'Valley Optics Survey'} COMPLETE (3 / 3 signals logged)!`);
    } else {
      announcePA(`Captured Optical Signal (${lensState.logged.size}/3): ${tg.name}`);
    }
  }

  function renderLens(nowTs = performance.now()) {
    if (!lensDlg.open || !lensCtx) { lensState.raf = null; return; }
    const dt = Math.min(0.05, Math.max(0.004, (nowTs - (lensState.lastTime || nowTs)) * 0.001));
    lensState.lastTime = nowTs;
    const W = lensCanvas.width;
    const H = lensCanvas.height;
    const t = nowTs * 0.001;
    const isAurora = lensState.mode === 'aurora';

    // Sky gradient
    const g = lensCtx.createLinearGradient(0, 0, 0, H);
    if (isAurora) {
      g.addColorStop(0, '#020617');
      g.addColorStop(0.55, '#05242c');
      g.addColorStop(1, '#0b1324');
    } else {
      g.addColorStop(0, '#0f2744');
      g.addColorStop(0.58, '#b45309');
      g.addColorStop(1, '#111827');
    }
    lensCtx.fillStyle = g;
    lensCtx.fillRect(0, 0, W, H);

    // Subtle twinkling stars
    for (const s of LENS_STARS) {
      const a = (isAurora ? 0.55 : 0.25) + Math.sin(t * 2.4 + s.phase) * 0.25;
      lensCtx.fillStyle = `rgba(226,232,240,${a.toFixed(2)})`;
      lensCtx.beginPath();
      lensCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      lensCtx.fill();
    }

    // Animated aurora ribbons or distant valley ridges
    if (isAurora) {
      for (let b = 0; b < 3; b++) {
        lensCtx.strokeStyle = b === 1 ? 'rgba(168,85,247,0.38)' : 'rgba(52,211,153,0.42)';
        lensCtx.lineWidth = 24;
        lensCtx.beginPath();
        for (let x = 0; x <= W; x += 14) {
          const y = 96 + b * 34 + Math.sin(x * 0.013 + t * (1.1 + b * 0.35)) * 22 + Math.cos(x * 0.007 - t * 0.6) * 10;
          if (x === 0) lensCtx.moveTo(x, y); else lensCtx.lineTo(x, y);
        }
        lensCtx.stroke();
      }
    } else {
      lensCtx.fillStyle = '#1e293b';
      lensCtx.beginPath();
      lensCtx.moveTo(0, H);
      lensCtx.lineTo(0, 224);
      lensCtx.lineTo(150, 152);
      lensCtx.lineTo(295, 198);
      lensCtx.lineTo(440, 134);
      lensCtx.lineTo(W, 185);
      lensCtx.lineTo(W, H);
      lensCtx.closePath();
      lensCtx.fill();
    }

    // Update & draw 3 drifting optical targets
    const targets = LENS_TARGETS[lensState.mode] || LENS_TARGETS.telescope;
    let locked = null;
    for (let i = 0; i < targets.length; i++) {
      const tg = targets[i];
      const tx = tg.baseX + Math.sin(t * tg.speed + i * 2.1) * tg.driftX;
      const ty = tg.baseY + Math.cos(t * tg.speed * 0.8 + i * 1.4) * tg.driftY;
      const logged = lensState.logged.has(tg.id);
      const dist = Math.hypot(lensState.cx - tx, lensState.cy - ty);
      if (dist < 32 && !locked) locked = { ...tg, tx, ty };

      lensCtx.beginPath();
      lensCtx.arc(tx, ty, logged ? 10 : 12 + Math.sin(t * 4.5 + i) * 2.5, 0, Math.PI * 2);
      lensCtx.strokeStyle = logged ? '#34d399' : tg.color;
      lensCtx.lineWidth = logged ? 2.5 : 2;
      lensCtx.stroke();

      lensCtx.fillStyle = logged ? 'rgba(52,211,153,0.28)' : 'rgba(255,255,255,0.12)';
      lensCtx.fill();

      lensCtx.font = '700 10px monospace';
      lensCtx.fillStyle = logged ? '#6ee7b7' : '#e2e8f0';
      lensCtx.fillText(logged ? `${tg.short} [OK]` : tg.short, tx + 16, ty + 4);
    }

    // Smooth focus calibration progress while holding reticle on an unlogged target
    if (locked && !lensState.logged.has(locked.id)) {
      lensState.focus = Math.min(1, lensState.focus + dt * 1.55);
    } else {
      lensState.focus = Math.max(0, lensState.focus - dt * 2.2);
    }
    lensState.target = locked;

    // Crosshair + radial focus lock-on arc
    const cx = lensState.cx;
    const cy = lensState.cy;
    const focusReady = Boolean(locked && !lensState.logged.has(locked.id) && lensState.focus >= 0.95);
    lensCtx.strokeStyle = focusReady ? '#34d399' : (locked ? '#facc15' : 'rgba(226,232,240,0.68)');
    lensCtx.lineWidth = 2;
    lensCtx.beginPath();
    lensCtx.arc(cx, cy, 26, 0, Math.PI * 2);
    lensCtx.moveTo(cx - 38, cy); lensCtx.lineTo(cx - 14, cy);
    lensCtx.moveTo(cx + 14, cy); lensCtx.lineTo(cx + 38, cy);
    lensCtx.moveTo(cx, cy - 38); lensCtx.lineTo(cx, cy - 14);
    lensCtx.moveTo(cx, cy + 14); lensCtx.lineTo(cx, cy + 38);
    lensCtx.stroke();

    if (lensState.focus > 0.02) {
      lensCtx.beginPath();
      lensCtx.arc(cx, cy, 32, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * lensState.focus);
      lensCtx.strokeStyle = focusReady ? '#34d399' : '#fbbf24';
      lensCtx.lineWidth = 3.5;
      lensCtx.stroke();
    }

    // Optical perimeter telemetry HUD inside lens
    const az = (120 + (cx / W) * 140).toFixed(1);
    const el = (62 - (cy / H) * 44).toFixed(1);
    lensCtx.fillStyle = 'rgba(2, 6, 23, 0.65)';
    lensCtx.fillRect(10, 10, 210, 22);
    lensCtx.font = '700 10px monospace';
    lensCtx.fillStyle = '#94a3b8';
    lensCtx.fillText(`AZ ${az}° · EL ${el}° · FOCUS ${Math.round(lensState.focus * 100)}%`, 18, 25);

    // Camera shutter flash when signal captured
    if (lensState.flash > 0) {
      lensCtx.fillStyle = `rgba(255,255,255,${(lensState.flash * 0.55).toFixed(2)})`;
      lensCtx.fillRect(0, 0, W, H);
      lensState.flash = Math.max(0, lensState.flash - dt * 3.4);
    }

    if (lensReadout) {
      if (lensState.logged.size >= targets.length) {
        lensReadout.textContent = 'SURVEY COMPLETE! All 3 signals calibrated & logged. Click New Survey to scan again.';
      } else if (focusReady) {
        lensReadout.textContent = `FOCUS LOCKED (100%): ${locked.name} — Click canvas or Capture Locked Signal!`;
      } else if (locked && !lensState.logged.has(locked.id)) {
        lensReadout.textContent = `CALIBRATING ${locked.short}... ${Math.round(lensState.focus * 100)}% — Hold reticle steady!`;
      } else {
        lensReadout.textContent = `Pan crosshair over a pulsing target ring to calibrate focus (${lensState.logged.size}/3 logged).`;
      }
    }
    if (lensSnapBtn && lensState.logged.size < targets.length) {
      lensSnapBtn.textContent = focusReady ? 'Capture Locked Signal' : 'Capture Signal';
      lensSnapBtn.classList.toggle('is-ready', focusReady);
    }

    lensState.raf = requestAnimationFrame(renderLens);
  }

  lensCanvas?.addEventListener('pointermove', (e) => {
    const r = lensCanvas.getBoundingClientRect();
    lensState.cx = Math.max(24, Math.min(lensCanvas.width - 24, ((e.clientX - r.left) / r.width) * lensCanvas.width));
    lensState.cy = Math.max(24, Math.min(lensCanvas.height - 24, ((e.clientY - r.top) / r.height) * lensCanvas.height));
  });
  lensCanvas?.addEventListener('click', attemptLensCapture);
  lensSnapBtn?.addEventListener('click', attemptLensCapture);
  document.getElementById('closeLensBtn')?.addEventListener('click', () => lensDlg.close());
  window.addEventListener('keydown', (e) => {
    if (lensDlg?.open && e.code === 'Space') {
      e.preventDefault();
      attemptLensCapture();
    }
  });

  function openLens(mode = 'telescope') {
    lensState.mode = mode;
    lensState.logged.clear();
    lensState.focus = 0;
    lensState.flash = 0;
    lensState.cx = lensCanvas ? lensCanvas.width * 0.5 : 280;
    lensState.cy = lensCanvas ? lensCanvas.height * 0.5 : 165;
    lensState.lastTime = performance.now();
    const titleEl = document.getElementById('lensTitle');
    const kickEl = document.getElementById('lensKicker');
    if (titleEl) titleEl.textContent = mode === 'aurora' ? 'Aurora Borealis Spectrum Observatory' : 'Brass Valley Telescope';
    if (kickEl) kickEl.textContent = mode === 'aurora' ? 'AURORA TERMINUS · SPECTRUM SCANNER' : 'AMBER CROSSING · VALLEY OPTICS';
    syncLensChecklistUI();
    if (!lensDlg.open) lensDlg.showModal();
    if (!lensState.raf) renderLens(performance.now());
  }

  // --------------------------------------------------------------------------
  // 4. AMBER CROSSING VINTAGE VINYL CRATE
  // --------------------------------------------------------------------------
  const vinylDlg = document.getElementById('vinylDialog');
  const vinylList = document.getElementById('vinylList');
  const RECORDS = [
    { title: 'Nowhere Express (1978 Press)', artist: 'The Hit Avenue Quartet', style: 'jazz' },
    { title: 'Midnight Over Northstar', artist: 'Aurora Synth Collective', style: 'dj' },
    { title: 'Harbor Fog & Brass', artist: 'Pier 9 Sextet', style: 'synth' },
    { title: 'Pinecrest Campfire Sessions', artist: 'Elena & The Conductors', style: 'jazz' },
    { title: 'Neon Arcade Overdrive 12"', artist: 'Starlight Cruisers', style: 'arcade' }
  ];

  if (vinylList) {
    vinylList.innerHTML = RECORDS.map((rec, i) => `
      <div class="vinyl-row">
        <div class="vinyl-meta">
          <strong>${rec.title}</strong>
          <span>${rec.artist} &middot; 33 RPM Mint Vinyl</span>
        </div>
        <button type="button" class="act-btn is-primary" data-vinyl-idx="${i}">Spin Record</button>
      </div>
    `).join('');
    vinylList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-vinyl-idx]');
      if (!btn) return;
      const rec = RECORDS[Number(btn.dataset.vinylIdx)];
      audio.playSynthChord(rec.style);
      announcePA(`Now spinning "${rec.title}" by ${rec.artist}!`);
    });
  }
  document.getElementById('closeVinylBtn')?.addEventListener('click', () => vinylDlg.close());

  function openVinyl() {
    if (!vinylDlg.open) vinylDlg.showModal();
  }

  return {
    openEasel,
    openClaw,
    openLens,
    openVinyl,
    isAnyOpen: () => Boolean(easelDlg?.open || clawDlg?.open || lensDlg?.open || vinylDlg?.open)
  };
}
