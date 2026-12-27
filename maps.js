"use strict";

/* ============ 120 關專屬聖史地理地形、劇本機關與無障礙通行保證 ============ */
function P(type, r, c, heroId) { return { type, r, c, heroId }; }

const STAGE_RULES = {
  kishon_mud:       { id: "kishon_mud",       icon: "🌧️", nameZh: "基順古河漲溢", nameEn: "Kishon Surge",       descZh: "敵軍若處於泥沼(g)防禦 -25%（猶如戰車陷泥）。", enDesc: "Enemies in Marsh(g) suffer -25% DEF." },
  night_torch:      { id: "night_torch",      icon: "🔥", nameZh: "三更火把奇襲", nameEn: "Night Torch Raid",   descZh: "前 2 回合我方奇兵/游擊與全軍攻擊 +20%！",    enDesc: "First 2 turns: All player units +20% ATK!" },
  sacred_altar:     { id: "sacred_altar",     icon: "🕯️", nameZh: "聖壇香火膏抹", nameEn: "Anointed Altars",    descZh: "我方佔據或開局毗鄰祭壇(a)時每回合額外 +1 信心。", enDesc: "+1 Extra Faith/turn if an ally stands on Altar(a)." },
  deep_waters:      { id: "deep_waters",      icon: "⛵", nameZh: "乘風破浪順航", nameEn: "Favorable Winds",    descZh: "所有水域艦船本關移動力 +1，乘浪遠征更流暢！",   enDesc: "All Naval units gain +1 MOV in this sea battle." },
  loaves_grace:     { id: "loaves_grace",     icon: "🍞", nameZh: "祝謝擘餅豐盛", nameEn: "Multiplying Grace",  descZh: "補給與治療技回復量額外 +35%，士氣穩固！",     enDesc: "+35% Healing & Supply restoration this stage." },
  celestial_wings:  { id: "celestial_wings",  icon: "🕊️", nameZh: "天軍翼騎庇護", nameEn: "Seraphic Canopy",    descZh: "所有飛翼/天光單位開局自動披戴神聖護盾 🛡️。",   enDesc: "Airborne units start with Divine Shield 🛡️." },
  desert_endurance: { id: "desert_endurance", icon: "🌴", nameZh: "以琳甘泉滋潤", nameEn: "Elim Oasis Grace",   descZh: "綠洲(s)與城邑(c)對我方部隊額外回復 +10 HP！", enDesc: "Oasis(s) & City(c) heal an extra +10 HP." },
  praise_resonance: { id: "praise_resonance", icon: "🎵", nameZh: "讚美神蹟迴響", nameEn: "Praise Resonance",   descZh: "我方所有神蹟施放後，全軍士氣立即補滿至 100！", enDesc: "Casting any Miracle restores all allies to 100 Morale!" },
  watchtower_bastion:{ id: "watchtower_bastion", icon: "🛡️", nameZh: "守望城垛堅壁", nameEn: "Watchtower Bastion", descZh: "我方駐紮城邑(c)/石牆(t)/聖所(H)/樓閣(h)每回合自動補回神聖護盾！", enDesc: "Allies on City/Wall/Sanctuary/Shelter auto-regain Divine Shield each turn!" },
  jordan_vanguard:  { id: "jordan_vanguard",  icon: "🌊", nameZh: "抬櫃踏水先鋒", nameEn: "Jordan Vanguard",    descZh: "我方部隊位於淺灘渡口(b)或大道(=/l)時移動力 +1！", enDesc: "Player units starting on Ford(b) or Road(=/l) gain +1 MOV!" },
  gospel_haste:     { id: "gospel_haste",     icon: "📯", nameZh: "佳美腳蹤疾馳", nameEn: "Gospel Haste",       descZh: "我方發動側翼夾擊時，連攜傷害由 +25% 提升至 +45%！", enDesc: "Flanking combo bonus boosted from +25% to +45%!" },
  standard_trial:   { id: "standard_trial",   icon: "📜", nameZh: "聖約試煉正陣", nameEn: "Covenant Trial",     descZh: "全體我方單位於聖所(H)旁防禦 +15%，穩步克敵。", enDesc: "+15% DEF aura boosted when holding Sanctuary." }
};

const _RULE_ROTATION = [
  "sacred_altar", "desert_endurance", "gospel_haste", "watchtower_bastion",
  "praise_resonance", "night_torch", "loaves_grace", "jordan_vanguard", "celestial_wings"
];

function assignStageRule(entry) {
  const [id, theater, , , , , , , kind] = entry;
  if ([3, 10, 56, 65, 69, 74, 90, 101, 104, 111].includes(id)) return STAGE_RULES.deep_waters;
  if ([28, 29, 25].includes(id)) return STAGE_RULES.kishon_mud;
  if ([5, 23, 31, 36, 100].includes(id)) return STAGE_RULES.night_torch;
  if ([14, 44, 73, 85, 89].includes(id)) return STAGE_RULES.loaves_grace;
  if ([1, 7, 47, 48, 51, 53, 54, 77, 88, 116, 118, 119, 120].includes(id)) return STAGE_RULES.celestial_wings;
  if ([42, 43, 49, 61, 84, 92, 105].includes(id)) return STAGE_RULES.praise_resonance;
  if ([6, 11, 15, 16, 45, 57].includes(id)) return STAGE_RULES.sacred_altar;
  if (kind === "defend") return STAGE_RULES[id % 2 === 0 ? "watchtower_bastion" : "loaves_grace"];
  if (kind === "breakthrough" || kind === "evacuate") return STAGE_RULES[id % 2 === 0 ? "jordan_vanguard" : "gospel_haste"];
  if (theater === "pentateuch") return STAGE_RULES[id % 2 === 0 ? "desert_endurance" : "sacred_altar"];
  return STAGE_RULES[_RULE_ROTATION[(id * 3 + theater.length) % _RULE_ROTATION.length]];
}

