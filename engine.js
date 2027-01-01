"use strict";

/* ============ 1. 語言、存檔與全域狀態 ============ */
const STORAGE_KEY = "COVENANT_CHRONICLES_RTK8_V1";
let langMode = "bi"; // "bi" | "zh" | "en"
let state = null;
let selectedDifficulty = 2;
let selectedLoadout = "standard";
let activeTheaterFilter = "all";
let activeSearchQuery = "";
let activePlayMode = "chronicle_ot"; // "chronicle_ot" | "chronicle_nt" | "sandbox"

let userStats = {
  wonIds: [],
  miraclesUsed: 0,
  heroSkillsUsed: 0,
  duelsWon: 0,
  quizCorrect: 0,
  equippedRelics: ["r_belt", "r_breast"],
  bookmarks: {},
  heaven: null,
  covenantScore: 0,
  totalScoreEarned: 0,
  chronicleOtWon: [],
  chronicleNtWon: [],
  chronicleUnlocks: [],
  equippedUnitUnlock: "auto",
  stageStars: {},
  foilCards: {}
};

function createDefaultHeavenState() {
  const grid = Array.from({ length: 7 }, () => Array(7).fill(null));
  grid[3][3] = { id: "throne", lv: 1 };
  return { glory: 40, stone: 30, fruit: 15, grid };
}

function ensureHeavenState() {
  if (!userStats.heaven || !Array.isArray(userStats.heaven.grid) || userStats.heaven.grid.length !== 7) {
    userStats.heaven = createDefaultHeavenState();
  }
  return userStats.heaven;
}

function loadUserStats() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("BIBLICAL_CHESS_120_SOLEMN_V5");
    if (raw) {
      const parsed = JSON.parse(raw);
      Object.assign(userStats, parsed);
      if (!Array.isArray(userStats.equippedRelics) || userStats.equippedRelics.length === 0) {
        userStats.equippedRelics = ["r_belt", "r_breast"];
      }
      if (!Array.isArray(userStats.chronicleOtWon)) userStats.chronicleOtWon = [];
      if (!Array.isArray(userStats.chronicleNtWon)) userStats.chronicleNtWon = [];
      if (!Array.isArray(userStats.chronicleUnlocks)) userStats.chronicleUnlocks = [];
      if (!userStats.equippedUnitUnlock) userStats.equippedUnitUnlock = "auto";
      if (!userStats.stageStars || typeof userStats.stageStars !== "object") userStats.stageStars = {};
      if (!userStats.foilCards || typeof userStats.foilCards !== "object") userStats.foilCards = {};
      if (typeof userStats.covenantScore !== "number") userStats.covenantScore = 0;
      if (typeof userStats.totalScoreEarned !== "number") userStats.totalScoreEarned = 0;
    }
  } catch (e) {}
  ensureHeavenState();
}

function getOtUnlockedMax() {
  let n = 1;
  while (n <= 60 && userStats.chronicleOtWon.includes(n)) n++;
  return Math.min(60, n);
}

function getNtUnlockedMax() {
  let n = 61;
  while (n <= 120 && userStats.chronicleNtWon.includes(n)) n++;
  return Math.min(120, n);
}

function isBattleLocked(battle) {
  if (!battle || activePlayMode === "sandbox") return false;
  if (activePlayMode === "chronicle_ot") return battle.id > 60 || battle.id > getOtUnlockedMax();
  if (activePlayMode === "chronicle_nt") return battle.id < 61 || battle.id > getNtUnlockedMax();
  return false;
}

function hasUnlock(uid, stObj = state) {
  const mode = stObj ? stObj.playMode : activePlayMode;
  if (mode === "sandbox") return false;
  return Array.isArray(userStats.chronicleUnlocks) && userStats.chronicleUnlocks.includes(uid);
}

function switchPlayMode(mode) {
  activePlayMode = mode;
  document.querySelectorAll("#map-mode-tabs [data-mode]").forEach(b => b.classList.toggle("active", b.dataset.mode === mode));
  renderWorldMapPins();
}

function saveUserStats() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(userStats)); } catch (e) {}
}

function T(zh, en) {
  if (langMode === "zh") return zh;
  if (langMode === "en") return en || zh;
  return en && en !== zh ? `${zh} · ${en}` : zh;
}

function getHeavenBonuses() {
  const h = ensureHeavenState();
  const res = { atkPct: 0, defPct: 0, hpFlat: 0, movFlat: 0, morale: 0, startShield: false, regen: 0, comboPct: 0, faithStart: 0, miracleDisc: 0, healPct: 0, moraleDrain: 0, heroBoost: 0, expMult: 1, quizBonus: 0 };
  if (typeof HEAVEN_BUILDINGS === "undefined") return res;
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      const cell = h.grid[r][c];
      if (!cell) continue;
      const bp = HEAVEN_BUILDINGS.find(b => b.id === cell.id);
      if (!bp) continue;
      const a = bp.apply(cell.lv || 1);
      if (a.atkPct) res.atkPct += a.atkPct;
      if (a.defPct) res.defPct += a.defPct;
      if (a.hpFlat) res.hpFlat += a.hpFlat;
      if (a.movFlat) res.movFlat += a.movFlat;
      if (a.morale) res.morale += a.morale;
      if (a.startShield) res.startShield = true;
      if (a.regen) res.regen += a.regen;
      if (a.comboPct) res.comboPct += a.comboPct;
      if (a.faithStart) res.faithStart += a.faithStart;
      if (a.miracleDisc) res.miracleDisc += a.miracleDisc;
      if (a.healPct) res.healPct += a.healPct;
      if (a.moraleDrain) res.moraleDrain += a.moraleDrain;
      if (a.heroBoost) res.heroBoost += a.heroBoost;
      if (a.expMult) res.expMult = Math.max(res.expMult, a.expMult);
      if (a.quizBonus) res.quizBonus += a.quizBonus;
    }
  }
  if (typeof computeHeavenSynergies === "function") {
    const syn = computeHeavenSynergies(h.grid);
    res.regen += syn.bonusRegen;
    res.faithStart += syn.bonusFaith;
    res.defPct += syn.bonusDefPct;
  }
  return res;
}

function getBondBonuses() {
  const res = { atkPct: 0, defPct: 0, hpFlat: 0, morale: 0, regen: 0, comboPct: 0, faithStart: 0, healPct: 0, quizBonus: 0 };
  if (typeof FELLOWSHIP_BONDS === "undefined") return res;
  const wins = userStats.wonIds.length;
  for (const bd of FELLOWSHIP_BONDS) {
    if (wins < bd.needWins || !bd.apply) continue;
    const a = bd.apply;
    if (a.atkPct) res.atkPct += a.atkPct;
    if (a.defPct) res.defPct += a.defPct;
    if (a.hpFlat) res.hpFlat += a.hpFlat;
    if (a.morale) res.morale += a.morale;
    if (a.regen) res.regen += a.regen;
    if (a.comboPct) res.comboPct += a.comboPct;
    if (a.faithStart) res.faithStart += a.faithStart;
    if (a.healPct) res.healPct += a.healPct;
    if (a.quizBonus) res.quizBonus += a.quizBonus;
  }
  return res;
}

function getRelicBonuses() {
  const res = { atkPct: 0, defPct: 0, hpFlat: 0, movFlat: 0, morale: 0, startShield: false, regen: 0, comboPct: 0, faithStart: 0, miracleDisc: 0, healPct: 0, moraleDrain: 0, heroBoost: 0, expMult: 1, quizBonus: 0 };
  for (const rid of userStats.equippedRelics) {
    const r = RELICS.find(x => x.id === rid);
    if (!r || userStats.wonIds.length < r.need) continue;
    const a = r.apply;
    if (a.atkPct) res.atkPct += a.atkPct;
    if (a.defPct) res.defPct += a.defPct;
    if (a.hpFlat) res.hpFlat += a.hpFlat;
    if (a.movFlat) res.movFlat += a.movFlat;
    if (a.morale) res.morale += a.morale;
    if (a.startShield) res.startShield = true;
    if (a.regen) res.regen += a.regen;
    if (a.comboPct) res.comboPct += a.comboPct;
    if (a.faithStart) res.faithStart += a.faithStart;
    if (a.miracleDisc) res.miracleDisc += a.miracleDisc;
    if (a.healPct) res.healPct += a.healPct;
    if (a.moraleDrain) res.moraleDrain += a.moraleDrain;
    if (a.heroBoost) res.heroBoost += a.heroBoost;
    if (a.expMult) res.expMult = Math.max(res.expMult, a.expMult);
    if (a.quizBonus) res.quizBonus += a.quizBonus;
  }
  const hb = getHeavenBonuses();
  const bb = getBondBonuses();
  res.atkPct += hb.atkPct + bb.atkPct;
  res.defPct += hb.defPct + bb.defPct;
  res.hpFlat += hb.hpFlat + bb.hpFlat;
  res.movFlat += hb.movFlat;
  res.morale += hb.morale + bb.morale;
  res.startShield = res.startShield || hb.startShield;
  res.regen += hb.regen + bb.regen;
  res.comboPct += hb.comboPct + bb.comboPct;
  res.faithStart += hb.faithStart + bb.faithStart;
  res.miracleDisc += hb.miracleDisc;
  res.healPct += hb.healPct + bb.healPct;
  res.moraleDrain += hb.moraleDrain;
  res.heroBoost += hb.heroBoost;
  res.expMult = Math.max(res.expMult, hb.expMult);
  res.quizBonus += hb.quizBonus + bb.quizBonus;
  return res;
}

function getCurrentRank() {
  const n = userStats.wonIds.length;
  let cur = BIBLICAL_RANKS[0];
  for (const r of BIBLICAL_RANKS) if (n >= r.min) cur = r;
  return cur;
}

function updateTopRankPill() {
  const pill = document.getElementById("btn-honors-map");
  if (pill) {
    const rk = getCurrentRank();
    pill.innerHTML = `${rk.badge} <b>${T(rk.title, rk.en)}</b> <span style="color:var(--accent)">(${userStats.wonIds.length}/120)</span>`;
  }
  const sBtn = document.getElementById("btn-score-shop");
  if (sBtn) sBtn.textContent = `⭐ ${T("積分殿堂", "Score")}: ${userStats.covenantScore || 0}`;
  const fBtn = document.getElementById("btn-foil-album");
  const foilCount = Object.keys(userStats.foilCards || {}).length;
  if (fBtn) fBtn.textContent = `🃏 ${T("聖經閃卡", "Foils")} (${foilCount}/120)`;
}

function applyLanguageToStaticUI() {
  document.body.classList.remove("lang-bi", "lang-zh", "lang-en");
  document.body.classList.add(`lang-${langMode}`);
  const btnLbl = langMode === "bi" ? "🌐 中英對照 Bilingual" : (langMode === "zh" ? "🌐 繁體中文" : "🌐 English");
  ["btn-lang-toggle", "btn-lang-brief", "btn-lang-game"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = btnLbl;
  });
  document.querySelectorAll("[data-bi]").forEach(el => {
    const [zh = "", en = ""] = (el.dataset.bi || "").split("|");
    el.textContent = T(zh.trim(), en.trim());
  });
  updateTopRankPill();
  if (!document.getElementById("screen-map").classList.contains("hidden")) renderWorldMapPins();
  if (state && !document.getElementById("screen-game").classList.contains("hidden")) {
    updateAllPanels();
    renderSelectedUnitCard(state.selected);
  }
}

/* ============ 2. 60fps Canvas 聖光戰陣特效引擎 (VFX) ============ */
const VFX = {
  effects: [],
  rafId: null,
  canvas: null,
  ctx: null,

  bind() {
    this.canvas = document.getElementById("vfx-canvas");
    if (this.canvas) this.ctx = this.canvas.getContext("2d");
  },

  resize(w, h) {
    if (!this.canvas) this.bind();
    if (!this.canvas) return;
    this.canvas.width = w;
    this.canvas.height = h;
  },

  cellCenter(r, c) {
    if (!state || !this.canvas) return { x: 0, y: 0 };
    const cw = this.canvas.width / state.cols;
    const ch = this.canvas.height / state.rows;
    return { x: (c + 0.5) * cw, y: (r + 0.5) * ch, sq: Math.min(cw, ch) };
  },

  addText(r, c, text, color = "#ffe688", size = 15) {
    const pos = this.cellCenter(r, c);
    this.effects.push({ kind: "text", x: pos.x, y: pos.y - 8, text, color, size, life: 0, maxLife: 48 });
    this._ensureLoop();
  },

  addSlash(r, c, color = "#fff3b0") {
    const pos = this.cellCenter(r, c);
    this.effects.push({ kind: "slash", x: pos.x, y: pos.y, r: pos.sq * 0.48, color, life: 0, maxLife: 22 });
    this._ensureLoop();
  },

  addProjectile(fr, fc, tr, tc, color = "#ffe180") {
    const p1 = this.cellCenter(fr, fc);
    const p2 = this.cellCenter(tr, tc);
    this.effects.push({ kind: "proj", x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, color, life: 0, maxLife: 18 });
    this._ensureLoop();
  },

  addRing(r, c, color = "#68d8f5", maxR = 48) {
    const pos = this.cellCenter(r, c);
    this.effects.push({ kind: "ring", x: pos.x, y: pos.y, maxR: maxR || pos.sq * 0.85, color, life: 0, maxLife: 30 });
    this._ensureLoop();
  },

  addBolt(r1, c1, r2, c2, color = "#ffe47a") {
    const p1 = this.cellCenter(r1, c1);
    const p2 = this.cellCenter(r2, c2);
    this.effects.push({ kind: "bolt", x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, color, life: 0, maxLife: 24 });
    this._ensureLoop();
  },

  addParticles(r, c, color = "#72f59a", count = 14) {
    const pos = this.cellCenter(r, c);
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 1 + Math.random() * 2.5;
      this.effects.push({ kind: "pt", x: pos.x, y: pos.y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 0.5, color, life: 0, maxLife: 28 });
    }
    this._ensureLoop();
  },

  _ensureLoop() {
    if (this.rafId) return;
    const tick = () => {
      if (!this.ctx || !this.canvas) { this.rafId = null; return; }
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      const next = [];
      for (const e of this.effects) {
        e.life++;
        const t = e.life / e.maxLife;
        const alpha = Math.max(0, 1 - t);
        this.ctx.save();
        this.ctx.globalAlpha = alpha;
        if (e.kind === "text") {
          this.ctx.font = `900 ${e.size}px "Noto Serif TC", Cinzel, sans-serif`;
          this.ctx.textAlign = "center";
          this.ctx.strokeStyle = "rgba(0,0,0,0.88)";
          this.ctx.lineWidth = 3.5;
          const yy = e.y - t * 28;
          this.ctx.strokeText(e.text, e.x, yy);
          this.ctx.fillStyle = e.color;
          this.ctx.fillText(e.text, e.x, yy);
        } else if (e.kind === "slash") {
          this.ctx.strokeStyle = e.color;
          this.ctx.lineWidth = 4 * (1 - t * 0.5);
          this.ctx.lineCap = "round";
          this.ctx.beginPath();
          this.ctx.arc(e.x, e.y, e.r, -Math.PI * 0.75 + t * 0.6, Math.PI * 0.25 + t * 0.6);
          this.ctx.stroke();
        } else if (e.kind === "proj") {
          const px = e.x1 + (e.x2 - e.x1) * t;
          const py = e.y1 + (e.y2 - e.y1) * t - Math.sin(t * Math.PI) * 24;
          this.ctx.fillStyle = e.color;
          this.ctx.shadowColor = e.color;
          this.ctx.shadowBlur = 10;
          this.ctx.beginPath();
          this.ctx.arc(px, py, 5, 0, Math.PI * 2);
          this.ctx.fill();
        } else if (e.kind === "ring") {
          this.ctx.strokeStyle = e.color;
          this.ctx.lineWidth = 3;
          this.ctx.beginPath();
          this.ctx.arc(e.x, e.y, 8 + e.maxR * t, 0, Math.PI * 2);
          this.ctx.stroke();
        } else if (e.kind === "bolt") {
          this.ctx.strokeStyle = e.color;
          this.ctx.lineWidth = 3;
          this.ctx.shadowColor = e.color;
          this.ctx.shadowBlur = 10;
          this.ctx.beginPath();
          this.ctx.moveTo(e.x1, e.y1);
          const mx = (e.x1 + e.x2) / 2 + (Math.random() - 0.5) * 16;
          const my = (e.y1 + e.y2) / 2 + (Math.random() - 0.5) * 16;
          this.ctx.lineTo(mx, my);
          this.ctx.lineTo(e.x2, e.y2);
          this.ctx.stroke();
        } else if (e.kind === "pt") {
          e.x += e.vx; e.y += e.vy;
          this.ctx.fillStyle = e.color;
          this.ctx.beginPath();
          this.ctx.arc(e.x, e.y, 3 * (1 - t * 0.5), 0, Math.PI * 2);
          this.ctx.fill();
        }
        this.ctx.restore();
        if (e.life < e.maxLife) next.push(e);
      }
      this.effects = next;
      if (this.effects.length > 0) this.rafId = requestAnimationFrame(tick);
      else this.rafId = null;
    };
    this.rafId = requestAnimationFrame(tick);
  }
};

/* ---- 神聖聖光束與浮光粒子層 (AmbientFX) + 領袖恩賜切入橫幅 ---- */
const AmbientFX = {
  canvas: null,
  ctx: null,
  rafId: null,
  motes: [],
  t: 0,

  start(w, h) {
    this.canvas = document.getElementById("ambient-canvas");
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext("2d");
    this.canvas.width = w;
    this.canvas.height = h;
    if (!this.motes.length) {
      for (let i = 0; i < 24; i++) {
        this.motes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.28,
          vy: -0.25 - Math.random() * 0.45,
          r: 1.2 + Math.random() * 2.1,
          ph: Math.random() * Math.PI * 2
        });
      }
    }
    if (this.rafId) return;
    const step = () => {
      const gameScreen = document.getElementById("screen-game");
      if (!this.ctx || !this.canvas || !gameScreen || gameScreen.classList.contains("hidden")) {
        this.rafId = null;
        return;
      }
      const cw = this.canvas.width, ch = this.canvas.height;
      this.t += 0.016;
      this.ctx.clearRect(0, 0, cw, ch);

      // 斜射神聖天光柱
      this.ctx.save();
      for (let i = 0; i < 3; i++) {
        const bx = cw * (0.2 + i * 0.3) + Math.sin(this.t * 0.4 + i) * 26;
        const grad = this.ctx.createLinearGradient(bx, 0, bx + 95, ch);
        grad.addColorStop(0, "rgba(255,234,155,0.08)");
        grad.addColorStop(0.6, "rgba(255,220,120,0.03)");
        grad.addColorStop(1, "rgba(255,220,120,0)");
        this.ctx.fillStyle = grad;
        this.ctx.beginPath();
        this.ctx.moveTo(bx - 28, 0);
        this.ctx.lineTo(bx + 32, 0);
        this.ctx.lineTo(bx + 150, ch);
        this.ctx.lineTo(bx + 45, ch);
        this.ctx.closePath();
        this.ctx.fill();
      }
      // 緩緩上升的時代主題微塵粒子（若已解鎖彩虹流光則呈現七彩聖約星輝）
      const th = state?.battle?.theater || "kingdom";
      const useRainbow = hasUnlock("u_fx_rainbow", state);
      const rainbowColors = ["255,215,120", "130,235,255", "145,255,175", "225,180,255", "255,170,170"];
      const moteRgb = th === "pentateuch" || th === "prophets" ? "255,198,118"
        : (th === "gospels" ? "155,240,255" : (th === "acts" ? "215,195,255" : "255,235,165"));
      for (let idx = 0; idx < this.motes.length; idx++) {
        const m = this.motes[idx];
        m.x += m.vx + Math.sin(this.t + m.ph) * 0.14;
        m.y += m.vy;
        if (m.y < -8) { m.y = ch + 8; m.x = Math.random() * cw; }
        if (m.x < 0) m.x = cw; else if (m.x > cw) m.x = 0;
        const a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(this.t * 1.8 + m.ph));
        const rgb = useRainbow ? rainbowColors[idx % rainbowColors.length] : moteRgb;
        this.ctx.fillStyle = `rgba(${rgb},${a.toFixed(2)})`;
        this.ctx.beginPath();
        this.ctx.arc(m.x, m.y, useRainbow ? m.r * 1.2 : m.r, 0, Math.PI * 2);
        this.ctx.fill();
      }

      // 至聖金耀光環 FX（主帥腳下脈動光環）
      if (state && !state.over && hasUnlock("u_fx_halo", state)) {
        const k = findKing(state, "player");
        if (k) {
          const sqX = cw / state.cols, sqY = ch / state.rows;
          const rad = (Math.min(sqX, sqY) * 0.42) + Math.sin(this.t * 3.2) * 3.5;
          this.ctx.strokeStyle = "rgba(255, 232, 130, 0.72)";
          this.ctx.lineWidth = 2.4;
          this.ctx.beginPath();
          this.ctx.arc((k.c + 0.5) * sqX, (k.r + 0.5) * sqY, rad, 0, Math.PI * 2);
          this.ctx.stroke();
        }
      }

      // Into-the-Breach 風格：敵軍下回合攻擊意圖預告弧線 (Enemy Intent Telegraphs)
      if (state && !state.over && state.turn === "player") {
        const sqX = cw / state.cols, sqY = ch / state.rows;
        const aiList = piecesOf(state, "ai");
        this.ctx.lineWidth = 2.0;
        this.ctx.setLineDash([5, 5]);
        this.ctx.lineDashOffset = -this.t * 18;
        for (const ai of aiList) {
          if (PIECE_DEFS[ai.type]?.noAttack) continue;
          const tgts = computeAttackTargets(state, ai);
          if (!tgts.length) continue;
          tgts.sort((a, b) => state.board[a.r][a.c].hp - state.board[b.r][b.c].hp);
          const t0 = tgts[0];
          const x1 = (ai.c + 0.5) * sqX, y1 = (ai.r + 0.5) * sqY;
          const x2 = (t0.c + 0.5) * sqX, y2 = (t0.r + 0.5) * sqY;
          this.ctx.strokeStyle = "rgba(255, 110, 95, 0.58)";
          this.ctx.beginPath();
          this.ctx.moveTo(x1, y1);
          this.ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 - 14, x2, y2);
          this.ctx.stroke();
          this.ctx.fillStyle = "rgba(255, 110, 95, 0.78)";
          this.ctx.beginPath();
          this.ctx.arc(x2, y2, 3.8, 0, Math.PI * 2);
          this.ctx.fill();
        }
        this.ctx.setLineDash([]);
      }
      this.ctx.restore();
      this.rafId = requestAnimationFrame(step);
    };
    this.rafId = requestAnimationFrame(step);
  },

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
};

function triggerBoardShake() {
  const stack = document.getElementById("board-stack");
  if (!stack) return;
  stack.classList.remove("shake");
  void stack.offsetWidth;
  stack.classList.add("shake");
  setTimeout(() => stack.classList.remove("shake"), 240);
}

let cutInTimer = null;
function showCutIn(title, sub, portraitImg = "assets/cover-art.jpg") {
  const el = document.getElementById("cutin-banner");
  if (!el) return;
  if (cutInTimer) clearTimeout(cutInTimer);
  el.innerHTML = `
    <img src="${portraitImg}" alt="" onerror="this.src='assets/cover-art.jpg'">
    <div>
      <div class="ci-title">${title}</div>
      <div class="ci-sub">${sub}</div>
    </div>
  `;
  el.classList.remove("hidden", "show");
  void el.offsetWidth;
  el.classList.add("show");
  cutInTimer = setTimeout(() => {
    el.classList.remove("show");
    el.classList.add("hidden");
  }, 1950);
}

/* ============ 3. 聖地行軍尋路與射程距離計算 ============ */
function inBounds(st, r, c) { return r >= 0 && r < st.rows && c >= 0 && c < st.cols; }
function terrAt(st, r, c) { return (st.battle.terrain[r] && st.battle.terrain[r][c]) || "."; }
function coordName(st, r, c) { return `${String.fromCharCode(65 + c)}${st.rows - r}`; }
function manhattan(r1, c1, r2, c2) { return Math.abs(r1 - r2) + Math.abs(c1 - c2); }

function piecesOf(st, side) {
  const arr = [];
  for (let r = 0; r < st.rows; r++) for (let c = 0; c < st.cols; c++) {
    const p = st.board[r][c];
    if (p && p.side === side) arr.push(p);
  }
  return arr;
}

function findKing(st, side) {
  for (const p of piecesOf(st, side)) if (PIECE_DEFS[p.type].isKing) return p;
  return null;
}

function canStand(def, tChar) {
  const t = TERRAIN[tChar] || TERRAIN["."];
  if (tChar === "L") return true;
  if (def.domain === "air") return true;
  if (t.void) return false;
  if (def.amphib) return true;
  if (def.domain === "water") return !!t.water || tChar === "p" || tChar === "b" || tChar === "F" || tChar === "H";
  if (t.water && !t.land) return false;
  if (tChar === "x" && !def.ignoreMine && def.domain !== "air") return true; // 可進入但受荊棘傷害
  if (t.infOnly && def.vehicle) return false;
  if (t.noVehicle && def.vehicle) return false;
  return true;
}

