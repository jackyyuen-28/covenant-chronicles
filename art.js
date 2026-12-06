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

/* ============ 3. 貼圖預載與連續無縫油畫戰場繪製引擎 ============ */
const TEX_CACHE = new Map();
const PAT_CACHE = new Map();
let _redrawRaf = null;
let _latestRedrawTarget = null;

function scheduleBattlefieldRedraw(canvas, battle, sq) {
  _latestRedrawTarget = { canvas, battle, sq };
  if (_redrawRaf) return;
  _redrawRaf = requestAnimationFrame(() => {
    _redrawRaf = null;
    const tgt = _latestRedrawTarget;
    _latestRedrawTarget = null;
    if (tgt) paintContinuousBattlefield(tgt.canvas, tgt.battle, tgt.sq);
  });
}

function getTexture(src, onReady) {
  let entry = TEX_CACHE.get(src);
  if (entry) {
    if (entry.loaded) return entry.img;
    if (onReady) entry.waiting = true;
    return null;
  }
  const img = new Image();
  entry = { img, loaded: false, waiting: !!onReady };
  TEX_CACHE.set(src, entry);
  img.onload = () => {
    entry.loaded = true;
    if (entry.waiting && _latestRedrawTarget) {
      entry.waiting = false;
      scheduleBattlefieldRedraw(_latestRedrawTarget.canvas, _latestRedrawTarget.battle, _latestRedrawTarget.sq);
    }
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
    const octx = off.getContext("2d");
    octx.drawImage(img, 0, 0, size, size);
    PAT_CACHE.set(key, off);
  }
  return ctx.createPattern(off, "repeat");
}

