"use strict";

/* ============ 120 關專屬聖史地理地形與自然連貫陣型系統 ============ */
function P(type, r, c, heroId) { return { type, r, c, heroId }; }

const SIGNATURE_MAPS = {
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
  // #72 拿因城門按棺復活：重設為連貫的拿因古城門與郊外送葬大道（徹底去除太初真光格）
  72: {
    rows: 9, cols: 9,
    fZh: "拿因城門與青草郊野大道陣", fEn: "Gate of Nain & Countryside Road",
    t: [
      "mm.ccBccm",
      "m.tt==ttm",
      "f..c==c.f",
      "f...==..f",
      "..a.==.a.",
      ".f..==..f",
      "f.c.==.cf",
      "m..h==h.m",
      "mm.cHhcmm"
    ],
    p: [P("hq",8,4,"jesus"), P("td",7,4), P("tank",7,2), P("tank",7,6), P("mortar",6,3), P("kamikaze",6,5), P("commando",5,2), P("commando",5,6), P("infantry",6,4)],
    a: [P("hq",0,4), P("td",1,4), P("tank",2,3), P("tank",2,5), P("artillery",1,1), P("artillery",1,7), P("commando",3,2), P("commando",3,6), P("infantry",3,4)]
  },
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

/* ============ 連貫自然地理生態系生成器 (120 關無零碎雜點) ============ */
function buildCoherentLandscape(entry) {
  const [id, theater, ref, enRef, nameZh, nameEn, mapX, mapY, kind, heroId] = entry;
  const isNaval = [3, 10, 56, 65, 69, 74, 90, 101, 104, 111].includes(id);
  const isHeavenly = [51, 77, 88, 116, 117, 118, 119].includes(id);

  let mode = "valley_road";
  if ([13, 29, 47, 65, 74, 101, 111].includes(id)) mode = "west_to_east";
  else if ([4, 8, 21, 52, 57, 62, 98, 104].includes(id)) mode = "east_to_west";
  else if ([18, 20, 24, 28, 36, 67, 77, 84, 91].includes(id)) mode = "north_to_south";
  else if ([9, 12, 17, 30, 39, 43, 48, 50, 54, 55, 59, 76, 81, 85, 92, 94, 100, 105, 114, 117].includes(id)) mode = "citadel_hold";
  else if ([41, 58, 70, 82, 109, 116, 119].includes(id)) mode = "outer_siege";
  else if ([5, 6, 15, 26, 33, 40, 61, 68, 71, 79, 83, 89, 93, 97, 102, 112, 115].includes(id)) mode = "pilgrim_highway";

  const rows = (id % 3 === 0 || mode === "citadel_hold" || mode === "outer_siege") ? 9 : 8;
  const cols = (mode === "west_to_east" || mode === "east_to_west") ? 10 : ((mode === "citadel_hold" || mode === "outer_siege") ? 9 : 8);

  // 依據聖史時期選擇自然基調（曠野 / 迦南青草 / 天界琉璃 / 大海）
  const baseTile = isNaval ? "~"
    : isHeavenly ? "i"
    : (theater === "pentateuch" || id === 64 || id === 96) ? "d"
    : ".";

  const grid = Array.from({ length: rows }, () => Array(cols).fill(baseTile));

  // 使用平滑連續自然區域塗抹（而非亂數模數散點！）
  const paintZone = (r0, c0, r1, c1, ch) => {
    for (let r = Math.max(0, r0); r <= Math.min(rows - 1, r1); r++) {
      for (let c = Math.max(0, c0); c <= Math.min(cols - 1, c1); c++) grid[r][c] = ch;
    }
  };
  const paintLine = (r0, c0, r1, c1, ch) => {
    const steps = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0), 1) * 2;
    for (let i = 0; i <= steps; i++) {
      const rr = Math.round(r0 + ((r1 - r0) * i) / steps);
      const cc = Math.round(c0 + ((c1 - c0) * i) / steps);
      if (rr >= 0 && rr < rows && cc >= 0 && cc < cols) grid[rr][cc] = ch;
    }
  };

  let pr = rows - 1, pc = Math.floor(cols / 2), ar = 0, ac = Math.floor(cols / 2);
  let pDir = [-1, 0], aDir = [1, 0], targetEdge = "north";
  let fZh = "青草峽谷大道陣", fEn = "Valley Highway Campaign";

  if (isNaval) {
    // 連續海島港口岸線，中間開闊水面搭配自然礁石群
    paintZone(0, 0, 0, cols - 1, "p");
    paintZone(rows - 1, 0, rows - 1, cols - 1, "p");
    paintZone(2, 1, 2, 2, "r");
    paintZone(rows - 3, cols - 3, rows - 3, cols - 2, "r");
    if (mode === "west_to_east") {
      pr = Math.floor(rows / 2); pc = 0; ar = Math.floor(rows / 2); ac = cols - 1;
      pDir = [0, 1]; aDir = [0, -1]; targetEdge = "east";
      paintZone(0, 0, rows - 1, 0, "p"); paintZone(0, cols - 1, rows - 1, cols - 1, "p");
      fZh = "海港跨洋航行陣"; fEn = "Eastward Sea Voyage";
    } else if (mode === "east_to_west") {
      pr = Math.floor(rows / 2); pc = cols - 1; ar = Math.floor(rows / 2); ac = 0;
      pDir = [0, -1]; aDir = [0, 1]; targetEdge = "west";
      paintZone(0, 0, rows - 1, 0, "p"); paintZone(0, cols - 1, rows - 1, cols - 1, "p");
      fZh = "深海逆風歸航陣"; fEn = "Westward Naval Crossing";
    } else {
      fZh = "大海波濤遠征陣"; fEn = "Galilee & Sea Fleet";
    }
  } else if (mode === "west_to_east") {
    pr = Math.floor(rows / 2); pc = 0; ar = Math.floor(rows / 2); ac = cols - 1;
    pDir = [0, 1]; aDir = [0, -1]; targetEdge = "east";
    // 連續南北走向河流＋兩座渡口木橋 + 兩翼山林
    const midC = Math.floor(cols / 2);
    paintZone(0, midC - 1, rows - 1, midC, "~");
    paintZone(1, 0, 2, 1, "f"); paintZone(rows - 3, 0, rows - 2, 1, "m");
    paintZone(0, cols - 2, 1, cols - 1, "m"); paintZone(rows - 2, cols - 2, rows - 1, cols - 1, "c");
    paintLine(pr, 0, pr, cols - 1, "=");
    grid[pr][midC - 1] = "b"; grid[pr][midC] = "b";
    grid[1][midC - 1] = "b"; grid[1][midC] = "b";
    grid[1][cols - 2] = "F"; grid[rows - 2][cols - 2] = "F"; grid[pr - 2][2] = "a";
    fZh = "渡河攻岸東西對峙陣"; fEn = "River Crossing Offensive";
  } else if (mode === "east_to_west") {
    pr = Math.floor(rows / 2); pc = cols - 1; ar = Math.floor(rows / 2); ac = 0;
    pDir = [0, -1]; aDir = [0, 1]; targetEdge = "west";
    const midC = Math.floor(cols / 2);
    paintZone(0, midC, rows - 1, midC, "~");
    paintZone(0, 0, 1, 2, "c"); paintZone(rows - 2, 0, rows - 1, 2, "m");
    paintZone(0, cols - 2, 1, cols - 1, "f"); paintZone(rows - 2, cols - 2, rows - 1, cols - 1, "s");
    paintLine(pr, cols - 1, pr, 0, "=");
    grid[pr][midC] = "b"; grid[rows - 2][midC] = "b";
    grid[1][1] = "F"; grid[rows - 2][1] = "F"; grid[Math.max(1, pr - 2)][cols - 3] = "a";
    fZh = "西進應許河谷遠征陣"; fEn = "Westward Promised Land March";
  } else if (mode === "north_to_south") {
    pr = 0; pc = Math.floor(cols / 2); ar = rows - 1; ac = Math.floor(cols / 2);
    pDir = [1, 0]; aDir = [-1, 0]; targetEdge = "south";
    // 北方聖山高地俯衝南方城邑平原
    paintZone(0, 0, 1, 1, "m"); paintZone(0, cols - 2, 1, cols - 1, "m");
    paintZone(3, 0, 4, 1, "f"); paintZone(3, cols - 2, 4, cols - 1, "f");
    paintZone(rows - 2, 1, rows - 1, cols - 2, "c");
    paintLine(0, pc, rows - 1, ac, "=");
    grid[rows - 2][1] = "F"; grid[rows - 2][cols - 2] = "F"; grid[2][pc] = "a";
    fZh = "聖山高地南下俯衝陣"; fEn = "Highland Descent";
  } else if (mode === "citadel_hold") {
    pr = 4; pc = 4; ar = 0; ac = 4;
    // 中央聖城與會幕庭園（同心連續城牆與四角林野）
    paintZone(0, 0, 1, 1, "m"); paintZone(0, cols - 2, 1, cols - 1, "m");
    paintZone(rows - 2, 0, rows - 1, 1, "f"); paintZone(rows - 2, cols - 2, rows - 1, cols - 1, "f");
    paintZone(3, 3, 5, 5, "c");
    grid[3][3] = "t"; grid[3][5] = "t"; grid[5][3] = "t"; grid[5][5] = "t";
    paintLine(0, 4, 8, 4, "="); paintLine(4, 1, 4, 7, "=");
    grid[3][4] = "a"; grid[5][4] = "h";
    grid[0][0] = "F"; grid[rows - 1][cols - 1] = "F";
    fZh = "錫安內城四方守望陣"; fEn = "Central Sanctuary Citadel";
  } else if (mode === "outer_siege") {
    pr = 8; pc = 4; ar = 4; ac = 4;
    paintZone(3, 3, 5, 5, "c");
    paintZone(2, 2, 2, 6, "t"); paintZone(6, 2, 6, 6, "t");
    grid[6][4] = "u"; // 南城突破口
    paintZone(0, 0, 1, 1, "f"); paintZone(0, cols - 2, 1, cols - 1, "f");
    paintLine(8, 4, 6, 4, "=");
    grid[3][4] = "F"; grid[7][2] = "a"; grid[7][6] = "a";
    fZh = "重圍古城突破陣"; fEn = "Siege & City Gate Assault";
  } else if (mode === "pilgrim_highway") {
    // 蜿蜒朝聖大道連結城邑與綠洲（西南往東北或東南往西北自然曲線，無怪異圓點）
    const rev = id % 2 === 0;
    pr = rows - 1; pc = rev ? cols - 2 : 1;
    ar = 0; ac = rev ? 1 : cols - 2;
    paintZone(0, rev ? cols - 2 : 0, 2, rev ? cols - 1 : 1, "m");
    paintZone(rows - 3, rev ? 0 : cols - 2, rows - 1, rev ? 1 : cols - 1, "f");
    const midR = Math.floor(rows / 2);
    paintLine(pr, pc, midR, Math.floor(cols / 2), "=");
    paintLine(midR, Math.floor(cols / 2), ar, ac, "=");
    paintZone(0, Math.max(0, ac - 1), 1, Math.min(cols - 1, ac + 1), "c");
    paintZone(rows - 2, Math.max(0, pc - 1), rows - 1, Math.min(cols - 1, pc + 1), "c");
    grid[midR][Math.floor(cols / 2) + (rev ? -1 : 1)] = isHeavenly ? "L" : "a";
    grid[1][ac] = "F";
    fZh = "朝聖曲道山谷遠征陣"; fEn = "Pilgrim Highway Expedition";
  } else {
    // 經典青草溪流谷地或沙漠綠洲雙翼佈陣
    paintZone(0, 0, 2, 1, "m"); paintZone(0, cols - 2, 2, cols - 1, "m");
    paintZone(rows - 3, 0, rows - 1, 1, "f"); paintZone(rows - 3, cols - 2, rows - 1, cols - 1, "f");
    paintLine(rows - 1, pc, 0, ac, "=");
    if (theater === "pentateuch") {
      grid[Math.floor(rows / 2)][2] = "s"; grid[Math.floor(rows / 2)][cols - 3] = "s";
    } else {
      const midR = Math.floor(rows / 2);
      paintZone(midR, 1, midR, cols - 2, "~");
      grid[midR][pc] = "b"; grid[midR][Math.max(1, pc - 1)] = "b";
    }
    grid[1][1] = "F"; grid[1][cols - 2] = "F";
    grid[rows - 3][Math.min(cols - 2, pc + 1)] = "a";
    fZh = "應許河谷雙翼推進陣"; fEn = "Twin-Flank Valley Campaign";
  }

  // 天界預言關卡（51, 77, 88, 116-119）於祭壇中央點綴聖潔真光
  if (isHeavenly) {
    paintZone(Math.floor(rows / 2) - 1, Math.floor(cols / 2) - 1, Math.floor(rows / 2) + 1, Math.floor(cols / 2) + 1, "L");
  }

  grid[pr][pc] = "H";
  grid[ar][ac] = "B";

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
      const t = grid[nr][nc];
      if (def.domain === "land" && (t === "~" || t === "v" || t === "x" || t === "m" || t === "f")) {
        grid[nr][nc] = baseTile === "d" ? "d" : ".";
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
      mapData = buildCoherentLandscape(entry);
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
