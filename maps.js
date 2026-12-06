"use strict";

/* ============ 120 關專屬地形、聖史陣型與 RTK8 關卡建造系統 ============ */
function P(type, r, c, heroId) { return { type, r, c, heroId }; }

const SIGNATURE_MAPS = {
  // #1 太初神說要有光 (Chaos & Light)
  1: {
    rows: 8, cols: 8,
    fZh: "太初真光分開混沌陣", fEn: "Primeval Light Dividing Chaos",
    t: [
      "vv~BB~vv",
      "v~vvvv~v",
      "~vvmmvv~",
      "~vL~~Lv~",
      "~LLaaLL~",
      "~~L~~L~~",
      "v~LLLL~v",
      "vv~HH~vv"
    ],
    p: [P("hq",7,3,"yahweh"), P("bomber",6,2), P("bomber",6,5), P("kamikaze",5,2), P("fighter",5,5), P("fighter",6,3), P("fighter",6,4)],
    a: [P("hq",0,4), P("kamikaze",1,1), P("kamikaze",1,6), P("bomber",0,2), P("fighter",2,1), P("fighter",2,6), P("sub",3,3)]
  },
  // #2 伊甸四河
  2: {
    rows: 8, cols: 8,
    fZh: "伊甸四河生命樹守望陣", fEn: "Eden Four-River Sanctuary",
    t: [
      "ff.BB.ff",
      "f~x..x~f",
      ".~f..f~.",
      "~~~fa~~~",
      ".~faaf~.",
      "f~....~f",
      "ff.HH.ff",
      "~~~..~~~"
    ],
    p: [P("hq",6,3,"adam"), P("td",6,4), P("kamikaze",5,2), P("commando",5,5), P("mortar",4,3), P("infantry",5,3), P("infantry",5,4)],
    a: [P("hq",0,4), P("td",1,2), P("commando",1,5), P("partisan",2,1), P("partisan",2,6), P("infantry",2,3), P("infantry",2,4)]
  },
  // #3 挪亞方舟
  3: {
    rows: 8, cols: 9,
    fZh: "亞拉臘山汪洋方舟陣", fEn: "Ark on Ararat Deluge",
    t: [
      "bbppFFpbb",
      "~~r~~~r~~",
      "~~~m~m~~~",
      "~r~~~~~r~",
      "~~~~r~~~~",
      "~~r~~~~r~",
      "~~~~~~~~~",
      "~~bbHHb~~"
    ],
    p: [P("flagship",7,4,"noah"), P("transport",7,3), P("transport",7,5), P("battleship",6,2), P("carrier",6,6), P("cruiser",6,3), P("destroyer",6,5)],
    a: [P("flagship",0,4), P("battleship",1,2), P("cruiser",1,6), P("destroyer",2,1), P("destroyer",2,7), P("sub",3,3), P("sub",3,5)]
  },
  // #13 伸杖分紅海 (9x10 西岸向東岸橫渡)
  13: {
    rows: 9, cols: 10,
    fZh: "大東風分紅海乾地走廊", fEn: "Parted Red Sea Corridor",
    t: [
      "dd~~r~~~FF",
      "d.~~~r~~~.",
      "d.~~~~~~~.",
      "d.~~bb~~~.",
      "H~bbbbbb~B",
      "d.~~bb~~~.",
      "d.~~~r~~~a",
      "d.~~~~~~~.",
      "dd~~r~~~FF"
    ],
    pDir: [0, 1], aDir: [0, -1], targetEdge: "east",
    p: [P("hq",4,0,"moses"), P("bomber",3,1), P("td",5,1), P("tank",2,1), P("katyusha",6,1), P("commando",3,2), P("infantry",4,2), P("infantry",5,2), P("fighter",1,1)],
    a: [P("hq",4,9), P("armoredtrain",3,8), P("armoredtrain",5,8), P("tank",2,8), P("tank",6,8), P("artillery",1,8), P("artillery",7,8), P("commando",4,7), P("sub",1,5)]
  },
  // #22 耶利哥雙重城牆 (9x9 外圍合圍攻城)
  22: {
    rows: 9, cols: 9,
    fZh: "耶利哥雙層堅牆七日繞城陣", fEn: "Jericho Concentric Double Walls",
    t: [
      "m..t.t..m",
      ".ttttttt.",
      ".tuFFBut.",
      ".tucccut.",
      ".tt...tt.",
      "..a...a..",
      "f.......f",
      "c..===..c",
      "...lHl..."
    ],
    p: [P("hq",8,4,"joshua"), P("katyusha",8,2), P("katyusha",8,6), P("td",7,3), P("tank",7,5), P("engineer",6,3), P("engineer",6,5), P("commando",5,0), P("commando",5,8), P("mortar",7,4)],
    a: [P("hq",2,5), P("td",2,4), P("tank",3,2), P("tank",3,6), P("artillery",2,2), P("artillery",2,6), P("commando",3,4), P("infantry",4,3), P("infantry",4,5)]
  },
  // #31 基甸三百勇士夜襲
  31: {
    rows: 9, cols: 9,
    fZh: "哈律泉火把角號三面夜襲陣", fEn: "Gideon's 300 Night Raid",
    t: [
      "mm..BB..m",
      "m.ccccccm",
      "f.txxxxtf",
      "f..g..g.f",
      "m.......m",
      "m..aa...m",
      ".f.....f.",
      "..s...s..",
      "...sHs..."
    ],
    p: [P("hq",8,4,"gideon"), P("commando",4,0), P("commando",4,8), P("commando",5,1), P("commando",5,7), P("partisan",6,2), P("partisan",6,6), P("td",7,3), P("katyusha",7,5)],
    a: [P("hq",0,4), P("td",0,5), P("tank",1,2), P("tank",1,6), P("artillery",1,3), P("artillery",1,5), P("commando",2,1), P("commando",2,7), P("infantry",3,4)]
  },
  // #38 大衛 vs 歌利亞 (以拉谷雙山夾溪)
  38: {
    rows: 9, cols: 9,
    fZh: "以拉谷溪石對決巨人歌利亞陣", fEn: "Valley of Elah: David vs Goliath",
    t: [
      "mm..BB..m",
      "m.cc==ccm",
      "m..tttt.m",
      "f.......f",
      "~~~bbb~~~",
      "f..===..f",
      "m..a.a..m",
      "m.c===c.m",
      "mm..HH..m"
    ],
    p: [P("hq",8,4,"david"), P("artillery",6,3), P("artillery",6,5), P("td",7,4), P("tank",7,2), P("commando",6,1), P("commando",6,7), P("infantry",5,4), P("mortar",7,6)],
    a: [P("hq",0,4), P("td",2,4), P("tank",2,3), P("tank",2,5), P("armoredtrain",1,2), P("artillery",1,6), P("commando",3,2), P("commando",3,6), P("infantry",3,4)]
  },
  // #45 迦密山天火
  45: {
    rows: 9, cols: 9,
    fZh: "迦密山築壇倒水天火陣", fEn: "Mt. Carmel Altar & Fire",
    t: [
      "~~..BB.~~",
      "~g.ccccg~",
      ".g.uuuu.g",
      "m..aaaa.m",
      "mm.mmmm.m",
      "m..====.m",
      ".f..aa..f",
      "c.......c",
      "..mmHmm.."
    ],
    p: [P("hq",8,4,"elijah"), P("kamikaze",6,3), P("bomber",6,5), P("mortar",7,2), P("mortar",7,6), P("td",7,4), P("tank",6,2), P("infantry",6,6)],
    a: [P("hq",0,4), P("td",1,3), P("tank",1,5), P("artillery",2,2), P("artillery",2,6), P("mortar",2,4), P("commando",3,1), P("commando",3,7)]
  },
  // #69 平靜加利利海風浪
  69: {
    rows: 9, cols: 9,
    fZh: "加利利海怒濤「住了吧靜了吧」", fEn: "Calming the Galilee Tempest",
    t: [
      "pppFFpppp",
      "~b~r~~r~b",
      "~~r~~~r~~",
      "~~~~r~~~~",
      "~r~~~~~r~",
      "~~~rrr~~~",
      "~b~~~~~b~",
      "~p..a..p~",
      "ppbHHHbp~"
    ],
    p: [P("flagship",8,4,"jesus"), P("transport",8,3), P("transport",8,5), P("battleship",7,3), P("carrier",7,5), P("cruiser",7,2), P("destroyer",7,6), P("fighter",6,4)],
    a: [P("flagship",0,4), P("battleship",1,2), P("cruiser",1,6), P("destroyer",2,1), P("destroyer",2,7), P("sub",3,3), P("sub",3,5), P("mtb",4,4)]
  },
  // #87 各各他十架「成了！」
  87: {
    rows: 9, cols: 9,
    fZh: "各各他殿幔裂為兩半真光陣", fEn: "Calvary & Torn Temple Veil",
    t: [
      "vv..BB.vv",
      "v.t....tv",
      "m.uLLLLum",
      "mm.LLLLmm",
      "m.aLLLLam",
      "c.tLLLLtc",
      "c..====.c",
      "cc..HH.cc",
      "ccccccccc"
    ],
    p: [P("hq",7,4,"jesus"), P("kamikaze",6,3), P("bomber",6,5), P("td",6,4), P("tank",6,2), P("commando",5,1), P("fighter",7,2), P("fighter",7,6), P("mortar",6,6)],
    a: [P("hq",0,4), P("kamikaze",1,3), P("td",1,5), P("tank",2,1), P("tank",2,7), P("artillery",0,2), P("artillery",0,6), P("commando",3,2), P("commando",3,6)]
  },
  // #120 12x12 新耶路撒冷史詩大結局
  120: {
    rows: 12, cols: 12,
    fZh: "聖城新耶路撒冷 · 十二寶石根基與生命水河 12×12 終章",
    fEn: "New Jerusalem · 12 Foundations & River of Life (12×12)",
    t: [
      "ccBBBBBBBBcc",
      "c.iiiiiiii.c",
      "f.i~~~~~~i.f",
      "i.~~cccc~~.i",
      "i.~~cLLc~~.i",
      "i.~~cLLc~~.i",
      "i.~~cccc~~.i",
      "f.i~~~~~~i.f",
      "c.iiiaaiii.c",
      "c..bbbbbb..c",
      "c..bHHHHb..c",
      "cc..hhhh..cc"
    ],
    p: [
      P("hq",10,5,"john"), P("hq",10,6,"john"),
      P("td",9,4), P("td",9,7),
      P("tank",9,3), P("tank",9,8),
      P("bomber",8,4), P("bomber",8,7),
      P("kamikaze",8,5), P("kamikaze",8,6),
      P("katyusha",9,2), P("katyusha",9,9),
      P("artillery",10,3), P("artillery",10,8),
      P("commando",8,2), P("commando",8,9),
      P("infantry",10,4), P("infantry",10,7),
      P("fighter",11,3), P("fighter",11,8)
    ],
    a: [
      P("hq",0,5), P("hq",0,6),
      P("td",1,4), P("td",1,7),
      P("tank",1,3), P("tank",1,8),
      P("kamikaze",2,4), P("kamikaze",2,7),
      P("artillery",0,2), P("artillery",0,9),
      P("commando",2,3), P("commando",2,8),
      P("infantry",1,5), P("infantry",1,6),
      P("fighter",0,3), P("fighter",0,8)
    ]
  }
};

