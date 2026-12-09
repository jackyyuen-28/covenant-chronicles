"use strict";

/* ============ 聖所交響配樂引擎 (Multi-Section Generative Orchestral BGM + SFX) ============ */
const BiblicalAudio = {
  ctx: null,
  masterGain: null,
  dryGain: null,
  wetGain: null,
  reverbNode: null,
  enabled: true,
  bgmEnabled: true,
  bgmTimer: null,
  ambientNode: null,
  ambientGain: null,
  currentEra: "map",
  phraseIdx: 0,
  beatIdx: 0,
  autoStarted: false,

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();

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
      this.dryGain.gain.value = 0.74;
      this.dryGain.connect(this.masterGain);

      this.wetGain = this.ctx.createGain();
      this.wetGain.gain.value = 0.46;
      this.wetGain.connect(this.masterGain);

      // 2.6 秒溫暖聖殿殘響
      this.reverbNode = this.ctx.createConvolver();
      const rate = this.ctx.sampleRate;
      const len = Math.floor(rate * 2.6);
      const impulse = this.ctx.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const decay = Math.pow(1 - i / len, 2.7);
          const white = (Math.random() * 2 - 1) * decay;
          lp = lp * 0.68 + white * 0.32;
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
      if (this.bgmEnabled && !this.bgmTimer) this.startBGM(this.currentEra || "map");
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
    ["btn-bgm-toggle", "btn-bgm-heaven"].forEach(id => {
      const b = document.getElementById(id);
      if (b) b.textContent = label;
    });
    const b2 = document.getElementById("btn-bgm-game");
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
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.stopAmbientSoundscape();
  },

  freq(note) {
    if (!note) return 0;
    const map = { C:0, "C#":1, Db:1, D:2, "D#":3, Eb:3, E:4, F:5, "F#":6, Gb:6, G:7, "G#":8, Ab:8, A:9, "A#":10, Bb:10, B:11 };
    const m = /^([A-G][#b]?)(\d)$/.exec(note);
    if (!m) return 440;
    const midi = (parseInt(m[2], 10) + 1) * 12 + map[m[1]];
    return 440 * Math.pow(2, (midi - 69) / 12);
  },

  // 1. 豎琴撥弦
  _playHarp(freq, dur = 1.7, vol = 0.08, delay = 0) {
    if (!this.ctx || !freq) return;
    const t0 = this.ctx.currentTime + delay;
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o1.type = "triangle"; o2.type = "sine";
    o1.frequency.setValueAtTime(freq, t0);
    o2.frequency.setValueAtTime(freq * 2, t0);
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(2700, t0);
    lp.frequency.exponentialRampToValueAtTime(650, t0 + dur * 0.85);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0002, t0 + dur);
    o1.connect(lp); o2.connect(lp); lp.connect(g);
    g.connect(this.dryGain); g.connect(this.reverbNode);
    o1.start(t0); o2.start(t0);
    o1.stop(t0 + dur + 0.05); o2.stop(t0 + dur + 0.05);
  },

  // 豎琴掃弦琶音 (Strum)
  _playHarpStrum(notes, step = 0.055, vol = 0.068) {
    notes.forEach((n, idx) => {
      const f = typeof n === "number" ? n : this.freq(n);
      this._playHarp(f, 1.85, vol, idx * step);
    });
  },

  // 2. 抒情長笛 (含揉音與氣息起音)
  _playFlute(freq, dur = 1.0, vol = 0.088, delay = 0) {
    if (!this.ctx || !freq) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const oSub = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = "sine"; oSub.type = "triangle";
    osc.frequency.setValueAtTime(freq, t0);
    oSub.frequency.setValueAtTime(freq * 2, t0);
    lfo.frequency.setValueAtTime(4.6, t0);
    lfoGain.gain.setValueAtTime(freq * 0.0085, t0);
    lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
    lp.type = "lowpass"; lp.frequency.setValueAtTime(1850, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.11);
    g.gain.setValueAtTime(vol * 0.85, t0 + dur * 0.65);
    g.gain.exponentialRampToValueAtTime(0.0002, t0 + dur);
    const subG = this.ctx.createGain(); subG.gain.value = 0.14;
    osc.connect(lp); oSub.connect(subG); subG.connect(lp);
    lp.connect(g); g.connect(this.dryGain); g.connect(this.reverbNode);
    osc.start(t0); oSub.start(t0); lfo.start(t0);
    osc.stop(t0 + dur + 0.06); oSub.stop(t0 + dur + 0.06); lfo.stop(t0 + dur + 0.06);
  },

  // 3. 溫潤大提琴 / 雙簧管獨奏 (Warm Cello / Oboe for Bridge sections)
  _playWarmReed(freq, dur = 1.2, vol = 0.072, delay = 0) {
    if (!this.ctx || !freq) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, t0);
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(820, t0);
    lp.frequency.linearRampToValueAtTime(1250, t0 + dur * 0.35);
    lp.frequency.linearRampToValueAtTime(620, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0002, t0 + dur);
    osc.connect(lp); lp.connect(g);
    g.connect(this.dryGain); g.connect(this.reverbNode);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  },

  // 4. 水晶風鈴 (Celestial Chime Sparkle)
  _playBell(freq, dur = 2.0, vol = 0.042, delay = 0) {
    if (!this.ctx || !freq) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(this.reverbNode);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  },

  // 5. 溫暖弦樂合奏墊音
  _playStringsChord(notes, dur = 3.2, vol = 0.028) {
    if (!this.ctx || !notes || !notes.length) return;
    const t0 = this.ctx.currentTime;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.setValueAtTime(1050, t0);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.55);
    g.gain.setValueAtTime(vol * 0.9, t0 + dur * 0.62);
    g.gain.exponentialRampToValueAtTime(0.0002, t0 + dur);
    lp.connect(g); g.connect(this.dryGain); g.connect(this.reverbNode);
    for (const n of notes) {
      const f = this.freq(n);
      for (const det of [-5.5, 5.5]) {
        const osc = this.ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t0);
        osc.detune.setValueAtTime(det, t0);
        osc.connect(lp);
        osc.start(t0); osc.stop(t0 + dur + 0.06);
      }
    }
  },

  // 多段落動態生成交響樂（A段/B段/過門C段 + 節奏微變與變奏伴奏，不再死板單調重複）
  startBGM(era = "map") {
    this.currentEra = era;
    this.stopBGM();
    if (!this.bgmEnabled) return;
    this.init();

    // 定義各時期的調式音階、三段落和聲進行與多樣化節奏型態
    const SUITES = {
      map: {
        baseTempo: 430,
        scale: ["D4","E4","F#4","A4","B4","D5","E5","F#5","A5","B5"],
        sections: [
          // A 段：田園牧歌 (I - V - vi - iii)
          { chords: [["D3","A3","F#4","A4"], ["A2","E3","C#4","E4"], ["B2","F#3","D4","F#4"], ["F#2","C#3","A3","C#4"]],
            mel:    [["F#5",1.4], ["E5",0.6], ["D5",1.0], [null,0.5], ["E5",0.8], ["F#5",1.1], ["A5",1.5], ["F#5",1.2]], solo: "flute" },
          // B 段：仰望遠方 (IV - I - ii - V)
          { chords: [["G2","D3","B3","D4"], ["D3","A3","F#4","A4"], ["E3","B3","G4","B4"], ["A2","E3","C#4","G4"]],
            mel:    [["B5",1.3], ["A5",0.7], ["G5",0.9], ["F#5",0.8], ["G5",1.2], ["E5",1.0], ["D5",0.7], ["E5",1.5]], solo: "flute" },
          // C 段：大提琴溫柔過門 (vi - IV - V - I)
          { chords: [["B2","F#3","D4","A4"], ["G2","D3","B3","F#4"], ["A2","E3","C#4","G4"], ["D3","A3","F#4","D5"]],
            mel:    [["D4",1.4], ["F#4",0.8], ["A4",1.2], ["B4",1.0], ["A4",0.8], ["E4",1.0], ["F#4",1.6], [null,0.6]], solo: "reed" }
        ]
      },
      heaven: {
        baseTempo: 470,
        scale: ["C4","D4","E4","G4","A4","C5","D5","E5","G5","A5","C6"],
        sections: [
          { chords: [["C3","G3","E4","B4"], ["F2","C3","A3","E4"], ["D3","A3","F4","C5"], ["G2","D3","B3","F4"]],
            mel:    [["E5",1.5], [null,0.5], ["G5",1.1], ["B5",1.4], ["A5",1.2], ["G5",0.8], ["E5",1.5], ["D5",1.2]], solo: "flute" },
          { chords: [["A2","E3","C4","G4"], ["F2","C3","A3","E4"], ["C3","G3","E4","B4"], ["G2","D3","B3","D4"]],
            mel:    [["C6",1.4], ["B5",0.7], ["A5",1.1], ["G5",1.0], ["E5",1.3], ["G5",1.0], ["D5",1.6], [null,0.6]], solo: "bell" }
        ]
      },
      pentateuch: {
        baseTempo: 450,
        scale: ["D4","E4","F4","G4","A4","Bb4","C5","D5","E5","F5","A5"],
        sections: [
          { chords: [["D3","A3","F4","A4"], ["Bb2","F3","D4","F4"], ["C3","G3","E4","G4"], ["A2","E3","C#4","E4"]],
            mel:    [["A5",1.4], ["G5",0.7], ["F5",1.1], ["E5",0.8], ["D5",1.4], ["E5",0.9], ["G5",1.2], ["E5",1.4]], solo: "flute" },
          { chords: [["G2","D3","Bb3","D4"], ["D3","A3","F4","A4"], ["E3","Bb3","G4","D5"], ["A2","E3","C#4","A4"]],
            mel:    [["Bb4",1.3], ["A4",0.8], ["G4",1.1], ["F4",1.0], ["G4",1.2], ["A4",1.3], ["E4",1.5], [null,0.6]], solo: "reed" }
        ]
      },
      joshua: {
        baseTempo: 385,
        scale: ["F4","G4","A4","Bb4","C5","D5","E5","F5","G5","A5"],
        sections: [
          { chords: [["F3","C4","A4","C5"], ["C3","G3","E4","G4"], ["D3","A3","F4","A4"], ["Bb2","F3","D4","F4"]],
            mel:    [["C5",0.8], ["F5",1.2], ["G5",0.7], ["A5",1.3], ["G5",0.8], ["F5",1.1], ["D5",1.4], ["C5",1.0]], solo: "flute" },
          { chords: [["G3","D4","Bb4","D5"], ["C3","G3","E4","Bb4"], ["A2","E3","C4","A4"], ["F3","C4","A4","F5"]],
            mel:    [["Bb5",1.2], ["A5",0.7], ["G5",0.9], ["E5",0.8], ["F5",1.3], ["A5",1.1], ["F5",1.6], [null,0.5]], solo: "flute" },
          { chords: [["D3","A3","F4","C5"], ["Bb2","F3","D4","A4"], ["G2","D3","Bb3","F4"], ["C3","G3","E4","C5"]],
            mel:    [["F4",1.2], ["G4",0.8], ["A4",1.3], ["D4",1.0], ["G4",1.2], ["A4",0.8], ["C5",1.6], [null,0.5]], solo: "reed" }
        ]
      },
      kingdom: {
        baseTempo: 410,
        scale: ["G4","A4","B4","D5","E5","G5","A5","B5","D6"],
        sections: [
          { chords: [["G3","D4","B4","D5"], ["D3","A3","F#4","A4"], ["E3","B3","G4","B4"], ["B2","F#3","D4","F#4"]],
            mel:    [["B5",1.4], ["A5",0.7], ["G5",1.0], ["A5",0.8], ["B5",1.2], ["D6",1.4], ["B5",1.3], ["F#5",1.1]], solo: "flute" },
          { chords: [["C3","G3","E4","B4"], ["G3","D4","B4","F#5"], ["A2","E3","C4","G4"], ["D3","A3","F#4","C5"]],
            mel:    [["E5",1.1], ["G5",0.8], ["B5",1.3], ["A5",0.9], ["G5",1.1], ["E5",0.9], ["F#5",1.6], [null,0.6]], solo: "flute" },
          { chords: [["E3","B3","G4","D5"], ["C3","G3","E4","B4"], ["D3","A3","F#4","C5"], ["G3","D4","B4","G5"]],
            mel:    [["G4",1.3], ["B4",0.9], ["E4",1.2], ["G4",0.9], ["F#4",1.3], ["A4",0.8], ["G4",1.6], [null,0.5]], solo: "reed" }
        ]
      },
      prophets: {
        baseTempo: 465,
        scale: ["E4","F#4","G4","A4","B4","D5","E5","F#5","G5","B5"],
        sections: [
          { chords: [["E3","B3","G4","B4"], ["C3","G3","E4","G4"], ["D3","A3","F#4","A4"], ["B2","F#3","D#4","F#4"]],
            mel:    [["B5",1.4], ["G5",0.8], ["A5",1.1], ["G5",0.9], ["E5",1.4], ["F#5",1.0], ["D#5",1.5], [null,0.6]], solo: "reed" },
          { chords: [["A2","E3","C4","G4"], ["D3","A3","F#4","C5"], ["G2","D3","B3","F#4"], ["B2","F#3","D#4","A4"]],
            mel:    [["E5",1.3], ["F#5",0.7], ["G5",1.1], ["B5",1.2], ["A5",0.9], ["G5",1.0], ["F#5",1.6], [null,0.5]], solo: "flute" }
        ]
      },
      gospels: {
        baseTempo: 435,
        scale: ["C4","D4","E4","G4","A4","C5","D5","E5","G5","A5"],
        sections: [
          { chords: [["C3","G3","E4","G4"], ["G2","D3","B3","D4"], ["A2","E3","C4","E4"], ["E2","B2","G3","B3"]],
            mel:    [["E5",1.3], ["G5",0.7], ["A5",1.2], ["G5",0.9], ["E5",1.1], ["D5",0.8], ["C5",1.5], [null,0.5]], solo: "flute" },
          { chords: [["F2","C3","A3","E4"], ["C3","G3","E4","B4"], ["D3","A3","F4","C5"], ["G2","D3","B3","D4"]],
            mel:    [["A5",1.2], ["G5",0.8], ["E5",1.1], ["G5",0.8], ["F5",1.2], ["D5",0.9], ["E5",1.4], ["D5",1.0]], solo: "flute" },
          { chords: [["A2","E3","C4","G4"], ["F2","C3","A3","C4"], ["G2","D3","B3","D4"], ["C3","G3","E4","C5"]],
            mel:    [["C4",1.4], ["E4",0.8], ["G4",1.3], ["A4",1.0], ["G4",1.1], ["D4",0.9], ["E4",1.6], [null,0.5]], solo: "reed" }
        ]
      },
      acts: {
        baseTempo: 395,
        scale: ["A4","B4","C#5","E5","F#5","A5","B5","C#6","E6"],
        sections: [
          { chords: [["A3","E4","C#5","E5"], ["E3","B3","G#4","B4"], ["F#3","C#4","A4","C#5"], ["D3","A3","F#4","A4"]],
            mel:    [["E5",1.1], ["A5",0.8], ["B5",1.2], ["C#6",1.3], ["B5",0.8], ["G#5",1.0], ["A5",1.4], [null,0.5]], solo: "flute" },
          { chords: [["D3","A3","F#4","C#5"], ["A3","E4","C#5","G#5"], ["B2","F#3","D4","A4"], ["E3","B3","G#4","D5"]],
            mel:    [["F#5",1.2], ["A5",0.8], ["E5",1.1], ["C#5",0.9], ["D5",1.3], ["F#5",0.9], ["E5",1.6], [null,0.5]], solo: "flute" },
          { chords: [["F#3","C#4","A4","E5"], ["D3","A3","F#4","C#5"], ["E3","B3","G#4","E5"], ["A3","E4","C#5","A5"]],
            mel:    [["A4",1.3], ["C#5",0.8], ["E5",1.2], ["F#5",1.0], ["E5",1.1], ["B4",0.9], ["A4",1.6], [null,0.5]], solo: "reed" }
        ]
      }
    };

    const suite = SUITES[era] || SUITES.map;
    this.phraseIdx = 0;
    this.beatIdx = 0;
    this.startAmbientSoundscape(era);

    // 使用動態節奏排程 (setTimeout 隨樂句產生自然微呼吸與多變織體)
    const scheduleNext = () => {
      if (!this.bgmEnabled) return;
      if (this.ctx && this.ctx.state === "running") {
        const sec = suite.sections[this.phraseIdx % suite.sections.length];
        const beat = this.beatIdx % 16; // 每段 16 拍（4 個小節）
        const bar = Math.floor(beat / 4);
        const sub = beat % 4;
        const chord = sec.chords[bar % sec.chords.length];
        const arpStyle = (this.phraseIdx + bar) % 3; // 3種不同伴奏織體輪流切換！

        // 1. 每小節首拍弦樂襯底 + 豎琴掃弦
        if (sub === 0) {
          this._playStringsChord(chord.slice(0, 3), (suite.baseTempo * 4.4) / 1000, 0.026);
          if (arpStyle === 1) {
            this._playHarpStrum(chord, 0.06, 0.062);
          } else {
            this._playHarp(this.freq(chord[0]), 2.0, 0.075, 0);
          }
        } else {
          // 多變化的分散和弦節奏（不再是單調 1-2-3-4 機械音）
          if (arpStyle === 0) {
            this._playHarp(this.freq(chord[sub]), 1.4, 0.056, 0);
          } else if (arpStyle === 1 && sub === 2) {
            this._playHarp(this.freq(chord[2]), 1.2, 0.052, 0);
            this._playHarp(this.freq(chord[3]), 1.2, 0.048, 0.19);
          } else if (arpStyle === 2) {
            const pick = chord[(sub * 2 + (this.phraseIdx % 2)) % chord.length];
            this._playHarp(this.freq(pick), 1.5, 0.055, 0);
          }
        }

        // 2. 兩拍一次主旋律，並依機率加入倚音裝飾與八度變奏
        if (beat % 2 === 0) {
          const melIdx = Math.floor(beat / 2) % sec.mel.length;
          const [noteName, durFactor] = sec.mel[melIdx];
          if (noteName) {
            let f = this.freq(noteName);
            // 偶爾微升八度或裝飾倚音增添即興感
            if (this.phraseIdx >= suite.sections.length && Math.random() < 0.18) {
              const scNote = suite.scale[Math.floor(Math.random() * suite.scale.length)];
              this._playBell(this.freq(scNote), 1.8, 0.032, 0.12);
            }
            const durSec = (suite.baseTempo * durFactor * 1.4) / 1000;
            if (sec.solo === "reed") this._playWarmReed(f, durSec, 0.068, 0.03);
            else if (sec.solo === "bell") this._playBell(f, durSec * 1.4, 0.055, 0.02);
            else this._playFlute(f, durSec, 0.074, 0.02);
          }
        }

        // 3. 偶爾在樂句結尾點綴溫柔風鈴或定音鼓
        if (beat === 14) {
          const bellNote = suite.scale[(this.phraseIdx * 3) % suite.scale.length];
          this._playBell(this.freq(bellNote) * 2, 2.2, 0.032, 0.1);
        }
        if ((era === "joshua" || era === "acts") && beat % 8 === 0) {
          this._softTimpani(0.05);
        }

        this.beatIdx++;
        if (this.beatIdx >= 16) {
          this.beatIdx = 0;
          this.phraseIdx++;
        }
      }

      // 輕微呼吸速度起伏 (Human Rubato ±4%)
      const jitter = 0.96 + Math.random() * 0.08;
      this.bgmTimer = setTimeout(scheduleNext, Math.round(suite.baseTempo * jitter));
    };

    scheduleNext();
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
    osc.connect(g); g.connect(this.dryGain); g.connect(this.reverbNode);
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
    if (domain === "water") this.playSeaWaves(0.35, 0.08);
    else if (domain === "air") this.playHarpChord([587.33, 739.99], 0.05);
    else {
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
    const src = this.ctx.createBufferSource(); src.buffer = buf;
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
  },

  playShieldBreak() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [1318.5, 1046.5, 783.99].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.035);
      g.gain.setValueAtTime(0.08, now + i * 0.035);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.035 + 0.16);
      osc.connect(g); g.connect(this.dryGain); g.connect(this.reverbNode);
      osc.start(now + i * 0.035); osc.stop(now + i * 0.035 + 0.18);
    });
  },

  playHeroLeitmotif(heroId) {
    if (!this.enabled) return;
    const motifs = {
      yahweh: [523.25, 659.25, 783.99, 1046.5],
      moses: [293.66, 349.23, 440, 587.33],
      joshua: [349.23, 440, 523.25, 698.46],
      david: [392, 493.88, 587.33, 783.99],
      elijah: [329.63, 392, 493.88, 659.25],
      daniel: [329.63, 440, 523.25, 659.25],
      jesus: [523.25, 587.33, 659.25, 783.99],
      peter: [261.63, 329.63, 392, 523.25],
      paul: [440, 523.25, 659.25, 880],
      john: [587.33, 659.25, 783.99, 1174.66]
    };
    const notes = motifs[heroId] || [440, 554.37, 659.25];
    this.playHarpChord(notes, 0.055, 0.07);
  },

  startAmbientSoundscape(era = "map") {
    this.stopAmbientSoundscape();
    if (!this.enabled || !this.bgmEnabled || !this.ctx) return;
    try {
      const rate = this.ctx.sampleRate;
      const len = Math.floor(rate * 3.0);
      const buf = this.ctx.createBuffer(1, len, rate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.03 * w) / 1.03;
        d[i] = last * 3.2;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      const isWater = (era === "gospels" || era === "acts");
      const isCelestial = (era === "heaven");
      filter.frequency.value = isCelestial ? 920 : (isWater ? 420 : 310);
      filter.Q.value = isCelestial ? 2.4 : 1.1;

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = isWater ? 0.14 : 0.07;
      lfoGain.gain.value = isWater ? 140 : 65;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const g = this.ctx.createGain();
      g.gain.value = isCelestial ? 0.016 : 0.026;

      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      src.start();
      lfo.start();
      this.ambientNode = { src, lfo };
      this.ambientGain = g;
    } catch (e) {}
  },

  stopAmbientSoundscape() {
    if (this.ambientNode) {
      try { this.ambientNode.src.stop(); this.ambientNode.lfo.stop(); } catch (e) {}
      this.ambientNode = null;
    }
    this.ambientGain = null;
  }
};
