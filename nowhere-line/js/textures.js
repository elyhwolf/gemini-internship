import { Texture2D } from './gl.js?v=72';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Fast deterministic PRNG so textures look richly organic & crisp every load
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Subtle tiled mineral/concrete blotch overlay for surface realism
function addWeatheredNoise(ctx, w, h, rand, blotches = 140, specks = 6500, alphaScale = 1.0) {
  for (let i = 0; i < blotches; i++) {
    const x = rand() * w, y = rand() * h;
    const rad = 18 + rand() * 76;
    const dark = rand() > 0.42;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, dark ? `rgba(12,14,18,${0.08 * alphaScale})` : `rgba(255,250,242,${0.055 * alphaScale})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < specks; i++) {
    const v = rand() > 0.48 ? 255 : 0;
    const a = (0.025 + rand() * 0.085) * alphaScale;
    ctx.fillStyle = `rgba(${v},${v},${v},${a.toFixed(3)})`;
    const s = rand() > 0.8 ? 3 : 2;
    ctx.fillRect(rand() * w, rand() * h, s, s);
  }
}

/* ============================================================================
   1. ARCHITECTURAL PLATFORM PAVERS (1024x1024 STAGGERED SLABS + GROUT + LEAVES/PUDDLES)
   ============================================================================ */
export function createPlatformPaverTexture(style = 'autumn') {
  const size = 1024;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rand = mulberry32(style === 'rain' ? 911 : (style === 'city' ? 404 : (style === 'summer' ? 777 : 101)));

  // Deep recessed dark mortar joints (creates crisp normal-map bump & cavity AO!)
  const mortar = style === 'rain' ? '#1a2029' : (style === 'city' ? '#3f454e' : (style === 'summer' ? '#585f68' : '#3a3430'));
  ctx.fillStyle = mortar;
  ctx.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 4;
  const rw = size / cols;
  const rh = size / rows;
  const baseRGB = style === 'rain'
    ? [56, 65, 79]
    : (style === 'city' ? [130, 136, 145] : (style === 'summer' ? [156, 161, 168] : [118, 107, 100]));

  for (let r = 0; r < rows; r++) {
    const stagger = (r % 2) * (rw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * rw + stagger;
      const y = r * rh;
      const shade = (rand() - 0.5) * 24;
      const warm = (rand() - 0.5) * 10;
      const rr = Math.min(255, Math.max(0, Math.round(baseRGB[0] + shade + warm)));
      const gg = Math.min(255, Math.max(0, Math.round(baseRGB[1] + shade)));
      const bb = Math.min(255, Math.max(0, Math.round(baseRGB[2] + shade - warm * 0.5)));

      // Beveled stone slab with subtle directional shading
      const g = ctx.createLinearGradient(x, y, x + rw, y + rh);
      g.addColorStop(0, `rgb(${Math.min(255, rr + 12)},${Math.min(255, gg + 12)},${Math.min(255, bb + 12)})`);
      g.addColorStop(0.55, `rgb(${rr},${gg},${bb})`);
      g.addColorStop(1, `rgb(${Math.max(0, rr - 14)},${Math.max(0, gg - 14)},${Math.max(0, bb - 14)})`);
      ctx.fillStyle = g;
      ctx.fillRect(x + 4, y + 4, rw - 8, rh - 8);

      // Subtle chamfer edge highlight
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 5, y + rh - 5);
      ctx.lineTo(x + 5, y + 5);
      ctx.lineTo(x + rw - 5, y + 5);
      ctx.stroke();

      // Occasional hairline stone crack
      if (rand() < 0.24) {
        ctx.strokeStyle = 'rgba(15,18,22,0.28)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        const cx = x + 20 + rand() * (rw - 40);
        const cy = y + 12 + rand() * (rh - 24);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + (rand() - 0.5) * 52, cy + (rand() - 0.5) * 34);
        ctx.lineTo(cx + (rand() - 0.5) * 85, cy + (rand() - 0.5) * 50);
        ctx.stroke();
      }
    }
  }

  addWeatheredNoise(ctx, size, size, rand, 180, 12000, style === 'rain' ? 1.15 : 0.95);

  if (style === 'autumn') {
    const leafColors = ['#b93418', '#d96e1c', '#882012', '#e49f28', '#a62f16', '#c8501a'];
    for (let i = 0; i < 145; i++) {
      const lx = rand() * size, ly = rand() * size;
      const sc = 0.65 + rand() * 0.95;
      const rot = rand() * Math.PI * 2;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      // Leaf drop shadow
      ctx.fillStyle = 'rgba(12,8,6,0.34)';
      ctx.beginPath();
      ctx.ellipse(2.5, 3.0, 10 * sc, 6.5 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
      // Multi-lobe maple leaf silhouette
      ctx.fillStyle = leafColors[i % leafColors.length];
      ctx.beginPath();
      ctx.moveTo(0, -11 * sc);
      ctx.lineTo(4 * sc, -4 * sc);
      ctx.lineTo(11 * sc, -5 * sc);
      ctx.lineTo(6 * sc, 2 * sc);
      ctx.lineTo(8 * sc, 9 * sc);
      ctx.lineTo(0, 6 * sc);
      ctx.lineTo(-8 * sc, 9 * sc);
      ctx.lineTo(-6 * sc, 2 * sc);
      ctx.lineTo(-11 * sc, -5 * sc);
      ctx.lineTo(-4 * sc, -4 * sc);
      ctx.closePath();
      ctx.fill();
      // Midrib vein
      ctx.strokeStyle = 'rgba(255,220,160,0.32)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 8 * sc);
      ctx.lineTo(0, -8 * sc);
      ctx.stroke();
      ctx.restore();
    }
  } else if (style === 'rain') {
    // Realistic reflective rain puddles with darkened damp perimeter rings
    for (let i = 0; i < 24; i++) {
      const px = rand() * size, py = rand() * size;
      const rx = 55 + rand() * 120;
      const ry = rx * (0.55 + rand() * 0.5);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rand() * Math.PI);
      const damp = ctx.createRadialGradient(0, 0, rx * 0.3, 0, 0, rx * 1.15);
      damp.addColorStop(0, 'rgba(195, 224, 252, 0.44)');
      damp.addColorStop(0.62, 'rgba(110, 145, 185, 0.22)');
      damp.addColorStop(0.84, 'rgba(14, 18, 26, 0.42)');
      damp.addColorStop(1, 'rgba(14, 18, 26, 0)');
      ctx.scale(1, ry / rx);
      ctx.fillStyle = damp;
      ctx.beginPath();
      ctx.arc(0, 0, rx * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  return new Texture2D(c, 2, 16);
}

/* ============================================================================
   2. ADA TACTILE WARNING STRIP (512x512 TRUNCATED DOMES WITH 3D SHADING)
   ============================================================================ */
export function createTactileTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rand = mulberry32(202);
  ctx.fillStyle = '#cf991f';
  ctx.fillRect(0, 0, 512, 512);
  addWeatheredNoise(ctx, 512, 512, rand, 35, 3200, 0.75);

  const step = 42.66;
  for (let y = step * 0.5; y < 512; y += step) {
    for (let x = step * 0.5; x < 512; x += step) {
      // Cast shadow behind dome
      ctx.fillStyle = 'rgba(55,34,4,0.48)';
      ctx.beginPath();
      ctx.arc(x + 2.5, y + 3.0, 12.5, 0, Math.PI * 2);
      ctx.fill();
      // Shaded dome gradient (creates crisp specular & bump relief!)
      const g = ctx.createRadialGradient(x - 3.5, y - 3.5, 2, x, y, 12.5);
      g.addColorStop(0, '#ffe37a');
      g.addColorStop(0.55, '#e8b32a');
      g.addColorStop(1, '#9c6e0c');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 12.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return new Texture2D(c, 1, 46);
}

/* ============================================================================
   3. CRUSHED GRANITE TRACK BALLAST (1024x1024 ANGULAR STONES + OIL STAINING)
   ============================================================================ */
export function createBallastTexture() {
  const size = 1024;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rand = mulberry32(303);

  ctx.fillStyle = '#24211f';
  ctx.fillRect(0, 0, size, size);

  // Layer thousands of angular crushed granite & basalt stones with dark shadows & mineral facets
  for (let i = 0; i < 6200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 4 + rand() * 11;
    const tone = 44 + Math.floor(rand() * 72);
    const warm = Math.floor((rand() - 0.45) * 18);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rand() * Math.PI * 2);
    // Shadow base
    ctx.fillStyle = 'rgba(8,7,6,0.55)';
    ctx.beginPath();
    ctx.ellipse(2, 2.5, r * 1.05, r * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    // Angular polygon stone
    ctx.fillStyle = `rgb(${tone + warm}, ${tone}, ${Math.max(12, tone - warm * 0.6)})`;
    ctx.beginPath();
    ctx.moveTo(-r, -r * 0.35);
    ctx.lineTo(-r * 0.25, -r * 0.78);
    ctx.lineTo(r * 0.85, -r * 0.42);
    ctx.lineTo(r, r * 0.35);
    ctx.lineTo(r * 0.15, r * 0.75);
    ctx.lineTo(-r * 0.78, r * 0.48);
    ctx.closePath();
    ctx.fill();
    // Top mineral facet highlight
    ctx.fillStyle = 'rgba(255,250,240,0.13)';
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, -r * 0.25);
    ctx.lineTo(-r * 0.15, -r * 0.65);
    ctx.lineTo(r * 0.55, -r * 0.25);
    ctx.lineTo(-r * 0.1, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Subtle rust/oil darkening along the rail gauge corridor
  const oil = ctx.createLinearGradient(0, 0, size, 0);
  oil.addColorStop(0, 'rgba(0,0,0,0)');
  oil.addColorStop(0.28, 'rgba(28,18,12,0.34)');
  oil.addColorStop(0.5, 'rgba(18,14,12,0.44)');
  oil.addColorStop(0.72, 'rgba(28,18,12,0.34)');
  oil.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = oil;
  ctx.fillRect(0, 0, size, size);

  return new Texture2D(c, 2, 460);
}

/* ============================================================================
   4. CORRUGATED GALVANIZED STEEL ROOF (512x512 RIBS + PANEL SEAMS + RIVETS)
   ============================================================================ */
export function createCorrugatedRoofTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rand = mulberry32(414);
  for (let x = 0; x < 512; x += 24) {
    const g = ctx.createLinearGradient(x, 0, x + 24, 0);
    g.addColorStop(0.0, '#505862');
    g.addColorStop(0.22, '#c8d1da');
    g.addColorStop(0.45, '#9aa3ad');
    g.addColorStop(0.75, '#6b747f');
    g.addColorStop(1.0, '#454c54');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 24, 512);
  }
  // Horizontal sheet overlap seams & rivets
  [170, 342].forEach((sy) => {
    ctx.fillStyle = 'rgba(18,22,28,0.5)';
    ctx.fillRect(0, sy, 512, 4);
    ctx.fillStyle = 'rgba(240,246,255,0.22)';
    ctx.fillRect(0, sy + 4, 512, 2);
    for (let x = 12; x < 512; x += 24) {
      ctx.fillStyle = '#333a44';
      ctx.beginPath();
      ctx.arc(x, sy - 6, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  addWeatheredNoise(ctx, 512, 512, rand, 50, 2200, 0.55);
  return new Texture2D(c, 12, 2);
}

/* ============================================================================
   5. ARCHITECTURAL SKYSCRAPER FACADES (1024x1024 INTERIOR DEPTH, BLINDS, MASONRY)
   ============================================================================ */
export function createSkyscraperFacadePair(style = 'glass') {
  const size = 1024;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const emC = makeCanvas(size, size);
  const emCtx = emC.getContext('2d');
  emCtx.fillStyle = '#000000';
  emCtx.fillRect(0, 0, size, size);
  const rand = mulberry32(style === 'glass' ? 501 : (style === 'limestone' ? 502 : 503));

  if (style === 'glass') {
    ctx.fillStyle = '#151f2c';
    ctx.fillRect(0, 0, size, size);
    const cols = 8, rows = 12;
    const cw = size / cols, ch = size / rows;

    for (let r = 0; r < rows; r++) {
      const spG = ctx.createLinearGradient(0, r * ch, 0, r * ch + 14);
      spG.addColorStop(0, '#2a3748');
      spG.addColorStop(1, '#121a24');
      ctx.fillStyle = spG;
      ctx.fillRect(0, r * ch, size, 12);

      for (let col = 0; col < cols; col++) {
        const x = col * cw + 7;
        const y = r * ch + 13;
        const w = cw - 14;
        const h = ch - 18;
        const lit = rand() < 0.38;
        const warmTint = rand() > 0.35;

        const g = ctx.createLinearGradient(x, y, x, y + h);
        if (lit) {
          g.addColorStop(0, warmTint ? '#ffe8b8' : '#d6eeff');
          g.addColorStop(0.32, warmTint ? '#f0bc74' : '#9cc8e8');
          g.addColorStop(1, warmTint ? '#9e6935' : '#4a6e8c');
          emCtx.fillStyle = warmTint ? '#ffca7a' : '#9ed4ff';
          emCtx.fillRect(x + 2, y + 2, w - 4, h - 4);
        } else {
          g.addColorStop(0, '#365475');
          g.addColorStop(0.45, '#223852');
          g.addColorStop(1, '#142235');
        }
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);

        if (lit) {
          ctx.fillStyle = 'rgba(255,252,240,0.68)';
          ctx.fillRect(x + 8, y + 4, w - 16, 4);
          ctx.fillStyle = 'rgba(28,22,18,0.28)';
          ctx.fillRect(x + w * (0.2 + rand() * 0.4), y + h * 0.58, w * 0.35, h * 0.42);
        }
        if (rand() < 0.45) {
          const blindH = h * (0.22 + rand() * 0.42);
          ctx.fillStyle = lit ? 'rgba(42,36,30,0.45)' : 'rgba(12,18,28,0.48)';
          ctx.fillRect(x, y, w, blindH);
          if (lit) {
            emCtx.fillStyle = 'rgba(0,0,0,0.55)';
            emCtx.fillRect(x, y, w, blindH);
          }
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          for (let by = y + 3; by < y + blindH; by += 5) ctx.fillRect(x, by, w, 1);
        }

        ctx.fillStyle = 'rgba(210,235,255,0.08)';
        ctx.beginPath();
        ctx.moveTo(x, y + h * 0.25);
        ctx.lineTo(x + w * 0.55, y);
        ctx.lineTo(x + w, y);
        ctx.lineTo(x, y + h * 0.65);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(180,205,230,0.18)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);
      }
    }
  } else if (style === 'limestone') {
    ctx.fillStyle = '#9b9fa4';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 32) {
      ctx.fillStyle = 'rgba(35,38,44,0.22)';
      ctx.fillRect(0, y, size, 2);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(0, y + 2, size, 1);
      const off = ((y / 32) % 2) * 48;
      for (let x = off; x < size; x += 96) {
        const s = (rand() - 0.5) * 16;
        ctx.fillStyle = `rgba(${152 + s},${154 + s},${156 + s},0.35)`;
        ctx.fillRect(x + 2, y + 2, 92, 28);
        ctx.fillStyle = 'rgba(30,34,40,0.18)';
        ctx.fillRect(x, y, 2, 32);
      }
    }
    addWeatheredNoise(ctx, size, size, rand, 120, 7500, 0.75);

    const cols = 6, rows = 10;
    const cw = size / cols, ch = size / rows;
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = 'rgba(25,28,34,0.34)';
      ctx.fillRect(0, r * ch, size, 6);
      ctx.fillStyle = 'rgba(245,245,240,0.24)';
      ctx.fillRect(0, r * ch + 6, size, 3);

      for (let col = 0; col < cols; col++) {
        const x = col * cw + 24;
        const y = r * ch + 18;
        const w = cw - 48;
        const h = ch - 30;
        const lit = rand() < 0.36;

        ctx.fillStyle = '#1f252e';
        ctx.fillRect(x - 5, y - 5, w + 10, h + 10);
        ctx.fillStyle = '#c4c7cc';
        ctx.fillRect(x - 10, y + h + 4, w + 20, 7);
        ctx.fillStyle = 'rgba(20,22,26,0.38)';
        ctx.fillRect(x - 10, y + h + 11, w + 20, 5);

        const g = ctx.createLinearGradient(x, y, x, y + h);
        if (lit) {
          g.addColorStop(0, '#ffe4a8');
          g.addColorStop(1, '#c78d4a');
          emCtx.fillStyle = '#ffcf7d';
          emCtx.fillRect(x, y, w, h);
        } else {
          g.addColorStop(0, '#364d68');
          g.addColorStop(1, '#1c2838');
        }
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);

        ctx.fillStyle = '#252b34';
        ctx.fillRect(x + w * 0.5 - 2, y, 4, h);
        ctx.fillRect(x, y + h * 0.45, w, 3);
        if (lit) {
          emCtx.fillStyle = '#000000';
          emCtx.fillRect(x + w * 0.5 - 2, y, 4, h);
          emCtx.fillRect(x, y + h * 0.45, w, 3);
        }
      }
    }
  } else {
    ctx.fillStyle = '#4a3d38';
    ctx.fillRect(0, 0, size, size);
    const bh = 16, bw = 42;
    for (let y = 0; y < size; y += bh) {
      const off = ((y / bh) % 2) * (bw * 0.5);
      for (let x = -bw; x < size + bw; x += bw) {
        const v = (rand() - 0.5) * 32;
        const r = Math.min(255, Math.max(40, Math.round(122 + v)));
        const g = Math.min(255, Math.max(25, Math.round(62 + v * 0.55)));
        const b = Math.min(255, Math.max(20, Math.round(48 + v * 0.45)));
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x + off + 2, y + 2, bw - 3, bh - 3);
      }
    }
    addWeatheredNoise(ctx, size, size, rand, 130, 7000, 0.85);

    const cols = 5, rows = 8;
    const cw = size / cols, ch = size / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const x = col * cw + 34;
        const y = r * ch + 22;
        const w = cw - 68;
        const h = ch - 38;
        const lit = rand() < 0.46;

        ctx.fillStyle = '#b9b4aa';
        ctx.fillRect(x - 10, y - 12, w + 20, 11);
        ctx.fillRect(x - 8, y + h + 2, w + 16, 9);
        ctx.fillStyle = 'rgba(15,12,10,0.45)';
        ctx.fillRect(x - 8, y + h + 11, w + 16, 6);

        ctx.fillStyle = '#1b1d22';
        ctx.fillRect(x - 4, y - 2, w + 8, h + 4);

        const g = ctx.createLinearGradient(x, y, x, y + h);
        if (lit) {
          g.addColorStop(0, '#ffdf9a');
          g.addColorStop(1, '#c97e38');
          emCtx.fillStyle = '#ffbe66';
          emCtx.fillRect(x, y, w, h);
        } else {
          g.addColorStop(0, '#2a3d52');
          g.addColorStop(1, '#141e2b');
        }
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);

        ctx.fillStyle = '#dad4c8';
        ctx.fillRect(x + w * 0.5 - 2, y, 4, h);
        ctx.fillRect(x, y + h * 0.5 - 2, w, 4);
        if (lit) {
          emCtx.fillStyle = '#000000';
          emCtx.fillRect(x + w * 0.5 - 2, y, 4, h);
          emCtx.fillRect(x, y + h * 0.5 - 2, w, 4);
        }
      }
    }
  }

  return { map: new Texture2D(c, 1, 2), emissiveMap: new Texture2D(emC, 1, 2) };
}

export function createSkyscraperFacadeTexture(style = 'glass') {
  return createSkyscraperFacadePair(style).map;
}

/* ============================================================================
   6. WEATHERED CITY ASPHALT (1024x1024 TARMAC AGGREGATE + TIRE TRACKS + CRACKS)
   ============================================================================ */
export function createRoadAsphaltTexture(horizontal = false) {
  const size = 1024;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rand = mulberry32(horizontal ? 602 : 601);

  ctx.fillStyle = '#25282f';
  ctx.fillRect(0, 0, size, size);

  // Coarse tarmac mineral aggregate
  for (let i = 0; i < 24000; i++) {
    const v = 24 + Math.floor(rand() * 48);
    ctx.fillStyle = `rgb(${v},${v},${v + 3})`;
    ctx.fillRect(rand() * size, rand() * size, rand() > 0.7 ? 3 : 2, rand() > 0.7 ? 3 : 2);
  }
  addWeatheredNoise(ctx, size, size, rand, 120, 4000, 0.9);

  // Subtle darker tire-polished wheel tracks in each lane
  const lanes = [140, 360, 664, 884];
  lanes.forEach((p) => {
    const g = horizontal
      ? ctx.createLinearGradient(0, p - 45, 0, p + 45)
      : ctx.createLinearGradient(p - 45, 0, p + 45, 0);
    g.addColorStop(0, 'rgba(10,12,16,0)');
    g.addColorStop(0.5, 'rgba(10,12,16,0.28)');
    g.addColorStop(1, 'rgba(10,12,16,0)');
    ctx.fillStyle = g;
    if (horizontal) ctx.fillRect(0, p - 45, size, 90);
    else ctx.fillRect(p - 45, 0, 90, size);
  });

  // Meandering black tar crack-seal lines
  ctx.strokeStyle = 'rgba(12,13,16,0.72)';
  ctx.lineWidth = 3;
  for (let k = 0; k < 10; k++) {
    ctx.beginPath();
    let cx = rand() * size, cy = rand() * size;
    ctx.moveTo(cx, cy);
    for (let s = 0; s < 8; s++) {
      cx += (rand() - 0.5) * 90;
      cy += (rand() - 0.5) * 90;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  // Double yellow thermoplastic center lines + dashed white lanes
  ctx.fillStyle = '#dfa826';
  if (!horizontal) {
    ctx.fillRect(496, 0, 12, size);
    ctx.fillRect(518, 0, 12, size);
    ctx.fillStyle = 'rgba(236,240,245,0.78)';
    for (let y = 32; y < size; y += 192) {
      ctx.fillRect(248, y, 12, 96);
      ctx.fillRect(764, y, 12, 96);
    }
  } else {
    ctx.fillRect(0, 496, size, 12);
    ctx.fillRect(0, 518, size, 12);
    ctx.fillStyle = 'rgba(236,240,245,0.78)';
    for (let x = 32; x < size; x += 192) {
      ctx.fillRect(x, 248, 96, 12);
      ctx.fillRect(x, 764, 96, 12);
    }
  }
  // Grit wear across painted stripes so they look real, not digital stickers
  for (let i = 0; i < 3500; i++) {
    ctx.fillStyle = 'rgba(35,38,44,0.32)';
    ctx.fillRect(rand() * size, rand() * size, 3, 2);
  }

  return new Texture2D(c, horizontal ? 14 : 1, horizontal ? 1 : 22);
}

/* ============================================================================
   7. NEW REALISTIC MATERIAL TEXTURES (SIDEWALK, CONCRETE, WOOD, BARK, FOLIAGE,
      MARBLE, BRUSHED STEEL, TERRAIN EARTH, ALPINE ROCK, SOFT CONTACT SHADOW)
   ============================================================================ */
export function createSidewalkTexture() {
  const size = 512;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rand = mulberry32(701);
  ctx.fillStyle = '#8b9098';
  ctx.fillRect(0, 0, size, size);

  const step = 128;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const s = Math.round((rand() - 0.5) * 14);
      ctx.fillStyle = `rgb(${138 + s},${142 + s},${148 + s})`;
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      ctx.strokeStyle = 'rgba(35,38,44,0.48)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 1, y + 1, step - 2, step - 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 4, y + 4, step - 8, step - 8);
    }
  }
  addWeatheredNoise(ctx, size, size, rand, 70, 5200, 0.85);
  return new Texture2D(c, 24, 96);
}

export function createConcreteTexture(tint = '#5a6068', repX = 2, repY = 2) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rand = mulberry32(702);
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, 512, 512);
  // Subtle poured-form horizontal seams
  for (let y = 64; y < 512; y += 128) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, y, 512, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, y + 3, 512, 2);
  }
  addWeatheredNoise(ctx, 512, 512, rand, 90, 6200, 0.95);
  return new Texture2D(c, repX, repY);
}

const _woodTexCache = new Map();
export function createWoodPlankTexture(base = '#6f4b2f', repX = 4, repY = 6) {
  const key = `${base}|${repX}|${repY}`;
  if (_woodTexCache.has(key)) return _woodTexCache.get(key);
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.scale(0.5, 0.5);
  const rand = mulberry32(703);
  ctx.fillStyle = '#24170e';
  ctx.fillRect(0, 0, 512, 512);

  const planks = 8;
  const ph = 512 / planks;
  const hex = base.replace('#', '');
  const r0 = parseInt(hex.slice(0, 2), 16);
  const g0 = parseInt(hex.slice(2, 4), 16);
  const b0 = parseInt(hex.slice(4, 6), 16);

  for (let p = 0; p < planks; p++) {
    const y = p * ph;
    const d = Math.round((rand() - 0.5) * 26);
    ctx.fillStyle = `rgb(${Math.max(15, Math.min(255, r0 + d))},${Math.max(12, Math.min(255, g0 + d * 0.8))},${Math.max(10, Math.min(255, b0 + d * 0.6))})`;
    ctx.fillRect(0, y + 3, 512, ph - 5);

    // Organic wood grain fibers
    for (let f = 0; f < 32; f++) {
      const fy = y + 4 + rand() * (ph - 8);
      ctx.strokeStyle = rand() > 0.45 ? 'rgba(22,12,6,0.22)' : 'rgba(255,220,180,0.10)';
      ctx.lineWidth = 1 + rand() * 1.5;
      ctx.beginPath();
      ctx.moveTo(0, fy);
      ctx.bezierCurveTo(170, fy + (rand() - 0.5) * 8, 340, fy + (rand() - 0.5) * 8, 512, fy);
      ctx.stroke();
    }
    // Plank butt joint + galvanized deck nails
    const bx = 64 + Math.floor(rand() * 384);
    ctx.fillStyle = 'rgba(14,9,5,0.75)';
    ctx.fillRect(bx, y + 2, 3, ph - 4);
    [bx - 12, bx + 14].forEach((nx) => {
      [y + 14, y + ph - 16].forEach((ny) => {
        ctx.fillStyle = '#363b42';
        ctx.beginPath();
        ctx.arc(nx, ny, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });
    });
  }
  addWeatheredNoise(ctx, 512, 512, rand, 50, 2400, 0.55);
  const woodTex = new Texture2D(c, repX, repY);
  _woodTexCache.set(key, woodTex);
  return woodTex;
}

export function createBarkTexture() {
  const c = makeCanvas(256, 512);
  const ctx = c.getContext('2d');
  const rand = mulberry32(704);
  ctx.fillStyle = '#3b2c21';
  ctx.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 420; i++) {
    const x = rand() * 256;
    const y = rand() * 512;
    const h = 36 + rand() * 110;
    const w = 3 + rand() * 8;
    ctx.fillStyle = rand() > 0.45 ? 'rgba(18,12,8,0.48)' : 'rgba(110,88,68,0.28)';
    ctx.fillRect(x, y, w, h);
  }
  addWeatheredNoise(ctx, 256, 512, rand, 35, 1800, 0.7);
  return new Texture2D(c, 2, 3);
}

export function createFoliageTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rand = mulberry32(705);
  // Neutral grayscale-tinted dappled leaf canopy so per-instance autumn/summer/pine tint shines cleanly!
  ctx.fillStyle = '#8b9088';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) {
    const x = rand() * 512, y = rand() * 512;
    const r = 6 + rand() * 15;
    const shade = 110 + Math.floor(rand() * 135);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rand() * Math.PI * 2);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  return new Texture2D(c, 2, 2);
}

export function createBrushedSteelTexture(repX = 1, repY = 1) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rand = mulberry32(706);
  const g = ctx.createLinearGradient(0, 0, 256, 256);
  g.addColorStop(0, '#b5bdc6');
  g.addColorStop(0.5, '#cdd5de');
  g.addColorStop(1, '#a6aeb8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(25,30,38,0.03)';
    ctx.fillRect(0, y, 256, 2);
  }
  return new Texture2D(c, repX, repY);
}

export function createMarbleTexture(base = '#dde2e8', vein = '#788496', repX = 3, repY = 3) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rand = mulberry32(707);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  // Subtle tile grid
  ctx.strokeStyle = 'rgba(60,70,84,0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 512; i += 128) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  // Organic marble veining
  ctx.strokeStyle = vein;
  for (let v = 0; v < 22; v++) {
    ctx.globalAlpha = 0.08 + rand() * 0.14;
    ctx.lineWidth = 1 + rand() * 3.5;
    ctx.beginPath();
    let vx = rand() * 512, vy = rand() * 512;
    ctx.moveTo(vx, vy);
    for (let s = 0; s < 10; s++) {
      vx += 24 + rand() * 48;
      vy += (rand() - 0.5) * 60;
      ctx.lineTo(vx % 512, (vy + 512) % 512);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return new Texture2D(c, repX, repY);
}

let _terrainTexCache = null;
export function createTerrainTexture() {
  if (_terrainTexCache) return _terrainTexCache;
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rand = mulberry32(708);
  // Neutral earth/grass detail map tinted dynamically by biome groundCol!
  ctx.fillStyle = '#c4c4c0';
  ctx.fillRect(0, 0, 256, 256);
  addWeatheredNoise(ctx, 256, 256, rand, 180, 4500, 1.2);
  _terrainTexCache = new Texture2D(c, 52, 180);
  return _terrainTexCache;
}

export function createRockTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rand = mulberry32(709);
  ctx.fillStyle = '#47505c';
  ctx.fillRect(0, 0, 512, 512);
  // Craggy alpine strata & snow-dusted fractures
  for (let i = 0; i < 360; i++) {
    const x = rand() * 512, y = rand() * 512;
    const w = 18 + rand() * 68, h = 10 + rand() * 36;
    const tone = 42 + Math.floor(rand() * 68);
    ctx.fillStyle = `rgb(${tone},${tone + 6},${tone + 14})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y + (rand() - 0.5) * 18);
    ctx.lineTo(x + w * 0.7, y + h);
    ctx.lineTo(x - w * 0.2, y + h * 0.8);
    ctx.closePath();
    ctx.fill();
  }
  // Subtle frost veins
  ctx.strokeStyle = 'rgba(218,230,245,0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 45; i++) {
    const x = rand() * 512, y = rand() * 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 90, y + 24 + rand() * 40);
    ctx.stroke();
  }
  return new Texture2D(c, 4, 4);
}