function getEffectiveMov(st, p) {
  const def = PIECE_DEFS[p.type];
  let mov = def.mov;
  if (p.side === "player") {
    mov += getRelicBonuses().movFlat + (st?.blessingMod?.mov || 0);
    if (st?.battle?.stageRule?.id === "deep_waters" && def.domain === "water") mov += 1;
    if (st?.battle?.stageRule?.id === "jordan_vanguard" && ["b", "=", "l"].includes(terrAt(st, p.r, p.c))) mov += 1;
    if (hasUnlock("u_ab_swift", st)) mov += 1;
  }
  return mov;
}

function computeReachableMoves(st, p) {
  const def = PIECE_DEFS[p.type];
  const maxMov = getEffectiveMov(st, p);
  const best = new Map();
  const prev = new Map();
  const startKey = `${p.r},${p.c}`;
  best.set(startKey, 0);
  const queue = [{ r: p.r, c: p.c, cost: 0 }];

  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    if (cur.cost > best.get(`${cur.r},${cur.c}`)) continue;

    for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
      const nr = cur.r + dr, nc = cur.c + dc;
      if (!inBounds(st, nr, nc)) continue;
      const tChar = terrAt(st, nr, nc);
      if (!canStand(def, tChar)) continue;
      const occ = st.board[nr][nc];
      if (occ && occ.side !== p.side) continue; // 敵軍阻擋通過

      const t = TERRAIN[tChar] || TERRAIN["."];
      let stepCost = def.domain === "air" ? 1 : (t.cost || 1);
      if (def.ignoreMine && (tChar === "m" || tChar === "x" || tChar === "f")) stepCost = 1;
      const newCost = cur.cost + stepCost;
      if (newCost > maxMov) continue;

      const k = `${nr},${nc}`;
      if (!best.has(k) || newCost < best.get(k)) {
        best.set(k, newCost);
        prev.set(k, `${cur.r},${cur.c}`);
        queue.push({ r: nr, c: nc, cost: newCost });
      }
    }
  }

  const moves = [];
  for (const [k] of best) {
    const [rr, cc] = k.split(",").map(Number);
    if (rr === p.r && cc === p.c) continue;
    if (st.board[rr][cc]) continue; // 不能停在友軍格子上
    // 重建路徑
    const path = [];
    let currKey = k;
    while (currKey && currKey !== startKey) {
      const [pr, pc] = currKey.split(",").map(Number);
      path.unshift({ r: pr, c: pc });
      currKey = prev.get(currKey);
    }
    moves.push({ r: rr, c: cc, cap: false, path });
  }
  return moves;
}

function computeAttackTargets(st, p) {
  const def = PIECE_DEFS[p.type];
  if (def.noAttack) return [];
  const targets = [];
  for (let r = 0; r < st.rows; r++) {
    for (let c = 0; c < st.cols; c++) {
      const occ = st.board[r][c];
      if (!occ || occ.side === p.side) continue;
      const d = manhattan(p.r, p.c, r, c);
      if (d >= 1 && d <= def.rng) {
        targets.push({ r, c, cap: true });
      }
    }
  }
  return targets;
}

function computeThreatSet(st, enemySide) {
  const set = new Set();
  for (const p of piecesOf(st, enemySide)) {
    const reach = computeReachableMoves(st, p);
    const rng = PIECE_DEFS[p.type].rng;
    const sources = [{ r: p.r, c: p.c }, ...reach];
    for (const s of sources) {
      for (let dr = -rng; dr <= rng; dr++) for (let dc = -rng; dc <= rng; dc++) {
        if (Math.abs(dr) + Math.abs(dc) <= rng) {
          const nr = s.r + dr, nc = s.c + dc;
          if (inBounds(st, nr, nc)) set.add(`${nr},${nc}`);
        }
      }
    }
  }
  return set;
}

/* ============ 4. 三界輿圖、自由縮放拖曳與 120 篇防重疊分佈 ============ */
let activeMapRealm = "world"; // "world" | "canaan" | "celestial"
let mapView = { x: 0, y: 0, w: 1000, h: 520 };
let isMapDragging = false;
let mapDragMoved = false;

const CELESTIAL_IDS = new Set([1, 2, 3, 51, 53, 77, 87, 88, 115, 116, 117, 118, 119, 120]);
const CELESTIAL_COORDS = {
  1:   [170, 125], 2: [185, 365], 3: [260, 240],
  51:  [765, 130], 53: [835, 225], 77: [345, 155],
  87:  [360, 345], 88: [425, 185], 115: [625, 160],
  116: [755, 345], 117: [655, 325], 118: [835, 385],
  119: [565, 385], 120: [500, 260]
};

function isCanaanChapter(b) {
  if (CELESTIAL_IDS.has(b.id)) return false;
  return b.mapX >= 580 && b.mapX <= 695 && b.mapY >= 270 && b.mapY <= 440;
}

function getPinCoords(b, idxInRealm) {
  if (activeMapRealm === "celestial") {
    const c = CELESTIAL_COORDS[b.id];
    if (c) return { x: c[0], y: c[1] };
    return { x: 200 + ((b.id * 73) % 600), y: 120 + ((b.id * 41) % 280) };
  }
  if (activeMapRealm === "canaan") {
    // 將迦南座標 (585..690, 280..410) 等比展開至寬闊 1000x520 迦南詳圖，並以黃金角螺旋大幅疏散重疊關卡
    const nx = 440 + ((b.mapX - 646) / 48) * 340;
    const ny = 105 + ((b.mapY - 295) / 80) * 280;
    const angle = idxInRealm * 2.39996;
    const rad = 14 + Math.sqrt(idxInRealm % 25) * 22;
    return {
      x: Math.max(295, Math.min(890, nx + Math.cos(angle) * rad)),
      y: Math.max(55, Math.min(465, ny + Math.sin(angle) * rad * 0.85))
    };
  }
  // 凡塵列國圖：黃金角微幅疏散重疊光點（縮放越大，間距視覺越寬裕）
  const zoom = 1000 / mapView.w;
  const spread = zoom > 2.2 ? 0.55 : 1.0;
  const angle = b.id * 2.39996;
  const rad = ((b.id * 11) % 24) * spread;
  return {
    x: Math.max(24, Math.min(976, b.mapX + Math.cos(angle) * rad)),
    y: Math.max(24, Math.min(496, b.mapY + Math.sin(angle) * rad * 0.72))
  };
}

function applyMapViewBox() {
  const svgMap = document.getElementById("worldmap");
  if (!svgMap) return;
  mapView.w = Math.max(165, Math.min(1000, mapView.w));
  mapView.h = mapView.w * 0.52;
  mapView.x = Math.max(0, Math.min(1000 - mapView.w, mapView.x));
  mapView.y = Math.max(0, Math.min(520 - mapView.h, mapView.y));
  svgMap.setAttribute("viewBox", `${mapView.x.toFixed(1)} ${mapView.y.toFixed(1)} ${mapView.w.toFixed(1)} ${mapView.h.toFixed(1)}`);

  const zoom = 1000 / mapView.w;
  const badge = document.getElementById("map-zoom-badge");
  if (badge) badge.textContent = `${zoom.toFixed(1)}×`;

  // 縮放時同步微調光點半徑，避免放大後圖標過大擋住地圖
  const scaleInv = Math.max(0.32, 1 / Math.pow(zoom, 0.65));
  document.querySelectorAll("#pins .pin .pin-inner").forEach(el => {
    el.setAttribute("transform", `scale(${scaleInv.toFixed(3)})`);
  });
}

function zoomMap(factor, anchorX = 500, anchorY = 260) {
  const newW = Math.max(165, Math.min(1000, mapView.w / factor));
  const newH = newW * 0.52;
  const ratio = newW / mapView.w;
  mapView.x = anchorX - (anchorX - mapView.x) * ratio;
  mapView.y = anchorY - (anchorY - mapView.y) * ratio;
  mapView.w = newW;
  mapView.h = newH;
  applyMapViewBox();
}

function switchMapRealm(realm) {
  activeMapRealm = realm;
  document.querySelectorAll("#map-realm-tabs [data-realm]").forEach(b => b.classList.toggle("active", b.dataset.realm === realm));
  document.getElementById("layer-world")?.classList.toggle("hidden", realm !== "world");
  document.getElementById("layer-canaan")?.classList.toggle("hidden", realm !== "canaan");
  document.getElementById("layer-celestial")?.classList.toggle("hidden", realm !== "celestial");
  mapView = { x: 0, y: 0, w: 1000, h: 520 };
  applyMapViewBox();
  renderWorldMapPins();
}

function renderWorldMapPins() {
  const gridG = document.getElementById("gridlines");
  if (gridG && !gridG.children.length) {
    let ghtml = "";
    for (let x = 100; x < 1000; x += 100) ghtml += `<line x1="${x}" y1="0" x2="${x}" y2="520"/>`;
    for (let y = 80; y < 520; y += 80) ghtml += `<line x1="0" y1="${y}" x2="1000" y2="${y}"/>`;
    gridG.innerHTML = ghtml;
  }

  const pinsG = document.getElementById("pins");
  const listEl = document.getElementById("battle-list-items");
  const q = activeSearchQuery.trim().toLowerCase();

  // 右側列表顯示當前遊玩模式（舊約 1-60 / 新約 61-120 / 沙盒 1-120），左側地圖再按三界篩選圖標
  const filteredList = BATTLES.filter(b => {
    if (activePlayMode === "chronicle_ot" && b.id > 60) return false;
    if (activePlayMode === "chronicle_nt" && b.id < 61) return false;
    if (activeTheaterFilter !== "all" && b.theater !== activeTheaterFilter) return false;
    const h = BIBLICAL_HEROES[b.heroId];
    if (q && !(
      String(b.id) === q ||
      String(b.id).padStart(3, "0").includes(q) ||
      b.nameZh.toLowerCase().includes(q) ||
      b.nameEn.toLowerCase().includes(q) ||
      b.ref.toLowerCase().includes(q) ||
      b.enRef.toLowerCase().includes(q) ||
      b.foeZh.toLowerCase().includes(q) ||
      b.foeEn.toLowerCase().includes(q) ||
      (h && (h.name.toLowerCase().includes(q) || h.enName.toLowerCase().includes(q)))
    )) return false;
    return true;
  });

  const mapPins = filteredList.filter(b => {
    if (activeMapRealm === "celestial") return CELESTIAL_IDS.has(b.id);
    if (activeMapRealm === "canaan") return isCanaanChapter(b);
    return !CELESTIAL_IDS.has(b.id);
  });

  const zoom = 1000 / mapView.w;
  const scaleInv = Math.max(0.32, 1 / Math.pow(zoom, 0.65)).toFixed(3);
  const frontierId = activePlayMode === "chronicle_ot" ? getOtUnlockedMax() : (activePlayMode === "chronicle_nt" ? getNtUnlockedMax() : 0);

  pinsG.innerHTML = mapPins.map((b, idx) => {
    const locked = isBattleLocked(b);
    const won = activePlayMode === "chronicle_ot" ? userStats.chronicleOtWon.includes(b.id)
      : (activePlayMode === "chronicle_nt" ? userStats.chronicleNtWon.includes(b.id) : userStats.wonIds.includes(b.id));
    const clsExtra = `${won ? "won-pin" : ""} ${locked ? "locked-pin" : ""} ${b.id === frontierId ? "frontier-pin" : ""}`;
    const pt = getPinCoords(b, idx);
    return `<g class="pin th-${b.theater} ${clsExtra}" data-id="${b.id}" transform="translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})">
      <g class="pin-inner" transform="scale(${scaleInv})">
        <circle class="pin-ring" r="7.5"/>
        <circle class="pin-dot" r="4.4"/>
      </g>
    </g>`;
  }).join("");

  listEl.innerHTML = filteredList.map(b => {
    const locked = isBattleLocked(b);
    const won = activePlayMode === "chronicle_ot" ? userStats.chronicleOtWon.includes(b.id)
      : (activePlayMode === "chronicle_nt" ? userStats.chronicleNtWon.includes(b.id) : userStats.wonIds.includes(b.id));
    const hero = BIBLICAL_HEROES[b.heroId];
    const titleDisplay = langMode === "en" ? b.nameEn : b.nameZh;
    const subEn = langMode === "bi" ? `<div class="bl-en">${b.nameEn} · ${b.enRef}</div>` : "";
    const realmTag = CELESTIAL_IDS.has(b.id) ? "✨ " : "";
    const statusIcon = locked ? "🔒 " : (won ? "✅ " : "");
    const mastery = userStats.stageStars?.[b.id] || 0;
    const starsHtml = mastery > 0
      ? `<span class="bl-stars" style="color:#ffe688" title="Mastery ${mastery}/3">${"★".repeat(mastery)}${"☆".repeat(3 - mastery)}</span>`
      : `<span class="bl-stars" title="Difficulty">${"◆".repeat(b.difficulty)}</span>`;
    return `<button class="bl-item ${locked ? "locked" : ""}" data-id="${b.id}">
      <span class="bl-idx">#${String(b.id).padStart(3, "0")}</span>
      <div class="bl-main">
        <div class="bl-name">${statusIcon}${realmTag}${titleDisplay}</div>
        ${subEn}
        <div class="bl-meta">👑 ${T(hero.name, hero.enName)} vs ${T(b.foeZh, b.foeEn)}</div>
      </div>
      ${starsHtml}
    </button>`;
  }).join("");

  const eraHud = document.getElementById("map-era-hud");
  if (eraHud) {
    const eraHeroMap = {
      all: activeMapRealm === "celestial" ? "john" : (activeMapRealm === "canaan" ? "joshua" : "david"),
      pentateuch: "moses", joshua: "joshua", kingdom: "david",
      prophets: "daniel", gospels: "peter", acts: "paul"
    };
    const ehId = eraHeroMap[activeTheaterFilter] || "david";
    const eh = BIBLICAL_HEROES[ehId];
    const eraWon = filteredList.filter(b => userStats.wonIds.includes(b.id)).length;
    const realmName = activeMapRealm === "celestial" ? T("天界靈域", "Celestial") : (activeMapRealm === "canaan" ? T("迦南詳圖", "Canaan") : T("凡塵列國", "Earthly"));
    eraHud.innerHTML = `
      <img src="${eh.portraitImg || "assets/portrait-david.jpg"}" alt="${eh.enName}">
      <div>
        <div style="color:var(--accent);font-weight:800;font-size:12.5px">👑 ${T(eh.name, eh.enName)}</div>
        <div style="font-size:10.5px;color:#ffe180">統御:${eh.ldr} 勇武:${eh.war} 謀略:${eh.int} 信心:${eh.fai}</div>
        <div style="font-size:10.5px;color:var(--dim)">${realmName} · ${eraWon} / ${filteredList.length}</div>
      </div>
    `;
  }
  const hoverCard = document.getElementById("map-hover-card");
  pinsG.querySelectorAll(".pin").forEach(pin => {
    const id = +pin.dataset.id;
    const b = BATTLES.find(x => x.id === id);
    const h = BIBLICAL_HEROES[b.heroId];
    pin.addEventListener("mouseenter", (e) => {
      BiblicalAudio.playHarpNote(587.33, 0.2, 0, 0.04);
      hoverCard.innerHTML = `
        <div style="color:var(--accent);font-weight:800;font-size:13.5px">#${b.id} ${T(b.nameZh, b.nameEn)}</div>
        <div style="color:#ffe180;font-size:11px;margin:2px 0">📖 ${T(b.ref, b.enRef)} ｜ ${T(b.formationZh, b.formationEn)}</div>
        <div style="color:#75d4a9;font-size:11px;margin-bottom:4px">👑 ${T(h.name, h.enName)} (統御:${h.ldr} 勇武:${h.war} 信心:${h.fai})</div>
        <div style="color:#ff9c9c;font-size:11px;margin-bottom:4px">⚔️ ${T(b.foeZh, b.foeEn)}</div>
        <div style="color:var(--text);font-size:11.5px;line-height:1.45">「${langMode === "en" ? b.quoteEn : b.quoteZh}」</div>
        ${langMode === "bi" ? `<div style="color:#b8cde0;font-size:10.5px;font-style:italic;margin-top:2px">"${b.quoteEn}"</div>` : ""}
      `;
      hoverCard.classList.add("visible");
      const wrapRect = document.getElementById("map-wrap").getBoundingClientRect();
      const x = Math.min(wrapRect.width - 310, Math.max(12, e.clientX - wrapRect.left + 14));
      const y = Math.min(wrapRect.height - 150, Math.max(12, e.clientY - wrapRect.top - 20));
      hoverCard.style.left = x + "px";
      hoverCard.style.top = y + "px";
    });
    pin.addEventListener("mouseleave", () => hoverCard.classList.remove("visible"));
    pin.addEventListener("click", () => {
      if (mapDragMoved) return;
      if (isBattleLocked(b)) promptLockedChapter(b);
      else openBriefing(b);
    });
  });

  listEl.querySelectorAll(".bl-item").forEach(btn => {
    const id = +btn.dataset.id;
    const b = BATTLES.find(x => x.id === id);
    btn.addEventListener("mouseenter", () => {
      const p = pinsG.querySelector(`.pin[data-id="${id}"]`);
      if (p) p.classList.add("lit");
    });
    btn.addEventListener("mouseleave", () => {
      const p = pinsG.querySelector(`.pin[data-id="${id}"]`);
      if (p) p.classList.remove("lit");
    });
    btn.addEventListener("click", () => {
      if (isBattleLocked(b)) promptLockedChapter(b);
      else openBriefing(b);
    });
  });
}

function promptLockedChapter(battle) {
  const frontier = battle.id <= 60 ? getOtUnlockedMax() : getNtUnlockedMax();
  const nextB = BATTLES.find(x => x.id === frontier);
  openModal(`
    <h2>🔒 ${T("正傳章節尚未解鎖", "Chronicle Chapter Locked")}</h2>
    <p>${T(`在正傳順序挑戰模式中，請先完成前序章節（目前進度：第 #${frontier} 卷）方可進入 #${battle.id}《${battle.nameZh}》！\n若想自由體驗任意關卡，亦可切換至「沙盒自由模式」。`, `In Chronicle Mode, chapters unlock in Biblical order (current frontier: #${frontier}). Clear #${frontier} first, or switch to Sandbox Mode to try any stage freely!`)}</p>
  `, [
    ...(nextB ? [{ label: `⚔️ ${T(`前往第 #${frontier} 卷`, `Go to #${frontier}`)}`, onClick: () => { closeModal(); openBriefing(nextB); } }] : []),
    { label: `🏜️ ${T("切換沙盒模式自由遊玩", "Switch to Sandbox Mode")}`, cls: "ghost", onClick: () => { closeModal(); switchPlayMode("sandbox"); openBriefing(battle); } },
    { label: T("關閉", "Close"), cls: "ghost", onClick: closeModal }
  ]);
}

/* ============ 5. 畫面二：聖幕帷幄與經卷歷史序幕 ============ */
function buildStoryPrologueHtml(battle, hero) {
  const arcMap = {
    pentateuch: T(`在創世與出埃及的救贖黎明中，${hero.name}正面臨「${battle.foeZh}」的考驗，每一步順服都改寫聖約歷史。`, `At the dawn of Creation and Exodus, ${hero.enName} faces "${battle.foeEn}" — every step of faith shapes the covenant story.`),
    joshua:     T(`踏入應許之地的征途上，${hero.name}率領百姓面對「${battle.foeZh}」，單憑人的力量絕難勝過，唯有神親自爭戰！`, `Entering the Promised Land, ${hero.enName} confronts "${battle.foeEn}" where triumph comes not by sword alone, but by trusting the LORD.`),
    kingdom:    T(`以色列王國風雲激盪之際，${hero.name}在列強與「${battle.foeZh}」環伺下挺身而出，以敬畏與膽識守護錫安。`, `Amid Israel's royal drama, ${hero.enName} rises against "${battle.foeEn}" with worship, wisdom, and covenant courage.`),
    prophets:   T(`在國難、被擄與回歸的暗夜裡，先知${hero.name}挺立於「${battle.foeZh}」眼前，為世代點燃神不滅的應許明燈。`, `In the night of exile and rebuilding, ${hero.enName} stands unshaken before "${battle.foeEn}" to keep God's promise shining.`),
    gospels:    T(`天國的福音如晨光臨到加利利與猶大！跟隨${hero.name}在「${battle.nameZh}」見證「${battle.foeZh}」如何在恩典與真理前瓦解。`, `The Gospel breaks like dawn across Galilee! Witness how "${battle.foeEn}" yields before grace and truth in "${battle.nameEn}".`),
    acts:       T(`五旬節聖靈風起，福音自耶路撒冷奔向地極！與${hero.name}一同跨過「${battle.foeZh}」，將基督的名見證到萬邦。`, `From Jerusalem to Rome, march with ${hero.enName} past "${battle.foeEn}" as the Spirit carries the Gospel to the ends of the earth!`)
  };
  const nextRelic = RELICS.find(r => userStats.wonIds.length < r.need);
  const relicHint = nextRelic
    ? ` ｜ 🎁 ${T(`距解鎖聖物【${nextRelic.name}】還差 ${nextRelic.need - userStats.wonIds.length} 卷`, `${nextRelic.need - userStats.wonIds.length} win(s) to unlock ${nextRelic.en}`)}`
    : "";
  return `<div class="brief-story-hook">📖 <b>${T("歷史脈絡", "Story Prologue")}：</b>${arcMap[battle.theater] || ""}<span style="color:var(--accent);font-size:11.5px">${relicHint}</span></div>`;
}
function showScreen(id) {
  for (const s of ["screen-map", "screen-brief", "screen-game", "screen-heaven"]) {
    const el = document.getElementById(s);
    if (el) el.classList.toggle("hidden", s !== id);
  }
  if (id !== "screen-game") AmbientFX.stop();
}

