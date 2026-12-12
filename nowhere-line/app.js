(() => {
  'use strict';

  /* =========================================================================
     STATION DEFINITIONS — CALIBRATED TO THE 3 PHOTOREALISTIC PLATES
     u = 0 (outer rail/wall) -> u = 1 (yellow tactile platform edge)
     z = 0 (foreground closest to camera) -> z = 1 (far platform horizon)
     ========================================================================= */
  const STATIONS = {
    'hit-avenue': {
      id: 'hit-avenue',
      name: 'Hit Avenue',
      lineTag: 'TRAINS TO NOWHERE',
      weatherLabel: 'AUTUMN DUSK',
      accent: '#e5833b',
      image: '/nowhere-line/assets/hit-avenue.jpg',
      description: 'Maple leaves drift across wet stone under Victorian lamps as NJ Transit 2066A approaches at sunset.',
      trains: ['Dreamliner', 'Nova Express'],
      defaultTrainPresent: false,
      trainFlip: false, // tracks recede to the right -> matches 2066A side body receding right
      trainStopP: 0.66,
      trainScaleBase: 0.54,
      ambientTint: 'rgba(255, 148, 68, 0.20)',
      trainTint: 'rgba(255, 146, 68, 0.24)',
      rimColor: '#ffb76b',
      shadowAlpha: 0.48,
      wetReflection: false,
      weatherType: 'leaves',
      vanish: { x: 0.735, y: 0.648 },
      trackNear: { x: 0.445, y: 0.985 },
      spawn: { side: 'right', u: 0.48, z: 0.24 },
      platforms: {
        left: {
          nearOuter: { x: 0.02, y: 0.985 },
          nearEdge: { x: 0.205, y: 0.985 },
          farOuter: { x: 0.565, y: 0.665 },
          farEdge: { x: 0.692, y: 0.665 }
        },
        right: {
          nearOuter: { x: 0.97, y: 0.985 },
          nearEdge: { x: 0.685, y: 0.985 },
          farOuter: { x: 0.815, y: 0.665 },
          farEdge: { x: 0.732, y: 0.665 }
        }
      },
      hotspots: [
        { id: 'map', side: 'left', u: 0.28, z: 0.34, label: 'Inspect Hit Avenue System Map', action: 'map' },
        { id: 'validator', side: 'right', u: 0.28, z: 0.42, label: 'Validate Pass at Ticket Validator', action: 'validate' },
        { id: 'board', side: 'right', u: 0.88, z: 0.46, label: 'Step Inside Train 2066A', action: 'board', requiresTrain: true },
        { id: 'board-l', side: 'left', u: 0.88, z: 0.46, label: 'Step Inside Train 2066A', action: 'board', requiresTrain: true }
      ]
    },
    'mountain-terrain': {
      id: 'mountain-terrain',
      name: 'Mountain Terrain',
      lineTag: 'ALPINE CORRIDOR',
      weatherLabel: 'MIST & RAIN',
      accent: '#7aa2d4',
      image: '/nowhere-line/assets/mountain-terrain.jpg',
      description: 'Rain-slicked stone mirrors the warm lamps while storm clouds roll across snow-dusted peaks.',
      trains: ['Pinecrest Ridge', 'Cloudview Summit'],
      defaultTrainPresent: false,
      trainFlip: true, // tracks recede to the left -> mirrors body cleanly while keeping NJ TRANSIT 2066A readable!
      trainStopP: 0.65,
      trainScaleBase: 0.53,
      ambientTint: 'rgba(116, 158, 212, 0.24)',
      trainTint: 'rgba(104, 148, 205, 0.28)',
      rimColor: '#c9ddf5',
      shadowAlpha: 0.42,
      wetReflection: true,
      weatherType: 'rain',
      vanish: { x: 0.245, y: 0.628 },
      trackNear: { x: 0.515, y: 0.985 },
      spawn: { side: 'left', u: 0.46, z: 0.22 },
      platforms: {
        left: {
          nearOuter: { x: 0.025, y: 0.985 },
          nearEdge: { x: 0.345, y: 0.985 },
          farOuter: { x: 0.195, y: 0.648 },
          farEdge: { x: 0.238, y: 0.648 }
        },
        right: {
          nearOuter: { x: 0.975, y: 0.985 },
          nearEdge: { x: 0.685, y: 0.985 },
          farOuter: { x: 0.315, y: 0.648 },
          farEdge: { x: 0.256, y: 0.648 }
        }
      },
      hotspots: [
        { id: 'validator', side: 'left', u: 0.32, z: 0.38, label: 'Validate Pass at Ticket Validator', action: 'validate' },
        { id: 'map', side: 'right', u: 0.32, z: 0.36, label: 'Inspect Schedules & System Map', action: 'map' },
        { id: 'board', side: 'left', u: 0.88, z: 0.45, label: 'Step Inside Train 2066A', action: 'board', requiresTrain: true },
        { id: 'board-r', side: 'right', u: 0.88, z: 0.45, label: 'Step Inside Train 2066A', action: 'board', requiresTrain: true }
      ]
    },
    'dream-alley': {
      id: 'dream-alley',
      name: 'Dream Alley',
      lineTag: 'HUDSON BERGEN LIGHT RAIL',
      weatherLabel: 'CLEAR SUMMER',
      accent: '#38bdf8',
      image: '/nowhere-line/assets/dream-alley.jpg',
      description: 'NJ Transit Light Rail 2066A idles in crisp summer sunlight with its headsign set for Mountain Terrain.',
      trains: ['Mountain Terrain', 'Dreamliner'],
      defaultTrainPresent: true,
      trainFlip: false,
      trainStopP: 0.66,
      trainScaleBase: 0.54,
      ambientTint: 'rgba(255, 244, 210, 0.10)',
      trainTint: 'rgba(255, 248, 224, 0.08)',
      rimColor: '#fff4d4',
      shadowAlpha: 0.52,
      wetReflection: false,
      weatherType: 'sunmotes',
      vanish: { x: 0.74, y: 0.618 },
      trackNear: { x: 0.54, y: 0.985 },
      spawn: { side: 'left', u: 0.5, z: 0.25 },
      platforms: {
        left: {
          nearOuter: { x: 0.025, y: 0.985 },
          nearEdge: { x: 0.265, y: 0.985 },
          farOuter: { x: 0.525, y: 0.675 },
          farEdge: { x: 0.625, y: 0.675 }
        },
        right: {
          nearOuter: { x: 0.98, y: 0.985 },
          nearEdge: { x: 0.795, y: 0.985 },
          farOuter: { x: 0.935, y: 0.68 },
          farEdge: { x: 0.855, y: 0.68 }
        }
      },
      hotspots: [
        { id: 'map', side: 'left', u: 0.26, z: 0.33, label: 'Inspect Dream Alley System Map', action: 'map' },
        { id: 'board-r', side: 'right', u: 0.84, z: 0.46, label: 'Step Inside Train 2066A', action: 'board', requiresTrain: false },
        { id: 'board-l', side: 'left', u: 0.86, z: 0.52, label: 'Step Inside Train 2066A', action: 'board', requiresTrain: false }
      ]
    }
  };

  const STATION_ORDER = ['hit-avenue', 'dream-alley', 'mountain-terrain'];
  const CAM_MODES = ['wide', 'follow', 'pov', 'cabin'];

  /* =========================================================================
     REAL PHOTOREALISTIC HUMAN COMMUTERS (CHROMA-KEYED STUDIO SPRITES)
     ========================================================================= */
  const CHARACTERS = {
    noah: {
      name: 'Noah',
      src: '/nowhere-line/assets/char-noah.jpg',
      frontNaturalFacing: 1,
      backNaturalFacing: 1,
      speed: 1.0,
      heightScale: 1.02
    },
    maya: {
      name: 'Maya',
      src: '/nowhere-line/assets/char-maya.jpg',
      frontNaturalFacing: -1,
      backNaturalFacing: 1,
      speed: 1.1,
      heightScale: 0.96
    },
    kai: {
      name: 'Kai',
      src: '/nowhere-line/assets/char-kai.jpg',
      frontNaturalFacing: 1,
      backNaturalFacing: 1,
      speed: 1.15,
      heightScale: 0.99
    }
  };

  /* =========================================================================
     CHROMA-KEY + SPILL-SUPPRESSION ASSET PROCESSOR (ZERO GREEN HALO)
     ========================================================================= */
  const assets = {
    stations: {},
    humans: {},          // { noah: { front, back }, maya: ..., kai: ... }
    trainNormal: null,   // NJ Transit 2066A chroma-keyed canvas (body receding right)
    trainFlipped: null,  // NJ Transit 2066A mirrored body receding left + legible front fascia
    trainInterior: null  // NJ Transit 2066A interior with transparent windows
  };

  // Reusable scratch canvases for per-frame color grading without allocating memory
  const charScratch = document.createElement('canvas');
  const charScratchCtx = charScratch.getContext('2d');
  const trainScratch = document.createElement('canvas');
  const trainScratchCtx = trainScratch.getContext('2d');

  function chromaKeyPixels(data, hardDom, softDom, minGreen, despillStrength) {
    const len = data.length;
    const range = Math.max(1, hardDom - softDom);
    for (let i = 0; i < len; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const maxRB = r > b ? r : b;
      const gDom = g - maxRB;

      if (g > minGreen && gDom > softDom) {
        if (gDom >= hardDom) {
          data[i + 3] = 0;
        } else {
          const t = (gDom - softDom) / range;
          data[i + 3] = Math.round(255 * (1 - t));
          data[i + 1] = Math.min(g, Math.round(maxRB * 0.96 + 4));
        }
      } else if (despillStrength > 0 && g > minGreen && gDom > 18) {
        data[i + 1] = Math.round(g - (gDom - 18) * despillStrength);
      }
    }
  }

  function cropNonTransparent(srcCanvas) {
    const w = srcCanvas.width;
    const h = srcCanvas.height;
    const data = srcCanvas.getContext('2d').getImageData(0, 0, w, h).data;
    let minX = w, minY = h, maxX = 0, maxY = 0;

    for (let y = 0; y < h; y++) {
      const row = y * w * 4;
      for (let x = 0; x < w; x++) {
        if (data[row + x * 4 + 3] > 65) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX <= minX || maxY <= minY) return srcCanvas;
    const padX = 4;
    const padTop = 4;
    const cx = Math.max(0, minX - padX);
    const cy = Math.max(0, minY - padTop);
    const cw = Math.min(w - cx, (maxX - minX + 1) + padX * 2);
    const ch = Math.min(h - cy, (maxY - minY + 1) + padTop);

    const out = document.createElement('canvas');
    out.width = cw;
    out.height = ch;
    out.getContext('2d').drawImage(srcCanvas, cx, cy, cw, ch, 0, 0, cw, ch);
    return out;
  }

  function processHumanSheet(img) {
    const halfW = Math.floor(img.naturalWidth / 2);
    const h = img.naturalHeight;

    function extractHalf(offsetX) {
      const c = document.createElement('canvas');
      c.width = halfW;
      c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, offsetX, 0, halfW, h, 0, 0, halfW, h);
      const id = g.getImageData(0, 0, halfW, h);
      // Preserves Maya's muted olive sweater while removing 100% of #00FF00 green screen & fringe
      chromaKeyPixels(id.data, 76, 26, 106, 0.72);
      g.putImageData(id, 0, 0);
      return cropNonTransparent(c);
    }

    return {
      front: extractHalf(0),
      back: extractHalf(halfW)
    };
  }

  function processTrainExterior(img) {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const normal = document.createElement('canvas');
    normal.width = w;
    normal.height = h;
    const g = normal.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const id = g.getImageData(0, 0, w, h);
    chromaKeyPixels(id.data, 78, 28, 112, 0.65);
    g.putImageData(id, 0, 0);

    // Create flipped version for left-vanishing Mountain Terrain tracks,
    // keeping NJ TRANSIT logo, diagonal stripes, US flag, and 2066A readable!
    const flipped = document.createElement('canvas');
    flipped.width = w;
    flipped.height = h;
    const fg = flipped.getContext('2d');
    fg.save();
    fg.translate(w, 0);
    fg.scale(-1, 1);
    fg.drawImage(normal, 0, 0);
    fg.restore();

    // Patch the un-mirrored front lower fascia (NJ TRANSIT + flag + 2066A + stripes) cleanly onto the flipped cab front
    const fx = Math.round(w * 0.156);
    const fy = Math.round(h * 0.672);
    const fw = Math.round(w * 0.372);
    const fh = Math.round(h * 0.130);
    const destX = w - fx - fw;
    fg.drawImage(normal, fx, fy, fw, fh, destX, fy, fw, fh);

    return { normal, flipped };
  }

  function processTrainInterior(img) {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const id = g.getImageData(0, 0, w, h);
    // Strict bright neon green threshold so all windows become transparent while dark green door buttons stay intact
    chromaKeyPixels(id.data, 88, 38, 134, 0.55);
    g.putImageData(id, 0, 0);
    return c;
  }

  function loadAllAssets() {
    Object.values(STATIONS).forEach((st) => {
      const img = new Image();
      img.src = st.image;
      assets.stations[st.id] = img;
    });

    Object.entries(CHARACTERS).forEach(([id, def]) => {
      const img = new Image();
      img.onload = () => {
        assets.humans[id] = processHumanSheet(img);
      };
      img.src = def.src;
    });

    const trainImg = new Image();
    trainImg.onload = () => {
      const processed = processTrainExterior(trainImg);
      assets.trainNormal = processed.normal;
      assets.trainFlipped = processed.flipped;
    };
    trainImg.src = '/nowhere-line/assets/train-2066a.jpg';

    const interiorImg = new Image();
    interiorImg.onload = () => {
      assets.trainInterior = processTrainInterior(interiorImg);
    };
    interiorImg.src = '/nowhere-line/assets/train-interior.jpg';
  }

  /* =========================================================================
     SYNTHESIZED SPATIAL WEB AUDIO ENGINE
     ========================================================================= */
  let audioCtx = null;
  let audioEnabled = true;
  let ambientNode = null;
  let lastStepSoundAt = 0;

  function ensureAudio() {
    if (!audioEnabled) return null;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function startStationAmbience(mode) {
    const ctx = ensureAudio();
    if (!ctx) return;
    stopStationAmbience();

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    if (mode === 'cabin-moving') {
      filter.type = 'lowpass';
      filter.frequency.value = 260;
      gain.gain.value = 0.065;
    } else if (mode === 'cabin-idle') {
      filter.type = 'lowpass';
      filter.frequency.value = 180;
      gain.gain.value = 0.032;
    } else if (mode === 'rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 1150;
      filter.Q.value = 0.6;
      gain.gain.value = 0.042;
    } else if (mode === 'leaves') {
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      gain.gain.value = 0.030;
    } else {
      filter.type = 'lowpass';
      filter.frequency.value = 540;
      gain.gain.value = 0.020;
    }

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    ambientNode = noise;
  }

  function stopStationAmbience() {
    if (ambientNode) {
      try { ambientNode.stop(); } catch (_) {}
      ambientNode = null;
    }
  }

  function playFootstep(weatherType, depthZ) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = performance.now();
    if (now - lastStepSoundAt < 250) return;
    lastStepSoundAt = now;

    const vol = 0.036 * (1 - depthZ * 0.5);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(
      state.cameraMode === 'cabin' ? 140 : (weatherType === 'rain' ? 235 : 180),
      ctx.currentTime
    );
    osc.frequency.exponentialRampToValueAtTime(52, ctx.currentTime + 0.06);
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.065);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.07);
  }

  function playStationChime(freq1 = 659.25, freq2 = 523.25) {
    const ctx = ensureAudio();
    if (!ctx) return;
    [freq1, freq2].forEach((freq, idx) => {
      const t = ctx.currentTime + idx * 0.16;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.065, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  function playValidatorBeep() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.setValueAtTime(1320, t + 0.07);
    g.gain.setValueAtTime(0.042, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  function playTrainHorn() {
    const ctx = ensureAudio();
    if (!ctx) return;
    [293.66, 369.99].forEach((freq) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = 880;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.001, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.030, ctx.currentTime + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
      osc.connect(filt);
      filt.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.95);
    });
  }

  /* =========================================================================
     GAME STATE
     ========================================================================= */
  const canvas = document.getElementById('gameCanvas');
  const ctx2d = canvas.getContext('2d');

  const state = {
    started: false,
    stationId: 'hit-avenue',
    charId: 'noah',
    cameraMode: 'wide', // 'wide' | 'follow' | 'pov' | 'cabin'
    passValidated: false,
    hudHidden: false,
    inTransit: false,
    transit: {
      fromId: 'hit-avenue',
      toId: 'dream-alley',
      progress: 0,
      scrollX: 0,
      speedMph: 0,
      startTime: 0,
      durationMs: 4200
    },
    player: {
      side: 'right',
      u: 0.48,
      z: 0.24,
      facing: 1,     // -1 screen-left, 1 screen-right
      pose: 'back',  // 'front' | 'back'
      moving: false,
      walkPhase: 0,
      targetPoint: null
    },
    camera: {
      zoom: 1.05,
      focusX: 0.5,
      focusY: 0.5,
      povLookX: 0,   // -1..1 free look pan in POV mode
      povLookY: 0,   // -0.4..0.4
      cabinDepth: 0.18, // 0..1 walking down the aisle inside 2066A
      cabinLookX: 0,    // -1..1 panning left/right to look out train windows
      cabinWalkPhase: 0
    },
    drag: {
      active: false,
      moved: false,
      lastX: 0,
      lastY: 0
    },
    keys: {},
    train: {
      status: 'waiting', // 'waiting' | 'arriving' | 'boarding' | 'departing'
      countdown: 12,
      progress: 0,
      trainIdx: 0
    },
    activeHotspot: null,
    particles: [],
    ripples: [],
    windowDrops: [],
    paTimer: null
  };

  /* =========================================================================
     PERSPECTIVE & CAMERA PROJECTION
     ========================================================================= */
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function getStationDrawRect() {
    const img = assets.stations[state.stationId];
    const cw = canvas.width;
    const ch = canvas.height;
    const iw = (img && img.naturalWidth) || 1024;
    const ih = (img && img.naturalHeight) || 768;

    const coverScale = Math.max(cw / iw, ch / ih);
    const dw = iw * coverScale * state.camera.zoom;
    const dh = ih * coverScale * state.camera.zoom;

    let dx = cw * 0.5 - state.camera.focusX * dw;
    let dy = ch * 0.5 - state.camera.focusY * dh;

    // Clamp cleanly so we never show black empty letterbox edges
    dx = clamp(dx, cw - dw, 0);
    dy = clamp(dy, ch - dh, 0);

    return { dx, dy, dw, dh };
  }

  function normToScreen(nx, ny, rect) {
    return {
      x: rect.dx + nx * rect.dw,
      y: rect.dy + ny * rect.dh
    };
  }

  function platformToNorm(station, side, u, z) {
    const p = station.platforms[side];
    const pz = 1 - Math.pow(1 - z, 1.45);
    const nxOuter = lerp(p.nearOuter.x, p.farOuter.x, pz);
    const nxEdge = lerp(p.nearEdge.x, p.farEdge.x, pz);
    const ny = lerp(p.nearOuter.y, p.farOuter.y, pz);
    return {
      x: lerp(nxOuter, nxEdge, u),
      y: ny
    };
  }

  function screenToPlatform(sx, sy, rect) {
    const station = STATIONS[state.stationId];
    const nx = (sx - rect.dx) / rect.dw;
    const ny = (sy - rect.dy) / rect.dh;

    let best = null;
    ['left', 'right'].forEach((side) => {
      const p = station.platforms[side];
      const yNear = p.nearOuter.y;
      const yFar = p.farOuter.y;
      const pz = clamp((yNear - ny) / (yNear - yFar), 0, 1);
      const z = 1 - Math.pow(1 - pz, 1 / 1.45);
      const xOuter = lerp(p.nearOuter.x, p.farOuter.x, pz);
      const xEdge = lerp(p.nearEdge.x, p.farEdge.x, pz);
      const minX = Math.min(xOuter, xEdge);
      const maxX = Math.max(xOuter, xEdge);
      const u = clamp((nx - xOuter) / (xEdge - xOuter), 0.06, 0.94);
      const dist = nx < minX ? minX - nx : (nx > maxX ? nx - maxX : 0);
      if (!best || dist < best.dist) {
        best = { side, u, z: clamp(z, 0.05, 0.90), dist };
      }
    });
    return best;
  }

  /* =========================================================================
     WEATHER PARTICLES & CABIN WINDOW RAINDROPS
     ========================================================================= */
  function initParticles(weatherType) {
    state.particles = [];
    state.ripples = [];
    state.windowDrops = [];
    const count = weatherType === 'rain' ? 145 : (weatherType === 'leaves' ? 38 : 34);
    for (let i = 0; i < count; i++) state.particles.push(createParticle(weatherType, true));
    for (let i = 0; i < 42; i++) {
      state.windowDrops.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.5 + Math.random() * 2.5,
        vy: 0.06 + Math.random() * 0.14
      });
    }
  }

  function createParticle(weatherType, randomY) {
    if (weatherType === 'rain') {
      return {
        x: Math.random(),
        y: randomY ? Math.random() : -0.05,
        vx: -0.06 - Math.random() * 0.04,
        vy: 0.92 + Math.random() * 0.65,
        len: 14 + Math.random() * 18,
        alpha: 0.22 + Math.random() * 0.34
      };
    }
    if (weatherType === 'leaves') {
      const colors = ['#c94226', '#df7b24', '#b83222', '#e8a838', '#8f2918'];
      return {
        x: Math.random(),
        y: randomY ? Math.random() : -0.05,
        vx: 0.02 + Math.random() * 0.04,
        vy: 0.05 + Math.random() * 0.06,
        size: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 2.5,
        swayPhase: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)]
      };
    }
    return {
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.014,
      vy: -0.008 - Math.random() * 0.01,
      r: 1.2 + Math.random() * 2.4,
      alpha: 0.14 + Math.random() * 0.26,
      phase: Math.random() * Math.PI * 2
    };
  }

  function updateWeather(dt, station) {
    const wt = station.weatherType;
    state.particles.forEach((p, idx) => {
      if (wt === 'rain') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y > 0.96 || p.x < -0.05) {
          if (Math.random() < 0.28 && p.y > 0.65) {
            state.ripples.push({ x: p.x, y: 0.66 + Math.random() * 0.32, r: 1, alpha: 0.45 });
          }
          state.particles[idx] = createParticle('rain', false);
        }
      } else if (wt === 'leaves') {
        p.swayPhase += dt * 2.1;
        p.x += (p.vx + Math.sin(p.swayPhase) * 0.03) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.y > 1.04 || p.x > 1.06) state.particles[idx] = createParticle('leaves', false);
      } else {
        p.phase += dt * 1.4;
        p.x += (p.vx + Math.sin(p.phase) * 0.006) * dt;
        p.y += p.vy * dt;
        if (p.y < -0.04) p.y = 1.02;
        if (p.x < -0.04) p.x = 1.02;
        if (p.x > 1.04) p.x = -0.02;
      }
    });

    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const rp = state.ripples[i];
      rp.r += dt * 28;
      rp.alpha -= dt * 0.85;
      if (rp.alpha <= 0) state.ripples.splice(i, 1);
    }

    state.windowDrops.forEach((d) => {
      d.y += d.vy * dt;
      if (state.inTransit) d.x -= dt * 0.45;
      if (d.y > 1.02) { d.y = -0.02; d.x = Math.random(); }
      if (d.x < -0.02) { d.x = 1.02; d.y = Math.random(); }
    });
  }

  function drawWeather(rect, station) {
    const wt = station.weatherType;
    ctx2d.save();

    if (wt === 'rain') {
      const mistGrad = ctx2d.createLinearGradient(0, rect.dy + rect.dh * 0.38, 0, rect.dy + rect.dh * 0.72);
      mistGrad.addColorStop(0, 'rgba(205, 218, 232, 0)');
      mistGrad.addColorStop(0.5, 'rgba(205, 218, 232, 0.14)');
      mistGrad.addColorStop(1, 'rgba(205, 218, 232, 0)');
      ctx2d.fillStyle = mistGrad;
      ctx2d.fillRect(0, rect.dy + rect.dh * 0.38, canvas.width, rect.dh * 0.34);

      state.ripples.forEach((rp) => {
        const pt = normToScreen(rp.x, rp.y, rect);
        ctx2d.strokeStyle = `rgba(225, 238, 255, ${rp.alpha.toFixed(2)})`;
        ctx2d.lineWidth = 1;
        ctx2d.beginPath();
        ctx2d.ellipse(pt.x, pt.y, rp.r, rp.r * 0.32, 0, 0, Math.PI * 2);
        ctx2d.stroke();
      });

      ctx2d.lineWidth = 1.1;
      state.particles.forEach((p) => {
        const pt = normToScreen(p.x, p.y, rect);
        ctx2d.strokeStyle = `rgba(218, 230, 245, ${p.alpha.toFixed(2)})`;
        ctx2d.beginPath();
        ctx2d.moveTo(pt.x, pt.y);
        ctx2d.lineTo(pt.x + p.vx * 36, pt.y + p.len);
        ctx2d.stroke();
      });
    } else if (wt === 'leaves') {
      const sunPt = normToScreen(0.74, 0.44, rect);
      const glow = ctx2d.createRadialGradient(sunPt.x, sunPt.y, 10, sunPt.x, sunPt.y, rect.dw * 0.34);
      glow.addColorStop(0, 'rgba(255, 196, 110, 0.16)');
      glow.addColorStop(1, 'rgba(255, 160, 80, 0)');
      ctx2d.fillStyle = glow;
      ctx2d.fillRect(0, 0, canvas.width, canvas.height);

      state.particles.forEach((p) => {
        const pt = normToScreen(p.x, p.y, rect);
        ctx2d.save();
        ctx2d.translate(pt.x, pt.y);
        ctx2d.rotate(p.rot);
        ctx2d.fillStyle = p.color;
        ctx2d.globalAlpha = 0.85;
        ctx2d.beginPath();
        ctx2d.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.restore();
      });
    } else {
      state.particles.forEach((p) => {
        const pt = normToScreen(p.x, p.y, rect);
        ctx2d.fillStyle = `rgba(255, 250, 224, ${(p.alpha * (0.7 + 0.3 * Math.sin(p.phase))).toFixed(2)})`;
        ctx2d.beginPath();
        ctx2d.arc(pt.x, pt.y, p.r, 0, Math.PI * 2);
        ctx2d.fill();
      });

      // Living pulse on the real NJ Transit 2066A headlights in Dream Alley
      const pulse = 0.72 + 0.28 * Math.sin(performance.now() * 0.003);
      [{ x: 0.653, y: 0.715 }, { x: 0.768, y: 0.72 }, { x: 0.711, y: 0.469 }].forEach((hl, i) => {
        const pt = normToScreen(hl.x, hl.y, rect);
        const rad = (i === 2 ? 22 : 36) * pulse * state.camera.zoom;
        const g = ctx2d.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, rad);
        g.addColorStop(0, `rgba(255, 250, 220, ${(0.58 * pulse).toFixed(2)})`);
        g.addColorStop(1, 'rgba(255, 225, 145, 0)');
        ctx2d.fillStyle = g;
        ctx2d.beginPath();
        ctx2d.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
        ctx2d.fill();
      });
    }

    ctx2d.restore();
  }

  /* =========================================================================
     PHOTOREALISTIC NJ TRANSIT 2066A LIGHT RAIL TRAIN (ALL STATIONS!)
     ========================================================================= */
  function updateTrain(dt, station) {
    if (state.inTransit) {
      updateTransitRide(dt);
      return;
    }

    if (station.defaultTrainPresent) {
      state.train.status = 'boarding';
      state.train.progress = 1;
      document.getElementById('ledTrainName').textContent = `2066A · ${station.trains[0]}`;
      document.getElementById('ledEta').textContent = 'BOARDING';
      document.getElementById('ledDot').classList.add('is-boarding');
      document.getElementById('summonTrainText').textContent = state.cameraMode === 'cabin' ? 'Choose Destination' : 'Board Train 2066A';
      return;
    }

    const t = state.train;
    const trainName = station.trains[t.trainIdx % station.trains.length];
    document.getElementById('ledTrainName').textContent = `2066A · ${trainName}`;

    // Keep train parked when the player is currently inside the cabin exploring!
    if (state.cameraMode === 'cabin') {
      t.status = 'boarding';
      t.progress = 1;
      t.countdown = Math.max(t.countdown, 12);
      document.getElementById('ledEta').textContent = 'IN CABIN';
      document.getElementById('ledDot').classList.add('is-boarding');
      document.getElementById('summonTrainText').textContent = 'Choose Destination';
      return;
    }

    if (t.status === 'waiting') {
      t.countdown -= dt;
      const secs = Math.max(0, Math.ceil(t.countdown));
      document.getElementById('ledEta').textContent = `0:${String(secs).padStart(2, '0')}`;
      document.getElementById('ledDot').classList.remove('is-boarding');
      document.getElementById('summonTrainText').textContent = 'Board Train 2066A';
      if (t.countdown <= 0) {
        t.status = 'arriving';
        t.progress = 0;
        playTrainHorn();
        announcePA(`NJ Transit 2066A (${trainName}) approaching ${station.name}. Stand clear of the yellow line.`);
      }
    } else if (t.status === 'arriving') {
      t.progress = Math.min(1, t.progress + dt * 0.25);
      document.getElementById('ledEta').textContent = 'ARRIVING';
      if (t.progress >= 1) {
        t.status = 'boarding';
        t.countdown = 18;
        playStationChime(659.25, 523.25);
        announcePA(`Train 2066A (${trainName}) now boarding. Press E near the platform edge or switch to Inside Train (V).`);
      }
    } else if (t.status === 'boarding') {
      t.countdown -= dt;
      document.getElementById('ledEta').textContent = 'BOARDING';
      document.getElementById('ledDot').classList.add('is-boarding');
      document.getElementById('summonTrainText').textContent = 'Step Inside 2066A';
      if (t.countdown <= 0) {
        t.status = 'departing';
        playStationChime(523.25, 392.0);
        announcePA(`Doors closing. Train 2066A departing ${station.name}.`);
      }
    } else if (t.status === 'departing') {
      t.progress = Math.max(0, t.progress - dt * 0.34);
      document.getElementById('ledEta').textContent = 'DEPARTING';
      document.getElementById('ledDot').classList.remove('is-boarding');
      if (t.progress <= 0) {
        t.status = 'waiting';
        t.countdown = 12;
        t.trainIdx = (t.trainIdx + 1) % station.trains.length;
      }
    }
  }

  function drawArrivingTrain2066A(rect, station) {
    if (station.defaultTrainPresent) return;
    if (state.train.status === 'waiting') return;

    const trainSprite = station.trainFlip ? assets.trainFlipped : assets.trainNormal;
    if (!trainSprite) return;

    const p = Math.pow(state.train.progress, 1.8);
    const nx = lerp(station.vanish.x, station.trackNear.x, p * station.trainStopP);
    const ny = lerp(station.vanish.y, station.trackNear.y, p * station.trainStopP);
    const pt = normToScreen(nx, ny, rect);

    const scale = lerp(0.11, 1.0, p);
    const size = rect.dh * station.trainScaleBase * scale;

    // Anchor bottom-center of front cab onto the exact rail centerline
    const anchorXRatio = station.trainFlip ? 0.655 : 0.345;
    const anchorYRatio = 0.915;
    const drawX = pt.x - size * anchorXRatio;
    const drawY = pt.y - size * anchorYRatio;

    ctx2d.save();

    // 1. Volumetric warm headlight pool projected onto the wet rails
    const beamLen = size * 0.95;
    const beamGrad = ctx2d.createRadialGradient(pt.x, pt.y - size * 0.08, 2, pt.x, pt.y + beamLen * 0.25, beamLen);
    beamGrad.addColorStop(0, 'rgba(255, 240, 192, 0.56)');
    beamGrad.addColorStop(0.45, 'rgba(255, 212, 130, 0.20)');
    beamGrad.addColorStop(1, 'rgba(255, 212, 130, 0)');
    ctx2d.fillStyle = beamGrad;
    ctx2d.beginPath();
    ctx2d.ellipse(pt.x, pt.y + beamLen * 0.14, size * 0.52, beamLen * 0.42, 0, 0, Math.PI * 2);
    ctx2d.fill();

    // 2. Inverted wet-track reflection at Mountain Terrain
    if (station.wetReflection && scale > 0.25) {
      ctx2d.save();
      ctx2d.translate(0, pt.y * 2 + 4);
      ctx2d.scale(1, -0.45);
      ctx2d.globalAlpha = 0.20;
      ctx2d.drawImage(trainSprite, drawX, drawY, size, size);
      ctx2d.restore();
    }

    // 3. Grounded undercarriage shadow between the tracks
    ctx2d.fillStyle = 'rgba(0, 0, 0, 0.58)';
    ctx2d.beginPath();
    ctx2d.ellipse(pt.x, pt.y + size * 0.015, size * 0.28, size * 0.055, 0, 0, Math.PI * 2);
    ctx2d.fill();

    // 4. Photorealistic NJ Transit 2066A sprite graded to match the station's exact lighting
    const renderRes = Math.max(128, Math.min(768, Math.ceil(size)));
    if (trainScratch.width !== renderRes || trainScratch.height !== renderRes) {
      trainScratch.width = renderRes;
      trainScratch.height = renderRes;
    }
    trainScratchCtx.clearRect(0, 0, renderRes, renderRes);
    trainScratchCtx.globalCompositeOperation = 'source-over';
    trainScratchCtx.drawImage(trainSprite, 0, 0, renderRes, renderRes);
    trainScratchCtx.globalCompositeOperation = 'source-atop';
    trainScratchCtx.fillStyle = station.trainTint;
    trainScratchCtx.fillRect(0, 0, renderRes, renderRes);
    trainScratchCtx.globalCompositeOperation = 'source-over';

    ctx2d.drawImage(trainScratch, drawX, drawY, size, size);

    // 5. Dynamic glowing amber dot-matrix LED destination headsign inside the dark windshield header
    if (scale > 0.26) {
      const destLabel = station.trains[state.train.trainIdx % station.trains.length];
      const ledCenterX = drawX + size * (station.trainFlip ? 0.658 : 0.342);
      const ledCenterY = drawY + size * 0.454;
      const fontSize = Math.max(6, Math.round(size * 0.029));

      ctx2d.save();
      ctx2d.font = `700 ${fontSize}px "JetBrains Mono", monospace`;
      ctx2d.textAlign = 'center';
      ctx2d.textBaseline = 'middle';
      ctx2d.shadowColor = 'rgba(255, 168, 42, 0.95)';
      ctx2d.shadowBlur = Math.max(4, size * 0.018);
      ctx2d.fillStyle = '#ffb33b';
      ctx2d.fillText(destLabel, ledCenterX, ledCenterY, size * 0.215);
      ctx2d.restore();
    }

    // 6. Real-time glowing warm headlights + upper center headlamp
    const pulse = 0.85 + 0.15 * Math.sin(performance.now() * 0.005);
    const hlPoints = station.trainFlip
      ? [{ x: 0.799, y: 0.772, r: 0.068 }, { x: 0.507, y: 0.775, r: 0.068 }, { x: 0.643, y: 0.340, r: 0.044 }]
      : [{ x: 0.201, y: 0.772, r: 0.068 }, { x: 0.493, y: 0.775, r: 0.068 }, { x: 0.357, y: 0.340, r: 0.044 }];

    hlPoints.forEach((hl) => {
      const hx = drawX + size * hl.x;
      const hy = drawY + size * hl.y;
      const rad = size * hl.r * pulse;
      const hg = ctx2d.createRadialGradient(hx, hy, 1, hx, hy, rad);
      hg.addColorStop(0, 'rgba(255, 255, 240, 0.92)');
      hg.addColorStop(0.35, 'rgba(255, 232, 165, 0.52)');
      hg.addColorStop(1, 'rgba(255, 210, 120, 0)');
      ctx2d.fillStyle = hg;
      ctx2d.beginPath();
      ctx2d.arc(hx, hy, rad, 0, Math.PI * 2);
      ctx2d.fill();
    });

    ctx2d.restore();
  }

  /* =========================================================================
     REAL PHOTOREALISTIC HUMAN RENDERER (FRONT/BACK POSES + LIGHTING + REFLECTION)
     ========================================================================= */
  function drawRealHuman(rect, station) {
    if (state.cameraMode === 'pov' || state.cameraMode === 'cabin') return;

    const p = state.player;
    const charDef = CHARACTERS[state.charId];
    const spriteSet = assets.humans[state.charId];
    if (!spriteSet) return;

    const sprite = p.pose === 'front' ? spriteSet.front : spriteSet.back;
    const naturalFacing = p.pose === 'front' ? charDef.frontNaturalFacing : charDef.backNaturalFacing;
    const flipX = p.facing !== naturalFacing ? -1 : 1;

    const norm = platformToNorm(station, p.side, p.u, p.z);
    const pt = normToScreen(norm.x, norm.y, rect);

    // True human-to-architecture perspective height (matches station canopies & 2066A train doors!)
    const perspHeight = lerp(0.305, 0.088, Math.pow(p.z, 0.84)) * rect.dh * charDef.heightScale;
    const aspect = sprite.width / sprite.height;
    const drawH = perspHeight;
    const drawW = drawH * aspect;

    // Subtle organic photographic walking cadence & breathing motion
    const bob = p.moving
      ? Math.abs(Math.sin(p.walkPhase)) * Math.max(1.5, drawH * 0.022)
      : Math.sin(performance.now() * 0.0022) * Math.max(0.4, drawH * 0.004);
    const swayAngle = p.moving ? Math.sin(p.walkPhase) * 0.022 : 0;

    // Prepare station-graded human frame in scratch buffer so ambient light & rim match the photo
    const sw = Math.max(32, Math.min(480, Math.ceil(drawW)));
    const sh = Math.max(64, Math.min(720, Math.ceil(drawH)));
    if (charScratch.width !== sw || charScratch.height !== sh) {
      charScratch.width = sw;
      charScratch.height = sh;
    }
    charScratchCtx.clearRect(0, 0, sw, sh);
    charScratchCtx.globalCompositeOperation = 'source-over';
    charScratchCtx.drawImage(sprite, 0, 0, sw, sh);

    // Apply station atmospheric color grade onto human silhouette
    charScratchCtx.globalCompositeOperation = 'source-atop';
    charScratchCtx.fillStyle = station.ambientTint;
    charScratchCtx.fillRect(0, 0, sw, sh);

    // Subtle directional rim-light edge matching station sunset / alpine lamp lighting
    const rimGrad = charScratchCtx.createLinearGradient(0, 0, sw, 0);
    if (station.id === 'hit-avenue') {
      rimGrad.addColorStop(0, 'rgba(255, 190, 110, 0.22)');
      rimGrad.addColorStop(0.28, 'rgba(255, 190, 110, 0)');
      rimGrad.addColorStop(1, 'rgba(18, 12, 24, 0.16)');
    } else if (station.id === 'mountain-terrain') {
      rimGrad.addColorStop(0, 'rgba(220, 236, 255, 0.18)');
      rimGrad.addColorStop(0.3, 'rgba(220, 236, 255, 0)');
      rimGrad.addColorStop(1, 'rgba(14, 22, 34, 0.18)');
    } else {
      rimGrad.addColorStop(0, 'rgba(255, 250, 230, 0.12)');
      rimGrad.addColorStop(0.35, 'rgba(255, 250, 230, 0)');
      rimGrad.addColorStop(1, 'rgba(20, 28, 40, 0.10)');
    }
    charScratchCtx.fillStyle = rimGrad;
    charScratchCtx.fillRect(0, 0, sw, sh);
    charScratchCtx.globalCompositeOperation = 'source-over';

    // 1. Real inverted wet-stone platform reflection at Mountain Terrain!
    if (station.wetReflection) {
      ctx2d.save();
      ctx2d.translate(pt.x, pt.y + 2);
      ctx2d.scale(flipX, -0.52);
      ctx2d.globalAlpha = 0.24;
      ctx2d.drawImage(charScratch, -drawW * 0.5, -drawH, drawW, drawH);
      ctx2d.restore();
    }

    // 2. Dual-layer grounded photographic contact shadow beneath shoes
    ctx2d.save();
    const outerShadowR = drawW * 0.44;
    const outerGrad = ctx2d.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, outerShadowR);
    outerGrad.addColorStop(0, `rgba(0, 0, 0, ${station.shadowAlpha})`);
    outerGrad.addColorStop(0.55, `rgba(0, 0, 0, ${(station.shadowAlpha * 0.48).toFixed(2)})`);
    outerGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx2d.fillStyle = outerGrad;
    ctx2d.beginPath();
    ctx2d.ellipse(pt.x, pt.y, outerShadowR, Math.max(3, drawH * 0.042), 0, 0, Math.PI * 2);
    ctx2d.fill();

    // Tight shoe-sole contact core
    ctx2d.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx2d.beginPath();
    ctx2d.ellipse(pt.x, pt.y, drawW * 0.24, Math.max(1.8, drawH * 0.018), 0, 0, Math.PI * 2);
    ctx2d.fill();
    ctx2d.restore();

    // 3. Draw photorealistic human
    ctx2d.save();
    ctx2d.translate(pt.x, pt.y - bob);
    ctx2d.rotate(swayAngle);
    ctx2d.scale(flipX, 1);
    ctx2d.drawImage(charScratch, -drawW * 0.5, -drawH, drawW, drawH);
    ctx2d.restore();

    // 4. Subtle click-to-walk destination ring
    if (p.targetPoint && p.targetPoint.side === p.side) {
      const tNorm = platformToNorm(station, p.targetPoint.side, p.targetPoint.u, p.targetPoint.z);
      const tPt = normToScreen(tNorm.x, tNorm.y, rect);
      const ringScale = lerp(1.0, 0.38, p.targetPoint.z);
      ctx2d.save();
      ctx2d.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx2d.lineWidth = 1.5;
      ctx2d.beginPath();
      ctx2d.ellipse(tPt.x, tPt.y, 14 * ringScale, 4.5 * ringScale, 0, 0, Math.PI * 2);
      ctx2d.stroke();
      ctx2d.restore();
    }
  }

  /* =========================================================================
     INSIDE TRAIN 2066A PERSPECTIVE (LIVE MOVING WINDOWS + CEILING MONITOR!)
     ========================================================================= */
  function drawInsideTrainCabin(station) {
    const cw = canvas.width;
    const ch = canvas.height;
    const tNow = performance.now();

    // Compute camera framing inside the 1344x756 NJ Transit 2066A cabin
    const depth = state.camera.cabinDepth;   // 0..1 walking down the aisle
    const lookX = state.camera.cabinLookX;   // -1..1 looking left/right out side windows
    const zoom = lerp(1.06, 1.38, depth);

    // Gentle authentic rail-joint sway during transit OR subtle footstep bob when walking aisle
    const railSwayX = state.inTransit ? Math.sin(tNow * 0.008) * 6 + Math.sin(tNow * 0.021) * 2.5 : 0;
    const railSwayY = state.inTransit ? Math.abs(Math.sin(tNow * 0.015)) * 4.5 : 0;
    const walkBobY = !state.inTransit ? Math.abs(Math.sin(state.camera.cabinWalkPhase)) * 5 : 0;

    const interior = assets.trainInterior;
    const iw = (interior && interior.width) || 1344;
    const ih = (interior && interior.height) || 756;
    const coverScale = Math.max(cw / iw, ch / ih);
    const dw = iw * coverScale * zoom;
    const dh = ih * coverScale * zoom;

    const maxPanX = Math.max(0, (dw - cw) * 0.5);
    const maxPanY = Math.max(0, (dh - ch) * 0.5);
    const dx = (cw - dw) * 0.5 - lookX * maxPanX + railSwayX;
    const dy = (ch - dh) * 0.5 - depth * maxPanY * 0.35 + railSwayY + walkBobY;

    // ---------------------------------------------------------------------
    // LAYER 1: REAL PHOTOREALISTIC WORLD OUTSIDE ALL TRANSPARENT TRAIN WINDOWS
    // ---------------------------------------------------------------------
    ctx2d.save();
    if (state.inTransit) {
      const tr = state.transit;
      const fromImg = assets.stations[tr.fromId];
      const toImg = assets.stations[tr.toId];
      const activeImg = tr.progress < 0.5 ? fromImg : toImg;
      const blendImg = toImg;
      const crossFade = clamp((tr.progress - 0.35) / 0.35, 0, 1);

      drawScrollingBackdrop(activeImg, tr.scrollX, 1.0);
      if (blendImg && crossFade > 0) {
        drawScrollingBackdrop(blendImg, tr.scrollX * 1.05 + 0.35, crossFade);
      }

      // High-speed passing catenary poles & motion streaks outside the windows
      const speedAlpha = clamp(tr.speedMph / 55, 0.1, 1);
      ctx2d.fillStyle = `rgba(255, 255, 255, ${(0.07 * speedAlpha).toFixed(2)})`;
      for (let i = 0; i < 14; i++) {
        const sx = ((i * 190 - (tNow * 1.45 * speedAlpha)) % (cw + 220) + cw + 220) % (cw + 220) - 110;
        ctx2d.fillRect(sx, 0, 26, ch);
      }
    } else {
      // Stopped at station: show the REAL station photograph outside the windows with parallax!
      const bgImg = assets.stations[station.id];
      if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        const bgScale = Math.max(cw / bgImg.naturalWidth, ch / bgImg.naturalHeight) * 1.24;
        const bw = bgImg.naturalWidth * bgScale;
        const bh = bgImg.naturalHeight * bgScale;
        const bx = (cw - bw) * 0.5 - lookX * (bw - cw) * 0.42;
        const by = (ch - bh) * 0.5 - depth * (bh - ch) * 0.25;
        ctx2d.drawImage(bgImg, bx, by, bw, bh);
      }

      // Subtle atmospheric weather visible right outside the train windows
      drawWeather({ dx: 0, dy: 0, dw: cw, dh: ch }, station);
    }

    // Subtle rain droplets clinging to the outer window glass at Mountain Terrain (or arriving there)
    const activeWeather = state.inTransit ? STATIONS[state.transit.toId].weatherType : station.weatherType;
    if (activeWeather === 'rain') {
      ctx2d.fillStyle = 'rgba(218, 234, 255, 0.38)';
      state.windowDrops.forEach((d) => {
        ctx2d.beginPath();
        ctx2d.ellipse(d.x * cw, d.y * ch, d.r * 0.7, d.r * 1.5, 0, 0, Math.PI * 2);
        ctx2d.fill();
      });
    }

    // Subtle tempered commuter window glass tint & sheen
    const glassGrad = ctx2d.createLinearGradient(0, 0, cw, ch);
    glassGrad.addColorStop(0, 'rgba(180, 215, 240, 0.09)');
    glassGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.03)');
    glassGrad.addColorStop(1, 'rgba(10, 18, 28, 0.14)');
    ctx2d.fillStyle = glassGrad;
    ctx2d.fillRect(0, 0, cw, ch);
    ctx2d.restore();

    // ---------------------------------------------------------------------
    // LAYER 2: PHOTOREALISTIC NJ TRANSIT 2066A CABIN INTERIOR FRAME
    // ---------------------------------------------------------------------
    if (interior) {
      ctx2d.drawImage(interior, dx, dy, dw, dh);
    }

    // ---------------------------------------------------------------------
    // LAYER 3: LIVE OVERHEAD PASSENGER DISPLAY SCREEN INSIDE THE CABIN!
    // Calibrated directly onto the ceiling black monitor (x: 43.8%..56.2%, y: 9.8%..21.2%)
    // ---------------------------------------------------------------------
    const monX = dx + dw * 0.439;
    const monY = dy + dh * 0.098;
    const monW = dw * 0.122;
    const monH = dh * 0.114;

    ctx2d.save();
    ctx2d.fillStyle = '#07090e';
    ctx2d.fillRect(monX, monY, monW, monH);

    // Top NJ Transit Accent Bar inside screen
    ctx2d.fillStyle = '#182235';
    ctx2d.fillRect(monX, monY, monW, monH * 0.24);
    ctx2d.fillStyle = '#e5833b';
    ctx2d.fillRect(monX, monY + monH * 0.24, monW * 0.34, Math.max(1.5, monH * 0.03));
    ctx2d.fillStyle = '#c83e7c';
    ctx2d.fillRect(monX + monW * 0.34, monY + monH * 0.24, monW * 0.33, Math.max(1.5, monH * 0.03));
    ctx2d.fillStyle = '#2b6cb0';
    ctx2d.fillRect(monX + monW * 0.67, monY + monH * 0.24, monW * 0.33, Math.max(1.5, monH * 0.03));

    const headerFs = Math.max(6, Math.round(monH * 0.135));
    const mainFs = Math.max(7, Math.round(monH * 0.175));
    const subFs = Math.max(6, Math.round(monH * 0.13));

    ctx2d.textAlign = 'center';
    ctx2d.textBaseline = 'middle';
    ctx2d.font = `700 ${headerFs}px "JetBrains Mono", monospace`;
    ctx2d.fillStyle = '#cbd5e1';
    ctx2d.fillText('NJ TRANSIT · CAR 2066A', monX + monW * 0.5, monY + monH * 0.12, monW * 0.92);

    ctx2d.font = `700 ${mainFs}px "JetBrains Mono", monospace`;
    ctx2d.fillStyle = '#ffae34';
    ctx2d.shadowColor = 'rgba(255, 174, 52, 0.75)';
    ctx2d.shadowBlur = 6;
    const screenHeadline = state.inTransit
      ? `NEXT: ${STATIONS[state.transit.toId].name.toUpperCase()}`
      : station.name.toUpperCase();
    ctx2d.fillText(screenHeadline, monX + monW * 0.5, monY + monH * 0.52, monW * 0.90);

    ctx2d.shadowBlur = 0;
    ctx2d.font = `700 ${subFs}px "JetBrains Mono", monospace`;
    ctx2d.fillStyle = state.inTransit ? '#38bdf8' : '#32d583';
    const screenSub = state.inTransit
      ? `${Math.round(state.transit.speedMph)} MPH · IN TRANSIT`
      : 'DOORS OPEN · BOARDING';
    ctx2d.fillText(screenSub, monX + monW * 0.5, monY + monH * 0.78, monW * 0.90);
    ctx2d.restore();
  }

  function drawScrollingBackdrop(img, scrollPhase, alpha) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const cw = canvas.width;
    const ch = canvas.height;
    const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight) * 1.25;
    const bw = img.naturalWidth * scale;
    const bh = img.naturalHeight * scale;
    const offset = ((scrollPhase * bw) % bw + bw) % bw;
    const by = (ch - bh) * 0.5;

    ctx2d.save();
    ctx2d.globalAlpha = alpha;
    // Tile seamlessly left-to-right for continuous passing countryside/station rush
    ctx2d.drawImage(img, -offset, by, bw, bh);
    ctx2d.drawImage(img, bw - offset, by, bw, bh);
    ctx2d.restore();
  }

  /* =========================================================================
     INTERACTIVE HOTSPOTS
     ========================================================================= */
  function isTrainBoardable(station) {
    return station.defaultTrainPresent || state.train.status === 'boarding';
  }

  function drawHotspots(rect, station) {
    if (state.cameraMode === 'cabin') return;
    const pulse = 0.6 + 0.4 * Math.sin(performance.now() * 0.004);
    station.hotspots.forEach((hs) => {
      if (hs.requiresTrain && !isTrainBoardable(station)) return;
      const norm = platformToNorm(station, hs.side, hs.u, hs.z);
      const pt = normToScreen(norm.x, norm.y, rect);
      const isNear = state.activeHotspot && state.activeHotspot.id === hs.id;

      ctx2d.save();
      ctx2d.strokeStyle = isNear ? '#32d583' : `rgba(255, 196, 92, ${(0.55 * pulse).toFixed(2)})`;
      ctx2d.lineWidth = isNear ? 2.2 : 1.5;
      ctx2d.beginPath();
      ctx2d.ellipse(pt.x, pt.y, isNear ? 20 : 14, isNear ? 6.5 : 4.5, 0, 0, Math.PI * 2);
      ctx2d.stroke();

      ctx2d.fillStyle = isNear ? '#32d583' : 'rgba(255, 204, 112, 0.85)';
      ctx2d.beginPath();
      ctx2d.arc(pt.x, pt.y - 12 - pulse * 3, isNear ? 3.8 : 2.6, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.restore();
    });
  }

  function detectNearestHotspot(station) {
    const promptEl = document.getElementById('interactPrompt');
    const cabinBar = document.getElementById('cabinBar');

    if (state.cameraMode === 'cabin') {
      state.activeHotspot = null;
      promptEl.hidden = true;
      cabinBar.hidden = !state.started || state.inTransit || state.hudHidden;
      return;
    }

    cabinBar.hidden = true;
    const p = state.player;
    let found = null;
    let bestDist = 0.24;

    station.hotspots.forEach((hs) => {
      if (hs.requiresTrain && !isTrainBoardable(station)) return;
      if (hs.side !== p.side) return;
      const d = Math.hypot((p.u - hs.u) * 0.7, p.z - hs.z);
      if (d < bestDist) {
        bestDist = d;
        found = hs;
      }
    });

    state.activeHotspot = found;
    if (found && !state.inTransit && state.started) {
      promptEl.hidden = false;
      document.getElementById('interactLabel').textContent = found.label;
    } else {
      promptEl.hidden = true;
    }
  }

  /* =========================================================================
     PLAYER & CAMERA PERSPECTIVE PHYSICS LOOP
     ========================================================================= */
  function updatePlayerAndCamera(dt, station) {
    const dialogOpen = document.getElementById('mapDialog').open;
    const sprint = state.keys['ShiftLeft'] || state.keys['ShiftRight'] ? 1.55 : 1.0;

    // 1. Inside-Train Cabin movement (walk aisle W/S, look out windows A/D or drag)
    if (state.cameraMode === 'cabin') {
      if (state.started && !dialogOpen) {
        let moveF = 0;
        let lookDir = 0;
        if (state.keys['KeyW'] || state.keys['ArrowUp']) moveF += 1;
        if (state.keys['KeyS'] || state.keys['ArrowDown']) moveF -= 1;
        if (state.keys['KeyA'] || state.keys['ArrowLeft']) lookDir -= 1;
        if (state.keys['KeyD'] || state.keys['ArrowRight']) lookDir += 1;

        if (moveF !== 0) {
          state.camera.cabinDepth = clamp(state.camera.cabinDepth + moveF * 0.45 * sprint * dt, 0.0, 1.0);
          state.camera.cabinWalkPhase += dt * 9.5;
          playFootstep('cabin', 0.2);
        }
        if (lookDir !== 0) {
          state.camera.cabinLookX = clamp(state.camera.cabinLookX + lookDir * 1.15 * dt, -1.0, 1.0);
        }
      }
      detectNearestHotspot(station);
      return;
    }

    // 2. Platform walking (Wide, Follow, and First-Person POV)
    const p = state.player;
    const charDef = CHARACTERS[state.charId];

    if (state.started && !state.inTransit && !dialogOpen) {
      let moveX = 0;
      let moveZ = 0;
      if (state.keys['KeyW'] || state.keys['ArrowUp']) moveZ += 1;
      if (state.keys['KeyS'] || state.keys['ArrowDown']) moveZ -= 1;
      if (state.keys['KeyA'] || state.keys['ArrowLeft']) moveX -= 1;
      if (state.keys['KeyD'] || state.keys['ArrowRight']) moveX += 1;

      if (moveX !== 0 || moveZ !== 0) {
        p.targetPoint = null;
        const uDir = p.side === 'left' ? moveX : -moveX;
        const speedZ = 0.34 * charDef.speed * sprint;
        const speedU = 0.72 * charDef.speed * sprint;
        p.z = clamp(p.z + moveZ * speedZ * dt, 0.05, 0.90);
        p.u = clamp(p.u + uDir * speedU * dt, 0.06, 0.94);
        if (moveX !== 0) p.facing = moveX > 0 ? 1 : -1;
        if (moveZ > 0) p.pose = 'back';
        else if (moveZ < 0) p.pose = 'front';
        p.moving = true;
      } else if (p.targetPoint) {
        const tp = p.targetPoint;
        if (tp.side !== p.side) p.side = tp.side;
        const du = tp.u - p.u;
        const dz = tp.z - p.z;
        const dist = Math.hypot(du, dz);
        if (dist < 0.025) {
          p.targetPoint = null;
          p.moving = false;
        } else {
          const step = 0.48 * charDef.speed * dt;
          const ratio = Math.min(1, step / dist);
          p.u += du * ratio;
          p.z += dz * ratio;
          const screenDx = p.side === 'left' ? du : -du;
          if (Math.abs(screenDx) > 0.01) p.facing = screenDx > 0 ? 1 : -1;
          if (dz > 0.015) p.pose = 'back';
          else if (dz < -0.015) p.pose = 'front';
          p.moving = true;
        }
      } else {
        p.moving = false;
      }

      if (p.moving) {
        p.walkPhase += dt * (sprint > 1 ? 12.2 : 8.6);
        playFootstep(station.weatherType, p.z);
      }
    } else {
      p.moving = false;
    }

    // 3. Smooth Camera Framing per Perspective Mode
    const norm = platformToNorm(station, p.side, p.u, p.z);
    let targetZoom = 1.05;
    let targetFocusX = 0.5 + (norm.x - 0.5) * 0.08;
    let targetFocusY = 0.5 + (norm.y - 0.78) * 0.06;

    if (state.cameraMode === 'follow') {
      // Dynamic over-shoulder follow camera zooming closer as character walks deep down the platform
      targetZoom = lerp(1.52, 2.05, p.z);
      const eyeOffsetY = lerp(0.14, 0.05, p.z);
      targetFocusX = norm.x;
      targetFocusY = clamp(norm.y - eyeOffsetY, 0.25, 0.85);
    } else if (state.cameraMode === 'pov') {
      // True eye-level first-person POV with natural head-bob and free mouse-drag look!
      targetZoom = lerp(1.32, 2.45, p.z);
      const headBob = p.moving ? Math.sin(p.walkPhase * 2) * 0.006 : 0;
      const eyeHeightOffset = lerp(0.24, 0.085, p.z);
      targetFocusX = clamp(norm.x + state.camera.povLookX * 0.22, 0.12, 0.88);
      targetFocusY = clamp(norm.y - eyeHeightOffset + headBob + state.camera.povLookY * 0.14, 0.20, 0.82);
    }

    const smooth = Math.min(1, dt * 5.5);
    state.camera.zoom = lerp(state.camera.zoom, targetZoom, smooth);
    state.camera.focusX = lerp(state.camera.focusX, targetFocusX, smooth);
    state.camera.focusY = lerp(state.camera.focusY, targetFocusY, smooth);

    detectNearestHotspot(station);
  }

  /* =========================================================================
     PERSPECTIVE SWITCHER, BOARDING & LIVE IN-CABIN TRANSIT
     ========================================================================= */
  function setCameraMode(mode, silent = false) {
    if (!CAM_MODES.includes(mode)) return;
    if (state.inTransit && mode !== 'cabin') {
      announcePA('Remain inside Train 2066A until arrival at the next station.');
      return;
    }

    const prev = state.cameraMode;
    state.cameraMode = mode;

    document.querySelectorAll('.cam-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.cam === mode);
    });

    // Update controls hint dynamically for Cabin vs Platform
    const bar = document.getElementById('controlsBar');
    if (mode === 'cabin') {
      bar.innerHTML = '<span><kbd>W/S</kbd> Walk Aisle</span><span class="sep">&middot;</span><span><kbd>A/D</kbd> or Drag Look Out Windows</span><span class="sep">&middot;</span><span><kbd>E</kbd> Step Out</span><span class="sep">&middot;</span><span><kbd>V</kbd> Switch View</span><span class="sep">&middot;</span><span><kbd>M</kbd> Map</span>';
      // Ensure 2066A is pulled into the platform when entering cabin
      state.train.status = 'boarding';
      state.train.progress = 1;
      state.camera.cabinLookX = 0;
      if (state.started) startStationAmbience(state.inTransit ? 'cabin-moving' : 'cabin-idle');
      if (!silent && prev !== 'cabin') {
        playStationChime(659.25, 783.99);
        announcePA('Inside NJ Transit 2066A. Walk the aisle with W/S, drag or press A/D to look out the windows.');
      }
    } else {
      bar.innerHTML = mode === 'pov'
        ? '<span><kbd>WASD</kbd> Walk</span><span class="sep">&middot;</span><span>Drag to Look Around</span><span class="sep">&middot;</span><span><kbd>V</kbd> Camera View</span><span class="sep">&middot;</span><span><kbd>E</kbd> Interact</span><span class="sep">&middot;</span><span><kbd>M</kbd> Map</span>'
        : '<span><kbd>WASD</kbd> / Click Walk</span><span class="sep">&middot;</span><span><kbd>V</kbd> Camera View</span><span class="sep">&middot;</span><span><kbd>E</kbd> Interact / Board</span><span class="sep">&middot;</span><span><kbd>C</kbd> Cross Platform</span><span class="sep">&middot;</span><span><kbd>M</kbd> Map</span>';
      if (state.started && prev === 'cabin') {
        startStationAmbience(STATIONS[state.stationId].weatherType);
      }
      if (!silent) {
        const labels = {
          wide: 'Platform Wide View',
          follow: 'Over-Shoulder Follow Camera',
          pov: 'First-Person Eye-Level POV (drag to look around)'
        };
        announcePA(`Perspective: ${labels[mode]}`);
      }
    }

    detectNearestHotspot(STATIONS[state.stationId]);
  }

  function cycleCameraMode() {
    if (!state.started || state.inTransit) return;
    const idx = CAM_MODES.indexOf(state.cameraMode);
    setCameraMode(CAM_MODES[(idx + 1) % CAM_MODES.length]);
  }

  function announcePA(text) {
    const banner = document.getElementById('paBanner');
    document.getElementById('paText').textContent = text;
    banner.hidden = false;
    if (state.paTimer) clearTimeout(state.paTimer);
    state.paTimer = setTimeout(() => { banner.hidden = true; }, 4800);
  }

  function validatePass() {
    state.passValidated = true;
    playValidatorBeep();
    document.getElementById('passPill').classList.add('is-valid');
    document.getElementById('passStatusText').textContent = 'PASS OK';
    announcePA('Transit pass validated. Cleared for all NJ Transit 2066A departures.');
  }

  function triggerHotspotAction() {
    if (state.cameraMode === 'cabin') {
      if (!state.inTransit) {
        setCameraMode('wide');
        playStationChime(523.25, 659.25);
        announcePA(`Stepped onto ${STATIONS[state.stationId].name} platform.`);
      }
      return;
    }

    const hs = state.activeHotspot;
    if (!hs) return;
    if (hs.action === 'validate') {
      validatePass();
    } else if (hs.action === 'map') {
      openSystemMap(false);
    } else if (hs.action === 'board') {
      setCameraMode('cabin');
    }
  }

  function renderSystemMapCards(boardingMode = false) {
    const wrap = document.getElementById('stationCards');
    wrap.innerHTML = '';

    document.querySelectorAll('.rail-node').forEach((n) => {
      n.classList.toggle('is-current', n.dataset.node === state.stationId);
    });

    STATION_ORDER.forEach((id) => {
      const st = STATIONS[id];
      const isHere = id === state.stationId;
      const card = document.createElement('div');
      card.className = 'st-card' + (isHere ? ' is-current' : '');
      card.innerHTML = `
        <div class="st-thumb" style="background-image:url('${st.image}')"></div>
        <div class="st-info">
          <h3 class="st-title">${st.name}</h3>
          <p class="st-meta">${st.weatherLabel} &middot; ${st.description}</p>
        </div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'st-ride-btn';
      if (isHere) {
        btn.textContent = 'Current Station';
        btn.disabled = true;
      } else {
        btn.textContent = boardingMode ? `Ride 2066A to ${st.name}` : `Depart to ${st.name}`;
        btn.addEventListener('click', () => {
          document.getElementById('mapDialog').close();
          rideTrainTo(id);
        });
      }
      card.querySelector('.st-info').appendChild(btn);
      wrap.appendChild(card);
    });

    document.getElementById('mapPassNote').textContent = state.passValidated
      ? 'Transit Pass Validated — Ride inside NJ Transit 2066A to any station.'
      : 'Tip: You ride live inside the 2066A cabin between stations—look out the windows as the world shifts.';
  }

  function openSystemMap(boardingMode = false) {
    if (state.inTransit) return;
    renderSystemMapCards(boardingMode);
    const dlg = document.getElementById('mapDialog');
    if (!dlg.open) dlg.showModal();
  }

  function rideTrainTo(destId) {
    if (state.inTransit || destId === state.stationId) return;
    state.inTransit = true;
    state.transit.fromId = state.stationId;
    state.transit.toId = destId;
    state.transit.progress = 0;
    state.transit.scrollX = 0;
    state.transit.speedMph = 0;
    state.transit.startTime = performance.now();

    // Seamlessly put player inside the real photorealistic 2066A cabin for the live ride!
    setCameraMode('cabin', true);
    startStationAmbience('cabin-moving');
    playTrainHorn();

    const dest = STATIONS[destId];
    document.getElementById('ledTrainName').textContent = `2066A · ${dest.name}`;
    document.getElementById('ledEta').textContent = 'IN TRANSIT';
    document.getElementById('ledDot').classList.remove('is-boarding');
    announcePA(`Doors closing. NJ Transit 2066A departing for ${dest.name}.`);
  }

  function updateTransitRide(dt) {
    const tr = state.transit;
    const elapsed = performance.now() - tr.startTime;
    tr.progress = clamp(elapsed / tr.durationMs, 0, 1);

    // Smooth realistic acceleration -> cruise (54 mph) -> station braking curve
    const speedCurve = Math.sin(tr.progress * Math.PI);
    tr.speedMph = 54 * Math.pow(speedCurve, 0.72);
    tr.scrollX += dt * (0.18 + (tr.speedMph / 54) * 1.35);

    if (tr.progress >= 1) {
      const destId = tr.toId;
      state.inTransit = false;
      loadStation(destId, true);
      playStationChime(659.25, 783.99);
      startStationAmbience('cabin-idle');
      announcePA(`Now arriving at ${STATIONS[destId].name}. Press E to step onto the platform or stay inside 2066A.`);
    }
  }

  function loadStation(stationId, stayInCabin = false) {
    state.stationId = stationId;
    const st = STATIONS[stationId];
    state.player.side = st.spawn.side;
    state.player.u = st.spawn.u;
    state.player.z = st.spawn.z;
    state.player.targetPoint = null;
    state.player.moving = false;
    state.player.pose = 'back';

    state.train.status = (st.defaultTrainPresent || stayInCabin) ? 'boarding' : 'waiting';
    state.train.countdown = 12;
    state.train.progress = (st.defaultTrainPresent || stayInCabin) ? 1 : 0;
    state.train.trainIdx = 0;

    document.getElementById('stationName').textContent = st.name;
    document.getElementById('lineTag').textContent = st.lineTag;
    document.getElementById('weatherTag').textContent = st.weatherLabel;
    document.getElementById('plaqueStripe').style.backgroundColor = st.accent;

    initParticles(st.weatherType);
    if (!stayInCabin) {
      state.cameraMode = 'wide';
      document.querySelectorAll('.cam-btn').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.cam === 'wide');
      });
      if (state.started) startStationAmbience(st.weatherType);
    } else {
      setCameraMode('cabin', true);
    }
  }

  /* =========================================================================
     MAIN 60FPS RENDER LOOP
     ========================================================================= */
  let lastFrameTs = performance.now();

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
  }

  function renderFrame(ts) {
    const dt = Math.min(0.05, (ts - lastFrameTs) / 1000);
    lastFrameTs = ts;

    const station = STATIONS[state.stationId];
    updatePlayerAndCamera(dt, station);
    updateWeather(dt, station);
    updateTrain(dt, station);

    ctx2d.clearRect(0, 0, canvas.width, canvas.height);

    if (state.cameraMode === 'cabin') {
      drawInsideTrainCabin(station);
    } else {
      const rect = getStationDrawRect();
      const img = assets.stations[state.stationId];
      if (img && img.complete && img.naturalWidth > 0) {
        ctx2d.drawImage(img, rect.dx, rect.dy, rect.dw, rect.dh);
      }

      // Photorealistic NJ Transit 2066A arriving / boarding along real rails
      drawArrivingTrain2066A(rect, station);

      // Subtle ground markers on real interactive kiosks
      if (state.started && !state.hudHidden) {
        drawHotspots(rect, station);
      }

      // Photorealistic human commuter
      drawRealHuman(rect, station);

      // Real-time atmospheric weather
      drawWeather(rect, station);
    }

    requestAnimationFrame(renderFrame);
  }

  /* =========================================================================
     INPUT & UI WIRING
     ========================================================================= */
  function setupControls() {
    window.addEventListener('resize', resizeCanvas);

    window.addEventListener('keydown', (e) => {
      state.keys[e.code] = true;
      if (!state.started) return;

      if (e.code === 'KeyE') {
        triggerHotspotAction();
      } else if (e.code === 'KeyV') {
        cycleCameraMode();
      } else if (e.code === 'KeyM') {
        const dlg = document.getElementById('mapDialog');
        if (dlg.open) dlg.close();
        else openSystemMap(false);
      } else if (e.code === 'KeyC') {
        crossPlatform();
      } else if (e.code === 'KeyH') {
        togglePhotoMode();
      } else if (e.code === 'Digit1') {
        selectCharacter('noah');
      } else if (e.code === 'Digit2') {
        selectCharacter('maya');
      } else if (e.code === 'Digit3') {
        selectCharacter('kai');
      }
    });

    window.addEventListener('keyup', (e) => {
      state.keys[e.code] = false;
    });

    // Mouse drag for free-look inside POV & Train Cabin, and click-to-walk on platforms
    canvas.addEventListener('pointerdown', (e) => {
      if (!state.started) return;
      state.drag.active = true;
      state.drag.moved = false;
      state.drag.lastX = e.clientX;
      state.drag.lastY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!state.drag.active) return;
      const dx = e.clientX - state.drag.lastX;
      const dy = e.clientY - state.drag.lastY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) state.drag.moved = true;
      state.drag.lastX = e.clientX;
      state.drag.lastY = e.clientY;

      if (state.cameraMode === 'cabin') {
        state.camera.cabinLookX = clamp(state.camera.cabinLookX - dx * 0.004, -1, 1);
      } else if (state.cameraMode === 'pov') {
        state.camera.povLookX = clamp(state.camera.povLookX - dx * 0.0035, -1, 1);
        state.camera.povLookY = clamp(state.camera.povLookY - dy * 0.003, -0.45, 0.45);
      }
    });

    window.addEventListener('pointerup', () => {
      state.drag.active = false;
    });

    canvas.addEventListener('click', (e) => {
      if (!state.started || state.inTransit || state.drag.moved) return;
      if (state.cameraMode === 'cabin') return;
      const dpr = canvas.width / window.innerWidth;
      const sx = e.clientX * dpr;
      const sy = e.clientY * dpr;
      const rect = getStationDrawRect();
      const hit = screenToPlatform(sx, sy, rect);
      if (hit) {
        state.player.targetPoint = { side: hit.side, u: hit.u, z: hit.z };
      }
    });

    document.getElementById('enterStationBtn').addEventListener('click', () => {
      state.started = true;
      document.getElementById('titleOverlay').hidden = true;
      startStationAmbience(STATIONS[state.stationId].weatherType);
      playStationChime(523.25, 659.25);
      announcePA('Welcome to Hit Avenue. Press V to change perspectives or step inside Train 2066A.');
    });

    document.getElementById('interactBtn').addEventListener('click', triggerHotspotAction);
    document.getElementById('cabinStepOutBtn').addEventListener('click', () => setCameraMode('wide'));
    document.getElementById('cabinDepartBtn').addEventListener('click', () => openSystemMap(true));

    document.getElementById('openMapBtn').addEventListener('click', () => openSystemMap(false));
    document.getElementById('summonTrainBtn').addEventListener('click', () => {
      if (state.cameraMode === 'cabin') {
        openSystemMap(true);
      } else {
        setCameraMode('cabin');
      }
    });
    document.getElementById('closeMapBtn').addEventListener('click', () => document.getElementById('mapDialog').close());
    document.getElementById('mapDialog').addEventListener('click', (e) => {
      if (e.target === document.getElementById('mapDialog')) document.getElementById('mapDialog').close();
    });

    document.getElementById('crossPlatformBtn').addEventListener('click', crossPlatform);

    document.querySelectorAll('.cam-btn').forEach((btn) => {
      btn.addEventListener('click', () => setCameraMode(btn.dataset.cam));
    });

    document.querySelectorAll('.char-btn').forEach((btn) => {
      btn.addEventListener('click', () => selectCharacter(btn.dataset.char));
    });

    document.getElementById('photoModeBtn').addEventListener('click', togglePhotoMode);
    document.getElementById('restoreHudBtn').addEventListener('click', togglePhotoMode);

    const soundBtn = document.getElementById('soundBtn');
    const soundOn = document.getElementById('soundOnIcon');
    const soundOff = document.getElementById('soundOffIcon');
    soundBtn.addEventListener('click', () => {
      audioEnabled = !audioEnabled;
      soundBtn.setAttribute('aria-pressed', String(audioEnabled));
      soundOn.hidden = !audioEnabled;
      soundOff.hidden = audioEnabled;
      if (audioEnabled && state.started) {
        startStationAmbience(state.cameraMode === 'cabin' ? (state.inTransit ? 'cabin-moving' : 'cabin-idle') : STATIONS[state.stationId].weatherType);
      } else {
        stopStationAmbience();
      }
    });
  }

  function crossPlatform() {
    if (!state.started || state.inTransit || state.cameraMode === 'cabin') return;
    state.player.side = state.player.side === 'left' ? 'right' : 'left';
    state.player.u = 0.5;
    state.player.targetPoint = null;
    playStationChime(440, 523.25);
    announcePA(`Crossed to ${state.player.side === 'left' ? 'Westbound' : 'Eastbound'} platform.`);
  }

  function selectCharacter(charId) {
    if (!CHARACTERS[charId]) return;
    state.charId = charId;
    document.querySelectorAll('.char-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.char === charId);
    });
    announcePA(`Now controlling ${CHARACTERS[charId].name}.`);
  }

  function togglePhotoMode() {
    state.hudHidden = !state.hudHidden;
    document.getElementById('hudLayer').classList.toggle('is-hidden', state.hudHidden);
    document.getElementById('restoreHudBtn').hidden = !state.hudHidden;
    detectNearestHotspot(STATIONS[state.stationId]);
  }

  document.addEventListener('DOMContentLoaded', () => {
    resizeCanvas();
    loadAllAssets();
    setupControls();
    loadStation('hit-avenue');
    requestAnimationFrame(renderFrame);
  });
})();
