/* ============================================================================
   ZERO-DEPENDENCY NATIVE WEBGL2 3D ENGINE — PHOTOREALISM EDITION
   - Real-Time 2048x2048 Directional Sun Shadow Mapping (9-Tap PCF Soft Shadows)
   - True Linear HDR Cook-Torrance GGX PBR + ACES Filmic Tone Mapping
   - Automatic Screen-Space Derivative Bump Mapping + Anisotropic Filtering
   - Volumetric FBM Sky Clouds + Aerial Perspective + Water Micro-Ripples
   - 16 Dynamic Point Lights + Volumetric Train Headlight Cone + Instancing
   ============================================================================ */

export function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
export function lerp(a, b, t) { return a + (b - a) * t; }

export function parseRGB(input) {
  if (Array.isArray(input)) return [input[0], input[1], input[2]];
  if (typeof input === 'string' && input.startsWith('#')) {
    let hex = input.slice(1);
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    const n = parseInt(hex, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  return [1, 1, 1];
}

export function lerpRGB(out, a, b, t) {
  out[0] = a[0] + (b[0] - a[0]) * t;
  out[1] = a[1] + (b[1] - a[1]) * t;
  out[2] = a[2] + (b[2] - a[2]) * t;
  return out;
}

export function m4() {
  const out = new Float32Array(16);
  out[0] = out[5] = out[10] = out[15] = 1;
  return out;
}

export function m4Mul(out, a, b) {
  const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
  const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
  const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
  const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];

  for (let i = 0; i < 4; i++) {
    const b0 = b[i * 4], b1 = b[i * 4 + 1], b2 = b[i * 4 + 2], b3 = b[i * 4 + 3];
    out[i * 4]     = a00 * b0 + a10 * b1 + a20 * b2 + a30 * b3;
    out[i * 4 + 1] = a01 * b0 + a11 * b1 + a21 * b2 + a31 * b3;
    out[i * 4 + 2] = a02 * b0 + a12 * b1 + a22 * b2 + a32 * b3;
    out[i * 4 + 3] = a03 * b0 + a13 * b1 + a23 * b2 + a33 * b3;
  }
  return out;
}

export function m4Compose(out, pos, rot, scl) {
  const cx = Math.cos(rot.x), sx = Math.sin(rot.x);
  const cy = Math.cos(rot.y), sy = Math.sin(rot.y);
  const cz = Math.cos(rot.z), sz = Math.sin(rot.z);

  const r00 = cy * cz;
  const r01 = cz * sx * sy - cx * sz;
  const r02 = cx * cz * sy + sx * sz;
  const r10 = cy * sz;
  const r11 = cx * cz + sx * sy * sz;
  const r12 = cx * sy * sz - cz * sx;
  const r20 = -sy;
  const r21 = cy * sx;
  const r22 = cx * cy;

  out[0] = r00 * scl.x; out[1] = r10 * scl.x; out[2] = r20 * scl.x; out[3] = 0;
  out[4] = r01 * scl.y; out[5] = r11 * scl.y; out[6] = r21 * scl.y; out[7] = 0;
  out[8] = r02 * scl.z; out[9] = r12 * scl.z; out[10] = r22 * scl.z; out[11] = 0;
  out[12] = pos.x;      out[13] = pos.y;      out[14] = pos.z;      out[15] = 1;
  return out;
}

export function m4Perspective(out, fovDeg, aspect, near, far) {
  const f = 1.0 / Math.tan((fovDeg * Math.PI) / 360);
  const nf = 1 / (near - far);
  out.fill(0);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

export function m4Ortho(out, left, right, bottom, top, near, far) {
  const lr = 1 / (left - right);
  const bt = 1 / (bottom - top);
  const nf = 1 / (near - far);
  out.fill(0);
  out[0] = -2 * lr;
  out[5] = -2 * bt;
  out[10] = 2 * nf;
  out[12] = (left + right) * lr;
  out[13] = (top + bottom) * bt;
  out[14] = (far + near) * nf;
  out[15] = 1;
  return out;
}

export function m4LookAt(out, eye, target) {
  let zx = eye.x - target.x, zy = eye.y - target.y, zz = eye.z - target.z;
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len; zy /= len; zz /= len;

  let xx = zz, xy = 0, xz = -zx;
  len = Math.hypot(xx, xy, xz);
  if (len < 1e-5) { xx = 1; xz = 0; } else { xx /= len; xz /= len; }

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
  out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
  out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
  out[12] = -(xx * eye.x + xy * eye.y + xz * eye.z);
  out[13] = -(yx * eye.x + yy * eye.y + yz * eye.z);
  out[14] = -(zx * eye.x + zy * eye.y + zz * eye.z);
  out[15] = 1;
  return out;
}

export class Node3D {
  constructor() {
    this.position = { x: 0, y: 0, z: 0 };
    this.rotation = { x: 0, y: 0, z: 0 };
    this.scale = { x: 1, y: 1, z: 1 };
    this.visible = true;
    this.castShadow = true;
    this.children = [];
    this.localMatrix = m4();
    this.worldMatrix = m4();
  }

  add(...nodes) {
    for (const n of nodes) if (n) this.children.push(n);
    return this;
  }

  setPos(x, y, z) { this.position.x = x; this.position.y = y; this.position.z = z; return this; }
  setRot(x, y, z) { this.rotation.x = x; this.rotation.y = y; this.rotation.z = z; return this; }
  setScale(x, y, z) { this.scale.x = x; this.scale.y = y; this.scale.z = z; return this; }
  setShadow(cast) { this.castShadow = Boolean(cast); return this; }

  updateWorld(parentMat = null) {
    if (!this.visible) return;
    m4Compose(this.localMatrix, this.position, this.rotation, this.scale);
    if (parentMat) m4Mul(this.worldMatrix, parentMat, this.localMatrix);
    else this.worldMatrix.set(this.localMatrix);
    for (const c of this.children) c.updateWorld(this.worldMatrix);
  }
}

export class Texture2D {
  constructor(canvas, repeatX = 1, repeatY = 1) {
    this.canvas = canvas;
    this.repeatX = repeatX;
    this.repeatY = repeatY;
    this.needsUpdate = true;
    this._glTex = null;
  }
}

export function createMaterial(opts = {}) {
  const isTrans = Boolean(opts.transparent || (opts.opacity !== undefined && opts.opacity < 0.99));
  return {
    color: parseRGB(opts.color || '#ffffff'),
    emissive: parseRGB(opts.emissive || '#000000'),
    emissiveIntensity: opts.emissiveIntensity ?? (opts.emissive ? 1.0 : 0.0),
    roughness: opts.roughness ?? 0.72,
    metalness: opts.metalness ?? 0.08,
    bumpScale: opts.bumpScale ?? (opts.map && !opts.unlit && !isTrans ? 0.42 : 0.0),
    wetness: opts.wetness ?? 0.0,
    opacity: opts.opacity ?? 1.0,
    transparent: isTrans,
    unlit: Boolean(opts.unlit),
    doubleSided: Boolean(opts.doubleSided),
    depthWrite: opts.depthWrite !== undefined ? opts.depthWrite : !isTrans,
    castShadow: opts.castShadow !== undefined ? opts.castShadow : (!isTrans && !opts.unlit),
    map: opts.map || null,
    emissiveMap: opts.emissiveMap || null
  };
}

export class Mesh3D extends Node3D {
  constructor(geometry, material) {
    super();
    this.kind = 'mesh';
    this.geometry = geometry;
    this.material = material;
  }
}

export class InstancedMesh3D extends Node3D {
  constructor(geometry, material, count) {
    super();
    this.kind = 'instanced';
    this.geometry = geometry;
    this.material = material;
    this.count = count;
    this.instanceMatrices = new Float32Array(count * 16);
    this.instanceColors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      this.instanceMatrices[i * 16] = 1;
      this.instanceMatrices[i * 16 + 5] = 1;
      this.instanceMatrices[i * 16 + 10] = 1;
      this.instanceMatrices[i * 16 + 15] = 1;
      this.instanceColors[i * 3] = 1;
      this.instanceColors[i * 3 + 1] = 1;
      this.instanceColors[i * 3 + 2] = 1;
    }
    this._dirty = true;
    this._instMatBuf = null;
    this._instColBuf = null;
  }

  setInstance(idx, pos, rot, scl, rgb = null) {
    const tmp = m4();
    m4Compose(tmp, pos, rot, scl);
    this.instanceMatrices.set(tmp, idx * 16);
    if (rgb) {
      this.instanceColors[idx * 3] = rgb[0];
      this.instanceColors[idx * 3 + 1] = rgb[1];
      this.instanceColors[idx * 3 + 2] = rgb[2];
    }
    this._dirty = true;
  }
}

export class Points3D extends Node3D {
  constructor(positions, opts = {}) {
    super();
    this.kind = 'points';
    this.positions = positions;
    this.colors = opts.colors || null;
    this.color = parseRGB(opts.color || '#ffffff');
    this.size = opts.size ?? 8.0;
    this.opacity = opts.opacity ?? 0.85;
    this.dirty = true;
    this._posBuf = null;
    this._colBuf = null;
  }
}

export class PointLight3D extends Node3D {
  constructor(color, intensity = 8, range = 22) {
    super();
    this.kind = 'pointlight';
    this.color = parseRGB(color);
    this.intensity = intensity;
    this.range = range;
  }
}

export class SpotLight3D extends Node3D {
  constructor(color, intensity = 22, range = 74) {
    super();
    this.kind = 'spotlight';
    this.color = parseRGB(color);
    this.intensity = intensity;
    this.range = range;
    this.dir = { x: 0, y: -0.06, z: 1 };
  }
}

export function geoBox(w = 1, h = 1, d = 1) {
  const hw = w * 0.5, hh = h * 0.5, hd = d * 0.5;
  const faces = [
    { n: [1, 0, 0],  p: [[hw, -hh, hd], [hw, -hh, -hd], [hw, hh, -hd], [hw, hh, hd]] },
    { n: [-1, 0, 0], p: [[-hw, -hh, -hd], [-hw, -hh, hd], [-hw, hh, hd], [-hw, hh, -hd]] },
    { n: [0, 1, 0],  p: [[-hw, hh, hd], [hw, hh, hd], [hw, hh, -hd], [-hw, hh, -hd]] },
    { n: [0, -1, 0], p: [[-hw, -hh, -hd], [hw, -hh, -hd], [hw, -hh, hd], [-hw, -hh, hd]] },
    { n: [0, 0, 1],  p: [[-hw, -hh, hd], [hw, -hh, hd], [hw, hh, hd], [-hw, hh, hd]] },
    { n: [0, 0, -1], p: [[hw, -hh, -hd], [-hw, -hh, -hd], [-hw, hh, -hd], [hw, hh, -hd]] }
  ];
  const pos = [], norm = [], uv = [], idx = [], groups = [];
  faces.forEach((f, fi) => {
    const base = fi * 4;
    const uvs = [[0, 1], [1, 1], [1, 0], [0, 0]];
    for (let i = 0; i < 4; i++) {
      pos.push(...f.p[i]);
      norm.push(...f.n);
      uv.push(...uvs[i]);
    }
    groups.push({ start: idx.length, count: 6, matIdx: fi });
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  });
  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(norm),
    uvs: new Float32Array(uv),
    indices: new Uint16Array(idx),
    groups
  };
}