function openBriefing(battle) {
  BiblicalAudio.playHarpChord([293.66, 369.99, 440], 0.07);
  BiblicalAudio.startBGM(battle.theater);
  showScreen("screen-brief");
  document.body.className = `${battle.theme || "theme-map"} lang-${langMode}`;
  const hero = BIBLICAL_HEROES[battle.heroId];
  const rb = getRelicBonuses();

  let miniCells = "";
  const pMap = new Map(battle.player.map(u => [`${u.r},${u.c}`, u]));
  const aMap = new Map(battle.ai.map(u => [`${u.r},${u.c}`, u]));
  for (let r = 0; r < battle.rows; r++) {
    for (let c = 0; c < battle.cols; c++) {
      const t = battle.terrain[r][c];
      const pu = pMap.get(`${r},${c}`), au = aMap.get(`${r},${c}`);
      let inner = "";
      if (pu) inner = `<div class="mini-unit player">${pieceIcon(pu.type)}</div>`;
      else if (au) inner = `<div class="mini-unit ai">${pieceIcon(au.type)}</div>`;
      miniCells += `<div class="mini-cell" style="${terrainTileStyle(t)}">${inner}</div>`;
    }
  }

  const unlockedRelics = RELICS.filter(r => userStats.wonIds.length >= r.need);
  const relicsHtml = unlockedRelics.slice(0, 6).map(r => {
    const sel = userStats.equippedRelics.includes(r.id) ? "selected" : "";
    return `<div class="relic-slot-card ${sel}" data-rid="${r.id}">
      <div class="lc-title">${r.icon} ${T(r.name, r.en)}</div>
      <div class="lc-desc">${T(r.bonusDesc, r.enBonus)}</div>
    </div>`;
  }).join("");

  const body = document.getElementById("brief-body");
  body.innerHTML = `
    <div style="max-width:1280px;margin:0 auto">
      <div style="display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;margin-bottom:6px">
        <h2 style="font-size:26px;color:var(--accent)">📜 #${battle.id} ${battle.nameZh} <span class="en-sub">${battle.nameEn}</span></h2>
        <span style="color:var(--dim);font-size:13px">《${T(battle.ref, battle.enRef)}》</span>
      </div>
      <div style="color:var(--dim);font-size:13px;margin-bottom:14px">
        👑 ${T("我方領袖", "Commander")}：<b style="color:#75d4a9">${T(hero.name, hero.enName)}</b> ⚔️ ${T("歷史對敵", "Enemy")}：<b style="color:#eb7a7a">${T(battle.foeZh, battle.foeEn)}</b> ｜ 📐 ${T(battle.formationZh, battle.formationEn)}
      </div>

      <div class="scripture-quote-banner">
        「${battle.quoteZh}」
        <span class="en-verse">"${battle.quoteEn}"</span>
        <small>—— ${T(battle.ref, battle.enRef)}</small>
      </div>
      ${buildStoryPrologueHtml(battle, hero)}

      <div class="brief-cols">
        <div>
          <div class="brief-card">
            <h3>👑 ${T("領袖屬靈五維恩賜", "Leader Spiritual Attributes")}：${T(hero.name, hero.enName)}</h3>
            <div class="rtk-hero-box">
              <div class="hero-portrait-frame">${heroPortraitHtml(hero.id)}</div>
              ${renderRadarSvg({ ldr: hero.ldr + rb.heroBoost, war: hero.war + rb.heroBoost, int: hero.int + rb.heroBoost, fai: hero.fai + rb.heroBoost, cha: hero.cha + rb.heroBoost })}
              <div style="flex:1;min-width:190px">
                <div style="font-size:12.5px;color:#ffe180;font-weight:700">${T(hero.title, hero.enTitle)}</div>
                <div class="rtk-stats-grid">
                  <div class="rtk-stat-cell"><span class="st-lbl">統御 Ldr</span><span class="st-val">${hero.ldr + rb.heroBoost}</span></div>
                  <div class="rtk-stat-cell"><span class="st-lbl">勇武 Val</span><span class="st-val">${hero.war + rb.heroBoost}</span></div>
                  <div class="rtk-stat-cell"><span class="st-lbl">謀略 Wis</span><span class="st-val">${hero.int + rb.heroBoost}</span></div>
                  <div class="rtk-stat-cell"><span class="st-lbl">信心 Fai</span><span class="st-val">${hero.fai + rb.heroBoost}</span></div>
                  <div class="rtk-stat-cell"><span class="st-lbl">感召 Gra</span><span class="st-val">${hero.cha + rb.heroBoost}</span></div>
                </div>
                <div style="font-size:12px;color:var(--text);line-height:1.55">
                  <b>${T(hero.skillName, hero.skillEn)}：</b>${T(hero.skillDesc, hero.skillDescEn)}
                </div>
              </div>
            </div>
          </div>

          <div class="brief-card">
            <h3>👑 ${T("裝備聖物軍裝 (可選 2 件)", "Equip Biblical Relics (Max 2)")}</h3>
            <div class="relic-pick">${relicsHtml}</div>
          </div>

          <div class="brief-card">
            <h3>🛡️ ${T("戰前軍制方針", "Pre-Battle Doctrine")}</h3>
            <div class="loadout-pick">
              <div class="loadout-card ${selectedLoadout==="standard"?"selected":""}" data-lo="standard">
                <div class="lc-title">⚖️ ${T("聖所正統編制", "Balanced Host")}</div>
                <div class="lc-desc">${T("起始 4 信心，全軍攻防均衡，經驗值+20%。", "4 Faith, balanced ATK/DEF, +20% EXP.")}</div>
              </div>
              <div class="loadout-card ${selectedLoadout==="faith"?"selected":""}" data-lo="faith">
                <div class="lc-title">✨ ${T("信心代求編制", "Prayer & Miracles")}</div>
                <div class="lc-desc">${T("起始 7 信心！開局即可呼求神蹟分海、降嗎哪或日頭停留。", "Start with 7 Faith for immediate Miracles!")}</div>
              </div>
              <div class="loadout-card ${selectedLoadout==="praise"?"selected":""}" data-lo="praise">
                <div class="lc-title">📯 ${T("頌讚護盾編制", "Praise Phalanx")}</div>
                <div class="lc-desc">${T("全體前鋒開局自動獲得神聖護盾並提升士氣 +20！", "All allies start with Divine Shield & +20 Morale.")}</div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div class="brief-card">
            <h3>🗺️ ${T("戰場地形與勝利目標", "Battlefield & Objectives")} (${battle.rows}×${battle.cols})</h3>
            <div class="mini-preview-wrap">
              <div class="mini-board-grid" style="grid-template-columns:repeat(${battle.cols}, 23px)">${miniCells}</div>
              ${battle.stageRule ? `<div style="width:100%;font-size:11.5px;color:#8ee5ff;background:rgba(14,32,48,.7);padding:6px 10px;border-radius:5px;border:1px solid #35678a">${battle.stageRule.icon} <b>${T(battle.stageRule.nameZh, battle.stageRule.nameEn)}：</b>${T(battle.stageRule.descZh, battle.stageRule.enDesc)}</div>` : ""}
              <div style="width:100%;font-size:12px;color:var(--text);white-space:pre-line;background:rgba(0,0,0,.32);padding:9px 11px;border-radius:5px;border:1px solid var(--line)">${langMode==="en" ? battle.objective.textEn : (langMode==="zh" ? battle.objective.textZh : battle.objective.textZh + "\n" + battle.objective.textEn)}</div>
            </div>
          </div>

          <div class="brief-card">
            <h3>🔥 ${T("選擇歷史試煉難度", "Select Difficulty")}</h3>
            <div class="ai-pick">
              <div class="ai-card ${selectedDifficulty===1?"selected":""}" data-diff="1">
                <div class="ai-name">🌱 ${T("曠野慕道", "Pilgrim")} ★☆☆</div>
                <div class="ai-desc">${T("輕鬆體驗聖經史詩與雙語學習。", "Story-focused & educational.")}</div>
              </div>
              <div class="ai-card ${selectedDifficulty===2?"selected":""}" data-diff="2">
                <div class="ai-name">🛡️ ${T("剛強勇士", "Valiant")} ★★☆</div>
                <div class="ai-desc">${T("敵陣善用夾擊與地形，極具挑戰！", "Tactical flanking & terrain play.")}</div>
              </div>
              <div class="ai-card ${selectedDifficulty===3?"selected":""}" data-diff="3">
                <div class="ai-name">👑 ${T("雲彩得勝者", "Conqueror")} ★★★</div>
                <div class="ai-desc">${T("敵帥堅壁頑抗，考驗深謀遠略與信心決策！", "High-stakes boss stats & sharp tactics.")}</div>
              </div>
            </div>
          </div>

          <div style="text-align:center;margin-top:14px">
            <button class="btn big" id="btn-start-battle">📯 ${T("吹角出征 · 展開對局", "Sound the Shofar · Start Battle")}</button>
          </div>
        </div>
      </div>
    </div>
  `;

  body.querySelectorAll(".relic-slot-card").forEach(el => {
    el.addEventListener("click", () => {
      BiblicalAudio.playHarpNote(523.25, 0.25);
      const rid = el.dataset.rid;
      const idx = userStats.equippedRelics.indexOf(rid);
      if (idx >= 0) {
        userStats.equippedRelics.splice(idx, 1);
      } else {
        if (userStats.equippedRelics.length >= 2) userStats.equippedRelics.shift();
        userStats.equippedRelics.push(rid);
      }
      saveUserStats();
      body.querySelectorAll(".relic-slot-card").forEach(c => c.classList.toggle("selected", userStats.equippedRelics.includes(c.dataset.rid)));
    });
  });

  body.querySelectorAll(".loadout-card").forEach(el => {
    el.addEventListener("click", () => {
      BiblicalAudio.playHarpNote(440, 0.3);
      selectedLoadout = el.dataset.lo;
      body.querySelectorAll(".loadout-card").forEach(c => c.classList.toggle("selected", c === el));
    });
  });
  body.querySelectorAll(".ai-card").forEach(el => {
    el.addEventListener("click", () => {
      BiblicalAudio.playHarpNote(523.25, 0.3);
      selectedDifficulty = +el.dataset.diff;
      body.querySelectorAll(".ai-card").forEach(c => c.classList.toggle("selected", c === el));
    });
  });
  document.getElementById("btn-start-battle").addEventListener("click", () => startBattle(battle));
  const topStart = document.getElementById("btn-start-battle-top");
  if (topStart) topStart.onclick = () => startBattle(battle);
}

/* ============ 6. 戰局啟動與單位實體化 ============ */
function spawnUnit(spec, side, difficulty, relicBonuses) {
  const def = PIECE_DEFS[spec.type] || PIECE_DEFS.infantry;
  let hp = def.hp;
  let atk = def.atk;
  let defVal = def.def;
  let morale = 80;

  if (side === "player") {
    hp += relicBonuses.hpFlat;
    atk = Math.round(atk * (1 + relicBonuses.atkPct));
    defVal = Math.round(defVal * (1 + relicBonuses.defPct));
    morale = Math.min(100, morale + relicBonuses.morale + (selectedLoadout === "praise" ? 20 : 0));
    if (spec.heroId) { hp += 45; atk += 8; defVal += 6; }
  } else {
    const mult = difficulty === 1 ? 0.85 : (difficulty === 3 ? 1.05 : 0.94);
    hp = Math.round(hp * mult);
    atk = Math.round(atk * mult);
    defVal = Math.round(defVal * mult);
    if (def.isKing) { hp += 40; atk += 5; defVal += 4; }
  }

  return {
    type: spec.type,
    side,
    r: spec.r, c: spec.c,
    startR: spec.r, startC: spec.c,
    hp, maxHp: hp,
    atk, def: defVal,
    morale,
    lv: 1, exp: 0,
    heroId: spec.heroId || null,
    foeName: spec.foeName || null,
    foeEn: spec.foeEn || null,
    entrenched: side === "player" ? (selectedLoadout === "praise" || !!spec.heroId || relicBonuses.startShield) : !!def.isKing,
    hasMoved: false,
    hasActed: false
  };
}

function startBattle(battle) {
  BiblicalAudio.playShofar();
  BiblicalAudio.startBGM(battle.theater);
  showScreen("screen-game");
  document.body.className = `${battle.theme || "theme-map"} lang-${langMode}`;
  const bCopy = JSON.parse(JSON.stringify(battle));
  const rb = getRelicBonuses();

  const extraFaith = activePlayMode !== "sandbox" && hasUnlock("u_ab_faith", { playMode: activePlayMode }) ? 2 : 0;
  state = {
    battle: bCopy,
    playMode: activePlayMode,
    rows: bCopy.rows,
    cols: bCopy.cols,
    board: Array.from({ length: bCopy.rows }, () => Array(bCopy.cols).fill(null)),
    turn: "player",
    turnNum: 1,
    faith: Math.min(10, (selectedLoadout === "faith" ? 7 : 4) + rb.faithStart + extraFaith),
    heroSkillUsed: false,
    duelUsed: false,
    leaderGraceSave: activePlayMode !== "sandbox" && hasUnlock("u_ab_grace", { playMode: activePlayMode }),
    extraTurnPending: false,
    showThreat: false,
    pendingSkillUnit: null,
    hintMove: null,
    selected: null,
    legal: [],
    attackTargets: [],
    lastMove: null,
    captured: { player: [], ai: [] },
    usedCards: [],
    choiceUsed: false,
    blessingMod: { mov: 0, regen: 0, combo: 0, gloryBonus: 0, expMult: 1 },
    activeBlessing: null,
    historyStack: [],
    over: false,
    busy: false
  };

  for (const u of bCopy.player) {
    const unit = spawnUnit(u, "player", selectedDifficulty, rb);
    if (bCopy.stageRule?.id === "celestial_wings" && PIECE_DEFS[unit.type]?.domain === "air") unit.entrenched = true;
    state.board[u.r][u.c] = unit;
  }
  for (const u of bCopy.ai) state.board[u.r][u.c] = spawnUnit(u, "ai", selectedDifficulty, rb);

  // 正傳積分殿堂：3 選 1 精英增援部署（避免數值膨脹；選擇「無增援」可享 +50% 積分獎勵！）
  state.noReinforceBonus = false;
  if (state.playMode !== "sandbox") {
    const unitMap = { u_unit_chariot: "armoredtrain", u_unit_seraph: "kamikaze", u_unit_pillar: "bomber" };
    const ownedUnits = Object.keys(unitMap).filter(uid => hasUnlock(uid, state));
    const choice = userStats.equippedUnitUnlock || "auto";
    if (choice === "none") {
      state.noReinforceBonus = true;
      addLog(`🏅 ${T("已啟用「無增援挑戰」：本關正傳結算額外獲得 +50% 聖約積分！", "No-Reinforcement Challenge active: +50% Score bonus!")}`, "good");
    } else if (ownedUnits.length) {
      const picked = ownedUnits.includes(choice) ? choice : ownedUnits[0];
      const bt = unitMap[picked];
      const king = findKing(state, "player");
      if (king && bt) {
        let placed = false;
        for (const [dr, dc] of [[-1,0],[0,-1],[0,1],[1,0],[-1,-1],[-1,1],[1,-1],[1,1],[-2,0],[0,-2],[0,2]]) {
          const nr = king.r + dr, nc = king.c + dc;
          if (inBounds(state, nr, nc) && !state.board[nr][nc] && canStand(PIECE_DEFS[bt], terrAt(state, nr, nc))) {
            state.board[nr][nc] = spawnUnit(P(bt, nr, nc), "player", selectedDifficulty, rb);
            placed = true;
            break;
          }
        }
        if (placed) addLog(`⭐ ${T(`積分殿堂增援（3選1）【${PIECE_DEFS[bt].name}】已進駐陣前！`, `Reinforcement [${PIECE_DEFS[bt].en}] deployed!`)}`, "good");
      }
    }
  }

  const modeBadge = state.playMode === "sandbox" ? T("沙盒模式", "Sandbox") : (state.playMode === "chronicle_nt" ? T("新約正傳", "NT Chronicle") : T("舊約正傳", "OT Chronicle"));
  document.getElementById("game-title").textContent = `📜 [${modeBadge}] #${bCopy.id} ${T(bCopy.nameZh, bCopy.nameEn)}`;
  document.getElementById("battle-log").innerHTML = "";
  addLog(`🕯️ ${T(bCopy.ref, bCopy.enRef)}：「${langMode === "en" ? bCopy.quoteEn : bCopy.quoteZh}」`, "good");
  if (bCopy.stageRule) addLog(`${bCopy.stageRule.icon} ${T(`本關聖地規則【${bCopy.stageRule.nameZh}】：${bCopy.stageRule.descZh}`, `Stage Rule [${bCopy.stageRule.nameEn}]: ${bCopy.stageRule.enDesc}`)}`, "cap");
  addLog(`⚔️ ${T(BIBLICAL_HEROES[bCopy.heroId].name, BIBLICAL_HEROES[bCopy.heroId].enName)} vs ${T(bCopy.foeZh, bCopy.foeEn)}！`, "cap");

  buildBoard();
  updateAllPanels();
  renderSelectedUnitCard(null);
  showBlessingDraftModal(state);
}

function showBlessingDraftModal(st) {
  if (!st || st.over || typeof BLESSING_DRAFTS === "undefined") return;
  const pool = [...BLESSING_DRAFTS];
  const picks = [];
  for (let i = 0; i < 3 && pool.length; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    picks.push(pool.splice(idx, 1)[0]);
  }
  const cardsHtml = picks.map((bl, i) => `
    <div class="blessing-card" data-bidx="${i}">
      <div class="bc-icon">${bl.icon}</div>
      <div class="bc-name">${T(bl.name, bl.en)}</div>
      <div class="bc-ref">${bl.ref}</div>
      <div class="bc-desc">${T(bl.desc, bl.enDesc)}</div>
    </div>
  `).join("");
  openModal(`
    <h2>✨ ${T("開局聖靈恩賜三選一 · 選擇本場流派祝福", "Opening Blessing Draft · Pick 1 Grace")}</h2>
    <p style="font-size:12.5px;color:var(--dim)">${T("每場戰局皆可挑選一項獨特聖經恩賜，打造截然不同的戰術流派！", "Draft one distinct Biblical blessing to shape your tactical run!")}</p>
    <div class="blessing-draft-grid">${cardsHtml}</div>
  `, [{ label: T("直接開戰 (略過)", "Skip"), cls: "ghost", onClick: closeModal }], true);

  document.querySelectorAll(".blessing-card").forEach(el => {
    el.addEventListener("click", () => {
      const bl = picks[+el.dataset.bidx];
      st.activeBlessing = bl;
      bl.apply(st);
      closeModal();
      BiblicalAudio.playMiracleChime();
      showCutIn(`${bl.icon} ${T(bl.name, bl.en)}`, T(bl.desc, bl.enDesc), "assets/cover-art.jpg");
      addLog(`✨ ${T(`領受開局祝福【${bl.name}】：${bl.desc}`, `Drafted [${bl.en}]: ${bl.enDesc}`)}`, "good");
      buildBoard(); updateAllPanels();
    });
  });
}

function addLog(msg, cls = "") {
  const box = document.getElementById("battle-log");
  if (!box) return;
  const div = document.createElement("div");
  div.className = `lg ${cls}`;
  div.textContent = msg;
  box.prepend(div);
}

/* ============ 7. 棋盤渲染與點擊互動 ============ */
function buildBoard() {
  const st = state;
  if (!st) return;
  const boardEl = document.getElementById("board");
  const isMobile = window.innerWidth <= 960;
  const availW = Math.max(240, window.innerWidth - (isMobile ? 42 : 430));
  const availH = Math.max(240, window.innerHeight - (isMobile ? 210 : 225));
  const sq = Math.max(26, Math.min(64, Math.floor(Math.min(availW / st.cols, availH / st.rows))));
  boardEl.style.setProperty("--sq", sq + "px");
  boardEl.style.gridTemplateColumns = `repeat(${st.cols}, var(--sq))`;
  boardEl.classList.toggle("dense-board", st.cols >= 11 || st.rows >= 11);

  document.getElementById("row-labels").innerHTML = Array.from({ length: st.rows }, (_, r) =>
    `<span style="height:${sq}px">${st.rows - r}</span>`).join("");
  document.getElementById("col-labels").innerHTML = Array.from({ length: st.cols }, (_, c) =>
    `<span style="width:${sq}px">${String.fromCharCode(65 + c)}</span>`).join("");

  const threats = st.showThreat ? computeThreatSet(st, "ai") : new Set();
  const edge = st.battle.targetEdge || "north";
  const isEvacEdge = (r, c) => {
    if (st.battle.objective.kind !== "evacuate" && st.battle.objective.kind !== "breakthrough") return false;
    if (edge === "east") return c === st.cols - 1;
    if (edge === "west") return c === 0;
    if (edge === "south") return r === st.rows - 1;
    return r === 0;
  };

  let html = "";
  for (let r = 0; r < st.rows; r++) {
    for (let c = 0; c < st.cols; c++) {
      const t = terrAt(st, r, c);
      const tCls = TERR_CLASS[t] || "t-p";
      const isSel = st.selected && st.selected.r === r && st.selected.c === c;
      const legMove = st.legal.find(m => m.r === r && m.c === c);
      const legAtk = st.attackTargets.find(m => m.r === r && m.c === c);
      const isLast = st.lastMove && ((st.lastMove.fr === r && st.lastMove.fc === c) || (st.lastMove.tr === r && st.lastMove.tc === c));
      const isHintFrom = st.hintMove && st.hintMove.fr === r && st.hintMove.fc === c;
      const isHintTo = st.hintMove && st.hintMove.tr === r && st.hintMove.tc === c;

      let cls = `cell ${tCls}`;
      if (isEvacEdge(r, c)) cls += " zone-evac";
      if (isSel) cls += " sel";
      if (st.pendingSkillUnit && legAtk) cls += " skill-target";
      else if (legAtk) cls += " legalcap";
      else if (legMove) cls += " legal";
      if (isLast) cls += " lastmove";
      if (threats.has(`${r},${c}`)) cls += " enemy-threat";
      if (isHintFrom) cls += " hint-from";
      if (isHintTo) cls += " hint-to";

      let mark = "";
      if (t === "F") mark = `<span class="mark" title="以便以謝標竿 / Ebenezer">📜</span>`;
      else if (t === "H" || t === "B") mark = `<span class="mark">⛺</span>`;

      const p = st.board[r][c];
      let pieceHtml = "";
      if (p) {
        const heroMeta = p.heroId ? BIBLICAL_HEROES[p.heroId] : null;
        const foeBoss = p.foeName || (p.side === "ai" && PIECE_DEFS[p.type].isKing ? st.battle.foeZh : null);
        let tagHtml = "";
        const maxTag = st.cols >= 11 ? 3 : 5;
        if (heroMeta) tagHtml = `<span class="hero-tag">👑${heroMeta.name.slice(0, st.cols >= 11 ? 2 : 4)}</span>`;
        else if (foeBoss) tagHtml = `<span class="hero-tag">${foeBoss.replace(/^最後仇敵/, "").split(/[與之]/)[0].slice(0, maxTag)}</span>`;

        const hpPct = Math.max(0, Math.min(100, Math.round((p.hp / p.maxHp) * 100)));
        const shieldBadge = p.entrenched ? `<span class="entrench-badge" title="Divine Shield">🛡️</span>` : "";
        const lvBadge = `<span class="unit-lv-badge">${p.lv}</span>`;
        const actedCls = (p.side === "player" && p.hasActed) ? "acted" : "";
        const movCls = (p.side === "player" && st.turn === "player" && !p.hasActed) ? "movable" : "";

        pieceHtml = `<div class="piece ${p.side} ${heroMeta ? "is-hero" : ""} ${foeBoss ? "is-foe-boss" : ""} ${actedCls} ${movCls}">
          <div class="piece-frame">${pieceArtworkHtml(p.type, p.heroId, p.side, st.battle)}</div>
          ${tagHtml}${lvBadge}${shieldBadge}
          <div class="unit-hp-bar"><div class="unit-hp-fill ${hpPct < 35 ? "low" : ""}" style="width:${hpPct}%"></div></div>
        </div>`;
      }

      html += `<div class="${cls}" data-r="${r}" data-c="${c}">${terrainTileSvg(t)}${mark}${pieceHtml}</div>`;
    }
  }
  boardEl.innerHTML = html;
  paintContinuousBattlefield(document.getElementById("terrain-canvas"), st.battle, sq);
  VFX.resize(sq * st.cols, sq * st.rows);
  AmbientFX.start(sq * st.cols, sq * st.rows);

  const previewEl = document.getElementById("combat-preview");
  if (previewEl) previewEl.classList.add("hidden");

  const hoverPill = document.getElementById("terrain-hover-pill");
  boardEl.querySelectorAll(".cell").forEach(cell => {
    const r = +cell.dataset.r, c = +cell.dataset.c;
    cell.addEventListener("click", () => onCellClick(r, c));
    cell.addEventListener("mouseenter", () => {
      if (!hoverPill || !state) return;
      const t = TERRAIN[terrAt(state, r, c)] || TERRAIN["."];
      hoverPill.textContent = `⛰️ ${coordName(state, r, c)} · ${T(t.name, t.en)} (${t.def >= 0 ? "+" : ""}${t.def}% DEF) — ${T(t.desc, t.enDesc)}`;
      if (previewEl) {
        const tgt = state.board[r][c];
        const canPreview = state.selected && !state.selected.hasActed && state.attackTargets.some(m => m.r === r && m.c === c) && tgt;
        if (canPreview) {
          const calc = calcDamage(state, state.selected, tgt, 1.0, 0, false);
          const estDmg = tgt.entrenched ? Math.max(8, Math.round(calc.dmg * 0.45)) : calc.dmg;
          const tags = [
            calc.isCounter ? `🔥 ${T("兵種剋制", "Counter")}` : "",
            calc.hasCombo ? `⚡ ${T("夾擊連攜", "Combo")}` : "",
            tgt.entrenched ? `🛡️ ${T("對方有盾(僅受45%傷)", "Shielded (-55%)")}` : "",
            state.selected.morale === 100 ? `✨ ${T("聖靈熱忱", "Holy Zeal")}` : ""
          ].filter(Boolean).join(" · ");
          previewEl.innerHTML = `<div><b>⚔️ ${T("交戰傷害預估", "Combat Forecast")}</b></div>
            <div>${T("預估傷損", "Est. DMG")}: <b style="color:#ff9b7a">-${estDmg} HP</b> (${tgt.hp}→${Math.max(0, tgt.hp - estDmg)})</div>
            ${tags ? `<div style="font-size:10.5px;color:#8ee5ff;margin-top:2px">${tags}</div>` : ""}`;
          previewEl.classList.remove("hidden");
        } else {
          previewEl.classList.add("hidden");
        }
      }
    });
    cell.addEventListener("mouseleave", () => {
      if (previewEl) previewEl.classList.add("hidden");
    });
  });
}

async function onCellClick(r, c) {
  const st = state;
  if (!st || st.over || st.busy || st.turn !== "player") return;
  st.hintMove = null;

  // 若正等待戰法目標點選
  if (st.pendingSkillUnit) {
    const targetAtk = st.attackTargets.find(m => m.r === r && m.c === c);
    const u = st.pendingSkillUnit;
    st.pendingSkillUnit = null;
    if (targetAtk) {
      await executeUnitTacticOnTarget(u, r, c);
      return;
    }
  }

  // 若點選合法攻擊目標
  const atkTarget = st.attackTargets.find(m => m.r === r && m.c === c);
  if (st.selected && atkTarget && !st.selected.hasActed) {
    await executeAttack(st.selected, r, c);
    return;
  }

  // 若點選合法移動格
  const moveTarget = st.legal.find(m => m.r === r && m.c === c);
  if (st.selected && moveTarget && !st.selected.hasMoved) {
    await executeMarch(st.selected, r, c, moveTarget.path);
    return;
  }

  // 點選棋子檢視與選中
  const p = st.board[r][c];
  if (p && p.side === "player") {
    if (p.heroId && typeof BiblicalAudio.playHeroLeitmotif === "function") BiblicalAudio.playHeroLeitmotif(p.heroId);
    else BiblicalAudio.playHarpNote(440 + (7 - r) * 30, 0.35);
    st.selected = p;
    st.legal = p.hasMoved ? [] : computeReachableMoves(st, p);
    st.attackTargets = p.hasActed ? [] : computeAttackTargets(st, p);
    buildBoard();
    renderSelectedUnitCard(p);
  } else if (p && p.side === "ai") {
    BiblicalAudio.playHarpNote(293.66, 0.3);
    st.selected = null;
    st.legal = [];
    st.attackTargets = [];
    buildBoard();
    renderSelectedUnitCard(p);
  } else {
    st.selected = null;
    st.legal = [];
    st.attackTargets = [];
    buildBoard();
    renderSelectedUnitCard(null);
  }
}