const SIGNATURE_MAPS = {
  1: {
    rows: 8, cols: 8,
    fZh: "太初真光分開混沌陣", fEn: "Primeval Light Dividing Chaos",
    t: [
      "vv~BB~vv",
      "v~vLLv~v",
      "~vvLLvv~",
      "~vL~~Lv~",
      "~LLaaLL~",
      "~LL~~LL~",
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
      "f~....~f",
      ".~f..f~.",
      "~b.fa.b~",
      ".b.aa.b.",
      "f~....~f",
      "ff.HH.ff",
      "~~~..~~~"
    ],
    p: [P("hq",6,3,"adam"), P("td",6,4), P("kamikaze",5,2), P("commando",5,5), P("mortar",4,3), P("infantry",5,3), P("infantry",5,4)],
    a: [P("hq",0,4), P("td",1,2), P("commando",1,5), P("partisan",2,2), P("partisan",2,5), P("infantry",1,3), P("infantry",1,4)]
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
  6: {
    rows: 9, cols: 8,
    fZh: "摩利亞聖山獻祭天梯陣", fEn: "Ascent of Mt. Moriah",
    t: [
      "mmBFaBmm",
      "mm.ll.mm",
      "m..l...m",
      "f..ll.ff",
      ".m..l.m.",
      "f..l...f",
      "..aa....",
      ".==..==.",
      "...HH..."
    ],
    p: [P("hq",8,3,"abraham"), P("td",7,3), P("infantry",7,4), P("fighter",6,2), P("mortar",6,4)],
    a: [P("hq",0,5), P("commando",1,4), P("partisan",2,2), P("infantry",2,5), P("artillery",0,1)]
  },
  10: {
    rows: 9, cols: 8,
    fZh: "尼羅河蒲草隱蔽護送陣", fEn: "Moses in the Nile Reeds",
    t: [
      "pppFFppp",
      "~r~~~~r~",
      "~~rrrr~~",
      "r~~~r~~r",
      "~~rr~~r~",
      "r~~~rr~~",
      "~~r~~~~r",
      "~p.aa.p~",
      "~ppHHpp~"
    ],
    p: [P("flagship",8,4,"moses"), P("mtb",7,3), P("mtb",7,5), P("transport",7,2), P("destroyer",7,6), P("fighter",6,4)],
    a: [P("flagship",0,4), P("destroyer",1,2), P("destroyer",1,5), P("cruiser",2,4), P("sub",3,3), P("sub",4,5), P("mtb",3,1)]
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
    a: [P("hq",4,9), P("armoredtrain",3,8), P("infantry",5,8), P("tank",2,8), P("tank",6,8), P("artillery",1,8), P("artillery",7,8), P("commando",4,7), P("sub",1,5)]
  },
  15: {
    rows: 9, cols: 9,
    fZh: "利非訂山頂舉杖山谷破敵陣", fEn: "Hill of Prayer & Amalek Valley",
    t: [
      "mm..BB..m",
      "m..dddd.m",
      "d.x....xd",
      "d..====.d",
      "s..a==a.s",
      "m...==..m",
      "m.maaa..m",
      "mm.lHl.mm",
      "mmmHHHmmm"
    ],
    p: [P("hq",8,4,"moses"), P("mortar",6,3), P("mortar",6,5), P("td",5,4), P("commando",4,2), P("commando",4,6), P("tank",5,3), P("infantry",5,5)],
    a: [P("hq",0,4), P("tank",1,3), P("tank",1,5), P("commando",2,1), P("commando",2,7), P("partisan",3,2), P("partisan",3,6), P("artillery",1,2), P("artillery",1,6)]
  },
  21: {
    rows: 9, cols: 10,
    fZh: "祭司抬約櫃踏約旦河立壘陣", fEn: "Priests Stepping into Flooded Jordan",
    t: [
      "mm~~~.FF.B",
      "d.~~~..cc.",
      "d.~~bb..c.",
      "H=bb==bb=F",
      "d.~~bb~~~.",
      "d.~~~r~~~.",
      "f.~~~....f",
      "m..aa..c.m",
      "mm~~~.ccmm"
    ],
    pDir: [0, 1], aDir: [0, -1], targetEdge: "east",
    p: [P("hq",3,0,"joshua"), P("katyusha",3,1), P("tank",2,1), P("td",4,1), P("infantry",3,2), P("infantry",5,1), P("fighter",1,1)],
    a: [P("hq",0,9), P("tank",1,8), P("tank",2,8), P("artillery",1,7), P("commando",3,8), P("infantry",4,8), P("infantry",6,8)]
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
  28: {
    rows: 9, cols: 9,
    fZh: "他泊山伏衝基順河沼鐵車陣", fEn: "Mt. Tabor Descent to Kishon Marsh",
    t: [
      "mm..HH..m",
      "m..l==l.m",
      "f...==..f",
      ".f..==.f.",
      ".lgggggl.",
      "~l.bbb.l~",
      ".g..=..g.",
      "c..===..c",
      "m...BB..m"
    ],
    pDir: [1, 0], aDir: [-1, 0], targetEdge: "south",
    p: [P("hq",0,4,"deborah"), P("partisan",1,2), P("partisan",1,6), P("commando",2,3), P("commando",2,5), P("td",1,4), P("fighter",0,3), P("infantry",2,4)],
    a: [P("hq",8,4), P("tank",7,3), P("tank",7,5), P("armoredtrain",6,3), P("tank",6,5), P("artillery",8,2), P("artillery",8,6)]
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
    p: [P("hq",8,4,"gideon"), P("commando",4,1), P("commando",4,7), P("commando",5,1), P("commando",5,7), P("partisan",6,2), P("partisan",6,6), P("td",7,3), P("katyusha",7,5)],
    a: [P("hq",0,4), P("td",0,5), P("tank",1,2), P("tank",1,6), P("artillery",1,3), P("artillery",1,5), P("commando",2,1), P("commando",2,7), P("infantry",3,4)]
  },
  33: {
    rows: 8, cols: 8,
    fZh: "利希山峽孤軍奇襲千人陣", fEn: "Samson's Lone Charge at Lehi",
    t: [
      "m..BB..m",
      "m..cc..m",
      "f......f",
      "..====..",
      "..a..a..",
      "f.====.f",
      "m..ss..m",
      "mm.HH.mm"
    ],
    p: [P("hq",7,3,"samson"), P("td",6,3), P("td",6,4), P("mortar",7,4)],
    a: [P("hq",0,4), P("infantry",2,1), P("infantry",2,3), P("infantry",2,4), P("infantry",2,6), P("commando",3,2), P("commando",3,5), P("infantry",1,2), P("infantry",1,5)]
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
    a: [P("hq",0,4), P("td",2,4), P("tank",2,3), P("tank",2,5), P("artillery",1,6), P("commando",3,2), P("commando",3,6), P("infantry",3,4)]
  },
  45: {
    rows: 9, cols: 9,
    fZh: "迦密山築壇倒水天火陣", fEn: "Mt. Carmel Altar & Fire",
    t: [
      "~~..BB.~~",
      "~g.ccccg~",
      ".g.uuuu.g",
      "m..aaaa.m",
      "m..====.m",
      "m..l==l.m",
      ".f..aa..f",
      "c.......c",
      "..mmHmm.."
    ],
    p: [P("hq",8,4,"elijah"), P("kamikaze",6,3), P("bomber",6,5), P("mortar",7,2), P("mortar",7,6), P("td",7,4), P("tank",6,2), P("infantry",6,6)],
    a: [P("hq",0,4), P("td",1,3), P("tank",1,5), P("artillery",2,2), P("artillery",2,6), P("mortar",2,4), P("commando",3,1), P("commando",3,7)]
  },
  48: {
    rows: 9, cols: 9,
    fZh: "多坍四圍被困火車火馬援陣", fEn: "Dothan Besieged & Chariots of Fire",
    t: [
      "m..===..m",
      "B.ccccc.B",
      "=c.ttt.c=",
      "=c.aHa.c=",
      "==.cHc.==",
      "=c.ttt.c=",
      ".f..=..f.",
      "m...=..mm",
      "mm..=..mm"
    ],
    p: [P("hq",4,4,"elisha"), P("armoredtrain",3,4), P("armoredtrain",4,3), P("armoredtrain",4,5), P("mortar",2,4), P("infantry",5,4)],
    a: [P("hq",1,0), P("tank",1,8), P("tank",0,3), P("tank",0,5), P("commando",4,0), P("commando",4,8), P("artillery",7,4), P("infantry",6,2), P("infantry",6,6)]
  },
  49: {
    rows: 9, cols: 9,
    fZh: "猶大詩班軍前頌讚設伏陣", fEn: "Jehoshaphat's Praise Choir Vanguard",
    t: [
      "d.BB.BB.d",
      "d..d.d..d",
      "m.cc.cc.m",
      "f.......f",
      "..a.=.a..",
      "f..===..f",
      "m.c===c.m",
      "..s===s..",
      "mm..HH..m"
    ],
    p: [P("hq",8,4,"jehoshaphat"), P("katyusha",6,3), P("katyusha",6,4), P("katyusha",6,5), P("mortar",7,2), P("td",7,4), P("tank",7,6), P("commando",5,1)],
    a: [P("hq",0,2), P("tank",0,5), P("tank",1,2), P("tank",1,6), P("commando",2,1), P("commando",2,7), P("artillery",0,4), P("infantry",2,4)]
  },
  54: {
    rows: 8, cols: 8,
    fZh: "巴比倫七倍烈火窯同行陣", fEn: "Fiery Furnace: Fourth Like Son of God",
    t: [
      "vv.BB.vv",
      "v.uuuu.v",
      ".x.LL.x.",
      ".aLLLLa.",
      ".aLLLLa.",
      "..=LL=..",
      "c..HH..c",
      "mm....mm"
    ],
    p: [P("hq",6,3,"daniel"), P("kamikaze",5,3), P("kamikaze",5,4), P("bomber",6,4), P("td",5,2)],
    a: [P("hq",0,3), P("tank",1,2), P("tank",1,5), P("artillery",0,4), P("commando",2,1), P("commando",2,6), P("infantry",1,3)]
  },
  55: {
    rows: 8, cols: 8,
    fZh: "巴比倫獅子坑天使封口陣", fEn: "Daniel in the Lions' Den",
    t: [
      "tt.BB.tt",
      "t......t",
      "t.t..t.t",
      "t.aHHa.t",
      "t..HH..t",
      "t.t..t.t",
      "t..==..t",
      "mm....mm"
    ],
    p: [P("hq",4,3,"daniel"), P("fighter",3,3), P("fighter",3,4), P("td",4,4), P("tank",5,4), P("mortar",5,3)],
    a: [P("hq",0,3), P("commando",1,1), P("commando",1,6), P("commando",2,2), P("partisan",6,1), P("partisan",6,6), P("infantry",1,4)]
  },
  64: {
    rows: 8, cols: 8,
    fZh: "猶太曠野禁食四十日三試探", fEn: "Three Temptations in the Wilderness",
    t: [
      "mm.BB.mm",
      "d.dddd.d",
      "d.a..a.d",
      ".dd==dd.",
      "d..aa..d",
      ".d.==.d.",
      "d..==..d",
      "mm.HH.mm"
    ],
    p: [P("hq",7,3,"jesus"), P("kamikaze",6,2), P("fighter",6,4), P("bomber",7,4)],
    a: [P("hq",0,3), P("kamikaze",1,2), P("td",1,5), P("commando",2,4)]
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
  73: {
    rows: 9, cols: 9,
    fZh: "伯賽大青草坡五餅二魚飽足陣", fEn: "Bethsaida Green Pasture: Five Loaves",
    t: [
      "~~..BB..m",
      "~p......m",
      "~...ff...",
      "~~..aa..f",
      ".f......f",
      "~..s..s..",
      "~p..hh..f",
      "~~.cHHc..",
      "~~~....mm"
    ],
    p: [P("hq",7,4,"jesus"), P("transport",6,3), P("transport",6,5), P("infantry",5,3), P("infantry",5,5), P("tank",6,4), P("mortar",7,3), P("fighter",7,5)],
    a: [P("hq",0,4), P("tank",1,3), P("tank",1,5), P("commando",2,1), P("commando",2,7), P("artillery",1,6), P("infantry",2,4), P("infantry",3,2)]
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
  88: {
    rows: 8, cols: 8,
    fZh: "清晨空墓輥石真光復活陣", fEn: "Empty Tomb Resurrection Light",
    t: [
      "f..BB..f",
      "c.uLLu.c",
      ".t.LL.t.",
      "..aLLa..",
      "f..LL..f",
      ".c.LL.c.",
      "m.hLLh.m",
      "f..HH..f"
    ],
    p: [P("hq",7,3,"jesus"), P("fighter",6,3), P("fighter",6,4), P("kamikaze",5,2), P("td",5,5), P("tank",6,2), P("mortar",7,4)],
    a: [P("hq",0,3), P("tank",1,2), P("tank",1,5), P("infantry",0,4), P("commando",2,1), P("commando",2,6)]
  },
  100: {
    rows: 9, cols: 8,
    fZh: "耶路撒冷鐵門自開天使救陣", fEn: "Angel Leads Peter Past the Iron Gate",
    t: [
      "cFFFFFFc",
      "c..==..c",
      "tt.uu.tt",
      "..c==c..",
      "tt.uu.tt",
      ".c.==.c.",
      "t..aa..t",
      "c..HH..c",
      "m..hh..m"
    ],
    p: [P("hq",7,3,"peter"), P("fighter",6,3), P("fighter",6,4), P("commando",7,4), P("infantry",7,2), P("transport",8,3)],
    a: [P("hq",0,4), P("tank",1,2), P("tank",1,5), P("commando",3,1), P("commando",3,6), P("infantry",4,3), P("infantry",4,4)]
  },
  105: {
    rows: 8, cols: 8,
    fZh: "腓立比內監頌讚地震門開陣", fEn: "Philippian Prison Earthquake Hymn",
    t: [
      "c..BB..c",
      ".tt==tt.",
      "t......t",
      "t.aHHa.t",
      "t.uHHu.t",
      ".tt..tt.",
      "c..==..c",
      "mm....mm"
    ],
    p: [P("hq",3,3,"paul"), P("katyusha",3,4), P("katyusha",4,3), P("td",4,4), P("fighter",2,3), P("mortar",2,4)],
    a: [P("hq",0,3), P("tank",1,2), P("tank",1,5), P("artillery",0,4), P("commando",2,1), P("commando",2,6), P("infantry",6,1), P("infantry",6,6)]
  },
  120: {
    rows: 12, cols: 12,
    fZh: "聖城新耶路撒冷 · 十二寶石根基與生命水河 12×12 終章",
    fEn: "New Jerusalem · 12 Foundations & River of Life (12×12)",
    t: [
      "ccBBBBBBBBcc",
      "c.iiibbiii.c",
      "i.i~~bb~~i.i",
      "i.~bccccb~.i",
      "i.~bcLLcb~.i",
      "i.~bcLLcb~.i",
      "i.~bccccb~.i",
      "i.i~~bb~~i.i",
      "c.iiiaaiii.c",
      "c..bbbbbb..c",
      "c..bHHHHb..c",
      "cc..hhhh..cc"
    ],
    p: [
      P("hq",10,5,"john"),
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
      P("hq",0,5),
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

/* ============ 12 種連貫聖地生態原型 + 6 種劇本編隊生成器 ============ */
function selectRosterProfile(entry) {
  const [id, theater, , , , , , , kind, heroId] = entry;
  const isNaval = [3, 10, 56, 65, 69, 74, 90, 101, 104, 111].includes(id);
  if (isNaval) return {
    pCount: 6 + (id % 2), aCount: 5 + (id % 2),
    pPool: ["battleship", "carrier", "cruiser", "destroyer", "mtb", "transport", "fighter"],
    aPool: ["battleship", "cruiser", "destroyer", "sub", "mtb"]
  };
  if ([51, 53, 77, 88, 116, 117, 118, 119].includes(id)) return {
    pCount: 7, aCount: 6,
    pPool: ["kamikaze", "bomber", "fighter", "td", "mortar", "katyusha"],
    aPool: ["kamikaze", "bomber", "fighter", "td", "commando", "infantry"]
  };
  if (["praise_resonance"].includes(assignStageRule(entry).id) || heroId === "jehoshaphat" || heroId === "solomon") return {
    pCount: 6 + (id % 2), aCount: 5 + (id % 2),
    pPool: ["katyusha", "mortar", "td", "tank", "infantry", "fighter"],
    aPool: ["tank", "commando", "artillery", "infantry", "partisan", "mortar"]
  };
  if (kind === "evacuate" || kind === "breakthrough") return {
    pCount: 6, aCount: 5,
    pPool: ["infantry", "tank", "td", "transport", "mortar", "partisan"],
    aPool: ["commando", "tank", "artillery", "partisan", "infantry"]
  };
  if (kind === "defend") return {
    pCount: 6 + (id % 2), aCount: 5 + (id % 2),
    pPool: ["tank", "td", "mortar", "artillery", "infantry", "engineer"],
    aPool: ["infantry", "commando", "partisan", "tank", "artillery"]
  };
  if (theater === "pentateuch" || ["ruth", "abraham", "jacob"].includes(heroId)) return {
    pCount: 6, aCount: 5,
    pPool: ["infantry", "artillery", "mortar", "partisan", "td", "tank"],
    aPool: ["tank", "commando", "infantry", "partisan", "artillery"]
  };
  return {
    pCount: 6 + (id % 2), aCount: 5 + (id % 2),
    pPool: ["td", "tank", "commando", "artillery", "katyusha", "mortar", "infantry"],
    aPool: ["td", "tank", "commando", "artillery", "partisan", "infantry", "mortar"]
  };
}

function buildCoherentLandscape(entry) {
  const [id, theater, , , , , , , kind, heroId] = entry;
  const isNaval = [3, 10, 56, 65, 69, 74, 90, 101, 104, 111].includes(id);
  const isHeavenly = [51, 77, 88, 116, 117, 118, 119].includes(id);

  // 12 種地貌原型
  let mode = "valley_ambush";
  if (isNaval && [65, 90, 101, 111].includes(id)) mode = "harbor_armada";
  else if (isNaval) mode = (id % 2 === 0 ? "mission_voyage" : "galilee_shore");
  else if (isHeavenly) mode = "celestial_throne";
  else if ([13, 29, 47, 74].includes(id)) mode = "jordan_crossing";
  else if ([4, 8, 52, 57, 62, 98, 104].includes(id)) mode = "wilderness_oasis";
  else if ([18, 20, 24, 36, 67, 84, 91].includes(id)) mode = "canaan_highland";
  else if ([9, 12, 17, 30, 39, 43, 50, 59, 76, 81, 85, 92, 94, 114].includes(id)) mode = "citadel_defense";
  else if ([41, 58, 70, 82, 109].includes(id)) mode = "city_siege";
  else if ([5, 26, 40, 61, 68, 71, 79, 83, 89, 93, 97, 102, 112, 115].includes(id)) mode = "pilgrim_ascent";
  else if ([14, 16, 19, 66, 96, 103, 106, 107, 108, 110, 113].includes(id)) mode = "exile_court";

  const rows = (id % 3 === 0 || mode === "citadel_defense" || mode === "city_siege") ? 9 : 8;
  const cols = (["jordan_crossing", "wilderness_oasis", "mission_voyage"].includes(mode)) ? 10
    : ((mode === "citadel_defense" || mode === "city_siege") ? 9 : 8);

  const baseTile = isNaval ? "~"
    : isHeavenly ? "i"
    : (theater === "pentateuch" || mode === "wilderness_oasis" || id === 96) ? "d"
    : ".";

  const grid = Array.from({ length: rows }, () => Array(cols).fill(baseTile));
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
  let fZh = "聖約山谷夾擊陣", fEn = "Covenant Valley Ambush";

  if (mode === "harbor_armada") {
    paintZone(0, 0, 0, cols - 1, "p"); paintZone(rows - 1, 0, rows - 1, cols - 1, "p");
    paintZone(2, 1, 2, 2, "r"); paintZone(rows - 3, cols - 3, rows - 3, cols - 2, "r");
    if (kind === "breakthrough") {
      pr = Math.floor(rows / 2); pc = 0; ar = Math.floor(rows / 2); ac = cols - 1;
      pDir = [0, 1]; aDir = [0, -1]; targetEdge = "east";
      paintZone(0, 0, rows - 1, 0, "p"); paintZone(0, cols - 1, rows - 1, cols - 1, "p");
    }
    grid[ar][ac === Math.floor(cols / 2) ? ac : Math.max(1, ac - 1)] = "F";
    grid[rows - 2][1] = "p";
    fZh = "海港艦隊奪岸陣"; fEn = "Harbor Armada Assault";
  } else if (mode === "mission_voyage" || mode === "galilee_shore") {
    pr = Math.floor(rows / 2); pc = 0; ar = Math.floor(rows / 2); ac = cols - 1;
    pDir = [0, 1]; aDir = [0, -1]; targetEdge = "east";
    paintZone(0, 0, rows - 1, 0, "p"); paintZone(0, cols - 1, rows - 1, cols - 1, "p");
    paintZone(1, 3, 2, 4, "r"); paintZone(rows - 3, 5, rows - 2, 6, "r");
    grid[Math.max(1, ar - 1)][cols - 1] = "F"; grid[Math.min(rows - 2, ar + 1)][cols - 1] = "F";
    fZh = mode === "mission_voyage" ? "地中海宣教跨航陣" : "加利利湖沿岸出航陣";
    fEn = mode === "mission_voyage" ? "Mediterranean Voyage" : "Galilee Shore Expedition";
  } else if (mode === "jordan_crossing") {
    pr = Math.floor(rows / 2); pc = 0; ar = Math.floor(rows / 2); ac = cols - 1;
    pDir = [0, 1]; aDir = [0, -1]; targetEdge = "east";
    const midC = Math.floor(cols / 2);
    paintZone(0, midC - 1, rows - 1, midC, "~");
    paintZone(1, 0, 2, 1, "f"); paintZone(0, cols - 2, 1, cols - 1, "m");
    paintLine(pr, 0, pr, cols - 1, "=");
    grid[pr][midC - 1] = "b"; grid[pr][midC] = "b";
    grid[1][midC - 1] = "b"; grid[1][midC] = "b";
    grid[Math.max(1, pr - 1)][cols - 2] = "F"; grid[pr - 2][2] = "a";
    fZh = "分水渡河東西對陣"; fEn = "Parted Waters Crossing";
  } else if (mode === "wilderness_oasis") {
    pr = Math.floor(rows / 2); pc = cols - 1; ar = Math.floor(rows / 2); ac = 0;
    pDir = [0, -1]; aDir = [0, 1]; targetEdge = "west";
    paintZone(0, 0, 1, 2, "c"); paintZone(rows - 2, 0, rows - 1, 2, "m");
    paintZone(Math.floor(rows / 2) - 1, Math.floor(cols / 2) - 1, Math.floor(rows / 2) + 1, Math.floor(cols / 2), "s");
    paintLine(pr, cols - 1, pr, 0, "=");
    grid[1][1] = "F"; grid[Math.max(1, pr - 2)][cols - 2] = "a";
    fZh = "曠野綠洲長征陣"; fEn = "Wilderness Oasis March";
  } else if (mode === "canaan_highland") {
    pr = 0; pc = Math.floor(cols / 2); ar = rows - 1; ac = Math.floor(cols / 2);
    pDir = [1, 0]; aDir = [-1, 0]; targetEdge = "south";
    paintZone(0, 0, 1, 1, "m"); paintZone(0, cols - 2, 1, cols - 1, "m");
    paintZone(3, 0, 4, 1, "f"); paintZone(3, cols - 2, 4, cols - 1, "f");
    paintZone(rows - 2, 1, rows - 1, cols - 2, "c");
    paintLine(0, pc, rows - 1, ac, "l");
    grid[rows - 2][ac] = "F"; grid[2][pc] = "a";
    fZh = "迦南高地南下石階陣"; fEn = "Highland Ascent Offensive";
  } else if (mode === "citadel_defense") {
    pr = rows - 2; pc = 4; ar = 0; ac = 4;
    paintZone(0, 0, 1, 1, "m"); paintZone(0, cols - 2, 1, cols - 1, "m");
    paintZone(rows - 2, 0, rows - 1, 1, "f"); paintZone(rows - 2, cols - 2, rows - 1, cols - 1, "f");
    paintZone(rows - 4, 3, rows - 2, 5, "c");
    grid[rows - 4][3] = "t"; grid[rows - 4][5] = "t";
    paintLine(0, 4, rows - 1, 4, "="); paintLine(rows - 3, 1, rows - 3, 7, "=");
    grid[rows - 3][4] = "a"; grid[rows - 1][4] = "h";
    grid[1][4] = "F";
    fZh = "聖所內城堅壁守望陣"; fEn = "Inner Sanctuary Citadel";
  } else if (mode === "city_siege") {
    pr = 8; pc = 4; ar = 1; ac = 4;
    paintZone(3, 3, 5, 5, "c");
    paintZone(2, 2, 2, 6, "t"); paintZone(6, 2, 6, 6, "t");
    grid[6][4] = "u";
    paintZone(0, 0, 1, 1, "f"); paintZone(0, cols - 2, 1, cols - 1, "f");
    paintLine(8, 4, 1, 4, "=");
    grid[1][2] = "F"; grid[7][2] = "a"; grid[7][6] = "a";
    fZh = "古城破垣攻防陣"; fEn = "Fortress Gate Siege";
  } else if (mode === "pilgrim_ascent") {
    const rev = id % 2 === 0;
    pr = rows - 1; pc = rev ? cols - 2 : 1;
    ar = 0; ac = rev ? 1 : cols - 2;
    paintZone(0, rev ? cols - 2 : 0, 2, rev ? cols - 1 : 1, "m");
    paintZone(rows - 3, rev ? 0 : cols - 2, rows - 1, rev ? 1 : cols - 1, "f");
    const midR = Math.floor(rows / 2);
    paintLine(pr, pc, midR, Math.floor(cols / 2), "l");
    paintLine(midR, Math.floor(cols / 2), ar, ac, "l");
    paintZone(0, Math.max(0, ac - 1), 1, Math.min(cols - 1, ac + 1), "c");
    grid[midR][Math.floor(cols / 2) + (rev ? -1 : 1)] = "a";
    grid[1][ac] = "F";
    fZh = "上行錫安朝聖石階陣"; fEn = "Pilgrim Ascent Highway";
  } else if (mode === "exile_court" || mode === "celestial_throne") {
    paintZone(2, 1, 2, cols - 2, mode === "celestial_throne" ? "L" : "c");
    paintZone(rows - 3, 1, rows - 3, cols - 2, mode === "celestial_throne" ? "L" : "h");
    paintLine(rows - 1, pc, 0, ac, mode === "celestial_throne" ? "L" : "=");
    grid[Math.floor(rows / 2)][1] = "a";
    grid[Math.floor(rows / 2)][cols - 2] = "a";
    grid[1][ac] = "F";
    fZh = mode === "celestial_throne" ? "天界光明寶座環陣" : "書珊與城邑會堂守望陣";
    fEn = mode === "celestial_throne" ? "Celestial Throne Vision" : "Court & Synagogue Watch";
  } else {
    paintZone(0, 0, 2, 1, "m"); paintZone(0, cols - 2, 2, cols - 1, "m");
    paintZone(rows - 3, 0, rows - 1, 1, "f"); paintZone(rows - 3, cols - 2, rows - 1, cols - 1, "f");
    paintLine(rows - 1, pc, 0, ac, "=");
    const midR = Math.floor(rows / 2);
    if (theater === "pentateuch") {
      grid[midR][2] = "s"; grid[midR][cols - 3] = "s";
    } else {
      paintZone(midR, 1, midR, cols - 2, "~");
      grid[midR][pc] = "b"; grid[midR][Math.max(1, pc - 1)] = "b";
    }
    grid[1][ac] = "F";
    grid[rows - 3][Math.min(cols - 2, pc + 1)] = "a";
  }

  // 以章節編號區隔相鄰陣名，消除連續重複疲勞感
  const formSuffixes = [" · 東翼陣", " · 西衛陣", " · 前鋒陣", " · 中樞陣", " · 北關陣", " · 聖壇陣"];
  fZh = `${fZh}${formSuffixes[(id + mode.length) % formSuffixes.length]}`;

  if (isHeavenly) {
    paintZone(Math.floor(rows / 2) - 1, Math.floor(cols / 2) - 1, Math.floor(rows / 2) + 1, Math.floor(cols / 2) + 1, "L");
  }

  grid[pr][pc] = "H";
  grid[ar][ac] = "B";

  const kType = isNaval ? "flagship" : "hq";
  const p = [P(kType, pr, pc, heroId)];
  const a = [P(kType, ar, ac)];
  const roster = selectRosterProfile(entry);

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
      } else if (def.domain === "water" && !def.amphib && t !== "~" && t !== "b" && t !== "p" && t !== "r") {
        grid[nr][nc] = "~";
      }
      occupied.add(key);
      list.push(P(uType, nr, nc));
      placed++;
    }
  };

  placeAround(p, roster.pPool, pr, pc, roster.pCount);
  placeAround(a, roster.aPool, ar, ac, roster.aCount);

  return { rows, cols, terrain: grid.map(r => r.join("")), player: p, ai: a, pDir, aDir, targetEdge, fZh, fEn };
}

/* ============ 自動化連通與無障礙可玩性修復 (BFS Playability Guarantee) ============ */
function ensurePlayableMap(mapData, kind, isNaval) {
  const rows = mapData.rows, cols = mapData.cols;
  const grid = mapData.terrain.map(r => r.split(""));
  const defOk = (def, ch) => {
    const t = TERRAIN[ch] || TERRAIN["."];
    if (ch === "L") return true;
    if (def.domain === "air") return true;
    if (t.void) return false;
    if (def.amphib) return true;
    if (def.domain === "water") return !!t.water || ch === "p" || ch === "b" || ch === "F" || ch === "H";
    if (t.water && !t.land) return false;
    if (t.infOnly && def.vehicle) return false;
    if (t.noVehicle && def.vehicle) return false;
    return true;
  };

  // 1. 確保所有我軍/敵軍位於界內、不重疊、且所在格為合法可駐守地形
  const used = new Set();
  const fixRoster = (arr, isPlayer) => {
    const clean = [];
    for (const u of arr) {
      u.r = Math.max(0, Math.min(rows - 1, u.r));
      u.c = Math.max(0, Math.min(cols - 1, u.c));
      if (used.has(`${u.r},${u.c}`)) {
        let placed = false;
        for (let rad = 1; rad <= 3 && !placed; rad++) {
          for (let dr = -rad; dr <= rad && !placed; dr++) for (let dc = -rad; dc <= rad && !placed; dc++) {
            const nr = u.r + dr, nc = u.c + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !used.has(`${nr},${nc}`)) {
              u.r = nr; u.c = nc; placed = true;
            }
          }
        }
        if (!placed) continue;
      }
      used.add(`${u.r},${u.c}`);
      const def = PIECE_DEFS[u.type] || PIECE_DEFS.infantry;
      if (!defOk(def, grid[u.r][u.c])) {
        grid[u.r][u.c] = def.domain === "water" ? "~" : ".";
      }
      clean.push(u);
    }
    return clean;
  };
  mapData.player = fixRoster(mapData.player, true);
  mapData.ai = fixRoster(mapData.ai, false);

  // 2. 若為奪旗關卡卻無 F 格，在靠近敵方但不重疊 B 的安全格補上 F
  let fCount = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (grid[r][c] === "F") fCount++;
  if (kind === "capture" && fCount === 0) {
    const ar = mapData.ai[0] ? mapData.ai[0].r : 0;
    const ac = mapData.ai[0] ? mapData.ai[0].c : Math.floor(cols / 2);
    const fr = Math.min(rows - 1, Math.max(0, ar === 0 ? 1 : ar - 1));
    const fc = ac;
    grid[fr][fc] = "F";
  }

  // 3. BFS 驗證主角到敵帥 / 標竿 / 撤離邊界的實體通路，不通則平滑架橋！
  const lead = mapData.player[0];
  const leadDef = PIECE_DEFS[lead.type] || PIECE_DEFS.hq;
  const runBFS = () => {
    const vis = Array.from({ length: rows }, () => Array(cols).fill(false));
    const q = [[lead.r, lead.c]];
    vis[lead.r][lead.c] = true;
    while (q.length) {
      const [cr, cc] = q.shift();
      for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        const nr = cr + dr, nc = cc + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !vis[nr][nc] && defOk(leadDef, grid[nr][nc])) {
          vis[nr][nc] = true;
          q.push([nr, nc]);
        }
      }
    }
    return vis;
  };

  const carvePath = (r0, c0, r1, c1) => {
    let r = r0, c = c0;
    while (r !== r1 || c !== c1) {
      if (r !== r1) r += Math.sign(r1 - r);
      else if (c !== c1) c += Math.sign(c1 - c);
      if (!defOk(leadDef, grid[r][c])) {
        const cur = grid[r][c];
        if (leadDef.domain === "water") grid[r][c] = "~";
        else grid[r][c] = (cur === "~" || cur === "v") ? "b" : "l";
      }
    }
  };

  let vis = runBFS();
  if (mapData.ai[0] && !vis[mapData.ai[0].r][mapData.ai[0].c]) {
    carvePath(lead.r, lead.c, mapData.ai[0].r, mapData.ai[0].c);
    vis = runBFS();
  }
  if (kind === "capture") {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (grid[r][c] === "F" && !vis[r][c]) {
        carvePath(lead.r, lead.c, r, c);
        vis = runBFS();
      }
    }
  }
  if (kind === "breakthrough" || kind === "evacuate") {
    const edge = mapData.targetEdge || "north";
    let edgeReach = false;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const atE = (edge === "east" ? c === cols - 1 : (edge === "west" ? c === 0 : (edge === "south" ? r === rows - 1 : r === 0)));
      if (atE && vis[r][c]) edgeReach = true;
    }
    if (!edgeReach) {
      const tr = edge === "north" ? 0 : (edge === "south" ? rows - 1 : lead.r);
      const tc = edge === "west" ? 0 : (edge === "east" ? cols - 1 : lead.c);
      carvePath(lead.r, lead.c, tr, tc);
    }
  }

  mapData.terrain = grid.map(r => r.join(""));
  return mapData;
}