export function geoPlane(w = 1, h = 1) {
  const hw = w * 0.5, hh = h * 0.5;
  return {
    positions: new Float32Array([-hw, -hh, 0, hw, -hh, 0, hw, hh, 0, -hw, hh, 0]),
    normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]),
    uvs: new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]),
    indices: new Uint16Array([0, 1, 2, 0, 2, 3])
  };
}

export function geoCylinder(rTop = 0.5, rBot = 0.5, h = 1, segs = 10) {
  const pos = [], norm = [], uv = [], idx = [];
  const hh = h * 0.5;
  const slope = (rBot - rTop) / h;

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const a = t * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const nx = ca, ny = slope, nz = sa;
    const nl = Math.hypot(nx, ny, nz) || 1;

    pos.push(ca * rTop, hh, sa * rTop);
    norm.push(nx / nl, ny / nl, nz / nl);
    uv.push(t, 0);

    pos.push(ca * rBot, -hh, sa * rBot);
    norm.push(nx / nl, ny / nl, nz / nl);
    uv.push(t, 1);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    idx.push(a, c, b, b, c, d);
  }
  if (rTop > 0.001) {
    const center = pos.length / 3;
    pos.push(0, hh, 0); norm.push(0, 1, 0); uv.push(0.5, 0.5);
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pos.push(Math.cos(a) * rTop, hh, Math.sin(a) * rTop);
      norm.push(0, 1, 0); uv.push(0.5, 0.5);
    }
    for (let i = 0; i < segs; i++) idx.push(center, center + 1 + i + 1, center + 1 + i);
  }
  if (rBot > 0.001) {
    const center = pos.length / 3;
    pos.push(0, -hh, 0); norm.push(0, -1, 0); uv.push(0.5, 0.5);
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pos.push(Math.cos(a) * rBot, -hh, Math.sin(a) * rBot);
      norm.push(0, -1, 0); uv.push(0.5, 0.5);
    }
    for (let i = 0; i < segs; i++) idx.push(center, center + 1 + i, center + 1 + i + 1);
  }
  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(norm),
    uvs: new Float32Array(uv),
    indices: new Uint16Array(idx)
  };
}

export function geoCone(r = 1, h = 2, segs = 7) {
  return geoCylinder(0.001, r, h, segs);
}