function paintContinuousBattlefield(canvas, battle, sq) {
  if (!canvas || !battle) return;
  _latestRedrawTarget = { canvas, battle, sq };
  const rows = battle.rows, cols = battle.cols;
  const W = Math.max(1, cols * sq), H = Math.max(1, rows * sq);
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext("2d");
  const redraw = true;

  // 1. 故事主題連續底層地貌（將整張地圖視為同一幅連貫風景畫）
  let baseCode = ".";
  if (battle.theme === "theme-bible-cosmos") baseCode = "v";
  else if (battle.theme === "theme-bible-sinai" || battle.theme === "theme-bible-egypt") baseCode = "d";
  else if (battle.theme === "theme-bible-flood" || battle.theme === "theme-bible-galilee") baseCode = "~";
  else if (battle.theme === "theme-bible-newjerusalem") baseCode = "i";

  const baseImg = getTexture(TERRAIN_IMG[baseCode], redraw);
  if (baseImg) {
    ctx.fillStyle = makeScaledPattern(ctx, baseImg, Math.round(sq * 1.45));
    ctx.fillRect(0, 0, W, H);
  } else {
    ctx.fillStyle = TERR_COLOR[baseCode] || "#4d643b";
    ctx.fillRect(0, 0, W, H);
  }

  const at = (r, c) => (r >= 0 && r < rows && c >= 0 && c < cols) ? battle.terrain[r][c] : null;

  // 有機羽化筆刷：以交疊圓角多邊形與柔和陰影將同類地形融合為連續地塊
  const paintOrganicLayer = (codes, opts = {}) => {
    const { radiusScale = 0.72, shadowColor = null, shadowBlur = 8, shoreGlow = null, connectAdjacent = true } = opts;
    const cells = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (codes.includes(battle.terrain[r][c])) cells.push([r, c, battle.terrain[r][c]]);
    }
    if (!cells.length) return;

    // 先繪製柔和海岸線或地形外圍過渡陰影
    if (shoreGlow || shadowColor) {
      ctx.save();
      ctx.beginPath();
      for (const [r, c] of cells) {
        const cx = (c + 0.5) * sq, cy = (r + 0.5) * sq;
        const rad = sq * (radiusScale + 0.08);
        ctx.moveTo(cx + rad, cy);
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      }
      if (shoreGlow) {
        ctx.fillStyle = shoreGlow;
        ctx.fill();
      }
      if (shadowColor) {
        ctx.shadowColor = shadowColor;
        ctx.shadowBlur = shadowBlur;
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        ctx.fill();
      }
      ctx.restore();
    }

    // 分地形填塗無縫 AI 油畫紋理，並沿相鄰同類方格平滑連接消除接縫
    const byCode = new Map();
    for (const [r, c, ch] of cells) {
      if (!byCode.has(ch)) byCode.set(ch, []);
      byCode.get(ch).push([r, c]);
    }

    for (const [ch, list] of byCode) {
      const img = getTexture(TERRAIN_IMG[ch] || "assets/tile-plain.jpg", redraw);
      ctx.save();
      ctx.beginPath();
      for (const [r, c] of list) {
        const cx = (c + 0.5) * sq, cy = (r + 0.5) * sq;
        const jitter = (((battle.id * 13 + r * 7 + c * 11) % 7) - 3) * (sq * 0.02);
        const rad = sq * radiusScale + jitter;
        ctx.moveTo(cx + rad, cy);
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        if (connectAdjacent) {
          if (codes.includes(at(r, c + 1))) ctx.rect(cx, cy - sq * 0.44, sq, sq * 0.88);
          if (codes.includes(at(r + 1, c))) ctx.rect(cx - sq * 0.44, cy, sq * 0.88, sq);
        }
      }
      ctx.clip();
      if (img) {
        ctx.fillStyle = makeScaledPattern(ctx, img, Math.round(sq * 1.35));
      } else {
        ctx.fillStyle = TERR_COLOR[ch] || "#4d643b";
      }
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  };

  // 分層地質繪製順序（低地 -> 道路 -> 城鎮廢墟 -> 河流湖海 -> 淺灘橋樑 -> 森林 -> 高山 -> 城牆 -> 聖火聖光）
  paintOrganicLayer([".", "d", "s", "g"], { radiusScale: 0.78, shadowColor: "rgba(0,0,0,0.18)", shadowBlur: 6 });
  paintOrganicLayer(["u", "x"], { radiusScale: 0.68, shadowColor: "rgba(25,10,5,0.4)", shadowBlur: 8 });
  paintOrganicLayer(["c", "h"], { radiusScale: 0.66, shadowColor: "rgba(0,0,0,0.38)", shadowBlur: 8 });

  // 連續道路網路（平滑圓角連結相鄰道路與城鎮）
  ctx.save();
  const roadImg = getTexture(TERRAIN_IMG["="], redraw);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = sq * 0.42;
  ctx.strokeStyle = roadImg ? makeScaledPattern(ctx, roadImg, Math.round(sq * 1.1)) : "#ad925b";
  ctx.shadowColor = "rgba(30,20,10,0.45)";
  ctx.shadowBlur = 5;
  ctx.beginPath();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (battle.terrain[r][c] === "=" || battle.terrain[r][c] === "l") {
      const cx = (c + 0.5) * sq, cy = (r + 0.5) * sq;
      ctx.moveTo(cx - 1, cy); ctx.lineTo(cx + 1, cy);
      for (const [dr, dc] of [[0,1],[1,0]]) {
        const nb = at(r + dr, c + dc);
        if (nb && ["=","l","c","h","H","B","F","b","a"].includes(nb)) {
          ctx.moveTo(cx, cy);
          ctx.lineTo((c + dc + 0.5) * sq, (r + dr + 0.5) * sq);
        }
      }
    }
  }
  ctx.stroke();
  ctx.restore();

  // 連續水流與沙岸過渡
  paintOrganicLayer(["~", "r", "i"], {
    radiusScale: 0.72,
    shoreGlow: "rgba(222, 198, 138, 0.58)",
    shadowColor: "rgba(8, 30, 52, 0.5)",
    shadowBlur: 10
  });

  // 淺灘與木橋 (b, p)
  paintOrganicLayer(["b", "p"], { radiusScale: 0.65, shadowColor: "rgba(0,0,0,0.3)", shadowBlur: 5 });

  // 連續橄欖密林 (f)
  paintOrganicLayer(["f"], { radiusScale: 0.70, shadowColor: "rgba(10,24,10,0.65)", shadowBlur: 10 });

  // 連續高山峻嶺 (m, w)
  paintOrganicLayer(["m", "w"], { radiusScale: 0.72, shadowColor: "rgba(15,12,8,0.7)", shadowBlur: 10 });

  // 連續城垛牆壁與要塞 (t, B)
  paintOrganicLayer(["t", "B"], { radiusScale: 0.62, shadowColor: "rgba(0,0,0,0.65)", shadowBlur: 8 });

  // 神聖光點、祭壇與會幕 (a, H, F, L)
  paintOrganicLayer(["L", "a", "H", "F"], { radiusScale: 0.64, shadowColor: "rgba(255,220,110,0.65)", shadowBlur: 14 });

  // 2. 故事專屬風景光影與敘事氛圍疊加（體現該聖經故事）
  ctx.save();
  if (battle.id === 13) {
    // 紅海分水：中央乾地發出神聖微光，兩側海牆白色浪花泡沫
    const grad = ctx.createLinearGradient(0, H * 0.3, 0, H * 0.7);
    grad.addColorStop(0, "rgba(140, 235, 255, 0.28)");
    grad.addColorStop(0.5, "rgba(255, 238, 175, 0.16)");
    grad.addColorStop(1, "rgba(140, 235, 255, 0.28)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, H * 0.35, W, H * 0.3);
  } else if (battle.id === 45 || battle.id === 54 || battle.id === 87) {
    // 迦密山/烈火窯/各各他：戲劇性聖光/天火光柱從上方投射至中央
    const beam = ctx.createRadialGradient(W * 0.5, H * 0.45, sq * 0.4, W * 0.5, H * 0.45, W * 0.52);
    beam.addColorStop(0, "rgba(255, 215, 110, 0.24)");
    beam.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, W, H);
  } else if (battle.id === 69 || battle.id === 74 || battle.id === 111) {
    // 海上風暴：斜向銀藍月光與浪尖反光
    const moon = ctx.createLinearGradient(0, 0, W, H);
    moon.addColorStop(0, "rgba(120, 200, 255, 0.18)");
    moon.addColorStop(0.5, "rgba(255, 255, 255, 0.04)");
    moon.addColorStop(1, "rgba(10, 25, 45, 0.28)");
    ctx.fillStyle = moon;
    ctx.fillRect(0, 0, W, H);
  } else {
    // 柔和暗角 (Vignette) 提升三國志8電影感景深
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.28, W * 0.5, H * 0.5, W * 0.72);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(8,5,2,0.34)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();

  // 3. 隱約且不破壞連續畫面的每格地理特性微標記 (Micro Cartographic Cues)
  ctx.save();
  ctx.font = `700 ${Math.max(9, Math.round(sq * 0.17))}px sans-serif`;
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";
  const cueMap = {
    "m": ["▲", "rgba(255,235,200,0.42)"],
    "w": ["❄", "rgba(220,245,255,0.5)"],
    "f": ["♣", "rgba(165,240,165,0.40)"],
    "t": ["⛨", "rgba(255,225,160,0.48)"],
    "c": ["⌂", "rgba(255,230,175,0.42)"],
    "x": ["✕", "rgba(255,130,100,0.55)"],
    "s": ["✦", "rgba(120,235,255,0.50)"],
    "b": ["≈", "rgba(255,245,195,0.50)"]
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

/* ============ 4. 三國志8 五維雷達圖 (Pentagon Radar Chart SVG) ============ */
function renderRadarSvg(stats) {
  const vals = [stats.ldr || 80, stats.war || 80, stats.int || 80, stats.fai || 80, stats.cha || 80];
  const labels = ["統率", "武力", "智力", "信仰", "魅力"];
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

  return `<svg viewBox="0 0 136 126" class="rtk-radar-svg">
    ${web}${axes}
    <polygon points="${polyPts}" fill="rgba(104, 216, 245, 0.36)" stroke="#68d8f5" stroke-width="1.8"/>
    ${lbls}
  </svg>`;
}

/* ============ 5. 38位領袖與敵帥專屬肖像渲染 ============ */
function heroPortraitHtml(heroId, side = "player", battle = null) {
  if (side === "ai") {
    return `<img src="${bossPortraitForBattle(battle)}" alt="Adversary" style="width:100%;height:100%;object-fit:cover">`;
  }
  const h = BIBLICAL_HEROES[heroId];
  if (h && h.portraitImg) {
    return `<img src="${h.portraitImg}" alt="${h.enName}" style="width:100%;height:100%;object-fit:cover">`;
  }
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