export function createTrainSidePanelTexture() {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  const rand = mulberry32(710);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#f3f6fa');
  g.addColorStop(0.65, '#e2e8f0');
  g.addColorStop(0.88, '#cfd6e0');
  g.addColorStop(1, '#aeb7c4');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle NJ Transit tri-color ribbon accent along lower skirt
  ctx.fillStyle = '#e56f2c'; ctx.fillRect(0, 174, 512, 7);
  ctx.fillStyle = '#c83e7c'; ctx.fillRect(0, 181, 512, 7);
  ctx.fillStyle = '#2b5ea8'; ctx.fillRect(0, 188, 512, 7);

  // Vertical aluminum skin panel joints & subtle rivets
  for (let x = 128; x < 512; x += 128) {
    ctx.fillStyle = 'rgba(30,36,46,0.22)';
    ctx.fillRect(x, 0, 2, 256);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x + 2, 0, 1, 256);
    for (let y = 16; y < 245; y += 34) {
      ctx.fillStyle = 'rgba(40,46,56,0.25)';
      ctx.fillRect(x - 6, y, 2, 2);
      ctx.fillRect(x + 6, y, 2, 2);
    }
  }
  addWeatheredNoise(ctx, 512, 256, rand, 24, 1600, 0.35);
  return new Texture2D(c, 2, 1);
}