function generateAllBattles() {
  return CHAPTER_CATALOG.map(entry => {
    const [id, theater, ref, enRef, nameZh, nameEn, mapX, mapY, kind, heroId, theme, quoteZh, quoteEn, foeZh, foeEn] = entry;
    const hero = BIBLICAL_HEROES[heroId] || BIBLICAL_HEROES.moses;
    const isNaval = [3, 10, 56, 65, 69, 74, 90, 101, 104, 111].includes(id);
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

    ensurePlayableMap(mapData, kind, isNaval);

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
        kind: "capture", zones: fZones, need: 1, minTurn: 3,
        textZh: `✅ 勝利：第 3 回合起踏上「📜 以便以謝標竿 F (${fCoordStr})」（需至少應戰至第 3 回合），或隨時擊破敵方主帥。\n❌ 失敗：我方主帥「${hero.name}」失守。`,
        textEn: `✅ Win: From Turn 3+, hold Landmark F (${fCoordStr}) or defeat enemy commander anytime.\n❌ Lose: "${hero.enName}" falls.`
      },
      defend: {
        kind: "defend", turns: 8,
        textZh: `✅ 勝利：堅守至聖所會幕滿 8 回合，或主動擊破「${foeZh}」主帥。\n❌ 失敗：我方主帥在 8 回合內失守。`,
        textEn: `✅ Win: Hold Sanctuary for 8 turns, or defeat "${foeEn}".\n❌ Lose: "${hero.enName}" falls before Turn 8.`
      },
      breakthrough: {
        kind: "breakthrough", need: 1, minTurn: 3,
        textZh: `✅ 勝利：第 3 回合起護送至少 1 隊同行者抵達${edgeLabels.zh}，或隨時擊破敵帥。\n❌ 失敗：我方主帥失守。`,
        textEn: `✅ Win: From Turn 3+, reach ${edgeLabels.en} with 1+ unit, or defeat enemy commander anytime.\n❌ Lose: "${hero.enName}" falls.`
      },
      evacuate: {
        kind: "evacuate", need: 2, minTurn: 3,
        textZh: `✅ 勝利：第 3 回合起護送至少 2 隊平安抵達${edgeLabels.zh}，或隨時擊破敵帥。\n❌ 失敗：我方主帥失守或餘部不足 2 隊。`,
        textEn: `✅ Win: From Turn 3+, escort 2+ units to ${edgeLabels.en}, or defeat enemy boss anytime.\n❌ Lose: Commander falls or <2 units remain.`
      }
    };

    return {
      id, theater, ref, enRef, nameZh, nameEn, mapX, mapY, kind, heroId, theme,
      quoteZh, quoteEn, foeZh, foeEn,
      formationZh: mapData.fZh, formationEn: mapData.fEn,
      difficulty: [22, 38, 45, 87, 120].includes(id) ? 3 : ((id <= 18 || (id >= 61 && id <= 72)) ? 1 : 2),
      rows: mapData.rows, cols: mapData.cols,
      terrain: mapData.terrain,
      player: mapData.player,
      ai: mapData.ai,
      pDir: mapData.pDir,
      aDir: mapData.aDir,
      targetEdge: mapData.targetEdge,
      stageRule: assignStageRule(entry),
      objective: objTemplates[kind] || objTemplates.annihilate
    };
  });
}

const BATTLES = generateAllBattles();
