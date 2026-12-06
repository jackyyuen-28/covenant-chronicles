"use strict";

/* ============ 聖所交響配樂與音效引擎 (Polyphonic Harp, Flute, Strings & Reverb) ============ */
const BiblicalAudio = {
  ctx: null,
  masterGain: null,
  dryGain: null,
  wetGain: null,
  reverbNode: null,
  enabled: true,
  bgmEnabled: true,
  bgmTimer: null,
  currentEra: "map",
  stepIdx: 0,
  autoStarted: false,

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();

      // 主音量與柔和壓縮限制器（確保音色圓潤不刺耳）
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.02;
      comp.release.value = 0.25;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.78;
      this.masterGain.connect(comp);
      comp.connect(this.ctx.destination);

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.value = 0.75;
      this.dryGain.connect(this.masterGain);

      this.wetGain = this.ctx.createGain();
      this.wetGain.gain.value = 0.42;
      this.wetGain.connect(this.masterGain);

      // 自製 2.4 秒聖殿迴響脈衝響應 (Convolver Reverb)
      this.reverbNode = this.ctx.createConvolver();
      const rate = this.ctx.sampleRate;
      const len = Math.floor(rate * 2.4);
      const impulse = this.ctx.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const decay = Math.pow(1 - i / len, 2.8);
          const white = (Math.random() * 2 - 1) * decay;
          lp = lp * 0.65 + white * 0.35; // 溫暖木質聖所低通殘響
          data[i] = lp * 0.55;
        }
      }
      this.reverbNode.buffer = impulse;
      this.reverbNode.connect(this.wetGain);
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  },

  bindAutoUnlock() {
    if (this.autoStarted) return;
    const unlock = () => {
      this.init();
      if (this.bgmEnabled && !this.bgmTimer) {
        this.startBGM(this.currentEra || "map");
      }
      this.autoStarted = true;
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
  },

  toggleBGM() {
    this.bgmEnabled = !this.bgmEnabled;
    const label = this.bgmEnabled ? "🎵 聖樂 BGM：開" : "🔇 聖樂 BGM：關";
    const labelSm = this.bgmEnabled ? "🎵 BGM：開" : "🔇 BGM：關";
    const b1 = document.getElementById("btn-bgm-toggle");
    const b2 = document.getElementById("btn-bgm-game");
    if (b1) b1.textContent = label;
    if (b2) b2.textContent = labelSm;
    if (this.bgmEnabled) {
      this.startBGM(this.currentEra);
      this.playHarpChord([440, 554.37, 659.25]);
    } else {
      this.stopBGM();
    }
  },

  stopBGM() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  },

  // 音名轉頻率工具
  freq(note) {
    if (!note) return 0;
    const map = { C:0, "C#":1, Db:1, D:2, "D#":3, Eb:3, E:4, F:5, "F#":6, Gb:6, G:7, "G#":8, Ab:8, A:9, "A#":10, Bb:10, B:11 };
    const m = /^([A-G][#b]?)(\d)$/.exec(note);
    if (!m) return 440;
    const midi = (parseInt(m[2], 10) + 1) * 12 + map[m[1]];
    return 440 * Math.pow(2, (midi - 69) / 12);
  },

  // 1. 悠揚豎琴撥弦 (Golden Concert Harp)
  _playHarp(freq, dur = 1.6, vol = 0.085, delay = 0) {
    if (!this.ctx || !freq) return;
    const t0 = this.ctx.currentTime + delay;
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    o1.type = "triangle";
    o2.type = "sine";
    o1.frequency.setValueAtTime(freq, t0);
    o2.frequency.setValueAtTime(freq * 2, t0);

    lp.type = "lowpass";
    lp.frequency.setValueAtTime(2800, t0);
    lp.frequency.exponentialRampToValueAtTime(700, t0 + dur * 0.8);

    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0002, t0 + dur);

    o1.connect(lp); o2.connect(lp);
    lp.connect(g);
    g.connect(this.dryGain);
    g.connect(this.reverbNode);

    o1.start(t0); o2.start(t0);
    o1.stop(t0 + dur + 0.05); o2.stop(t0 + dur + 0.05);
  },

  // 2. 牧羊人長笛 / 抒情木管 (Lyrical Flute with Gentle Vibrato)
  _playFlute(freq, dur = 0.9, vol = 0.095, delay = 0) {
    if (!this.ctx || !freq) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const oSub = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = "sine";
    oSub.type = "triangle";
    osc.frequency.setValueAtTime(freq, t0);
    oSub.frequency.setValueAtTime(freq * 2, t0);

    // 細膩自然的呼吸揉音 (Vibrato)
    lfo.frequency.setValueAtTime(4.8, t0);
    lfoGain.gain.setValueAtTime(freq * 0.008, t0);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    lp.type = "lowpass";
    lp.frequency.setValueAtTime(1900, t0);

    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.09);
    g.gain.setValueAtTime(vol * 0.88, t0 + dur * 0.65);
    g.gain.exponentialRampToValueAtTime(0.0002, t0 + dur);

    const subGain = this.ctx.createGain();
    subGain.gain.value = 0.16;

    osc.connect(lp);
    oSub.connect(subGain); subGain.connect(lp);
    lp.connect(g);
    g.connect(this.dryGain);
    g.connect(this.reverbNode);

    osc.start(t0); oSub.start(t0); lfo.start(t0);
    osc.stop(t0 + dur + 0.06); oSub.stop(t0 + dur + 0.06); lfo.stop(t0 + dur + 0.06);
  },

  // 3. 溫暖弦樂合奏襯底 (Lush Warm Strings Pad)
  _playStringsChord(notes, dur = 2.6, vol = 0.032) {
    if (!this.ctx || !notes || !notes.length) return;
    const t0 = this.ctx.currentTime;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(1150, t0);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.48);
    g.gain.setValueAtTime(vol * 0.9, t0 + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0002, t0 + dur);

    lp.connect(g);
    g.connect(this.dryGain);
    g.connect(this.reverbNode);

    for (const n of notes) {
      const f = this.freq(n);
      for (const detune of [-5, 5]) {
        const osc = this.ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t0);
        osc.detune.setValueAtTime(detune, t0);
        osc.connect(lp);
        osc.start(t0);
        osc.stop(t0 + dur + 0.06);
      }
    }
  },

  startBGM(era = "map") {
    this.currentEra = era;
    this.stopBGM();
    if (!this.bgmEnabled) return;
    this.init();

    // 六大聖史時期＋大地圖 專屬優美旋律與古典和聲進行 (16 拍一循環，每拍 380~440ms，溫潤抒情)
    const SUITES = {
      // 大地圖 & 五經：伊甸晨曦 (D 大調悠揚田園豎琴與長笛，如三國志8大地圖主題曲)
      map: {
        stepMs: 420,
        chords: [
          ["D3","A3","F#4"], ["A2","E3","C#4"], ["B2","F#3","D4"], ["F#2","C#3","A3"],
          ["G2","D3","B3"],  ["D3","A3","F#4"], ["E3","B3","G4"],  ["A2","E3","C#4"]
        ],
        arp: ["D4","F#4","A4","D5", "A3","C#4","E4","A4", "B3","D4","F#4","B4", "F#3","A3","C#4","F#4",
              "G3","B3","D4","G4",  "D4","F#4","A4","D5", "E4","G4","B4","E5",  "A3","C#4","E4","A4"],
        mel: ["F#5",null,"E5","D5", "E5",null,"C#5",null, "D5","E5","F#5","A5", "F#5",null,null,null,
              "G5",null,"F#5","E5", "F#5",null,"D5",null, "E5","D5","B4","D5", "E5",null,null,null]
      },
      pentateuch: {
        stepMs: 440,
        chords: [
          ["D3","A3","F4"], ["Bb2","F3","D4"], ["C3","G3","E4"], ["A2","E3","C#4"],
          ["D3","A3","F4"], ["G2","D3","Bb3"], ["A2","E3","C#4"], ["D3","A3","D4"]
        ],
        arp: ["D4","F4","A4","D5", "Bb3","D4","F4","Bb4", "C4","E4","G4","C5", "A3","C#4","E4","A4",
              "D4","F4","A4","D5", "G3","Bb3","D4","G4",  "A3","E4","A4","C#5","D4","F4","A4","D5"],
        mel: ["A5",null,"G5","F5", "F5","E5","D5",null, "E5",null,"G5","E5", "E5",null,null,null,
              "F5","G5","A5","Bb5", "G5",null,"F5","D5", "E5",null,"C#5",null, "D5",null,null,null]
      },
      // 士師征服：英氣多利亞行板 (F 大調/D 小調英雄管弦，振奮而不嘈雜)
      joshua: {
        stepMs: 375,
        chords: [
          ["F3","C4","A4"], ["C3","G3","E4"], ["D3","A3","F4"], ["Bb2","F3","D4"],
          ["F3","C4","A4"], ["G3","D4","Bb4"],["C3","G3","E4"], ["F3","C4","A4"]
        ],
        arp: ["F4","A4","C5","F5", "C4","E4","G4","C5", "D4","F4","A4","D5", "Bb3","D4","F4","Bb4",
              "F4","A4","C5","F5", "G4","Bb4","D5","G5","C4","G4","C5","E5", "F4","A4","C5","F5"],
        mel: ["C5",null,"F5","G5", "A5",null,"G5","E5", "F5",null,"D5","F5", "D5",null,"C5",null,
              "A5",null,"C6","Bb5","G5",null,"A5","G5", "E5","F5","G5","E5", "F5",null,null,null]
      },
      // 大衛列王：金色詩琴協奏 (G 大調溫暖華麗豎琴與弦樂)
      kingdom: {
        stepMs: 400,
        chords: [
          ["G3","D4","B4"], ["D3","A3","F#4"], ["E3","B3","G4"], ["B2","F#3","D4"],
          ["C3","G3","E4"], ["G3","D4","B4"],  ["A2","E3","C4"], ["D3","A3","F#4"]
        ],
        arp: ["G4","B4","D5","G5", "D4","F#4","A4","D5", "E4","G4","B4","E5", "B3","D4","F#4","B4",
              "C4","E4","G4","C5", "G4","B4","D5","G5",  "A3","C4","E4","A4", "D4","F#4","A4","D5"],
        mel: ["B5",null,"A5","G5", "A5",null,"F#5",null, "G5","A5","B5","D6", "B5",null,"F#5",null,
              "E5","F#5","G5","E5","D5",null,"B4",null, "C5","E5","G5","F#5","D5",null,null,null]
      },
      // 先知歸回：守望沉思曲 (E 小調溫柔弦樂與清脆鐘琴)
      prophets: {
        stepMs: 460,
        chords: [
          ["E3","B3","G4"], ["C3","G3","E4"], ["D3","A3","F#4"], ["B2","F#3","D#4"],
          ["E3","B3","G4"], ["A2","E3","C4"], ["B2","F#3","D#4"], ["E3","B3","E4"]
        ],
        arp: ["E4","G4","B4","E5", "C4","E4","G4","C5", "D4","F#4","A4","D5", "B3","D#4","F#4","B4",
              "E4","G4","B4","E5", "A3","C4","E4","A4", "B3","D#4","F#4","B4", "E4","G4","B4","E5"],
        mel: ["B5",null,"G5","A5", "G5",null,"E5",null, "F#5","G5","A5","F#5","D#5",null,null,null,
              "E5","F#5","G5","B5","A5",null,"E5",null, "F#5",null,"D#5",null,"E5",null,null,null]
      },
      // 四福音書：加利利清晨 (C 大調純淨柔和牧笛與豎琴)
      gospels: {
        stepMs: 430,
        chords: [
          ["C3","G3","E4"], ["G2","D3","B3"], ["A2","E3","C4"], ["E2","B2","G3"],
          ["F2","C3","A3"], ["C3","G3","E4"], ["D3","A3","F4"], ["G2","D3","B3"]
        ],
        arp: ["C4","E4","G4","C5", "G3","B3","D4","G4", "A3","C4","E4","A4", "E3","G3","B3","E4",
              "F3","A3","C4","F4", "C4","E4","G4","C5", "D4","F4","A4","D5", "G3","B3","D4","G4"],
        mel: ["E5",null,"G5","A5", "G5",null,"D5",null, "C5","D5","E5","G5", "E5",null,null,null,
              "F5",null,"E5","D5", "E5",null,"C5",null, "D5","C5","A4","C5", "D5",null,null,null]
      },
      // 使徒行傳與新耶路撒冷：天上榮耀頌歌 (A 大調明亮溫暖)
      acts: {
        stepMs: 390,
        chords: [
          ["A3","E4","C#5"], ["E3","B3","G#4"], ["F#3","C#4","A4"], ["D3","A3","F#4"],
          ["A3","E4","C#5"], ["B2","F#3","D4"], ["E3","B3","G#4"],  ["A3","E4","C#5"]
        ],
        arp: ["A4","C#5","E5","A5", "E4","G#4","B4","E5", "F#4","A4","C#5","F#5", "D4","F#4","A4","D5",
              "A4","C#5","E5","A5", "D4","F#4","B4","D5", "E4","G#4","B4","E5",   "A4","C#5","E5","A5"],
        mel: ["E5",null,"A5","B5", "C#6",null,"B5","G#5","A5",null,"F#5","A5", "F#5",null,"E5",null,
              "C#6",null,"E6","D6","B5",null,"D6","B5",  "G#5","A5","B5","G#5","A5",null,null,null]
      }
    };

    const suite = SUITES[era] || SUITES.map;
    this.stepIdx = 0;

    const tick = () => {
      if (!this.bgmEnabled || !this.ctx || this.ctx.state !== "running") return;
      const i = this.stepIdx % 32;

      // 每 4 拍切換一個和弦的溫暖弦樂襯底
      if (i % 4 === 0) {
        const chordIdx = Math.floor(i / 4) % suite.chords.length;
        this._playStringsChord(suite.chords[chordIdx], (suite.stepMs * 4.2) / 1000, 0.028);
      }

      // 每一拍流暢撥動豎琴琶音
      const arpNote = suite.arp[i];
      if (arpNote) {
        this._playHarp(this.freq(arpNote), 1.45, 0.068, 0);
      }

      // 抒情長笛主旋律（帶休止符呼吸感）
      const melNote = suite.mel[i];
      if (melNote) {
        const durSec = (suite.mel[(i + 1) % 32] === null ? 1.05 : 0.55);
        this._playFlute(this.freq(melNote), durSec, 0.075, 0.02);
      }

      // 士師／啟示錄章節加入輕柔溫潤定音鼓脈動（僅每8拍輕叩一次）
      if ((era === "joshua" || era === "acts") && i % 8 === 0) {
        this._softTimpani(0.055);
      }

      this.stepIdx++;
    };

    tick();
    this.bgmTimer = setInterval(tick, suite.stepMs);
  },

  _softTimpani(vol = 0.08) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(110, t0);
    osc.frequency.exponentialRampToValueAtTime(55, t0 + 0.25);
    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.35);
    osc.connect(g);
    g.connect(this.dryGain);
    g.connect(this.reverbNode);
    osc.start(t0); osc.stop(t0 + 0.38);
  },

  playHarpNote(freq = 440, dur = 0.75, delay = 0, vol = 0.09) {
    if (!this.enabled) return;
    this.init();
    this._playHarp(freq, dur, vol, delay);
  },

  playHarpChord(notes = [293.66, 369.99, 440, 587.33], step = 0.065) {
    if (!this.enabled) return;
    this.init();
    notes.forEach((f, idx) => this._playHarp(f, 1.3, 0.085, idx * step));
  },

  playMarch(domain = "land") {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    if (domain === "water") {
      this.playSeaWaves(0.35, 0.08);
    } else if (domain === "air") {
      this.playHarpChord([587.33, 739.99], 0.05);
    } else {
      this._softTimpani(0.08);
      setTimeout(() => this._softTimpani(0.06), 115);
    }
  },

  playSlash() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.14);
    lp.type = "lowpass"; lp.frequency.value = 1800;
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(lp); lp.connect(g); g.connect(this.dryGain);
    osc.start(now); osc.stop(now + 0.18);
    this._softTimpani(0.11);
  },

  playRangedShot() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.2);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g); g.connect(this.dryGain); g.connect(this.reverbNode);
    osc.start(now); osc.stop(now + 0.24);
  },

  playCombo() {
    this.playHarpChord([523.25, 659.25, 783.99, 1046.5], 0.04);
  },

  playShofar() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    // 溫暖圓潤的圓號/羊角號共鳴，而非刺耳鋸齒波
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(261.63, now);
    osc.frequency.linearRampToValueAtTime(293.66, now + 0.2);
    osc.frequency.exponentialRampToValueAtTime(392.00, now + 0.55);
    osc.frequency.setValueAtTime(392.00, now + 1.05);
    osc.frequency.linearRampToValueAtTime(369.99, now + 1.35);
    filter.type = "lowpass"; filter.frequency.setValueAtTime(780, now); filter.Q.setValueAtTime(2.2, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.13, now + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
    osc.connect(filter); filter.connect(g); g.connect(this.dryGain); g.connect(this.reverbNode);
    osc.start(now); osc.stop(now + 1.45);
  },

  playSeaWaves(dur = 1.2, vol = 0.11) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass"; f.frequency.setValueAtTime(280, now);
    f.frequency.exponentialRampToValueAtTime(640, now + dur * 0.5);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(f); f.connect(g); g.connect(this.dryGain); g.connect(this.reverbNode);
    src.start(now); src.stop(now + dur);
  },

  playMiracleChime() {
    this.playHarpChord([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.08);
  },

  playLevelUp() {
    this.playHarpChord([392, 493.88, 587.33, 783.99, 987.77], 0.06);
  }
};