export function createContactShadowTexture() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, 'rgba(0,0,0,0.58)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.26)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new Texture2D(c, 1, 1);
}

const _faceTexCache = new Map();

function shadeHex(hex, factor) {
  const h = hex.replace('#', '');
  const r = Math.min(255, Math.max(0, Math.round(parseInt(h.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(h.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(h.slice(4, 6), 16) * factor)));
  return `rgb(${r},${g},${b})`;
}

export function createHumanFaceTexture(skinHex = '#d9b194', hairHex = '#241914', hairStyle = 'quiff') {
  const key = `${skinHex}|${hairHex}|${hairStyle}|hd`;
  if (_faceTexCache.has(key)) return _faceTexCache.get(key);

  const w = 512, h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.save();

  // 1. Subsurface-warm human skin base with natural forehead-to-jaw lighting
  const skinG = ctx.createLinearGradient(0, 42, 0, 256);
  skinG.addColorStop(0, shadeHex(skinHex, 1.04));
  skinG.addColorStop(0.45, skinHex);
  skinG.addColorStop(0.78, shadeHex(skinHex, 0.90));
  skinG.addColorStop(1, shadeHex(skinHex, 0.70));
  ctx.fillStyle = skinG;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle organic skin pore & tone variation (breaks up flat plastic look)
  const rand = mulberry32(skinHex.charCodeAt(1) * 97 + hairHex.charCodeAt(1) * 31);
  for (let i = 0; i < 420; i++) {
    const px = 42 + rand() * 172;
    const py = 74 + rand() * 145;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,244,232,0.045)' : 'rgba(62,34,22,0.045)';
    ctx.fillRect(px, py, 1.8, 1.8);
  }

  // Face center at u=0.25 -> x=128
  const fx = 128;

  // Forehead & cheekbone warm specular highlights + natural eye-socket & jaw contour shadows
  const fhG = ctx.createRadialGradient(fx, 96, 4, fx, 96, 36);
  fhG.addColorStop(0, 'rgba(255,246,236,0.16)');
  fhG.addColorStop(1, 'rgba(255,246,236,0)');
  ctx.fillStyle = fhG;
  ctx.fillRect(fx - 40, 62, 80, 56);

  [-25, 25].forEach((ox) => {
    // Warm malar cheekbone blush
    const cg = ctx.createRadialGradient(fx + ox, 151, 2, fx + ox, 151, 21);
    cg.addColorStop(0, 'rgba(195, 86, 70, 0.17)');
    cg.addColorStop(1, 'rgba(195, 86, 70, 0)');
    ctx.fillStyle = cg;
    ctx.fillRect(fx + ox - 24, 130, 48, 44);

    // Subtle cheekbone highlight above blush
    const chG = ctx.createRadialGradient(fx + ox * 1.06, 142, 1, fx + ox * 1.06, 142, 12);
    chG.addColorStop(0, 'rgba(255, 245, 232, 0.14)');
    chG.addColorStop(1, 'rgba(255, 245, 232, 0)');
    ctx.fillStyle = chG;
    ctx.fillRect(fx + ox - 14, 130, 28, 26);

    // Natural orbital eye-socket depth shadow
    const sg = ctx.createRadialGradient(fx + ox, 125, 3, fx + ox, 125, 17);
    sg.addColorStop(0, 'rgba(42, 24, 18, 0.20)');
    sg.addColorStop(1, 'rgba(42, 24, 18, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(fx + ox - 18, 108, 36, 34);

    // Soft jawline & temple contour
    const jg = ctx.createRadialGradient(fx + ox * 2.15, 168, 4, fx + ox * 2.15, 168, 28);
    jg.addColorStop(0, 'rgba(42, 24, 16, 0.16)');
    jg.addColorStop(1, 'rgba(42, 24, 16, 0)');
    ctx.fillStyle = jg;
    ctx.fillRect(fx + ox * 2.15 - 30, 138, 60, 62);
  });

  // 2. Clean Feathered Hairline & Multi-Tone Scalp Wrap
  ctx.fillStyle = hairHex;
  ctx.fillRect(0, 0, 512, 65);
  ctx.beginPath();
  ctx.moveTo(220, 60);
  ctx.quadraticCurveTo(246, 120, 262, 182);
  ctx.lineTo(512, 182);
  ctx.lineTo(512, 0);
  ctx.lineTo(220, 0);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(36, 0);
  ctx.lineTo(36, 60);
  ctx.quadraticCurveTo(14, 120, 0, 182);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(34, 61);
  ctx.quadraticCurveTo(fx, hairStyle === 'layered' ? 84 : 74, 222, 61);
  ctx.lineTo(222, 0);
  ctx.lineTo(34, 0);
  ctx.closePath();
  ctx.fill();

  // Natural feathered baby-hair & sideburn strands
  [44, 212].forEach((sx) => {
    ctx.beginPath();
    ctx.ellipse(sx, 106, 8.5, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  for (let hx = 4; hx < 512; hx += 4.5) {
    ctx.strokeStyle = hx % 9 < 4.5 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.16)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(hx, 0);
    ctx.lineTo(hx + (hx > 240 ? 3.5 : -1.5), hx > 230 || hx < 30 ? 176 : 69);
    ctx.stroke();
  }

  // 3. Multi-Stroke Natural Arched Eyebrows
  [-24, 24].forEach((ox) => {
    const sgn = Math.sign(ox);
    ctx.strokeStyle = shadeHex(hairHex, 0.85);
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx + ox - 11.5 * sgn, 113.5);
    ctx.quadraticCurveTo(fx + ox + 1 * sgn, 107.8, fx + ox + 11.5 * sgn, 113);
    ctx.stroke();
    // Individual brow hair strokes
    ctx.strokeStyle = hairHex;
    ctx.lineWidth = 1.1;
    for (let b = -9; b <= 9; b += 2.6) {
      const bx = fx + ox + b;
      const by = 111.5 + Math.abs(b) * 0.16;
      ctx.beginPath();
      ctx.moveTo(bx, by + 1.6);
      ctx.lineTo(bx + sgn * 1.4, by - 1.8);
      ctx.stroke();
    }
  });

  // 4. Photorealistic Almond Eyes (sclera shading, radial iris, limbal ring, dual catchlights, lashes)
  const irisBase = (hairHex.toLowerCase().startsWith('#d') || hairHex.toLowerCase().startsWith('#c')) ? '#4c7ea8' : '#523828';
  [-24, 24].forEach((ox) => {
    const ex = fx + ox;
    const ey = 127;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ex - 10.8, ey);
    ctx.quadraticCurveTo(ex, ey - 6.3, ex + 10.8, ey);
    ctx.quadraticCurveTo(ex, ey + 5.1, ex - 10.8, ey);
    ctx.closePath();
    const sclG = ctx.createLinearGradient(ex, ey - 6, ex, ey + 5);
    sclG.addColorStop(0, '#c8c4be');
    sclG.addColorStop(0.35, '#f2f1ed');
    sclG.addColorStop(1, '#dfd8d0');
    ctx.fillStyle = sclG;
    ctx.fill();
    ctx.clip();

    // Inner caruncle warmth
    ctx.fillStyle = 'rgba(205, 110, 102, 0.45)';
    ctx.beginPath();
    ctx.arc(ex - Math.sign(ox) * 9.8, ey + 0.4, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Multi-tone radial iris + dark outer limbal ring
    const irG = ctx.createRadialGradient(ex, ey + 0.6, 1.2, ex, ey, 5.0);
    irG.addColorStop(0, shadeHex(irisBase, 1.35));
    irG.addColorStop(0.68, irisBase);
    irG.addColorStop(1, '#12151c');
    ctx.fillStyle = irG;
    ctx.beginPath();
    ctx.arc(ex, ey, 4.9, 0, Math.PI * 2);
    ctx.fill();

    // Deep pupil
    ctx.fillStyle = '#090b10';
    ctx.beginPath();
    ctx.arc(ex, ey, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Dual realistic specular catchlights
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(ex + 1.6, ey - 1.5, 1.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(ex - 1.7, ey + 1.5, 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Upper lash line & tapered outer lash wing
    ctx.strokeStyle = '#181312';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(ex - 11.0, ey + 0.4);
    ctx.quadraticCurveTo(ex, ey - 6.7, ex + 11.0, ey + 0.4);
    ctx.stroke();

    // Soft lower lash line
    ctx.strokeStyle = 'rgba(42, 26, 20, 0.34)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(ex - 9.2, ey + 1.2);
    ctx.quadraticCurveTo(ex, ey + 5.2, ex + 9.2, ey + 1.2);
    ctx.stroke();

    // Upper eyelid crease
    ctx.strokeStyle = 'rgba(55,32,22,0.34)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(ex - 9.8, ey - 5.0);
    ctx.quadraticCurveTo(ex, ey - 9.4, ex + 9.8, ey - 5.0);
    ctx.stroke();
  });

  // 5. Sculpted Nose Bridge Highlight, Side Planes & Soft Nostrils
  const nbG = ctx.createLinearGradient(fx - 7, 130, fx + 7, 130);
  nbG.addColorStop(0, 'rgba(52,28,18,0.16)');
  nbG.addColorStop(0.5, 'rgba(255,245,235,0.26)');
  nbG.addColorStop(1, 'rgba(52,28,18,0.16)');
  ctx.fillStyle = nbG;
  ctx.fillRect(fx - 7, 127, 14, 27);

  ctx.fillStyle = 'rgba(65,38,26,0.26)';
  ctx.beginPath();
  ctx.ellipse(fx, 156.5, 8.2, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  [-4.4, 4.4].forEach((nx) => {
    ctx.fillStyle = 'rgba(38,18,12,0.42)';
    ctx.beginPath();
    ctx.ellipse(fx + nx, 156.8, 2.4, 1.45, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Philtrum & subtle chin contour shadow
  ctx.fillStyle = 'rgba(55,30,20,0.12)';
  ctx.fillRect(fx - 2.2, 160, 4.4, 11);

  // 6. Realistic Sculpted Lips (cupid's bow, soft lip color, lower-lip gloss, chin shadow)
  const upperLipCol = shadeHex(skinHex, 0.72);
  const lowerLipCol = shadeHex(skinHex, 0.80);
  ctx.fillStyle = upperLipCol;
  ctx.beginPath();
  ctx.moveTo(fx - 13.5, 175);
  ctx.quadraticCurveTo(fx - 5, 170.5, fx, 172.6);
  ctx.quadraticCurveTo(fx + 5, 170.5, fx + 13.5, 175);
  ctx.quadraticCurveTo(fx, 176.6, fx - 13.5, 175);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = lowerLipCol;
  ctx.beginPath();
  ctx.moveTo(fx - 12.8, 175.2);
  ctx.quadraticCurveTo(fx, 182.2, fx + 12.8, 175.2);
  ctx.quadraticCurveTo(fx, 176.5, fx - 12.8, 175.2);
  ctx.closePath();
  ctx.fill();

  // Subtle lower-lip light sheen & natural mouth line
  ctx.fillStyle = 'rgba(255,242,235,0.24)';
  ctx.beginPath();
  ctx.ellipse(fx, 177.8, 6.2, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(46,20,16,0.48)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(fx - 13.0, 175);
  ctx.quadraticCurveTo(fx, 176.5, fx + 13.0, 175);
  ctx.stroke();

  // Soft under-lip chin shadow
  ctx.fillStyle = 'rgba(45,24,16,0.18)';
  ctx.beginPath();
  ctx.ellipse(fx, 184.5, 8.5, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  const tex = new Texture2D(c, 1, 1);
  _faceTexCache.set(key, tex);
  return tex;
}

export function createFabricWeaveTexture(repX = 3, repY = 3) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rand = mulberry32(720);
  // Neutral woven wool/cotton texture tinted cleanly by each character's jacket/coat color!
  ctx.fillStyle = '#dcdcdc';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    for (let x = 0; x < 256; x += 4) {
      const checker = ((x + y) / 4) % 2 === 0;
      const v = checker ? (206 + Math.floor(rand() * 20)) : (184 + Math.floor(rand() * 18));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 4, 4);
    }
  }
  // Subtle tailored seam stitching
  ctx.strokeStyle = 'rgba(40,40,45,0.16)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(128, 0); ctx.lineTo(128, 256);
  ctx.stroke();
  ctx.setLineDash([]);
  return new Texture2D(c, repX, repY);
}

export function createDenimTexture(repX = 2, repY = 3) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rand = mulberry32(721);
  ctx.fillStyle = '#cfcfcf';
  ctx.fillRect(0, 0, 256, 256);
  // Diagonal denim twill lines
  for (let i = -256; i < 512; i += 5) {
    ctx.strokeStyle = i % 10 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(20,24,30,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }
  addWeatheredNoise(ctx, 256, 256, rand, 18, 900, 0.35);
  return new Texture2D(c, repX, repY);
}

export function createStorefrontSignTexture(name, sub, bg = '#101622', accent = '#ffae34') {
  const c = makeCanvas(512, 160);
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = accent;
  ctx.font = '700 54px "DIN Condensed", "Futura", "Avenir Next", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, 256, 66, 460);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 22px "DIN Alternate", ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(sub, 256, 118, 450);
  return new Texture2D(c, 1, 1);
}

export function createWaterTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rand = mulberry32(711);
  ctx.fillStyle = '#144469';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const x = rand() * 512, y = rand() * 512;
    const w = 22 + rand() * 64;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(135, 205, 248, 0.16)' : 'rgba(8, 28, 48, 0.22)';
    ctx.fillRect(x, y, w, 2 + rand() * 2);
  }
  return new Texture2D(c, 18, 22);
}

export function createStationSignTexture(title, subtitle = '', accent = '#e5833b') {
  const c = makeCanvas(512, 160);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#12151b';
  ctx.fillRect(0, 0, 512, 160);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 146, 512, 14);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 152);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 54px "DIN Condensed", "Futura", "Avenir Next", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, subtitle ? 64 : 78, 470);
  if (subtitle) {
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 22px "DIN Alternate", "Avenir Next", sans-serif';
    ctx.fillText(subtitle, 256, 114, 460);
  }
  return new Texture2D(c, 1, 1);
}

export function createLedBoardTexture(line1, eta1, line2, eta2) {
  const c = makeCanvas(512, 144);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#08090c';
  ctx.fillRect(0, 0, 512, 144);
  ctx.strokeStyle = '#252a34';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 506, 138);
  ctx.font = '700 30px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = '#ffae34';
  ctx.shadowColor = 'rgba(255, 164, 42, 0.85)';
  ctx.shadowBlur = 10;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(line1, 24, 48);
  ctx.fillText(line2, 24, 100);
  ctx.textAlign = 'right';
  ctx.fillText(eta1, 488, 48);
  ctx.fillText(eta2, 488, 100);
  return new Texture2D(c, 1, 1);
}

export function createKioskTexture(stationName, kind = 'map') {
  const c = makeCanvas(384, 640);
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 384, 0);
  grad.addColorStop(0, '#9aa2ab');
  grad.addColorStop(0.5, '#c8cfd6');
  grad.addColorStop(1, '#8c949d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 384, 640);

  ctx.fillStyle = '#14171d';
  ctx.fillRect(14, 16, 356, 62);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 28px "Avenir Next", "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(stationName, 192, 48, 330);

  ctx.fillStyle = '#1f252e';
  ctx.font = '700 20px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(kind === 'map' ? 'SYSTEM MAP' : 'TICKET VALIDATOR', 192, 112);

  if (kind === 'map') {
    ctx.fillStyle = '#0f141d';
    ctx.fillRect(30, 144, 324, 434);
    const lg = ctx.createLinearGradient(0, 175, 0, 545);
    lg.addColorStop(0, '#e5833b');
    lg.addColorStop(0.45, '#38bdf8');
    lg.addColorStop(0.7, '#f59e0b');
    lg.addColorStop(1, '#7aa2d4');
    ctx.fillStyle = lg;
    ctx.fillRect(72, 175, 8, 370);
    const stops = ['HIT AVENUE', 'AMBER CROSSING', 'DREAM ALLEY', 'HARBOR PIER', 'DOWNTOWN CENTRAL', 'MIDTOWN PLAZA', 'PINECREST RIDGE', 'MOUNTAIN TERRAIN'];
    stops.forEach((name, i) => {
      const y = 180 + i * 52;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(76, y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 15px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(name, 98, y + 1);
    });
  } else {
    ctx.fillStyle = '#0e1116';
    ctx.fillRect(58, 154, 268, 168);
    ctx.fillStyle = '#d93829';
    ctx.fillRect(74, 170, 236, 136);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('TAP / INSERT PASS', 192, 238);
    ctx.fillStyle = '#1e242c';
    ctx.fillRect(110, 382, 164, 30);
    ctx.fillStyle = '#ffae34';
    ctx.fillRect(130, 394, 124, 6);
  }
  return new Texture2D(c, 1, 1);
}

export function createTrainFrontFasciaTexture() {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  const rand = mulberry32(712);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#f2f5f9');
  g.addColorStop(0.75, '#dfe4ec');
  g.addColorStop(1, '#bcc4d0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);
  addWeatheredNoise(ctx, 512, 256, rand, 18, 1200, 0.3);
  ctx.strokeStyle = 'rgba(20,25,35,0.22)';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 496, 240);

  ctx.fillStyle = '#14171f';
  ctx.font = '800 30px "Avenir Next", "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NOWHERE TRANSPORTATION', 256, 74, 456);

  ctx.fillStyle = '#181c24';
  ctx.font = '700 42px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('2066A', 256, 178);

  [{ x: 36, y: 158 }, { x: 374, y: 158 }].forEach((hl) => {
    ctx.fillStyle = '#1d222a';
    ctx.fillRect(hl.x, hl.y, 102, 48);
    ctx.fillStyle = '#fff3cf';
    ctx.fillRect(hl.x + 12, hl.y + 8, 56, 32);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(hl.x + 72, hl.y + 8, 22, 32);
  });
  return new Texture2D(c, 1, 1);
}

export function createDynamicHeadsign() {
  const c = makeCanvas(512, 96);
  const ctx = c.getContext('2d');
  const tex = new Texture2D(c, 1, 1);
  function update(text) {
    ctx.fillStyle = '#07080b';
    ctx.fillRect(0, 0, 512, 96);
    ctx.font = '700 44px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(255, 168, 42, 0.95)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#ffb33b';
    ctx.fillText(text, 256, 50, 480);
    ctx.shadowBlur = 0;
    tex.needsUpdate = true;
  }
  update('Downtown Central');
  return { texture: tex, update };
}

export function createCabinFloorTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rand = mulberry32(713);
  ctx.fillStyle = '#383d45';
  ctx.fillRect(0, 0, 512, 512);
  // Anti-slip speckled transit rubber flooring
  for (let i = 0; i < 6500; i++) {
    const pick = rand();
    ctx.fillStyle = pick > 0.68 ? 'rgba(220,230,242,0.28)' : (pick > 0.32 ? 'rgba(14,18,24,0.34)' : 'rgba(130,142,158,0.22)');
    ctx.fillRect(rand() * 512, rand() * 512, 3, 3);
  }
  return new Texture2D(c, 2, 16);
}

export function createSeatFabricTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rand = mulberry32(714);
  ctx.fillStyle = '#22304b';
  ctx.fillRect(0, 0, 256, 256);
  // Woven transit moquette fabric pattern
  const dots = ['#3d5c9e', '#64748b', '#c66d36', '#94a3b8'];
  for (let y = 0; y < 256; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(0, y, 256, 2);
  }
  for (let i = 0; i < 950; i++) {
    ctx.fillStyle = dots[i % dots.length];
    ctx.fillRect(rand() * 256, rand() * 256, 4, 2);
  }
  return new Texture2D(c, 2, 2);
}

export function createBasketballCourtTexture() {
  const w = 1024, h = 1024;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rand = mulberry32(812);

  // Outer charcoal asphalt apron
  ctx.fillStyle = '#2b3038';
  ctx.fillRect(0, 0, w, h);

  // Main streetball court playing surface (deep slate-emerald asphalt)
  const padX = 72, padY = 56;
  const cw = w - padX * 2, ch = h - padY * 2;
  ctx.fillStyle = '#244b42';
  ctx.fillRect(padX, padY, cw, ch);

  // Subtle asphalt grit & streetball scuff wear
  addWeatheredNoise(ctx, w, h, rand, 120, 14000, 0.72);

  // Terracotta painted keys (North & South)
  const keyW = 240, keyH = 210;
  ctx.fillStyle = '#9c3e26';
  ctx.fillRect(w * 0.5 - keyW * 0.5, padY, keyW, keyH);
  ctx.fillRect(w * 0.5 - keyW * 0.5, h - padY - keyH, keyW, keyH);

  // Center circle paint
  ctx.fillStyle = '#9c3e26';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.5, 92, 0, Math.PI * 2);
  ctx.fill();

  // Crisp white regulation court lines
  ctx.strokeStyle = 'rgba(242, 245, 248, 0.92)';
  ctx.lineWidth = 8;
  ctx.strokeRect(padX, padY, cw, ch);

  // Half-court line & center circle
  ctx.beginPath();
  ctx.moveTo(padX, h * 0.5);
  ctx.lineTo(w - padX, h * 0.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.5, 92, 0, Math.PI * 2);
  ctx.stroke();

  // Painted keys + free-throw circles + 3-point arcs (Top & Bottom)
  [
    { yBase: padY, dir: 1 },
    { yBase: h - padY, dir: -1 }
  ].forEach(({ yBase, dir }) => {
    ctx.strokeRect(w * 0.5 - keyW * 0.5, dir > 0 ? yBase : yBase - keyH, keyW, keyH);
    ctx.beginPath();
    ctx.arc(w * 0.5, yBase + dir * keyH, 76, 0, Math.PI * 2);
    ctx.stroke();
    // 3-point arc
    ctx.beginPath();
    const hoopY = yBase + dir * 56;
    if (dir > 0) ctx.arc(w * 0.5, hoopY, 310, 0.16 * Math.PI, 0.84 * Math.PI);
    else ctx.arc(w * 0.5, hoopY, 310, 1.16 * Math.PI, 1.84 * Math.PI);
    ctx.stroke();
  });

  // Center streetball stencil
  ctx.fillStyle = 'rgba(248, 244, 232, 0.9)';
  ctx.font = '700 44px "DIN Condensed", "Futura", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NOWHERE PARK', w * 0.5, h * 0.5);

  return new Texture2D(c, 1, 1);
}