/* ============ 多樣化地理拓撲生成器 (覆蓋全部 120 關) ============ */
function buildProceduralTopology(entry) {
  const [id, theater, ref, enRef, nameZh, nameEn, mapX, mapY, kind, heroId] = entry;
  const isNaval = [3, 10, 56, 65, 69, 74, 90, 101, 104, 111].includes(id);

  const hash = (r, c) => ((id * 37 + r * 19 + c * 29 + (r * c) * 7) % 100);

  // 根據篇章劇本決定方向與地形環境
  let mode = "south_to_north";
  if ([13, 29, 47, 65, 74, 101, 111].includes(id)) mode = "west_to_east";
  else if ([4, 8, 21, 52, 57, 62, 98, 104].includes(id)) mode = "east_to_west";
  else if ([18, 20, 24, 28, 36, 67, 77, 84, 91].includes(id)) mode = "north_to_south";
  else if ([2, 9, 12, 17, 30, 39, 43, 48, 50, 54, 55, 59, 76, 81, 85, 92, 94, 100, 105, 114, 117].includes(id)) mode = "center_hold";
  else if ([41, 58, 70, 82, 88, 109, 116, 119].includes(id)) mode = "outer_siege";
  else if ([5, 6, 15, 26, 33, 40, 51, 61, 68, 71, 79, 83, 89, 93, 97, 102, 112, 115].includes(id)) mode = "sw_ne";
  else if ([7, 11, 14, 16, 19, 27, 32, 34, 35, 37, 44, 46, 53, 60, 63, 66, 72, 73, 75, 95, 96, 99, 103, 106, 107, 108, 110, 118].includes(id)) mode = "se_nw";

  // 劇本主題地形池
  const eraPalette = {
    pentateuch: isNaval ? ["~","~","r","b"] : ["d","d",".","s","m","x"],
    joshua:     [".",".","f","m","t","u"],
    kingdom:    [".","c","m","f","=","t"],
    prophets:   ["u","c","d",".","t","i"],
    gospels:    isNaval ? ["~","~","r","p"] : [".","c","h","f","=","m"],
    acts:       isNaval ? ["~","~","p","r"] : ["=","c","h",".","m","i"]
  }[theater] || [".","f","m","c"];

  const rows = (id % 3 === 0 || mode === "center_hold" || mode === "outer_siege") ? 9 : 8;
  const cols = (mode === "west_to_east" || mode === "east_to_west") ? 10 : ((mode === "center_hold" || mode === "outer_siege") ? 9 : 8);

  const grid = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (__, c) => {
      if (isNaval) {
        if (r === 0 || r === rows - 1 || c === 0 || c === cols - 1) return hash(r, c) < 45 ? "p" : "b";
        return hash(r, c) < 18 ? "r" : "~";
      }
      const h = hash(r, c);
      if (mode === "west_to_east" && (c === Math.floor(cols / 2) || c === Math.floor(cols / 2) - 1)) {
        return (r === 2 || r === rows - 3 || r === Math.floor(rows / 2)) ? "b" : "~";
      }
      if (mode === "east_to_west" && c === Math.floor(cols / 2)) {
        return (r === 1 || r === Math.floor(rows / 2) || r === rows - 2) ? "b" : "~";
      }
      if (mode === "center_hold") {
        const dist = Math.abs(r - 4) + Math.abs(c - 4);
        if (dist === 1) return (r === 4 || c === 4) ? "a" : "h";
        if (dist === 2) return (r === 4 || c === 4) ? "=" : "t";
      }
      if (mode === "outer_siege") {
        const dist = Math.max(Math.abs(r - 4), Math.abs(c - 4));
        if (dist === 1) return "c";
        if (dist === 2) return (r === 6 && c === 4) ? "u" : "t";
      }
      if (mode === "sw_ne" && r + c === rows - 1) return "=";
      if (mode === "se_nw" && r === c) return "L";
      if (h < 12) return eraPalette[4] || "m";
      if (h < 25) return eraPalette[2] || "f";
      if (h < 35) return eraPalette[3] || "c";
      if (h < 42) return eraPalette[5] || "t";
      return eraPalette[0] || ".";
    })
  );

  // 配置主帥、敵帥、祭壇與標竿
  let pr = rows - 1, pc = Math.floor(cols / 2), ar = 0, ac = Math.floor(cols / 2);
  let pDir = [-1, 0], aDir = [1, 0], targetEdge = "north";
  let fZh = "聖史縱向推進陣", fEn = "Classic Vanguard Formation";

  if (mode === "west_to_east") {
    pr = Math.floor(rows / 2); pc = 0; ar = Math.floor(rows / 2); ac = cols - 1;
    pDir = [0, 1]; aDir = [0, -1]; targetEdge = "east";
    fZh = "西向東橫渡破陣"; fEn = "West-to-East River Crossing";
    grid[1][cols - 2] = "F"; grid[rows - 2][cols - 2] = "F"; grid[pr][2] = "a";
  } else if (mode === "east_to_west") {
    pr = 2; pc = cols - 1; ar = rows - 3; ac = 0;
    pDir = [0, -1]; aDir = [0, 1]; targetEdge = "west";
    fZh = "東向西應許遠征陣"; fEn = "East-to-West Expedition";
    grid[1][1] = "F"; grid[rows - 2][1] = "F"; grid[pr][cols - 3] = "a";
  } else if (mode === "north_to_south") {
    pr = 0; pc = 2 + (id % 3); ar = rows - 1; ac = cols - 3 - (id % 3);
    pDir = [1, 0]; aDir = [-1, 0]; targetEdge = "south";
    fZh = "北高地向南俯衝陣"; fEn = "Highland Descent";
    grid[rows - 2][1] = "F"; grid[rows - 2][cols - 2] = "F"; grid[2][pc] = "a";
  } else if (mode === "center_hold") {
    pr = 4; pc = 4; ar = 0; ac = 4;
    fZh = "中央會幕四面守望陣"; fEn = "Central Citadel Defense";
    grid[0][0] = "F"; grid[rows - 1][cols - 1] = "F";
  } else if (mode === "outer_siege") {
    pr = 8; pc = 4; ar = 4; ac = 4;
    fZh = "四方圍城攻堅陣"; fEn = "Outer Siege Envelopment";
    grid[3][4] = "F"; grid[8][2] = "a"; grid[0][4] = "a";
  } else if (mode === "sw_ne") {
    pr = rows - 1; pc = 0; ar = 0; ac = cols - 1;
    fZh = "西南至東北對角奇襲陣"; fEn = "SW-to-NE Diagonal Assault";
    grid[1][cols - 2] = "F"; grid[rows - 3][2] = "a";
  } else if (mode === "se_nw") {
    pr = rows - 1; pc = cols - 1; ar = 0; ac = 0;
    fZh = "東南至西北真光推進陣"; fEn = "SE-to-NW Light Corridor";
    grid[1][1] = "F"; grid[rows - 3][cols - 3] = "a";
  } else {
    grid[1][1] = "F"; grid[1][cols - 2] = "F"; grid[rows - 3][pc] = "a";
  }

  grid[pr][pc] = "H";
  grid[ar][ac] = "B";

  // 確保通行點乾淨不卡主帥
  const kType = isNaval ? "flagship" : "hq";
  const p = [P(kType, pr, pc, heroId)];
  const a = [P(kType, ar, ac)];

  const landRosterP = ["td", "tank", "commando", "artillery", "katyusha", "mortar", "infantry", "fighter"];
  const waterRosterP = ["battleship", "carrier", "cruiser", "destroyer", "mtb", "transport", "sub", "fighter"];
  const landRosterA = ["td", "tank", "commando", "artillery", "armoredtrain", "partisan", "infantry", "bomber"];
  const waterRosterA = ["battleship", "cruiser", "destroyer", "destroyer", "sub", "sub", "mtb"];

  const pPool = isNaval ? waterRosterP : landRosterP;
  const aPool = isNaval ? waterRosterA : landRosterA;

  const occupied = new Set([`${pr},${pc}`, `${ar},${ac}`]);
  const placeAround = (list, pool, cr, cc, count) => {
    let placed = 0;
    const offsets = [
      [-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1],
      [-2,0],[2,0],[0,-2],[0,2],[-2,-1],[-2,1],[2,-1],[2,1],[-1,-2],[1,-2],[-1,2],[1,2]
    ];
    for (const [dr, dc] of offsets) {
      if (placed >= count) break;
      const nr = cr + dr, nc = cc + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const key = `${nr},${nc}`;
      if (occupied.has(key)) continue;
      const uType = pool[(placed + id) % pool.length];
      const def = PIECE_DEFS[uType];
      // 若地形不合，調整為牧場或水域或選飛翼單位
      const t = grid[nr][nc];
      if (def.domain === "land" && (t === "~" || t === "v" || t === "x" || t === "m" || t === "f")) {
        grid[nr][nc] = ".";
      } else if (def.domain === "water" && t !== "~" && t !== "b" && t !== "p" && t !== "r") {
        grid[nr][nc] = "~";
      }
      occupied.add(key);
      list.push(P(uType, nr, nc));
      placed++;
    }
  };

  placeAround(p, pPool, pr, pc, 7 + (id % 2));
  placeAround(a, aPool, ar, ac, 6 + (id % 3));

  return {
    rows, cols,
    terrain: grid.map(r => r.join("")),
    player: p, ai: a,
    pDir, aDir, targetEdge,
    fZh, fEn
  };
}