/* ============ 8. 行軍動畫與戰鬥計算 ============ */
function saveSnapshot() {
  state.historyStack.push(JSON.stringify({
    terrain: state.battle.terrain,
    board: state.board,
    turnNum: state.turnNum,
    faith: state.faith,
    heroSkillUsed: state.heroSkillUsed,
    duelUsed: state.duelUsed,
    captured: state.captured
  }));
  if (state.historyStack.length > 10) state.historyStack.shift();
}

async function executeMarch(p, tr, tc, path) {
  const st = state;
  if (st.board[tr][tc]) return;
  saveSnapshot();
  st.busy = true;
  const fr = p.r, fc = p.c;
  const def = PIECE_DEFS[p.type];
  BiblicalAudio.playMarch(def.domain);

  st.board[fr][fc] = null;
  if (path && path.length > 0) {
    for (const step of path) {
      const occupant = st.board[step.r][step.c];
      p.r = step.r; p.c = step.c;
      if (!occupant) st.board[step.r][step.c] = p;
      buildBoard();
      if (occupant) VFX.addRing(step.r, step.c, "#ffe688", 24);
      VFX.addParticles(step.r, step.c, def.domain === "water" ? "#7cdfff" : "#d9c287", 5);
      await new Promise(res => setTimeout(res, 75));
      if (!occupant) st.board[step.r][step.c] = null;
    }
  }
  p.r = tr; p.c = tc;
  st.board[tr][tc] = p;

  p.hasMoved = true;
  st.lastMove = { fr, fc, tr, tc };

  const tChar = terrAt(st, tr, tc);
  if (tChar === "x" && !def.ignoreMine && def.domain !== "air") {
    p.hp = Math.max(1, p.hp - 15);
    VFX.addText(tr, tc, "-15 荊棘!", "#ff7878");
    addLog(`🌵 ${T(def.name, def.en)} 誤觸荊棘網羅受損 15 HP！`, "warn");
  } else if (tChar === "x" && def.ignoreMine) {
    const rows = st.battle.terrain.map(r => r.split(""));
    rows[tr][tc] = ".";
    st.battle.terrain = rows.map(r => r.join(""));
    VFX.addParticles(tr, tc, "#9cf0be", 10);
    addLog(`🧱 ${T(def.name, def.en)} 清除了 ${coordName(st, tr, tc)} 的荊棘！`, "good");
  }

  if (tChar === "a") {
    BiblicalAudio.playMiracleChime();
    st.faith = Math.min(10, st.faith + 2);
    p.morale = Math.min(100, p.morale + 15);
    p.entrenched = true;
    VFX.addRing(tr, tc, "#ffe180");
    VFX.addText(tr, tc, "+2 Faith!", "#68d8f5");
    addLog(`🔥 在祭壇 ${coordName(st, tr, tc)} 獻祭禱告！+2 信心與神聖護盾！`, "good");
  }

  // 兵晉升檢查（信心門徒抵達敵方邊緣）
  const edge = st.battle.targetEdge || "north";
  const reachedFar = (edge === "east" && tc === st.cols - 1) || (edge === "west" && tc === 0) || (edge === "south" && tr === st.rows - 1) || (edge === "north" && tr === 0);
  if (p.type === "infantry" && reachedFar) {
    BiblicalAudio.playLevelUp();
    p.type = "td";
    p.atk += 18; p.maxHp += 25; p.hp += 25; p.entrenched = true;
    VFX.addRing(tr, tc, "#ffe688");
    VFX.addText(tr, tc, "PROMOTE!", "#ffe688", 16);
    addLog(`🕊️ 信心門徒抵達終點，晉升為「聖靈寶劍真道」！`, "good");
  }

  // 重新計算移動後的可攻擊目標
  st.legal = [];
  st.attackTargets = computeAttackTargets(st, p);
  st.busy = false;
  buildBoard();
  updateAllPanels();
  renderSelectedUnitCard(p);
  checkVictoryAfterAction();
}

function getHeroAuraBonus(st, unit) {
  const king = findKing(st, unit.side);
  if (!king) return 0;
  if (manhattan(unit.r, unit.c, king.r, king.c) <= 2) {
    const h = unit.heroId || king.heroId ? BIBLICAL_HEROES[king.heroId] : null;
    return h ? (0.12 + (h.ldr - 75) * 0.002) : 0.12;
  }
  return 0;
}

function findFlankingAllies(st, attacker, target) {
  const allies = [];
  for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
    const nr = target.r + dr, nc = target.c + dc;
    if (!inBounds(st, nr, nc)) continue;
    const occ = st.board[nr][nc];
    if (occ && occ.side === attacker.side && occ !== attacker) allies.push(occ);
  }
  return allies;
}

function calcDamage(st, att, defUnit, mult = 1.0, ignoreDefPct = 0, rollCrit = true) {
  const attDef = PIECE_DEFS[att.type];
  const rb = att.side === "player" ? getRelicBonuses() : { comboPct: 0 };
  const dayIdx = (st.turnNum - 1) % 7;

  let rawAtk = att.atk * (1 + getHeroAuraBonus(st, att));
  if (st.battle?.stageRule?.id === "night_torch" && att.side === "player" && st.turnNum <= 2) rawAtk *= 1.20;
  if (att.morale === 100) rawAtk *= 1.18; // 聖靈熱忱 Holy Zeal (滿士氣+18%攻)
  else if (att.morale >= 85) rawAtk *= 1.12;
  else if (att.morale < 35) rawAtk *= 0.85;

  if (attDef.counter && attDef.counter.includes(defUnit.type)) rawAtk *= 1.28;
  if (dayIdx === 1 && (attDef.domain === "air" || attDef.rng > 1)) rawAtk *= 1.10;
  if (dayIdx === 5 && attDef.domain === "land") rawAtk *= 1.12;

  const flankers = findFlankingAllies(st, att, defUnit);
  const hasCombo = flankers.length > 0;
  const baseCombo = (st.battle?.stageRule?.id === "gospel_haste" && att.side === "player") ? 1.45 : 1.25;
  if (hasCombo) rawAtk *= (baseCombo + (rb.comboPct || 0) + (att.side === "player" ? (st.blessingMod?.combo || 0) : 0));

  const defTerrChar = terrAt(st, defUnit.r, defUnit.c);
  const tDef = TERRAIN[defTerrChar]?.def || 0;
  let effectiveDef = defUnit.def * (1 + tDef / 100) * (1 - ignoreDefPct);
  if (st.battle?.stageRule?.id === "kishon_mud" && defUnit.side === "ai" && defTerrChar === "g") effectiveDef *= 0.75;
  if (defUnit.morale === 100) effectiveDef *= 1.18;
  else if (defUnit.morale < 35) effectiveDef *= 0.75;

  let dmg = Math.max(12, Math.round((rawAtk * mult) - effectiveDef * 0.42));
  const critChance = (dayIdx === 0 ? 0.22 : 0.12) + (att.morale >= 90 ? 0.08 : 0);
  const isCrit = rollCrit ? (Math.random() < critChance) : false;
  if (isCrit) dmg = Math.round(dmg * 1.4);

  return { dmg, isCrit, hasCombo, flankers, isCounter: attDef.counter?.includes(defUnit.type) };
}

function awardExp(st, unit, amt) {
  if (unit.side !== "player" || unit.hp <= 0) return;
  const rb = getRelicBonuses();
  const bonus = (selectedLoadout === "standard" ? 1.2 : 1.0) * (st?.blessingMod?.expMult || 1);
  unit.exp += Math.round(amt * rb.expMult * bonus);
  if (unit.exp >= 100 && unit.lv < 5) {
    unit.exp -= 100;
    unit.lv++;
    unit.maxHp += 20;
    unit.hp = Math.min(unit.maxHp, unit.hp + 25);
    unit.atk += 5;
    unit.def += 4;
    BiblicalAudio.playLevelUp();
    VFX.addRing(unit.r, unit.c, "#ffe688");
    VFX.addText(unit.r, unit.c, `LV.${unit.lv}!`, "#ffe688", 16);
    addLog(`⭐ 「${PIECE_DEFS[unit.type].name}」升至 Lv.${unit.lv}！（HP+20 ATK+5 DEF+4）`, "good");
  }
}

async function executeAttack(att, tr, tc, mult = 1.0, ignoreDef = 0) {
  const st = state;
  const target = st.board[tr][tc];
  if (!target) return;
  saveSnapshot();
  st.busy = true;

  const attDef = PIECE_DEFS[att.type];
  const defDef = PIECE_DEFS[target.type];

  if (attDef.rng > 1 || attDef.domain === "air") {
    BiblicalAudio.playRangedShot();
    VFX.addProjectile(att.r, att.c, tr, tc, "#ffe180");
    await new Promise(res => setTimeout(res, 180));
  } else {
    BiblicalAudio.playSlash();
  }

  // 若目標擁有神聖護盾，先抵銷50%傷害並擊碎護盾
  const shieldBlocked = target.entrenched;
  const calc = calcDamage(st, att, target, mult, ignoreDef);
  let finalDmg = shieldBlocked ? Math.max(8, Math.round(calc.dmg * 0.45)) : calc.dmg;
  if (shieldBlocked) {
    target.entrenched = false;
    if (typeof BiblicalAudio.playShieldBreak === "function") BiblicalAudio.playShieldBreak();
    VFX.addRing(tr, tc, "#8ee5ff", 36);
  }

  if (calc.hasCombo) {
    BiblicalAudio.playCombo();
    for (const fl of calc.flankers) VFX.addBolt(fl.r, fl.c, tr, tc, "#ffe688");
    VFX.addText(att.r, att.c, "⚡同心夾擊!", "#ffe688", 14);
  }

  VFX.addSlash(tr, tc, calc.isCrit ? "#ff6b6b" : "#fff2b0");
  if (calc.isCrit && hasUnlock("u_fx_wings", st)) {
    VFX.addRing(tr, tc, "#ffe688", 54);
    VFX.addRing(tr, tc, "#8ee5ff", 34);
  }
  if (calc.isCrit || finalDmg >= 55 || target.hp - finalDmg <= 0) triggerBoardShake();
  target.hp = Math.max(0, target.hp - finalDmg);
  const rb = att.side === "player" ? getRelicBonuses() : { moraleDrain: 0 };
  target.morale = Math.max(0, target.morale - 15 - (rb.moraleDrain || 0));

  VFX.addText(tr, tc, `${calc.isCrit ? "會心 " : ""}-${finalDmg}${shieldBlocked ? " 🛡️破盾" : ""}`, calc.isCrit ? "#ff6b6b" : "#ffdf80", calc.isCrit ? 17 : 15);

  // 推擠擊退機關 (Into-the-Breach 地形互動：藤牌衛隊/護航舟/火車火馬可擊退敵軍 1 格！)
  if (target.hp > 0 && ["tank", "destroyer", "armoredtrain"].includes(att.type)) {
    const dr = Math.sign(tr - att.r), dc = Math.sign(tc - att.c);
    const pr = tr + dr, pc = tc + dc;
    if (inBounds(st, pr, pc) && !st.board[pr][pc] && canStand(defDef, terrAt(st, pr, pc))) {
      st.board[tr][tc] = null;
      target.r = pr; target.c = pc;
      st.board[pr][pc] = target;
      VFX.addText(pr, pc, "💨擊退!", "#8ee5ff", 12);
      const pushedTerr = terrAt(st, pr, pc);
      if (pushedTerr === "x") {
        target.hp = Math.max(0, target.hp - 20);
        VFX.addText(pr, pc, "🌵撞荊棘 -20!", "#ff7878", 13);
        addLog(`💨 擊退敵軍撞入荊棘網羅，額外受損 20 HP！`, "good");
      } else if (pushedTerr === "g") {
        target.morale = Math.max(0, target.morale - 25);
        VFX.addText(pr, pc, "陷泥沼!", "#ffae42", 12);
      }
      tr = pr; tc = pc;
    }
  }

  const tgtName = target.foeName || T(defDef.name, defDef.en);
  addLog(`⚔️ ${T(attDef.name, attDef.en)} 攻擊 ${tgtName} 造成 ${finalDmg} 傷害！${calc.hasCombo ? "【⚡連攜夾擊】" : ""}${calc.isCounter ? "【剋制】" : ""}`, "cap");

  if (target.hp <= 0) {
    st.board[tr][tc] = null;
    st.captured[att.side].push(target.type);
    VFX.addParticles(tr, tc, "#ff9f59", 18);
    if (att.side === "player") {
      st.faith = Math.min(10, st.faith + 1);
      awardExp(st, att, 55);
    }
    addLog(`💥 「${tgtName}」已被擊破退場！`, "good");
  } else {
    if (att.side === "player") awardExp(st, att, 25);
    // 反擊判斷：若射程覆蓋且非不可反擊單位
    const dist = manhattan(att.r, att.c, tr, tc);
    if (!defDef.noAttack && dist <= defDef.rng && target.hp > 0) {
      await new Promise(res => setTimeout(res, 220));
      BiblicalAudio.playSlash();
      const counterCalc = calcDamage(st, target, att, 0.55, 0);
      const cBlocked = att.entrenched;
      const cDmg = cBlocked ? Math.max(5, Math.round(counterCalc.dmg * 0.45)) : counterCalc.dmg;
      if (cBlocked) att.entrenched = false;
      att.hp = Math.max(0, att.hp - cDmg);
      if (att.hp <= 0 && attDef.isKing && st.leaderGraceSave) {
        st.leaderGraceSave = false;
        att.hp = 30;
        att.entrenched = true;
        BiblicalAudio.playMiracleChime();
        VFX.addRing(att.r, att.c, "#ffe688", 48);
        VFX.addText(att.r, att.c, "🛡️天使護航!", "#ffe688", 16);
        addLog(`🛡️ 【天使免死護航】主帥蒙主保守僅損至 30 HP 並獲神聖護盾！`, "good");
      }
      VFX.addSlash(att.r, att.c, "#ff9999");
      VFX.addText(att.r, att.c, `還擊 -${cDmg}`, "#ff9494", 13);
      if (att.hp <= 0) {
        st.board[att.r][att.c] = null;
        st.captured[target.side].push(att.type);
        addLog(`⚠️ 「${T(attDef.name, attDef.en)}」在敵軍還擊下重創退場！`, "warn");
      }
    }
  }

  att.hasMoved = true;
  att.hasActed = true;
  st.selected = null;
  st.legal = [];
  st.attackTargets = [];
  st.busy = false;
  buildBoard();
  updateAllPanels();
  renderSelectedUnitCard(null);
  checkVictoryAfterAction();
}

/* ============ 9. 兵團恩賜戰法與信心論道對決 ============ */
async function executeUnitTacticOnTarget(u, tr, tc) {
  const st = state;
  const def = PIECE_DEFS[u.type];
  if (st.faith < def.tacticCost) return;
  st.faith -= def.tacticCost;

  if (def.tacticType === "burst") {
    VFX.addRing(u.r, u.c, "#ffaa44");
    await executeAttack(u, tr, tc, 1.6, 0.25);
  } else if (def.tacticType === "pierce") {
    VFX.addRing(u.r, u.c, "#68d8f5");
    await executeAttack(u, tr, tc, 1.45, 0.75);
  } else if (def.tacticType === "snare") {
    const tgt = st.board[tr][tc];
    if (tgt) tgt.morale = Math.max(0, tgt.morale - 40);
    VFX.addRing(tr, tc, "#8ceeff");
    await executeAttack(u, tr, tc, 1.2, 0);
  } else if (def.tacticType === "aoe") {
    BiblicalAudio.playMiracleChime();
    const hits = [[tr, tc], [tr - 1, tc], [tr + 1, tc], [tr, tc - 1], [tr, tc + 1]];
    for (const [hr, hc] of hits) {
      if (!inBounds(st, hr, hc)) continue;
      const occ = st.board[hr][hc];
      if (occ && occ.side === "ai") {
        const dmg = 42;
        occ.hp = Math.max(0, occ.hp - dmg);
        VFX.addParticles(hr, hc, "#ffb84d", 12);
        VFX.addText(hr, hc, `-${dmg} 🔥`, "#ffae42");
        if (occ.hp <= 0) {
          st.board[hr][hc] = null;
          st.captured.player.push(occ.type);
        }
      }
    }
    if (u.type === "kamikaze") u.entrenched = true;
    u.hasActed = true; u.hasMoved = true;
    awardExp(st, u, 40);
    addLog(`🔥 「${T(def.name, def.en)}」施放【${T(def.tacticName, def.tacticEn)}】烈焰橫掃敵陣！`, "good");
    st.selected = null; st.legal = []; st.attackTargets = [];
    buildBoard(); updateAllPanels(); renderSelectedUnitCard(null);
    checkVictoryAfterAction();
  }
}

function triggerUnitSelfTactic(u) {
  const st = state;
  const def = PIECE_DEFS[u.type];
  if (st.faith < def.tacticCost || u.hasActed) return;
  saveSnapshot();
  st.faith -= def.tacticCost;
  const rb = getRelicBonuses();
  const hMult = 1 + rb.healPct;

  if (def.tacticType === "shield") {
    BiblicalAudio.playMiracleChime();
    u.entrenched = true;
    u.hp = Math.min(u.maxHp, u.hp + Math.round(25 * hMult));
    VFX.addRing(u.r, u.c, "#68d8f5");
    if (u.type === "tank") {
      for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        const nr = u.r + dr, nc = u.c + dc;
        if (inBounds(st, nr, nc) && st.board[nr][nc]?.side === "player") {
          st.board[nr][nc].entrenched = true;
          VFX.addText(nr, nc, "🛡️SHIELD", "#68d8f5", 12);
        }
      }
    }
    addLog(`🛡️ 「${T(def.name, def.en)}」施展【${T(def.tacticName, def.tacticEn)}】！`, "good");
  } else if (def.tacticType === "rally" || def.tacticType === "heal" || def.tacticType === "heal_aoe" || def.tacticType === "anthem") {
    BiblicalAudio.playHarpChord([440, 554.37, 659.25, 880], 0.06);
    const range = def.tacticType === "heal" ? 1 : 2;
    const healAmt = Math.round((def.tacticType === "heal_aoe" ? 40 : 30) * hMult);
    for (const ally of piecesOf(st, "player")) {
      if (manhattan(u.r, u.c, ally.r, ally.c) <= range) {
        ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
        ally.morale = Math.min(100, ally.morale + 25);
        if (u.type === "flagship") ally.entrenched = true;
        VFX.addParticles(ally.r, ally.c, "#72f59a", 10);
        VFX.addText(ally.r, ally.c, `+${healAmt} HP`, "#72f59a", 13);
      }
    }
    addLog(`🎵 「${T(def.name, def.en)}」施展【${T(def.tacticName, def.tacticEn)}】醫治並激勵全軍！`, "good");
  } else if (def.tacticType === "fortify") {
    BiblicalAudio.playShofar();
    const rows = st.battle.terrain.map(r => r.split(""));
    if (rows[u.r][u.c] !== "H" && rows[u.r][u.c] !== "F") rows[u.r][u.c] = "t";
    st.battle.terrain = rows.map(r => r.join(""));
    for (const [dr, dc] of [[0,0],[-1,0],[1,0],[0,-1],[0,1]]) {
      const nr = u.r + dr, nc = u.c + dc;
      if (inBounds(st, nr, nc) && st.board[nr][nc]?.side === "player") {
        const a = st.board[nr][nc];
        a.hp = Math.min(a.maxHp, a.hp + Math.round(30 * hMult));
        VFX.addText(nr, nc, "+30 HP", "#72f59a");
      }
    }
    addLog(`🧱 修垣巧匠築起守望石牆並修護友軍！`, "good");
  }

  u.hasActed = true; u.hasMoved = true;
  awardExp(st, u, 30);
  st.selected = null; st.legal = []; st.attackTargets = [];
  buildBoard(); updateAllPanels(); renderSelectedUnitCard(null);
}

/* ============ 10. 聖約領袖 · 信心論道與英傑對陣系統 ============ */
function startHeroDuel(heroUnit, bossUnit) {
  if (!state || state.duelUsed || state.over) return;
  const hero = BIBLICAL_HEROES[heroUnit.heroId];
  let round = 1, pScore = 0, aScore = 0;

  const renderDuel = (msg = "") => {
    openModal(`
      <h2>⚔️ ${T("信心論道 · 英傑陣前對決", "Faith Debate & Heroic Clash")}</h2>
      <div class="duel-arena">
        <div class="duel-side">
          <div class="hero-portrait-frame" style="margin:0 auto 6px">${heroPortraitHtml(hero.id)}</div>
          <b style="color:#75d4a9">${T(hero.name, hero.enName)}</b>
          <div style="font-size:11px;color:#ffe180">勇武:${hero.war} · 謀略:${hero.int} · 信心:${hero.fai}</div>
          <div style="font-size:18px;font-weight:900;color:var(--good);margin-top:4px">${pScore} 勝</div>
        </div>
        <div class="duel-vs">VS<div style="font-size:11px;color:var(--dim)">Round ${Math.min(3, round)} / 3</div></div>
        <div class="duel-side">
          <div class="hero-portrait-frame" style="margin:0 auto 6px">${heroPortraitHtml("boss", "ai", state.battle)}</div>
          <b style="color:#eb7a7a">${T(state.battle.foeZh, state.battle.foeEn)}</b>
          <div style="font-size:11px;color:var(--dim)">HP: ${bossUnit.hp} / ${bossUnit.maxHp}</div>
          <div style="font-size:18px;font-weight:900;color:var(--danger);margin-top:4px">${aScore} 勝</div>
        </div>
      </div>
      <p style="text-align:center;color:#ffe699;font-style:italic">${T(hero.duelCry, hero.duelCryEn)}</p>
      <div id="duel-msg" style="text-align:center;min-height:36px;font-size:13px;color:var(--text);margin:6px 0">${msg || T("三回合決勝負！相剋招式勝出：突擊剋辯駁、辯駁剋祈禱、祈禱剋突擊。", "Best of 3! Valor > Scripture > Faith Surge > Valor.")}</div>
      ${round <= 3 ? `
        <div class="duel-moves-row">
          <button class="duel-move-btn" data-mv="0"><b>⚔️ ${T("剛強突擊", "Valor Strike")}</b><br><small>${T("剋制辯駁", "Beats Counter")}</small></button>
          <button class="duel-move-btn" data-mv="1"><b>📜 ${T("真理辯駁", "Scripture Counter")}</b><br><small>${T("剋制祈禱", "Beats Surge")}</small></button>
          <button class="duel-move-btn" data-mv="2"><b>✨ ${T("聖靈祈禱", "Faith Surge")}</b><br><small>${T("剋制突擊", "Beats Valor")}</small></button>
        </div>
      ` : ""}
    `, round > 3 ? [{ label: T("結束單挑返回戰局", "Return to Battle"), onClick: closeModal }] : []);

    document.querySelectorAll(".duel-move-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const pm = +btn.dataset.mv;
        const am = Math.floor(Math.random() * 3);
        const names = [T("剛強突擊", "Valor Strike"), T("真理辯駁", "Scripture Counter"), T("聖靈祈禱", "Faith Surge")];
        BiblicalAudio.playSlash();

        let resText = "";
        if ((pm === 0 && am === 1) || (pm === 1 && am === 2) || (pm === 2 && am === 0)) {
          pScore++;
          resText = `✅ 你以【${names[pm]}】壓制敵方的【${names[am]}】！`;
        } else if (pm === am) {
          // 同招看武力與信心加權
          if ((hero.war + hero.fai) >= 175 || Math.random() < 0.6) {
            pScore++;
            resText = `⚡ 雙方同出【${names[pm]}】，憑著更高信仰與武力險勝一籌！`;
          } else {
            aScore++;
            resText = `⚠️ 雙方同出【${names[pm]}】，旗鼓相當略遜一招。`;
          }
        } else {
          aScore++;
          resText = `❌ 敵方【${names[am]}】化解了你的【${names[pm]}】！`;
        }
        round++;

        if (round > 3) {
          state.duelUsed = true;
          heroUnit.hasActed = true;
          if (pScore >= aScore) {
            BiblicalAudio.playLevelUp();
            userStats.duelsWon = (userStats.duelsWon || 0) + 1;
            saveUserStats();
            const dmg = 85;
            bossUnit.hp = Math.max(0, bossUnit.hp - dmg);
            bossUnit.morale = Math.max(0, bossUnit.morale - 45);
            state.faith = Math.min(10, state.faith + 2);
            for (const ally of piecesOf(state, "player")) ally.morale = 100;
            VFX.addRing(bossUnit.r, bossUnit.c, "#ffe688");
            VFX.addText(bossUnit.r, bossUnit.c, `單挑大勝 -${dmg}!`, "#ffe688", 16);
            if (bossUnit.hp <= 0) {
              state.board[bossUnit.r][bossUnit.c] = null;
              state.captured.player.push(bossUnit.type);
            }
            addLog(`⚔️ 【單挑大勝】${T(hero.name, hero.enName)} 論道壓倒對手，造成 ${dmg} 傷害與全軍士氣沸騰！`, "good");
            resText += `\n🎉 ${T("單挑獲勝！敵帥受創 -85 HP，全軍士氣 100，信心 +2！", "Duel Won! Boss -85 HP, Full Morale, +2 Faith!")}`;
          } else {
            const dmg = 35;
            bossUnit.hp = Math.max(1, bossUnit.hp - dmg);
            heroUnit.hp = Math.max(15, heroUnit.hp - 25);
            addLog(`⚔️ 雙方單挑各有所傷，各退回陣線！`, "cap");
            resText += `\n⚔️ ${T("激戰平分秋色，敵帥 -35 HP，我方 -25 HP。", "Fierce clash! Boss -35 HP, Hero -25 HP.")}`;
          }
          buildBoard(); updateAllPanels(); checkVictoryAfterAction();
        }
        renderDuel(resText);
      });
    });
  };
  renderDuel();
}