export function createBasketballTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rand = mulberry32(813);
  ctx.fillStyle = '#cf5619';
  ctx.fillRect(0, 0, 256, 256);
  // Pebbled leather grain
  for (let i = 0; i < 3200; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,190,130,0.18)' : 'rgba(55,18,4,0.22)';
    ctx.fillRect(rand() * 256, rand() * 256, 2, 2);
  }
  // Black basketball seams
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 128); ctx.lineTo(256, 128); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(128, 0); ctx.lineTo(128, 256); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 128, 86, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(256, 128, 86, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  return new Texture2D(c, 1, 1);
}

export function createJailBlockTexture(repX = 4, repY = 2) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rand = mulberry32(814);
  ctx.fillStyle = '#383d44';
  ctx.fillRect(0, 0, 512, 512);
  const bh = 32, bw = 64;
  for (let y = 0; y < 512; y += bh) {
    const off = ((y / bh) % 2) * 32;
    for (let x = -bw; x < 512 + bw; x += bw) {
      const s = 82 + Math.floor((rand() - 0.5) * 18);
      ctx.fillStyle = `rgb(${s},${s + 3},${s + 6})`;
      ctx.fillRect(x + off + 2, y + 2, bw - 4, bh - 4);
    }
  }
  addWeatheredNoise(ctx, 512, 512, rand, 80, 5000, 0.85);
  return new Texture2D(c, repX, repY);
}