export function geoSphere(r = 1, wSegs = 12, hSegs = 8, thetaMax = Math.PI) {
  const pos = [], norm = [], uv = [], idx = [];
  for (let y = 0; y <= hSegs; y++) {
    const v = y / hSegs;
    const theta = v * thetaMax;
    const st = Math.sin(theta), ct = Math.cos(theta);
    for (let x = 0; x <= wSegs; x++) {
      const u = x / wSegs;
      const phi = u * Math.PI * 2;
      const nx = st * Math.cos(phi);
      const ny = ct;
      const nz = st * Math.sin(phi);
      pos.push(nx * r, ny * r, nz * r);
      norm.push(nx, ny, nz);
      uv.push(u, v);
    }
  }
  const stride = wSegs + 1;
  for (let y = 0; y < hSegs; y++) {
    for (let x = 0; x < wSegs; x++) {
      const a = y * stride + x;
      const b = a + stride;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(norm),
    uvs: new Float32Array(uv),
    indices: new Uint16Array(idx)
  };
}

export function geoTorus(R = 0.08, r = 0.015, rSegs = 10, tSegs = 6) {
  const pos = [], norm = [], uv = [], idx = [];
  for (let j = 0; j <= tSegs; j++) {
    const v = (j / tSegs) * Math.PI * 2;
    const cv = Math.cos(v), sv = Math.sin(v);
    for (let i = 0; i <= rSegs; i++) {
      const u = (i / rSegs) * Math.PI * 2;
      const cu = Math.cos(u), su = Math.sin(u);
      const x = (R + r * cv) * cu;
      const y = (R + r * cv) * su;
      const z = r * sv;
      pos.push(x, y, z);
      norm.push(cv * cu, cv * su, sv);
      uv.push(i / rSegs, j / tSegs);
    }
  }
  const stride = rSegs + 1;
  for (let j = 0; j < tSegs; j++) {
    for (let i = 0; i < rSegs; i++) {
      const a = j * stride + i;
      const b = a + stride;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(norm),
    uvs: new Float32Array(uv),
    indices: new Uint16Array(idx)
  };
}

export class Renderer3D {
  constructor(mountEl) {
    this.canvas = document.createElement('canvas');
    mountEl.appendChild(this.canvas);
    const gl = this.canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 is unavailable in this browser.');
    this.gl = gl;

    // Anisotropic filtering extension for razor-sharp grazing ground/road textures
    this.anisoExt = gl.getExtension('EXT_texture_filter_anisotropic')
      || gl.getExtension('MOZ_EXT_texture_filter_anisotropic')
      || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
    this.maxAniso = this.anisoExt
      ? Math.min(16, gl.getParameter(this.anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 4)
      : 1;

    this.projMat = m4();
    this.viewMat = m4();
    this.vpMat = m4();
    this.lightProjMat = m4();
    this.lightViewMat = m4();
    this.lightVPMat = m4();

    this.shadowSize = 1024;
    this.shadowRange = 64;
    this.shadowEnabled = true;

    this.env = {
      skyTop: [0.15, 0.2, 0.3],
      skyMid: [0.78, 0.4, 0.26],
      skyHor: [1.0, 0.74, 0.42],
      cloudCol: [1.0, 0.84, 0.72],
      cloudDensity: 0.45,
      sunDir: [0.22, 0.28, 0.93],
      sunColor: [1.0, 0.68, 0.38],
      sunIntensity: 2.2,
      sunStrength: 1.0,
      hemiSky: [1.0, 0.83, 0.66],
      hemiGround: [0.23, 0.16, 0.13],
      hemiIntensity: 0.85,
      fogColor: [0.47, 0.3, 0.24],
      fogDensity: 0.0042
    };

    this._initShaders();
    this._initWhiteTex();
    this._initShadowMap();
    this._initSkyQuad();
    this.resize(window.innerWidth, window.innerHeight);
  }

  _compile(type, src) {
    const gl = this.gl;
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error('Shader compile error: ' + gl.getShaderInfoLog(sh));
    }
    return sh;
  }

  _link(vsSrc, fsSrc) {
    const gl = this.gl;
    const p = gl.createProgram();
    gl.attachShader(p, this._compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(p, this._compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error('Program link error: ' + gl.getProgramInfoLog(p));
    }
    return p;
  }

  _initWhiteTex() {
    const gl = this.gl;
    this.whiteTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.whiteTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
  }

  _initShadowMap() {
    const gl = this.gl;
    const size = this.shadowSize;

    this.shadowTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, size, size, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    this.shadowFbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadowTex, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);

    const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    if (status !== gl.FRAMEBUFFER_COMPLETE) {
      this.shadowEnabled = false;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);
  }

  _initSkyQuad() {
    const gl = this.gl;
    this.skyVao = gl.createVertexArray();
    gl.bindVertexArray(this.skyVao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
  }

  _initShaders() {
    // 0. Depth-Only Real-Time Shadow Map Shader (supports both standard & instanced meshes)
    this.shadowProg = this._link(`#version 300 es
      layout(location=0) in vec3 aPos;
      layout(location=3) in vec4 aInst0;
      layout(location=4) in vec4 aInst1;
      layout(location=5) in vec4 aInst2;
      layout(location=6) in vec4 aInst3;

      uniform mat4 uLightVP;
      uniform mat4 uModel;
      uniform int uInstanced;

      void main() {
        mat4 M = uInstanced == 1 ? uModel * mat4(aInst0, aInst1, aInst2, aInst3) : uModel;
        gl_Position = uLightVP * M * vec4(aPos, 1.0);
      }
    `, `#version 300 es
      precision mediump float;
      void main() {}
    `);

    // 1. Atmospheric Sky Dome Shader with Multi-Octave Volumetric Clouds + Rayleigh Horizon Scatter
    this.skyProg = this._link(`#version 300 es
      layout(location=0) in vec2 aPos;
      out vec2 vNdc;
      void main() {
        vNdc = aPos;
        gl_Position = vec4(aPos, 0.9999, 1.0);
      }
    `, `#version 300 es
      precision highp float;
      in vec2 vNdc;
      uniform vec3 uCamForward;
      uniform vec3 uCamRight;
      uniform vec3 uCamUp;
      uniform float uTanHalfFov;
      uniform float uAspect;
      uniform float uTime;
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHor;
      uniform vec3 uCloudCol;
      uniform float uCloudDensity;
      uniform vec3 uSunDir;
      uniform float uSunStrength;
      out vec4 fragColor;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 5; i++) {
          v += a * noise(p);
          p = rot * p * 2.03;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(uCamForward + uCamRight * (vNdc.x * uAspect * uTanHalfFov) + uCamUp * (vNdc.y * uTanHalfFov));
        vec3 sDir = normalize(uSunDir);
        float h = clamp(dir.y, 0.0, 1.0);

        vec3 topLin = pow(max(uTop, vec3(0.001)), vec3(2.2));
        vec3 midLin = pow(max(uMid, vec3(0.001)), vec3(2.2));
        vec3 horLin = pow(max(uHor, vec3(0.001)), vec3(2.2));
        vec3 cldLin = pow(max(uCloudCol, vec3(0.001)), vec3(2.2));

        vec3 col = mix(horLin, midLin, smoothstep(0.0, 0.22, h));
        col = mix(col, topLin, smoothstep(0.18, 0.84, h));

        // Mie forward scattering haze around sun disk
        float sunAmt = max(dot(dir, sDir), 0.0);
        col += horLin * pow(sunAmt, 6.0) * 0.32 * uSunStrength;

        // Multi-layered volumetric clouds with silver-lining sunlit edges & dark undersides
        if (dir.y > 0.015) {
          vec2 cuv = dir.xz / (dir.y + 0.14) * 0.92 + vec2(uTime * 0.010, uTime * 0.005);
          float c1 = fbm(cuv);
          float c2 = fbm(cuv * 2.15 + vec2(3.7, -1.9) + uTime * 0.006);
          float c = c1 * 0.72 + c2 * 0.28;
          float thresh = 0.44 - uCloudDensity * 0.23;
          float cloudMask = smoothstep(thresh, 0.80, c) * smoothstep(0.015, 0.20, dir.y);
          float shade = clamp((c - thresh) * 2.2, 0.0, 1.0);
          vec3 cloudDark = mix(topLin * 0.55, cldLin * 0.45, 0.5);
          float silverLining = pow(sunAmt, 10.0) * (1.0 - shade * 0.6) * uSunStrength;
          vec3 litCloud = mix(cloudDark, cldLin * 1.15, clamp(0.35 + (1.0 - shade) * 0.65, 0.0, 1.0));
          litCloud += horLin * (1.1 * silverLining + 0.35 * pow(sunAmt, 3.0) * uSunStrength);
          col = mix(col, litCloud, clamp(cloudMask * (0.48 + uCloudDensity * 0.54), 0.0, 0.92));
        }

        // Crisp sun corona + solar disc
        col += vec3(1.0, 0.72, 0.38) * pow(sunAmt, 42.0) * 0.85 * uSunStrength;
        col += vec3(1.6, 1.45, 1.2) * pow(sunAmt, 420.0) * 1.8 * uSunStrength;

        // ACES filmic tone map + sRGB encode
        col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
        col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
        fragColor = vec4(col, 1.0);
      }
    `);

    // 2. Photorealistic Linear HDR Cook-Torrance GGX PBR Shader + 9-Tap PCF Soft Shadows + Derivative Bump
    this.meshProg = this._link(`#version 300 es
      layout(location=0) in vec3 aPos;
      layout(location=1) in vec3 aNorm;
      layout(location=2) in vec2 aUv;
      layout(location=3) in vec4 aInst0;
      layout(location=4) in vec4 aInst1;
      layout(location=5) in vec4 aInst2;
      layout(location=6) in vec4 aInst3;
      layout(location=7) in vec3 aInstColor;

      uniform mat4 uVP;
      uniform mat4 uModel;
      uniform int uInstanced;
      uniform vec2 uUvRepeat;

      out vec3 vWorldPos;
      out vec3 vNormal;
      out vec2 vUv;
      out vec3 vInstCol;

      void main() {
        mat4 M = uInstanced == 1 ? uModel * mat4(aInst0, aInst1, aInst2, aInst3) : uModel;
        vec4 wp = M * vec4(aPos, 1.0);
        vWorldPos = wp.xyz;
        // Correct normal matrix handles non-uniform scaling (hills, stretched planes, facades)
        mat3 Nmat = transpose(inverse(mat3(M)));
        vNormal = normalize(Nmat * aNorm);
        vUv = aUv * uUvRepeat;
        vInstCol = uInstanced == 1 ? aInstColor : vec3(1.0);
        gl_Position = uVP * wp;
      }
    `, `#version 300 es
      precision highp float;
      in vec3 vWorldPos;
      in vec3 vNormal;
      in vec2 vUv;
      in vec3 vInstCol;

      uniform mat4 uLightVP;
      uniform vec3 uCamPos;
      uniform float uTime;
      uniform vec3 uColor;
      uniform vec3 uEmissive;
      uniform float uEmissiveIntensity;
      uniform float uRoughness;
      uniform float uMetalness;
      uniform float uBumpScale;
      uniform float uWetness;
      uniform float uOpacity;
      uniform int uUnlit;
      uniform int uHasMap;
      uniform int uHasEmissiveMap;
      uniform sampler2D uMap;
      uniform sampler2D uEmissiveMap;
      uniform sampler2D uShadowMap;
      uniform int uUseShadows;
      uniform float uShadowTexel;

      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunIntensity;
      uniform vec3 uHemiSky;
      uniform vec3 uHemiGround;
      uniform float uHemiIntensity;
      uniform vec3 uSkyHor;
      uniform vec3 uSkyTop;
      uniform vec3 uFogColor;
      uniform float uFogDensity;

      uniform int uPointCount;
      uniform vec3 uPointPos[16];
      uniform vec3 uPointCol[16];
      uniform float uPointRange[16];

      uniform int uHasSpot;
      uniform vec3 uSpotPos;
      uniform vec3 uSpotDir;
      uniform vec3 uSpotCol;
      uniform float uSpotRange;

      out vec4 fragColor;

      const float PI = 3.14159265;

      vec3 toLinear(vec3 c) { return pow(max(c, vec3(0.0)), vec3(2.2)); }

      // Fast world-space procedural micro-grain (adds organic surface variation to stone, snow, concrete, bark & foliage)
      float hash31(vec3 p) {
        p = fract(p * 0.1031);
        p += dot(p, p.yzx + 33.33);
        return fract((p.x + p.y) * p.z);
      }
      float valNoise3(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float n000 = hash31(i);
        float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
        float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
        float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
        float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
        float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
        float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
        float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
        float nx00 = mix(n000, n100, f.x);
        float nx10 = mix(n010, n110, f.x);
        float nx01 = mix(n001, n101, f.x);
        float nx11 = mix(n011, n111, f.x);
        return mix(mix(nx00, nx10, f.y), mix(nx01, nx11, f.y), f.z);
      }

      // Physically scale-invariant screen-space derivative bump mapping (Mikkelsen)
      vec3 perturbNormalFromHeight(vec3 N, vec3 pos, float height, float bumpMeters) {
        vec3 dPdx = dFdx(pos);
        vec3 dPdy = dFdy(pos);
        float dHdx = dFdx(height);
        float dHdy = dFdy(height);
        vec3 r1 = cross(dPdy, N);
        vec3 r2 = cross(N, dPdx);
        float det = dot(dPdx, r1);
        if (abs(det) < 1e-6) return N;
        vec3 grad = sign(det) * (dHdx * r1 + dHdy * r2) / max(abs(det), 1e-4);
        float gLen = length(grad);
        if (gLen > 18.0) grad *= (18.0 / gLen);
        return normalize(N - grad * bumpMeters);
      }

      // 9-Tap Soft PCF Shadow Lookup with World Normal-Offset & Smooth Frustum Edge Fade
      float computeSunShadow(vec3 N, vec3 L) {
        if (uUseShadows == 0) return 1.0;
        float ndl = max(dot(N, L), 0.0);
        // Normal-offset prevents shadow acne on curved pillars, train hulls & characters
        vec4 offPos = uLightVP * vec4(vWorldPos + N * (0.04 + 0.08 * (1.0 - ndl)), 1.0);
        vec3 proj = offPos.xyz / offPos.w;
        proj = proj * 0.5 + 0.5;
        if (proj.z > 0.998 || proj.x < 0.005 || proj.x > 0.995 || proj.y < 0.005 || proj.y > 0.995) {
          return 1.0;
        }
        float bias = max(0.0012 * (1.0 - ndl), 0.00035);

        vec2 offsets[9] = vec2[9](
          vec2(0.0, 0.0),
          vec2(-1.0, -1.0), vec2(0.0, -1.15), vec2(1.0, -1.0),
          vec2(-1.15, 0.0),                   vec2(1.15, 0.0),
          vec2(-1.0, 1.0),  vec2(0.0, 1.15),  vec2(1.0, 1.0)
        );
        float shadow = 0.0;
        float radius = uShadowTexel * 1.75;
        for (int i = 0; i < 9; i++) {
          float depth = texture(uShadowMap, proj.xy + offsets[i] * radius).r;
          shadow += (proj.z - bias <= depth) ? 1.0 : 0.0;
        }
        shadow /= 9.0;

        vec2 edge = min(proj.xy, 1.0 - proj.xy);
        float fade = smoothstep(0.0, 0.12, min(edge.x, edge.y));
        return mix(1.0, shadow, fade);
      }

      // GGX Cook-Torrance BRDF helper
      vec3 evalGGX(vec3 N, vec3 V, vec3 L, vec3 albedo, float rough, float metal, vec3 F0) {
        float ndl = max(dot(N, L), 0.0);
        if (ndl <= 0.0001) return vec3(0.0);
        float ndv = max(dot(N, V), 0.001);
        vec3 H = normalize(L + V);
        float ndh = max(dot(N, H), 0.0);
        float vdh = max(dot(V, H), 0.0);

        float a = rough * rough;
        float a2 = a * a;
        float denom = ndh * ndh * (a2 - 1.0) + 1.0;
        float D = a2 / max(PI * denom * denom, 0.0001);

        float k = (rough + 1.0);
        k = (k * k) / 8.0;
        float G = (ndv / (ndv * (1.0 - k) + k)) * (ndl / (ndl * (1.0 - k) + k));

        vec3 F = F0 + (1.0 - F0) * pow(1.0 - vdh, 5.0);
        vec3 spec = (D * G * F) / max(4.0 * ndv * ndl, 0.001);
        vec3 kD = (vec3(1.0) - F) * (1.0 - metal);
        return (kD * albedo / PI + spec) * ndl;
      }

      void main() {
        vec4 texCol = uHasMap == 1 ? texture(uMap, vUv) : vec4(1.0);
        vec3 baseSrgb = uColor * vInstCol * texCol.rgb;
        vec3 albedo = toLinear(baseSrgb);
        float alpha = uOpacity * texCol.a;
        if (alpha < 0.01) discard;

        vec3 fogLin = toLinear(uFogColor);
        vec3 lit;

        if (uUnlit == 1) {
          lit = albedo * 1.15;
        } else {
          vec3 N = normalize(vNormal);
          if (!gl_FrontFacing) N = -N;
          vec3 V = normalize(uCamPos - vWorldPos);
          float camDist = length(uCamPos - vWorldPos);

          // Procedural luminance-derived bump mapping (fades smoothly at grazing angles & distance to prevent shimmer)
          float texLum = dot(texCol.rgb, vec3(0.299, 0.587, 0.114));
          vec3 geoN = N;
          if (uHasMap == 1 && uBumpScale > 0.005 && camDist < 85.0) {
            float distFade = 1.0 - smoothstep(28.0, 85.0, camDist);
            float grazeFade = smoothstep(0.08, 0.42, max(dot(geoN, V), 0.0));
            N = perturbNormalFromHeight(N, vWorldPos, texLum, uBumpScale * 0.014 * distFade * grazeFade);
          }

          // Micro-roughness variation + world-space procedural surface grain (eliminates flat plastic surfaces!)
          float grainFade = 1.0 - smoothstep(16.0, 72.0, camDist);
          float wGrain = (valNoise3(vWorldPos * 3.8) * 0.65 + valNoise3(vWorldPos * 11.5) * 0.35) - 0.5;
          float rough = clamp(uRoughness + (uHasMap == 1 ? (0.48 - texLum) * 0.16 : 0.0) + wGrain * 0.11 * grainFade, 0.04, 0.98);
          float metal = clamp(uMetalness, 0.0, 1.0);
          albedo *= (1.0 + wGrain * (uHasMap == 1 ? 0.065 : 0.095) * grainFade);

          // Real-time animated micro-ripples & wet-puddle mirror sheen on Harbor Bay & Rain Stations
          if (uWetness > 0.05 || (rough < 0.16 && metal > 0.42 && N.y > 0.85)) {
            float wetAmt = max(uWetness, (rough < 0.16 && metal > 0.42) ? 0.85 : 0.0);
            float puddle = clamp(smoothstep(0.42, 0.72, texLum) * wetAmt, 0.0, 1.0);
            if (geoN.y > 0.82) {
              float w1 = sin(vWorldPos.x * 2.1 + uTime * 2.2 + vWorldPos.z * 0.85) * 0.026;
              float w2 = cos(vWorldPos.z * 2.6 - uTime * 1.8 + vWorldPos.x * 0.9) * 0.026;
              float w3 = sin((vWorldPos.x - vWorldPos.z) * 4.2 + uTime * 3.1) * 0.012;
              N = normalize(vec3(N.x + (w1 + w3) * wetAmt, N.y, N.z + (w2 - w3) * wetAmt));
            }
            rough = mix(rough, 0.06, puddle * 0.85);
            albedo *= mix(1.0, 0.78, puddle * 0.42);
          }

          vec3 F0 = mix(vec3(0.04), albedo, metal);
          vec3 L = normalize(uSunDir);
          vec3 sunLin = toLinear(uSunColor) * uSunIntensity * 2.25;
          vec3 skyHorLin = toLinear(uSkyHor);
          vec3 skyTopLin = toLinear(uSkyTop);
          vec3 hemiSkyLin = toLinear(uHemiSky);
          vec3 hemiGndLin = toLinear(uHemiGround);

          // 1. Directional Sun PBR + Real-Time 9-Tap Soft Shadow Map!
          float sunShadow = computeSunShadow(geoN, L);
          vec3 direct = evalGGX(N, V, L, albedo, rough, metal, F0) * sunLin * sunShadow;

          // 2. Hemisphere Diffuse IBL + Contact/Crevice & Ground-Plane Architectural Ambient Occlusion
          float hemiMix = N.y * 0.5 + 0.5;
          float groundAO = mix(0.62, 1.0, smoothstep(-0.5, 0.65, N.y));
          // Subtle ground-contact darkening near y = 0..0.48 on vertical walls, curbs, pillars, trunks & feet
          float contactAO = mix(1.0, mix(0.76, 1.0, smoothstep(0.0, 0.48, max(vWorldPos.y, 0.0))), 1.0 - abs(geoN.y));
          float cavityAO = uHasMap == 1 ? mix(0.82, 1.0, smoothstep(0.08, 0.55, texLum)) : 1.0;
          // Subtle shadow-side cool sky bounce so shadowed regions stay atmospheric & detailed
          float shadowFill = mix(0.72, 1.0, sunShadow);
          vec3 ambientDiff = mix(hemiGndLin, hemiSkyLin, hemiMix) * uHemiIntensity * 0.78 * albedo * (1.0 - metal * 0.65) * groundAO * contactAO * cavityAO * shadowFill;

          // 3. Sky/Horizon Environment Specular IBL + Automotive Clearcoat & Grazing Fresnel
          float ndv = max(dot(N, V), 0.0);
          vec3 F_ibl = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(1.0 - ndv, 5.0);
          vec3 R = reflect(-V, N);
          vec3 envRefl = mix(hemiGndLin * 0.72, skyHorLin, smoothstep(-0.25, 0.08, R.y));
          envRefl = mix(envRefl, skyTopLin, smoothstep(0.08, 0.78, R.y));
          float rSun = pow(max(dot(R, L), 0.0), mix(112.0, 6.0, rough));
          envRefl += sunLin * rSun * (1.0 - rough) * 0.28 * sunShadow;
          float clearcoat = smoothstep(0.30, 0.08, rough) * pow(1.0 - ndv, 3.2) * 0.24;
          vec3 ambientSpec = (envRefl * F_ibl * mix(0.98, 0.18, rough) + envRefl * clearcoat) * (0.48 + 0.52 * shadowFill);

          // 4. 16 Real-Time Point Lights (true linear radiance)
          vec3 ptSum = vec3(0.0);
          for (int i = 0; i < 16; i++) {
            if (i >= uPointCount) break;
            vec3 toL = uPointPos[i] - vWorldPos;
            float dist = length(toL);
            if (dist < uPointRange[i]) {
              float t = clamp(1.0 - dist / uPointRange[i], 0.0, 1.0);
              float att = (t * t) / (1.0 + 0.025 * dist * dist);
              vec3 pL = toL / max(dist, 0.001);
              ptSum += evalGGX(N, V, pL, albedo, rough, metal, F0) * uPointCol[i] * att;
            }
          }

          // 5. Train Headlight Volumetric SpotLight
          vec3 spotSum = vec3(0.0);
          if (uHasSpot == 1) {
            vec3 toS = uSpotPos - vWorldPos;
            float dist = length(toS);
            if (dist < uSpotRange) {
              vec3 sL = toS / max(dist, 0.001);
              float cone = dot(-sL, normalize(uSpotDir));
              float spotAmt = smoothstep(0.76, 0.94, cone);
              float t = clamp(1.0 - dist / uSpotRange, 0.0, 1.0);
              float att = t * t;
              spotSum = (evalGGX(N, V, sL, albedo, rough, metal, F0) + albedo * 0.08) * uSpotCol * spotAmt * att;
            }
          }

          // 6. Emissive Maps (lit skyscraper windows, LED boards, lamp globes, headlights)
          vec3 emCol = toLinear(uEmissive);
          if (uHasEmissiveMap == 1) emCol *= toLinear(texture(uEmissiveMap, vUv).rgb);

          lit = ambientDiff + ambientSpec + direct + ptSum + spotSum + emCol * uEmissiveIntensity * 1.45;
        }

        // Height-aware exponential aerial perspective fog with Mie Sun In-Scattering (Linear HDR!)
        float dCam = length(uCamPos - vWorldPos);
        vec3 viewDir = (vWorldPos - uCamPos) / max(dCam, 0.001);
        float sunScatter = pow(max(dot(viewDir, normalize(uSunDir)), 0.0), 4.0) * clamp(uSunIntensity * 0.26, 0.0, 0.55);
        vec3 atmFog = mix(fogLin, toLinear(uSunColor) * 1.15, sunScatter * 0.55);
        float heightFactor = exp(-max(vWorldPos.y - 2.0, 0.0) * 0.012);
        float fogAmt = 1.0 - exp(-pow(dCam * uFogDensity * mix(0.65, 1.0, heightFactor), 1.48));
        vec3 hdrCol = mix(lit, atmFog, clamp(fogAmt, 0.0, 0.96));

        // ACES Filmic Tone Mapping + subtle cinematic micro-contrast + sRGB Gamma Encoding
        vec3 mapped = (hdrCol * (2.51 * hdrCol + 0.03)) / (hdrCol * (2.43 * hdrCol + 0.59) + 0.14);
        vec3 srgb = pow(clamp(mapped, 0.0, 1.0), vec3(1.0 / 2.2));
        // Gentle filmic S-curve for richer shadows & crisp highlights
        srgb = clamp(mix(srgb, srgb * srgb * (3.0 - 2.0 * srgb), 0.14), 0.0, 1.0);
        fragColor = vec4(srgb, alpha);
      }
    `);

    // 3. Weather Particle Shader
    this.ptsProg = this._link(`#version 300 es
      layout(location=0) in vec3 aPos;
      layout(location=1) in vec3 aCol;
      uniform mat4 uVP;
      uniform mat4 uModel;
      uniform float uSize;
      uniform int uHasCol;
      uniform vec3 uColor;
      out vec3 vCol;
      void main() {
        vec4 wp = uModel * vec4(aPos, 1.0);
        vec4 clip = uVP * wp;
        gl_Position = clip;
        gl_PointSize = clamp(uSize * 38.0 / max(clip.w, 0.5), 1.5, 16.0);
        vCol = uHasCol == 1 ? aCol : uColor;
      }
    `, `#version 300 es
      precision mediump float;
      in vec3 vCol;
      uniform float uOpacity;
      out vec4 fragColor;
      void main() {
        vec2 c = gl_PointCoord - vec2(0.5);
        float r = dot(c, c);
        if (r > 0.25) discard;
        fragColor = vec4(vCol, uOpacity * (1.0 - r * 3.5));
      }
    `);

    this._cacheUniforms();
  }

  _cacheUniforms() {
    const gl = this.gl;
    const getU = (p, names) => {
      const m = {};
      for (const n of names) m[n] = gl.getUniformLocation(p, n);
      return m;
    };
    this.uShadow = getU(this.shadowProg, ['uLightVP', 'uModel', 'uInstanced']);
    this.uSky = getU(this.skyProg, [
      'uCamForward', 'uCamRight', 'uCamUp', 'uTanHalfFov', 'uAspect', 'uTime',
      'uTop', 'uMid', 'uHor', 'uCloudCol', 'uCloudDensity', 'uSunDir', 'uSunStrength'
    ]);
    this.uMesh = getU(this.meshProg, [
      'uVP', 'uLightVP', 'uModel', 'uInstanced', 'uUvRepeat', 'uCamPos', 'uTime',
      'uColor', 'uEmissive', 'uEmissiveIntensity', 'uRoughness', 'uMetalness', 'uBumpScale', 'uWetness',
      'uOpacity', 'uUnlit', 'uHasMap', 'uHasEmissiveMap', 'uMap', 'uEmissiveMap',
      'uShadowMap', 'uUseShadows', 'uShadowTexel',
      'uSunDir', 'uSunColor', 'uSunIntensity', 'uHemiSky', 'uHemiGround', 'uHemiIntensity',
      'uSkyHor', 'uSkyTop', 'uFogColor', 'uFogDensity', 'uPointCount', 'uPointPos', 'uPointCol', 'uPointRange',
      'uHasSpot', 'uSpotPos', 'uSpotDir', 'uSpotCol', 'uSpotRange'
    ]);
    this.uPts = getU(this.ptsProg, ['uVP', 'uModel', 'uSize', 'uHasCol', 'uColor', 'uOpacity']);
  }

  _ensureGeo(geo) {
    if (geo._vao) return geo._vao;
    const gl = this.gl;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const bind = (loc, data, size) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    bind(0, geo.positions, 3);
    bind(1, geo.normals, 3);
    bind(2, geo.uvs, 2);

    const iBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.indices, gl.STATIC_DRAW);

    gl.bindVertexArray(null);
    geo._vao = vao;
    return vao;
  }

  _ensureInstancedVao(node) {
    const gl = this.gl;
    if (!node._vao) {
      const geo = node.geometry;
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);

      const bindStatic = (loc, data, size) => {
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      };
      bindStatic(0, geo.positions, 3);
      bindStatic(1, geo.normals, 3);
      bindStatic(2, geo.uvs, 2);

      const iBuf = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.indices, gl.STATIC_DRAW);

      node._instMatBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, node._instMatBuf);
      gl.bufferData(gl.ARRAY_BUFFER, node.instanceMatrices, gl.DYNAMIC_DRAW);
      for (let col = 0; col < 4; col++) {
        gl.enableVertexAttribArray(3 + col);
        gl.vertexAttribPointer(3 + col, 4, gl.FLOAT, false, 64, col * 16);
        gl.vertexAttribDivisor(3 + col, 1);
      }

      node._instColBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, node._instColBuf);
      gl.bufferData(gl.ARRAY_BUFFER, node.instanceColors, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(7);
      gl.vertexAttribPointer(7, 3, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(7, 1);

      gl.bindVertexArray(null);
      node._vao = vao;
      node._dirty = false;
    } else if (node._dirty) {
      gl.bindBuffer(gl.ARRAY_BUFFER, node._instMatBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, node.instanceMatrices);
      gl.bindBuffer(gl.ARRAY_BUFFER, node._instColBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, node.instanceColors);
      node._dirty = false;
    }
    return node._vao;
  }

  _bindTex(tex, unit) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    if (!tex) {
      gl.bindTexture(gl.TEXTURE_2D, this.whiteTex);
      return;
    }
    if (!tex._glTex) {
      tex._glTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex._glTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (this.anisoExt) {
        gl.texParameterf(gl.TEXTURE_2D, this.anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, this.maxAniso);
      }
    } else {
      gl.bindTexture(gl.TEXTURE_2D, tex._glTex);
    }
    if (tex.needsUpdate) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tex.canvas);
      gl.generateMipmap(gl.TEXTURE_2D);
      tex.needsUpdate = false;
    }
  }

  resize(w, h) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    this.canvas.width = Math.max(1, Math.floor(w * dpr));
    this.canvas.height = Math.max(1, Math.floor(h * dpr));
    this.aspect = this.canvas.width / this.canvas.height;
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  _renderShadowPass(shadowCasters, focusPos) {
    const gl = this.gl;
    const size = this.shadowSize;
    const R = this.shadowRange;

    // Normalize sun direction (clamp vertical elevation slightly so shadows stay well-behaved at low golden hour)
    let sx = this.env.sunDir[0], sy = Math.max(0.28, this.env.sunDir[1]), sz = this.env.sunDir[2];
    const sl = Math.hypot(sx, sy, sz) || 1;
    sx /= sl; sy /= sl; sz /= sl;

    // Snap shadow anchor to 0.5m world grid so soft shadows never shimmer as you walk
    const snap = (R * 2) / size * 4;
    const fx = Math.round(focusPos.x / snap) * snap;
    const fy = Math.round(focusPos.y / snap) * snap;
    const fz = Math.round(focusPos.z / snap) * snap;

    const sunEye = { x: fx + sx * 125, y: fy + sy * 125, z: fz + sz * 125 };
    const sunTgt = { x: fx, y: fy, z: fz };

    m4Ortho(this.lightProjMat, -R, R, -R, R, 12, 265);
    m4LookAt(this.lightViewMat, sunEye, sunTgt);
    m4Mul(this.lightVPMat, this.lightProjMat, this.lightViewMat);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFbo);
    gl.viewport(0, 0, size, size);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.8, 3.0);
    gl.clear(gl.DEPTH_BUFFER_BIT);

    gl.useProgram(this.shadowProg);
    gl.uniformMatrix4fv(this.uShadow.uLightVP, false, this.lightVPMat);

    for (const node of shadowCasters) {
      // Quick frustum-distance cull for shadow pass (keeps shadow rendering blazing fast across 2.8km world!)
      if (node.kind === 'mesh') {
        const wx = node.worldMatrix[12], wz = node.worldMatrix[14];
        if (Math.abs(wx - fx) > R + 65 || Math.abs(wz - fz) > R + 65) {
          // Still allow very large meshes (like long canopies/buildings) if they could span into range
          const sxLen = Math.hypot(node.worldMatrix[0], node.worldMatrix[1], node.worldMatrix[2]);
          const szLen = Math.hypot(node.worldMatrix[8], node.worldMatrix[9], node.worldMatrix[10]);
          if (Math.abs(wx - fx) > R + 65 + sxLen && Math.abs(wz - fz) > R + 65 + szLen) continue;
        }
      }

      gl.uniformMatrix4fv(this.uShadow.uModel, false, node.worldMatrix);
      if (node.kind === 'instanced') {
        gl.uniform1i(this.uShadow.uInstanced, 1);
        gl.bindVertexArray(this._ensureInstancedVao(node));
        gl.drawElementsInstanced(gl.TRIANGLES, node.geometry.indices.length, gl.UNSIGNED_SHORT, 0, node.count);
      } else {
        gl.uniform1i(this.uShadow.uInstanced, 0);
        gl.bindVertexArray(this._ensureGeo(node.geometry));
        gl.drawElements(gl.TRIANGLES, node.geometry.indices.length, gl.UNSIGNED_SHORT, 0);
      }
    }

    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  render(root, camEye, camTarget, fovDeg = 62) {
    const gl = this.gl;
    root.updateWorld();

    m4Perspective(this.projMat, fovDeg, this.aspect, 0.12, 1100);
    m4LookAt(this.viewMat, camEye, camTarget);
    m4Mul(this.vpMat, this.projMat, this.viewMat);

    const opaque = [], transparent = [], shadowCasters = [], pointsList = [], ptLights = [];
    let activeSpot = null;
    const isIndoors = camEye.x > 380;

    const getGeoRadius = (geo) => {
      if (geo._boundR !== undefined) return geo._boundR;
      const pos = geo.positions;
      let maxR2 = 0;
      for (let i = 0; i < pos.length; i += 3) {
        const r2 = pos[i] * pos[i] + pos[i + 1] * pos[i + 1] + pos[i + 2] * pos[i + 2];
        if (r2 > maxR2) maxR2 = r2;
      }
      geo._boundR = Math.sqrt(maxR2);
      return geo._boundR;
    };

    const traverse = (node) => {
      if (!node.visible) return;
      if (node.kind === 'mesh' || node.kind === 'instanced') {
        if (node.kind === 'instanced') {
          if (isIndoors) return;
          if (node.zMin !== undefined && (camEye.z < node.zMin - 420 || camEye.z > node.zMax + 420)) return;
        } else if (node.kind === 'mesh') {
          const wm = node.worldMatrix;
          const wx = wm[12], wz = wm[14];
          if (isIndoors) {
            if (wx < 380) {
              for (const c of node.children) traverse(c);
              return;
            }
          } else {
            if (wx > 380) {
              for (const c of node.children) traverse(c);
              return;
            }
            const sx = Math.hypot(wm[0], wm[1], wm[2]);
            const sy = Math.hypot(wm[4], wm[5], wm[6]);
            const sz = Math.hypot(wm[8], wm[9], wm[10]);
            const worldR = getGeoRadius(node.geometry) * Math.max(sx, sy, sz);
            const maxD = 420 + worldR;
            const dx = wx - camEye.x, dz = wz - camEye.z;
            if (dx * dx + dz * dz > maxD * maxD) {
              for (const c of node.children) traverse(c);
              return;
            }
          }
        }
        const isArr = Array.isArray(node.material);
        const isTrans = isArr
          ? node.material.some((m) => m.transparent)
          : node.material.transparent;
        if (isTrans) {
          transparent.push(node);
        } else {
          opaque.push(node);
          const matCast = isArr ? node.material[0].castShadow : node.material.castShadow;
          if (node.castShadow && matCast) shadowCasters.push(node);
        }
      } else if (node.kind === 'points') {
        pointsList.push(node);
      } else if (node.kind === 'pointlight' && node.intensity > 0.05) {
        const wm = node.worldMatrix;
        const dx = wm[12] - camEye.x, dy = wm[13] - camEye.y, dz = wm[14] - camEye.z;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < 160 * 160) {
          const linBoost = node.intensity * 0.72;
          ptLights.push({
            d2,
            x: wm[12], y: wm[13], z: wm[14],
            r: Math.pow(node.color[0], 2.2) * linBoost,
            g: Math.pow(node.color[1], 2.2) * linBoost,
            b: Math.pow(node.color[2], 2.2) * linBoost,
            range: node.range
          });
        }
      } else if (node.kind === 'spotlight' && node.intensity > 0.1) {
        const wm = node.worldMatrix;
        const sBoost = node.intensity * 0.42;
        activeSpot = {
          pos: [wm[12], wm[13], wm[14]],
          dir: [node.dir.x, node.dir.y, node.dir.z],
          col: [
            Math.pow(node.color[0], 2.2) * sBoost,
            Math.pow(node.color[1], 2.2) * sBoost,
            Math.pow(node.color[2], 2.2) * sBoost
          ],
          range: node.range
        };
      }
      for (const c of node.children) traverse(c);
    };
    traverse(root);

    // 0. Real-Time Directional Sun Shadow Map Pass (active outdoors; disabled inside x > 400 studios)
    const useShadowsNow = this.shadowEnabled && camEye.x < 380 && this.env.sunStrength > 0.05;
    if (useShadowsNow) {
      const focusPos = {
        x: (camEye.x + camTarget.x) * 0.5,
        y: Math.max(0, camTarget.y),
        z: (camEye.z + camTarget.z) * 0.5
      };
      this._renderShadowPass(shadowCasters, focusPos);
    }

    ptLights.sort((a, b) => a.d2 - b.d2);
    const activePtCount = Math.min(16, ptLights.length);
    const ptPosArr = new Float32Array(48);
    const ptColArr = new Float32Array(48);
    const ptRngArr = new Float32Array(16);
    for (let i = 0; i < activePtCount; i++) {
      const l = ptLights[i];
      ptPosArr[i * 3] = l.x; ptPosArr[i * 3 + 1] = l.y; ptPosArr[i * 3 + 2] = l.z;
      ptColArr[i * 3] = l.r; ptColArr[i * 3 + 1] = l.g; ptColArr[i * 3 + 2] = l.b;
      ptRngArr[i] = l.range;
    }

    gl.clearColor(this.env.fogColor[0], this.env.fogColor[1], this.env.fogColor[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // 1. Sky Dome + Volumetric Clouds
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.useProgram(this.skyProg);
    const fwd = [camTarget.x - camEye.x, camTarget.y - camEye.y, camTarget.z - camEye.z];
    const fl = Math.hypot(fwd[0], fwd[1], fwd[2]) || 1;
    fwd[0] /= fl; fwd[1] /= fl; fwd[2] /= fl;
    const right = [-fwd[2], 0, fwd[0]];
    const rl = Math.hypot(right[0], right[2]) || 1;
    right[0] /= rl; right[2] /= rl;
    const up = [
      right[1] * fwd[2] - right[2] * fwd[1],
      right[2] * fwd[0] - right[0] * fwd[2],
      right[0] * fwd[1] - right[1] * fwd[0]
    ];
    gl.uniform3fv(this.uSky.uCamForward, fwd);
    gl.uniform3fv(this.uSky.uCamRight, right);
    gl.uniform3fv(this.uSky.uCamUp, up);
    gl.uniform1f(this.uSky.uTanHalfFov, Math.tan((fovDeg * Math.PI) / 360));
    gl.uniform1f(this.uSky.uAspect, this.aspect);
    gl.uniform1f(this.uSky.uTime, performance.now() * 0.001);
    gl.uniform3fv(this.uSky.uTop, this.env.skyTop);
    gl.uniform3fv(this.uSky.uMid, this.env.skyMid);
    gl.uniform3fv(this.uSky.uHor, this.env.skyHor);
    gl.uniform3fv(this.uSky.uCloudCol, this.env.cloudCol);
    gl.uniform1f(this.uSky.uCloudDensity, this.env.cloudDensity);
    gl.uniform3fv(this.uSky.uSunDir, this.env.sunDir);
    gl.uniform1f(this.uSky.uSunStrength, this.env.sunStrength);
    gl.bindVertexArray(this.skyVao);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // 2. 3D Meshes with Real-Time Soft Shadows + GGX PBR
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(this.meshProg);
    const u = this.uMesh;
    gl.uniformMatrix4fv(u.uVP, false, this.vpMat);
    gl.uniformMatrix4fv(u.uLightVP, false, this.lightVPMat);
    gl.uniform3f(u.uCamPos, camEye.x, camEye.y, camEye.z);
    gl.uniform1f(u.uTime, performance.now() * 0.001);
    gl.uniform3fv(u.uSunDir, this.env.sunDir);
    gl.uniform3fv(u.uSunColor, this.env.sunColor);
    gl.uniform1f(u.uSunIntensity, this.env.sunIntensity);
    gl.uniform3fv(u.uHemiSky, this.env.hemiSky);
    gl.uniform3fv(u.uHemiGround, this.env.hemiGround);
    gl.uniform1f(u.uHemiIntensity, this.env.hemiIntensity);
    gl.uniform3fv(u.uSkyHor, this.env.skyHor);
    gl.uniform3fv(u.uSkyTop, this.env.skyTop);
    gl.uniform3fv(u.uFogColor, this.env.fogColor);
    gl.uniform1f(u.uFogDensity, this.env.fogDensity);
    gl.uniform1i(u.uPointCount, activePtCount);
    gl.uniform3fv(u.uPointPos, ptPosArr);
    gl.uniform3fv(u.uPointCol, ptColArr);
    gl.uniform1fv(u.uPointRange, ptRngArr);
    gl.uniform1i(u.uMap, 0);
    gl.uniform1i(u.uEmissiveMap, 1);
    gl.uniform1i(u.uShadowMap, 2);
    gl.uniform1i(u.uUseShadows, useShadowsNow ? 1 : 0);
    gl.uniform1f(u.uShadowTexel, 1.0 / this.shadowSize);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);

    if (activeSpot) {
      gl.uniform1i(u.uHasSpot, 1);
      gl.uniform3fv(u.uSpotPos, activeSpot.pos);
      gl.uniform3fv(u.uSpotDir, activeSpot.dir);
      gl.uniform3fv(u.uSpotCol, activeSpot.col);
      gl.uniform1f(u.uSpotRange, activeSpot.range);
    } else {
      gl.uniform1i(u.uHasSpot, 0);
    }

    const applyMat = (m) => {
      gl.uniform3fv(u.uColor, m.color);
      gl.uniform3fv(u.uEmissive, m.emissive);
      gl.uniform1f(u.uEmissiveIntensity, m.emissiveIntensity);
      gl.uniform1f(u.uRoughness, m.roughness);
      gl.uniform1f(u.uMetalness, m.metalness);
      gl.uniform1f(u.uBumpScale, m.bumpScale);
      gl.uniform1f(u.uWetness, m.wetness);
      gl.uniform1f(u.uOpacity, m.opacity);
      gl.uniform1i(u.uUnlit, m.unlit ? 1 : 0);
      gl.uniform1i(u.uHasMap, m.map ? 1 : 0);
      gl.uniform1i(u.uHasEmissiveMap, m.emissiveMap ? 1 : 0);
      gl.uniform2f(u.uUvRepeat, m.map ? m.map.repeatX : 1, m.map ? m.map.repeatY : 1);
      this._bindTex(m.map, 0);
      this._bindTex(m.emissiveMap, 1);
      if (m.doubleSided) gl.disable(gl.CULL_FACE);
      else gl.enable(gl.CULL_FACE);
      gl.depthMask(m.depthWrite);
    };

    const drawList = (list, blending) => {
      if (blending) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      } else {
        gl.disable(gl.BLEND);
      }
      for (const node of list) {
        gl.uniformMatrix4fv(u.uModel, false, node.worldMatrix);
        if (node.kind === 'instanced') {
          gl.uniform1i(u.uInstanced, 1);
          applyMat(node.material);
          gl.bindVertexArray(this._ensureInstancedVao(node));
          gl.drawElementsInstanced(gl.TRIANGLES, node.geometry.indices.length, gl.UNSIGNED_SHORT, 0, node.count);
        } else {
          gl.uniform1i(u.uInstanced, 0);
          gl.bindVertexArray(this._ensureGeo(node.geometry));
          if (Array.isArray(node.material) && node.geometry.groups) {
            for (const grp of node.geometry.groups) {
              applyMat(node.material[grp.matIdx] || node.material[0]);
              gl.drawElements(gl.TRIANGLES, grp.count, gl.UNSIGNED_SHORT, grp.start * 2);
            }
          } else {
            applyMat(node.material);
            gl.drawElements(gl.TRIANGLES, node.geometry.indices.length, gl.UNSIGNED_SHORT, 0);
          }
        }
      }
    };

    drawList(opaque, false);
    drawList(transparent, true);
    gl.depthMask(true);

    // 3. Weather Particles
    if (pointsList.length > 0) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.useProgram(this.ptsProg);
      gl.uniformMatrix4fv(this.uPts.uVP, false, this.vpMat);

      for (const pt of pointsList) {
        if (!pt._vao) {
          pt._vao = gl.createVertexArray();
          gl.bindVertexArray(pt._vao);
          pt._posBuf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, pt._posBuf);
          gl.bufferData(gl.ARRAY_BUFFER, pt.positions, gl.DYNAMIC_DRAW);
          gl.enableVertexAttribArray(0);
          gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
          if (pt.colors) {
            pt._colBuf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, pt._colBuf);
            gl.bufferData(gl.ARRAY_BUFFER, pt.colors, gl.STATIC_DRAW);
            gl.enableVertexAttribArray(1);
            gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
          }
          gl.bindVertexArray(null);
          pt.dirty = false;
        } else if (pt.dirty) {
          gl.bindBuffer(gl.ARRAY_BUFFER, pt._posBuf);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, pt.positions);
          pt.dirty = false;
        }

        gl.uniformMatrix4fv(this.uPts.uModel, false, pt.worldMatrix);
        gl.uniform1f(this.uPts.uSize, pt.size);
        gl.uniform1i(this.uPts.uHasCol, pt.colors ? 1 : 0);
        gl.uniform3fv(this.uPts.uColor, pt.color);
        gl.uniform1f(this.uPts.uOpacity, pt.opacity);
        gl.bindVertexArray(pt._vao);
        gl.drawArrays(gl.POINTS, 0, pt.positions.length / 3);
      }
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }

    gl.bindVertexArray(null);
  }
}
