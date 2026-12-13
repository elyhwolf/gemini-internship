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
  // 3. INTERACTIVE TELESCOPE / AURORA SPECTRUM SCANNER
  // --------------------------------------------------------------------------
  const lensDlg = document.getElementById('lensDialog');
  const lensCanvas = document.getElementById('lensCanvas');
  const lensCtx = lensCanvas ? lensCanvas.getContext('2d') : null;
  const lensReadout = document.getElementById('lensReadout');
  const lensState = { mode: 'telescope', panX: 0, panY: 0, raf: null, target: null };

  const LENS_TARGETS = {
    telescope: [
      { x: 140, y: 185, name: 'Train 2066A Gliding Along Amber Valley', color: '#f59e0b' },
      { x: 320, y: 120, name: 'Downtown Central Spire & Clocktower', color: '#38bdf8' },
      { x: 430, y: 165, name: 'Snow-Capped Mountain Terrain Ridge', color: '#e2e8f0' }
    ],
    aurora: [
      { x: 150, y: 110, name: 'Emerald Solar-Wind Curtain (557.7 nm)', color: '#34d399' },
      { x: 290, y: 95, name: 'Violet Nitrogen Ion Band (427.8 nm)', color: '#a855f7' },
      { x: 410, y: 140, name: 'Polar Constellation: Northstar Crown', color: '#38bdf8' }
    ]
  };

  function renderLens() {
    if (!lensDlg.open || !lensCtx) { lensState.raf = null; return; }
    const W = lensCanvas.width;
    const H = lensCanvas.height;
    const t = performance.now() * 0.001;
    const isAurora = lensState.mode === 'aurora';

    const g = lensCtx.createLinearGradient(0, 0, 0, H);
    if (isAurora) {
      g.addColorStop(0, '#020617');
      g.addColorStop(0.55, '#062c30');
      g.addColorStop(1, '#0f172a');
    } else {
      g.addColorStop(0, '#1e3a5f');
      g.addColorStop(0.58, '#d97706');
      g.addColorStop(1, '#1f2937');
    }
    lensCtx.fillStyle = g;
    lensCtx.fillRect(0, 0, W, H);

    // Animated aurora ribbons or valley hills
    if (isAurora) {
      for (let b = 0; b < 3; b++) {
        lensCtx.strokeStyle = b === 1 ? 'rgba(168,85,247,0.42)' : 'rgba(52,211,153,0.48)';
        lensCtx.lineWidth = 22;
        lensCtx.beginPath();
        for (let x = 0; x <= W; x += 16) {
          const y = 95 + b * 28 + Math.sin(x * 0.015 + t * (1.2 + b * 0.4) + lensState.panX * 0.02) * 24;
          if (x === 0) lensCtx.moveTo(x, y); else lensCtx.lineTo(x, y);
        }
        lensCtx.stroke();
      }
    } else {
      lensCtx.fillStyle = '#334155';
      lensCtx.beginPath();
      lensCtx.moveTo(0, H);
      lensCtx.lineTo(0, 210);
      lensCtx.lineTo(180 + lensState.panX * 0.2, 145);
      lensCtx.lineTo(360 + lensState.panX * 0.2, 190);
      lensCtx.lineTo(W, 130);
      lensCtx.lineTo(W, H);
      lensCtx.closePath();
      lensCtx.fill();
    }

    // Draw scannable targets & check crosshair lock
    const cx = W * 0.5 + lensState.panX;
    const cy = H * 0.5 + lensState.panY;
    const targets = LENS_TARGETS[lensState.mode] || LENS_TARGETS.telescope;
    let locked = null;
    for (const tg of targets) {
      lensCtx.beginPath();
      lensCtx.arc(tg.x, tg.y, 10 + Math.sin(t * 4) * 2, 0, Math.PI * 2);
      lensCtx.strokeStyle = tg.color;
      lensCtx.lineWidth = 2;
      lensCtx.stroke();
      if (Math.hypot(cx - tg.x, cy - tg.y) < 34) locked = tg;
    }
    lensState.target = locked;

    // Crosshair & brass eyepiece vignette
    lensCtx.strokeStyle = locked ? '#facc15' : 'rgba(255,255,255,0.65)';
    lensCtx.lineWidth = 2;
    lensCtx.beginPath();
    lensCtx.arc(cx, cy, 26, 0, Math.PI * 2);
    lensCtx.moveTo(cx - 38, cy); lensCtx.lineTo(cx - 14, cy);
    lensCtx.moveTo(cx + 14, cy); lensCtx.lineTo(cx + 38, cy);
    lensCtx.moveTo(cx, cy - 38); lensCtx.lineTo(cx, cy - 14);
    lensCtx.moveTo(cx, cy + 14); lensCtx.lineTo(cx, cy + 38);
    lensCtx.stroke();

    if (lensReadout) {
      lensReadout.textContent = locked
        ? `LOCKED ON: ${locked.name} — Click Log Observation!`
        : 'Move your cursor across the lens to lock onto a landmark or wave.';
    }
    lensState.raf = requestAnimationFrame(renderLens);
  }

  lensCanvas?.addEventListener('pointermove', (e) => {
    const r = lensCanvas.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width) * lensCanvas.width;
    const my = ((e.clientY - r.top) / r.height) * lensCanvas.height;
    lensState.panX = mx - lensCanvas.width * 0.5;
    lensState.panY = my - lensCanvas.height * 0.5;
  });
  document.getElementById('lensSnapBtn')?.addEventListener('click', () => {
    audio.playSynthChord(lensState.mode === 'aurora' ? 'dj' : 'synth');
    const name = lensState.target ? lensState.target.name : 'Wide Horizon Panorama';
    announcePA(`Logged Observation: ${name}!`);
  });
  document.getElementById('closeLensBtn')?.addEventListener('click', () => lensDlg.close());

  function openLens(mode = 'telescope') {
    lensState.mode = mode;
    const titleEl = document.getElementById('lensTitle');
    const kickEl = document.getElementById('lensKicker');
    if (titleEl) titleEl.textContent = mode === 'aurora' ? 'Aurora Borealis Spectrum Observatory' : 'Brass Valley Telescope';
    if (kickEl) kickEl.textContent = mode === 'aurora' ? 'AURORA TERMINUS · SPECTRUM' : 'AMBER CROSSING · OPTICS';
    if (!lensDlg.open) lensDlg.showModal();
    if (!lensState.raf) renderLens();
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
        <button type="button" class="btn-primary" data-vinyl-idx="${i}">Spin Record</button>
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