export function createDynamicCabinMonitor() {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  const tex = new Texture2D(c, 1, 1);
  function update(stationName, speedMph, doorsOpen, manualMode) {
    ctx.fillStyle = '#070a10';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#152033';
    ctx.fillRect(0, 0, 512, 54);
    ctx.fillStyle = '#e56f2c'; ctx.fillRect(0, 54, 171, 6);
    ctx.fillStyle = '#c83e7c'; ctx.fillRect(171, 54, 171, 6);
    ctx.fillStyle = '#2b5ea8'; ctx.fillRect(342, 54, 170, 6);
    ctx.font = '700 22px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NOWHERE TRANSPORTATION · CAR 2066A', 256, 28);
    ctx.font = '700 40px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#ffae34';
    ctx.shadowColor = 'rgba(255, 174, 52, 0.7)';
    ctx.shadowBlur = 10;
    ctx.fillText(stationName.toUpperCase(), 256, 128, 470);
    ctx.shadowBlur = 0;
    ctx.font = '700 25px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = doorsOpen ? '#32d583' : '#38bdf8';
    const status = doorsOpen ? 'DOORS OPEN · BOARDING' : `${Math.round(Math.abs(speedMph))} MPH · ${manualMode ? 'MANUAL' : 'EXPRESS'}`;
    ctx.fillText(status, 256, 198, 470);
    tex.needsUpdate = true;
  }
  update('HIT AVENUE', 0, true, false);
  return { texture: tex, update };
}