/* ============ 11. 選中卡片渲染與全軍行動結束 / AI 回合 ============ */
function renderSelectedUnitCard(p) {
  const box = document.getElementById("sel-box");
  const badge = document.getElementById("sel-coord-badge");
  if (!p) {
    badge.textContent = T("點選棋子", "Select Unit");
    box.innerHTML = `<div style="font-size:11.5px;color:var(--dim);line-height:1.5">${T("點擊我方部隊即可行軍、攻擊或施展恩賜戰法；靠近敵軍主帥時可發動「信心論道對決」！", "Click your unit to march, strike, or cast Tactics. Move adjacent to Enemy Leader to Debate & Duel!")}</div>`;
    return;
  }

  const def = PIECE_DEFS[p.type];
  const t = TERRAIN[terrAt(state, p.r, p.c)];
  badge.textContent = `${coordName(state, p.r, p.c)} · ${T(t.name, t.en)} (+${t.def}% DEF)`;

  const avatarContent = p.heroId ? heroPortraitHtml(p.heroId, p.side, state.battle) : pieceArtworkHtml(p.type, null, p.side, state.battle);
  const heroObj = p.heroId ? BIBLICAL_HEROES[p.heroId] : null;
  const radarBlock = heroObj ? `<div style="display:flex;justify-content:center;margin:4px 0">${renderRadarSvg(heroObj)}</div>` : "";
  const nameTitle = p.heroId ? T(BIBLICAL_HEROES[p.heroId].name, BIBLICAL_HEROES[p.heroId].enName)
    : (p.foeName ? T(p.foeName, p.foeEn) : T(def.name, def.en));

  let actionBtns = "";
  if (p.side === "player" && state.turn === "player" && !state.over) {
    const canTactic = !p.hasActed && state.faith >= def.tacticCost;
    const boss = findKing(state, "ai");
    const canDuel = !!p.heroId && !state.duelUsed && !p.hasActed && boss && manhattan(p.r, p.c, boss.r, boss.c) <= 1;

    actionBtns = `<div class="action-btn-grid">
      <button class="unit-act-btn" id="btn-unit-tactic" ${canTactic ? "" : "disabled"}>
        ${T(def.tacticName, def.tacticEn)} (${def.tacticCost}✨)
      </button>
      <button class="unit-act-btn duel" id="btn-unit-duel" ${canDuel ? "" : "disabled"}>
        ⚔️ ${T("論道單挑", "Duel Boss")}
      </button>
    `;
    if (p.heroId && BIBLICAL_HEROES[p.heroId]) {
      const h = BIBLICAL_HEROES[p.heroId];
      actionBtns += `<button class="unit-act-btn hero" id="btn-cast-hero-skill" ${state.heroSkillUsed ? "disabled" : ""}>
        👑 ${T(h.skillName, h.skillEn)} (${state.heroSkillUsed ? T("已施放", "Used") : T("免費施放 1 次", "Free Once")})
      </button>`;
    }
    actionBtns += `</div>`;
  }

  box.innerHTML = `
    <div class="unit-detail-hdr">
      <div class="unit-detail-avatar ${p.side}">${avatarContent}</div>
      <div style="flex:1;min-width:0">
        <div style="font-weight:800;font-size:13px;color:${p.side==="player"?"var(--accent)":"#ff9494"}">${nameTitle} <small style="color:#ffe180">Lv.${p.lv}</small></div>
        <div style="font-size:10.5px;color:var(--dim)">${T(def.roleZh, def.roleEn)} · ${p.entrenched ? "🛡️"+T("護盾","Shield") : T("無護盾","Exposed")} · ${T("士氣","Morale")} ${p.morale}</div>
      </div>
    </div>
    <div class="unit-stats-mini">
      <div class="usm-box"><span>HP</span><b>${p.hp}/${p.maxHp}</b></div>
      <div class="usm-box"><span>ATK</span><b>${p.atk}</b></div>
      <div class="usm-box"><span>DEF</span><b>${p.def}</b></div>
      <div class="usm-box"><span>MOV/RNG</span><b>${getEffectiveMov(state, p)}/${def.rng}</b></div>
    </div>
    <div style="font-size:10.5px;color:var(--dim);line-height:1.4">${T(def.tacticDesc, def.tacticDescEn)}</div>
    ${radarBlock}
    ${actionBtns}
  `;

  const btnTactic = document.getElementById("btn-unit-tactic");
  if (btnTactic) {
    btnTactic.addEventListener("click", () => {
      if (["burst", "pierce", "aoe", "snare"].includes(def.tacticType)) {
        const targets = computeAttackTargets(state, p);
        if (!targets.length) {
          addLog(`⚠️ ${T("射程內無敵方目標可施放戰法！", "No enemy in range for tactic!")}`, "warn");
          return;
        }
        state.pendingSkillUnit = p;
        state.attackTargets = targets;
        state.legal = [];
        buildBoard();
        addLog(`🎯 ${T("請點擊青色高亮的敵方目標施放戰法！", "Click a cyan-highlighted enemy to cast tactic!")}`, "good");
      } else {
        triggerUnitSelfTactic(p);
      }
    });
  }

  const btnDuel = document.getElementById("btn-unit-duel");
  if (btnDuel) {
    btnDuel.addEventListener("click", () => {
      const boss = findKing(state, "ai");
      if (boss) startHeroDuel(p, boss);
    });
  }

  const btnHero = document.getElementById("btn-cast-hero-skill");
  if (btnHero) {
    btnHero.addEventListener("click", () => {
      if (state.heroSkillUsed || state.over || state.turn !== "player") return;
      saveSnapshot();
      const msg = executeHeroGift(state, p);
      state.heroSkillUsed = true;
      userStats.heroSkillsUsed++;
      saveUserStats();
      addLog(msg, "good");
      buildBoard();
      updateAllPanels();
      renderSelectedUnitCard(p);
      checkVictoryAfterAction();
    });
  }
}

function executeHeroGift(st, heroUnit) {
  const hid = heroUnit.heroId;
  const h = BIBLICAL_HEROES[hid];
  BiblicalAudio.playMiracleChime();
  showCutIn(`👑 ${T(h.name, h.enName)} · 【${T(h.skillName, h.skillEn)}】`, T(h.skillDesc, h.skillDescEn), h.portraitImg || "assets/cover-art.jpg");
  const rb = getRelicBonuses();
  const heal = Math.round(35 * (1 + rb.healPct));

  // 通用全軍祝福 + 特定聖經奇蹟地形/召喚效果
  for (const ally of piecesOf(st, "player")) {
    ally.entrenched = true;
    ally.hp = Math.min(ally.maxHp, ally.hp + heal);
    ally.morale = 100;
    VFX.addParticles(ally.r, ally.c, "#ffe688", 8);
  }

  const rows = st.battle.terrain.map(r => r.split(""));
  const summon = (type, count = 1) => {
    let sp = 0;
    for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]]) {
      const nr = heroUnit.r + dr, nc = heroUnit.c + dc;
      if (inBounds(st, nr, nc) && !st.board[nr][nc] && canStand(PIECE_DEFS[type], terrAt(st, nr, nc))) {
        st.board[nr][nc] = spawnUnit(P(type, nr, nc), "player", selectedDifficulty, rb);
        VFX.addRing(nr, nc, "#68d8f5");
        if (++sp >= count) break;
      }
    }
  };

  if (hid === "yahweh" || hid === "jesus" || hid === "malachi") {
    for (let r = 0; r < st.rows; r++) for (let c = 0; c < st.cols; c++) {
      if (rows[r][c] === "v" || rows[r][c] === "x") rows[r][c] = "L";
      if (rows[r][c] === "r") rows[r][c] = "~";
    }
    st.battle.terrain = rows.map(r => r.join(""));
    st.faith = 10;
    if (hid === "yahweh") summon("bomber", 2);
  } else if (hid === "moses") {
    BiblicalAudio.playSeaWaves(1.4);
    for (let dr = -3; dr <= 3; dr++) for (let dc = -3; dc <= 3; dc++) {
      const nr = heroUnit.r + dr, nc = heroUnit.c + dc;
      if (inBounds(st, nr, nc) && rows[nr][nc] === "~") rows[nr][nc] = "b";
    }
    st.battle.terrain = rows.map(r => r.join(""));
  } else if (hid === "joshua" || hid === "nehemiah") {
    BiblicalAudio.playShofar();
    for (let r = 0; r < st.rows; r++) for (let c = 0; c < st.cols; c++) {
      if (rows[r][c] === "u" || rows[r][c] === "x" || rows[r][c] === "t") rows[r][c] = hid === "nehemiah" ? "t" : ".";
    }
    st.battle.terrain = rows.map(r => r.join(""));
  } else if (hid === "david" || hid === "hezekiah" || hid === "samson" || hid === "deborah") {
    const foes = piecesOf(st, "ai").filter(f => !PIECE_DEFS[f.type].isKing).sort((a, b) => b.hp - a.hp);
    if (foes[0]) {
      foes[0].hp = Math.max(0, foes[0].hp - 80);
      VFX.addText(foes[0].r, foes[0].c, "-80 ✨!", "#ffe688", 17);
      if (foes[0].hp <= 0) {
        st.board[foes[0].r][foes[0].c] = null;
        st.captured.player.push(foes[0].type);
      }
    }
  } else if (hid === "samuel" || hid === "daniel") {
    st.extraTurnPending = true;
  } else if (hid === "gideon" || hid === "jonathan" || hid === "ezekiel") {
    summon("commando", 2);
  } else if (hid === "paul" || hid === "peter" || hid === "esther" || hid === "ezra") {
    const pawns = piecesOf(st, "player").filter(x => x.type === "infantry");
    if (pawns[0]) { pawns[0].type = "td"; pawns[0].atk += 18; pawns[0].maxHp += 25; pawns[0].hp = pawns[0].maxHp; }
    else summon("td", 1);
  } else if (hid === "elijah" || hid === "elisha") {
    summon("armoredtrain", 1);
    st.showThreat = true;
  } else {
    st.faith = Math.min(10, st.faith + 3);
    summon("fighter", 1);
  }

  return `👑 【${T(h.skillName, h.skillEn)}】${T(h.skillDesc, h.skillDescEn)}`;
}

/* ============ 12. 回合切換、敵軍智慧推演與勝負判定 ============ */
function endPlayerTurn() {
  const st = state;
  if (!st || st.over || st.busy || st.turn !== "player") return;
  st.selected = null; st.legal = []; st.attackTargets = []; st.pendingSkillUnit = null;

  if (st.extraTurnPending) {
    st.extraTurnPending = false;
    for (const u of piecesOf(st, "player")) { u.hasMoved = false; u.hasActed = false; }
    BiblicalAudio.playMiracleChime();
    addLog(`☀️ ${T("【神蹟生效】我方獲得額外行動回合！", "[Miracle] Extra Turn granted!")}`, "good");
    buildBoard(); updateAllPanels();
    return;
  }

  st.turn = "ai";
  updateAllPanels();
  document.getElementById("thinking").classList.remove("hidden");
  setTimeout(runAiTurn, 360);
}

async function runAiTurn() {
  const st = state;
  if (!st || st.over) return;
  st.busy = true;

  const aiUnits = piecesOf(st, "ai");
  const pUnits = piecesOf(st, "player");
  const pKing = findKing(st, "player");
  const aKing = findKing(st, "ai");

  // 第 3 回合：敵方頭目施放預告威嚇技（Boss Decree）
  if (st.turnNum === 3 && aKing && !st.bossDecreeUsed) {
    st.bossDecreeUsed = true;
    const bossTitle = aKing.foeName || T(st.battle.foeZh, st.battle.foeEn);
    for (const e of aiUnits) {
      if (manhattan(e.r, e.c, aKing.r, aKing.c) <= 1) {
        e.entrenched = true;
        VFX.addRing(e.r, e.c, "#ff7878", 30);
      }
    }
    for (const p of pUnits) {
      if (manhattan(p.r, p.c, aKing.r, aKing.c) <= 3) p.morale = Math.max(20, p.morale - 12);
    }
    BiblicalAudio.playShofar();
    VFX.addRing(aKing.r, aKing.c, "#ff5555", 64);
    showCutIn(`⚔️ ${T("敵帥號令 · Boss Decree", "Boss Decree")}`, T(`「${bossTitle}」凝結護盾並震懾周圍士氣！`, `"${bossTitle}" shields royal guards & shakes morale!`), "assets/cover-art.jpg");
    addLog(`⚠️ ${T(`【敵帥號令】「${bossTitle}」為相鄰親衛施加護盾並令鄰近我軍士氣 -12！`, `[Boss Decree] "${bossTitle}" shielded royal guards & dropped morale -12!`)}`, "warn");
  }

  // 防守關第 3 回合：小股增援從敵營側翼入場，強化守城緊張感
  if (st.battle.objective?.kind === "defend" && st.turnNum === 3 && !st.defendWaveSpawned && aKing) {
    st.defendWaveSpawned = true;
    const isNaval = PIECE_DEFS[aKing.type]?.domain === "water";
    const rType = isNaval ? "destroyer" : "commando";
    for (const [dr, dc] of [[0,-1],[0,1],[1,0],[-1,0],[1,-1],[1,1],[0,-2],[0,2]]) {
      const nr = aKing.r + dr, nc = aKing.c + dc;
      if (inBounds(st, nr, nc) && !st.board[nr][nc] && canStand(PIECE_DEFS[rType], terrAt(st, nr, nc))) {
        const reinf = spawnUnit(P(rType, nr, nc), "ai", selectedDifficulty, getRelicBonuses());
        st.board[nr][nc] = reinf;
        aiUnits.push(reinf);
        VFX.addRing(nr, nc, "#ff6666", 38);
        addLog(`🚨 ${T(`【敵軍增援】1 隊敵方「${PIECE_DEFS[rType].name}」抵達戰場！`, `[Enemy Wave] Reinforcing ${PIECE_DEFS[rType].en} arrived!`)}`, "warn");
        break;
      }
    }
  }

  for (const ai of aiUnits) {
    if (st.over || ai.hp <= 0) continue;

    // 1. 檢查原地是否就能攻擊
    let targets = computeAttackTargets(st, ai);
    if (!targets.length) {
      // 2. 尋找最佳移動格：靠近我方主帥或血最少敵人，或進入城市回復
      const moves = computeReachableMoves(st, ai);
      if (moves.length) {
        let bestMove = null, bestScore = -99999;
        for (const m of moves) {
          let sc = 0;
          const t = TERRAIN[terrAt(st, m.r, m.c)];
          sc += (t?.def || 0) * 0.4;
          if (ai.hp < ai.maxHp * 0.4 && t?.heal) sc += 30;
          if (pKing) {
            const distNow = manhattan(ai.r, ai.c, pKing.r, pKing.c);
            const distNext = manhattan(m.r, m.c, pKing.r, pKing.c);
            sc += (distNow - distNext) * 18;
          }
          // 若為奪旗關卡，智慧敵軍會主動回防以便以謝標竿 (F)
          if (st.battle.objective?.kind === "capture" && st.battle.objective.zones?.length) {
            const [fr, fc] = st.battle.objective.zones[0];
            const fd = manhattan(m.r, m.c, fr, fc);
            if (fd <= 2) sc += (3 - fd) * 24;
          }
          // 若移動後可攻擊到玩家，高分加權（優先針對無盾、遠程脆皮與殘血）
          const rng = PIECE_DEFS[ai.type].rng;
          for (const pu of pUnits) {
            if (pu.hp > 0 && manhattan(m.r, m.c, pu.r, pu.c) <= rng) {
              const frailBonus = PIECE_DEFS[pu.type].rng > 1 ? 22 : 0;
              const unshieldBonus = !pu.entrenched ? 18 : -10;
              sc += 65 + (1 - pu.hp / pu.maxHp) * 40 + frailBonus + unshieldBonus;
            }
            // 主動尋求與其他敵軍形成夾擊（+35）
            if (pu.hp > 0 && manhattan(m.r, m.c, pu.r, pu.c) === 1) {
              const hasAllyAdj = aiUnits.some(o => o !== ai && o.hp > 0 && manhattan(o.r, o.c, pu.r, pu.c) === 1);
              if (hasAllyAdj) sc += 35;
            }
          }
          // 受傷敵軍積極退往治療地形
          if (ai.hp < ai.maxHp * 0.45 && t?.heal) sc += 45;
          sc += Math.random() * 6;
          if (sc > bestScore) { bestScore = sc; bestMove = m; }
        }
        if (bestMove && !st.board[bestMove.r][bestMove.c]) {
          const ofr = ai.r, ofc = ai.c;
          st.board[ofr][ofc] = null;
          ai.r = bestMove.r; ai.c = bestMove.c;
          st.board[ai.r][ai.c] = ai;
          st.lastMove = { fr: ofr, fc: ofc, tr: bestMove.r, tc: bestMove.c };
          buildBoard();
          await new Promise(res => setTimeout(res, 140));
        }
      }
      targets = computeAttackTargets(st, ai);
    }

    if (targets.length && !PIECE_DEFS[ai.type].noAttack) {
      // 智慧集火：優先挑可擊殺/無盾/遠程單位
      targets.sort((a, b) => {
        const ua = st.board[a.r][a.c], ub = st.board[b.r][b.c];
        const scoreU = u => u.hp + (u.entrenched ? 40 : 0) - (PIECE_DEFS[u.type].rng > 1 ? 25 : 0);
        return scoreU(ua) - scoreU(ub);
      });
      const tgt = targets[0];
      const defTarget = st.board[tgt.r][tgt.c];
      if (defTarget) {
        BiblicalAudio.playSlash();
        const calc = calcDamage(st, ai, defTarget, 1.0, 0);
        const blocked = defTarget.entrenched;
        const finalDmg = blocked ? Math.max(6, Math.round(calc.dmg * 0.45)) : calc.dmg;
        if (blocked) defTarget.entrenched = false;
        defTarget.hp = Math.max(0, defTarget.hp - finalDmg);
        if (defTarget.hp <= 0 && PIECE_DEFS[defTarget.type]?.isKing && st.leaderGraceSave) {
          st.leaderGraceSave = false;
          defTarget.hp = 30;
          defTarget.entrenched = true;
          BiblicalAudio.playMiracleChime();
          VFX.addRing(tgt.r, tgt.c, "#ffe688", 48);
          VFX.addText(tgt.r, tgt.c, "🛡️天使護航!", "#ffe688", 16);
          addLog(`🛡️ 【天使免死護航】主帥蒙主保守僅損至 30 HP 並獲神聖護盾！`, "good");
        }
        VFX.addSlash(tgt.r, tgt.c, "#ff7878");
        VFX.addText(tgt.r, tgt.c, `-${finalDmg}${blocked ? " 🛡️" : ""}`, "#ff8484");
        addLog(`⚠️ 敵方「${T(PIECE_DEFS[ai.type].name, PIECE_DEFS[ai.type].en)}」攻擊我方「${T(PIECE_DEFS[defTarget.type].name, PIECE_DEFS[defTarget.type].en)}」(-${finalDmg} HP)！`, "warn");
        if (defTarget.hp <= 0) {
          st.board[tgt.r][tgt.c] = null;
          st.captured.ai.push(defTarget.type);
          VFX.addParticles(tgt.r, tgt.c, "#ff6666", 12);
        }
        buildBoard();
        if (checkVictoryAfterAction()) { st.busy = false; return; }
        await new Promise(res => setTimeout(res, 180));
      }
    }
  }

  // 回合結算：回血、安息日、地形與補給隊被動回復
  st.turn = "player";
  st.turnNum++;
  st.faith = Math.min(10, st.faith + 1);
  const rb = getRelicBonuses();
  const dayIdx = (st.turnNum - 1) % 7;

  for (const u of piecesOf(st, "player")) {
    u.hasMoved = false; u.hasActed = false;
    const t = TERRAIN[terrAt(st, u.r, u.c)];
    let heal = (t?.heal || 0) + rb.regen + (st.blessingMod?.regen || 0);
    if (st.battle?.stageRule?.id === "desert_endurance" && (terrAt(st, u.r, u.c) === "s" || terrAt(st, u.r, u.c) === "c")) heal += 10;
    if (dayIdx === 2 && (terrAt(st, u.r, u.c) === "f" || terrAt(st, u.r, u.c) === ".")) heal += 8;
    if (dayIdx === 6) {
      heal += 18;
      if (["H","B","a","c"].includes(terrAt(st, u.r, u.c))) u.entrenched = true;
    }
    if (st.battle?.stageRule?.id === "watchtower_bastion" && ["c", "t", "H", "h"].includes(terrAt(st, u.r, u.c))) {
      u.entrenched = true;
    }
    if (heal > 0 && u.hp < u.maxHp) {
      u.hp = Math.min(u.maxHp, u.hp + heal);
      VFX.addText(u.r, u.c, `+${heal}`, "#72f59a", 12);
    }
    if (dayIdx === 3) u.morale = Math.min(100, u.morale + 10);
  }

  // 祭壇聖火膏抹規則
  if (st.battle?.stageRule?.id === "sacred_altar" && piecesOf(st, "player").some(u => terrAt(st, u.r, u.c) === "a")) {
    st.faith = Math.min(10, st.faith + 1);
    addLog(`🕯️ 【聖壇香火膏抹】駐守祭壇額外 +1 信心！`, "good");
  }

  // 五餅二魚補給隊被動光環
  const supHealAmt = st.battle?.stageRule?.id === "loaves_grace" ? 36 : 25;
  for (const sup of piecesOf(st, "player").filter(x => x.type === "transport")) {
    for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
      const nr = sup.r + dr, nc = sup.c + dc;
      if (inBounds(st, nr, nc) && st.board[nr][nc]?.side === "player") {
        const a = st.board[nr][nc];
        a.hp = Math.min(a.maxHp, a.hp + supHealAmt);
      }
    }
  }

  if (dayIdx === 6) {
    st.faith = Math.min(10, st.faith + 2);
    BiblicalAudio.playHarpChord([293.66, 369.99, 440, 587.33], 0.08);
    addLog(`🕯️ 【第七日 · 聖安息日】+2 信心，全軍回血 +18 HP！`, "good");
  }

  if (st.turnNum === 2 && !st.bossDecreeUsed && findKing(st, "ai")) {
    addLog(`🔔 ${T("預警：敵軍主帥將於第 3 回合發動【敵帥號令】（為鄰近敵軍補盾並降低士氣），請先搶攻或拉開距離！", "Telegraph: Enemy Boss prepares its Decree on Turn 3 — brace or strike now!")}`, "warn");
  }

  st.busy = false;
  document.getElementById("thinking").classList.add("hidden");
  buildBoard();
  updateAllPanels();
  if (!checkVictoryAfterAction() && st.turnNum === 3 && !st.choiceUsed) {
    triggerTurnScriptureChoice(st);
  }
}

function triggerTurnScriptureChoice(st) {
  if (!st || st.over || st.choiceUsed || typeof COVENANT_CHOICE_EVENTS === "undefined") return;
  const ev = COVENANT_CHOICE_EVENTS[st.battle.theater] || COVENANT_CHOICE_EVENTS.gospels;
  st.choiceUsed = true;
  BiblicalAudio.playMiracleChime();
  const optsHtml = ev.options.map((o, idx) =>
    `<button class="choice-opt-btn" data-cidx="${idx}">${T(o.label, o.enLabel)}</button>`
  ).join("");
  openModal(`
    <h2>${ev.icon} ${T(`信心抉擇時刻 · ${ev.title}`, `Living Scripture Choice · ${ev.enTitle}`)}</h2>
    <div style="color:#ffe180;font-size:12px;margin-bottom:6px">📖 ${T(ev.ref, ev.enRef)}</div>
    <p style="line-height:1.75">${T(ev.story, ev.enStory)}</p>
    <div>${optsHtml}</div>
  `, []);
  document.querySelectorAll(".choice-opt-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const opt = ev.options[+btn.dataset.cidx];
      closeModal();
      const msg = opt.apply(st);
      BiblicalAudio.playMiracleChime();
      showCutIn(`${ev.icon} ${T(ev.title, ev.enTitle)}`, msg, "assets/cover-art.jpg");
      addLog(msg, "good");
      buildBoard();
      updateAllPanels();
      if (st.selected) renderSelectedUnitCard(st.selected);
    });
  });
}

