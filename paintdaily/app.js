(() => {
  'use strict';

  /* =========================================================================
     PAINTDAILY CONSTANTS, API CONFIG & CURATED COLOR ARCHIVE
     ========================================================================= */
  const TOTAL_TRIES = 5;
  const MAX_PER_TRY = 1000;
  const MAX_TOTAL_SCORE = TOTAL_TRIES * MAX_PER_TRY; // 5,000 exact max
  const STORAGE_KEY = 'paintDailyAtelier_v1';
  const LOCAL_TELEMETRY_KEY = 'paintDailyTelemetryMirror_v1';
  const PROD_API_URL = 'https://gemini-internship.vercel.app/api/paintdaily';
  const API_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? PROD_API_URL
    : '/api/paintdaily';
  const EPOCH_UTC_DAY = Math.floor(Date.UTC(2026, 10, 30) / 86400000);

  /* =========================================================================
     HSL-AWARE SEMANTIC COLOR NAMING ENGINE
     Names match each swatch's actual hue, saturation, and lightness, and
     vary deterministically every day.
     ========================================================================= */
  const COLOR_FAMILIES = [
    {
      // Red (345..360 or 0..12)
      match: (h) => h >= 345 || h < 12,
      dark: ['Oxblood', 'Bordeaux', 'Garnet', 'Deep Crimson', 'Merlot', 'Burgundy'],
      mid: ['Scarlet', 'Vermilion', 'Carmine', 'Ruby Red', 'Cinnabar', 'Poppy Red'],
      light: ['Rosewater', 'Shell Coral', 'Watermelon', 'Flamingo Pink', 'Blush Red'],
      muted: ['Brick Red', 'Rosewood', 'Terracotta Clay', 'Dusty Crimson', 'Muted Garnet']
    },
    {
      // Red-Orange (12..28)
      match: (h) => h >= 12 && h < 28,
      dark: ['Burnt Sienna', 'Mahogany', 'Rust Iron', 'Chestnut', 'Smoked Clay'],
      mid: ['Venetian Terracotta', 'Burnt Persimmon', 'Smoked Paprika', 'Canyon Coral', 'Red Copper'],
      light: ['Warm Salmon', 'Coral Peach', 'Melon', 'Sunlit Coral', 'Apricot Blush'],
      muted: ['Sunbaked Clay', 'Sienna Dust', 'Kiln Brick', 'Desert Rust', 'Muted Coral']
    },
    {
      // Orange / Amber (28..46)
      match: (h) => h >= 28 && h < 46,
      dark: ['Amber Resin', 'Cinnamon Bark', 'Raw Umber', 'Spiced Bronze', 'Caramel'],
      mid: ['Tangerine Peel', 'Marigold Dusk', 'Warm Ochre', 'Saffron Honey', 'Burnt Orange'],
      light: ['Apricot Sorbet', 'Butterscotch', 'Nectarine', 'Sandstone', 'Golden Peach'],
      muted: ['Warm Sandstone', 'Ochre Dust', 'Camel', 'Toasted Almond', 'Muted Ochre']
    },
    {
      // Yellow / Gold (46..70)
      match: (h) => h >= 46 && h < 70,
      dark: ['Antique Brass', 'Olive Gold', 'Dark Mustard', 'Burnished Bronze', 'Ochre Moss'],
      mid: ['Solar Mustard', 'Citrine Gold', 'Sunflower', 'Turmeric', 'Goldenrod'],
      light: ['Buttercream', 'Lemon Chiffon', 'Champagne', 'Pale Straw', 'Vanilla Gold'],
      muted: ['Flaxen Gold', 'Wheat Straw', 'Warm Khaki', 'Muted Brass', 'Linen Gold']
    },
    {
      // Chartreuse / Lime (70..98)
      match: (h) => h >= 70 && h < 98,
      dark: ['Olive Grove', 'Forest Moss', 'Deep Lichen', 'Moss Velvet', 'Dark Fern'],
      mid: ['Kyoto Matcha', 'Chartreuse', 'Pear Green', 'Meadow Lime', 'Citron'],
      light: ['Pistachio Cream', 'Lime Frost', 'Spring Bud', 'Pale Celadon', 'Key Lime'],
      muted: ['Dry Sage', 'Olive Mist', 'Lichen Green', 'Washed Moss', 'Muted Matcha']
    },
    {
      // Green (98..150)
      match: (h) => h >= 98 && h < 150,
      dark: ['Nordic Pine', 'Hunter Green', 'Evergreen', 'Cypress', 'Bottle Green'],
      mid: ['Emerald', 'Viridian', 'Jade Green', 'Fern Leaf', 'Clover'],
      light: ['Mint Glass', 'Seafoam', 'Spring Mint', 'Soft Jade', 'Pistachio'],
      muted: ['Coastal Sage', 'Eucalyptus', 'Dusty Fern', 'Feldspar Green', 'Muted Jade']
    },
    {
      // Teal / Cyan (150..195)
      match: (h) => h >= 150 && h < 195,
      dark: ['Midnight Teal', 'Harbor Petrol', 'Deep Spruce', 'Abyssal Teal', 'Dark Pine Teal'],
      mid: ['Lagoon Teal', 'Turquoise', 'Peacock Cyan', 'Malachite Teal', 'Aegean Teal'],
      light: ['Seafoam Glass', 'Aqua Mist', 'Glacier Mint', 'Ice Cyan', 'Poolside Aqua'],
      muted: ['Weathered Teal', 'Slate Teal', 'Sea Glass', 'Muted Petrol', 'Mist Teal']
    },
    {
      // Sky / Cerulean (195..222)
      match: (h) => h >= 195 && h < 222,
      dark: ['Prussian Blue', 'Deep Marine', 'Storm Harbor', 'Dark Slate Blue', 'Ocean Depth'],
      mid: ['Electric Cerulean', 'Azure', 'Riviera Blue', 'Pacific Blue', 'Clear Sky'],
      light: ['Powder Blue', 'Glacier Blue', 'Ice Sky', 'Horizon Mist', 'Arctic Blue'],
      muted: ['Glacier Slate', 'Steel Blue', 'Cadet Blue', 'Storm Mist', 'Dusty Cerulean']
    },
    {
      // Cobalt / Royal Blue (222..254)
      match: (h) => h >= 222 && h < 254,
      dark: ['Midnight Navy', 'Indigo Ink', 'Sapphire Night', 'Oxford Blue', 'Deep Cobalt'],
      mid: ['Adriatic Cobalt', 'Ultramarine', 'Royal Blue', 'Lapis Lazuli', 'Sapphire'],
      light: ['Periwinkle', 'Cornflower', 'Hydrangea Blue', 'French Blue', 'Soft Cobalt'],
      muted: ['Indigo Denim', 'Dusty Periwinkle', 'Blue Slate', 'Washed Denim', 'Muted Cobalt']
    },
    {
      // Violet / Purple (254..286)
      match: (h) => h >= 254 && h < 286,
      dark: ['Velvet Aubergine', 'Deep Plum', 'Eggplant', 'Imperial Violet', 'Midnight Iris'],
      mid: ['Amethyst', 'Royal Violet', 'Electric Indigo', 'Iris Purple', 'Concord Grape'],
      light: ['Wisteria Mist', 'Lavish Lilac', 'Soft Lavender', 'Thistle', 'Iris Frost'],
      muted: ['Dusty Violet', 'Heather Slate', 'Smoked Plum', 'Muted Lavender', 'Ash Violet']
    },
    {
      // Magenta / Orchid (286..322)
      match: (h) => h >= 286 && h < 322,
      dark: ['Bordeaux Plum', 'Dark Mulberry', 'Blackberry', 'Damson', 'Pressed Fig'],
      mid: ['Vibrant Orchid', 'Fuchsia', 'Wild Berry', 'Magenta', 'Peony'],
      light: ['Lilac Blush', 'Orchid Mist', 'Soft Mauve', 'Petal Pink', 'Pink Heather'],
      muted: ['Dusty Orchid', 'Smoked Mauve', 'Cinnamon Fig', 'Vintage Plum', 'Muted Berry']
    },
    {
      // Rose / Berry (322..345)
      match: (h) => h >= 322 && h < 345,
      dark: ['Wineberry', 'Claret', 'Dark Raspberry', 'Garnet Rose', 'Mulled Wine'],
      mid: ['Raspberry', 'Hibiscus', 'Cerise Rose', 'Crimson Rose', 'Wild Rose'],
      light: ['Rose Quartz', 'Carnation Pink', 'Peony Mist', 'Ballet Pink', 'Soft Rose'],
      muted: ['Rosewood Ink', 'Dusty Rose', 'Antique Rose', 'Mauve Rose', 'Muted Claret']
    }
  ];

  function nameForHsl(h, s, l, rng, usedNames) {
    const family = COLOR_FAMILIES.find((f) => f.match(h)) || COLOR_FAMILIES[0];
    let pool;
    if (s < 46 && l >= 28 && l <= 68) {
      pool = family.muted;
    } else if (l < 37) {
      pool = family.dark;
    } else if (l > 63) {
      pool = family.light;
    } else {
      pool = family.mid;
    }

    const startIdx = Math.floor(rng() * pool.length);
    for (let offset = 0; offset < pool.length; offset++) {
      const candidate = pool[(startIdx + offset) % pool.length];
      if (!usedNames.has(candidate)) {
        usedNames.add(candidate);
        return candidate;
      }
    }

    // Fallback with accurate lightness/chroma qualifier if pool exhausted
    const qualifier = l < 37 ? 'Deep' : (l > 63 ? 'Pale' : (s < 48 ? 'Muted' : 'Vivid'));
    const fallback = `${qualifier} ${pool[startIdx]}`;
    usedNames.add(fallback);
    return fallback;
  }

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
     PERCEPTUAL COLOR MATH (HSL -> RGB -> XYZ -> CIELAB -> CIEDE2000 ΔE00)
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
     GLOBAL UTC DATE, SEEDED DAILY PALETTE & LOCAL STORAGE
     (UTC ensures players in Alaska, Atlanta, and worldwide share the exact
      same daily palette and global leaderboard!)
     ========================================================================= */
  function getTodayUtcDay() {
    const now = new Date();
    return Math.floor(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) / 86400000);
  }

  function getTodayKey() {
    const now = new Date();
    const y = now.getUTCFullYear();
    const m = String(now.getUTCMonth() + 1).padStart(2, '0');
    const d = String(now.getUTCDate()).padStart(2, '0');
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
      const name = nameForHsl(sectorHue, s, l, rng, usedNames);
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
    return { bestScore: 0, streak: 0, lastCompletedDate: null, playerName: '', dailyHistory: {} };
  }

  function saveStore(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      // ignore
    }
  }

  let store = loadStore();

  /* =========================================================================
     OBSERVABILITY / ANALYTICS + GLOBAL LEADERBOARD CLIENT
     ========================================================================= */
  function loadLocalMirror() {
    try {
      const raw = localStorage.getItem(LOCAL_TELEMETRY_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {
      // ignore
    }
    return {
      daily: {},
      allTime: [],
      analytics: {
        totalViews: 0,
        totalStarts: 0,
        totalCompletions: 0,
        totalShares: 0,
        totalPngDownloads: 0,
        totalErrors: 0,
        totalScoreSum: 0,
        totalDeltaESum: 0,
        totalTriesCount: 0,
        totalStudyMs: 0,
        totalStudyCount: 0,
        totalMixMs: 0,
        totalMixCount: 0,
        buckets: { '0-2499': 0, '2500-3499': 0, '3500-4199': 0, '4200-4699': 0, '4700-5000': 0 },
        dailySpecimens: {},
        events: []
      }
    };
  }

  function saveLocalMirror(mirror) {
    try {
      localStorage.setItem(LOCAL_TELEMETRY_KEY, JSON.stringify(mirror));
    } catch (_) {
      // ignore
    }
  }

  function bucketForScore(score) {
    if (score >= 4700) return '4700-5000';
    if (score >= 4200) return '4200-4699';
    if (score >= 3500) return '3500-4199';
    if (score >= 2500) return '2500-3499';
    return '0-2499';
  }

  function recordLocalMirrorEvent(ev, meta, dateKey) {
    const m = loadLocalMirror();
    const a = m.analytics;
    const pushEv = (type, detail, status = 'OK') => {
      a.events.unshift({ ts: Date.now(), type, detail, status });
      a.events = a.events.slice(0, 30);
    };

    if (ev === 'page_view') {
      a.totalViews += 1;
      pushEv('PAGE_VIEW', `Session opened (${meta.viewport || 'web'})`);
    } else if (ev === 'study_to_mix') {
      if (meta.tryIndex === 0) a.totalStarts += 1;
      if (meta.studyMs > 0) {
        a.totalStudyMs += meta.studyMs;
        a.totalStudyCount += 1;
      }
    } else if (ev === 'try_locked') {
      a.totalDeltaESum += Number(meta.deltaE || 0);
      a.totalTriesCount += 1;
      if (meta.mixMs > 0) {
        a.totalMixMs += meta.mixMs;
        a.totalMixCount += 1;
      }
      if (!a.dailySpecimens[dateKey]) a.dailySpecimens[dateKey] = {};
      const key = String(meta.tryIndex);
      if (!a.dailySpecimens[dateKey][key]) a.dailySpecimens[dateKey][key] = { count: 0, ptsSum: 0, deSum: 0 };
      a.dailySpecimens[dateKey][key].count += 1;
      a.dailySpecimens[dateKey][key].ptsSum += Number(meta.pts || 0);
      a.dailySpecimens[dateKey][key].deSum += Number(meta.deltaE || 0);
      pushEv('TRY_LOCKED', `#${meta.tryIndex + 1} ${meta.colorName}: ${meta.pts} pts (dE ${Number(meta.deltaE).toFixed(1)})`);
    } else if (ev === 'edition_completed') {
      a.totalCompletions += 1;
      a.totalScoreSum += Number(meta.score || 0);
      const bk = bucketForScore(Number(meta.score || 0));
      a.buckets[bk] = (a.buckets[bk] || 0) + 1;
      pushEv('EDITION_DONE', `Completed ${dateKey}: ${Number(meta.score).toLocaleString()} / 5,000`);
    } else if (ev === 'share_copied') {
      a.totalShares += 1;
      pushEv('SHARE_COPY', 'Ledger scorecard copied');
    } else if (ev === 'png_downloaded') {
      a.totalPngDownloads += 1;
      pushEv('PNG_EXPORT', 'Swatch plate PNG exported');
    } else if (ev === 'client_error') {
      a.totalErrors += 1;
      pushEv('CLIENT_ERR', String(meta.message || 'Client error'), 'ERROR');
    }

    saveLocalMirror(m);
  }

  function buildLocalMirrorPayload(dateKey) {
    const m = loadLocalMirror();
    const a = m.analytics;
    const denom = Math.max(a.totalStarts, a.totalCompletions, 1);
    const specs = [];
    const dayRaw = (a.dailySpecimens && a.dailySpecimens[dateKey]) || {};
    for (let i = 0; i < 5; i++) {
      const rec = dayRaw[String(i)] || { count: 0, ptsSum: 0, deSum: 0 };
      specs.push({
        index: i,
        count: rec.count,
        avgPts: rec.count ? Math.round(rec.ptsSum / rec.count) : 0,
        avgDeltaE: rec.count ? Math.round((rec.deSum / rec.count) * 10) / 10 : 0
      });
    }
    const sortEntries = (arr) => [...arr].sort((x, y) => (y.score - x.score) || (x.avgDeltaE - y.avgDeltaE));
    return {
      date: dateKey,
      dailyLeaderboard: sortEntries(m.daily[dateKey] || []).slice(0, 25),
      allTimeLeaderboard: sortEntries(m.allTime || []).slice(0, 25),
      analytics: {
        totalViews: a.totalViews,
        totalStarts: a.totalStarts,
        totalCompletions: a.totalCompletions,
        totalShares: a.totalShares,
        totalPngDownloads: a.totalPngDownloads,
        totalErrors: a.totalErrors,
        completionRate: a.totalCompletions ? Math.round((a.totalCompletions / denom) * 1000) / 10 : 0,
        shareRate: a.totalCompletions ? Math.round(((a.totalShares + a.totalPngDownloads) / a.totalCompletions) * 1000) / 10 : 0,
        avgScore: a.totalCompletions ? Math.round(a.totalScoreSum / a.totalCompletions) : 0,
        avgDeltaE: a.totalTriesCount ? Math.round((a.totalDeltaESum / a.totalTriesCount) * 100) / 100 : 0,
        avgStudySec: a.totalStudyCount ? Math.round((a.totalStudyMs / a.totalStudyCount) / 100) / 10 : 0,
        avgMixSec: a.totalMixCount ? Math.round((a.totalMixMs / a.totalMixCount) / 100) / 10 : 0,
        buckets: a.buckets,
        dailySpecimens: specs,
        events: a.events.slice(0, 20),
        health: { status: 'LOCAL MIRROR', storage: 'LOCAL', latencyMs: 1, serverTs: Date.now() }
      }
    };
  }

  function trackEvent(eventName, meta = {}) {
    const dateKey = getTodayKey();
    recordLocalMirrorEvent(eventName, meta, dateKey);
    fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'track', date: dateKey, event: eventName, meta }),
      keepalive: true
    }).catch(() => {});
  }

  let remoteData = {
    dailyLeaderboard: [],
    allTimeLeaderboard: [],
    analytics: null,
    activeLbTab: 'daily'
  };

  async function fetchRemoteState() {
    const dateKey = getTodayKey();
    const t0 = performance.now();
    try {
      const resp = await fetch(`${API_URL}?date=${encodeURIComponent(dateKey)}&_t=${Date.now()}`, { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      const clientLatency = Math.max(1, Math.round(performance.now() - t0));
      if (json.analytics && json.analytics.health) {
        json.analytics.health.latencyMs = clientLatency;
      }
      remoteData.dailyLeaderboard = json.dailyLeaderboard || [];
      remoteData.allTimeLeaderboard = json.allTimeLeaderboard || [];
      remoteData.analytics = json.analytics || null;
      return json;
    } catch (_) {
      const local = buildLocalMirrorPayload(dateKey);
      remoteData.dailyLeaderboard = local.dailyLeaderboard;
      remoteData.allTimeLeaderboard = local.allTimeLeaderboard;
      remoteData.analytics = local.analytics;
      return local;
    }
  }

  async function submitLeaderboardScore(playerName) {
    const dateKey = getTodayKey();
    const total = getTotalScore();
    const avgDe = Math.round((state.results.reduce((s, r) => s + r.deltaE, 0) / TOTAL_TRIES) * 100) / 100;
    const rankTitle = getFinalRank(total);
    const swatches = state.results.map((r) => [r.targetHex, r.guessHex]);

    try {
      const resp = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit_score',
          date: dateKey,
          name: playerName,
          score: total,
          avgDeltaE: avgDe,
          edition: getDailyNumber(),
          rank: rankTitle,
          swatches
        })
      });
      const json = await resp.json();
      if (!resp.ok || !json.ok) {
        return { ok: false, error: json.error || `Server error (${resp.status})` };
      }
      remoteData.dailyLeaderboard = json.dailyLeaderboard || [];
      remoteData.allTimeLeaderboard = json.allTimeLeaderboard || [];
      remoteData.analytics = json.analytics || remoteData.analytics;
      return json;
    } catch (err) {
      return { ok: false, error: 'Network error — could not reach global leaderboard. Retry in a moment.' };
    }
  }

  /* =========================================================================
     GAME STATE & DWELL TIMERS
     ========================================================================= */
  const state = {
    palette: [],
    currentTry: 0,
    phase: 'study',
    results: [],
    studyStartTs: Date.now(),
    mixStartTs: Date.now()
  };

  function getTotalScore() {
    return state.results.reduce((sum, r) => sum + r.pts, 0);
  }

  function startDailyGame() {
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
      state.studyStartTs = Date.now();
    }
    renderAll();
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
    const dateStr = now.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC'
    }).toUpperCase();
    document.getElementById('editionLabel').textContent = `EDITION NO. ${pad3(getDailyNumber())} · ${dateStr} UTC`;
    document.getElementById('streakVal').textContent = String(store.streak);
    document.getElementById('bestVal').textContent = store.bestScore.toLocaleString();
    document.getElementById('modeBadge').textContent = 'DAILY SCORE';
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
    const label = `NO. ${pad3(getDailyNumber())}`;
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

  function createLeaderboardRowEl(entry, rankIndex, showDate) {
    const row = document.createElement('div');
    const isMe = store.playerName && entry.name.toLowerCase() === store.playerName.toLowerCase();
    row.className = 'lb-row' + (isMe ? ' is-me' : '');

    const rankEl = document.createElement('span');
    rankEl.className = 'lb-rank';
    rankEl.textContent = String(rankIndex + 1).padStart(2, '0');

    const playerEl = document.createElement('div');
    playerEl.className = 'lb-player';
    const nameSpan = document.createElement('span');
    nameSpan.className = 'lb-player-name';
    nameSpan.textContent = entry.name + (isMe ? ' (YOU)' : '');
    const metaSpan = document.createElement('span');
    metaSpan.className = 'lb-player-meta';
    metaSpan.textContent = showDate
      ? `ED #${pad3(entry.edition || 1)} · ${entry.date} · AVG ΔE ${Number(entry.avgDeltaE || 0).toFixed(1)}`
      : `${String(entry.rank || 'COLORIST').toUpperCase()} · AVG ΔE ${Number(entry.avgDeltaE || 0).toFixed(1)}`;
    playerEl.appendChild(nameSpan);
    playerEl.appendChild(metaSpan);

    const swatchesEl = document.createElement('div');
    swatchesEl.className = 'lb-micro-swatches';
    (entry.swatches || []).slice(0, 5).forEach((pair) => {
      const box = document.createElement('span');
      box.className = 'lb-micro-pair';
      const s1 = document.createElement('span');
      s1.style.backgroundColor = pair[0];
      const s2 = document.createElement('span');
      s2.style.backgroundColor = pair[1];
      box.appendChild(s1);
      box.appendChild(s2);
      swatchesEl.appendChild(box);
    });

    const scoreEl = document.createElement('span');
    scoreEl.className = 'lb-score';
    scoreEl.textContent = `${Number(entry.score || 0).toLocaleString()}`;

    row.appendChild(rankEl);
    row.appendChild(playerEl);
    row.appendChild(swatchesEl);
    row.appendChild(scoreEl);
    return row;
  }

  function renderLeaderboardMini() {
    const wrap = document.getElementById('lbMiniList');
    if (!wrap) return;
    wrap.innerHTML = '';
    const list = remoteData.dailyLeaderboard.slice(0, 5);
    if (!list.length) {
      wrap.innerHTML = '<p class="lb-empty">No scores posted yet today — be the first on the ledger.</p>';
      return;
    }
    list.forEach((entry, i) => wrap.appendChild(createLeaderboardRowEl(entry, i, false)));

    if (store.playerName) {
      const idx = remoteData.dailyLeaderboard.findIndex(
        (e) => e.name.toLowerCase() === store.playerName.toLowerCase()
      );
      const badge = document.getElementById('lbRankBadge');
      if (idx >= 0 && badge) {
        badge.textContent = `RANK #${idx + 1} OF ${remoteData.dailyLeaderboard.length}`;
      }
    }
  }

  function renderLeaderboardModal() {
    const wrap = document.getElementById('lbTableWrap');
    const isDaily = remoteData.activeLbTab === 'daily';
    document.getElementById('lbTabDaily').classList.toggle('is-active', isDaily);
    document.getElementById('lbTabDaily').setAttribute('aria-selected', String(isDaily));
    document.getElementById('lbTabAllTime').classList.toggle('is-active', !isDaily);
    document.getElementById('lbTabAllTime').setAttribute('aria-selected', String(!isDaily));
    document.getElementById('lbDialogKicker').textContent = isDaily
      ? `EDITION NO. ${pad3(getDailyNumber())} · ${getTodayKey()}`
      : 'ALL-TIME HIGHEST SINGLE EDITIONS';

    const list = isDaily ? remoteData.dailyLeaderboard : remoteData.allTimeLeaderboard;
    wrap.innerHTML = '';
    if (!list.length) {
      wrap.innerHTML = '<p class="lb-empty">No entries recorded yet. Complete today’s 5 swatches and post your score!</p>';
      return;
    }
    list.forEach((entry, i) => wrap.appendChild(createLeaderboardRowEl(entry, i, !isDaily)));
  }

  function renderAnalyticsModal() {
    const a = remoteData.analytics;
    if (!a) return;

    const h = a.health || {};
    const dot = document.getElementById('healthDot');
    const isOk = h.status === 'OPERATIONAL';
    dot.classList.toggle('is-degraded', !isOk);
    document.getElementById('healthStatusText').textContent = `STATUS: ${h.status || 'OPERATIONAL'}`;
    document.getElementById('healthStorage').textContent = `STORAGE: ${h.storage || 'CLOUD'}`;
    document.getElementById('healthLatency').textContent = `LATENCY: ${h.latencyMs || 1} MS`;
    document.getElementById('healthErrors').textContent = `ERRORS: ${a.totalErrors || 0}`;

    document.getElementById('kpiViews').textContent = Number(a.totalViews || 0).toLocaleString();
    document.getElementById('kpiCompletion').textContent = `${a.completionRate || 0}%`;
    document.getElementById('kpiAvgScore').textContent = a.avgScore ? Number(a.avgScore).toLocaleString() : '--';
    document.getElementById('kpiAvgDe').textContent = a.avgDeltaE ? `${a.avgDeltaE}` : '--';
    document.getElementById('kpiShareRate').textContent = `${a.shareRate || 0}%`;
    document.getElementById('kpiMixTime').textContent = a.avgMixSec ? `${a.avgMixSec}s` : '--';
    document.getElementById('kpiCompletionsCount').textContent = `${a.totalCompletions || 0} RUNS`;

    // Histogram
    const histEl = document.getElementById('scoreHistogram');
    histEl.innerHTML = '';
    const buckets = a.buckets || {};
    const order = ['4700-5000', '4200-4699', '3500-4199', '2500-3499', '0-2499'];
    const maxCount = Math.max(1, ...order.map((k) => Number(buckets[k] || 0)));
    order.forEach((label) => {
      const cnt = Number(buckets[label] || 0);
      const pct = Math.round((cnt / maxCount) * 100);
      const row = document.createElement('div');
      row.className = 'hist-row';
      row.innerHTML = `
        <span>${label}</span>
        <div class="hist-track"><div class="hist-fill" style="width:${pct}%"></div></div>
        <span style="text-align:right">${cnt}</span>
      `;
      histEl.appendChild(row);
    });

    // Today's 5-Specimen Difficulty Breakdown
    const specWrap = document.getElementById('specimenStatsGrid');
    specWrap.innerHTML = '';
    (a.dailySpecimens || []).forEach((sp, i) => {
      const pal = state.palette[i];
      const hex = pal ? rgbToHex(hslToRgb(pal.h, pal.s, pal.l)) : '#cccccc';
      const card = document.createElement('div');
      card.className = 'spec-stat-card';
      card.innerHTML = `
        <div class="spec-stat-swatch" style="background:${hex}"></div>
        <div><strong>0${i + 1}</strong> · ${sp.count ? `${sp.avgPts}p` : '--'}</div>
        <div style="color:var(--ink-muted)">${sp.count ? `ΔE ${sp.avgDeltaE}` : 'No data'}</div>
      `;
      specWrap.appendChild(card);
    });

    // Live Telemetry Stream
    const logEl = document.getElementById('telemetryLog');
    logEl.innerHTML = '';
    const events = a.events || [];
    if (!events.length) {
      logEl.innerHTML = '<p class="lb-empty">No telemetry events yet.</p>';
      return;
    }
    events.forEach((ev) => {
      const d = new Date(ev.ts || Date.now());
      const tsStr = d.toTimeString().slice(0, 8);
      const row = document.createElement('div');
      row.className = 'tel-row' + (ev.status === 'ERROR' ? ' is-error' : '');
      const tSpan = document.createElement('span');
      tSpan.textContent = tsStr;
      const typeSpan = document.createElement('span');
      typeSpan.className = 'tel-type';
      typeSpan.textContent = ev.type;
      const detSpan = document.createElement('span');
      detSpan.textContent = ev.detail;
      row.appendChild(tSpan);
      row.appendChild(typeSpan);
      row.appendChild(detSpan);
      logEl.appendChild(row);
    });
  }

  function renderSummary() {
    const total = getTotalScore();
    const rank = getFinalRank(total);
    const avgPct = Math.round((state.results.reduce((s, r) => s + r.pct, 0) / TOTAL_TRIES) * 10) / 10;

    document.getElementById('summaryKicker').textContent = `PAINTDAILY EDITION #${pad3(getDailyNumber())} COMPLETE`;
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

    const nameInput = document.getElementById('lbNameInput');
    if (store.playerName && !nameInput.value) {
      nameInput.value = store.playerName;
    }

    const todayRec = store.dailyHistory[getTodayKey()];
    const lbStatus = document.getElementById('lbSubmitStatus');
    const lbBtn = document.getElementById('lbSubmitBtn');
    if (todayRec && todayRec.submittedName) {
      lbBtn.textContent = 'Update Handle';
      lbStatus.textContent = `POSTED AS ${todayRec.submittedName.toUpperCase()} ON TODAY’S LEDGER.`;
    }

    document.getElementById('sharePreviewText').textContent = buildShareText();
    document.getElementById('shareToast').textContent = '';

    fetchRemoteState().then(() => renderLeaderboardMini());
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
    const studyMs = Date.now() - state.studyStartTs;
    trackEvent('study_to_mix', { tryIndex: state.currentTry, studyMs });
    state.phase = 'mix';
    state.mixStartTs = Date.now();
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
    const mixMs = Date.now() - state.mixStartTs;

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

    trackEvent('try_locked', {
      tryIndex: state.currentTry,
      pts,
      deltaE: Math.round(deltaE * 100) / 100,
      mixMs,
      colorName: target.name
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
      state.studyStartTs = Date.now();
      renderAll();
      return;
    }

    state.phase = 'summary';
    const total = getTotalScore();
    if (total > store.bestScore) store.bestScore = total;

    const todayKey = getTodayKey();
    if (!store.dailyHistory[todayKey]) {
      const y = new Date();
      y.setUTCDate(y.getUTCDate() - 1);
      const yKey = `${y.getUTCFullYear()}-${String(y.getUTCMonth() + 1).padStart(2, '0')}-${String(y.getUTCDate()).padStart(2, '0')}`;
      store.streak = store.lastCompletedDate === yKey ? store.streak + 1 : 1;
      store.lastCompletedDate = todayKey;
      trackEvent('edition_completed', { score: total, edition: getDailyNumber() });
    }
    store.dailyHistory[todayKey] = {
      ...(store.dailyHistory[todayKey] || {}),
      score: total,
      results: state.results
    };

    saveStore(store);
    renderAll();
  }

  /* =========================================================================
     SHARE: CLIPBOARD LEDGER & EXPORTABLE SWATCH PLATE PNG
     ========================================================================= */
  function handleCopyShare() {
    const text = buildShareText();
    const toast = document.getElementById('shareToast');
    trackEvent('share_copied', { score: getTotalScore() });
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
    const label = `EDITION NO. ${pad3(getDailyNumber())}`;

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
    trackEvent('png_downloaded', { score: total });
    document.getElementById('shareToast').textContent = 'SWATCH PLATE SAVED AS PNG.';
  }

  /* =========================================================================
     MIDNIGHT CLOCK, ERROR OBSERVABILITY & EVENT LISTENERS
     ========================================================================= */
  function startMidnightClock() {
    const el = document.getElementById('nextResetClock');
    if (!el) return;
    function tick() {
      const now = new Date();
      const nextUtcMidnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
      const diff = Math.max(0, Math.floor((nextUtcMidnight - now.getTime()) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      el.textContent = `${h}:${m}:${s} UTC`;
    }
    tick();
    setInterval(tick, 1000);
  }

  function setupErrorObservability() {
    window.addEventListener('error', (event) => {
      trackEvent('client_error', { message: event.message || 'Unhandled script error' });
    });
    window.addEventListener('unhandledrejection', (event) => {
      const reason = event.reason && event.reason.message ? event.reason.message : String(event.reason || 'Promise rejection');
      trackEvent('client_error', { message: reason });
    });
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

    // Inline Leaderboard Submission
    document.getElementById('lbSubmitForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('lbNameInput');
      const status = document.getElementById('lbSubmitStatus');
      const btn = document.getElementById('lbSubmitBtn');
      const rawName = input.value.trim().replace(/[^A-Za-z0-9 _.\-]/g, '').slice(0, 22).trim();
      if (rawName.length < 2) {
        status.textContent = 'ENTER A HANDLE (2-22 CHARACTERS).';
        input.focus();
        return;
      }
      btn.disabled = true;
      status.textContent = 'POSTING TO GLOBAL LEDGER...';
      store.playerName = rawName;
      const res = await submitLeaderboardScore(rawName);
      btn.disabled = false;

      if (res && res.ok) {
        playStepSound();
        const todayKey = getTodayKey();
        store.dailyHistory[todayKey] = {
          ...(store.dailyHistory[todayKey] || {}),
          submittedName: rawName
        };
        saveStore(store);
        btn.textContent = 'Update Handle';
        document.getElementById('lbRankBadge').textContent = `RANK #${res.playerRank || 1} OF ${res.totalPlayers || 1}`;
        status.textContent = `SAVED GLOBALLY! YOU ARE RANK #${res.playerRank} OF ${res.totalPlayers} WORLDWIDE TODAY.`;
        renderLeaderboardMini();
      } else {
        status.textContent = (res && res.error ? res.error.toUpperCase() : 'COULD NOT POST SCORE — TRY AGAIN.');
      }
    });

    // Leaderboard Dialog (with 15s live auto-refresh while open)
    const lbDialog = document.getElementById('leaderboardDialog');
    let lbPollTimer = null;
    async function openLeaderboard() {
      playStepSound();
      lbDialog.showModal();
      await fetchRemoteState();
      renderLeaderboardModal();
      if (lbPollTimer) clearInterval(lbPollTimer);
      lbPollTimer = setInterval(async () => {
        if (!lbDialog.open) {
          clearInterval(lbPollTimer);
          lbPollTimer = null;
          return;
        }
        await fetchRemoteState();
        renderLeaderboardModal();
      }, 15000);
    }
    lbDialog.addEventListener('close', () => {
      if (lbPollTimer) {
        clearInterval(lbPollTimer);
        lbPollTimer = null;
      }
    });
    document.getElementById('leaderboardBtn').addEventListener('click', openLeaderboard);
    document.getElementById('openFullLbBtn').addEventListener('click', openLeaderboard);
    document.getElementById('footerLbBtn').addEventListener('click', openLeaderboard);
    document.getElementById('closeLbBtn').addEventListener('click', () => lbDialog.close());
    lbDialog.addEventListener('click', (e) => { if (e.target === lbDialog) lbDialog.close(); });
    document.getElementById('lbTabDaily').addEventListener('click', () => {
      remoteData.activeLbTab = 'daily';
      renderLeaderboardModal();
    });
    document.getElementById('lbTabAllTime').addEventListener('click', () => {
      remoteData.activeLbTab = 'alltime';
      renderLeaderboardModal();
    });
    document.getElementById('lbRefreshBtn').addEventListener('click', async () => {
      playStepSound();
      await fetchRemoteState();
      renderLeaderboardModal();
    });

    // Analytics / Observability Dialog
    const analyticsDialog = document.getElementById('analyticsDialog');
    async function openAnalytics() {
      playStepSound();
      analyticsDialog.showModal();
      await fetchRemoteState();
      renderAnalyticsModal();
    }
    document.getElementById('analyticsBtn').addEventListener('click', openAnalytics);
    document.getElementById('footerAnalyticsBtn').addEventListener('click', openAnalytics);
    document.getElementById('closeAnalyticsBtn').addEventListener('click', () => analyticsDialog.close());
    analyticsDialog.addEventListener('click', (e) => { if (e.target === analyticsDialog) analyticsDialog.close(); });
    document.getElementById('refreshAnalyticsBtn').addEventListener('click', async () => {
      playStepSound();
      await fetchRemoteState();
      renderAnalyticsModal();
    });

    // Sound Toggle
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

    // Rules Dialog
    const rulesDialog = document.getElementById('rulesDialog');
    document.getElementById('howToBtn').addEventListener('click', () => rulesDialog.showModal());
    document.getElementById('closeRulesBtn').addEventListener('click', () => rulesDialog.close());
    document.getElementById('gotItRulesBtn').addEventListener('click', () => rulesDialog.close());
    rulesDialog.addEventListener('click', (e) => { if (e.target === rulesDialog) rulesDialog.close(); });

    document.addEventListener('keydown', (e) => {
      if (rulesDialog.open || lbDialog.open || analyticsDialog.open) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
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
    setupErrorObservability();
    setupListeners();
    startMidnightClock();
    startDailyGame();
    trackEvent('page_view', { viewport: window.innerWidth <= 680 ? 'mobile' : 'desktop' });
  });
})();