/* ============================================================================
   REALISTIC AUTOMOTIVE PBR TEXTURES (METALLIC PAINT, GRILLE, GLASS, ALLOY RIMS)
   ============================================================================ */
export function createCarPaintTexture(baseHex, isTaxi = false, neonStripe = null) {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  const rand = mulberry32(baseHex.split('').reduce((a, ch) => a + ch.charCodeAt(0) * 31, 911));

  // Clear-coat vertical light-catch gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.18, baseHex);
  grad.addColorStop(0.68, baseHex);
  grad.addColorStop(1, '#111419');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 256);
  ctx.globalAlpha = 0.24;
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  ctx.globalAlpha = 1.0;

  // Metallic micro-flake clear-coat shimmer
  for (let i = 0; i < 4200; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(rand() * 512, rand() * 256, 2, 1);
  }

  // Crisp automotive body character line + door panel seams + recessed door handles
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 3;
  [128, 256, 384].forEach((x) => {
    ctx.beginPath(); ctx.moveTo(x, 12); ctx.lineTo(x, 244); ctx.stroke();
  });
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 96); ctx.lineTo(512, 96); ctx.stroke();

  // Chrome/dark door handles
  ctx.fillStyle = '#0f131a';
  ctx.fillRect(216, 76, 28, 10);
  ctx.fillRect(344, 76, 28, 10);
  ctx.fillStyle = 'rgba(226,232,240,0.65)';
  ctx.fillRect(218, 78, 24, 4);
  ctx.fillRect(346, 78, 24, 4);

  // Lower dark rocker-panel protective trim
  ctx.fillStyle = '#14171d';
  ctx.fillRect(0, 218, 512, 38);

  if (isTaxi) {
    // Classic NYC checkered yellow-cab stripe & medallion stencil
    for (let x = 0; x < 512; x += 16) {
      ctx.fillStyle = (x / 16) % 2 === 0 ? '#111418' : '#f8fafc';
      ctx.fillRect(x, 146, 16, 14);
      ctx.fillStyle = (x / 16) % 2 === 0 ? '#f8fafc' : '#111418';
      ctx.fillRect(x, 160, 16, 14);
    }
    ctx.fillStyle = '#111418';
    ctx.font = '800 22px "DIN Condensed", sans-serif';
    ctx.fillText('NOWHERE CAB · 420', 148, 134);
  } else if (neonStripe) {
    ctx.fillStyle = neonStripe;
    ctx.fillRect(0, 152, 512, 10);
  }

  return new Texture2D(c, 1, 1);
}

