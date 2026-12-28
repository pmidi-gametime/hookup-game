// Procedural Web Audio Synthesizer for HOOKUP (zero external audio files)
export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastStep = 0;
    this.ambienceStarted = false;
    this.cafeAudio = null;
    this.cafeVol = 0;
    this.cityAudio = null;
    this.cityVol = 0;
    this.loungeAudio = null;
    this.loungeVol = 0;
    this.velvetAudio = null;
    this.velvetVol = 0;
    this.loftAudio = null;
    this.loftVol = 0;
    this.barAudio = null;
    this.barVol = 0;
    this.barSource = null;
    this.barAnalyser = null;
    this.barGain = null;
    this.barFreqData = null;
  }

  _initBarMusic() {
    if (this.barAudio) return this.barAudio;
    const a = new Audio("assets/music/omalleys_peter_gunn.mp3");
    a.loop = true;
    a.preload = "auto";
    a.volume = 0;
    this.barAudio = a;
    return a;
  }

  _attachBarAnalyser() {
    if (this.barAnalyser || !this.barAudio || !this.ctx) return;
    try {
      const src = this.ctx.createMediaElementSource(this.barAudio);
      const analyser = this.ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.72;
      const gain = this.ctx.createGain();
      gain.gain.value = this.barVol;
      src.connect(analyser).connect(gain).connect(this.ctx.destination);
      this.barAudio.volume = 1; // GainNode now controls live volume cleanly!
      this.barSource = src;
      this.barAnalyser = analyser;
      this.barGain = gain;
      this.barFreqData = new Uint8Array(analyser.frequencyBinCount);
    } catch (_) {
      // Fallback: plain HTMLAudio volume still works seamlessly
    }
  }

  // Smooth spatial fade-in/out for the user's live Peter Gunn MP3 at O'Malley's Dive!
  updateBarMusic(dt, targetVol) {
    const goal = this.muted ? 0 : Math.max(0, Math.min(1, targetVol));
    if (goal <= 0.005 && !this.barAudio) return;
    const a = this._initBarMusic();

    if (goal > 0.01) {
      if (this.ctx && this.ctx.state === "running") {
        this._attachBarAnalyser();
      } else if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().then(() => this._attachBarAnalyser()).catch(() => {});
      }
      if (a.paused) a.play().catch(() => {});
    }

    this.barVol += (goal - this.barVol) * Math.min(1, dt * 3.5);
    if (this.barVol < 0.004 && goal <= 0.005) {
      this.barVol = 0;
      if (this.barGain) this.barGain.gain.value = 0;
      else a.volume = 0;
      if (!a.paused) a.pause();
    } else {
      const v = Math.max(0, Math.min(1, this.barVol));
      if (this.barGain) this.barGain.gain.value = v;
      else a.volume = v;
    }
  }

  // Real-time audio timing + FFT bass/mid/high energy for O'Malley's Dive live band animation!
  getBarBandState() {
    if (!this.barAudio || this.barAudio.paused || this.muted || this.barVol <= 0.005) {
      return { playing: false, time: 0, bass: 0, mid: 0, high: 0, energy: 0 };
    }
    let bass = 0;
    let mid = 0;
    let high = 0;
    if (this.barAnalyser && this.barFreqData) {
      this.barAnalyser.getByteFrequencyData(this.barFreqData);
      const d = this.barFreqData;
      // fftSize 256 -> 128 bins (~172 Hz/bin at 44.1kHz):
      // Bass: bins 0..3 (kick drum, bass guitar, low bari sax)
      // Mid:  bins 4..16 (bari sax growl & electric guitar body)
      // High: bins 17..48 (cymbals, snare crack, guitar twang)
      let bSum = 0;
      for (let i = 0; i <= 3; i++) bSum += d[i];
      bass = bSum / (4 * 255);

      let mSum = 0;
      for (let i = 4; i <= 16; i++) mSum += d[i];
      mid = mSum / (13 * 255);

      let hSum = 0;
      for (let i = 17; i <= 48; i++) hSum += d[i];
      high = hSum / (32 * 255);
    }
    return {
      playing: true,
      time: this.barAudio.currentTime || 0,
      bass: Math.min(1, bass * 1.25),
      mid: Math.min(1, mid * 1.45),
      high: Math.min(1, high * 1.75),
      energy: Math.min(1, (bass + mid + high) * 0.5)
    };
  }

  _updateSimpleLoop(audioKey, volKey, srcUrl, dt, targetVol, fadeRate = 3.2) {
    const goal = this.muted ? 0 : Math.max(0, Math.min(1, targetVol));
    if (goal <= 0.005 && !this[audioKey]) return;
    let a = this[audioKey];
    if (!a) {
      a = new Audio(srcUrl);
      a.loop = true;
      a.preload = "auto";
      a.volume = 0;
      this[audioKey] = a;
    }

    if (goal > 0.01 && a.paused) {
      a.play().catch(() => {});
    }
    this[volKey] += (goal - this[volKey]) * Math.min(1, dt * fadeRate);
    if (this[volKey] < 0.004 && goal <= 0.005) {
      this[volKey] = 0;
      a.volume = 0;
      if (!a.paused) a.pause();
    } else {
      a.volume = Math.max(0, Math.min(1, this[volKey]));
    }
  }

  // Smooth spatial fade-in/out for the custom looping jazz-blues vinyl track inside Bleeker Vinyl & Cafe!
  updateCafeMusic(dt, targetVol) {
    this._updateSimpleLoop("cafeAudio", "cafeVol", "assets/music/vinyl_cafe_loop.mp3", dt, targetVol, 3.5);
  }

  // Looping NYC outdoor city street & rooftop ambience!
  updateCityAmbience(dt, targetVol) {
    this._updateSimpleLoop("cityAudio", "cityVol", "assets/music/city_sounds.mp3", dt, targetVol, 2.8);
  }

  // Looping Ipanema Daydream bossa-jazz track inside stores, lobbies & apartments without other music!
  updateLoungeMusic(dt, targetVol) {
    this._updateSimpleLoop("loungeAudio", "loungeVol", "assets/music/ipanema_daydream.mp3", dt, targetVol, 3.0);
  }

  // Looping funky lounge groove inside The Velvet Tap (with soft street-doorway fade bleed!)
  updateVelvetMusic(dt, targetVol) {
    this._updateSimpleLoop("velvetAudio", "velvetVol", "assets/music/velvet_tap_loop.mp3", dt, targetVol, 3.5);
  }

  // Custom looping music track inside the player's own 2F apartment (Your Midtown Loft)!
  updatePlayerAptMusic(dt, targetVol) {
    this._updateSimpleLoop("loftAudio", "loftVol", "assets/music/player_apt_loop.mp3", dt, targetVol, 3.2);
  }

  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.muted) {
      for (const a of [this.cafeAudio, this.cityAudio, this.loungeAudio, this.velvetAudio, this.loftAudio]) {
        if (a && !a.paused) {
          a.volume = 0;
          a.pause();
        }
      }
      if (this.barAudio && !this.barAudio.paused) {
        if (this.barGain) this.barGain.gain.value = 0;
        else this.barAudio.volume = 0;
        this.barAudio.pause();
      }
    }
  }

  noiseBuffer(ctx, duration = 0.25) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  playWhoosh(pitch = 1.0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(ctx, 0.16);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(500 * pitch, t);
    filter.frequency.exponentialRampToValueAtTime(170 * pitch, t + 0.14);
    filter.Q.value = 1.6;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.18, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t);
  }

  playPunchHit(heavy = false) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;

    // Sub-bass body thump
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(heavy ? 185 : 145, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + (heavy ? 0.26 : 0.16));
    const g = ctx.createGain();
    g.gain.setValueAtTime(heavy ? 0.55 : 0.38, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (heavy ? 0.28 : 0.18));
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.3);

    // Crisp slap crack
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(ctx, 0.12);
    const hp = ctx.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.value = heavy ? 1300 : 1800;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(heavy ? 0.42 : 0.28, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    src.connect(hp).connect(ng).connect(ctx.destination);
    src.start(t);
  }

  playCarSmash(isTaxi = false) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;

    // NYC double taxi horn ONLY when player is hit by a taxi!
    if (isTaxi) {
      [340, 425].forEach((freq) => {
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(freq, t);
        o.frequency.exponentialRampToValueAtTime(freq * 0.65, t + 0.45);
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 1100;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.14, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
        o.connect(lp).connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t + 0.5);
      });
    }

    const boom = ctx.createOscillator();
    boom.type = "sine";
    boom.frequency.setValueAtTime(120, t);
    boom.frequency.exponentialRampToValueAtTime(26, t + 0.7);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.6, t);
    bg.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
    boom.connect(bg).connect(ctx.destination);
    boom.start(t);
    boom.stop(t + 0.75);

    const crash = ctx.createBufferSource();
    crash.buffer = this.noiseBuffer(ctx, 0.35);
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.45, t);
    cg.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
    crash.connect(cg).connect(ctx.destination);
    crash.start(t);
  }

  playHorn() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    [392, 493.88].forEach((f) => {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(f, t);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 1200;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.08, t);
      g.gain.setValueAtTime(0.08, t + 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      o.connect(lp).connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.3);
    });
  }

  playDrink() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    // Glass clink + gulp tone
    [1680, 2240].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(f, t + i * 0.04);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.12, t + i * 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.04 + 0.22);
      o.connect(g).connect(ctx.destination);
      o.start(t + i * 0.04);
      o.stop(t + i * 0.04 + 0.24);
    });
  }

  playDoor(slide = false) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    if (slide) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer(ctx, 0.22);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(900, t);
      bp.frequency.linearRampToValueAtTime(1400, t + 0.2);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.07, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.21);
      src.connect(bp).connect(g).connect(ctx.destination);
      src.start(t);
    } else {
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(220, t);
      o.frequency.exponentialRampToValueAtTime(110, t + 0.14);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.16);
    }
  }

  playStep(indoor = false) {
    const now = performance.now();
    if (now - this.lastStep < 320) return;
    this.lastStep = now;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    // Soft crisp shoe scuff/tap (subtle filtered noise instead of bassy sine drum thud!)
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(ctx, 0.045);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = indoor ? 720 : 520;
    bp.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.028, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(t);
  }

  playChime(good = true) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = good ? [523.25, 659.25, 783.99] : [310, 240];
    notes.forEach((f, idx) => {
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(f, t + idx * 0.075);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.11, t + idx * 0.075);
      g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.075 + 0.28);
      o.connect(g).connect(ctx.destination);
      o.start(t + idx * 0.075);
      o.stop(t + idx * 0.075 + 0.3);
    });
  }

  playBounce() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.14);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.16);
  }

  playExplosion() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;

    // Massive sub-bass shockwave boom
    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(105, t);
    sub.frequency.exponentialRampToValueAtTime(22, t + 1.15);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.75, t);
    sg.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
    sub.connect(sg).connect(ctx.destination);
    sub.start(t);
    sub.stop(t + 1.25);

    // Roaring low-pass explosion crackle
    const roar = ctx.createBufferSource();
    roar.buffer = this.noiseBuffer(ctx, 1.3);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(1400, t);
    lp.frequency.exponentialRampToValueAtTime(140, t + 1.25);
    const rg = ctx.createGain();
    rg.gain.setValueAtTime(0.65, t);
    rg.gain.exponentialRampToValueAtTime(0.001, t + 1.25);
    roar.connect(lp).connect(rg).connect(ctx.destination);
    roar.start(t);
  }

  playSquirt() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(ctx, 0.24);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1600, t);
    bp.frequency.exponentialRampToValueAtTime(420, t + 0.22);
    bp.Q.value = 3.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.01, t);
    g.gain.linearRampToValueAtTime(0.32, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.23);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(t);
  }

  playBoing() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(190, t);
    o.frequency.exponentialRampToValueAtTime(115, t + 0.12);
    o.frequency.exponentialRampToValueAtTime(240, t + 0.24);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.28);
  }

  playBeatPop(step = 1) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const base = 320 + Math.min(step, 16) * 28;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(base, t);
    o.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.09);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.12);
  }

  playSparkleWin() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(f, t + idx * 0.08);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.14, t + idx * 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.08 + 0.3);
      o.connect(g).connect(ctx.destination);
      o.start(t + idx * 0.08);
      o.stop(t + idx * 0.08 + 0.32);
    });
  }

  playGulp() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(210, t);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.08);
    o.frequency.exponentialRampToValueAtTime(180, t + 0.14);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.11, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.16);
  }

  playSplash() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(ctx, 0.16);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1400, t);
    bp.frequency.exponentialRampToValueAtTime(600, t + 0.15);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(t);
  }

  playCorkPop() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    // Crisp hollow champagne cork POP!
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(175, t);
    o.frequency.exponentialRampToValueAtTime(760, t + 0.055);
    o.frequency.exponentialRampToValueAtTime(110, t + 0.13);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.45, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.15);

    // Fizzy champagne spray hiss
    const hiss = ctx.createBufferSource();
    hiss.buffer = this.noiseBuffer(ctx, 0.55);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 2400;
    const hg = ctx.createGain();
    hg.gain.setValueAtTime(0.24, t + 0.03);
    hg.gain.exponentialRampToValueAtTime(0.001, t + 0.54);
    hiss.connect(hp).connect(hg).connect(ctx.destination);
    hiss.start(t + 0.03);
  }

  playTripStart(tripType = "acid") {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    // Distinct psychedelic start audio for each of the 3 alley stash trips!
    const notes = tripType === "shrooms"
      ? [196.0, 246.94, 293.66, 369.99, 440.0, 587.33]
      : tripType === "stardust"
        ? [329.63, 440.0, 554.37, 659.25, 880.0, 1108.73]
        : [261.63, 329.63, 392.0, 493.88, 587.33, 783.99];
    const step = tripType === "stardust" ? 0.055 : tripType === "shrooms" ? 0.11 : 0.085;
    notes.forEach((freq, i) => {
      const o = ctx.createOscillator();
      o.type = tripType === "stardust" ? "sawtooth" : (i % 2 === 0 ? "triangle" : "sine");
      const start = t + i * step;
      o.frequency.setValueAtTime(freq, start);
      o.frequency.exponentialRampToValueAtTime(freq * (tripType === "shrooms" ? 1.08 : 1.20), start + 0.85);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(tripType === "stardust" ? 0.075 : 0.11, start + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.95);
      o.connect(g).connect(ctx.destination);
      o.start(start);
      o.stop(start + 1.0);
    });
  }
}
