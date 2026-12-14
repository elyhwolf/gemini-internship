/* ============================================================================
   DYNAMIC 3D TRANSIT AUDIO ENGINE — DUAL-ENGINE BGM + SEPARATE MIXER BUSES
   - Main World Loop: /nowhere-line/assets/bgm.m4a (faststart optimized AAC)
   - County Jail Escape Loop: /nowhere-line/assets/gray-room.m4a (faststart AAC)
   - Primary: Native HTML5 <audio> elements started synchronously on click
     (works in every browser regardless of AudioContext state, with smooth
     per-frame crossfade & independent Music Volume control)
   - Automatic Fallback: Web Audio fetch + decodeAudioData if <audio> fails
   - Separate Sound Effects Gain Bus (sfxBus) for all procedural SFX
   ============================================================================ */

function clamp01(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

export class TransitAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.started = false;
    this.musicPaused = false;
    this.musicVolume = 0.62;
    this.sfxVolume = 0.82;
    this.activeTrack = 'main'; // 'main' | 'jail'

    this.musicBus = null;
    this.sfxBus = null;

    this.motorOsc = null;
    this.motorOsc2 = null;
    this.motorGain = null;
    this.windFilter = null;
    this.windGain = null;

    const mainTrackUrl = Math.random() < 0.5
      ? '/nowhere-line/assets/silently.m4a?v=1'
      : '/nowhere-line/assets/bgm.m4a?v=3';
    this.tracks = {
      main: this._createTrackSlot(mainTrackUrl, 1.0),
      jail: this._createTrackSlot('/nowhere-line/assets/gray-room.m4a?v=3', 0.0),
      hoops: this._createTrackSlot('/nowhere-line/assets/hoops-bgm.m4a?v=1', 0.0),
      northstar: this._createTrackSlot('/nowhere-line/assets/northstar-bgm.m4a?v=1', 0.0)
    };

    this.lastStepAt = 0;
    this.clackDist = 0;

    // Auto-unlock audio playback on any pointer/key interaction if autoplay was held
    const unlock = () => {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.started && this.enabled && !this.musicPaused && this.musicVolume > 0.001) {
        this._ensureActiveTrackPlaying();
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  _createTrackSlot(url, initialMix) {
    let el = null;
    try {
      el = new Audio();
      el.src = url;
      el.loop = true;
      el.preload = 'auto';
      el.playsInline = true;
      el.volume = clamp01(this.musicVolume * initialMix);
    } catch (_) {
      el = null;
    }

    const slot = {
      url,
      el,
      elFailed: !el,
      mix: initialMix,
      // Web Audio fallback fields
      usingFallback: false,
      buffer: null,
      source: null,
      gain: null,
      loading: false
    };

    if (el) {
      el.addEventListener('error', () => {
        slot.elFailed = true;
        if (this.started && this.enabled) {
          const foundKey = Object.keys(this.tracks).find((k) => this.tracks[k] === slot) || 'main';
          this._startWebAudioFallback(slot, foundKey);
        }
      });
    }

    return slot;
  }

  _initBuses() {
    if (!this.ctx) return;
    if (!this.musicBus) {
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = this.enabled ? this.musicVolume : 0;
      this.musicBus.connect(this.ctx.destination);
    }
    if (!this.sfxBus) {
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = this.enabled ? this.sfxVolume : 0;
      this.sfxBus.connect(this.ctx.destination);
    }
  }

  ensure() {
    if (!this.enabled) return null;
    try {
      if (!this.ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        this.ctx = new Ctx();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      this._initBuses();
      return this.ctx;
    } catch (_) {
      return null;
    }
  }

  _startWebAudioFallback(tr, key) {
    const ctx = this.ensure();
    if (!ctx || !tr) return;
    tr.usingFallback = true;

    const begin = () => {
      if (!tr.buffer || !this.ctx) return;
      this._initBuses();
      if (!tr.gain) {
        tr.gain = this.ctx.createGain();
        tr.gain.gain.value = key === this.activeTrack ? 1.0 : 0.0;
        tr.gain.connect(this.musicBus);
      }
      if (!tr.source) {
        const src = this.ctx.createBufferSource();
        src.buffer = tr.buffer;
        src.loop = true;
        src.connect(tr.gain);
        src.start(0);
        tr.source = src;
      }
      this._applyVolumesImmediate();
    };

    if (tr.buffer) {
      begin();
      return;
    }
    if (tr.loading) return;
    tr.loading = true;

    fetch(tr.url)
      .then((res) => {
        if (!res.ok) throw new Error(`Audio HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((arr) => ctx.decodeAudioData(arr))
      .then((decoded) => {
        tr.buffer = decoded;
        tr.loading = false;
        begin();
      })
      .catch(() => {
        tr.loading = false;
      });
  }

  _playSlot(key) {
    const tr = this.tracks[key];
    if (!tr || !this.enabled || this.musicPaused) return;

    if (tr.el && !tr.elFailed && !tr.usingFallback) {
      tr.el.volume = clamp01(this.musicVolume * tr.mix);
      if (tr.el.paused) {
        const p = tr.el.play();
        if (p && typeof p.catch === 'function') {
          p.catch((err) => {
            // If format/decode error (not autoplay NotAllowedError), switch to Web Audio fallback
            if (err && err.name !== 'NotAllowedError' && err.name !== 'AbortError') {
              tr.elFailed = true;
              this._startWebAudioFallback(tr, key);
            }
          });
        }
      }
    } else {
      this._startWebAudioFallback(tr, key);
    }
  }

  _ensureActiveTrackPlaying() {
    if (!this.enabled || this.musicPaused || this.musicVolume <= 0.001) return;
    const key = this.activeTrack;
    const tr = this.tracks[key];
    if (!tr) return;
    if (tr.mix < 0.05) tr.mix = 1.0;
    this._playSlot(key);
  }

  _applyVolumesImmediate() {
    const master = (this.enabled && !this.musicPaused) ? this.musicVolume : 0;
    Object.keys(this.tracks).forEach((key) => {
      const tr = this.tracks[key];
      if (!tr) return;
      if (tr.el && !tr.elFailed && !tr.usingFallback) {
        tr.el.volume = clamp01(master * tr.mix);
        if (master <= 0.0005 && !tr.el.paused) {
          tr.el.pause();
        }
      }
      if (tr.gain && this.ctx) {
        tr.gain.gain.setTargetAtTime(tr.mix, this.ctx.currentTime, 0.06);
      }
    });
    if (this.musicBus && this.ctx) {
      this.musicBus.gain.setTargetAtTime(master, this.ctx.currentTime, 0.05);
    }
  }

  setMusicPaused(paused) {
    const next = Boolean(paused);
    if (this.musicPaused === next) return;
    this.musicPaused = next;
    if (this.musicPaused) {
      Object.keys(this.tracks).forEach((key) => {
        const tr = this.tracks[key];
        if (tr.el && !tr.el.paused) tr.el.pause();
      });
      if (this.musicBus && this.ctx) {
        this.musicBus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
    } else {
      this._applyVolumesImmediate();
      if (this.started && this.enabled && this.musicVolume > 0.001) {
        this._ensureActiveTrackPlaying();
      }
    }
  }

  setMusicTrack(trackKey) {
    if (!this.tracks[trackKey]) return;
    if (this.activeTrack === trackKey) return;
    this.activeTrack = trackKey;
    if (this.started && this.enabled && this.musicVolume > 0.001) {
      this._playSlot(trackKey);
    }
  }

  setMusicVolume(v) {
    const parsed = Number(v);
    this.musicVolume = Number.isFinite(parsed) ? clamp01(parsed) : 0.62;
    this._applyVolumesImmediate();
    if (this.started && this.enabled && this.musicVolume > 0.001) {
      this._ensureActiveTrackPlaying();
    }
  }

  setSfxVolume(v) {
    const parsed = Number(v);
    this.sfxVolume = Number.isFinite(parsed) ? clamp01(parsed) : 0.82;
    if (this.sfxBus && this.ctx) {
      this.sfxBus.gain.setTargetAtTime(this.enabled ? this.sfxVolume : 0, this.ctx.currentTime, 0.05);
    }
  }

  start() {
    // 1. Start active music track SYNCHRONOUSLY inside user click gesture!
    const wasStarted = this.started;
    this.started = true;
    Object.keys(this.tracks).forEach((k) => {
      this.tracks[k].mix = k === this.activeTrack ? 1.0 : 0.0;
    });

    if (this.enabled && this.musicVolume > 0.001) {
      this._playSlot(this.activeTrack);
    }

    // 2. Initialize Web Audio SFX context + ambient nodes
    const ctx = this.ensure();
    if (!ctx || wasStarted) return;

    // Continuous ambient wind/rain noise node -> sfxBus
    const bufLen = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;

    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;

    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = 'lowpass';
    this.windFilter.frequency.value = 450;

    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0.018;

    noise.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.sfxBus);
    noise.start();

    // Electric light-rail traction inverter whine -> sfxBus
    this.motorOsc = ctx.createOscillator();
    this.motorOsc2 = ctx.createOscillator();
    this.motorOsc.type = 'sine';
    this.motorOsc2.type = 'triangle';
    this.motorOsc.frequency.value = 110;
    this.motorOsc2.frequency.value = 220;

    const motorFilter = ctx.createBiquadFilter();
    motorFilter.type = 'bandpass';
    motorFilter.frequency.value = 480;
    motorFilter.Q.value = 1.4;

    this.motorGain = ctx.createGain();
    this.motorGain.gain.value = 0.0;

    this.motorOsc.connect(motorFilter);
    this.motorOsc2.connect(motorFilter);
    motorFilter.connect(this.motorGain);
    this.motorGain.connect(this.sfxBus);
    this.motorOsc.start();
    this.motorOsc2.start();
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (!this.enabled) {
      Object.keys(this.tracks).forEach((key) => {
        const tr = this.tracks[key];
        if (tr.el && !tr.el.paused) tr.el.pause();
      });
      if (this.ctx) {
        const t = this.ctx.currentTime;
        this._initBuses();
        this.musicBus.gain.setTargetAtTime(0, t, 0.06);
        this.sfxBus.gain.setTargetAtTime(0, t, 0.06);
      }
      return;
    }

    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      const t = this.ctx.currentTime;
      this._initBuses();
      this.musicBus.gain.setTargetAtTime(this.musicVolume, t, 0.08);
      this.sfxBus.gain.setTargetAtTime(this.sfxVolume, t, 0.08);
    }

    if (!this.started) {
      this.start();
    } else if (this.musicVolume > 0.001) {
      this._ensureActiveTrackPlaying();
    }
  }

  updateContinuous(dt, speedMph, distanceToTrain, zoneName, insideCabin) {
    // 1. Smoothly crossfade active <-> inactive music tracks every frame (paused automatically during Beat Pad!)
    if (this.started && this.enabled && !this.musicPaused) {
      const rate = Math.min(1, dt * 4.2);
      Object.keys(this.tracks).forEach((key) => {
        const tr = this.tracks[key];
        const target = key === this.activeTrack ? 1.0 : 0.0;
        tr.mix += (target - tr.mix) * rate;
        if (Math.abs(target - tr.mix) < 0.004) tr.mix = target;

        if (tr.el && !tr.elFailed && !tr.usingFallback) {
          const vol = clamp01(this.musicVolume * tr.mix);
          tr.el.volume = vol;
          if (target === 0 && tr.mix <= 0.005 && !tr.el.paused) {
            tr.el.pause();
          }
        }
        if (tr.gain && this.ctx) {
          tr.gain.gain.setTargetAtTime(tr.mix, this.ctx.currentTime, 0.08);
        }
      });
    }

    // 2. Continuous ambient wind + electric traction motor SFX
    if (!this.enabled || !this.started || !this.ctx || !this.windFilter || !this.motorOsc) return;
    const t = this.ctx.currentTime;
    const absSpeed = Math.abs(speedMph);

    const targetFreq = insideCabin ? 260 : (zoneName === 'mountain-terrain' ? 1350 : (zoneName === 'hit-avenue' ? 460 : 620));
    const baseGain = zoneName === 'mountain-terrain' ? 0.032 : 0.014;
    const speedWind = Math.min(0.03, (absSpeed / 60) * 0.028);
    const cabinScale = insideCabin ? 0.65 : 1.0;

    this.windFilter.frequency.setTargetAtTime(targetFreq, t, 0.2);
    this.windGain.gain.setTargetAtTime((baseGain + speedWind) * cabinScale, t, 0.15);

    const proximity = insideCabin ? 1.0 : Math.max(0, 1 - distanceToTrain / 75);
    const motorVol = absSpeed > 0.5 ? Math.min(0.048, (0.010 + (absSpeed / 60) * 0.036) * proximity) : 0;
    const basePitch = 95 + absSpeed * 9.5;
    this.motorOsc.frequency.setTargetAtTime(basePitch, t, 0.08);
    this.motorOsc2.frequency.setTargetAtTime(basePitch * 1.98, t, 0.08);
    this.motorGain.gain.setTargetAtTime(motorVol, t, 0.1);

    if (absSpeed > 4 && proximity > 0.2) {
      this.clackDist += (absSpeed * 0.44704) * dt;
      if (this.clackDist >= 18) {
        this.clackDist = 0;
        this.playRailClack(proximity * Math.min(1, absSpeed / 30));
      }
    }
  }

  playRailClack(intensity = 0.5) {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    [0, 0.11].forEach((offset) => {
      const t = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(115, t);
      osc.frequency.exponentialRampToValueAtTime(38, t + 0.055);
      g.gain.setValueAtTime(0.045 * intensity, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + 0.065);
    });
  }

  playFootstep(surface = 'stone', sprinting = false) {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const now = performance.now();
    if (now - this.lastStepAt < (sprinting ? 225 : 330)) return;
    this.lastStepAt = now;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    const startFreq = surface === 'wet' ? 260 : (surface === 'cabin' ? 145 : 190);
    osc.frequency.setValueAtTime(startFreq, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.055);
    g.gain.setValueAtTime(sprinting ? 0.042 : 0.028, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.065);
  }

  playHorn() {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const t = ctx.currentTime;
    [293.66, 369.99, 440.0].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      filt.type = 'lowpass';
      filt.frequency.value = 920;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(idx === 2 ? 0.020 : 0.036, t + 0.08);
      g.gain.setValueAtTime(idx === 2 ? 0.020 : 0.036, t + 0.55);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
      osc.connect(filt);
      filt.connect(g);
      g.connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + 1.0);
    });
  }

  playDoorSwing(entering = true) {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const t = ctx.currentTime;

    // 1. Crisp metallic brass latch click
    const latch = ctx.createOscillator();
    const lg = ctx.createGain();
    latch.type = 'triangle';
    latch.frequency.setValueAtTime(980, t);
    latch.frequency.exponentialRampToValueAtTime(240, t + 0.045);
    lg.gain.setValueAtTime(0.065, t);
    lg.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    latch.connect(lg);
    lg.connect(this.sfxBus);
    latch.start(t);
    latch.stop(t + 0.06);

    // 2. Soft air-whoosh as the double doors swing open
    const dur = 0.34;
    const bufLen = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const env = Math.sin((i / bufLen) * Math.PI);
      d[i] = (Math.random() * 2 - 1) * env;
    }
    const whoosh = ctx.createBufferSource();
    whoosh.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(entering ? 360 : 520, t + 0.05);
    filt.frequency.exponentialRampToValueAtTime(entering ? 680 : 280, t + 0.05 + dur);
    filt.Q.value = 1.4;
    const wg = ctx.createGain();
    wg.gain.setValueAtTime(0.05, t + 0.05);
    wg.gain.exponentialRampToValueAtTime(0.0005, t + 0.05 + dur);
    whoosh.connect(filt);
    filt.connect(wg);
    wg.connect(this.sfxBus);
    whoosh.start(t + 0.05);

    // 3. Subtle architectural brass entry bell chime on enter
    if (entering) {
      [783.99, 1046.5].forEach((f, idx) => {
        const bell = ctx.createOscillator();
        const bg = ctx.createGain();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(f, t + 0.14 + idx * 0.09);
        bg.gain.setValueAtTime(0.036, t + 0.14 + idx * 0.09);
        bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.14 + idx * 0.09 + 0.32);
        bell.connect(bg);
        bg.connect(this.sfxBus);
        bell.start(t + 0.14 + idx * 0.09);
        bell.stop(t + 0.14 + idx * 0.09 + 0.34);
      });
    }
  }

  playDoorChime(opening = true) {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const notes = opening ? [587.33, 783.99] : [783.99, 587.33, 440.0];
    notes.forEach((f, idx) => {
      const t = ctx.currentTime + idx * 0.14;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + 0.32);
    });
  }

  playValidatorBeep() {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.setValueAtTime(1318.5, t + 0.075);
    g.gain.setValueAtTime(0.042, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  playWhistle() {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const t = ctx.currentTime;
    [0, 0.24].forEach((off) => {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2650, t + off);
      lfo.frequency.value = 34;
      lfoG.gain.value = 140;
      lfo.connect(lfoG);
      lfoG.connect(osc.frequency);
      g.gain.setValueAtTime(0.001, t + off);
      g.gain.linearRampToValueAtTime(0.06, t + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.19);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t + off);
      lfo.start(t + off);
      osc.stop(t + off + 0.2);
      lfo.stop(t + off + 0.2);
    });
  }

  playPunch(blocked = false) {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = blocked ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(blocked ? 240 : 145, t);
    osc.frequency.exponentialRampToValueAtTime(blocked ? 90 : 32, t + 0.09);
    g.gain.setValueAtTime(blocked ? 0.055 : 0.095, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  playMetalClank() {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const t = ctx.currentTime;
    [320, 518, 790].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.72, t + 0.22);
      g.gain.setValueAtTime(0.036 / (idx + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  playBallBounce(intensity = 1.0) {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160 + intensity * 18, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.085);
    g.gain.setValueAtTime(0.068 * Math.min(1.25, intensity), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  playGreenRelease() {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const t = ctx.currentTime;
    [880, 1318.5, 1760].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + i * 0.032);
      g.gain.setValueAtTime(0.052, t + i * 0.032);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.032 + 0.28);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t + i * 0.032);
      osc.stop(t + i * 0.032 + 0.3);
    });
  }

  playShoeSqueak() {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2150, t);
    osc.frequency.exponentialRampToValueAtTime(3050, t + 0.045);
    osc.frequency.exponentialRampToValueAtTime(2400, t + 0.09);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.022, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  playCapybaraChirp() {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const t = ctx.currentTime;
    // Authentic real-life capybara gentle double chirp + warm happy purr!
    [0, 0.14].forEach((off, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 740 : 860, t + off);
      osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 1140 : 1280, t + off + 0.045);
      osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 640 : 720, t + off + 0.11);
      g.gain.setValueAtTime(0.001, t + off);
      g.gain.linearRampToValueAtTime(0.055, t + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.12);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t + off);
      osc.stop(t + off + 0.13);
    });
    const purr = ctx.createOscillator();
    const pg = ctx.createGain();
    purr.type = 'triangle';
    purr.frequency.setValueAtTime(98, t + 0.24);
    purr.frequency.linearRampToValueAtTime(84, t + 0.48);
    pg.gain.setValueAtTime(0.001, t + 0.24);
    pg.gain.linearRampToValueAtTime(0.032, t + 0.30);
    pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.50);
    purr.connect(pg);
    pg.connect(this.sfxBus);
    purr.start(t + 0.24);
    purr.stop(t + 0.52);
  }

  playBasketScore(swish = true) {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const t = ctx.currentTime;
    if (swish) {
      // Crisp filtered nylon net swish burst
      const bufLen = Math.floor(ctx.sampleRate * 0.22);
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(2600, t);
      filt.frequency.exponentialRampToValueAtTime(1100, t + 0.2);
      filt.Q.value = 1.6;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.11, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.21);
      noise.connect(filt);
      filt.connect(ng);
      ng.connect(this.sfxBus);
      noise.start(t);

      // Clean broadcast score chime
      [523.25, 659.25, 783.99].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t + 0.04 + i * 0.055);
        g.gain.setValueAtTime(0.055, t + 0.04 + i * 0.055);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04 + i * 0.055 + 0.24);
        osc.connect(g);
        g.connect(this.sfxBus);
        osc.start(t + 0.04 + i * 0.055);
        osc.stop(t + 0.04 + i * 0.055 + 0.26);
      });
    } else {
      // Metallic iron rim clank + double rattle
      [0, 0.09].forEach((off, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(idx === 0 ? 290 : 230, t + off);
        osc.frequency.exponentialRampToValueAtTime(92, t + off + 0.13);
        g.gain.setValueAtTime(idx === 0 ? 0.08 : 0.045, t + off);
        g.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.14);
        osc.connect(g);
        g.connect(this.sfxBus);
        osc.start(t + off);
        osc.stop(t + off + 0.15);
      });
    }
  }

  playElevatorRide() {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const t = ctx.currentTime;
    // Smooth electric traction elevator hum rising gently during floor travel
    const hum = ctx.createOscillator();
    const hg = ctx.createGain();
    hum.type = 'sine';
    hum.frequency.setValueAtTime(76, t);
    hum.frequency.linearRampToValueAtTime(118, t + 0.35);
    hum.frequency.linearRampToValueAtTime(88, t + 0.72);
    hg.gain.setValueAtTime(0.001, t);
    hg.gain.linearRampToValueAtTime(0.045, t + 0.12);
    hg.gain.exponentialRampToValueAtTime(0.0001, t + 0.76);
    hum.connect(hg);
    hg.connect(this.sfxBus);
    hum.start(t);
    hum.stop(t + 0.78);
    // Crisp luxury two-tone arrival DING-DONG chime!
    [
      { f: 1046.5, off: 0.56, dur: 0.42 },
      { f: 783.99, off: 0.72, dur: 0.52 }
    ].forEach((n) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.f, t + n.off);
      g.gain.setValueAtTime(0.001, t + n.off);
      g.gain.linearRampToValueAtTime(0.075, t + n.off + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + n.off + n.dur);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t + n.off);
      osc.stop(t + n.off + n.dur + 0.02);
    });
  }

  playServiceBell() {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const t = ctx.currentTime;
    [1568, 3136, 4220].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.07 / (i + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.72 / (i * 0.5 + 1));
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + 0.75);
    });
  }

  playFoghorn() {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const t = ctx.currentTime;
    [110, 164.8, 220].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = i === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.linearRampToValueAtTime(freq * 0.96, t + 1.35);
      filt.type = 'lowpass';
      filt.frequency.value = 380;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.055 / (i + 1), t + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.45);
      osc.connect(filt);
      filt.connect(g);
      g.connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + 1.5);
    });
  }

  playBowlingStrike() {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const t = ctx.currentTime;
    // Wooden lane roll rumble -> crisp hardwood pin crash!
    const roll = ctx.createOscillator();
    const rg = ctx.createGain();
    roll.type = 'triangle';
    roll.frequency.setValueAtTime(84, t);
    roll.frequency.linearRampToValueAtTime(112, t + 0.95);
    rg.gain.setValueAtTime(0.04, t);
    rg.gain.exponentialRampToValueAtTime(0.001, t + 1.0);
    roll.connect(rg);
    rg.connect(this.sfxBus);
    roll.start(t);
    roll.stop(t + 1.02);

    [0.98, 1.03, 1.09, 1.16].forEach((off, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(520 + idx * 140, t + off);
      osc.frequency.exponentialRampToValueAtTime(140, t + off + 0.12);
      g.gain.setValueAtTime(0.055, t + off);
      g.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.14);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t + off);
      osc.stop(t + off + 0.15);
    });
  }

  playSynthChord(kind = 'synth') {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const t = ctx.currentTime;
    const patterns = {
      jazz: [261.63, 329.63, 392.0, 493.88, 587.33],
      synth: [293.66, 369.99, 440.0, 554.37],
      arcade: [523.25, 659.25, 783.99, 1046.5],
      dj: [110.0, 220.0, 329.63, 440.0]
    };
    const notes = patterns[kind] || patterns.synth;
    notes.forEach((f, idx) => {
      const off = kind === 'arcade' ? idx * 0.07 : idx * 0.045;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = kind === 'arcade' ? 'square' : (kind === 'dj' ? 'sawtooth' : 'triangle');
      osc.frequency.setValueAtTime(f, t + off);
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = kind === 'dj' ? 920 : 1800;
      g.gain.setValueAtTime(0.001, t + off);
      g.gain.linearRampToValueAtTime(kind === 'arcade' ? 0.04 : 0.055, t + off + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + off + (kind === 'arcade' ? 0.14 : 0.55));
      osc.connect(filt);
      filt.connect(g);
      g.connect(this.sfxBus);
      osc.start(t + off);
      osc.stop(t + off + 0.6);
    });
  }

  playWaterSplash() {
    const ctx = this.ensure();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const t = ctx.currentTime;
    const bufLen = Math.floor(ctx.sampleRate * 0.35);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 1.4);
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(1400, t);
    filt.frequency.exponentialRampToValueAtTime(420, t + 0.32);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.09, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
    noise.connect(filt);
    filt.connect(g);
    g.connect(this.sfxBus);
    noise.start(t);
  }
}