export function createCarFrontGrilleTexture() {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#14171d';
  ctx.fillRect(0, 0, 512, 256);

  // Chrome outer grille bezel
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 8;
  ctx.strokeRect(46, 26, 420, 118);

  // Horizontal dark metallic intake slats
  for (let y = 40; y <= 132; y += 14) {
    ctx.fillStyle = '#252c38';
    ctx.fillRect(54, y, 404, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(54, y, 404, 2);
  }

  // Center brushed-silver automotive emblem
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath(); ctx.arc(256, 85, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(256, 85, 16, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(244, 85); ctx.lineTo(268, 85); ctx.stroke();

  // Crisp state license plate below grille
  ctx.fillStyle = '#f8f2d8';
  ctx.fillRect(184, 166, 144, 62);
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 4;
  ctx.strokeRect(186, 168, 140, 58);
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(188, 170, 136, 14);
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 28px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NL-2066', 256, 206);

  return new Texture2D(c, 1, 1);
}

export function createCarGlassTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#2a3c52');
  grad.addColorStop(0.35, '#121b28');
  grad.addColorStop(0.55, '#3b516b');
  grad.addColorStop(1, '#0b1018');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Diagonal sky-reflection sheen across laminated windshield glass
  ctx.fillStyle = 'rgba(220, 238, 255, 0.22)';
  ctx.beginPath();
  ctx.moveTo(28, 0); ctx.lineTo(96, 0); ctx.lineTo(22, 256); ctx.lineTo(0, 256);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(220, 238, 255, 0.12)';
  ctx.beginPath();
  ctx.moveTo(118, 0); ctx.lineTo(146, 0); ctx.lineTo(72, 256); ctx.lineTo(48, 256);
  ctx.closePath(); ctx.fill();

  // Dark ceramic frit border & windshield wiper accents
  ctx.strokeStyle = '#090b10';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 242, 242);
  return new Texture2D(c, 1, 1);
}

export function createAlloyWheelTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  // Deep matte rubber tire sidewall
  ctx.fillStyle = '#121418';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle tire tread/sidewall ring
  ctx.strokeStyle = '#242933';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(128, 128, 114, 0, Math.PI * 2); ctx.stroke();

  // Machined metallic alloy rim barrel
  ctx.fillStyle = '#1b2029';
  ctx.beginPath(); ctx.arc(128, 128, 86, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(128, 128, 82, 0, Math.PI * 2); ctx.stroke();

  // Brake caliper highlight behind spokes
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(156, 108, 18, 40);

  // 5-Spoke machined aluminum alloy spokes
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * 18, 128 + Math.sin(a) * 18);
    ctx.lineTo(128 + Math.cos(a) * 76, 128 + Math.sin(a) * 76);
    ctx.stroke();
  }
  // Center hubcap + lug nuts
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath(); ctx.arc(128, 128, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(128, 128, 10, 0, Math.PI * 2); ctx.fill();
  return new Texture2D(c, 1, 1);
}

