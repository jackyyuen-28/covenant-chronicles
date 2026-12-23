"use strict";

/* ============ 1. 地形 AI 油畫圖塊對照表 ============ */
const TERRAIN_IMG = {
  ".": "assets/tile-plain.jpg",
  "f": "assets/tile-forest.jpg",
  "m": "assets/tile-mtn.jpg",
  "d": "assets/tile-desert.jpg",
  "~": "assets/tile-water.jpg",
  "b": "assets/tile-ford.jpg",
  "c": "assets/tile-city.jpg",
  "t": "assets/tile-wall.jpg",
  "a": "assets/tile-altar.jpg",
  "=": "assets/tile-road.jpg",
  "l": "assets/tile-road.jpg",
  "s": "assets/tile-oasis.jpg",
  "g": "assets/tile-marsh.jpg",
  "r": "assets/tile-ford.jpg",
  "u": "assets/tile-ruin.jpg",
  "x": "assets/tile-thorns.jpg",
  "w": "assets/tile-snow.jpg",
  "i": "assets/tile-glass.jpg",
  "L": "assets/tile-light.jpg",
  "v": "assets/tile-void.jpg",
  "h": "assets/tile-city.jpg",
  "p": "assets/tile-ford.jpg",
  "H": "assets/tile-altar.jpg",
  "B": "assets/tile-wall.jpg",
  "F": "assets/tile-light.jpg"
};

/* ============ 2. 全部 22 兵種專屬 AI 油畫美術圖 ============ */
const UNIT_IMG = {
  hq:           "assets/unit-hq.jpg",
  flagship:     "assets/unit-flagship.jpg",
  infantry:     "assets/unit-infantry.jpg",
  commando:     "assets/unit-commando.jpg",
  fighter:      "assets/unit-fighter.jpg",
  bomber:       "assets/unit-bomber.jpg",
  tank:         "assets/unit-tank.jpg",
  td:           "assets/unit-td.jpg",
  artillery:    "assets/unit-artillery.jpg",
  engineer:     "assets/unit-engineer.jpg",
  kamikaze:     "assets/unit-kamikaze.jpg",
  partisan:     "assets/unit-partisan.jpg",
  mortar:       "assets/unit-mortar.jpg",
  katyusha:     "assets/unit-katyusha.jpg",
  armoredtrain: "assets/unit-armoredtrain.jpg",
  sub:          "assets/unit-sub.jpg",
  destroyer:    "assets/unit-destroyer.jpg",
  cruiser:      "assets/unit-cruiser.jpg",
  battleship:   "assets/unit-battleship.jpg",
  carrier:      "assets/unit-carrier.jpg",
  mtb:          "assets/unit-mtb.jpg",
  transport:    "assets/unit-transport.jpg"
};

/* ============ 3. 紋理預載器（單一防抖幀，無遞迴爆炸） ============ */
const TEX_CACHE = new Map();
const PAT_CACHE = new Map();
const REDRAW_LISTENERS = new Set();
let _rafPending = false;

function scheduleGlobalTextureRedraw() {
  if (_rafPending) return;
  _rafPending = true;
  requestAnimationFrame(() => {
    _rafPending = false;
    const listeners = Array.from(REDRAW_LISTENERS);
    for (const fn of listeners) {
      try { fn(); } catch (e) {}
    }
  });
}

function getTexture(src, onReady) {
  if (typeof onReady === "function") REDRAW_LISTENERS.add(onReady);
  let entry = TEX_CACHE.get(src);
  if (entry) return entry.loaded ? entry.img : null;
  const img = new Image();
  entry = { img, loaded: false };
  TEX_CACHE.set(src, entry);
  img.onload = () => {
    entry.loaded = true;
    scheduleGlobalTextureRedraw();
  };
  img.src = src;
  return null;
}

function makeScaledPattern(ctx, img, size) {
  const key = `${img.src}|${size}`;
  let off = PAT_CACHE.get(key);
  if (!off) {
    off = document.createElement("canvas");
    off.width = size;
    off.height = size;
    off.getContext("2d").drawImage(img, 0, 0, size, size);
    PAT_CACHE.set(key, off);
  }
  return ctx.createPattern(off, "repeat");
}

/* ============ 4. 連續無縫油畫戰場繪製引擎（零圓點！以有機多邊形與 8 向曲線連通） ============ */
let _activeBattleCanvas = null;
function _redrawActiveBattlefield() {
  if (_activeBattleCanvas && _activeBattleCanvas.canvas) {
    paintContinuousBattlefield(_activeBattleCanvas.canvas, _activeBattleCanvas.battle, _activeBattleCanvas.sq);
  }
}