function generateAllBattles() {
  return CHAPTER_CATALOG.map(entry => {
    const [id, theater, ref, enRef, nameZh, nameEn, mapX, mapY, kind, heroId, theme, quoteZh, quoteEn, foeZh, foeEn] = entry;
    const hero = BIBLICAL_HEROES[heroId] || BIBLICAL_HEROES.moses;
    const sig = SIGNATURE_MAPS[id];

    let mapData;
    if (sig) {
      mapData = {
        rows: sig.rows, cols: sig.cols,
        terrain: sig.t.slice(),
        player: JSON.parse(JSON.stringify(sig.p)),
        ai: JSON.parse(JSON.stringify(sig.a)),
        pDir: sig.pDir || [-1, 0],
        aDir: sig.aDir || [1, 0],
        targetEdge: sig.targetEdge || "north",
        fZh: sig.fZh, fEn: sig.fEn
      };
    } else {
      mapData = buildProceduralTopology(entry);
    }

    if (mapData.ai[0]) {
      mapData.ai[0].foeName = foeZh;
      mapData.ai[0].foeEn = foeEn;
    }

    const fZones = [];
    for (let r = 0; r < mapData.rows; r++) {
      for (let c = 0; c < mapData.cols; c++) {
        if (mapData.terrain[r][c] === "F") fZones.push([r, c]);
      }
    }
    if (kind === "capture" && fZones.length === 0) fZones.push([0, Math.floor(mapData.cols / 2)]);
    const fCoordStr = fZones.map(([zr, zc]) => `${String.fromCharCode(65 + zc)}${mapData.rows - zr}`).join(" / ");

    const edgeLabels = {
      north: { zh: `最北端應許邊界 (第 ${mapData.rows} 列)`, en: `Northern Edge (Row ${mapData.rows})` },
      south: { zh: `最南端應許邊界 (第 1 列)`, en: `Southern Edge (Row 1)` },
      east:  { zh: `最東岸邊界 (${String.fromCharCode(64 + mapData.cols)} 行)`, en: `Eastern Shore (Col ${String.fromCharCode(64 + mapData.cols)})` },
      west:  { zh: `最西岸邊界 (A 行)`, en: `Western Shore (Col A)` }
    }[mapData.targetEdge || "north"];

    const objTemplates = {
      annihilate: {
        kind: "annihilate",
        textZh: `✅ 勝利：擊破「${foeZh}」核心主帥或全殲敵軍。\n❌ 失敗：我方主帥「${hero.name}」戰敗撤離。`,
        textEn: `✅ Win: Defeat "${foeEn}" commander or rout all foes.\n❌ Lose: Your commander "${hero.enName}" falls.`
      },
      capture: {
        kind: "capture", zones: fZones, need: 1,
        textZh: `✅ 勝利：踏上「📜 以便以謝標竿 F (${fCoordStr})」或擊破敵方主帥。\n❌ 失敗：我方主帥「${hero.name}」失守。`,
        textEn: `✅ Win: Capture Landmark F (${fCoordStr}) or defeat enemy commander.\n❌ Lose: "${hero.enName}" falls.`
      },
      defend: {
        kind: "defend", turns: 8,
        textZh: `✅ 勝利：堅守至聖所會幕滿 8 回合，或主動擊破「${foeZh}」主帥。\n❌ 失敗：我方主帥在 8 回合內失守。`,
        textEn: `✅ Win: Hold Sanctuary for 8 turns, or defeat "${foeEn}".\n❌ Lose: "${hero.enName}" falls before Turn 8.`
      },
      breakthrough: {
        kind: "breakthrough", need: 1,
        textZh: `✅ 勝利：護送至少 1 隊同行者抵達${edgeLabels.zh}，或擊破敵帥。\n❌ 失敗：我方主帥失守。`,
        textEn: `✅ Win: Reach ${edgeLabels.en} with 1+ unit, or defeat enemy commander.\n❌ Lose: "${hero.enName}" falls.`
      },
      evacuate: {
        kind: "evacuate", need: 2,
        textZh: `✅ 勝利：護送至少 2 隊平安抵達${edgeLabels.zh}，或擊破敵帥。\n❌ 失敗：我方主帥失守或餘部不足 2 隊。`,
        textEn: `✅ Win: Escort 2+ units to ${edgeLabels.en}, or defeat enemy boss.\n❌ Lose: Commander falls or <2 units remain.`
      }
    };

    return {
      id, theater, ref, enRef, nameZh, nameEn, mapX, mapY, kind, heroId, theme,
      quoteZh, quoteEn, foeZh, foeEn,
      formationZh: mapData.fZh, formationEn: mapData.fEn,
      difficulty: id === 120 ? 3 : ((id % 3) + 1),
      rows: mapData.rows, cols: mapData.cols,
      terrain: mapData.terrain,
      player: mapData.player,
      ai: mapData.ai,
      pDir: mapData.pDir,
      aDir: mapData.aDir,
      targetEdge: mapData.targetEdge,
      objective: objTemplates[kind] || objTemplates.annihilate
    };
  });
}

const BATTLES = generateAllBattles();