export function createHeadlightPoolTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 240, 8, 128, 150, 130);
  g.addColorStop(0, 'rgba(255, 244, 210, 0.55)');
  g.addColorStop(0.45, 'rgba(255, 232, 180, 0.22)');
  g.addColorStop(1, 'rgba(255, 230, 175, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new Texture2D(c, 1, 1);
}

export function createCarGaugeClusterTexture() {
  const c = makeCanvas(512, 192);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#070a10';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 184);

  const drawDial = (cx, cy, r, label, valueTxt, needleAngle, redline = false) => {
    const bg = ctx.createRadialGradient(cx, cy, 8, cx, cy, r);
    bg.addColorStop(0, '#111827');
    bg.addColorStop(1, '#04070d');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();

    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * 0.78 + (i / 12) * Math.PI * 1.44;
      const isRed = redline && i >= 10;
      ctx.strokeStyle = isRed ? '#ef4444' : '#94a3b8';
      ctx.lineWidth = i % 2 === 0 ? 3 : 1.6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (r - 14), cy + Math.sin(a) * (r - 14));
      ctx.lineTo(cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5));
      ctx.stroke();
    }
    // Glowing cyan/orange needle
    ctx.strokeStyle = '#ff6b35';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(needleAngle) * (r - 16), cy + Math.sin(needleAngle) * (r - 16));
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 18px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(valueTxt, cx, cy + 28);
    ctx.fillStyle = '#64748b';
    ctx.font = '700 11px ui-monospace, Menlo, monospace';
    ctx.fillText(label, cx, cy + 44);
  };

  drawDial(116, 98, 72, 'RPM x1000', '2.8', Math.PI * 1.32, true);
  drawDial(396, 98, 72, 'MPH', '38', Math.PI * 1.24, false);

  // Center digital trip computer & Gear D
  ctx.fillStyle = '#0c1322';
  ctx.fillRect(204, 24, 104, 144);
  ctx.strokeStyle = '#1e3a5f';
  ctx.lineWidth = 2;
  ctx.strokeRect(204, 24, 104, 144);
  ctx.fillStyle = '#32d583';
  ctx.font = '700 34px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('D', 256, 68);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 12px ui-monospace, Menlo, monospace';
  ctx.fillText('DRIVE', 256, 88);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('FUEL 84%', 256, 122);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(220, 132, 72, 8);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(220, 132, 60, 8);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 11px ui-monospace, Menlo, monospace';
  ctx.fillText('70°F · 04218 MI', 256, 158);
  return new Texture2D(c, 1, 1);
}

export function createCarInfotainmentTexture() {
  const c = makeCanvas(512, 288);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#09101d';
  ctx.fillRect(0, 0, 512, 288);

  // Left half: live glowing city street navigation map
  ctx.fillStyle = '#0d192b';
  ctx.fillRect(14, 14, 286, 224);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.lineWidth = 2;
  for (let gx = 40; gx < 290; gx += 46) { ctx.beginPath(); ctx.moveTo(gx, 14); ctx.lineTo(gx, 238); ctx.stroke(); }
  for (let gy = 40; gy < 238; gy += 42) { ctx.beginPath(); ctx.moveTo(14, gy); ctx.lineTo(300, gy); ctx.stroke(); }
  // Highlighted route line
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(156, 228); ctx.lineTo(156, 36); ctx.stroke();
  // Navigation arrow
  ctx.fillStyle = '#32d583';
  ctx.beginPath(); ctx.moveTo(156, 124); ctx.lineTo(170, 154); ctx.lineTo(156, 146); ctx.lineTo(142, 154); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 14px ui-monospace, Menlo, monospace';
  ctx.fillText('NOWHERE NAV · LIVE', 24, 38);

  // Right half: Radio & Climate
  ctx.fillStyle = '#101a2e';
  ctx.fillRect(312, 14, 186, 114);
  ctx.fillStyle = '#ffae34';
  ctx.font = '700 13px ui-monospace, Menlo, monospace';
  ctx.fillText('NOW PLAYING', 326, 40);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 18px sans-serif';
  ctx.fillText('Night Drive FM', 326, 68);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 13px sans-serif';
  ctx.fillText('Nowhere Synth 98.7', 326, 90);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(326, 104, 154, 6);
  ctx.fillStyle = '#ffae34';
  ctx.fillRect(326, 104, 96, 6);

  ctx.fillStyle = '#101a2e';
  ctx.fillRect(312, 140, 186, 98);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 12px ui-monospace, Menlo, monospace';
  ctx.fillText('CLIMATE · AUTO', 326, 166);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 28px ui-monospace, Menlo, monospace';
  ctx.fillText('70°F   69°F', 326, 206);

  // Bottom dock bar
  ctx.fillStyle = '#060a12';
  ctx.fillRect(0, 248, 512, 40);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 13px ui-monospace, Menlo, monospace';
  ctx.fillText('MAP      AUDIO      PHONE      CLIMATE      5G', 32, 273);
  return new Texture2D(c, 1, 1);
}