function paintContinuousBattlefield(canvas, battle, sq) {
  if (!canvas || !battle) return;
  _activeBattleCanvas = { canvas, battle, sq };
  const rows = battle.rows, cols = battle.cols;
  const W = Math.max(1, cols * sq), H = Math.max(1, rows * sq);
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext("2d");
  const onTexReady = _redrawActiveBattlefield;

  // 1. 連續主題基底風景（依六大經卷時期區分地貌色調，避免滿圖重複綠草）
  let baseCode = ".";
  if (battle.theme === "theme-bible-cosmos") baseCode = "v";
  else if (battle.theme === "theme-bible-sinai" || battle.theme === "theme-bible-egypt" || battle.theater === "pentateuch") baseCode = "d";
  else if (battle.theme === "theme-bible-flood" || battle.theme === "theme-bible-galilee") baseCode = "~";
  else if (battle.theme === "theme-bible-newjerusalem") baseCode = "i";
  else if (battle.theater === "prophets") baseCode = "d";
  else if (battle.theater === "acts" && (battle.id % 2 === 0)) baseCode = "l";
  else if (battle.theater === "kingdom" && (battle.id % 3 === 0)) baseCode = "l";

  const baseImg = getTexture(TERRAIN_IMG[baseCode], onTexReady);
  if (baseImg) {
    ctx.fillStyle = makeScaledPattern(ctx, baseImg, Math.round(sq * 1.6));
    ctx.fillRect(0, 0, W, H);
  } else {
    ctx.fillStyle = TERR_COLOR[baseCode] || "#4d643b";
    ctx.fillRect(0, 0, W, H);
  }

  const at = (r, c) => (r >= 0 && r < rows && c >= 0 && c < cols) ? battle.terrain[r][c] : null;
  const inGroup = (r, c, set) => {
    const t = at(r, c);
    return t !== null && set.includes(t);
  };

  // 建立 8 鄰接連續不規則有機輪廓路徑（無任何圓點，只有自然山脊、海岸、森林帶）
  const traceConnectedRegion = (codes, insetFrac = 0.08) => {
    const inset = sq * insetFrac;
    ctx.beginPath();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!inGroup(r, c, codes)) continue;
        const x = c * sq, y = r * sq;
        const n = inGroup(r - 1, c, codes), s = inGroup(r + 1, c, codes);
        const w = inGroup(r, c - 1, codes), e = inGroup(r, c + 1, codes);

        const x0 = w ? x - 2 : x + inset;
        const x1 = e ? x + sq + 2 : x + sq - inset;
        const y0 = n ? y - 2 : y + inset;
        const y1 = s ? y + sq + 2 : y + sq - inset;
        const rad = sq * 0.24;

        // 只在外露角加上有機弧度（相鄰接壤處平直融合）
        const tl = (!n && !w) ? rad : 0;
        const tr = (!n && !e) ? rad : 0;
        const br = (!s && !e) ? rad : 0;
        const bl = (!s && !w) ? rad : 0;

        ctx.moveTo(x0 + tl, y0);
        ctx.lineTo(x1 - tr, y0);
        if (tr) ctx.quadraticCurveTo(x1, y0, x1, y0 + tr); else ctx.lineTo(x1, y0);
        ctx.lineTo(x1, y1 - br);
        if (br) ctx.quadraticCurveTo(x1, y1, x1 - br, y1); else ctx.lineTo(x1, y1);
        ctx.lineTo(x0 + bl, y1);
        if (bl) ctx.quadraticCurveTo(x0, y1, x0, y1 - bl); else ctx.lineTo(x0, y1);
        ctx.lineTo(x0, y0 + tl);
        if (tl) ctx.quadraticCurveTo(x0, y0, x0 + tl, y0); else ctx.lineTo(x0, y0);
        ctx.closePath();

        // 對角斜向自然連結橋（消除斜向地形斷裂）
        if (!n && !e && inGroup(r - 1, c + 1, codes)) {
          ctx.moveTo(x + sq * 0.65, y);
          ctx.lineTo(x + sq + sq * 0.35, y - sq * 0.35);
          ctx.lineTo(x + sq + sq * 0.35, y + sq * 0.35);
          ctx.lineTo(x + sq * 0.65, y + sq * 0.35);
          ctx.closePath();
        }
        if (!s && !e && inGroup(r + 1, c + 1, codes)) {
          ctx.moveTo(x + sq * 0.65, y + sq);
          ctx.lineTo(x + sq + sq * 0.35, y + sq * 0.65);
          ctx.lineTo(x + sq + sq * 0.35, y + sq * 1.35);
          ctx.lineTo(x + sq * 0.65, y + sq);
          ctx.closePath();
        }
      }
    }
  };

  const paintTerrainBand = (codes, texCode, opts = {}) => {
    const { inset = 0.06, shadow = null, blur = 10, borderStroke = null, borderW = 3, alpha = 1.0 } = opts;
    let hasAny = false;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (inGroup(r, c, codes)) { hasAny = true; break; }
    if (!hasAny) return;

    const img = getTexture(TERRAIN_IMG[texCode] || "assets/tile-plain.jpg", onTexReady);
    ctx.save();
    ctx.globalAlpha = alpha;
    traceConnectedRegion(codes, inset);
    if (shadow) {
      ctx.shadowColor = shadow;
      ctx.shadowBlur = blur;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 3;
    }
    if (borderStroke) {
      ctx.strokeStyle = borderStroke;
      ctx.lineWidth = borderW;
      ctx.stroke();
    }
    ctx.clip();
    ctx.fillStyle = img ? makeScaledPattern(ctx, img, Math.round(sq * 1.45)) : (TERR_COLOR[texCode] || "#4d643b");
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  };

  // 分層地質融合塗抹
  paintTerrainBand(["."], ".", { inset: -0.02 });
  paintTerrainBand(["d"], "d", { inset: -0.02, borderStroke: "rgba(218,185,118,0.4)", borderW: 4 });
  paintTerrainBand(["g"], "g", { inset: 0.04, shadow: "rgba(18,28,15,0.45)" });
  paintTerrainBand(["s"], "s", { inset: 0.06, borderStroke: "rgba(235,210,145,0.5)", borderW: 4 });
  paintTerrainBand(["u"], "u", { inset: 0.08, shadow: "rgba(20,12,6,0.5)" });
  paintTerrainBand(["x"], "x", { inset: 0.08, shadow: "rgba(35,10,5,0.55)" });
  paintTerrainBand(["c", "h"], "c", { inset: 0.06, shadow: "rgba(12,8,4,0.55)", borderStroke: "rgba(210,180,125,0.45)", borderW: 2 });

  // 2. 河流湖海 + 自然沙灘岸線
  paintTerrainBand(["~", "r"], "~", {
    inset: 0.04,
    borderStroke: "rgba(230, 206, 148, 0.72)",
    borderW: Math.max(4, sq * 0.14),
    shadow: "rgba(6, 24, 42, 0.55)",
    blur: 10
  });
  paintTerrainBand(["i"], "i", { inset: 0.02, borderStroke: "rgba(180,238,255,0.55)", borderW: 3 });

  // 淺灘渡口木橋 (b, p)
  paintTerrainBand(["b", "p"], "b", { inset: 0.05, borderStroke: "rgba(240,220,165,0.6)", borderW: 2 });

  // 3. 連續 8 向道路與神聖光徑（徹底告別一顆顆圓球！）
  const drawRibbonPath = (codes, texCode, widthFrac, glowColor = null) => {
    const img = getTexture(TERRAIN_IMG[texCode], onTexReady);
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = sq * widthFrac;
    if (glowColor) {
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 14;
    } else {
      ctx.shadowColor = "rgba(25, 16, 6, 0.45)";
      ctx.shadowBlur = 5;
    }
    ctx.strokeStyle = img ? makeScaledPattern(ctx, img, Math.round(sq * 1.15)) : "#ad925b";

    const linkSet = [...codes, "c", "h", "H", "B", "F", "b", "a"];
    ctx.beginPath();
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (!inGroup(r, c, codes)) continue;
      const cx = (c + 0.5) * sq, cy = (r + 0.5) * sq;
      let linked = false;
      for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
        if (inGroup(r + dr, c + dc, linkSet)) {
          ctx.moveTo(cx, cy);
          ctx.lineTo((c + dc + 0.5) * sq, (r + dr + 0.5) * sq);
          linked = true;
        }
      }
      if (!linked) {
        ctx.moveTo(cx - sq * 0.2, cy);
        ctx.lineTo(cx + sq * 0.2, cy);
      }
    }
    ctx.stroke();
    ctx.restore();
  };

  drawRibbonPath(["=", "l"], "=", 0.44);
  drawRibbonPath(["L"], "L", 0.62, "rgba(255, 232, 130, 0.72)");

  // 4. 森林、山脈、城牆與祭壇高層地貌（含 HD-2D 南側立體投影與水岸波紋高光）
  ctx.save();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const ch = battle.terrain[r][c];
    if (ch === "m" || ch === "w" || ch === "t" || ch === "B" || ch === "c") {
      const shG = ctx.createLinearGradient(0, (r + 0.72) * sq, 0, (r + 1.24) * sq);
      shG.addColorStop(0, "rgba(8, 5, 2, 0.42)");
      shG.addColorStop(1, "rgba(8, 5, 2, 0)");
      ctx.fillStyle = shG;
      ctx.fillRect(c * sq + sq * 0.06, (r + 0.78) * sq, sq * 0.88, sq * 0.42);
    } else if (ch === "~" || ch === "r") {
      ctx.strokeStyle = "rgba(185, 240, 255, 0.28)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      const wy = (r + 0.35 + ((r + c) % 2) * 0.26) * sq;
      ctx.moveTo((c + 0.16) * sq, wy);
      ctx.quadraticCurveTo((c + 0.5) * sq, wy - 3.5, (c + 0.84) * sq, wy);
      ctx.stroke();
    }
  }
  ctx.restore();

  paintTerrainBand(["f"], "f", { inset: 0.05, shadow: "rgba(8, 22, 8, 0.68)", blur: 12 });
  paintTerrainBand(["m"], "m", { inset: 0.05, shadow: "rgba(18, 12, 6, 0.75)", blur: 12 });
  paintTerrainBand(["w"], "w", { inset: 0.05, shadow: "rgba(20, 32, 48, 0.65)", blur: 10 });
  paintTerrainBand(["t", "B"], "t", { inset: 0.06, shadow: "rgba(0, 0, 0, 0.72)", borderStroke: "rgba(235,205,135,0.5)", borderW: 2 });
  paintTerrainBand(["a", "H", "F"], "a", { inset: 0.1, shadow: "rgba(255, 220, 110, 0.8)", blur: 16, borderStroke: "rgba(255,236,155,0.75)", borderW: 2 });

  // 5. 故事主題光影與空間景深
  ctx.save();
  if (battle.id === 13) {
    const grad = ctx.createLinearGradient(0, H * 0.3, 0, H * 0.7);
    grad.addColorStop(0, "rgba(120, 225, 255, 0.25)");
    grad.addColorStop(0.5, "rgba(255, 238, 175, 0.14)");
    grad.addColorStop(1, "rgba(120, 225, 255, 0.25)");
    ctx.fillStyle = grad; ctx.fillRect(0, H * 0.35, W, H * 0.3);
  } else if ([45, 54, 87, 120].includes(battle.id)) {
    const beam = ctx.createRadialGradient(W * 0.5, H * 0.45, sq * 0.4, W * 0.5, H * 0.45, W * 0.52);
    beam.addColorStop(0, "rgba(255, 224, 130, 0.22)");
    beam.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = beam; ctx.fillRect(0, 0, W, H);
  }
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.3, W * 0.5, H * 0.5, W * 0.74);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(8,5,2,0.34)");
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // 6. 隱約且高雅的每格地理特性微標記
  ctx.save();
  ctx.font = `700 ${Math.max(9, Math.round(sq * 0.16))}px sans-serif`;
  ctx.textAlign = "right"; ctx.textBaseline = "bottom";
  const cueMap = {
    "m": ["▲", "rgba(255,235,200,0.45)"], "w": ["❄", "rgba(220,245,255,0.52)"],
    "f": ["♣", "rgba(165,240,165,0.42)"], "t": ["⛨", "rgba(255,225,160,0.50)"],
    "c": ["⌂", "rgba(255,230,175,0.44)"], "x": ["✕", "rgba(255,130,100,0.55)"],
    "s": ["✦", "rgba(120,235,255,0.50)"], "b": ["≈", "rgba(255,245,195,0.52)"]
  };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const ch = battle.terrain[r][c];
    if (cueMap[ch]) {
      ctx.fillStyle = cueMap[ch][1];
      ctx.fillText(cueMap[ch][0], (c + 1) * sq - 3, (r + 1) * sq - 2);
    }
  }
  ctx.restore();
}

