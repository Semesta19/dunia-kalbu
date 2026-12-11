/* ============================================================================
   DUNIA KALBU — Tiny Builders & Tiny Farm + Mobil Karimun Kotak Kuning
   Upgraded Edition:
   - Realistic Matte Gouache Storybook PNG Sprites (Vehicles, Buildings, Animals, Family)
   - 2.5D Multi-Layer Depth Parallax (inspired by banana3-25d-parallax)
   - Live2D-Style Organic Breathing, Sway & Spring Physics (inspired by langcore-live2d-studio)
   - Touch-first iPad Landscape & Portrait, zero timers/ads, calm parent bedtime ending
   ============================================================================ */

(() => {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. CANVAS & RESPONSIVE VIEWPORT SETUP
  // --------------------------------------------------------------------------
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const btnHome = document.getElementById('btnHome');
  const btnBedtime = document.getElementById('btnBedtime');
  const btnMute = document.getElementById('btnMute');
  const btnMusicVol = document.getElementById('btnMusicVol');
  const musicVolPanel = document.getElementById('musicVolPanel');
  const musicVolSlider = document.getElementById('musicVolSlider');
  const musicVolText = document.getElementById('musicVolText');
  const iconSoundOn = document.getElementById('iconSoundOn');
  const iconSoundOff = document.getElementById('iconSoundOff');
  const cheerBanner = document.getElementById('cheerBanner');

  let W = window.innerWidth;
  let H = window.innerHeight;
  let DPR = Math.min(window.devicePixelRatio || 1, 2.5);
  let isPortrait = H > W;

  function resizeCanvas() {
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2.5);
    isPortrait = H > W;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 120));
  resizeCanvas();

  // --------------------------------------------------------------------------
  // 2. 2.5D PARALLAX DEPTH CONTROLLER (banana3-25d-parallax inspired)
  // --------------------------------------------------------------------------
  const parallax = {
    targetX: 0,
    targetY: 0,
    x: 0,
    y: 0,
  };

  function updateParallax(dt) {
    // Gentle organic idle drift blended with pointer/touch position
    const driftX = Math.sin(time * 0.35) * 0.22;
    const driftY = Math.cos(time * 0.28) * 0.14;
    const goalX = clamp(parallax.targetX * 0.78 + driftX, -1, 1);
    const goalY = clamp(parallax.targetY * 0.78 + driftY, -1, 1);
    const k = Math.min(1, dt * 3.2);
    parallax.x = lerp(parallax.x, goalX, k);
    parallax.y = lerp(parallax.y, goalY, k);
  }

  function pxShift(depth) {
    return parallax.x * 26 * depth;
  }
  function pyShift(depth) {
    return parallax.y * 12 * depth;
  }

  // Subtle gouache paper grain pattern (offscreen cached for 60fps)
  const grainCanvas = document.createElement('canvas');
  grainCanvas.width = 128;
  grainCanvas.height = 128;
  const gctx = grainCanvas.getContext('2d');
  const gImg = gctx.createImageData(128, 128);
  for (let i = 0; i < gImg.data.length; i += 4) {
    const v = 225 + Math.floor(Math.random() * 30);
    gImg.data[i] = v;
    gImg.data[i + 1] = v - 4;
    gImg.data[i + 2] = v - 10;
    gImg.data[i + 3] = 16;
  }
  gctx.putImageData(gImg, 0, 0);
  const paperPattern = ctx.createPattern(grainCanvas, 'repeat');

  // --------------------------------------------------------------------------
  // 3. PALETTE & STORYBOOK HELPERS
  // --------------------------------------------------------------------------
  const INK = '#5C4332';
  const PAL = {
    skyTop: '#C9E6F2',
    skyMid: '#E3F2F6',
    skyWarm: '#FBF3E2',
    hillFar: '#B5CFA3',
    hillMid: '#96BD7D',
    hillNear: '#84AF6B',
    meadow: '#8AB670',
    soilLight: '#D8B994',
    soilDark: '#8D6240',
    sand: '#E8CFA2',
    road: '#9C9184',
    roadLine: '#F5EAD6',
    cream: '#FCF6EA',
    sun: '#F9D678',
    yellow: '#F5C94C',
    orange: '#E88F52',
    wood: '#B07D52',
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutBack(t) {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  // Remotion / Motlab inspired damped harmonic spring solver
  function makeSpring(val = 0) { return { v: val, vel: 0 }; }
  function stepSpring(sp, target, dt, stiffness = 170, damping = 16) {
    const force = (target - sp.v) * stiffness;
    sp.vel = (sp.vel + force * dt) * Math.exp(-damping * dt);
    sp.v += sp.vel * dt;
    return sp.v;
  }

  function lerpColor(hexA, hexB, t) {
    const a = parseInt(hexA.slice(1), 16);
    const b = parseInt(hexB.slice(1), 16);
    const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, t));
    const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, t));
    const bl = Math.round(lerp(a & 255, b & 255, t));
    return `rgb(${r},${g},${bl})`;
  }

  function roundRectPath(x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawPill(x, y, w, h, fill, stroke = INK, lw = 3) {
    roundRectPath(x, y, w, h, Math.min(w, h) / 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke && lw > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  }

  function drawCard(x, y, w, h, r, fill, stroke = 'rgba(92,67,50,0.22)', lw = 3.5) {
    ctx.save();
    ctx.shadowColor = 'rgba(92, 67, 50, 0.16)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 7;
    roundRectPath(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
    if (stroke && lw > 0) {
      roundRectPath(x, y, w, h, r);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  }

  // --------------------------------------------------------------------------
  // 4. REALISTIC STORYBOOK ASSET LOADER (All Personal, Vehicle, Building, Animal PNGs)
  // --------------------------------------------------------------------------
  const SPRITE_PATHS = {
    // Family & Karimun
    kalbuBuilder: 'assets/kalbu-builder.png',
    kalbuFarmer: 'assets/kalbu-farmer.png',
    kalbuCasual: 'assets/kalbu-casual.png',
    ayah: 'assets/ayah.png',
    ibu: 'assets/ibu.png',
    karimun: 'assets/karimun-side.png',
    kalbuBuilderHead: 'assets/kalbu-builder-head.png',
    kalbuFarmerHead: 'assets/kalbu-farmer-head.png',
    kalbuCasualHead: 'assets/kalbu-casual-head.png',
    ayahHead: 'assets/ayah-head.png',
    ibuHead: 'assets/ibu-head.png',
    // Construction Vehicles (Realistic Gouache PNGs + Articulated Motion Parts)
    excavator: 'assets/excavator.png',
    excavatorBody: 'assets/excavator-body.png',
    excavatorArm: 'assets/excavator-arm.png',
    bulldozer: 'assets/bulldozer.png',
    mixer: 'assets/mixer.png',
    dumpTruck: 'assets/dump-truck.png',
    dumpChassis: 'assets/dump-chassis.png',
    dumpBed: 'assets/dump-bed.png',
    // Farm Vehicles & Buildings (Realistic Gouache PNGs)
    tractor: 'assets/tractor.png',
    waterTruck: 'assets/water-truck.png',
    barn: 'assets/barn.png',
    farmStand: 'assets/farm-stand.png',
    garage: 'assets/garage.png',
    // 7 Farm & Barnyard Animals + Roadside Friends (Realistic Gouache PNGs)
    cow: 'assets/cow.png',
    goat: 'assets/goat.png',
    cat: 'assets/cat.png',
    chicken: 'assets/chicken.png',
    duck: 'assets/duck.png',
    sheep: 'assets/sheep.png',
    horse: 'assets/horse.png',
    ambulance: 'assets/ambulance.png',
    monkey: 'assets/monkey.png',
    elephant: 'assets/elephant.png',
    bird: 'assets/bird.png',
    // 2.5D Parallax Scenic Backdrop
    bgValley: 'assets/bg-valley.jpg',
    // Realistic Sand, Soil, Concrete & Container Assets (Nano Watercolor/Ink PNGs)
    fullPile: 'assets/full_pile.png',
    halfScoopedPile: 'assets/half_scooped_pile.png',
    flattenedSand: 'assets/flattened_sand.png',
    plowedSoilRow: 'assets/plowed_soil_row.png',
    containerEmpty: 'assets/container_empty.png',
    containerSand: 'assets/container_sand.png',
    containerConcrete: 'assets/container_concrete.png',
    animalTrough: 'assets/animal_trough.png',
    bulldozerPushSand: 'assets/bulldozer_push_sand.png',
    excavatorScoopSand: 'assets/excavator_scoop_sand.png',
    wetConcretePour: 'assets/wet_concrete_pour.png',
    farmPlanterSprouts: 'assets/farm_planter_sprouts.png',
    dumptruckSandLoad: 'assets/dumptruck_sand_load.png',
    tractorSoilLoad: 'assets/tractor_soil_load.png',
    // Painted Watercolor Terrain, Furrows & Village Foliage
    groundSoil: 'assets/terrain/ground_soil.jpg',
    groundGrass: 'assets/terrain/ground_grass.jpg',
    groundRoad: 'assets/terrain/ground_road.jpg',
    groundCourtyard: 'assets/terrain/ground_courtyard.jpg',
    plowedFurrow: 'assets/terrain/plowed_furrow.png',
    sproutFurrow: 'assets/terrain/sprout_furrow.png',
    ripeCropFurrow: 'assets/terrain/ripe_crop_furrow.png',
    harvestCrate: 'assets/terrain/harvest_crate.png',
    tree1: 'assets/terrain/tree_1.png',
    tree2: 'assets/terrain/tree_2.png',
    bush1: 'assets/terrain/bush_1.png',
    pond: 'assets/terrain/pond.png',
    // Storybook UI & Gameplay Icons (NO flat emojis or vector glyphs)
    iconBajak: 'assets/icons/icon_bajak.png',
    iconTanam: 'assets/icons/icon_tanam.png',
    iconSiram: 'assets/icons/icon_siram.png',
    iconPanen: 'assets/icons/icon_panen.png',
    iconHorn: 'assets/icons/icon_horn.png',
    iconJalan: 'assets/icons/icon_jalan.png',
    iconCuci: 'assets/icons/icon_cuci.png',
    iconLap: 'assets/icons/icon_lap.png',
    iconRumput: 'assets/icons/icon_rumput.png',
    iconBiji: 'assets/icons/icon_biji.png',
    iconAir: 'assets/icons/icon_air.png',
  };

  const sprites = {};
  for (const [key, src] of Object.entries(SPRITE_PATHS)) {
    const img = new Image();
    img.src = src;
    sprites[key] = img;
  }

  function hasSprite(key) {
    const img = sprites[key];
    return !!(img && img.complete && img.naturalWidth > 0);
  }

  // Seamless painterly watercolor ground/road terrain band renderer (zero flat rectangles!)
  function drawTerrainBand(key, y, h, scrollX = 0, nightMix = 0) {
    if (!hasSprite(key)) return;
    const img = sprites[key];
    const tileW = Math.max(W * 0.65, img.naturalWidth * (h / img.naturalHeight));
    const offset = ((scrollX % tileW) + tileW) % tileW;
    ctx.save();
    for (let x = -offset; x < W + tileW; x += tileW) {
      ctx.drawImage(img, x, y, tileW + 1, h);
    }
    if (nightMix > 0.02) {
      ctx.fillStyle = `rgba(34, 40, 68, ${nightMix * 0.62})`;
      ctx.fillRect(0, y, W, h);
    }
    ctx.restore();
  }

  // Live2D-style organic sprite renderer (breathing squash-and-stretch + pivot sway + ground shadow)
  function drawLivingSprite(key, cx, bottomY, targetH, opts = {}) {
    if (!hasSprite(key)) return null;
    const img = sprites[key];
    const aspect = img.naturalWidth / img.naturalHeight;
    const h = targetH;
    const w = h * aspect;

    const phase = opts.phase || cx * 0.015;
    const breathAmp = opts.breath !== undefined ? opts.breath : 0.018;
    const breath = Math.sin(time * 2.4 + phase) * breathAmp;
    const scaleX = (opts.scaleX || 1) * (1 - breath * 0.65) * (opts.flipX ? -1 : 1);
    const scaleY = (opts.scaleY || 1) * (1 + breath);
    const rot = (opts.rot || 0) + (opts.sway ? Math.sin(time * 2.0 + phase) * opts.sway : 0);

    // Soft ambient contact shadow
    if (opts.shadow !== false) {
      ctx.save();
      ctx.fillStyle = 'rgba(72, 52, 38, 0.18)';
      ctx.beginPath();
      ctx.ellipse(cx, bottomY - 3, w * 0.36, Math.max(5, h * 0.055), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(cx, bottomY);
    if (rot) ctx.rotate(rot);
    ctx.scale(scaleX, scaleY);
    if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
    ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.restore();

    return { x: cx - w / 2, y: bottomY - h, w, h };
  }

  function drawSpriteCentered(key, cx, cy, targetW, targetH, opts = {}) {
    if (!hasSprite(key)) return;
    const img = sprites[key];
    const aspect = img.naturalWidth / img.naturalHeight;
    let w = targetW, h = targetH;
    if (w && !h) h = w / aspect;
    else if (h && !w) w = h * aspect;
    else {
      const s = Math.min(w / img.naturalWidth, h / img.naturalHeight);
      w = img.naturalWidth * s;
      h = img.naturalHeight * s;
    }
    ctx.save();
    ctx.translate(cx, cy);
    if (opts.flipX) ctx.scale(-1, 1);
    if (opts.rot) ctx.rotate(opts.rot);
    if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 5. DECLARATIVE WEB AUDIO MIXER
  //    Sounds are built offline by tools/build_audio.py (numpy synthesis for
  //    engines/machines/ambience + auto-editor & FFmpeg for the family's
  //    recordings). Remotion-style: every frame each scene *declares* which
  //    loops should play (want()); the mixer reconciles — fades loops in/out,
  //    ramps engine RPM via playbackRate, stereo-pans vehicles by screen
  //    position, ducks music under animal voices, and limits everything through
  //    a compressor so it stays gentle for little ears.
  // --------------------------------------------------------------------------
  const BUS_LEVELS = { music: 0.30, amb: 0.8, vehicle: 0.75, sfx: 0.9, voice: 1.0 };

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.unlocked = false;
      this.manifest = null;
      this.buffers = {};
      this.voices = {};
      this.desired = {};
      this.touched = new Set();
      this.lastShot = {};
      this.bus = {};
      const savedVol = Number(localStorage.getItem('kalbu_music_vol'));
      this.musicVol = Number.isFinite(savedVol) && localStorage.getItem('kalbu_music_vol') !== null ? clamp(savedVol, 0, 1) : 0.30;
      BUS_LEVELS.music = this.musicVol;
    }

    unlock() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!this.ctx && AC) {
        const c = (this.ctx = new AC());
        this.comp = c.createDynamicsCompressor();
        this.comp.threshold.value = -16;
        this.comp.knee.value = 12;
        this.comp.ratio.value = 6;
        this.comp.attack.value = 0.004;
        this.comp.release.value = 0.25;
        this.master = c.createGain();
        this.master.gain.value = this.muted ? 0 : 0.9;
        this.master.connect(this.comp);
        this.comp.connect(c.destination);
        for (const [k, v] of Object.entries(BUS_LEVELS)) {
          const g = c.createGain();
          g.gain.value = v;
          g.connect(this.master);
          this.bus[k] = g;
        }
        // iOS unlock: play a 1-sample silent buffer inside the user gesture
        const b = c.createBuffer(1, 1, 22050);
        const s = c.createBufferSource();
        s.buffer = b;
        s.connect(c.destination);
        s.start(0);
        this.load();
        document.addEventListener('visibilitychange', () => {
          if (!this.ctx) return;
          if (document.hidden) this.ctx.suspend().catch(() => {});
          else if (this.unlocked) this.ctx.resume().catch(() => {});
        });
      }
      if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
      this.unlocked = true;
    }

    async load() {
      try {
        const res = await fetch('assets/audio/audio-manifest.json?v=6', { cache: 'no-cache' });
        this.manifest = await res.json();
      } catch (e) {
        console.warn('Audio manifest unavailable — open via http:// for full sound.', e);
        return;
      }
      for (const [name, info] of Object.entries(this.manifest.sounds)) {
        fetch(info.file)
          .then(r => r.arrayBuffer())
          .then(ab => new Promise((res, rej) => this.ctx.decodeAudioData(ab, res, rej)))
          .then(buf => { this.buffers[name] = buf; })
          .catch(() => {});
      }
    }

    has(name) { return !!this.buffers[name]; }

    toggleMute() {
      this.muted = !this.muted;
      iconSoundOn.classList.toggle('hidden', this.muted);
      iconSoundOff.classList.toggle('hidden', !this.muted);
      if (this.master) {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.9, now, 0.08);
      }
    }

    setMusicVolume(v) {
      this.musicVol = clamp(v, 0, 1);
      BUS_LEVELS.music = this.musicVol;
      try { localStorage.setItem('kalbu_music_vol', String(this.musicVol)); } catch (_) {}
      if (this.bus.music && this.ctx) {
        this.bus.music.gain.setTargetAtTime(this.musicVol, this.ctx.currentTime, 0.06);
      }
    }

    // ---- Declarative loops (called every frame) ----
    frameBegin() { this.touched.clear(); }

    want(id, name, opts = {}) {
      if (!name) return;
      this.touched.add(id);
      this.desired[id] = {
        name,
        gain: opts.gain !== undefined ? opts.gain : 1,
        rate: opts.rate || 1,
        pan: opts.pan || 0,
        bus: opts.bus || 'amb',
        fade: opts.fade || 0.8,
      };
    }

    frameEnd() {
      for (const id of Object.keys(this.desired)) {
        if (!this.touched.has(id)) delete this.desired[id];
      }
      if (!this.ctx || !this.unlocked || !this.manifest) return;
      const now = this.ctx.currentTime;
      for (const [id, v] of Object.entries(this.voices)) {
        const d = this.desired[id];
        if (!d || d.name !== v.name) {
          this.fadeStop(v, d ? 0.5 : 0.9);
          delete this.voices[id];
        }
      }
      for (const [id, d] of Object.entries(this.desired)) {
        const v = this.voices[id];
        if (!v) {
          if (this.buffers[d.name]) this.voices[id] = this.startLoop(d);
          continue;
        }
        if (Math.abs(v.gain - d.gain) > 0.01) {
          v.g.gain.setTargetAtTime(d.gain, now, 0.12);
          v.gain = d.gain;
        }
        if (Math.abs(v.rate - d.rate) > 0.005) {
          v.src.playbackRate.setTargetAtTime(d.rate, now, 0.18);
          v.rate = d.rate;
        }
        if (v.panner && Math.abs(v.pan - d.pan) > 0.02) {
          v.panner.pan.setTargetAtTime(d.pan, now, 0.1);
          v.pan = d.pan;
        }
      }
    }

    route(node, pan, bus) {
      const c = this.ctx;
      const dest = this.bus[bus] || this.bus.sfx;
      if (c.createStereoPanner) {
        const panner = c.createStereoPanner();
        panner.pan.value = clamp(pan, -1, 1);
        node.connect(panner);
        panner.connect(dest);
        return panner;
      }
      node.connect(dest);
      return null;
    }

    startLoop(d) {
      const c = this.ctx;
      const buf = this.buffers[d.name];
      const info = this.manifest.sounds[d.name] || {};
      const pad = this.manifest.pad || 0;
      const src = c.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      if (info.loopLen) {
        src.loopStart = pad;
        src.loopEnd = Math.min(buf.duration, pad + info.loopLen);
      }
      src.playbackRate.value = d.rate;
      const g = c.createGain();
      g.gain.value = 0;
      src.connect(g);
      const panner = this.route(g, d.pan, d.bus);
      const offset = info.loopLen ? (d.name === 'music_kks' ? pad : pad + Math.random() * info.loopLen * 0.9) : 0;
      src.start(0, offset);
      g.gain.setTargetAtTime(d.gain, c.currentTime, d.fade / 3);
      return { name: d.name, src, g, panner, gain: d.gain, rate: d.rate, pan: d.pan };
    }

    fadeStop(v, t) {
      const now = this.ctx.currentTime;
      try {
        v.g.gain.cancelScheduledValues(now);
        v.g.gain.setValueAtTime(v.g.gain.value, now);
        v.g.gain.linearRampToValueAtTime(0.0001, now + t);
        v.src.stop(now + t + 0.05);
      } catch (_) {}
    }

    // ---- One-shots (returns a handle for live doppler/pan control) ----
    shot(name, opts = {}) {
      if (!this.ctx || !this.unlocked || this.muted) return null;
      const buf = this.buffers[name];
      if (!buf) return null;
      const now = this.ctx.currentTime;
      const throttle = opts.throttle !== undefined ? opts.throttle : 0.08;
      if (this.lastShot[name] && now - this.lastShot[name] < throttle) return { throttled: true };
      this.lastShot[name] = now;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = opts.rate || 1;
      const g = this.ctx.createGain();
      g.gain.value = opts.gain !== undefined ? opts.gain : 1;
      src.connect(g);
      const panner = this.route(g, opts.pan || 0, opts.bus || 'sfx');
      src.start(now + (opts.delay || 0));
      if (opts.duck) this.duck(buf.duration / (opts.rate || 1));
      return { src, g, panner };
    }

    duck(dur) {
      const now = this.ctx.currentTime;
      for (const k of ['music', 'amb', 'vehicle']) {
        const p = this.bus[k].gain;
        p.cancelScheduledValues(now);
        p.setTargetAtTime(BUS_LEVELS[k] * (k === 'vehicle' ? 0.25 : 0.4), now, 0.05);
        p.setTargetAtTime(BUS_LEVELS[k], now + dur, 0.35);
      }
    }

    // ---- Gentle synthesized UI tones (always available, even offline) ----
    tone(freq, dur = 0.22, type = 'sine', vol = 0.14, delay = 0, freqEnd = null, pan = 0) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, now + dur);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      this.route(gain, pan, 'sfx');
      osc.start(now);
      osc.stop(now + dur + 0.03);
    }

    noiseBurst(dur = 0.28, fc = 1100, vol = 0.14) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const n = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * 0.25;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = fc;
      filter.Q.value = 1.4;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(filter);
      filter.connect(gain);
      this.route(gain, 0, 'sfx');
      src.start(now);
    }

    playTap() { this.tone(440, 0.1, 'sine', 0.1, 0, 560); }
    playPop() { this.tone(360, 0.11, 'sine', 0.14, 0, 680); }
    playBubble() {
      const f = 520 + Math.random() * 340;
      this.tone(f, 0.12, 'sine', 0.12, 0, f * 1.45);
    }
    playWater() { this.noiseBurst(0.28, 1100, 0.14); }
    playChirp(pan = 0) {
      [0, 0.09, 0.2].forEach((d, i) => this.tone(3000 + i * 300, 0.07, 'sine', 0.07, d, 4600 + i * 200, pan));
    }
    playSparkle() {
      [1318.5, 1568, 2093].forEach((n, i) => this.tone(n, 0.3, 'sine', 0.07, i * 0.07));
    }
    playWhoosh() {
      if (!this.shot('whoosh', { gain: 0.9 })) this.tone(300, 0.3, 'sine', 0.05, 0, 900);
    }
    playRumble(dur = 0.34, baseFreq = 110) {
      // Only used as a fallback when engine recordings are unavailable
      if (this.has('eng_truck')) return;
      this.tone(baseFreq, dur, 'triangle', 0.12, 0, baseFreq * 0.85);
    }
    playHorn(pan = 0, name = 'horn_karimun') {
      if (this.shot(name, { pan, bus: 'vehicle', throttle: 0.3 })) return;
      this.tone(420, 0.16, 'triangle', 0.16, 0);
      this.tone(525, 0.16, 'triangle', 0.12, 0);
      this.tone(420, 0.2, 'triangle', 0.16, 0.22);
      this.tone(525, 0.2, 'triangle', 0.12, 0.22);
    }
    playCheer() {
      if (this.shot('yey', { bus: 'voice', duck: true, gain: 1.25, throttle: 0.4 })) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
        this.tone(n, 0.34, 'sine', 0.13, i * 0.1);
        this.tone(n * 2, 0.18, 'sine', 0.04, i * 0.1);
      });
    }
    playLullaby() {
      if (this.has('music_night')) return; // music loop handles bedtime
      [392, 440, 392, 329.6, 392, 329.6, 261.6].forEach((n, i) => this.tone(n, 0.65, 'sine', 0.09, i * 0.42));
    }
    playSample(key, _maxDuration, volume = 0.8) {
      const map = { car: 'mobil' };
      return !!this.shot(map[key] || key, { gain: volume, bus: 'vehicle' });
    }
    setAmbience() { /* replaced by declarative scene audio (declareSceneAudio) */ }

    playAnimal(id, pan = 0) {
      const map = {
        cow: ['sapi', 1], goat: ['kambing', 1], cat: ['kucing', 1], chicken: ['ayam', 1],
        duck: ['bebek', 1], elephant: ['gajah', 1], monkey: ['monyet', 1], sheep: ['kambing', 0.78],
      };
      const m = map[id];
      if (m && this.shot(m[0], { rate: m[1], pan, bus: 'voice', duck: true, throttle: 0.4 })) return true;
      if (id === 'duck') {
        this.tone(640, 0.13, 'sawtooth', 0.06, 0, 480, pan);
        this.tone(620, 0.15, 'sawtooth', 0.06, 0.18, 460, pan);
        return true;
      }
      if (id === 'sheep') {
        this.tone(360, 0.42, 'triangle', 0.11, 0, 320, pan);
        this.tone(375, 0.38, 'sine', 0.07, 0.05, 330, pan);
        return true;
      }
      if (id === 'horse') {
        this.tone(580, 0.14, 'triangle', 0.09, 0, 740, pan);
        this.tone(720, 0.28, 'triangle', 0.09, 0.14, 420, pan);
        this.noiseBurst(0.35, 700, 0.06);
        return true;
      }
      return false;
    }
  }

  const sfx = new AudioEngine();
  const audio = sfx;
  const panOf = (x) => clamp((x / W) * 2 - 1, -1, 1) * 0.75;

  // --------------------------------------------------------------------------
  // 6. PARTICLES & FAMILY CELEBRATION
  // --------------------------------------------------------------------------
  const particles = [];
  const celebration = { active: false, timer: 0, who: 'both', text: 'Hebat, Kalbu! ✨' };
  let cheerTimeout = null;

  function showCheer(text, who = 'both') {
    celebration.active = true;
    celebration.timer = 3.2;
    celebration.who = who;
    celebration.text = text;
    sfx.playCheer();

    cheerBanner.textContent = text;
    cheerBanner.classList.remove('hidden');
    clearTimeout(cheerTimeout);
    cheerTimeout = setTimeout(() => cheerBanner.classList.add('hidden'), 3000);

    for (let i = 0; i < 18; i++) {
      particles.push({
        type: i % 3 === 0 ? 'heart' : 'star',
        x: W * (0.2 + Math.random() * 0.6),
        y: H * (0.55 + Math.random() * 0.25),
        vx: (Math.random() - 0.5) * 70,
        vy: -90 - Math.random() * 90,
        size: 14 + Math.random() * 14,
        color: ['#F6CE66', '#EE9B76', '#9BC58C', '#8CBCE0', '#E89EB0'][i % 5],
        life: 1.8 + Math.random() * 0.9,
        maxLife: 2.5,
        rot: Math.random() * Math.PI * 2,
      });
    }
  }

  function spawnBurst(x, y, type = 'star', count = 6, color = '#F6CE66') {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 40 + Math.random() * 65;
      particles.push({
        type, x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        size: type === 'bubble' ? 14 + Math.random() * 16 : 10 + Math.random() * 10,
        color,
        life: 0.9 + Math.random() * 0.6,
        maxLife: 1.5,
        rot: Math.random() * Math.PI * 2,
      });
    }
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 'dirt' || p.type === 'water' || p.type === 'sand') p.vy += 260 * dt;
      else if (p.type === 'dust') { p.vy -= 16 * dt; p.vx *= 0.96; p.size += 12 * dt; }
      else if (p.type === 'bubble') { p.vy -= 18 * dt; p.x += Math.sin(time * 4 + i) * 18 * dt; }
      else p.vy += 24 * dt;
      p.rot += dt * 1.4;
    }
    if (celebration.active) {
      celebration.timer -= dt;
      if (celebration.timer <= 0) celebration.active = false;
    }
  }

  function drawStar(x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
  }

  function drawHeart(x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, r * 0.35);
    ctx.bezierCurveTo(-r, -r * 0.35, -r * 0.55, -r * 1.05, 0, -r * 0.42);
    ctx.bezierCurveTo(r * 0.55, -r * 1.05, r, -r * 0.35, 0, r * 0.35);
    ctx.fillStyle = color; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
  }

  function drawParticles() {
    for (const p of particles) {
      const a = clamp(p.life / Math.min(p.maxLife, 0.8), 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      if (p.type === 'star') {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        drawStar(0, 0, p.size * 0.65, p.color);
      } else if (p.type === 'heart') {
        drawHeart(p.x, p.y, p.size * 0.7, p.color);
      } else if (p.type === 'bubble') {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(220, 245, 255, 0.7)'; ctx.fill();
        ctx.strokeStyle = 'rgba(130, 195, 225, 0.9)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(p.x - p.size * 0.2, p.y - p.size * 0.2, p.size * 0.18, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
      } else if (p.type === 'water') {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.4, 0, Math.PI * 2);
        ctx.fillStyle = '#7DC4E8'; ctx.fill();
      } else if (p.type === 'note') {
        ctx.fillStyle = p.color;
        ctx.font = `bold ${Math.round(p.size * 1.4)}px sans-serif`;
        ctx.fillText('♪', p.x, p.y);
      } else if (p.type === 'dust') {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(232, 212, 176, 0.45)'; ctx.fill();
      } else if (p.type === 'sand') {
        ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size * 0.34, p.size * 0.24, p.rot, 0, Math.PI * 2);
        ctx.fillStyle = p.color; ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = p.color; ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawCelebrationFamily() {
    if (!celebration.active) return;
    const t = clamp((3.2 - celebration.timer) / 0.35, 0, 1);
    const out = clamp(celebration.timer / 0.35, 0, 1);
    const pop = easeOutBack(t) * out;
    const bob = Math.sin(time * 7) * 6;
    const charH = Math.min(H * 0.29, 210);
    const baseY = H - 10 + (1 - pop) * 140;

    if ((celebration.who === 'ayah' || celebration.who === 'both' || scene === 'farm') && scene !== 'construction') {
      drawLivingSprite('ayah', W * 0.14, baseY + bob, charH, { sway: 0.04, shadow: false });
    }
    if ((celebration.who === 'ibu' || celebration.who === 'both' || scene === 'construction') && scene !== 'farm') {
      drawLivingSprite('ibu', W * 0.86, baseY - bob, charH, { sway: -0.04, shadow: false });
    }
  }

  // --------------------------------------------------------------------------
  // 7. 2.5D PARALLAX SCENIC BACKDROP & REALISTIC SPRITE RENDERERS
  // --------------------------------------------------------------------------
  let time = 0;

  function draw25DBackdrop(groundY, nightMix = 0) {
    // Layer 0: Painterly 2.5D landscape photo/illustration if loaded, else rich multi-layer gouache sky
    if (hasSprite('bgValley') && nightMix < 0.95) {
      const img = sprites.bgValley;
      const scale = Math.max((W + 64) / img.naturalWidth, (groundY + 70) / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (W - dw) / 2 + pxShift(0.35);
      const dy = (groundY - dh) * 0.45 + pyShift(0.25);
      ctx.drawImage(img, dx, dy, dw, dh);
      if (nightMix > 0.02) {
        ctx.fillStyle = `rgba(34, 42, 74, ${nightMix * 0.78})`;
        ctx.fillRect(0, 0, W, H);
      }
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, H * 0.75);
      if (nightMix <= 0.01) {
        grad.addColorStop(0, PAL.skyTop);
        grad.addColorStop(0.58, PAL.skyMid);
        grad.addColorStop(1, PAL.skyWarm);
      } else {
        grad.addColorStop(0, lerpColor('#C9E6F2', '#263154', nightMix));
        grad.addColorStop(0.6, lerpColor('#E3F2F6', '#444970', nightMix));
        grad.addColorStop(1, lerpColor('#FBF3E2', '#8B6D7C', nightMix));
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Far misty mountains (depth 0.18)
      const oxFar = pxShift(0.18), oyFar = pyShift(0.15);
      ctx.fillStyle = lerpColor('#B9D2BE', '#3A4660', nightMix);
      ctx.beginPath();
      ctx.moveTo(-50 + oxFar, groundY);
      ctx.quadraticCurveTo(W * 0.18 + oxFar, groundY - H * 0.24 + oyFar, W * 0.42 + oxFar, groundY - H * 0.08 + oyFar);
      ctx.quadraticCurveTo(W * 0.72 + oxFar, groundY - H * 0.28 + oyFar, W + 60 + oxFar, groundY - H * 0.06 + oyFar);
      ctx.lineTo(W + 60, H); ctx.lineTo(-60, H); ctx.closePath();
      ctx.fill();

      // Midground sunlit terraced hills (depth 0.38)
      const oxMid = pxShift(0.38), oyMid = pyShift(0.26);
      ctx.fillStyle = lerpColor(PAL.hillFar, '#455B50', nightMix);
      ctx.beginPath();
      ctx.moveTo(-60 + oxMid, groundY + 4);
      ctx.quadraticCurveTo(W * 0.25 + oxMid, groundY - H * 0.15 + oyMid, W * 0.54 + oxMid, groundY - H * 0.03 + oyMid);
      ctx.quadraticCurveTo(W * 0.82 + oxMid, groundY - H * 0.16 + oyMid, W + 60 + oxMid, groundY - H * 0.02 + oyMid);
      ctx.lineTo(W + 60, H); ctx.lineTo(-60, H); ctx.closePath();
      ctx.fill();

      // Near lush ridge (depth 0.62)
      const oxNear = pxShift(0.62), oyNear = pyShift(0.36);
      ctx.fillStyle = lerpColor(PAL.hillMid, '#374B3E', nightMix);
      ctx.beginPath();
      ctx.moveTo(-60 + oxNear, groundY + 14);
      ctx.quadraticCurveTo(W * 0.32 + oxNear, groundY - H * 0.05 + oyNear, W * 0.64 + oxNear, groundY + 10 + oyNear);
      ctx.quadraticCurveTo(W * 0.88 + oxNear, groundY - H * 0.06 + oyNear, W + 60 + oxNear, groundY + 6 + oyNear);
      ctx.lineTo(W + 60, H); ctx.lineTo(-60, H); ctx.closePath();
      ctx.fill();
    }

    // Sun or Moon + Twinkling Stars (depth 0.12)
    const sunX = W * 0.84 + pxShift(0.12);
    const sunY = H * 0.15 + pyShift(0.12);
    const sunR = Math.min(W, H) * 0.058;
    if (nightMix < 0.5) {
      ctx.save();
      ctx.globalAlpha = 1 - nightMix * 2;
      const sg = ctx.createRadialGradient(sunX, sunY, sunR * 0.4, sunX, sunY, sunR * 2.2);
      sg.addColorStop(0, 'rgba(255, 232, 150, 0.55)');
      sg.addColorStop(1, 'rgba(255, 232, 150, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sunX, sunY, sunR * 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fillStyle = PAL.sun; ctx.fill();
      ctx.restore();
    } else {
      const mAlpha = (nightMix - 0.5) * 2;
      ctx.save();
      for (let i = 0; i < 26; i++) {
        const sx = ((i * 197) % 100) / 100 * W + pxShift(0.08);
        const sy = ((i * 83) % 45) / 100 * H + 18;
        const tw = 0.45 + 0.55 * Math.sin(time * 2.2 + i);
        ctx.globalAlpha = mAlpha * tw;
        ctx.beginPath(); ctx.arc(sx, sy, 2 + (i % 3), 0, Math.PI * 2);
        ctx.fillStyle = '#FFF4C2'; ctx.fill();
      }
      ctx.globalAlpha = mAlpha;
      ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fillStyle = '#FCE694'; ctx.fill();
      ctx.beginPath(); ctx.arc(sunX + sunR * 0.38, sunY - sunR * 0.14, sunR * 0.82, 0, Math.PI * 2);
      ctx.fillStyle = '#323D63'; ctx.fill();
      ctx.restore();
    }

    // Soft layered clouds drifting with 2.5D parallax (depth 0.28)
    ctx.save();
    ctx.globalAlpha = lerp(0.82, 0.18, nightMix);
    for (let i = 0; i < 4; i++) {
      const cx = (((time * (7 + i * 2.5) + i * W * 0.29) % (W + 220)) - 110) + pxShift(0.28);
      const cy = H * (0.10 + (i % 2) * 0.08) + pyShift(0.2);
      const s = 22 + (i % 3) * 8;
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath();
      ctx.arc(cx, cy, s, 0, Math.PI * 2);
      ctx.arc(cx + s * 0.9, cy - s * 0.2, s * 0.85, 0, Math.PI * 2);
      ctx.arc(cx + s * 1.75, cy + s * 0.05, s * 0.75, 0, Math.PI * 2);
      ctx.arc(cx - s * 0.8, cy + s * 0.1, s * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Draw the custom Yellow Karimun Kotak with Family inside + spinning wheels
  function drawKarimun(cx, bottomY, width, wheelAngle = 0, opts = {}) {
    const img = sprites.karimun;
    const aspect = (img && img.naturalWidth) ? img.naturalWidth / img.naturalHeight : 1.87;
    const w = width;
    const h = w / aspect;
    const x = cx - w / 2;
    const y = bottomY - h + (opts.bounce || 0);

    ctx.save();
    ctx.fillStyle = 'rgba(72, 52, 38, 0.2)';
    ctx.beginPath();
    ctx.ellipse(cx, bottomY - 4, w * 0.44, h * 0.075, 0, 0, Math.PI * 2);
    ctx.fill();

    if (hasSprite('karimun')) ctx.drawImage(img, x, y, w, h);

    if (opts.withFamily !== false) {
      ctx.save();
      roundRectPath(x + w * 0.22, y + h * 0.14, w * 0.18, h * 0.24, 8);
      ctx.clip();
      drawSpriteCentered('ibuHead', x + w * 0.275, y + h * 0.285, w * 0.095, h * 0.21);
      drawSpriteCentered('kalbuCasualHead', x + w * 0.352, y + h * 0.315, w * 0.088, h * 0.18);
      ctx.fillStyle = 'rgba(215, 240, 250, 0.22)';
      ctx.fillRect(x + w * 0.21, y + h * 0.13, w * 0.2, h * 0.26);
      ctx.restore();

      ctx.save();
      roundRectPath(x + w * 0.455, y + h * 0.14, w * 0.21, h * 0.24, 8);
      ctx.clip();
      drawSpriteCentered('ayahHead', x + w * 0.55, y + h * 0.28, w * 0.105, h * 0.22);
      ctx.fillStyle = 'rgba(215, 240, 250, 0.22)';
      ctx.fillRect(x + w * 0.45, y + h * 0.13, w * 0.22, h * 0.26);
      ctx.restore();
    }

    const wheelR = h * 0.105;
    [{ wx: x + w * 0.145, wy: y + h * 0.83 }, { wx: x + w * 0.833, wy: y + h * 0.83 }].forEach(wh => {
      ctx.save();
      ctx.translate(wh.wx, wh.wy);
      ctx.rotate(wheelAngle);
      ctx.beginPath(); ctx.arc(0, 0, wheelR, 0, Math.PI * 2);
      ctx.fillStyle = '#E5E1D8'; ctx.fill();
      ctx.strokeStyle = '#6E665C'; ctx.lineWidth = 2; ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * wheelR * 0.88, Math.sin(a) * wheelR * 0.88);
        ctx.strokeStyle = '#8C8479'; ctx.lineWidth = 1.6; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, 0, wheelR * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = '#5C4332'; ctx.fill();
      ctx.restore();
    });

    if (opts.headlightAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = opts.headlightAlpha;
      const hx = x + w * 0.96, hy = y + h * 0.62;
      const hg = ctx.createRadialGradient(hx, hy, 4, hx + w * 0.22, hy + 10, w * 0.35);
      hg.addColorStop(0, 'rgba(255, 240, 170, 0.85)');
      hg.addColorStop(1, 'rgba(255, 240, 170, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.moveTo(hx, hy - 12); ctx.lineTo(hx + w * 0.45, hy - 35);
      ctx.lineTo(hx + w * 0.45, hy + 55); ctx.lineTo(hx, hy + 18);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    ctx.restore();
    return { x, y, w, h };
  }

  // Realistic Vehicle Sprites with Articulated Motion Graphics & Kalbu in the cab!
  function drawRealisticVehicle(key, cx, bottomY, targetH, opts = {}) {
    const working = !!opts.working;
    const vibY = working ? Math.sin(time * 28) * 1.8 : Math.sin(time * 3) * 0.6;
    const tilt = opts.tilt || 0;

    // 1. ARTICULATED EXCAVATOR: Grounded tracks/cab + swinging hydraulic boom & bucket!
    if (key === 'excavator' && hasSprite('excavatorBody') && hasSprite('excavatorArm')) {
      const rect = drawLivingSprite('excavatorBody', cx, bottomY + vibY, targetH, {
        breath: 0.005, rot: 0, shadow: opts.shadow !== false,
      });
      if (!rect) return null;
      // Articulated boom arm pivoting at shoulder joint (drawn behind cab window so Kalbu stays visible!)
      const armImg = sprites.excavatorArm;
      const pivX = rect.x + rect.w * 0.37;
      const pivY = rect.y + rect.h * 0.56 + vibY;
      const armAng = opts.armAngle || 0;
      ctx.save();
      ctx.translate(pivX, pivY);
      ctx.rotate(armAng);
      ctx.drawImage(armImg, -rect.w * 0.37, -rect.h * 0.56, rect.w, rect.h);
      ctx.restore();

      if (opts.driver) {
        drawSpriteCentered(opts.driver, rect.x + rect.w * 0.43, rect.y + rect.h * 0.45 + vibY, rect.h * 0.23, rect.h * 0.23);
      }

      // Motion-graphic curved scrape/dig arc when digging
      if (working && Math.abs(armAng) > 0.03) {
        ctx.save();
        ctx.strokeStyle = 'rgba(246, 206, 102, 0.72)';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.arc(pivX + rect.w * 0.38, pivY + rect.h * 0.14, rect.w * 0.26, -0.35, 0.45);
        ctx.stroke();
        ctx.restore();
      }
      return rect;
    }

    // 2. ARTICULATED DUMP TRUCK: Grounded chassis/cab + hydraulic piston + lifting orange dump bed!
    if (key === 'dumpTruck' && hasSprite('dumpChassis') && hasSprite('dumpBed')) {
      const rect = drawLivingSprite('dumpChassis', cx, bottomY + vibY, targetH, {
        breath: 0.004, rot: 0, shadow: opts.shadow !== false,
      });
      if (!rect) return null;
      if (opts.driver) {
        drawSpriteCentered(opts.driver, rect.x + rect.w * 0.83, rect.y + rect.h * 0.42 + vibY, rect.h * 0.23, rect.h * 0.23);
      }

      const tipAngle = opts.tipAngle || 0; // positive = lifts front up, dumps out rear!
      const hingeX = rect.x + rect.w * 0.09;
      const hingeY = rect.y + rect.h * 0.58 + vibY;

      // Extending steel hydraulic lift piston underneath the bed
      if (tipAngle > 0.02) {
        const pBaseX = rect.x + rect.w * 0.48;
        const pBaseY = rect.y + rect.h * 0.62 + vibY;
        const dx = rect.w * 0.34;
        const pTopX = hingeX + dx * Math.cos(-tipAngle);
        const pTopY = hingeY + dx * Math.sin(-tipAngle) - 4;
        ctx.save();
        ctx.strokeStyle = '#6A625B'; ctx.lineWidth = Math.max(7, rect.h * 0.055); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(pBaseX, pBaseY); ctx.lineTo(lerp(pBaseX, pTopX, 0.55), lerp(pBaseY, pTopY, 0.55)); ctx.stroke();
        ctx.strokeStyle = '#D9D4CB'; ctx.lineWidth = Math.max(4, rect.h * 0.032);
        ctx.beginPath(); ctx.moveTo(lerp(pBaseX, pTopX, 0.45), lerp(pBaseY, pTopY, 0.45)); ctx.lineTo(pTopX, pTopY); ctx.stroke();
        ctx.restore();
      }

      // Sand load seated inside the bed (rotates with bed & slides out the rear!)
      if (opts.showLoad && hasSprite('dumptruckSandLoad')) {
        const slide = opts.loadSlide || 0;
        ctx.save();
        ctx.translate(hingeX, hingeY);
        ctx.rotate(-tipAngle);
        drawSpriteCentered('dumptruckSandLoad', rect.w * (0.28 - slide * 0.36), -rect.h * 0.36, rect.w * 0.46, rect.h * 0.32, {
          alpha: 1 - slide * 0.75,
        });
        ctx.restore();
      }

      // Articulated orange dump bed pivoting upward toward the back
      ctx.save();
      ctx.translate(hingeX, hingeY);
      ctx.rotate(-tipAngle);
      ctx.drawImage(sprites.dumpBed, -rect.w * 0.09, -rect.h * 0.58, rect.w, rect.h);
      ctx.restore();

      // Motion-graphic lift arc indicator
      if (tipAngle > 0.06) {
        ctx.save();
        ctx.strokeStyle = 'rgba(246, 206, 102, 0.78)';
        ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.setLineDash([8, 7]);
        ctx.beginPath();
        ctx.arc(hingeX + rect.w * 0.54, hingeY - rect.h * 0.25, rect.h * 0.35, -0.9, 0.2);
        ctx.stroke();
        ctx.restore();
      }
      return rect;
    }

    // 3. STANDARD REALISTIC VEHICLE (Bulldozer, Molen, Tractor, Water Truck)
    const rect = drawLivingSprite(key, cx, bottomY + vibY, targetH, {
      breath: working ? 0.014 : 0.005,
      rot: tilt,
      shadow: opts.shadow !== false,
    });
    if (!rect) return null;

    if (opts.driver && rect.w > 110) {
      const cabMap = {
        excavator: { rx: 0.43, ry: 0.45, s: 0.16 },
        bulldozer: { rx: 0.36, ry: 0.24, s: 0.16 },
        mixer: { rx: 0.82, ry: 0.45, s: 0.16 },
        dumpTruck: { rx: 0.83, ry: 0.42, s: 0.16 },
        tractor: { rx: 0.36, ry: 0.34, s: 0.22 },
        waterTruck: { rx: 0.68, ry: 0.36, s: 0.18 },
      };
      const c = cabMap[key];
      if (c) {
        const dx = rect.x + rect.w * c.rx;
        const dy = rect.y + rect.h * c.ry + vibY;
        const sz = rect.h * c.s * 1.45;
        drawSpriteCentered(opts.driver, dx, dy, sz, sz);
      }
    }

    // 4. MOLEN (CEMENT MIXER): Continuous spinning drum stripes + motion arc + wet concrete pour!
    if (key === 'mixer') {
      const drumX = rect.x + rect.w * 0.34;
      const drumY = rect.y + rect.h * 0.35 + vibY;
      const drumRx = rect.w * 0.21;
      const drumRy = rect.h * 0.22;
      const spinSpeed = working ? 5.5 : 1.1;
      const spinPhase = (time * spinSpeed * 28) % 42;

      // Animated rotating diagonal stripes clipped inside the drum silhouette
      ctx.save();
      ctx.translate(drumX, drumY);
      ctx.rotate(-0.14);
      ctx.beginPath();
      ctx.ellipse(0, 0, drumRx, drumRy, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = working ? 'rgba(92, 152, 198, 0.38)' : 'rgba(92, 152, 198, 0.20)';
      for (let sy = -drumRy * 2; sy < drumRy * 2.5; sy += 42) {
        ctx.beginPath();
        ctx.moveTo(-drumRx * 1.4, sy + spinPhase - 12);
        ctx.lineTo(drumRx * 1.4, sy + spinPhase - 26);
        ctx.lineTo(drumRx * 1.4, sy + spinPhase - 8);
        ctx.lineTo(-drumRx * 1.4, sy + spinPhase + 6);
        ctx.closePath();
        ctx.fill();
      }
      // Sweeping glossy specular highlight on rotating drum
      const sg = ctx.createLinearGradient(0, -drumRy, 0, drumRy);
      sg.addColorStop(0, 'rgba(255, 252, 240, 0.34)');
      sg.addColorStop(0.4, 'rgba(255, 252, 240, 0.04)');
      sg.addColorStop(1, 'rgba(92, 67, 50, 0.14)');
      ctx.fillStyle = sg;
      ctx.fillRect(-drumRx, -drumRy, drumRx * 2, drumRy * 2);
      ctx.restore();

      if (working) {
        // Curved motion-graphic rotation indicator around the spinning drum
        ctx.save();
        ctx.strokeStyle = 'rgba(246, 206, 102, 0.85)';
        ctx.lineWidth = 3.5; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(drumX, drumY, drumRy * 1.18, -1.9 + Math.sin(time * 6) * 0.2, -0.7 + Math.sin(time * 6) * 0.2);
        ctx.stroke();
        ctx.restore();

        // Realistic textured creamy-gray wet concrete slurry pouring from rear chute!
        const sx = rect.x + rect.w * 0.03;
        const sy = rect.y + rect.h * 0.48;
        if (hasSprite('wetConcretePour')) {
          const pourH = rect.h * 0.54;
          drawSpriteCentered('wetConcretePour', sx - rect.w * 0.04, sy + pourH * 0.28, null, pourH, {
            flipX: true, alpha: 0.96,
          });
        }
      }
    }

    if (key === 'waterTruck' && working) {
      // Gentle shimmering water mist from rear nozzle!
      const sx = rect.x + rect.w * 0.04;
      const sy = rect.y + rect.h * 0.56;
      ctx.save();
      ctx.strokeStyle = 'rgba(120, 198, 238, 0.88)';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx - 24 - i * 12, sy + 24, sx - 18 - i * 18, bottomY + 6);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    return rect;
  }

  // Realistic Animal Renderer (uses realistic gouache PNG when present, graceful vector fallback if not)
  function drawAnimal(animal, t) {
    const { id, x, y, scale: s, bounce, fed, happyTimer } = animal;
    const hop = Math.sin(bounce * Math.PI) * 28 * s;
    const squashX = bounce > 0 ? 1 - Math.sin(bounce * Math.PI) * 0.08 : 1;
    const squashY = bounce > 0 ? 1 + Math.sin(bounce * Math.PI) * 0.1 : 1;

    if (hasSprite(id)) {
      const sizeMap = { cow: 138, horse: 146, elephant: 148, sheep: 118, goat: 118, monkey: 108, cat: 96, chicken: 92, duck: 90 };
      const targetH = (sizeMap[id] || 115) * s;
      drawLivingSprite(id, x, y - hop, targetH, {
        scaleX: squashX,
        scaleY: squashY,
        sway: 0.025,
        breath: 0.022,
        phase: x * 0.03,
      });
    } else {
      // Fallback storybook silhouette if PNG not yet generated
      drawFallbackAnimal(id, x, y - hop, s, t);
    }

    // Floating heart bubble when tapped or fed
    if (happyTimer > 0) {
      const a = clamp(happyTimer / 0.5, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      const by = y - hop - 120 * s - (1.4 - happyTimer) * 18;
      ctx.beginPath(); ctx.arc(x, by, 22 * s, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF7'; ctx.fill();
      ctx.strokeStyle = '#E5B95C'; ctx.lineWidth = 2.5; ctx.stroke();
      drawHeart(x, by + 3 * s, 12 * s, '#E87E8B');
      ctx.restore();
    }

    // Subtle green fed badge
    if (fed) {
      ctx.save();
      ctx.beginPath(); ctx.arc(x - 36 * s, y - 92 * s, 11 * s, 0, Math.PI * 2);
      ctx.fillStyle = '#89C07E'; ctx.fill();
      ctx.strokeStyle = '#FFFDF7'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.restore();
    }
  }

  function drawFallbackAnimal(id, x, y, s, t) {
    const breath = Math.sin(t * 2.4 + x * 0.02) * 2 * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    const colors = { cow: '#FBF6EC', goat: '#F3E7D3', cat: '#EBA366', chicken: '#D9865B', duck: '#F7DB72', sheep: '#FCF9F2', horse: '#C48155' };
    ctx.beginPath(); ctx.ellipse(0, -40 * s + breath, 42 * s, 28 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = colors[id] || '#FBF6EC'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(34 * s, -58 * s + breath, 18 * s, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 8. SCENE STATE, CINEMATIC TRANSITIONS, CAMERA & AMBIENT LIFE
  //    (Hyperframes / Remotion / Motlab inspired motion layer)
  // --------------------------------------------------------------------------
  let scene = 'home';
  let hitTargets = [];

  const transition = { active: false, phase: 'out', t: 0, target: null, cx: W / 2, cy: H / 2 };
  const cam = { zoom: 1, targetZoom: 1, shake: 0 };
  const skyBirds = [
    { x: 0.15, y: 0.17, spd: 0.036, flap: 0, boost: 0 },
    { x: 0.68, y: 0.23, spd: 0.028, flap: 2.1, boost: 0 },
  ];
  const fireflies = Array.from({ length: 14 }, (_, i) => ({
    x: (i * 0.073 + 0.05) % 0.92 + 0.04,
    y: 0.42 + (i % 5) * 0.08,
    ph: i * 1.3,
  }));

  function triggerShake(amt = 5) { cam.shake = Math.max(cam.shake, amt); }

  function addHit(id, x, y, w, h, onTap, extra = {}) {
    hitTargets.push({ id, x, y, w, h, onTap, ...extra });
  }

  function applySceneSwitch(next) {
    scene = next;
    btnHome.classList.toggle('hidden', next === 'home');
    btnBedtime.classList.toggle('hidden', next === 'bedtime');
    if (next === 'bedtime') initBedtime();
    if (next === 'construction') sfx.shot('start_diesel', { gain: 0.65, bus: 'vehicle' });
    if (next === 'karimun') sfx.shot('start_car', { gain: 0.65, bus: 'vehicle' });
  }

  function goToScene(next, ox = W / 2, oy = H / 2) {
    if (next === scene && !transition.active) return;
    sfx.playWhoosh();
    transition.active = true;
    transition.phase = 'out';
    transition.t = 0;
    transition.target = next;
    transition.cx = ox;
    transition.cy = oy;
  }

  function updateMotion(dt) {
    // Scene iris-wipe transition
    if (transition.active) {
      transition.t += dt * 3.8;
      if (transition.phase === 'out' && transition.t >= 1) {
        applySceneSwitch(transition.target);
        transition.phase = 'in';
        transition.t = 0;
      } else if (transition.phase === 'in' && transition.t >= 1) {
        transition.active = false;
      }
    }
    // Gentle camera zoom & shake decay
    cam.targetZoom = celebration.active ? 1.03 : 1.0;
    cam.zoom = lerp(cam.zoom, cam.targetZoom, Math.min(1, dt * 3.5));
    cam.shake = Math.max(0, cam.shake - dt * 24);

    // Ambient flying songbirds
    for (const b of skyBirds) {
      b.x += (b.spd + b.boost * 0.08) * dt;
      if (b.x > 1.12) { b.x = -0.1; b.y = 0.13 + Math.random() * 0.14; }
      b.flap += dt * (8 + b.boost * 10);
      b.boost = Math.max(0, b.boost - dt * 1.8);
    }
  }

  function drawAmbientLife(isNight = false) {
    if (!isNight) {
      // Interactive sun tap target
      const sunX = W * 0.84 + pxShift(0.12), sunY = H * 0.15 + pyShift(0.12);
      const sunR = Math.min(W, H) * 0.07;
      addHit('ambient-sun', sunX - sunR, sunY - sunR, sunR * 2, sunR * 2, () => {
        sfx.playSparkle();
        spawnBurst(sunX, sunY, 'star', 8, '#F9D678');
      });

      // Flying songbirds across the sunny sky
      if (hasSprite('bird')) {
        skyBirds.forEach((b, idx) => {
          const bx = b.x * W;
          const by = b.y * H + Math.sin(b.flap * 0.6) * 10 - b.boost * 24;
          const bH = Math.min(W, H) * 0.075;
          drawLivingSprite('bird', bx, by + bH * 0.5, bH, {
            breath: 0.06, rot: Math.sin(b.flap) * 0.08, shadow: false,
          });
          addHit(`sky-bird-${idx}`, bx - bH * 0.7, by - bH * 0.6, bH * 1.4, bH * 1.2, () => {
            b.boost = 1;
            sfx.playChirp(panOf(bx));
            spawnBurst(bx, by, 'star', 5, '#F6CE66');
          });
        });
      }
    } else {
      // Soft glowing fireflies at bedtime
      ctx.save();
      for (const f of fireflies) {
        const fx = (f.x + Math.sin(time * 0.7 + f.ph) * 0.025) * W;
        const fy = (f.y + Math.cos(time * 0.9 + f.ph) * 0.02) * H;
        const glow = 0.35 + 0.65 * Math.sin(time * 2.5 + f.ph);
        ctx.globalAlpha = glow * 0.85;
        ctx.beginPath(); ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF4B8'; ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawSceneTransition() {
    if (!transition.active) return;
    const p = transition.phase === 'out' ? easeInOut(clamp(transition.t, 0, 1)) : 1 - easeInOut(clamp(transition.t, 0, 1));
    const maxR = Math.hypot(W, H) * 1.05;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.arc(transition.cx, transition.cy, Math.max(0, maxR * (1 - p)), 0, Math.PI * 2, true);
    ctx.fillStyle = '#F7EEDA';
    ctx.fill('evenodd');
    ctx.restore();
  }

  // Declarative audio mixer per frame (Remotion-style desired state)
  function declareSceneAudio() {
    sfx.frameBegin();
    const bgm = sfx.has('music_kks') ? 'music_kks' : 'music_day';
    if (scene === 'home') {
      sfx.want('music', bgm, { gain: 0.85, bus: 'music' });
    } else if (scene === 'construction') {
      sfx.want('amb', 'amb_site', { gain: 0.68, bus: 'amb' });
      sfx.want('music', bgm, { gain: 0.62, bus: 'music' });
      const engMap = { excavator: 'eng_excavator', bulldozer: 'eng_bulldozer', mixer: 'eng_truck', dump: 'eng_truck' };
      const rate = conState.animating ? 1.28 : 0.96;
      sfx.want('engine', engMap[conState.vehicle], { gain: conState.animating ? 0.68 : 0.36, rate, bus: 'vehicle' });
      if (conState.animating) {
        if (conState.vehicle === 'excavator') sfx.want('mach', 'hydraulic', { gain: 0.55, bus: 'vehicle' });
        else if (conState.vehicle === 'bulldozer') sfx.want('mach', 'tracks', { gain: 0.58, bus: 'vehicle' });
        else if (conState.vehicle === 'mixer') sfx.want('mach', 'mixer_drum', { gain: 0.68, bus: 'vehicle' });
      }
    } else if (scene === 'farm') {
      sfx.want('amb', 'amb_farm', { gain: 0.72, bus: 'amb' });
      sfx.want('music', bgm, { gain: 0.68, bus: 'music' });
      const isWater = farmState.driveMode === 'water' || (farmState.stage === 2 && !farmState.driving);
      const pan = panOf(W * farmState.vehicleX);
      sfx.want('engine', isWater ? 'eng_truck' : 'eng_tractor', {
        gain: farmState.driving ? 0.66 : 0.32, rate: farmState.driving ? 1.24 : 0.94, pan, bus: 'vehicle',
      });
      if (farmState.driving && farmState.driveMode === 'water') {
        sfx.want('mach', 'water_spray', { gain: 0.62, pan, bus: 'vehicle' });
      }
    } else if (scene === 'animals') {
      sfx.want('amb', 'amb_farm', { gain: 0.74, bus: 'amb' });
      if (animalState.page === 0) sfx.want('amb2', 'amb_pond', { gain: 0.52, pan: 0.5, bus: 'amb' });
      sfx.want('music', bgm, { gain: 0.70, bus: 'music' });
    } else if (scene === 'karimun') {
      sfx.want('music', bgm, { gain: 0.65, bus: 'music' });
      if (karimunState.mode === 'drive') {
        const fast = karimunState.driving;
        sfx.want('engine', 'eng_karimun', { gain: fast ? 0.68 : 0.34, rate: fast ? 1.28 : 0.92, bus: 'vehicle' });
        if (fast) sfx.want('tires', 'road_tires', { gain: 0.55, bus: 'vehicle' });
      } else {
        if (pointerDown && karimunState.washTool === 'hose') {
          sfx.want('mach', 'water_spray', { gain: 0.68, bus: 'sfx' });
        }
      }
    } else if (scene === 'bedtime') {
      sfx.want('amb', 'amb_night', { gain: 0.85, bus: 'amb' });
      sfx.want('music', 'music_night', { gain: 0.95, bus: 'music' });
      if (bedState.t < 3.6) {
        sfx.want('engine', 'eng_karimun', { gain: 0.25, rate: 0.85, pan: 0.4, bus: 'vehicle' });
      }
    }
    sfx.frameEnd();
  }

  btnHome.addEventListener('pointerdown', (e) => { e.stopPropagation(); sfx.unlock(); goToScene('home'); });
  btnBedtime.addEventListener('pointerdown', (e) => { e.stopPropagation(); sfx.unlock(); goToScene('bedtime'); });
  btnMute.addEventListener('pointerdown', (e) => { e.stopPropagation(); sfx.unlock(); sfx.toggleMute(); });

  // Subtle parent music volume slider (default 30% gentle)
  musicVolSlider.value = Math.round(sfx.musicVol * 100);
  musicVolText.textContent = `${musicVolSlider.value}%`;
  btnMusicVol.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    sfx.unlock();
    musicVolPanel.classList.toggle('hidden');
  });
  musicVolPanel.addEventListener('pointerdown', (e) => e.stopPropagation());
  musicVolSlider.addEventListener('input', () => {
    sfx.unlock();
    const pct = Number(musicVolSlider.value);
    musicVolText.textContent = `${pct}%`;
    sfx.setMusicVolume(pct / 100);
  });

  // --------------------------------------------------------------------------
  // 9. HOME MAP SCENE (2.5D Parallax + 4 Realistic Picture Cards)
  // --------------------------------------------------------------------------
  function drawHomeScene() {
    const groundY = H * 0.65;
    draw25DBackdrop(groundY, 0);

    // Painted lush watercolor foreground meadow (no flat green block!)
    drawTerrainBand('groundGrass', groundY - 14, H - groundY + 14, -pxShift(0.65));

    // Minimal warm title pill
    const titleW = Math.min(W * 0.56, 300);
    drawPill(W / 2 - titleW / 2, isPortrait ? 20 : 18, titleW, 50, 'rgba(255,250,238,0.92)', 'rgba(92,67,50,0.2)', 2.5);
    ctx.fillStyle = INK;
    ctx.font = `800 ${isPortrait ? 22 : 25}px Quicksand, Trebuchet MS, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Dunia Kalbu', W / 2, (isPortrait ? 20 : 18) + 26);

    // Ayah, Kalbu & Ibu waving with Live2D breathing & 2.5D parallax shift
    const welcomeY = isPortrait ? H * 0.34 : H * 0.35;
    const charH = Math.min(H * 0.21, 155);
    const famSpread = Math.min(W * 0.15, 118);
    const fx = pxShift(0.5);
    drawLivingSprite('ayah', W / 2 - famSpread + fx, welcomeY, charH * 1.05, { sway: 0.03 });
    drawLivingSprite('ibu', W / 2 + famSpread + fx, welcomeY, charH * 1.02, { sway: -0.03 });
    drawLivingSprite('kalbuCasual', W / 2 + fx, welcomeY + 6, charH * 0.88, { sway: 0.035 });

    // 4 Big Tactile Picture Cards featuring our realistic gouache PNGs!
    const cards = [
      { id: 'construction', label: 'Konstruksi', bg: 'rgba(253,240,213,0.94)', accent: '#E8B448' },
      { id: 'farm', label: 'Kebun', bg: 'rgba(232,243,220,0.94)', accent: '#82B06D' },
      { id: 'animals', label: 'Hewan', bg: 'rgba(251,232,223,0.94)', accent: '#D67D65' },
      { id: 'karimun', label: 'Karimun', bg: 'rgba(228,241,248,0.94)', accent: '#75A8CE' },
    ];

    const padX = Math.max(18, W * 0.05);
    const gap = isPortrait ? 16 : 22;
    const topStart = isPortrait ? H * 0.37 : H * 0.39;
    const availH = H - topStart - Math.max(24, H * 0.05);
    const availW = W - padX * 2;
    const cardW = Math.min((availW - gap) / 2, isPortrait ? 340 : 420);
    const cardH = Math.min((availH - gap) / 2, isPortrait ? 220 : 210);
    const startX = (W - (cardW * 2 + gap)) / 2;

    cards.forEach((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = startX + col * (cardW + gap) + pxShift(0.85) * 0.25;
      const y = topStart + row * (cardH + gap);
      const pulse = 1 + Math.sin(time * 2 + idx) * 0.01;

      ctx.save();
      ctx.translate(x + cardW / 2, y + cardH / 2);
      ctx.scale(pulse, pulse);
      drawCard(-cardW / 2, -cardH / 2, cardW, cardH, 28, c.bg, c.accent, 4);

      const icH = cardH * 0.56;
      if (c.id === 'construction') {
        drawLivingSprite('excavator', 18, cardH * 0.22, icH, { breath: 0.008, shadow: false });
        drawLivingSprite('kalbuBuilder', -cardW * 0.28, cardH * 0.24, icH * 0.9, { shadow: false });
      } else if (c.id === 'farm') {
        drawLivingSprite('tractor', 22, cardH * 0.22, icH, { breath: 0.008, shadow: false });
        drawLivingSprite('kalbuFarmer', -cardW * 0.29, cardH * 0.24, icH * 0.9, { shadow: false });
      } else if (c.id === 'animals') {
        drawLivingSprite('barn', -cardW * 0.16, cardH * 0.22, icH * 0.96, { breath: 0, shadow: false });
        drawAnimal({ id: 'cow', x: cardW * 0.2, y: cardH * 0.22, scale: cardH / 260, bounce: 0, fed: false, happyTimer: 0 }, time);
      } else if (c.id === 'karimun') {
        drawKarimun(0, cardH * 0.22, Math.min(cardW * 0.68, cardH * 1.05), time * 1.4, { withFamily: true });
      }

      ctx.fillStyle = INK;
      ctx.font = `800 ${Math.round(clamp(cardH * 0.125, 16, 22))}px Quicksand, Trebuchet MS, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.label, 0, cardH * 0.37);
      ctx.restore();

      addHit(`home-${c.id}`, x, y, cardW, cardH, (px, py) => goToScene(c.id, px, py));
    });
  }

  // --------------------------------------------------------------------------
  // 10. ZONE 1: CONSTRUCTION ZONE ("Tiny Builders")
  // --------------------------------------------------------------------------
  const conState = {
    vehicle: 'excavator',
    progress: 0,
    anim: 0,
    animating: false,
    done: false,
    dozerSpring: makeSpring(0),
    suspSpring: makeSpring(0),
  };

  function selectConVehicle(v) {
    conState.vehicle = v;
    conState.progress = 0;
    conState.anim = 0;
    conState.animating = false;
    conState.done = false;
    conState.dozerSpring = makeSpring(0);
    conState.suspSpring = makeSpring(0);
    sfx.playTap();
    sfx.shot('start_diesel', { gain: 0.58, bus: 'vehicle', throttle: 0.5 });
  }

  function triggerConAction() {
    if (conState.animating) return;
    if (conState.done) { selectConVehicle(conState.vehicle); return; }
    conState.animating = true;
    conState.anim = 0;
    conState.midSoundFired = false;
    if (conState.vehicle === 'excavator') sfx.shot('dirt_scoop', { gain: 0.85, bus: 'sfx' });
    else if (conState.vehicle === 'bulldozer') sfx.shot('horn_truck', { gain: 0.5, bus: 'vehicle' });
    else if (conState.vehicle === 'mixer') sfx.shot('concrete_pour', { gain: 0.85, bus: 'sfx' });
    else if (conState.vehicle === 'dump') {
      sfx.shot('backup_beep', { gain: 0.48, bus: 'vehicle' });
      sfx.shot('rocks_pour', { gain: 0.85, delay: 0.28, bus: 'sfx' });
    }
  }

  function updateConstruction(dt) {
    const pushTarget = (conState.progress + (conState.animating ? easeInOut(conState.anim) : 0)) / 3;
    stepSpring(conState.dozerSpring, pushTarget, dt, 110, 14);
    stepSpring(conState.suspSpring, conState.animating ? Math.sin(time * 18) * 3.5 : 0, dt, 220, 14);

    if (conState.animating) {
      conState.anim += dt * 0.86;
      if (!conState.midSoundFired && conState.anim > 0.55) {
        conState.midSoundFired = true;
        if (conState.vehicle === 'excavator') {
          sfx.shot('dirt_drop', { gain: 0.85, pan: 0.35, bus: 'sfx' });
          triggerShake(4.5);
        } else if (conState.vehicle === 'dump') {
          triggerShake(4);
        }
      }
      if (conState.anim >= 1) {
        conState.anim = 0;
        conState.animating = false;
        conState.progress = Math.min(3, conState.progress + 1);
        sfx.playPop();
        sfx.shot('air_brake', { gain: 0.45, bus: 'vehicle' });
        spawnBurst(W * 0.68, H * 0.62, 'star', 7, '#F6CE66');
        if (conState.progress >= 3) {
          conState.done = true;
          showCheer('Hebat, Builder Kalbu! 🚜✨', 'ayah');
        }
      }
    }
  }

  function drawConstructionScene() {
    const groundY = H * 0.72;
    draw25DBackdrop(groundY - 12, 0);

    // Painted watercolor construction earth & sandy soil ground (no flat tan block!)
    drawTerrainBand('groundSoil', groundY - 14, H - groundY + 14, -pxShift(0.6));

    // Ayah supervising cleanly on the left (joyful spring bounce on completion!)
    const supH = Math.min(H * 0.25, 175);
    const cheerHop = conState.done ? Math.abs(Math.sin(time * 6)) * 12 : 0;
    drawLivingSprite('ayah', W * 0.11 + pxShift(0.55), groundY + 10 - cheerHop, supH, { sway: 0.025 });

    const s = clamp(Math.min(W / 900, H / 640), 0.62, 1.18);
    const vehH = Math.min(H * 0.34, 245) * clamp(W / 900, 0.78, 1.15);
    const v = conState.vehicle;
    const p = conState.progress;
    const a = conState.anim;
    const susp = conState.suspSpring.v;

    if (v === 'excavator') {
      // 1. Multi-stage textured Nano sand pile (full -> half-scooped -> flattened)
      const pileX = W * 0.63;
      const pileKey = p === 0 ? 'fullPile' : (p < 3 ? 'halfScoopedPile' : 'flattenedSand');
      const pileH = (p < 3 ? lerp(88, 66, p / 3) : 48) * s;
      drawLivingSprite(pileKey, pileX, groundY + 16, pileH, { breath: 0 });

      // 2. Illustrated wooden/steel construction sandbox (bak pasir) filling step-by-step!
      const boxX = W * 0.80;
      const boxH = 108 * s;
      drawLivingSprite('containerEmpty', boxX, groundY + 22, boxH, { breath: 0 });
      const fillAmt = clamp((p + (conState.animating && a > 0.58 ? (a - 0.58) / 0.42 : 0)) / 3, 0, 1);
      if (fillAmt > 0.02) {
        drawLivingSprite('containerSand', boxX, groundY + 22, boxH, { breath: 0, alpha: fillAmt, shadow: false });
      }

      // 3. Articulated Excavator arm digging down into sand pile, then lifting & swinging sand load!
      let armAngle = 0;
      if (conState.animating) {
        if (a < 0.38) armAngle = easeInOut(a / 0.38) * 0.19; // dip down to scrape sand
        else if (a < 0.78) armAngle = lerp(0.19, -0.22, easeInOut((a - 0.38) / 0.40)); // lift up!
        else armAngle = lerp(-0.22, 0, easeInOut((a - 0.78) / 0.22));
      }
      const shiftX = conState.animating ? Math.sin(a * Math.PI) * 18 : 0;
      drawRealisticVehicle('excavator', W * 0.43 + shiftX, groundY + 14 + susp * 0.5, vehH, {
        working: conState.animating, armAngle, driver: 'kalbuBuilderHead',
      });

      if (conState.animating && a > 0.22 && a < 0.88) {
        const arcT = clamp((a - 0.22) / 0.66, 0, 1);
        const sx = lerp(pileX - 6 * s, boxX, easeInOut(arcT));
        const sy = groundY - 26 * s - Math.sin(arcT * Math.PI) * 92 * s;
        drawSpriteCentered('excavatorScoopSand', sx, sy, 62 * s, 38 * s, { alpha: arcT > 0.85 ? (1 - arcT) / 0.15 : 1 });
        if (Math.random() < 0.45) {
          spawnBurst(sx, sy + 12 * s, 'sand', 2, '#D9B172');
          spawnBurst(pileX, groundY - 10 * s, 'dust', 1, '#E8D4B0');
        }
      }
    } else if (v === 'bulldozer') {
      const pushShift = clamp(conState.dozerSpring.v, 0, 1.04);
      const dozerX = lerp(W * 0.34, W * 0.54, pushShift);

      // Leveled sand bed emerging smoothly as bulldozer grades the 3 sand mounds!
      if (pushShift > 0.12) {
        drawLivingSprite('flattenedSand', lerp(W * 0.72, W * 0.77, pushShift), groundY + 20, lerp(44, 78, pushShift) * s, {
          breath: 0, alpha: clamp(pushShift * 1.15, 0, 1),
        });
      }

      // 3 textured Nano golden sand mounds (replacing flat brown rectangles!) that gather & shrink
      for (let i = 0; i < 3; i++) {
        const remain = clamp(1 - pushShift * 1.15 + i * 0.14, 0, 1);
        if (remain > 0.08) {
          const mx = lerp(W * (0.58 + i * 0.085), W * (0.76 + i * 0.03), pushShift);
          drawLivingSprite('fullPile', mx, groundY + 18, (64 * remain + 14) * s, {
            breath: 0, alpha: remain,
          });
        }
      }

      const dozerRect = drawRealisticVehicle('bulldozer', dozerX, groundY + 14 + susp * 0.7, vehH * 0.92, {
        working: conState.animating, tilt: conState.animating ? -0.025 : 0, driver: 'kalbuBuilderHead',
      });

      // Dynamic rolling wave of scraped sand right in front of the Bulldozer steel blade!
      if (dozerRect && (conState.animating || (p > 0 && p < 3))) {
        const bladeX = dozerRect.x + dozerRect.w * 0.98;
        const waveScale = conState.animating ? (0.85 + Math.sin(a * Math.PI) * 0.32) : 0.75;
        drawLivingSprite('bulldozerPushSand', bladeX + 12 * s, groundY + 20, 82 * s * waveScale, {
          breath: 0.03, shadow: false,
        });
        if (conState.animating && Math.random() < 0.55) {
          spawnBurst(bladeX + 18 * s, groundY - 8 * s, 'sand', 2, '#D8AE6C');
          spawnBurst(bladeX + 26 * s, groundY - 18 * s, 'dust', 1, '#E8D4B0');
        }
      }
    } else if (v === 'mixer') {
      // Illustrated wooden/steel mortar mixing trough (bak adukan) on the left!
      const troughX = W * 0.30;
      const troughH = 114 * s;
      drawLivingSprite('containerEmpty', troughX, groundY + 22, troughH, { breath: 0 });
      const fillFrac = clamp((p + (conState.animating ? a : 0)) / 3, 0, 1);
      if (fillFrac > 0.02) {
        drawLivingSprite('containerConcrete', troughX, groundY + 22, troughH, {
          breath: 0, alpha: fillFrac, shadow: false,
        });
      }

      drawRealisticVehicle('mixer', W * 0.57, groundY + 14 + susp * 0.5, vehH * 0.92, {
        working: conState.animating, driver: 'kalbuBuilderHead',
      });

      if (conState.animating && Math.random() < 0.35) {
        spawnBurst(troughX + 16 * s, groundY - 18 * s, 'sand', 1, '#C5C0B6');
      }
    } else if (v === 'dump') {
      const dumpCycle = conState.animating ? a : 0;
      // Realistic textured sand mound growing on the left target spot
      const pileScale = clamp(0.45 + p * 0.22 + (dumpCycle > 0.42 ? (dumpCycle - 0.42) * 0.35 : 0), 0.45, 1.25);
      drawLivingSprite('fullPile', W * 0.30, groundY + 18, 84 * s * pileScale, { breath: 0 });

      const tipAngle = dumpCycle > 0.18 && dumpCycle < 0.86
        ? Math.sin(((dumpCycle - 0.18) / 0.68) * Math.PI) * 0.56
        : 0;
      const loadSlide = dumpCycle > 0.28 ? clamp((dumpCycle - 0.28) / 0.48, 0, 1) : 0;
      const truckX = W * 0.58 - (conState.animating ? Math.sin(dumpCycle * Math.PI) * 18 : 0);

      drawRealisticVehicle('dumpTruck', truckX, groundY + 14 + susp * 0.4, vehH * 0.9, {
        working: conState.animating,
        tipAngle,
        showLoad: !conState.done && loadSlide < 0.95,
        loadSlide,
        driver: 'kalbuBuilderHead',
      });

      if (conState.animating && dumpCycle > 0.30 && dumpCycle < 0.80 && Math.random() < 0.65) {
        spawnBurst(truckX - 115 * s, groundY - 36 * s, 'sand', 3, '#D9B172');
        spawnBurst(W * 0.31, groundY - 12 * s, 'dust', 1, '#E8D4B0');
      }
    }

    addHit('con-action', W * 0.2, H * 0.24, W * 0.66, H * 0.52, triggerConAction);

    // Big friendly Play / Replay button (well above foundation box!)
    const actR = isPortrait ? 42 : 46;
    const actX = W * 0.88;
    const actY = groundY - 128 * s;
    const pulse = 1 + Math.sin(time * 4) * 0.05;
    ctx.save();
    ctx.translate(actX, actY); ctx.scale(pulse, pulse);
    ctx.beginPath(); ctx.arc(0, 0, actR, 0, Math.PI * 2);
    ctx.fillStyle = conState.done ? '#8BB876' : '#F6CE66'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.fillStyle = INK; ctx.font = `bold ${Math.round(actR * 0.85)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(conState.done ? '↻' : '▶', 2, 2);
    ctx.restore();
    addHit('con-btn-go', actX - actR, actY - actR, actR * 2, actR * 2, triggerConAction);

    // 3 calm progress pebbles
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(W / 2 - 28 + i * 28, H * 0.14, 9, 0, Math.PI * 2);
      ctx.fillStyle = i < p ? '#8BB876' : 'rgba(255,250,238,0.8)'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    }

    // Bottom 4 realistic vehicle thumbnails
    const vehicles = [
      { id: 'excavator', sprite: 'excavator' },
      { id: 'bulldozer', sprite: 'bulldozer' },
      { id: 'mixer', sprite: 'mixer' },
      { id: 'dump', sprite: 'dumpTruck' },
    ];
    const barW = Math.min(W - 28, 620);
    const pillW = (barW - 30) / 4;
    const pillH = isPortrait ? 78 : 84;
    const barX = (W - barW) / 2;
    const barY = H - pillH - 18;

    vehicles.forEach((item, i) => {
      const px = barX + i * (pillW + 10);
      const active = conState.vehicle === item.id;
      drawCard(px, barY, pillW, pillH, 22, active ? '#FFF8E2' : 'rgba(252,246,234,0.86)', active ? '#E5A93B' : 'rgba(92,67,50,0.2)', active ? 4 : 2.5);
      drawSpriteCentered(item.sprite, px + pillW / 2, barY + pillH / 2, pillW * 0.8, pillH * 0.72);
      addHit(`con-sel-${item.id}`, px, barY, pillW, pillH, () => selectConVehicle(item.id));
    });
  }

  // --------------------------------------------------------------------------
  // 11. ZONE 2: FARM & CROP ZONE ("Tiny Farm" with Realistic Tractor, Water Truck & Farm Stand)
  // --------------------------------------------------------------------------
  const farmState = {
    stage: 0,
    plots: [0, 0, 0],
    vehicleX: 0.18,
    driving: false,
    driveMode: 'tractor',
    harvestedCount: 0,
  };

  function resetFarm() {
    farmState.stage = 0; farmState.plots = [0, 0, 0];
    farmState.vehicleX = 0.18; farmState.driving = false;
    farmState.driveMode = 'tractor'; farmState.harvestedCount = 0;
    sfx.playTap();
  }

  function advanceFarmStep() {
    if (farmState.driving) return;
    if (farmState.stage === 0) {
      farmState.driveMode = 'tractor'; farmState.vehicleX = 0.14; farmState.driving = true;
      sfx.shot('horn_tractor', { gain: 0.6, bus: 'vehicle' });
    } else if (farmState.stage === 1) {
      farmState.plots = [2, 2, 2]; farmState.stage = 2; sfx.playPop(); sfx.playSparkle();
      for (let i = 0; i < 3; i++) spawnBurst(W * (0.23 + i * 0.145), H * 0.67, 'star', 5, '#97C07E');
    } else if (farmState.stage === 2) {
      farmState.driveMode = 'water'; farmState.vehicleX = 0.14; farmState.driving = true;
      sfx.shot('horn_truck', { gain: 0.45, bus: 'vehicle' });
    } else if (farmState.stage === 3) {
      farmState.driveMode = 'harvest'; farmState.vehicleX = 0.16; farmState.driving = true;
      farmState.harvestedCount = 0; sfx.shot('horn_tractor', { gain: 0.6, bus: 'vehicle' });
    } else {
      resetFarm();
    }
  }

  function updateFarm(dt) {
    if (!farmState.driving) return;
    farmState.vehicleX += dt * 0.25;
    for (let i = 0; i < 3; i++) {
      const plotX = 0.23 + i * 0.145;
      if (farmState.vehicleX >= plotX - 0.04) {
        if (farmState.driveMode === 'tractor' && farmState.plots[i] < 1) {
          farmState.plots[i] = 1;
          sfx.shot('plow_soil', { gain: 0.72, pan: panOf(W * plotX), bus: 'sfx' });
          spawnBurst(W * plotX, H * 0.72, 'dirt', 5, PAL.soilDark);
        } else if (farmState.driveMode === 'water' && farmState.plots[i] < 3) {
          farmState.plots[i] = 3; sfx.playWater();
          spawnBurst(W * plotX, H * 0.66, 'water', 6, '#7DC4E8');
        } else if (farmState.driveMode === 'harvest' && farmState.plots[i] < 4) {
          farmState.plots[i] = 4; farmState.harvestedCount++; sfx.playPop();
          spawnBurst(W * plotX, H * 0.66, 'star', 6, '#F6CE66');
        }
      }
    }
    if (farmState.vehicleX >= 0.56) {
      farmState.driving = false;
      if (farmState.driveMode === 'tractor') farmState.stage = 1;
      else if (farmState.driveMode === 'water') farmState.stage = 3;
      else if (farmState.driveMode === 'harvest') {
        farmState.stage = 4;
        showCheer('Panen hebat bersama Ibu! 🥕🌽', 'ibu');
      }
    }
  }

  function drawFarmScene() {
    const groundY = H * 0.72;
    draw25DBackdrop(groundY - 14, 0);

    // Painted lush grass meadow + fertile brown soil strip for plowing!
    drawTerrainBand('groundGrass', groundY - 18, H - groundY + 18, -pxShift(0.55));
    drawTerrainBand('groundSoil', groundY + 2, H * 0.17, -pxShift(0.65));

    const s = clamp(Math.min(W / 920, H / 650), 0.6, 1.15);

    // Realistic Wooden Farm Stand (alpha-cleaned) + Ibu standing clearly in front-left of stand (never covered by vehicles!)
    const standX = W * 0.89 + pxShift(0.4);
    drawLivingSprite('farmStand', standX, groundY + 10, Math.min(H * 0.28, 200), { breath: 0 });
    drawLivingSprite('ibu', W * 0.76 + pxShift(0.45), groundY + 14, Math.min(H * 0.24, 168), { sway: 0.025 });
    // Wooden harvest crates appear at Ibu's stand ONLY after Panen!
    if (farmState.harvestedCount > 0) {
      for (let c = 0; c < Math.min(2, farmState.harvestedCount); c++) {
        drawLivingSprite('harvestCrate', W * 0.82 + c * 36 * s, groundY + 24, 54 * s, { breath: 0 });
      }
    }

    // 3 Realistic Plowed Earthen Soil Furrows directly in the ground (NO wooden crates for plowing!)
    for (let i = 0; i < 3; i++) {
      const px = W * (0.23 + i * 0.145);
      const st = farmState.plots[i];
      if (st === 0) {
        drawLivingSprite('flattenedSand', px, groundY + 46 * s, 52 * s, { breath: 0, alpha: 0.72, shadow: false });
      } else if (st === 1 || st === 4) {
        drawLivingSprite('plowedFurrow', px, groundY + 50 * s, 70 * s, { breath: 0, shadow: false });
      } else if (st === 2) {
        drawLivingSprite('sproutFurrow', px, groundY + 52 * s, 80 * s, { breath: 0.015, shadow: false });
      } else if (st === 3) {
        drawLivingSprite('ripeCropFurrow', px, groundY + 54 * s, 104 * s, { breath: 0.018, shadow: false });
      }
    }

    // Active Realistic Farm Vehicle drives smoothly along the soil rows!
    const vx = W * farmState.vehicleX;
    const vehH = Math.min(H * 0.27, 192);
    if (farmState.driveMode === 'water' || (farmState.stage === 2 && !farmState.driving)) {
      drawRealisticVehicle('waterTruck', vx, groundY + 8, vehH * 0.86, {
        working: farmState.driving, driver: 'kalbuFarmerHead',
      });
    } else {
      drawRealisticVehicle('tractor', vx, groundY + 10, vehH, {
        working: farmState.driving, driver: 'kalbuFarmerHead',
      });
    }

    addHit('farm-field', W * 0.08, H * 0.28, W * 0.84, H * 0.5, advanceFarmStep);

    // Bottom 4 custom storybook icon buttons (NO flat emojis!)
    const steps = [
      { idx: 0, icon: 'iconBajak', label: 'Bajak' },
      { idx: 1, icon: 'iconTanam', label: 'Tanam' },
      { idx: 2, icon: 'iconSiram', label: 'Siram' },
      { idx: 3, icon: 'iconPanen', label: 'Panen' },
    ];
    const barW = Math.min(W - 28, 560);
    const pillW = (barW - 30) / 4;
    const pillH = isPortrait ? 82 : 86;
    const barX = (W - barW) / 2;
    const barY = H - pillH - 18;

    steps.forEach((st, i) => {
      const px = barX + i * (pillW + 10);
      const isNext = farmState.stage === i || (farmState.stage === 4 && i === 0);
      const isDone = farmState.stage > i;
      const bg = isNext ? '#FFF7DB' : (isDone ? '#E2F0D8' : 'rgba(252,246,234,0.88)');
      const border = isNext ? '#E5A93B' : (isDone ? '#7FB664' : 'rgba(92,67,50,0.22)');
      drawCard(px, barY, pillW, pillH, 22, bg, border, isNext ? 4 : 2.5);
      drawSpriteCentered(st.icon, px + pillW / 2, barY + pillH * 0.41, pillW * 0.56, pillH * 0.52);
      ctx.fillStyle = INK;
      ctx.font = `800 ${isPortrait ? 14 : 15}px Quicksand, Trebuchet MS, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(st.label, px + pillW / 2, barY + pillH * 0.81);

      addHit(`farm-step-${i}`, px, barY, pillW, pillH, () => {
        if (isNext) advanceFarmStep();
        else if (farmState.stage === 4) resetFarm();
        else sfx.playTap();
      });
    });
  }

  // --------------------------------------------------------------------------
  // 12. ZONE 3: ANIMAL MEADOW & BARN (Realistic Barn + All 7 Animals)
  // --------------------------------------------------------------------------
  const animalState = {
    page: 0,
    selectedFood: null,
    draggingFood: null,
    dragX: 0,
    dragY: 0,
    animals: [
      { id: 'cow', page: 0, rx: 0.28, ry: 0.68, bounce: 0, fed: false, happyTimer: 0 },
      { id: 'goat', page: 0, rx: 0.49, ry: 0.71, bounce: 0, fed: false, happyTimer: 0 },
      { id: 'chicken', page: 0, rx: 0.66, ry: 0.74, bounce: 0, fed: false, happyTimer: 0 },
      { id: 'duck', page: 0, rx: 0.82, ry: 0.72, bounce: 0, fed: false, happyTimer: 0 },
      { id: 'cat', page: 1, rx: 0.30, ry: 0.72, bounce: 0, fed: false, happyTimer: 0 },
      { id: 'sheep', page: 1, rx: 0.53, ry: 0.70, bounce: 0, fed: false, happyTimer: 0 },
      { id: 'horse', page: 1, rx: 0.76, ry: 0.68, bounce: 0, fed: false, happyTimer: 0 },
    ],
  };

  function tapOrFeedAnimal(a, food = null) {
    a.bounce = 1;
    a.happyTimer = 1.4;
    const ax = W * a.rx, ay = H * a.ry;
    sfx.playAnimal(a.id, panOf(ax));
    if (food) {
      a.fed = true; sfx.playPop();
      spawnBurst(ax, ay - 50, 'heart', 6, '#E87E8B');
      if (animalState.animals.filter(an => an.page === animalState.page).every(an => an.fed)) {
        showCheer('Semua hewan kenyang & senang! 🐮💛', 'both');
      }
    } else {
      spawnBurst(ax, ay - 55, 'heart', 3, '#E89EB0');
    }
  }

  function updateAnimals(dt) {
    for (const a of animalState.animals) {
      if (a.bounce > 0) a.bounce = Math.max(0, a.bounce - dt * 2.2);
      if (a.happyTimer > 0) a.happyTimer = Math.max(0, a.happyTimer - dt);
    }
  }

  function drawAnimalsScene() {
    const groundY = H * 0.64;
    draw25DBackdrop(groundY, 0);

    drawTerrainBand('groundGrass', groundY - 8, H - groundY + 8, -pxShift(0.55));

    const s = clamp(Math.min(W / 900, H / 640), 0.62, 1.15);

    // Realistic Red Storybook Barn + Village Tree + Rustic Wooden Feeding Trough + Painted Pond
    drawLivingSprite('tree1', W * 0.90 + pxShift(0.4), groundY + 10, 185 * s, { breath: 0.006, sway: 0.01 });
    drawLivingSprite('barn', W * 0.16 + pxShift(0.55), groundY + 18, Math.min(H * 0.34, 235), { breath: 0 });
    const troughX = W * 0.37, troughY = groundY + 14;
    const troughRect = drawLivingSprite('animalTrough', troughX, troughY, 76 * s, { breath: 0 });
    if (troughRect) {
      addHit('meadow-trough', troughRect.x, troughRect.y, troughRect.w, troughRect.h, () => {
        sfx.playSparkle();
        spawnBurst(troughX, troughY - 40 * s, 'star', 5, '#F6CE66');
      });
    }

    if (animalState.page === 0) {
      drawLivingSprite('pond', W * 0.82, H * 0.76, 98 * s, { breath: 0, shadow: false });
    }

    drawLivingSprite('kalbuFarmer', W * 0.10, H * 0.77, Math.min(H * 0.23, 158), { sway: 0.03 });

    const visible = animalState.animals.filter(a => a.page === animalState.page);
    visible.forEach(a => {
      const ax = W * a.rx, ay = H * a.ry;
      const aScale = s * (isPortrait ? 0.92 : 1.08);
      drawAnimal({ ...a, x: ax, y: ay, scale: aScale }, time);
      addHit(`animal-${a.id}`, ax - 64 * aScale, ay - 115 * aScale, 128 * aScale, 126 * aScale, () => {
        tapOrFeedAnimal(a, animalState.selectedFood);
        animalState.selectedFood = null;
      }, { animalRef: a });
    });

    // Page switch button
    const swR = 34, swX = W - 46, swY = H * 0.48;
    ctx.beginPath(); ctx.arc(swX, swY, swR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,250,238,0.92)'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = INK; ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(animalState.page === 0 ? '➜' : '⬅', swX, swY + 1);
    addHit('animal-page', swX - swR, swY - swR, swR * 2, swR * 2, () => {
      animalState.page = animalState.page === 0 ? 1 : 0; sfx.playTap();
    });

    // 3 big food baskets with custom storybook PNG icons
    const foods = [
      { id: 'hay', icon: 'iconRumput', label: 'Rumput' },
      { id: 'grain', icon: 'iconBiji', label: 'Biji' },
      { id: 'water', icon: 'iconAir', label: 'Air' },
    ];
    const barW = Math.min(W - 36, 460);
    const pillW = (barW - 24) / 3;
    const pillH = isPortrait ? 82 : 86;
    const barX = (W - barW) / 2;
    const barY = H - pillH - 18;

    foods.forEach((f, i) => {
      const px = barX + i * (pillW + 12);
      const selected = animalState.selectedFood === f.id || animalState.draggingFood === f.id;
      drawCard(px, barY, pillW, pillH, 24, selected ? '#FFF5D1' : 'rgba(252,246,234,0.9)', selected ? '#E5A93B' : 'rgba(92,67,50,0.2)', selected ? 4 : 2.5);
      drawSpriteCentered(f.icon, px + pillW / 2, barY + pillH * 0.41, pillW * 0.56, pillH * 0.52);
      ctx.fillStyle = INK; ctx.font = '800 15px Quicksand, Trebuchet MS, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(f.label, px + pillW / 2, barY + pillH * 0.81);
      addHit(`food-${f.id}`, px, barY, pillW, pillH, () => {
        animalState.selectedFood = (animalState.selectedFood === f.id) ? null : f.id; sfx.playTap();
      }, { foodId: f.id });
    });

    if (animalState.draggingFood) {
      const iconKey = animalState.draggingFood === 'hay' ? 'iconRumput' : (animalState.draggingFood === 'grain' ? 'iconBiji' : 'iconAir');
      drawSpriteCentered(iconKey, animalState.dragX, animalState.dragY, 64, 64);
    }
  }

  // --------------------------------------------------------------------------
  // 13. ZONE 4: KARIMUN KUNING ROAD TRIP & CAR WASH
  // --------------------------------------------------------------------------
  const karimunState = {
    mode: 'drive',
    scroll: 0,
    driving: false,
    wheelAngle: 0,
    washTool: 'soap',
    spots: [],
    cleanCelebrated: false,
    ambX: 1.35, // Passing friendly ambulance cruising right-to-left
    ambSiren: 0,
  };

  function resetMudSpots() {
    karimunState.spots = [
      { rx: -0.26, ry: -0.22, state: 'mud' },
      { rx: -0.05, ry: -0.32, state: 'mud' },
      { rx: 0.16, ry: -0.20, state: 'mud' },
      { rx: 0.30, ry: -0.26, state: 'mud' },
      { rx: -0.14, ry: -0.16, state: 'mud' },
    ];
    karimunState.cleanCelebrated = false;
  }
  resetMudSpots();

  function updateKarimun(dt) {
    if (karimunState.mode === 'drive') {
      const spd = karimunState.driving ? 165 : 22;
      karimunState.scroll += spd * dt;
      karimunState.wheelAngle += (spd / 42) * dt;
      // Friendly ambulance passes calmly every ~15 seconds
      karimunState.ambX -= dt * (karimunState.driving ? 0.18 : 0.08);
      if (karimunState.ambX < -0.35) karimunState.ambX = 1.65;
      if (karimunState.ambSiren > 0) karimunState.ambSiren = Math.max(0, karimunState.ambSiren - dt);
    }
  }

  function scrubKarimunAt(px, py, carRect) {
    if (karimunState.mode !== 'wash' || !carRect) return;
    const cx = carRect.x + carRect.w / 2;
    const by = carRect.y + carRect.h;
    for (const sp of karimunState.spots) {
      const sx = cx + sp.rx * carRect.w, sy = by + sp.ry * carRect.h;
      if (Math.hypot(px - sx, py - sy) < 46) {
        if (karimunState.washTool === 'soap' && sp.state === 'mud') {
          sp.state = 'soapy'; sfx.playBubble(); spawnBurst(sx, sy, 'bubble', 6);
        } else if (karimunState.washTool === 'hose' && sp.state !== 'clean') {
          sp.state = 'clean'; sfx.playWater(); spawnBurst(sx, sy, 'water', 7, '#7DC4E8');
        } else if (karimunState.washTool === 'towel' && sp.state === 'clean') {
          sfx.playPop(); spawnBurst(sx, sy, 'star', 5, '#F6CE66');
        }
      }
    }
    if (!karimunState.cleanCelebrated && karimunState.spots.every(s => s.state === 'clean')) {
      karimunState.cleanCelebrated = true;
      showCheer('Karimun Kuning kinclong lagi! 🚗✨', 'both');
    }
  }

  let lastCarRect = null;

  function drawKarimunScene() {
    const groundY = H * 0.72;
    draw25DBackdrop(groundY - 18, 0);

    const togW = 264, togY = 18;
    drawCard(W / 2 - togW / 2, togY, togW, 56, 28, 'rgba(255,250,238,0.92)', 'rgba(92,67,50,0.2)', 2.5);
    const isDrive = karimunState.mode === 'drive';
    drawPill(W / 2 - togW / 2 + (isDrive ? 5 : togW / 2 + 2), togY + 5, togW / 2 - 7, 46, '#F6CE66', INK, 2);
    drawSpriteCentered('iconJalan', W / 2 - togW * 0.37, togY + 28, 34, 30);
    drawSpriteCentered('iconCuci', W / 2 + togW * 0.14, togY + 28, 30, 30);
    ctx.fillStyle = INK; ctx.font = '800 15px Quicksand, Trebuchet MS, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('Jalan', W / 2 - togW * 0.21, togY + 29);
    ctx.fillText('Cuci', W / 2 + togW * 0.27, togY + 29);
    ctx.textAlign = 'center';
    addHit('karimun-mode-drive', W / 2 - togW / 2, togY, togW / 2, 56, () => { karimunState.mode = 'drive'; sfx.playTap(); });
    addHit('karimun-mode-wash', W / 2, togY, togW / 2, 56, () => {
      karimunState.mode = 'wash';
      if (karimunState.spots.every(s => s.state === 'clean')) resetMudSpots();
      sfx.playTap();
    });

    if (isDrive) {
      // Painted lush roadside meadow + village trees, bushes & cohesive farm animals!
      drawTerrainBand('groundGrass', groundY - 34, H - groundY + 34, karimunState.scroll * 0.72);

      const span = W + 460;
      const roadsideAnimals = ['cow', 'goat', 'sheep', 'chicken', 'duck', 'cat'];
      const treeSprites = ['tree1', 'tree2', 'bush1'];
      for (let i = 0; i < 6; i++) {
        const tx = ((i * span / 6 - karimunState.scroll * 0.72) % span + span) % span - 140;
        const tKey = treeSprites[i % treeSprites.length];
        const tH = tKey === 'bush1' ? 68 : (tKey === 'tree2' ? 168 : 154);
        drawLivingSprite(tKey, tx, groundY - 8, tH, { breath: 0.005, shadow: false });

        const ax = tx + 96, aId = roadsideAnimals[i];
        drawAnimal({ id: aId, x: ax, y: groundY - 6, scale: 0.52, bounce: 0, fed: false, happyTimer: 0 }, time);
        addHit(`road-animal-${i}`, ax - 42, groundY - 72, 84, 70, () => {
          sfx.playAnimal(aId, panOf(ax)); spawnBurst(ax, groundY - 52, 'heart', 4, '#E87E8B');
        });
      }

      // Painted scrolling Indonesian countryside road (zero flat gray rectangle!)
      const roadH = 122;
      drawTerrainBand('groundRoad', groundY - 12, roadH, karimunState.scroll);

      // Properly scaled passing Indonesian Ambulance grounded cleanly on the far asphalt lane!
      const carW = clamp(W * 0.42, 230, 380);
      const carHApprox = carW / 1.87;
      if (hasSprite('ambulance') && karimunState.ambX > -0.25 && karimunState.ambX < 1.25) {
        const ambX = karimunState.ambX * W;
        const ambH = carHApprox * 0.82; // Natural realistic scale relative to the Karimun!
        const ambRect = drawLivingSprite('ambulance', ambX, groundY + 38, ambH, { breath: 0.008 });
        if (ambRect) {
          const redOn = Math.floor(time * 5) % 2 === 0;
          ctx.save();
          ctx.globalAlpha = karimunState.ambSiren > 0 ? 0.85 : 0.45;
          ctx.beginPath();
          ctx.arc(ambRect.x + ambRect.w * 0.42, ambRect.y + ambRect.h * 0.07, 11, 0, Math.PI * 2);
          ctx.fillStyle = redOn ? '#FF6B6B' : '#5EB5FF';
          ctx.fill();
          ctx.restore();
          addHit('road-ambulance', ambRect.x, ambRect.y, ambRect.w, ambRect.h, () => {
            karimunState.ambSiren = 4.5;
            sfx.shot('ambulans', { gain: 0.58, pan: panOf(ambX), bus: 'vehicle', throttle: 1.5 });
            spawnBurst(ambX, ambRect.y, 'note', 5, '#5EB5FF');
          });
        }
      }

      const bounce = Math.sin(time * (karimunState.driving ? 14 : 4)) * (karimunState.driving ? 3.5 : 1.2);
      lastCarRect = drawKarimun(W * 0.48, groundY + 82, carW, karimunState.wheelAngle, { withFamily: true, bounce });

      addHit('karimun-body-horn', lastCarRect.x, lastCarRect.y, lastCarRect.w, lastCarRect.h, () => {
        sfx.playHorn();
        spawnBurst(lastCarRect.x + lastCarRect.w * 0.9, lastCarRect.y + lastCarRect.h * 0.35, 'note', 4, '#E88F52');
      });

      const btnY = H - 94, bw = Math.min(W * 0.36, 198), bh = 74;
      drawCard(W / 2 - bw - 14, btnY, bw, bh, 26, '#FFF4D6', '#E5A93B', 3.5);
      drawSpriteCentered('iconHorn', W / 2 - bw + 28, btnY + bh / 2, 46, 46);
      ctx.fillStyle = INK; ctx.font = '800 21px Quicksand, Trebuchet MS, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Tin-Tin!', W / 2 - bw / 2 + 12, btnY + bh / 2);
      addHit('btn-horn', W / 2 - bw - 14, btnY, bw, bh, () => {
        sfx.playHorn();
        spawnBurst(lastCarRect.x + lastCarRect.w * 0.9, lastCarRect.y + lastCarRect.h * 0.35, 'note', 5, '#E88F52');
      });

      drawCard(W / 2 + 14, btnY, bw, bh, 26, karimunState.driving ? '#D5ECC8' : '#E8F3DC', '#7FB664', 3.5);
      drawSpriteCentered('iconJalan', W / 2 + 52, btnY + bh / 2, 52, 42);
      ctx.fillStyle = INK;
      ctx.fillText(karimunState.driving ? 'Wuuush!' : 'Jalan!', W / 2 + bw / 2 + 34, btnY + bh / 2);
      addHit('btn-drive', W / 2 + 14, btnY, bw, bh, () => {
        karimunState.driving = !karimunState.driving;
        if (karimunState.driving) sfx.playSample('car', 1.8, 0.38);
        else sfx.playTap();
      });
    } else {
      drawTerrainBand('groundCourtyard', groundY - 14, H - groundY + 14, -pxShift(0.5));
      drawLivingSprite('kalbuCasual', W * 0.14, groundY + 42, Math.min(H * 0.25, 165), { sway: 0.03 });

      const carW = clamp(W * 0.56, 260, 460);
      lastCarRect = drawKarimun(W * 0.52, groundY + 48, carW, 0, { withFamily: false });

      const cx = lastCarRect.x + lastCarRect.w / 2, by = lastCarRect.y + lastCarRect.h;
      for (const sp of karimunState.spots) {
        const sx = cx + sp.rx * lastCarRect.w, sy = by + sp.ry * lastCarRect.h;
        if (sp.state === 'mud') {
          ctx.beginPath(); ctx.ellipse(sx, sy, 22, 14, 0.2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(130, 88, 56, 0.85)'; ctx.fill();
        } else if (sp.state === 'soapy') {
          for (let b = 0; b < 4; b++) {
            ctx.beginPath(); ctx.arc(sx + Math.cos(b * 1.6) * 12, sy + Math.sin(b * 1.6) * 8, 13, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(225, 248, 255, 0.85)'; ctx.fill();
            ctx.strokeStyle = 'rgba(130, 195, 225, 0.85)'; ctx.lineWidth = 2; ctx.stroke();
          }
        }
      }

      addHit('karimun-wash-area', lastCarRect.x - 20, lastCarRect.y - 20, lastCarRect.w + 40, lastCarRect.h + 40, (px, py) => {
        scrubKarimunAt(px, py, lastCarRect);
      });

      const tools = [
        { id: 'soap', icon: 'iconCuci', label: 'Sabun' },
        { id: 'hose', icon: 'iconAir', label: 'Air' },
        { id: 'towel', icon: 'iconLap', label: 'Lap' },
      ];
      const barW = Math.min(W - 36, 460), pillW = (barW - 24) / 3, pillH = isPortrait ? 82 : 86;
      const barX = (W - barW) / 2, barY = H - pillH - 18;
      tools.forEach((tl, i) => {
        const px = barX + i * (pillW + 12);
        const active = karimunState.washTool === tl.id;
        drawCard(px, barY, pillW, pillH, 24, active ? '#FFF5D1' : 'rgba(252,246,234,0.9)', active ? '#E5A93B' : 'rgba(92,67,50,0.2)', active ? 4 : 2.5);
        drawSpriteCentered(tl.icon, px + pillW / 2, barY + pillH * 0.41, pillW * 0.52, pillH * 0.52);
        ctx.fillStyle = INK; ctx.font = '800 15px Quicksand, Trebuchet MS, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(tl.label, px + pillW / 2, barY + pillH * 0.81);
        addHit(`wash-tool-${tl.id}`, px, barY, pillW, pillH, () => { karimunState.washTool = tl.id; sfx.playTap(); });
      });
    }
  }

  // --------------------------------------------------------------------------
  // 14. BEDTIME GARAGE ENDING ("Parkir & Istirahat / Garasi & Tidur")
  // --------------------------------------------------------------------------
  const bedState = { t: 0 };
  function initBedtime() { bedState.t = 0; sfx.playLullaby(); }
  function updateBedtime(dt) { bedState.t = Math.min(10, bedState.t + dt); }

  function drawBedtimeScene() {
    const nightMix = clamp(bedState.t / 2.2, 0, 1);
    const parkProg = easeInOut(clamp((bedState.t - 0.3) / 3.4, 0, 1));
    const doorProg = easeInOut(clamp((bedState.t - 3.6) / 1.8, 0, 1));
    const groundY = H * 0.74;

    draw25DBackdrop(groundY - 12, nightMix);
    drawTerrainBand('groundCourtyard', groundY - 12, H - groundY + 12, 0, nightMix);

    const s = clamp(Math.min(W / 920, H / 650), 0.62, 1.15);
    const garW = 350 * s, garH = 215 * s;
    const garX = W - garW - Math.max(18, W * 0.04);
    const garY = groundY - garH + 24;

    if (hasSprite('garage')) {
      drawLivingSprite('garage', garX + garW / 2, groundY + 26, garH * 1.16, { breath: 0 });
    } else {
      roundRectPath(garX + 16 * s, garY + 46 * s, garW - 32 * s, garH - 46 * s, 8);
      ctx.fillStyle = '#F7DDA0'; ctx.fill();
      ctx.fillStyle = '#8F6248';
      ctx.fillRect(garX, garY + 36 * s, 22 * s, garH - 36 * s);
      ctx.fillRect(garX + garW - 22 * s, garY + 36 * s, 22 * s, garH - 36 * s);
      ctx.beginPath();
      ctx.moveTo(garX - 16 * s, garY + 44 * s); ctx.lineTo(garX + garW / 2, garY - 22 * s);
      ctx.lineTo(garX + garW + 16 * s, garY + 44 * s); ctx.closePath();
      ctx.fillStyle = '#734B3A'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
    }

    // Realistic Tractor & Yellow Karimun gently rolling into the cozy garage doorway
    const tractorX = lerp(W * 0.16, garX + garW * 0.36, parkProg);
    const carX = lerp(W * 0.34, garX + garW * 0.65, parkProg);
    drawRealisticVehicle('tractor', tractorX, groundY + 14, 76 * s, { working: parkProg < 0.98 });
    drawKarimun(carX, groundY + 18, 108 * s, parkProg * 10, {
      withFamily: false, headlightAlpha: (1 - doorProg) * 0.7,
    });

    // Cozy semi-lowered shutter clipped neatly inside the wooden garage doorway
    const bayX = garX + garW * 0.255;
    const bayW = garW * 0.49;
    const bayTop = garY + garH * 0.36;
    const shutterH = garH * 0.36 * doorProg;
    if (shutterH > 2) {
      roundRectPath(bayX, bayTop, bayW, shutterH, 3);
      ctx.fillStyle = 'rgba(217, 195, 163, 0.95)'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    }

    if (doorProg > 0.3) {
      ctx.save();
      ctx.globalAlpha = doorProg;
      ctx.fillStyle = '#FFF4C2';
      ctx.font = `800 ${Math.round(28 * s)}px Quicksand, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('Zzz...', garX + garW * 0.5, garY - 24 * s - Math.sin(time * 2) * 8);
      ctx.restore();
    }

    const famY = groundY + 24, ch = Math.min(H * 0.25, 175);
    drawLivingSprite('ayah', W * 0.14, famY, ch * 1.05, { sway: 0.03 });
    drawLivingSprite('kalbuCasual', W * 0.25, famY + 4, ch * 0.85, { sway: -0.03 });
    drawLivingSprite('ibu', W * 0.36, famY, ch * 1.02, { sway: 0.03 });

    const msgW = Math.min(W * 0.82, 460);
    drawCard(W / 2 - msgW / 2, H * 0.11, msgW, 74, 28, 'rgba(46, 54, 86, 0.76)', 'rgba(252, 230, 148, 0.5)', 2.5);
    ctx.fillStyle = '#FFF7DB';
    ctx.font = `800 ${isPortrait ? 19 : 23}px Quicksand, Trebuchet MS, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Selamat Istirahat, Kalbu 🌙', W / 2, H * 0.11 + 26);
    ctx.font = `600 ${isPortrait ? 14 : 16}px Quicksand, Trebuchet MS, sans-serif`;
    ctx.fillStyle = '#DCE3F5';
    ctx.fillText('Karimun & Traktor sudah parkir bobo di garasi', W / 2, H * 0.11 + 52);

    const rbW = 148, rbH = 48, rbX = 22, rbY = H - rbH - 22;
    drawPill(rbX, rbY, rbW, rbH, 'rgba(255,250,238,0.22)', 'rgba(255,244,194,0.45)', 2);
    ctx.fillStyle = '#FFF4C2'; ctx.font = '700 16px Quicksand, sans-serif';
    ctx.fillText('☀ Main Lagi', rbX + rbW / 2, rbY + rbH / 2 + 1);
    addHit('bedtime-restart', rbX, rbY, rbW, rbH, () => goToScene('home'));
  }

  // --------------------------------------------------------------------------
  // 15. UNIFIED POINTER / TOUCH INPUT + 2.5D PARALLAX TRACKING
  // --------------------------------------------------------------------------
  let pointerDown = false;
  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sfx.unlock();
    musicVolPanel.classList.add('hidden');
    pointerDown = true;
    const { x, y } = getCanvasPos(e);
    parallax.targetX = (x / W - 0.5) * 2;
    parallax.targetY = (y / H - 0.5) * 2;

    for (let i = hitTargets.length - 1; i >= 0; i--) {
      const h = hitTargets[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        if (h.foodId) {
          animalState.draggingFood = h.foodId;
          animalState.dragX = x; animalState.dragY = y;
        }
        if (h.onTap) h.onTap(x, y);
        return;
      }
    }
    sfx.playTap();
    spawnBurst(x, y, 'star', 3, '#F6CE66');
  }, { passive: false });

  canvas.addEventListener('pointermove', (e) => {
    const { x, y } = getCanvasPos(e);
    parallax.targetX = (x / W - 0.5) * 2;
    parallax.targetY = (y / H - 0.5) * 2;
    if (!pointerDown) return;
    e.preventDefault();
    if (scene === 'animals' && animalState.draggingFood) {
      animalState.dragX = x; animalState.dragY = y;
    } else if (scene === 'karimun' && karimunState.mode === 'wash') {
      scrubKarimunAt(x, y, lastCarRect);
    }
  }, { passive: false });

  function handlePointerEnd(e) {
    if (!pointerDown) return;
    pointerDown = false;
    const { x, y } = getCanvasPos(e);
    if (scene === 'animals' && animalState.draggingFood) {
      const food = animalState.draggingFood;
      animalState.draggingFood = null;
      for (const h of hitTargets) {
        if (h.animalRef && x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
          tapOrFeedAnimal(h.animalRef, food);
          animalState.selectedFood = null;
          break;
        }
      }
    }
  }
  canvas.addEventListener('pointerup', handlePointerEnd);
  canvas.addEventListener('pointercancel', handlePointerEnd);

  // --------------------------------------------------------------------------
  // 16. MAIN 60FPS ANIMATION LOOP
  // --------------------------------------------------------------------------
  let lastTs = performance.now();
  function frame(now) {
    const dt = Math.min((now - lastTs) / 1000, 0.05);
    lastTs = now;
    time += dt;

    updateParallax(dt);
    updateMotion(dt);
    if (scene === 'construction') updateConstruction(dt);
    else if (scene === 'farm') updateFarm(dt);
    else if (scene === 'animals') updateAnimals(dt);
    else if (scene === 'karimun') updateKarimun(dt);
    else if (scene === 'bedtime') updateBedtime(dt);
    updateParticles(dt);
    declareSceneAudio();

    hitTargets = [];
    ctx.save();
    if (cam.zoom !== 1 || cam.shake > 0.1) {
      const sx = (Math.random() - 0.5) * cam.shake;
      const sy = (Math.random() - 0.5) * cam.shake;
      ctx.translate(W / 2 + sx, H / 2 + sy);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(-W / 2, -H / 2);
    }
    if (scene === 'home') drawHomeScene();
    else if (scene === 'construction') drawConstructionScene();
    else if (scene === 'farm') drawFarmScene();
    else if (scene === 'animals') drawAnimalsScene();
    else if (scene === 'karimun') drawKarimunScene();
    else if (scene === 'bedtime') drawBedtimeScene();

    drawAmbientLife(scene === 'bedtime');
    drawParticles();
    drawCelebrationFamily();
    ctx.restore();

    // Subtle matte gouache paper grain finish across the viewport
    if (paperPattern) {
      ctx.save();
      ctx.fillStyle = paperPattern;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    drawSceneTransition();

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