function checkVictoryAfterAction() {
  const st = state;
  if (!st || st.over) return true;

  const pKing = findKing(st, "player");
  const aKing = findKing(st, "ai");
  const pUnits = piecesOf(st, "player");
  const aUnits = piecesOf(st, "ai");

  if (!pKing || pUnits.length === 0) {
    endGame(false, T(`我方聖史主帥失守於「${st.battle.foeZh}」攻勢下。`, `Your Commander fell against "${st.battle.foeEn}".`));
    return true;
  }
  if (!aKing || aUnits.length === 0) {
    endGame(true, T(`憑信心與謀略，成功擊破「${st.battle.foeZh}」！`, `Victory! Defeated "${st.battle.foeEn}"!`));
    return true;
  }

  const obj = st.battle.objective;
  const minTurn = obj.minTurn || 1;
  if (obj.kind === "capture" && obj.zones) {
    for (const [zr, zc] of obj.zones) {
      if (st.board[zr][zc]?.side === "player") {
        if (st.turnNum >= minTurn) {
          endGame(true, T("我方已奪取以便以謝應許標竿 (F)！", "Captured Ebenezer Landmark (F)!"));
          return true;
        } else if (!st.rushNoticeShown) {
          st.rushNoticeShown = true;
          addLog(`🛡️ ${T(`防速通守望：已踏上標竿 F！請堅守至第 ${minTurn} 回合以確立勝利（或立即擊破敵帥）。`, `Anti-Rush: Holding F! Hold until Turn ${minTurn} (or defeat enemy boss) to win.`)}`, "cap");
        }
      }
    }
  } else if (obj.kind === "defend" && st.turnNum > (obj.turns || 8)) {
    endGame(true, T(`堅守聖所滿 ${obj.turns || 8} 回合安然立定！`, `Held the Sanctuary for ${obj.turns || 8} turns!`));
    return true;
  } else if (obj.kind === "breakthrough" || obj.kind === "evacuate") {
    const edge = st.battle.targetEdge || "north";
    const isAtEdge = u => (edge === "east" ? u.c === st.cols - 1 : (edge === "west" ? u.c === 0 : (edge === "south" ? u.r === st.rows - 1 : u.r === 0)));
    const reached = pUnits.filter(isAtEdge).length;
    const need = obj.need || (obj.kind === "evacuate" ? 2 : 1);
    if (obj.kind === "evacuate" && pUnits.length < need) {
      endGame(false, T(`我方剩餘部隊不足 ${need} 隊，護送失敗！`, `Fewer than ${need} units remaining.`));
      return true;
    }
    if (reached >= need) {
      if (st.turnNum >= minTurn) {
        endGame(true, T(`成功護送 ${reached} 隊同行者抵達應許彼岸！`, `Escorted ${reached} unit(s) to the Promised Shore!`));
        return true;
      } else if (!st.rushNoticeShown) {
        st.rushNoticeShown = true;
        addLog(`🛡️ ${T(`防速通守望：已有 ${reached} 隊抵達邊界！請接應至第 ${minTurn} 回合方完成撤離勝利（或立即擊破敵帥）。`, `Anti-Rush: ${reached} unit(s) at edge! Hold until Turn ${minTurn} (or defeat boss) to win.`)}`, "cap");
      }
    }
  }
  return false;
}

function endGame(isWin, reason) {
  state.over = true;
  if (isWin) BiblicalAudio.playMiracleChime();
  else BiblicalAudio.playHarpChord([293.66, 261.63, 220], 0.12);

  const b = state.battle;
  const mode = state.playMode || "chronicle_ot";
  const isSandbox = (mode === "sandbox");
  let resNote = "";
  let foilRevealHtml = "";
  const h = ensureHeavenState();

  if (isSandbox) {
    resNote = isWin
      ? `<div style="margin:6px 0;padding:8px 12px;border-radius:6px;background:rgba(95,70,40,0.28);border:1px solid #8a6a38;color:#ffe699;font-size:12px">🏜️ ${T("沙盒自由模式破關！如需累積正傳積分、解鎖特殊能力/特效與收集 Gustave Doré 聖經閃卡，請切換至「舊約正傳 / 新約正傳」順序挑戰。", "Sandbox stage cleared! Play OT or NT Chronicle Mode to earn Score, Unlockables & Foil Cards.")}</div>`
      : "";
  } else if (isWin) {
    const firstGlobal = !userStats.wonIds.includes(b.id);
    if (firstGlobal) userStats.wonIds.push(b.id);
    const listTarget = b.id <= 60 ? userStats.chronicleOtWon : userStats.chronicleNtWon;
    const firstModeWin = !listTarget.includes(b.id);
    if (firstModeWin) listTarget.push(b.id);

    // 計算正傳模式分數、三星精通與閃卡稀有度
    const diffMult = selectedDifficulty === 3 ? 1.75 : (selectedDifficulty === 2 ? 1.35 : 1.0);
    const noReinfMult = state.noReinforceBonus ? 1.5 : 1.0;
    const speedBonus = Math.max(0, (12 - state.turnNum) * 14);
    const survBonus = piecesOf(state, "player").length * 15;
    const pKingNow = findKing(state, "player");
    const star2 = (state.captured.ai.length === 0) || (pKingNow && pKingNow.hp >= pKingNow.maxHp * 0.7);
    const swiftTarget = (b.id === 120 || b.objective?.kind === "defend") ? 9 : 6;
    const star3 = (state.turnNum <= swiftTarget) || !!state.heroSkillUsed || !!state.duelUsed;
    const earnedStars = 1 + (star2 ? 1 : 0) + (star3 ? 1 : 0);
    const prevStars = userStats.stageStars?.[b.id] || 0;
    const newStars = Math.max(0, earnedStars - prevStars);
    userStats.stageStars[b.id] = Math.max(prevStars, earnedStars);
    const starBonus = newStars * 30;
    const rawScore = 100 + (firstModeWin ? 60 : 0) + speedBonus + survBonus + starBonus;
    const earnedScore = Math.round(rawScore * diffMult * noReinfMult);
    userStats.covenantScore = (userStats.covenantScore || 0) + earnedScore;
    userStats.totalScoreEarned = (userStats.totalScoreEarned || 0) + earnedScore;

    const rarity = (earnedScore >= 320 || selectedDifficulty === 3) ? "gold" : (earnedScore >= 210 || selectedDifficulty === 2 ? "silver" : "bronze");
    const rarMult = { bronze: 1, silver: 2, gold: 3 };
    const prevFoil = userStats.foilCards[b.id];
    if (!prevFoil || rarMult[rarity] > (rarMult[prevFoil.rarity] || 0) || earnedScore > (prevFoil.bestScore || 0)) {
      userStats.foilCards[b.id] = {
        rarity: (!prevFoil || rarMult[rarity] >= (rarMult[prevFoil.rarity] || 0)) ? rarity : prevFoil.rarity,
        bestScore: Math.max(earnedScore, prevFoil?.bestScore || 0)
      };
    }

    const gGain = (firstGlobal ? 25 : 10) + (state.blessingMod?.gloryBonus || 0);
    const sGain = firstGlobal ? 20 : 8, fGain = firstGlobal ? 10 : 5;
    h.glory += gGain; h.stone += sGain; h.fruit += fGain;
    saveUserStats();
    updateTopRankPill();
    renderWorldMapPins();

    resNote = `<div style="margin:6px 0;padding:8px 12px;border-radius:6px;background:rgba(130,100,255,0.16);border:1px solid #7f63bd;color:#ffe688;font-size:12px;line-height:1.55">
      🏆 ${T("精通評級", "Mastery")}: <b style="color:#ffe688">${"★".repeat(earnedStars)}${"☆".repeat(3 - earnedStars)}</b>（${T("最高紀錄", "Best")} ${userStats.stageStars[b.id]}/3）${newStars ? ` <span style="color:#72f59a">+${starBonus}⭐</span>` : ""}<br>
      ⭐ ${T("正傳得分", "Chronicle Score")}: <b>+${earnedScore}</b>${state.noReinforceBonus ? ` <span style="color:#8ee5ff">(×1.5 ${T("無增援挑戰", "No-Reinf")})</span>` : ""}（${T("累計可用積分", "Balance")}: ${userStats.covenantScore}）<br>
      🏛️ ${T("天國聖城資源", "Heaven")}: ✨+${gGain} ${T("榮耀", "Glory")} · 💎+${sGain} ${T("寶石", "Gemstone")} · 🌿+${fGain} ${T("生命果", "Fruit")}`;
    const nxtRelic = RELICS.find(r => userStats.wonIds.length < r.need);
    if (nxtRelic) {
      resNote += `<br>👑 ${T(`再完成 ${nxtRelic.need - userStats.wonIds.length} 卷解鎖聖物【${nxtRelic.icon} ${nxtRelic.name}】`, `${nxtRelic.need - userStats.wonIds.length} more win(s) to unlock ${nxtRelic.en}`)}`;
    }
    resNote += `</div>`;

    if (typeof getFoilArtForBattle === "function") {
      const art = getFoilArtForBattle(b);
      const rLbl = rarity === "gold" ? "👑 金耀閃卡 GOLD" : (rarity === "silver" ? "💠 銀輝閃卡 SILVER" : "🥉 古銅閃卡 BRONZE");
      foilRevealHtml = `<div class="foil-card collected rarity-${rarity} foil-mini-reveal">
        <div class="foil-art-wrap">
          <span class="foil-badge">${rLbl}</span>
          <img src="${art.url}" alt="${b.nameEn}" onerror="this.onerror=null;this.src='${art.fallback}'">
        </div>
        <div style="font-size:11.5px;font-weight:800;color:#ffe688;text-align:center">🃏 #${b.id} ${T(art.titleZh, art.titleEn)}</div>
        <div style="font-size:9.5px;color:var(--dim);text-align:center">${art.credit}</div>
      </div>`;
    }
  } else {
    const gCons = Math.max(4, (state.captured?.player?.length || 0) * 4);
    const sCons = Math.max(3, (state.captured?.player?.length || 0) * 3);
    h.glory += gCons; h.stone += sCons;
    saveUserStats();
    resNote = `<div style="margin:6px 0;padding:8px 12px;border-radius:6px;background:rgba(95,70,40,0.28);border:1px solid #8a6a38;color:#ffe699;font-size:12px">
      🕊️ ${T(`曠野恩典保底：雖暫退陣線，仍帶回 ✨+${gCons} 榮耀 · 💎+${sCons} 寶石，可先升級天堂聖城再戰！`, `Grace Kept: Earned ✨+${gCons} Glory & 💎+${sCons} Gemstone to strengthen New Jerusalem!`)}
    </div>`;
  }

  const nextBattle = BATTLES.find(x => x.id === b.id + 1);
  const allowNext = nextBattle && (!isBattleLocked(nextBattle) || isWin);
  openModal(`
    <div class="result-big ${isWin ? "win" : "lose"}">${isSandbox ? (isWin ? T("🏜️ 沙盒自由模式 · 破關勝利", "SANDBOX VICTORY") : T("沙盒挑戰 · 再接再厲", "SANDBOX DEFEAT")) : (isWin ? T("哈利路亞 · 信心得勝", "VICTORY IN FAITH") : T("曠野磨練 · 重新得力", "TRY AGAIN"))}</div>
    <h2>📜 #${b.id} ${T(b.nameZh, b.nameEn)}（${T(b.ref, b.enRef)}）</h2>
    <p style="color:#ffe180;font-weight:700">${reason}</p>
    ${foilRevealHtml}
    ${resNote}
    <div class="scripture-quote-banner">
      「${b.quoteZh}」
      <span class="en-verse">"${b.quoteEn}"</span>
      <small>—— ${T(b.ref, b.enRef)}</small>
    </div>
  `, [
    ...(!isSandbox && isWin ? [{ label: `⭐ ${T("積分殿堂", "Score Shop")}`, cls: "ghost", onClick: () => { closeModal(); showScoreShopModal(); } }] : []),
    ...(!isSandbox && isWin ? [{ label: `🃏 ${T("聖經閃卡冊", "Foil Album")}`, cls: "ghost", onClick: () => { closeModal(); showFoilAlbumModal(); } }] : []),
    ...(isWin ? [{ label: `🖼️ ${T("見證卡 PNG", "Witness Card")}`, cls: "ghost", onClick: () => exportWitnessCard(b) }] : []),
    { label: `✨ ${T("庇哩亞尋寶", "Berean Quiz")}`, cls: "ghost", onClick: () => { closeModal(); triggerBibleQuiz(true); } },
    { label: `🏛️ ${T("天堂建造", "Heaven")}`, cls: "ghost", onClick: () => { closeModal(); openHeavenBuilder(); } },
    { label: `↻ ${T("重戰本篇", "Replay")}`, cls: "ghost", onClick: () => { closeModal(); startBattle(b); } },
    ...(allowNext ? [{ label: `➡️ ${T("下一篇", "Next")}: #${nextBattle.id}`, onClick: () => { closeModal(); openBriefing(nextBattle); } }] : []),
    { label: `🗺 ${T("返回大地圖", "World Map")}`, cls: "ghost", onClick: () => { closeModal(); renderWorldMapPins(); showScreen("screen-map"); } }
  ]);
}

/* ============ 13. 右側控制台更新與神蹟施放 ============ */
function updateAllPanels() {
  const st = state;
  if (!st) return;
  const rb = getRelicBonuses();
  const dayInfo = CREATION_DAYS[(st.turnNum - 1) % 7];

  const sabbathBar = document.getElementById("sabbath-bar");
  sabbathBar.classList.toggle("is-sabbath", dayInfo.day === 7);
  sabbathBar.innerHTML = `
    <span><b>🗓️ ${T(`第 ${st.turnNum} 回合`, `Turn ${st.turnNum}`)}（${T(dayInfo.name, dayInfo.en)}）</b></span>
    <span style="color:#ffe180">${T(dayInfo.desc, dayInfo.enDesc)}</span>
  `;

  const rulePill = document.getElementById("stage-rule-pill");
  if (rulePill && st.battle.stageRule) {
    const sr = st.battle.stageRule;
    rulePill.innerHTML = `${sr.icon} <b>${T(sr.nameZh, sr.nameEn)}：</b>${T(sr.descZh, sr.enDesc)}`;
  }

  const ti = document.getElementById("turn-indicator");
  ti.className = st.turn === "player" ? "you" : "foe";
  const hero = BIBLICAL_HEROES[st.battle.heroId];
  ti.textContent = st.turn === "player"
    ? `🕊️ ${T("我方回合", "Your Turn")}：👑 ${T(hero.name, hero.enName)}`
    : `⚔️ ${T("敵軍行動", "Enemy Turn")}：${T(st.battle.foeZh, st.battle.foeEn)}`;

  const disc = rb.miracleDisc || 0;
  document.getElementById("faith-badge").textContent = `${T("信心", "Faith")} ${st.faith} / 10`;
  document.getElementById("faith-bar-fill").style.width = `${(st.faith / 10) * 100}%`;
  document.getElementById("btn-miracle-manna").disabled = st.turn !== "player" || st.faith < Math.max(1, 3 - disc);
  document.getElementById("btn-miracle-waters").disabled = st.turn !== "player" || st.faith < Math.max(1, 4 - disc);
  document.getElementById("btn-miracle-shofar").disabled = st.turn !== "player" || st.faith < Math.max(1, 5 - disc);
  document.getElementById("btn-miracle-gibeon").disabled = st.turn !== "player" || st.faith < Math.max(1, 7 - disc);

  document.getElementById("obj-text").textContent = langMode === "en" ? st.battle.objective.textEn : (langMode === "zh" ? st.battle.objective.textZh : `${st.battle.objective.textZh}\n${st.battle.objective.textEn}`);

  const pUnits = piecesOf(st, "player");
  const aUnits = piecesOf(st, "ai");
  document.getElementById("obj-progress").innerHTML = `
    <div class="pg-row"><span>👑 ${T("聖約部隊", "Allies")}：</span><b class="good">${pUnits.length} ${T("隊 (待命", "Units (Ready")}: ${pUnits.filter(u=>!u.hasActed).length})</b></div>
    <div class="pg-row"><span>⚔️ ${T("敵陣殘部", "Enemies")}：</span><b class="bad">${aUnits.length}</b></div>
  `;

  const usedTerr = [...new Set(st.battle.terrain.join("").split(""))];
  document.getElementById("terrain-legend").innerHTML = usedTerr.map(ch => {
    const t = TERRAIN[ch];
    return t ? `<div class="tl-item" title="${T(t.desc, t.enDesc)}"><span class="tl-swatch" style="${terrainTileStyle(ch)}"></span><span>${T(t.name, t.en)}</span></div>` : "";
  }).join("");

  document.getElementById("player-banner").innerHTML = `👑 <b>${T(hero.name, hero.enName)}</b> ｜ ${T("已破敵軍", "Defeated")}: ${st.captured.player.length}`;
  document.getElementById("ai-banner").innerHTML = `⚔️ <b>${T(st.battle.foeZh, st.battle.foeEn)}</b> ｜ ${T("戰損", "Losses")}: ${st.captured.ai.length}`;
  renderScriptureCards();
}

function renderScriptureCards() {
  const bar = document.getElementById("scripture-cards-bar");
  if (!bar || !state || typeof SCRIPTURE_CARDS === "undefined") return;
  const used = state.usedCards || [];
  bar.innerHTML = SCRIPTURE_CARDS.map(cd => {
    const dis = state.turn !== "player" || state.over || state.busy || used.includes(cd.id);
    return `<button class="scripture-card-btn" data-cid="${cd.id}" ${dis ? "disabled" : ""}>
      <b>${cd.icon} ${T(cd.name, cd.en)}</b>
      <small>${T(cd.desc, cd.enDesc)}</small>
    </button>`;
  }).join("");
  bar.querySelectorAll(".scripture-card-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if (!state || state.turn !== "player" || state.over || state.busy) return;
      const cd = SCRIPTURE_CARDS.find(x => x.id === btn.dataset.cid);
      if (!cd) return;
      if (!state.usedCards) state.usedCards = [];
      if (state.usedCards.includes(cd.id)) return;
      saveSnapshot();
      state.usedCards.push(cd.id);
      BiblicalAudio.playMiracleChime();
      const msg = cd.cast(state);
      showCutIn(`${cd.icon} ${T(cd.name, cd.en)}`, msg, "assets/cover-art.jpg");
      addLog(`📜 【${T(cd.name, cd.en)}】${msg}`, "good");
      buildBoard(); updateAllPanels();
      if (state.selected) renderSelectedUnitCard(state.selected);
      checkVictoryAfterAction();
    });
  });
}

/* ============ 14. 彈窗系統：庇哩亞雙語問答、圖鑑、聖物庫 ============ */
function openModal(html, btns = [{ label: T("關閉", "Close"), onClick: closeModal }], wide = false) {
  const overlay = document.getElementById("modal-overlay");
  const box = document.getElementById("modal-box");
  box.classList.toggle("wide", wide);
  document.getElementById("modal-content").innerHTML = html;
  const btnWrap = document.getElementById("modal-btns");
  btnWrap.innerHTML = "";
  for (const b of btns) {
    const el = document.createElement("button");
    el.className = `btn ${b.cls || ""}`;
    el.textContent = b.label;
    el.addEventListener("click", b.onClick);
    btnWrap.appendChild(el);
  }
  overlay.classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal-overlay").classList.add("hidden");
}

function triggerBibleQuiz(allowWhenOver = false) {
  if (!state || (state.over && !allowWhenOver)) return;
  BiblicalAudio.playHarpChord([440, 554.37, 659.25], 0.07);
  const eraMatches = BIBLE_QUIZ_BANK.filter(q => q.era === state.battle.theater);
  const pool = eraMatches.length ? eraMatches : BIBLE_QUIZ_BANK;
  const qObj = pool[(state.battle.id + state.turnNum) % pool.length];
  const rb = getRelicBonuses();
  const reward = 3 + rb.quizBonus;

  const optsHtml = qObj.opts.map((opt, idx) =>
    `<button class="quiz-opt-btn" data-idx="${idx}">${T(opt, qObj.optsEn[idx])}</button>`
  ).join("");

  openModal(`
    <h2>✨ ${T("庇哩亞經卷尋寶", "Berean Scripture Discovery")} (+${reward} ✨)</h2>
    <p style="color:#ffe180;font-weight:700">${langMode === "en" ? qObj.qEn : (langMode === "zh" ? qObj.q : `${qObj.q}\n${qObj.qEn}`)}</p>
    <div id="quiz-opts-wrap">${optsHtml}</div>
    <div id="quiz-feedback" style="margin-top:10px;font-size:13px;line-height:1.6"></div>
  `, [{ label: T("返回棋局", "Back"), onClick: closeModal }]);

  document.querySelectorAll("#quiz-opts-wrap .quiz-opt-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = +btn.dataset.idx;
      const fb = document.getElementById("quiz-feedback");
      document.querySelectorAll("#quiz-opts-wrap .quiz-opt-btn").forEach(b => b.disabled = true);
      if (idx === qObj.ans) {
        BiblicalAudio.playMiracleChime();
        state.faith = Math.min(10, state.faith + reward);
        userStats.quizCorrect = (userStats.quizCorrect || 0) + 1;
        const h = ensureHeavenState();
        h.glory += 8; h.fruit += 5;
        saveUserStats();
        updateAllPanels();
        addLog(`📖 ${T("庇哩亞查經答對！獲得 +"+reward+" 信心與 +8榮耀/+5生命果！", "Berean Quiz Correct! +"+reward+" Faith & Heaven Glory!")}`, "good");
        fb.innerHTML = `<div style="color:var(--good);font-weight:800">✅ ${T("回答正確！信心 +" + reward + " · 榮耀 +8", "Correct! +" + reward + " Faith & +8 Glory")}</div><div>${T(qObj.exp, qObj.expEn)}</div>`;
      } else {
        fb.innerHTML = `<div style="color:var(--danger);font-weight:800">❌ ${T("再接再厲！經文解析：", "Good try! Scripture note:")}</div><div>${T(qObj.exp, qObj.expEn)}</div>`;
      }
    });
  });
}

function showCodexModal() {
  BiblicalAudio.playHarpNote(523.25, 0.35);
  const items = Object.entries(PIECE_DEFS).map(([k, d]) => `
    <div class="codex-item">
      <div class="ci-icon">${pieceIcon(k)}</div>
      <div>
        <div class="ci-name">${T(d.name, d.en)}</div>
        <div class="ci-chess">HP:${d.hp} ATK:${d.atk} DEF:${d.def} MOV:${d.mov} RNG:${d.rng}</div>
        <div class="ci-chess" style="color:#68d8f5">⚡ ${T(d.tacticName, d.tacticEn)} (${d.tacticCost}✨)</div>
        <div class="ci-desc">${T(d.desc, d.enDesc)}</div>
      </div>
    </div>
  `).join("");
  openModal(`<h2>🛡️ ${T("22 聖約兵種與能力圖鑑", "22 Covenant Unit Classes")}</h2><div class="codex-grid">${items}</div>`, [{ label: T("關閉", "Close"), onClick: closeModal }], true);
}

function showHeroesModal() {
  BiblicalAudio.playHarpNote(587.33, 0.35);
  const items = Object.values(BIBLICAL_HEROES).map(h => `
    <div class="codex-item">
      <div class="ci-icon">${heroPortraitHtml(h.id)}</div>
      <div>
        <div class="ci-name">${T(h.name, h.enName)}</div>
        <div class="ci-chess">統御:${h.ldr} 勇武:${h.war} 謀略:${h.int} 信心:${h.fai} 感召:${h.cha}</div>
        <div class="ci-desc"><b>${T(h.skillName, h.skillEn)}</b>: ${T(h.skillDesc, h.skillDescEn)}</div>
      </div>
    </div>
  `).join("");
  openModal(`<h2>⚔️ ${T("38 位聖經領袖與五維恩賜錄", "38 Biblical Leaders & Spiritual Attributes")}</h2><div class="codex-grid">${items}</div>`, [{ label: T("關閉", "Close"), onClick: closeModal }], true);
}