/* ============ 5. 美術級迦南詳圖 & 天界星圖 Canvas 繪製（取代醜陋平塗橢圓） ============ */
function renderRegionalMapBackdrops() {
  const canImgEl = document.getElementById("canaan-bg-img");
  const celImgEl = document.getElementById("celestial-bg-img");
  if (!canImgEl && !celImgEl) return;

  const redrawMaps = renderRegionalMapBackdrops;
  const plainImg = getTexture("assets/tile-plain.jpg", redrawMaps);
  const mtnImg = getTexture("assets/tile-mtn.jpg", redrawMaps);
  const desImg = getTexture("assets/tile-desert.jpg", redrawMaps);
  const watImg = getTexture("assets/tile-water.jpg", redrawMaps);
  const forImg = getTexture("assets/tile-forest.jpg", redrawMaps);
  const glassImg = getTexture("assets/tile-glass.jpg", redrawMaps);
  const voidImg = getTexture("assets/tile-void.jpg", redrawMaps);
  const coverImg = getTexture("assets/cover-art.jpg", redrawMaps);

  // A. 繪製油畫質感迦南應許地詳圖
  if (canImgEl) {
    const cv = document.createElement("canvas");
    cv.width = 1000; cv.height = 520;
    const ctx = cv.getContext("2d");

    // 羊皮底與草原基調
    if (plainImg) ctx.fillStyle = makeScaledPattern(ctx, plainImg, 140);
    else ctx.fillStyle = "#5a633c";
    ctx.fillRect(0, 0, 1000, 520);

    // 南部猶大曠野與尼革夫沙丘漸層
    if (desImg) {
      ctx.save();
      const g = ctx.createLinearGradient(0, 320, 0, 520);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, "rgba(0,0,0,0.95)");
      ctx.beginPath(); ctx.rect(0, 310, 1000, 210); ctx.clip();
      ctx.globalAlpha = 0.78;
      ctx.fillStyle = makeScaledPattern(ctx, desImg, 150);
      ctx.fillRect(0, 310, 1000, 210);
      ctx.restore();
    }

    // 中部猶大與撒瑪利亞山脊 + 北部加利利森林
    if (mtnImg) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(350, 95); ctx.bezierCurveTo(470, 80, 505, 195, 495, 310);
      ctx.bezierCurveTo(480, 415, 430, 470, 355, 485);
      ctx.bezierCurveTo(320, 360, 325, 220, 350, 95);
      ctx.closePath();
      ctx.shadowColor = "rgba(18,12,6,0.75)"; ctx.shadowBlur = 18;
      ctx.clip();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = makeScaledPattern(ctx, mtnImg, 120);
      ctx.fillRect(300, 60, 250, 450);
      ctx.restore();
    }
    if (forImg) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(420, 120, 110, 62, -0.2, 0, Math.PI * 2);
      ctx.ellipse(735, 210, 125, 95, 0.3, 0, Math.PI * 2);
      ctx.shadowColor = "rgba(10,24,10,0.65)"; ctx.shadowBlur = 15;
      ctx.clip();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = makeScaledPattern(ctx, forImg, 120);
      ctx.fillRect(280, 30, 620, 320);
      ctx.restore();
    }

    // 地中海與加利利海/約旦河/死海自然蜿蜒海岸（使用 tile-water.jpg 油畫波濤＋沙灘海岸）
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(325, 0);
    ctx.bezierCurveTo(305, 95, 285, 165, 265, 225);
    ctx.bezierCurveTo(245, 315, 210, 415, 130, 520);
    ctx.lineTo(0, 520); ctx.closePath();
    ctx.shadowColor = "rgba(235, 210, 148, 0.85)"; ctx.shadowBlur = 14;
    ctx.strokeStyle = "#dfc382"; ctx.lineWidth = 5; ctx.stroke();
    ctx.clip();
    ctx.fillStyle = watImg ? makeScaledPattern(ctx, watImg, 140) : "#144266";
    ctx.fillRect(0, 0, 340, 520);
    ctx.restore();

    // 加利利海、約旦河與死海自然形態（非呆板橢圓！）
    ctx.save();
    ctx.beginPath();
    // 加利利海梨形海岸
    ctx.moveTo(562, 74); ctx.bezierCurveTo(592, 78, 595, 138, 560, 158);
    ctx.bezierCurveTo(532, 145, 534, 82, 562, 74);
    ctx.closePath();
    // 死海狹長峽谷海岸
    ctx.moveTo(564, 348); ctx.bezierCurveTo(590, 355, 595, 445, 568, 482);
    ctx.bezierCurveTo(538, 470, 540, 365, 564, 348);
    ctx.closePath();
    ctx.strokeStyle = "#d9bd7e"; ctx.lineWidth = 4; ctx.stroke();
    ctx.clip();
    ctx.fillStyle = watImg ? makeScaledPattern(ctx, watImg, 110) : "#17547a";
    ctx.fillRect(520, 65, 90, 430);
    ctx.restore();

    // 蜿蜒約旦河
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(560, 156);
    ctx.bezierCurveTo(548, 200, 578, 240, 556, 285);
    ctx.bezierCurveTo(542, 315, 572, 330, 564, 352);
    ctx.strokeStyle = "rgba(65, 165, 212, 0.88)"; ctx.lineWidth = 6.5; ctx.lineCap = "round"; ctx.stroke();
    ctx.strokeStyle = "rgba(180, 238, 255, 0.45)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();

    // 古羊皮暗角與典雅邊框
    const vig = ctx.createRadialGradient(500, 260, 220, 500, 260, 560);
    vig.addColorStop(0, "rgba(255,240,200,0.06)");
    vig.addColorStop(1, "rgba(10,7,4,0.48)");
    ctx.fillStyle = vig; ctx.fillRect(0, 0, 1000, 520);
    canImgEl.setAttribute("href", cv.toDataURL("image/jpeg", 0.9));
  }

  // B. 繪製天界與太初靈域星圖 Canvas（融合 cover-art + 玻璃海 + 深淵星空 + 星盤環）
  if (celImgEl) {
    const cv = document.createElement("canvas");
    cv.width = 1000; cv.height = 520;
    const ctx = cv.getContext("2d");

    if (voidImg) ctx.fillStyle = makeScaledPattern(ctx, voidImg, 180);
    else ctx.fillStyle = "#080b20";
    ctx.fillRect(0, 0, 1000, 520);

    if (coverImg) {
      ctx.save();
      ctx.globalAlpha = 0.48;
      ctx.drawImage(coverImg, 0, 0, 1000, 520);
      ctx.restore();
    }
    if (glassImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(500, 260, 155, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalAlpha = 0.36;
      ctx.fillStyle = makeScaledPattern(ctx, glassImg, 130);
      ctx.fillRect(340, 100, 320, 320);
      ctx.restore();
    }

    const aura = ctx.createRadialGradient(500, 260, 20, 500, 260, 360);
    aura.addColorStop(0, "rgba(255, 232, 150, 0.32)");
    aura.addColorStop(0.45, "rgba(104, 216, 245, 0.14)");
    aura.addColorStop(1, "rgba(5, 7, 18, 0.65)");
    ctx.fillStyle = aura; ctx.fillRect(0, 0, 1000, 520);

    celImgEl.setAttribute("href", cv.toDataURL("image/jpeg", 0.9));
  }
}

/* ============ 6. 天堂建造模式 7×7 新耶路撒冷聖城畫布 ============ */
let _activeHeavenParams = null;
function _redrawActiveHeaven() {
  if (_activeHeavenParams && _activeHeavenParams.canvas) {
    paintHeavenBuilderCanvas(_activeHeavenParams.canvas, _activeHeavenParams.gridData, _activeHeavenParams.selectedSlot, _activeHeavenParams.animPhase || 0);
  }
}

function computeHeavenSynergies(gridData) {
  const links = [];
  let bonusRegen = 0, bonusFaith = 0, bonusDefPct = 0;
  const N = 7;
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const cell = gridData?.[r]?.[c];
    if (!cell) continue;
    // 1. 生命樹鄰接生命水河道 (Col 3 或相鄰 river_life) -> 回復加成 +50% (+3 regen/link)
    if (cell.id === "tree_life") {
      if (Math.abs(c - 3) === 1) {
        links.push({ r1: r, c1: c, r2: r, c2: 3, color: "#72f59a", kind: "river_tree" });
        bonusRegen += 3 * (cell.lv || 1);
      }
      for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < N && nc >= 0 && nc < N && gridData[nr][nc]?.id === "river_life") {
          links.push({ r1: r, c1: c, r2: nr, c2: nc, color: "#68d8f5", kind: "river_tree" });
          bonusRegen += 2 * (cell.lv || 1);
        }
      }
    }
    // 2. 庇哩亞書院鄰接七金燈台 -> 光明書苑 (+1 起始信心)
    if (cell.id === "berea_academy") {
      for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < N && nc >= 0 && nc < N && gridData[nr][nc]?.id === "lampstand") {
          links.push({ r1: r, c1: c, r2: nr, c2: nc, color: "#ffe688", kind: "light_study" });
          bonusFaith += 1;
        }
      }
    }
    // 3. 十二寶石城牆鄰接珍珠城門或其他寶石城牆 -> 聖城連綿光帶 (+3% DEF)
    if (cell.id === "jewel_wall") {
      for (const [dr, dc] of [[0,1],[1,0]]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < N && nc >= 0 && nc < N && ["jewel_wall","pearl_gate"].includes(gridData[nr][nc]?.id)) {
          links.push({ r1: r, c1: c, r2: nr, c2: nc, color: "#d7b4ff", kind: "wall_ring" });
          bonusDefPct += 0.03;
        }
      }
    }
  }
  return { links, bonusRegen, bonusFaith, bonusDefPct };
}