function showRelicsModal() {
  BiblicalAudio.playMiracleChime();
  const items = RELICS.map(r => {
    const unlocked = userStats.wonIds.length >= r.need;
    const eq = userStats.equippedRelics.includes(r.id);
    return `<div class="medal-card ${unlocked ? "unlocked" : ""}">
      <div class="medal-icon">${r.icon}</div>
      <div>
        <div style="font-weight:800;color:var(--accent);font-size:13px">${T(r.name, r.en)} ${eq ? "✅" : ""}</div>
        <div style="font-size:11px;color:var(--text)">${T(r.bonusDesc, r.enBonus)}</div>
        <div style="font-size:10px;color:var(--dim)">${unlocked ? T("已解鎖 · 聖幕帷幄可裝備", "Unlocked · Equip in Briefing") : T(`需通關 ${r.need} 篇解鎖`, `Unlock at ${r.need} Wins`)}</div>
      </div>
    </div>`;
  }).join("");
  openModal(`<h2>👑 ${T("神的全副軍裝與聖物典藏", "Armor of God & Sacred Relics")}</h2><div class="medals-grid">${items}</div>`, [{ label: T("關閉", "Close"), onClick: closeModal }], true);
}

function showHonorsModal() {
  BiblicalAudio.playMiracleChime();
  const rk = getCurrentRank();
  const medalsHtml = BIBLICAL_MEDALS.map(m => {
    const ok = m.check(userStats);
    return `<div class="medal-card ${ok ? "unlocked" : ""}">
      <div class="medal-icon">${m.icon}</div>
      <div>
        <div style="font-weight:800;color:var(--accent);font-size:13px">${T(m.name, m.en)}</div>
        <div style="font-size:11.5px;color:var(--dim)">${T(m.desc, m.enDesc)}</div>
      </div>
    </div>`;
  }).join("");
  openModal(`<h2>🏛️ ${T("雲彩見證人榮譽館", "Hall of Witnesses")}</h2><p>${rk.badge} <b>${T(rk.title, rk.en)}</b> ｜ ${userStats.wonIds.length} / 120</p><div class="medals-grid">${medalsHtml}</div>`, [{ label: T("關閉", "Close"), onClick: closeModal }], true);
}

function showBookmarksModal() {
  const curSave = userStats.bookmarks.slot1;
  openModal(`
    <h2>💾 ${T("聖卷存檔書籤", "Campaign Bookmarks")}</h2>
    <p>${curSave ? `${T("已保存", "Saved")}: #${curSave.battleId} ${curSave.battleName} (Turn ${curSave.turnNum})` : T("尚無對局書籤", "No saved slot yet.")}</p>
  `, [
    ...(state && !state.over ? [{
      label: `📥 ${T("保存當前戰局", "Save Current")}`,
      onClick: () => {
        userStats.bookmarks.slot1 = { battleId: state.battle.id, battleName: state.battle.nameZh, turnNum: state.turnNum, faith: state.faith, terrain: state.battle.terrain, board: state.board };
        saveUserStats(); closeModal(); addLog("💾 Saved!", "good");
      }
    }] : []),
    ...(curSave ? [{
      label: `📤 ${T("讀取書籤", "Load Slot")}`,
      onClick: () => {
        const b = BATTLES.find(x => x.id === curSave.battleId);
        if (b) {
          closeModal(); startBattle(b);
          state.turnNum = curSave.turnNum; state.faith = curSave.faith;
          state.battle.terrain = curSave.terrain; state.board = curSave.board;
          buildBoard(); updateAllPanels();
        }
      }
    }] : []),
    { label: T("關閉", "Close"), cls: "ghost", onClick: closeModal }
  ]);
}

function showHelpModal() {
  openModal(`
    <h2>❔ ${T("聖約經緯 · 冒險與戰略指南", "Covenant Chronicles · Adventure Guide")}</h2>
    <h3>1. ⚔️ 兵團相生、地形地勢與同心連攜</h3>
    <p>${T("・每支部隊皆具生命(HP)、戰力(ATK)、守備(DEF)、機動(MOV)、射程(RNG)與屬靈士氣；士氣達 100 時會觸發「聖靈熱忱」(+18% 攻防)！\n・只要有另一名友軍站在敵人相鄰處並肩夾擊，即自動觸發「⚡ 同心夾擊」(+25% 傷害與聖光閃電)！\n・善用遠程「機弦/詩班/香壇」與神聖護盾 🛡️ 先發制人，避免遭敵方近身還擊。", "• Every unit carries HP, ATK, DEF, MOV, RNG & Morale; reaching 100 Morale awakens Holy Zeal (+18% ATK/DEF)!\n• Strike enemies adjacent to another ally to unleash ⚡ Pincer Combo (+25% DMG)!\n• Use ranged Slingers/Choirs and Divine Shields 🛡️ wisely to avoid counter-strikes.")}</p>
    <h3>2. 👑 信心論道、戰地抉擇與新耶路撒冷建設</h3>
    <p>${T("・第 3 回合將觸發「戰地信心抉擇事件」，走進真實聖經人物的十字路口改寫戰局；將我方領袖移近敵帥還能展開三回合「信心論道對決」！\n・每場得勝皆可贏取✨榮耀、💎寶石與🌿生命果，前往「🏛️ 天堂建造」親手營造啟示錄新耶路撒冷聖城，永久加持全軍！\n・點擊右上「🌐 中英對照」即可邊玩邊學道地雙語聖經金句。", "• Turn 3 triggers a Living Scripture Choice from real Biblical history, and adjacent leaders can enter a 3-round Faith Debate Duel!\n• Every victory grants Heaven Resources to build the New Jerusalem Sanctuary for permanent army blessings!\n• Toggle 🌐 Bilingual anytime to enjoy English & Chinese Scripture naturally.")}</p>
  `, [{ label: T("揚帆啟程！", "Begin Journey!"), onClick: closeModal }]);
}

/* ============ 15. 事件綁定與初始化 ============ */
function initEvents() {
  const cycleLang = () => {
    langMode = langMode === "bi" ? "zh" : (langMode === "zh" ? "en" : "bi");
    BiblicalAudio.playHarpNote(587.33, 0.25);
    applyLanguageToStaticUI();
  };
  document.getElementById("btn-lang-toggle").addEventListener("click", cycleLang);
  document.getElementById("btn-lang-brief").addEventListener("click", cycleLang);
  document.getElementById("btn-lang-game").addEventListener("click", cycleLang);
  const langHeaven = document.getElementById("btn-lang-heaven");
  if (langHeaven) langHeaven.addEventListener("click", () => { cycleLang(); renderHeavenUI(); });

  document.getElementById("btn-bgm-toggle").addEventListener("click", () => BiblicalAudio.toggleBGM());
  document.getElementById("btn-bgm-game").addEventListener("click", () => BiblicalAudio.toggleBGM());
  const bgmHeaven = document.getElementById("btn-bgm-heaven");
  if (bgmHeaven) bgmHeaven.addEventListener("click", () => BiblicalAudio.toggleBGM());
  const btnHeavenMap = document.getElementById("btn-heaven-map");
  if (btnHeavenMap) btnHeavenMap.addEventListener("click", openHeavenBuilder);
  const btnHeavenBack = document.getElementById("btn-heaven-back");
  if (btnHeavenBack) btnHeavenBack.addEventListener("click", () => {
    document.body.className = `theme-map lang-${langMode}`;
    BiblicalAudio.startBGM("map");
    showScreen("screen-map");
  });
  const heavenCanvas = document.getElementById("heaven-canvas");
  if (heavenCanvas) {
    heavenCanvas.addEventListener("click", (e) => {
      const rect = heavenCanvas.getBoundingClientRect();
      const col = Math.floor(((e.clientX - rect.left) / rect.width) * 7);
      const row = Math.floor(((e.clientY - rect.top) / rect.height) * 7);
      if (row >= 0 && row < 7 && col >= 0 && col < 7) {
        selectedHeavenSlot = { r: row, c: col };
        BiblicalAudio.playHarpNote(523.25 + (6 - row) * 35, 0.28);
        renderHeavenUI();
      }
    });
  }
  document.getElementById("btn-codex-map").addEventListener("click", showCodexModal);
  document.getElementById("btn-heroes-map").addEventListener("click", showHeroesModal);
  const btnBonds = document.getElementById("btn-bonds-map");
  if (btnBonds) btnBonds.addEventListener("click", showBondsModal);
  const btnScoreShop = document.getElementById("btn-score-shop");
  if (btnScoreShop) btnScoreShop.addEventListener("click", showScoreShopModal);
  const btnFoilAlbum = document.getElementById("btn-foil-album");
  if (btnFoilAlbum) btnFoilAlbum.addEventListener("click", () => showFoilAlbumModal("all"));
  document.querySelectorAll("#map-mode-tabs [data-mode]").forEach(btn => {
    btn.addEventListener("click", () => {
      BiblicalAudio.playHarpNote(523.25, 0.25);
      switchPlayMode(btn.dataset.mode);
    });
  });
  document.getElementById("btn-relics-map").addEventListener("click", showRelicsModal);
  document.getElementById("btn-honors-map").addEventListener("click", showHonorsModal);
  document.getElementById("btn-saves-map").addEventListener("click", showBookmarksModal);
  document.getElementById("btn-help-map").addEventListener("click", showHelpModal);

  document.querySelectorAll("#bl-tabs .bl-tab, .map-legend-item").forEach(el => {
    el.addEventListener("click", () => {
      BiblicalAudio.playHarpNote(493.88, 0.25);
      activeTheaterFilter = el.dataset.th || "all";
      document.querySelectorAll("#bl-tabs .bl-tab").forEach(t => t.classList.toggle("active", t.dataset.th === activeTheaterFilter));
      document.querySelectorAll(".map-legend-item").forEach(t => t.classList.toggle("active", t.dataset.th === activeTheaterFilter));
      renderWorldMapPins();
    });
  });

  document.getElementById("bl-search").addEventListener("input", e => {
    activeSearchQuery = e.target.value;
    renderWorldMapPins();
  });

  const svgMap = document.getElementById("worldmap");
  const vp = document.getElementById("map-viewport");
  document.querySelectorAll("#map-realm-tabs [data-realm]").forEach(btn => {
    btn.addEventListener("click", () => {
      BiblicalAudio.playHarpNote(523.25, 0.25);
      switchMapRealm(btn.dataset.realm);
    });
  });
  document.getElementById("btn-zoom-in").addEventListener("click", () => zoomMap(1.45, mapView.x + mapView.w / 2, mapView.y + mapView.h / 2));
  document.getElementById("btn-zoom-out").addEventListener("click", () => zoomMap(1 / 1.45, mapView.x + mapView.w / 2, mapView.y + mapView.h / 2));
  document.getElementById("btn-zoom-all").addEventListener("click", () => {
    mapView = { x: 0, y: 0, w: 1000, h: 520 };
    applyMapViewBox();
  });

  if (vp && svgMap) {
    vp.addEventListener("wheel", (e) => {
      e.preventDefault();
      const rect = svgMap.getBoundingClientRect();
      const fx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const fy = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      const ax = mapView.x + fx * mapView.w;
      const ay = mapView.y + fy * mapView.h;
      zoomMap(e.deltaY < 0 ? 1.25 : 1 / 1.25, ax, ay);
    }, { passive: false });

    let dragStart = null;
    vp.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") return; // 觸控交由下方支援雙指縮放的 touch 事件處理
      if (e.button !== 0) return;
      isMapDragging = true;
      mapDragMoved = false;
      dragStart = { x: e.clientX, y: e.clientY, vx: mapView.x, vy: mapView.y };
    });
    window.addEventListener("pointermove", (e) => {
      if (!isMapDragging || !dragStart) return;
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) mapDragMoved = true;
      const rect = svgMap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mapView.x = dragStart.vx - (dx / rect.width) * mapView.w;
      mapView.y = dragStart.vy - (dy / rect.height) * mapView.h;
      applyMapViewBox();
    });
    window.addEventListener("pointerup", () => {
      isMapDragging = false;
      setTimeout(() => { mapDragMoved = false; }, 30);
    });

    // 手機單指拖曳 & 雙指捏合縮放 (Pinch-to-Zoom)
    let touchDrag = null;
    let pinchPrevDist = null;
    const touchDist = (t1, t2) => Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
    vp.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) {
        mapDragMoved = false;
        pinchPrevDist = null;
        touchDrag = { x: e.touches[0].clientX, y: e.touches[0].clientY, vx: mapView.x, vy: mapView.y };
      } else if (e.touches.length === 2) {
        touchDrag = null;
        mapDragMoved = true;
        pinchPrevDist = touchDist(e.touches[0], e.touches[1]);
      }
    }, { passive: true });
    vp.addEventListener("touchmove", (e) => {
      const rect = svgMap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      if (e.touches.length === 1 && touchDrag) {
        const dx = e.touches[0].clientX - touchDrag.x;
        const dy = e.touches[0].clientY - touchDrag.y;
        if (Math.abs(dx) > 6 || Math.abs(dy) > 6) mapDragMoved = true;
        mapView.x = touchDrag.vx - (dx / rect.width) * mapView.w;
        mapView.y = touchDrag.vy - (dy / rect.height) * mapView.h;
        applyMapViewBox();
      } else if (e.touches.length === 2 && pinchPrevDist) {
        e.preventDefault();
        const curDist = touchDist(e.touches[0], e.touches[1]);
        const factor = curDist / Math.max(10, pinchPrevDist);
        pinchPrevDist = curDist;
        const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const cy = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        const fx = Math.max(0, Math.min(1, (cx - rect.left) / rect.width));
        const fy = Math.max(0, Math.min(1, (cy - rect.top) / rect.height));
        zoomMap(factor, mapView.x + fx * mapView.w, mapView.y + fy * mapView.h);
      }
    }, { passive: false });
    vp.addEventListener("touchend", () => {
      touchDrag = null;
      pinchPrevDist = null;
      setTimeout(() => { mapDragMoved = false; }, 60);
    }, { passive: true });

    // 裝置旋轉或視窗尺寸改變時自動重算棋盤格大小
    let _resizeTimer = null;
    const onViewportResize = () => {
      clearTimeout(_resizeTimer);
      _resizeTimer = setTimeout(() => {
        if (state && !document.getElementById("screen-game").classList.contains("hidden")) buildBoard();
      }, 150);
    };
    window.addEventListener("resize", onViewportResize);
    window.addEventListener("orientationchange", onViewportResize);
  }

  document.getElementById("btn-brief-back").addEventListener("click", () => {
    document.body.className = `theme-map lang-${langMode}`;
    BiblicalAudio.startBGM("map");
    showScreen("screen-map");
  });
  document.getElementById("btn-game-back").addEventListener("click", () => {
    document.body.className = `theme-map lang-${langMode}`;
    BiblicalAudio.startBGM("map");
    renderWorldMapPins();
    showScreen("screen-map");
  });

  document.getElementById("btn-quiz-game").addEventListener("click", () => triggerBibleQuiz(false));
  document.getElementById("btn-scripture-game").addEventListener("click", () => {
    if (!state) return;
    const b = state.battle;
    openModal(`
      <h2>📜 ${T(b.ref, b.enRef)} · ${T(b.nameZh, b.nameEn)}</h2>
      <div class="scripture-quote-banner">「${b.quoteZh}」<span class="en-verse">"${b.quoteEn}"</span></div>
      <p>${T(b.objective.textZh, b.objective.textEn)}</p>
    `);
  });
  document.getElementById("btn-codex-game").addEventListener("click", showCodexModal);
  document.getElementById("btn-saves-game").addEventListener("click", showBookmarksModal);
  document.getElementById("btn-restart").addEventListener("click", () => {
    if (state) startBattle(BATTLES.find(x => x.id === state.battle.id));
  });

  document.getElementById("btn-tac-endturn").addEventListener("click", endPlayerTurn);
  const btnTacNext = document.getElementById("btn-tac-next");
  if (btnTacNext) btnTacNext.addEventListener("click", cycleNextReadyUnit);
  window.addEventListener("keydown", (e) => {
    const gameVisible = !document.getElementById("screen-game").classList.contains("hidden");
    if (!gameVisible) return;
    if (e.code === "Space" && document.activeElement?.tagName !== "INPUT") {
      e.preventDefault();
      cycleNextReadyUnit();
    } else if (e.code === "Escape" && state) {
      state.selected = null; state.legal = []; state.attackTargets = []; state.pendingSkillUnit = null;
      buildBoard(); renderSelectedUnitCard(null);
    } else if (e.code === "KeyM" && document.activeElement?.tagName !== "INPUT") {
      BiblicalAudio.toggleBGM();
    }
  });
  document.getElementById("btn-tac-undo").addEventListener("click", () => {
    if (!state || !state.historyStack.length || state.turn !== "player" || state.busy) return;
    const prev = JSON.parse(state.historyStack.pop());
    state.battle.terrain = prev.terrain; state.board = prev.board;
    state.turnNum = prev.turnNum; state.faith = prev.faith;
    state.heroSkillUsed = prev.heroSkillUsed; state.duelUsed = prev.duelUsed;
    state.captured = prev.captured;
    state.selected = null; state.legal = []; state.attackTargets = [];
    buildBoard(); updateAllPanels(); renderSelectedUnitCard(null);
    addLog(`↩ ${T("已悔棋回溯上一步。", "Reverted last action.")}`);
  });

  document.getElementById("btn-tac-threat").addEventListener("click", e => {
    if (!state) return;
    state.showThreat = !state.showThreat;
    e.currentTarget.classList.toggle("active", state.showThreat);
    buildBoard();
  });

  document.getElementById("btn-tac-hint").addEventListener("click", () => {
    if (!state || state.turn !== "player") return;
    BiblicalAudio.playHarpChord([440, 554.37, 659.25], 0.06);
    const ready = piecesOf(state, "player").filter(u => !u.hasActed);
    if (!ready.length) {
      addLog(`💡 ${T("我方全軍已行動完畢，請點擊「⏭️ 結束回合」！", "All units acted—click End Turn!")}`, "good");
      return;
    }
    const u = ready[0];
    const atks = computeAttackTargets(state, u);
    if (atks.length) {
      state.hintMove = { fr: u.r, fc: u.c, tr: atks[0].r, tc: atks[0].c };
      buildBoard();
      addLog(`💡 ${T(`建議調度 ${coordName(state, u.r, u.c)} 攻擊 ${coordName(state, atks[0].r, atks[0].c)}！`, `Suggest attacking ${coordName(state, atks[0].r, atks[0].c)}!`)}`, "good");
    } else {
      const mvs = computeReachableMoves(state, u);
      const boss = findKing(state, "ai");
      if (mvs.length && boss) {
        mvs.sort((a, b) => manhattan(a.r, a.c, boss.r, boss.c) - manhattan(b.r, b.c, boss.r, boss.c));
        state.hintMove = { fr: u.r, fc: u.c, tr: mvs[0].r, tc: mvs[0].c };
        buildBoard();
        addLog(`💡 ${T(`建議推進 ${coordName(state, u.r, u.c)} 至 ${coordName(state, mvs[0].r, mvs[0].c)}。`, `Advance to ${coordName(state, mvs[0].r, mvs[0].c)}.`)}`, "good");
      }
    }
  });

  const applyMiracleBonus = () => {
    if (!state) return;
    if (state.battle?.stageRule?.id === "praise_resonance") {
      for (const ally of piecesOf(state, "player")) { ally.morale = 100; VFX.addText(ally.r, ally.c, "🎵士氣100", "#ffe688", 11); }
      addLog("🎵 【讚美神蹟迴響】全軍士氣補滿至 100！", "good");
    }
    if (hasUnlock("u_fx_wings", state)) {
      const k = findKing(state, "player");
      if (k) { VFX.addRing(k.r, k.c, "#ffe688", 64); VFX.addRing(k.r, k.c, "#8ee5ff", 44); }
    }
  };

  // 四大神蹟
  document.getElementById("btn-miracle-manna").addEventListener("click", () => {
    const cost = Math.max(1, 3 - getRelicBonuses().miracleDisc);
    if (!state || state.turn !== "player" || state.faith < cost) return;
    BiblicalAudio.playMiracleChime(); saveSnapshot(); state.faith -= cost;
    userStats.miraclesUsed++; saveUserStats();
    const healAmt = state.battle?.stageRule?.id === "loaves_grace" ? 42 : 30;
    showCutIn(`🍞 ${T("神蹟：嗎哪與五餅二魚", "Miracle: Manna & Loaves")}`, T(`全軍回復 +${healAmt} HP 並蒙神聖護盾保守！`, `All allies +${healAmt} HP & Divine Shield!`), "assets/tile-altar.jpg");
    for (const p of piecesOf(state, "player")) {
      p.entrenched = true; p.hp = Math.min(p.maxHp, p.hp + healAmt);
      VFX.addParticles(p.r, p.c, "#72f59a", 10); VFX.addText(p.r, p.c, `+${healAmt} 🛡️`, "#72f59a");
    }
    addLog(`🍞 【神蹟：嗎哪與五餅二魚】全軍回血 +${healAmt} HP 並獲神聖護盾！`, "good");
    applyMiracleBonus();
    buildBoard(); updateAllPanels();
  });

  document.getElementById("btn-miracle-waters").addEventListener("click", () => {
    const cost = Math.max(1, 4 - getRelicBonuses().miracleDisc);
    if (!state || state.turn !== "player" || state.faith < cost) return;
    BiblicalAudio.playSeaWaves(1.4); saveSnapshot(); state.faith -= cost;
    userStats.miraclesUsed++; saveUserStats();
    showCutIn(`🌊 ${T("神蹟：分開紅海約旦河", "Miracle: Parting of the Waters")}`, T("海中現出乾地走廊，敵軍戰慄防禦大減！", "Dry path opened across waters, enemy DEF shattered!"), "assets/portrait-moses.jpg");
    const rows = state.battle.terrain.map(r => r.split(""));
    for (let r = 0; r < state.rows; r++) for (let c = 0; c < state.cols; c++) {
      if (["~","r","g"].includes(rows[r][c])) rows[r][c] = "b";
    }
    state.battle.terrain = rows.map(r => r.join(""));
    for (const f of piecesOf(state, "ai")) { f.def = Math.max(5, f.def - 6); VFX.addRing(f.r, f.c, "#68d8f5"); }
    addLog("🌊 【神蹟：分開紅海約旦河】水域化為乾地走廊(b)，敵軍防禦下降！", "good");
    applyMiracleBonus();
    buildBoard(); updateAllPanels();
  });

  document.getElementById("btn-miracle-shofar").addEventListener("click", () => {
    const cost = Math.max(1, 5 - getRelicBonuses().miracleDisc);
    if (!state || state.turn !== "player" || state.faith < cost) return;
    BiblicalAudio.playShofar(); saveSnapshot(); state.faith -= cost;
    userStats.miraclesUsed++; saveUserStats();
    showCutIn(`📯 ${T("神蹟：耶利哥吹角震牆", "Miracle: Shofar of Jericho")}`, T("城牆塌陷、護盾盡碎、敵陣士氣大跌！", "Fortresses crumble, enemy shields & morale broken!"), "assets/portrait-joshua.jpg");
    const rows = state.battle.terrain.map(r => r.split(""));
    for (let r = 0; r < state.rows; r++) for (let c = 0; c < state.cols; c++) {
      if (["u","x","t"].includes(rows[r][c])) rows[r][c] = ".";
    }
    state.battle.terrain = rows.map(r => r.join(""));
    for (const f of piecesOf(state, "ai")) {
      f.entrenched = false; f.morale = Math.max(0, f.morale - 30);
      VFX.addText(f.r, f.c, "士氣-30!", "#ffe688");
    }
    addLog("📯 【神蹟：耶利哥吹角震牆】城牆塌陷、敵軍護盾碎裂、士氣驟降！", "good");
    applyMiracleBonus();
    buildBoard(); updateAllPanels();
  });

  document.getElementById("btn-miracle-gibeon").addEventListener("click", () => {
    const cost = Math.max(1, 7 - getRelicBonuses().miracleDisc);
    if (!state || state.turn !== "player" || state.faith < cost) return;
    BiblicalAudio.playMiracleChime(); saveSnapshot(); state.faith -= cost;
    state.extraTurnPending = true;
    showCutIn(`☀️ ${T("神蹟：亞雅崙日頭停留", "Miracle: Sun Stand Still")}`, T("日月止住，主為聖約百姓爭戰！連續行動兩回合！", "Extra full turn granted to your Covenant host!"), "assets/cover-art.jpg");
    applyMiracleBonus();
    userStats.miraclesUsed++; saveUserStats();
    addLog("☀️ 【神蹟：亞雅崙日頭停留】我方將獲得連續行動兩回合！", "good");
    updateAllPanels();
  });
}

function runPlayabilitySelfAudit() {
  const fails = [];
  for (const b of BATTLES) {
    if (!b.player?.length || !b.ai?.length) { fails.push(`${b.id}:empty`); continue; }
    if (b.objective?.kind === "evacuate" && b.player.length < 2) { fails.push(`${b.id}:evac<2`); continue; }
    const occ = new Set();
    let badSpawn = false;
    for (const u of [...b.player, ...b.ai]) {
      const k = `${u.r},${u.c}`;
      if (u.r < 0 || u.r >= b.rows || u.c < 0 || u.c >= b.cols || occ.has(k) || !canStand(PIECE_DEFS[u.type], b.terrain[u.r][u.c])) {
        badSpawn = true; break;
      }
      occ.add(k);
    }
    if (badSpawn) { fails.push(`${b.id}:spawn`); continue; }
    const lead = b.player[0], ld = PIECE_DEFS[lead.type];
    const vis = Array.from({ length: b.rows }, () => Array(b.cols).fill(false));
    const q = [[lead.r, lead.c]];
    vis[lead.r][lead.c] = true;
    while (q.length) {
      const [cr, cc] = q.shift();
      for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        const nr = cr + dr, nc = cc + dc;
        if (nr >= 0 && nr < b.rows && nc >= 0 && nc < b.cols && !vis[nr][nc] && canStand(ld, b.terrain[nr][nc])) {
          vis[nr][nc] = true; q.push([nr, nc]);
        }
      }
    }
    if (!vis[b.ai[0].r][b.ai[0].c]) { fails.push(`${b.id}:ai`); continue; }
    if (b.objective?.kind === "capture") {
      let hasF = false, reachF = false;
      for (let r = 0; r < b.rows; r++) for (let c = 0; c < b.cols; c++) {
        if (b.terrain[r][c] === "F") { hasF = true; if (vis[r][c]) reachF = true; }
      }
      if (!hasF || !reachF) { fails.push(`${b.id}:cap`); continue; }
    }
    if (b.objective?.kind === "breakthrough" || b.objective?.kind === "evacuate") {
      const e = b.targetEdge || "north";
      let reachE = false;
      for (let r = 0; r < b.rows; r++) for (let c = 0; c < b.cols; c++) {
        const atE = e === "east" ? c === b.cols - 1 : (e === "west" ? c === 0 : (e === "south" ? r === b.rows - 1 : r === 0));
        if (atE && vis[r][c]) reachE = true;
      }
      if (!reachE) fails.push(`${b.id}:edge`);
    }
  }
  document.body.dataset.bfsAudit = fails.length ? `FAIL:${fails.join(",")}` : `${BATTLES.length}/120 PASS`;
}

loadUserStats();
applyLanguageToStaticUI();
renderWorldMapPins();
if (typeof renderRegionalMapBackdrops === "function") renderRegionalMapBackdrops();
initEvents();
BiblicalAudio.bindAutoUnlock();
runPlayabilitySelfAudit();

/* ============ 16. 下一待命單位切換 & 天堂建造模式 (New Jerusalem Builder) ============ */
function cycleNextReadyUnit() {
  if (!state || state.turn !== "player" || state.over || state.busy) return;
  const ready = piecesOf(state, "player").filter(u => !u.hasActed);
  if (!ready.length) {
    addLog(`⏭️ ${T("全軍本回合皆已行動！可點擊「結束回合」。", "All units have acted this turn.")}`);
    return;
  }
  const idx = state.selected ? ready.indexOf(state.selected) : -1;
  const nxt = ready[(idx + 1) % ready.length];
  BiblicalAudio.playHarpNote(523.25, 0.25);
  state.selected = nxt;
  state.legal = nxt.hasMoved ? [] : computeReachableMoves(state, nxt);
  state.attackTargets = computeAttackTargets(state, nxt);
  buildBoard();
  renderSelectedUnitCard(nxt);
}

let selectedHeavenSlot = { r: 3, c: 3 };
let heavenAnimRaf = null;
let heavenAnimPhase = 0;

function stopHeavenLoop() {
  if (heavenAnimRaf) {
    cancelAnimationFrame(heavenAnimRaf);
    heavenAnimRaf = null;
  }
}

function openHeavenBuilder() {
  ensureHeavenState();
  BiblicalAudio.playMiracleChime();
  BiblicalAudio.startBGM("heaven");
  showScreen("screen-heaven");
  renderHeavenUI();
  stopHeavenLoop();
  const loop = () => {
    const scr = document.getElementById("screen-heaven");
    if (!scr || scr.classList.contains("hidden")) { heavenAnimRaf = null; return; }
    heavenAnimPhase += 0.018;
    const canvas = document.getElementById("heaven-canvas");
    if (canvas && typeof paintHeavenBuilderCanvas === "function") {
      paintHeavenBuilderCanvas(canvas, ensureHeavenState().grid, selectedHeavenSlot, heavenAnimPhase);
    }
    heavenAnimRaf = requestAnimationFrame(loop);
  };
  heavenAnimRaf = requestAnimationFrame(loop);
}

function constructOrUpgradeBuilding(r, c, bpId) {
  const h = ensureHeavenState();
  if (typeof HEAVEN_BUILDINGS === "undefined") return;
  const bp = HEAVEN_BUILDINGS.find(b => b.id === bpId);
  if (!bp) return;

  const existing = h.grid[r][c];
  const targetLv = existing ? (existing.lv + 1) : 1;
  if (existing && existing.id !== bpId) {
    addLog?.("不可在已有建築上覆蓋其他建築");
    return;
  }
  if (targetLv > bp.maxLv) return;

  if (!existing && bp.unique) {
    for (let rr = 0; rr < 7; rr++) for (let cc = 0; cc < 7; cc++) {
      if (h.grid[rr][cc]?.id === bpId) {
        selectedHeavenSlot = { r: rr, c: cc };
        renderHeavenUI();
        return;
      }
    }
  }

  const mult = existing ? targetLv : 1;
  const cg = Math.round(bp.costGlory * mult * 0.7);
  const cs = Math.round(bp.costStone * mult * 0.7);
  const cf = Math.round(bp.costFruit * mult * 0.7);
  const finalG = existing ? cg : bp.costGlory;
  const finalS = existing ? cs : bp.costStone;
  const finalF = existing ? cf : bp.costFruit;

  if (h.glory < finalG || h.stone < finalS || h.fruit < finalF) return;

  h.glory -= finalG;
  h.stone -= finalS;
  h.fruit -= finalF;
  h.grid[r][c] = { id: bpId, lv: targetLv };
  saveUserStats();
  BiblicalAudio.playMiracleChime();
  renderHeavenUI();
}

function renderHeavenUI() {
  const h = ensureHeavenState();
  const canvas = document.getElementById("heaven-canvas");
  if (canvas && typeof paintHeavenBuilderCanvas === "function") {
    paintHeavenBuilderCanvas(canvas, h.grid, selectedHeavenSlot);
  }

  const resBar = document.getElementById("heaven-res-bar");
  if (resBar) {
    resBar.innerHTML = `
      <span class="res-pill">✨ ${T("榮耀", "Glory")}: <b>${h.glory}</b></span>
      <span class="res-pill">💎 ${T("寶石", "Gemstone")}: <b>${h.stone}</b></span>
      <span class="res-pill">🌿 ${T("生命果", "Fruit")}: <b>${h.fruit}</b></span>
    `;
  }

  const sumEl = document.getElementById("heaven-bonuses-summary");
  if (sumEl) {
    const hb = getHeavenBonuses();
    const syn = typeof computeHeavenSynergies === "function" ? computeHeavenSynergies(h.grid) : { links: [], bonusRegen: 0, bonusFaith: 0, bonusDefPct: 0 };
    sumEl.innerHTML = `
      <span class="res-pill">⚔️ +${Math.round(hb.atkPct * 100)}% ATK / 🛡️ +${Math.round(hb.defPct * 100)}% DEF</span>
      <span class="res-pill">❤️ +${hb.hpFlat} HP / ✨ +${hb.faithStart} ${T("初始信心", "Start Faith")}</span>
      <span class="res-pill">👣 +${hb.movFlat} MOV / 🌿 +${hb.regen} ${T("每回合回復", "Regen")}</span>
      <span class="res-pill" style="border-color:#72f59a;color:#9cf0be">🔗 ${T("相鄰連動連線", "Adjacency Links")}: <b>${syn.links.length}</b></span>
    `;
  }

  const insp = document.getElementById("heaven-inspector");
  const { r, c } = selectedHeavenSlot;
  const slotData = h.grid[r][c];
  if (insp) {
    if (slotData && typeof HEAVEN_BUILDINGS !== "undefined") {
      const bp = HEAVEN_BUILDINGS.find(b => b.id === slotData.id);
      const canUp = slotData.lv < bp.maxLv;
      const ug = Math.round(bp.costGlory * (slotData.lv + 1) * 0.7);
      const us = Math.round(bp.costStone * (slotData.lv + 1) * 0.7);
      const uf = Math.round(bp.costFruit * (slotData.lv + 1) * 0.7);
      const afford = h.glory >= ug && h.stone >= us && h.fruit >= uf;
      insp.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">
          <span style="font-size:28px">${bp.icon}</span>
          <div>
            <div style="font-weight:800;color:#ffe688;font-size:14px">${T(bp.name, bp.en)} (Lv.${slotData.lv}/${bp.maxLv})</div>
            <div style="font-size:11px;color:#8ee5ff">${T(bp.buffDesc, bp.enBuff)}</div>
          </div>
        </div>
        <div style="font-size:11.5px;color:#e5dcf7;line-height:1.45;margin-bottom:8px">📖 ${T(bp.theology, bp.enTheology)}</div>
        <div style="display:flex;gap:8px">
          ${canUp ? `<button class="btn sm" id="btn-heaven-upgrade" ${afford ? "" : "disabled"}>⬆️ ${T("升級", "Upgrade")} (✨${ug} 💎${us} 🌿${uf})</button>` : `<span style="color:var(--good);font-size:12px;font-weight:700">⭐ ${T("已達至聖滿級", "Max Level Reached")}</span>`}
          ${bp.id !== "throne" ? `<button class="btn ghost sm" id="btn-heaven-demolish">🗑️ ${T("撤除", "Clear")}</button>` : ""}
        </div>
      `;
      const upBtn = document.getElementById("btn-heaven-upgrade");
      if (upBtn) upBtn.onclick = () => constructOrUpgradeBuilding(r, c, bp.id);
      const demBtn = document.getElementById("btn-heaven-demolish");
      if (demBtn) demBtn.onclick = () => {
        h.grid[r][c] = null;
        h.glory += Math.round(bp.costGlory * 0.5);
        h.stone += Math.round(bp.costStone * 0.5);
        saveUserStats(); renderHeavenUI();
      };
    } else {
      insp.innerHTML = `<div style="font-size:12px;color:#d5cae8">${T(`已選取聖城地塊 (${r + 1}, ${c + 1}) —— 空置黃金玻璃磚。請從下方點擊天國建築藍圖即可建造！`, `Selected golden tile (${r + 1}, ${c + 1}). Choose a Celestial Blueprint below to construct!`)}</div>`;
    }
  }

  const pal = document.getElementById("heaven-palette");
  if (pal && typeof HEAVEN_BUILDINGS !== "undefined") {
    const canBuildHere = !slotData;
    pal.innerHTML = HEAVEN_BUILDINGS.filter(b => b.id !== "throne").map(bp => {
      const afford = h.glory >= bp.costGlory && h.stone >= bp.costStone && h.fruit >= bp.costFruit;
      return `<div class="heaven-bp-card" data-bpid="${bp.id}" style="${(!canBuildHere || !afford) ? "opacity:0.55" : ""}">
        <div class="bp-icon">${bp.icon}</div>
        <div style="flex:1">
          <div class="bp-title">${T(bp.name, bp.en)}</div>
          <div class="bp-cost">✨${bp.costGlory} 💎${bp.costStone} 🌿${bp.costFruit}</div>
          <div class="bp-desc">${T(bp.buffDesc, bp.enBuff)} · ${T(bp.theology, bp.enTheology)}</div>
        </div>
      </div>`;
    }).join("");
    pal.querySelectorAll(".heaven-bp-card").forEach(card => {
      card.addEventListener("click", () => {
        if (slotData) return;
        constructOrUpgradeBuilding(r, c, card.dataset.bpid);
      });
    });
  }
}