function paintHeavenBuilderCanvas(canvas, gridData, selectedSlot, animPhase = 0) {
  if (!canvas) return;
  _activeHeavenParams = { canvas, gridData, selectedSlot, animPhase };
  const N = 7;
  const sq = Math.floor(canvas.width / N);
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const redraw = _redrawActiveHeaven;

  const glassImg = getTexture("assets/tile-glass.jpg", redraw);
  const lightImg = getTexture("assets/tile-light.jpg", redraw);
  const waterImg = getTexture("assets/tile-water.jpg", redraw);

  // 水晶玻璃海與精金聖城基底
  if (glassImg) ctx.fillStyle = makeScaledPattern(ctx, glassImg, Math.round(sq * 1.4));
  else ctx.fillStyle = "#1a3c5c";
  ctx.fillRect(0, 0, W, H);

  // 聖城十字精金街道與中央生命水河
  ctx.save();
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = lightImg ? makeScaledPattern(ctx, lightImg, Math.round(sq * 1.2)) : "#dfbe60";
  ctx.fillRect(0, 3 * sq, W, sq);
  ctx.fillRect(3 * sq, 0, sq, H);
  ctx.restore();

  // 中央流動生命水河道 (Column 3 vertical shimmer)
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = waterImg ? makeScaledPattern(ctx, waterImg, sq) : "#3aa3d8";
  ctx.fillRect(3 * sq + sq * 0.25, 0, sq * 0.5, H);
  ctx.restore();

  // 柔和金色格線與十二寶石外框光暈
  ctx.strokeStyle = "rgba(255, 232, 150, 0.28)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= N; i++) {
    ctx.beginPath(); ctx.moveTo(i * sq, 0); ctx.lineTo(i * sq, H); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * sq); ctx.lineTo(W, i * sq); ctx.stroke();
  }

  // 繪製已建造聖城建築
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const cell = gridData[r]?.[c];
    if (cell) {
      const bDef = HEAVEN_BUILDINGS.find(x => x.id === cell.id);
      if (bDef) {
        const bImg = getTexture(bDef.tileBg, redraw);
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(c * sq + 4, r * sq + 4, sq - 8, sq - 8, 8);
        ctx.clip();
        if (bImg) ctx.drawImage(bImg, c * sq + 4, r * sq + 4, sq - 8, sq - 8);
        ctx.restore();

        ctx.strokeStyle = "#ffe688";
        ctx.lineWidth = 2;
        ctx.strokeRect(c * sq + 4, r * sq + 4, sq - 8, sq - 8);

        ctx.font = `${Math.round(sq * 0.42)}px sans-serif`;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(bDef.icon, (c + 0.5) * sq, (r + 0.46) * sq);

        ctx.fillStyle = "rgba(18,12,4,0.86)";
        ctx.fillRect(c * sq + 8, (r + 1) * sq - 18, sq - 16, 13);
        ctx.fillStyle = "#ffe699";
        ctx.font = "bold 9.5px sans-serif";
        ctx.fillText(`Lv.${cell.lv}`, (c + 0.5) * sq, (r + 1) * sq - 11);
      }
    }
    if (selectedSlot && selectedSlot.r === r && selectedSlot.c === c) {
      ctx.strokeStyle = "#68d8f5";
      ctx.lineWidth = 3;
      ctx.strokeRect(c * sq + 2, r * sq + 2, sq - 4, sq - 4);
    }
  }

  // 相鄰建築連動發光連線 (Adjacency Synergy Links)
  const syn = computeHeavenSynergies(gridData);
  ctx.save();
  for (const lk of syn.links) {
    ctx.strokeStyle = lk.color;
    ctx.lineWidth = 3.2;
    ctx.shadowColor = lk.color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo((lk.c1 + 0.5) * sq, (lk.r1 + 0.5) * sq);
    ctx.lineTo((lk.c2 + 0.5) * sq, (lk.r2 + 0.5) * sq);
    ctx.stroke();
  }
  // 精金大道上緩緩漫步的聖徒／天使光點
  const walkers = [
    { x: ((animPhase * 28) % W), y: 3.5 * sq, col: "#fff4b8" },
    { x: W - ((animPhase * 22 + 120) % W), y: 3.5 * sq, col: "#b4ecff" },
    { x: 3.5 * sq, y: ((animPhase * 24 + 60) % H), col: "#ffe688" }
  ];
  for (const wk of walkers) {
    ctx.fillStyle = wk.col;
    ctx.shadowColor = wk.col;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(wk.x, wk.y, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/* ============ 7. 肖像與雷達圖工具 ============ */
function bossPortraitForBattle(battle) {
  if (!battle) return "assets/boss-goliath.jpg";
  const txt = `${battle.foeZh || ""} ${battle.foeEn || ""}`;
  if (/法老|埃及|Pharaoh|Egypt/i.test(txt)) return "assets/boss-pharaoh.jpg";
  if (/尼布甲尼撒|巴比倫|亞述|王|King|Nebuchadnezzar|Herod|希律|亞捫|亞摩利|亞蘭|西拿基立|哈曼/i.test(txt)) return "assets/boss-nebuchadnezzar.jpg";
  if (/龍|蛇|撒但|群鬼|混沌|海|Dragon|Serpent|Tempter|Hades|Death|Legion|Darkness/i.test(txt)) return "assets/boss-dragon.jpg";
  return "assets/boss-goliath.jpg";
}

function pieceArtworkHtml(type, heroId = null, side = "player", battle = null) {
  if (heroId && BIBLICAL_HEROES[heroId]?.portraitImg) {
    return `<img src="${BIBLICAL_HEROES[heroId].portraitImg}" class="unit-art-img" alt="${type}" loading="lazy">`;
  }
  if (side === "ai" && PIECE_DEFS[type]?.isKing && battle) {
    return `<img src="${bossPortraitForBattle(battle)}" class="unit-art-img" alt="boss" loading="lazy">`;
  }
  const src = UNIT_IMG[type] || "assets/unit-infantry.jpg";
  const extraClass = (side === "ai") ? "boss-tint" : "";
  return `<img src="${src}" class="unit-art-img ${extraClass}" alt="${type}" loading="lazy">`;
}

function pieceIcon(type, cls) {
  const src = UNIT_IMG[type] || "assets/unit-infantry.jpg";
  return `<img src="${src}" class="picon-img ${cls || ""}" alt="${type}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
}

function terrainTileStyle(ch) {
  const img = TERRAIN_IMG[ch] || "assets/tile-plain.jpg";
  return `background-image:url('${img}');background-size:cover;background-position:center;`;
}

function terrainTileSvg(ch) {
  if (ch === "H") return `<div class="terr-badge-overlay sanctum">⛺</div>`;
  if (ch === "B") return `<div class="terr-badge-overlay fortress">🏯</div>`;
  if (ch === "F") return `<div class="terr-badge-overlay flag">📜</div>`;
  if (ch === "a") return `<div class="terr-badge-overlay altar">🔥</div>`;
  return "";
}

function renderRadarSvg(stats) {
  const vals = [stats.ldr || 80, stats.war || 80, stats.int || 80, stats.fai || 80, stats.cha || 80];
  const labels = ["統御", "勇武", "謀略", "信心", "感召"];
  const cx = 68, cy = 62, maxR = 40;
  const pt = (idx, r) => {
    const ang = -Math.PI / 2 + (idx * 2 * Math.PI) / 5;
    return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
  };
  let web = "";
  for (const frac of [0.33, 0.66, 1.0]) {
    const pts = [0,1,2,3,4].map(i => pt(i, maxR * frac).join(",")).join(" ");
    web += `<polygon points="${pts}" fill="none" stroke="rgba(229,190,102,0.28)" stroke-width="1"/>`;
  }
  const axes = [0,1,2,3,4].map(i => {
    const [x, y] = pt(i, maxR);
    return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(229,190,102,0.28)" stroke-width="1"/>`;
  }).join("");
  const polyPts = vals.map((v, i) => pt(i, (Math.min(100, v) / 100) * maxR).join(",")).join(" ");
  const lbls = [0,1,2,3,4].map(i => {
    const [x, y] = pt(i, maxR + 13);
    return `<text x="${x}" y="${y + 3}" text-anchor="middle" fill="#ffe699" font-size="9.5" font-weight="700">${labels[i]}</text>`;
  }).join("");
  return `<svg viewBox="0 0 136 126" class="rtk-radar-svg">${web}${axes}<polygon points="${polyPts}" fill="rgba(104, 216, 245, 0.36)" stroke="#68d8f5" stroke-width="1.8"/>${lbls}</svg>`;
}

function heroPortraitHtml(heroId, side = "player", battle = null) {
  if (side === "ai") return `<img src="${bossPortraitForBattle(battle)}" alt="Adversary" style="width:100%;height:100%;object-fit:cover">`;
  const h = BIBLICAL_HEROES[heroId];
  if (h && h.portraitImg) return `<img src="${h.portraitImg}" alt="${h.enName}" style="width:100%;height:100%;object-fit:cover">`;
  const fallbackUnit = {
    yahweh: "assets/unit-bomber.jpg", adam: "assets/unit-partisan.jpg", noah: "assets/unit-flagship.jpg",
    abraham: "assets/unit-hq.jpg", jacob: "assets/unit-fighter.jpg", joseph: "assets/unit-katyusha.jpg",
    caleb: "assets/unit-tank.jpg", deborah: "assets/unit-armoredtrain.jpg", gideon: "assets/unit-commando.jpg",
    jephthah: "assets/unit-td.jpg", samson: "assets/unit-td.jpg", ruth: "assets/unit-transport.jpg",
    samuel: "assets/unit-mortar.jpg", jonathan: "assets/unit-partisan.jpg", solomon: "assets/unit-hq.jpg",
    elisha: "assets/unit-armoredtrain.jpg", jehoshaphat: "assets/unit-katyusha.jpg", hezekiah: "assets/unit-fighter.jpg",
    isaiah: "assets/unit-kamikaze.jpg", jeremiah: "assets/unit-mortar.jpg", ezekiel: "assets/unit-kamikaze.jpg",
    jonah: "assets/unit-sub.jpg", ezra: "assets/unit-mortar.jpg", nehemiah: "assets/unit-engineer.jpg",
    malachi: "assets/unit-bomber.jpg", jesus: "assets/unit-kamikaze.jpg", johnbaptist: "assets/unit-partisan.jpg",
    stephen: "assets/unit-fighter.jpg", philip: "assets/unit-fighter.jpg", john: "assets/unit-kamikaze.jpg"
  }[heroId];
  return `<img src="${fallbackUnit || "assets/unit-hq.jpg"}" alt="${heroId}" style="width:100%;height:100%;object-fit:cover">`;
}