/* ============ 17. 雲彩同行牽絆小劇場 & 雙語見證卡 PNG 匯出 ============ */
function showBondsModal() {
  BiblicalAudio.playHarpChord([392, 493.88, 587.33, 783.99], 0.06);
  const wins = userStats.wonIds.length;
  const items = (typeof FELLOWSHIP_BONDS !== "undefined" ? FELLOWSHIP_BONDS : []).map(bd => {
    const unlocked = wins >= bd.needWins;
    return `<div class="bond-card ${unlocked ? "unlocked" : ""}">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <b style="color:#ffe688;font-size:13.5px">${bd.icons} ${T(bd.pair, bd.enPair)}</b>
        <span style="font-size:10.5px;color:${unlocked ? "var(--good)" : "var(--dim)"}">${unlocked ? "✅ " + T("已同心立約", "Unlocked") : T(`需通關 ${bd.needWins} 卷`, `${bd.needWins} Wins`)}</span>
      </div>
      <div style="font-size:11px;color:#8ee5ff">${T(bd.buffZh, bd.buffEn)}</div>
      ${unlocked
        ? `<div class="bond-dialogue-box">${T(bd.dialogueZh, bd.dialogueEn).replace(/\n/g, "<br>")}</div>`
        : `<div style="font-size:11px;color:var(--dim);font-style:italic">🔒 ${T("通關更多聖經戰役即可解鎖這對同工的溫馨對話與永久加持！", "Clear more chapters to unlock their fellowship story & blessing!")}</div>`}
    </div>`;
  }).join("");
  openModal(`
    <h2>🤝 ${T("雲彩同行牽絆 · 聖經同工對話錄", "Covenant Fellowship Bonds")}</h2>
    <p style="font-size:12px;color:var(--dim)">${T("隨著您走過歷代聖經戰役，神國同工間的真實情誼將陸續解鎖並永久祝福全軍！", "Progress through campaigns to unlock heartfelt Biblical fellowship dialogues and permanent army buffs!")}</p>
    <div class="bond-grid">${items}</div>
  `, [{ label: T("關閉", "Close"), onClick: closeModal }], true);
}

function exportWitnessCard(battle) {
  if (!battle) return;
  const cv = document.createElement("canvas");
  cv.width = 800; cv.height = 460;
  const ctx = cv.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, 800, 460);
  bg.addColorStop(0, "#1d140a");
  bg.addColorStop(0.5, "#110d1b");
  bg.addColorStop(1, "#09070d");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 800, 460);

  ctx.strokeStyle = "#eab854"; ctx.lineWidth = 4; ctx.strokeRect(14, 14, 772, 432);
  ctx.strokeStyle = "rgba(255,234,159,0.35)"; ctx.lineWidth = 1.5; ctx.strokeRect(24, 24, 752, 412);

  const hero = BIBLICAL_HEROES[battle.heroId] || BIBLICAL_HEROES.david;
  const rk = getCurrentRank();

  ctx.fillStyle = "#ffe688";
  ctx.font = '700 22px "Noto Serif TC", Georgia, serif';
  ctx.fillText("📜 聖約經緯：永恆對局 · COVENANT CHRONICLES", 44, 68);

  ctx.fillStyle = "#f6efe0";
  ctx.font = '900 28px "Noto Serif TC", Georgia, serif';
  ctx.fillText(`#${battle.id} ${battle.nameZh}`, 44, 122);
  ctx.fillStyle = "#8ee5ff";
  ctx.font = '600 18px Georgia, serif';
  ctx.fillText(`${battle.nameEn}  |  ${battle.ref} (${battle.enRef})`, 44, 152);

  ctx.fillStyle = "rgba(234,184,84,0.14)";
  ctx.fillRect(44, 182, 712, 138);
  ctx.strokeStyle = "rgba(234,184,84,0.5)";
  ctx.strokeRect(44, 182, 712, 138);

  ctx.fillStyle = "#fff4cc";
  ctx.font = '700 20px "Noto Serif TC", serif';
  ctx.fillText(`「${battle.quoteZh.slice(0, 34)}」`, 62, 232);
  ctx.fillStyle = "#d5e8f8";
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText(`"${battle.quoteEn.slice(0, 74)}"`, 62, 274);

  ctx.fillStyle = "#72f59a";
  ctx.font = '700 17px "Noto Serif TC", sans-serif';
  ctx.fillText(`👑 ${hero.name} (${hero.enName})  ·  ${rk.badge} ${rk.title} (${userStats.wonIds.length}/120)`, 44, 368);
  ctx.fillStyle = "#b8a382";
  ctx.font = '14px sans-serif';
  ctx.fillText("https://jackyyuen-28.github.io/covenant-chronicles/", 44, 406);

  try {
    const a = document.createElement("a");
    a.download = `covenant-chronicles-ch${battle.id}.png`;
    a.href = cv.toDataURL("image/png");
    a.click();
  } catch (e) {}
}

/* ============ 18. 正傳積分殿堂與免版權聖經閃卡冊 ============ */
function showScoreShopModal() {
  BiblicalAudio.playMiracleChime();
  const catNames = { fx: T("✨ 視覺特效", "FX"), unit: T("🐎 特殊兵種增援（3選1出戰）", "Units (Pick 1)"), ability: T("🛡️ 戰役特殊能力", "Abilities") };
  const ownedUnitIds = (typeof CHRONICLE_UNLOCKS !== "undefined" ? CHRONICLE_UNLOCKS : []).filter(x => x.cat === "unit" && userStats.chronicleUnlocks.includes(x.id)).map(x => x.id);
  const activeUnit = userStats.equippedUnitUnlock === "none" ? "none"
    : (ownedUnitIds.includes(userStats.equippedUnitUnlock) ? userStats.equippedUnitUnlock : (ownedUnitIds[0] || "none"));

  const items = (typeof CHRONICLE_UNLOCKS !== "undefined" ? CHRONICLE_UNLOCKS : []).map(u => {
    const owned = userStats.chronicleUnlocks.includes(u.id);
    const canAfford = (userStats.covenantScore || 0) >= u.cost;
    const isEquipped = owned && u.cat === "unit" && activeUnit === u.id;
    let actionHtml = "";
    if (!owned) {
      actionHtml = `<button class="btn sm unlock-buy-btn" data-uid="${u.id}" ${canAfford ? "" : "disabled"}>${canAfford ? T("兌換解鎖", "Unlock") : T("積分不足", "Need Pts")}</button>`;
    } else if (u.cat === "unit") {
      actionHtml = isEquipped
        ? `<span style="color:#72f59a;font-weight:800;font-size:12px">⚔️ ${T("目前出戰中", "Equipped")}</span>`
        : `<button class="btn ghost sm unlock-equip-btn" data-uid="${u.id}">${T("選為出戰", "Equip")}</button>`;
    } else {
      actionHtml = `<span style="color:#72f59a;font-weight:800;font-size:12px">✅ ${T("已永久生效", "Active")}</span>`;
    }
    return `<div class="unlock-card ${owned ? "owned" : ""}">
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
          <b style="color:#ffe688;font-size:13.5px">${u.icon} ${T(u.name, u.en)}</b>
          <span style="font-size:10px;color:#8ee5ff">${catNames[u.cat] || ""}</span>
        </div>
        <div style="font-size:11.5px;color:#e8dec8;margin-top:4px;line-height:1.45">${T(u.desc, u.enDesc)}</div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px">
        <span style="color:#ffe180;font-weight:800;font-size:12px">⭐ ${u.cost} ${T("積分", "Pts")}</span>
        ${actionHtml}
      </div>
    </div>`;
  }).join("");

  const noReinfBar = `<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin:8px 0;padding:8px 12px;border-radius:6px;background:rgba(30,45,62,0.55);border:1px solid #4997bd;font-size:12px">
    <span>🏅 ${T("平衡挑戰：增援兵種為「3 選 1 出戰」；選擇「無增援」通關可額外獲得 <b>+50% 聖約積分</b>！", "Pick 1 reinforcement unit per battle, or disable for <b>+50% Score</b>!")}</span>
    <button class="btn ${activeUnit === "none" ? "" : "ghost"} sm unlock-equip-btn" data-uid="none">${activeUnit === "none" ? `✅ ${T("無增援挑戰中 (+50%)", "No-Reinf Active (+50%)")}` : T("啟用無增援挑戰", "No-Reinf Challenge")}</button>
  </div>`;

  openModal(`
    <h2>⭐ ${T("正傳積分殿堂 · 特殊能力/兵種/特效解鎖", "Chronicle Score Sanctuary")}</h2>
    <p style="font-size:12.5px;color:#ffe180">${T(`目前可用聖約積分：`, `Available Score: `)}<b style="font-size:16px">${userStats.covenantScore || 0}</b> ｜ ${T("僅於「舊約正傳 / 新約正傳」通關獲得積分並生效！", "Earned & active in OT / NT Chronicle Modes.")}</p>
    ${noReinfBar}
    <div class="unlock-grid">${items}</div>
  `, [{ label: T("關閉", "Close"), onClick: closeModal }], true);

  document.querySelectorAll(".unlock-buy-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const uid = btn.dataset.uid;
      const item = CHRONICLE_UNLOCKS.find(x => x.id === uid);
      if (!item || userStats.chronicleUnlocks.includes(uid) || userStats.covenantScore < item.cost) return;
      userStats.covenantScore -= item.cost;
      userStats.chronicleUnlocks.push(uid);
      if (item.cat === "unit" && (!userStats.equippedUnitUnlock || userStats.equippedUnitUnlock === "auto")) {
        userStats.equippedUnitUnlock = uid;
      }
      saveUserStats();
      updateTopRankPill();
      BiblicalAudio.playLevelUp();
      showScoreShopModal();
    });
  });

  document.querySelectorAll(".unlock-equip-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      userStats.equippedUnitUnlock = btn.dataset.uid;
      saveUserStats();
      BiblicalAudio.playHarpNote(659.25, 0.25, 0, 0.08);
      showScoreShopModal();
    });
  });
}

function showFoilAlbumModal(filter = "all") {
  BiblicalAudio.playHarpChord([523.25, 659.25, 783.99, 1046.5], 0.06);
  const ownedMap = userStats.foilCards || {};
  const list = BATTLES.filter(b => {
    if (filter === "ot") return b.id <= 60;
    if (filter === "nt") return b.id >= 61;
    if (filter === "owned") return !!ownedMap[b.id];
    return true;
  });

  const cardsHtml = list.map(b => {
    const own = ownedMap[b.id];
    const art = typeof getFoilArtForBattle === "function" ? getFoilArtForBattle(b) : { url: "assets/cover-art.jpg", fallback: "assets/cover-art.jpg", titleZh: b.nameZh, titleEn: b.nameEn, credit: "Public Domain" };
    if (!own) {
      return `<div class="foil-card locked-foil">
        <div class="foil-art-wrap" style="display:flex;align-items:center;justify-content:center;color:#7d715c;font-size:28px">🔒</div>
        <div style="font-size:11px;font-weight:700;color:var(--dim)">#${String(b.id).padStart(3,"0")} ${T(b.nameZh, b.nameEn)}</div>
        <div style="font-size:9.5px;color:#7d715c">${T("正傳通關此卷即可收藏閃卡", "Clear in Chronicle Mode to mint")}</div>
      </div>`;
    }
    const rarLabel = own.rarity === "gold" ? "👑 GOLD" : (own.rarity === "silver" ? "💠 SILVER" : "🥉 BRONZE");
    return `<div class="foil-card collected rarity-${own.rarity}">
      <div class="foil-art-wrap">
        <span class="foil-badge">${rarLabel}</span>
        <img src="${art.url}" alt="${b.nameEn}" loading="lazy" onerror="this.onerror=null;this.src='${art.fallback}'">
      </div>
      <div style="font-size:11.5px;font-weight:800;color:#ffe688">#${String(b.id).padStart(3,"0")} ${T(b.nameZh, b.nameEn)}</div>
      <div style="font-size:10px;color:#8ee5ff">${T(art.titleZh, art.titleEn)} · ⭐${own.bestScore || 0}</div>
      <div style="font-size:9px;color:var(--dim)">${art.credit}</div>
    </div>`;
  }).join("");

  const tabsHtml = `
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0">
      <button class="map-mini-btn ${filter==="all"?"active":""}" data-ff="all">${T("全 120 卷", "All (120)")}</button>
      <button class="map-mini-btn ${filter==="ot"?"active":""}" data-ff="ot">${T("舊約 (1-60)", "OT (1-60)")}</button>
      <button class="map-mini-btn ${filter==="nt"?"active":""}" data-ff="nt">${T("新約 (61-120)", "NT (61-120)")}</button>
      <button class="map-mini-btn ${filter==="owned"?"active":""}" data-ff="owned">${T(`已收藏 (${Object.keys(ownedMap).length})`, `Owned (${Object.keys(ownedMap).length})`)}</button>
    </div>
  `;

  openModal(`
    <h2>🃏 ${T("聖經古典名畫全息閃卡冊", "Biblical Foil Card Gallery")} (${Object.keys(ownedMap).length} / 120)</h2>
    <p style="font-size:11.5px;color:var(--dim)">${T("收錄 Wikimedia Commons 1866 年 Gustave Doré 免版權聖經版畫（離線自動切換本地油畫）。於正傳模式破關即可鑄造銅／銀／金閃卡！", "Features public-domain 1866 Gustave Doré Bible engravings from Wikimedia Commons (with local oil painting fallback). Clear stages in Chronicle Mode to mint Bronze/Silver/Gold Foil Cards!")}</p>
    ${tabsHtml}
    <div class="foil-grid">${cardsHtml}</div>
  `, [{ label: T("關閉", "Close"), onClick: closeModal }], true);

  document.querySelectorAll("[data-ff]").forEach(btn => {
    btn.addEventListener("click", () => showFoilAlbumModal(btn.dataset.ff));
  });
}
