"use strict";

/* ============ 1. 聖地地形定義 (Bilingual Terrain & Tactical Modifiers) ============ */
const TERRAIN = {
  "v": { name: "太初混沌深淵", en: "Primordial Abyss", void: true, noGround: true, def: 0, cost: 99, desc: "僅空中單位可飛越。", enDesc: "Impassable to ground; flyers may cross." },
  "L": { name: "太初真光大道", en: "Path of Primeval Light", land: true, water: true, def: 15, cost: 1, faith: 1, desc: "所有軍種皆可通行，防禦+15%，每回合+1士氣。", enDesc: "Passable by all; +15% DEF, inspires morale." },
  "~": { name: "深海／大江激流", en: "Deep Waters", water: true, def: 0, cost: 1, desc: "僅艦船與飛翼單位可進入。", enDesc: "Naval & airborne units only." },
  "b": { name: "乾地走廊／淺灘", en: "Parted Ford / Shallows", land: true, water: true, def: -10, cost: 1, desc: "水陸皆通！涉水防禦-10%。", enDesc: "Crossable by land & sea; -10% DEF." },
  ".": { name: "迦南青草牧場", en: "Canaan Pasture", land: true, def: 0, cost: 1, desc: "開闊牧野，適合騎乘與重陣推進。", enDesc: "Open pasture; ideal for chariots & vanguard." },
  "f": { name: "橄欖林／生命樹林", en: "Olive Grove", land: true, noVehicle: true, def: 25, cost: 2, desc: "防禦+25%，步兵/奇兵伏擊佳地，戰車難行。", enDesc: "+25% DEF cover; blocks heavy chariots." },
  "c": { name: "聖經城邑與會堂", en: "Biblical City / Synagogue", land: true, def: 25, cost: 1, heal: 12, desc: "防禦+25%，駐守每回合回復12 HP。", enDesc: "+25% DEF; heals +12 HP per turn." },
  "u": { name: "待修荒涼城垣", en: "Ruined Walls", land: true, noVehicle: true, def: 15, cost: 2, desc: "防禦+15%，修垣巧匠可重建為石牆。", enDesc: "+15% DEF; Builders can fortify." },
  "m": { name: "西乃與錫安聖山", en: "Sacred Mountain", land: true, infOnly: true, def: 35, cost: 2, desc: "險峻高地！防禦+35%，僅輕步兵/登山者/飛翼可登。", enDesc: "+35% DEF high ground; light foot & flyers only." },
  "s": { name: "以琳水泉綠洲", en: "Elim Oasis", land: true, def: 10, cost: 1, heal: 15, desc: "甘泉滋潤，駐守每回合回復15 HP與+10士氣。", enDesc: "Restores +15 HP & +10 Morale per turn." },
  "w": { name: "黑門山雪嶺", en: "Mt. Hermon Snow", land: true, def: 20, cost: 2, desc: "高寒雪坡，防禦+20%。", enDesc: "Highland snow; +20% DEF." },
  "i": { name: "水晶玻璃海", en: "Sea of Glass", land: true, water: true, def: 15, cost: 1, desc: "啟示錄天界玻璃海，水陸皆通，防禦+15%。", enDesc: "Heavenly crystal sea; +15% DEF for all." },
  "d": { name: "猶太與巴蘭曠野", en: "Judean Wilderness", land: true, def: 0, cost: 1, desc: "乾燥曠野，考驗信心與行軍耐力。", enDesc: "Arid wilderness terrain." },
  "x": { name: "曠野荊棘網羅", en: "Thorns & Snares", land: true, noGround: true, def: -15, cost: 2, hazard: 15, desc: "傷害地形！非先鋒/巧匠進入受損15 HP。", enDesc: "Hazard: deals 15 dmg unless cleared by Builders." },
  "B": { name: "敵方堅固營壘", en: "Enemy Stronghold", land: true, marker: "bunker", def: 30, cost: 1, heal: 10, desc: "敵軍主帥要塞，防禦+30%。", enDesc: "Enemy fortress; +30% DEF." },
  "F": { name: "以便以謝立石標竿", en: "Ebenezer Landmark", land: true, water: true, marker: "flag", def: 20, cost: 1, desc: "奪旗目標點！佔領即見證神恩得勝。", enDesc: "Capture objective! Hold to claim victory." },
  "g": { name: "基順河谷泥沼", en: "Kishon Marsh", land: true, noVehicle: true, def: -10, cost: 2, desc: "泥濘河灘，陷住重戰車，步兵減速。", enDesc: "Muddy bog; blocks heavy vehicles." },
  "t": { name: "守望石牆營壘", en: "Watchtower Wall", land: true, noVehicle: true, def: 30, cost: 2, desc: "堅實城垛！防禦+30%。", enDesc: "Fortified stone wall; +30% DEF." },
  "r": { name: "蘆葦暗礁淺水", en: "Reed Shallows", water: true, land: true, infOnly: true, def: 20, cost: 2, desc: "水中掩體，防禦+20%，重車不可入。", enDesc: "Naval/light cover; +20% DEF." },
  "l": { name: "錫安上行朝聖路", en: "Pilgrim Ascent", land: true, def: 10, cost: 1, desc: "整齊石階，行軍順暢，防禦+10%。", enDesc: "Paved ascent; +10% DEF." },
  "h": { name: "伯大尼與馬可樓", en: "Upper Room / Bethany", land: true, noVehicle: true, def: 20, cost: 1, heal: 12, desc: "團契之家，防禦+20%，每回合回血12 HP。", enDesc: "+20% DEF shelter; heals +12 HP." },
  "p": { name: "迦百農古漁港", en: "Ancient Harbor", land: true, water: true, def: 15, cost: 1, heal: 10, desc: "水陸樞紐港口，防禦+15%並補給船隻。", enDesc: "Port hub; heals ships & +15% DEF." },
  "a": { name: "伯特利築壇祭壇", en: "Bethel Altar", land: true, def: 15, cost: 1, faith: 2, heal: 10, desc: "神聖祭壇！踏入立即+2信心、+15士氣與回血。", enDesc: "Sacred Altar! Grants +2 Faith & +15 Morale." },
  "=": { name: "羅馬與以馬忤斯大道", en: "Imperial / Emmaus Road", land: true, def: 0, cost: 1, roadBoost: true, desc: "平坦大道，行軍不消耗額外體力。", enDesc: "Fast paved highway." },
  "H": { name: "至聖所會幕避難所", en: "Sanctuary Tabernacle", land: true, water: true, marker: "bunker", def: 35, cost: 1, heal: 18, desc: "我方至聖核心！防禦+35%，每回合回復18 HP。", enDesc: "Sanctuary Core! +35% DEF & +18 HP/turn." }
};

const TERR_COLOR = {
  "v": "#070918", "L": "#dfbe60", "~": "#153c59", "b": "#c9b179", ".": "#4d643b",
  "f": "#274223", "c": "#8c7b62", "u": "#5c4c3a", "m": "#574c40", "s": "#b09862",
  "w": "#d4dce3", "i": "#7cb6cf", "d": "#ba9250", "x": "#5e3824", "B": "#753535",
  "F": "#d4a63d", "g": "#394f35", "t": "#664c34", "r": "#226678", "l": "#9c8452",
  "h": "#75533b", "p": "#224b66", "a": "#a87e28", "=": "#ad925b", "H": "#2b6b52"
};

const TERR_CLASS = {
  "v": "t-vd", "L": "t-lt", "~": "t-w", "b": "t-b", ".": "t-p", "f": "t-f", "c": "t-c", "u": "t-u",
  "m": "t-m", "s": "t-s", "w": "t-sn", "i": "t-ic", "d": "t-ds", "x": "t-mn",
  "B": "t-c zone-bunker", "F": "t-c zone-flag", "g": "t-mr", "t": "t-tr",
  "r": "t-rf", "l": "t-rl", "h": "t-hs", "p": "t-pt", "a": "t-af", "=": "t-rd", "H": "t-c zone-bunker"
};

/* ============ 2. 22 種重設聖約兵種 (五維連攜、相生剋制與祈禱戰法) ============ */
const PIECE_DEFS = {
  hq: {
    name: "至聖所核心／領袖", en: "Sanctuary Commander", roleZh: "核心主帥", roleEn: "Commander",
    hp: 160, atk: 34, def: 28, mov: 2, rng: 1, domain: "land", vehicle: false, value: 100000, isKing: true,
    counter: [], tacticName: "📯 主帥激勵", tacticEn: "Rally Aura", tacticCost: 2, tacticType: "rally",
    tacticDesc: "消耗2信心：周圍2格友軍回復30 HP並提升25士氣！",
    tacticDescEn: "Cost 2 Faith: Heals allies within 2 tiles (+30 HP, +25 Morale).",
    desc: "聖約全軍靈魂。周圍2格友軍攻防+15%。失守則戰役失敗！",
    enDesc: "Heart of the Covenant host. Grants +15% ATK/DEF aura within 2 tiles."
  },
  flagship: {
    name: "立約方舟／使徒主船", en: "Covenant Ark Flagship", roleZh: "水上主帥", roleEn: "Naval Flagship",
    hp: 170, atk: 32, def: 30, mov: 2, rng: 2, domain: "water", vehicle: false, value: 100000, isKing: true,
    counter: ["sub","destroyer"], tacticName: "🌈 彩虹立約庇護", tacticEn: "Ark Covenant", tacticCost: 2, tacticType: "rally",
    tacticDesc: "消耗2信心：為周圍2格船隊回復35 HP並施加神聖護盾！",
    tacticDescEn: "Cost 2 Faith: Heals nearby fleet (+35 HP) & grants Divine Shield.",
    desc: "水上聖史主船，具備2格遠程護航火力與艦隊靈氣。",
    enDesc: "Naval command flagship with 2-tile barrage and fleet aura."
  },
  infantry: {
    name: "信心門徒", en: "Pilgrim Vanguard", roleZh: "堅韌步兵", roleEn: "Infantry",
    hp: 100, atk: 28, def: 22, mov: 3, rng: 1, domain: "land", vehicle: false, value: 120,
    counter: ["commando","partisan"], tacticName: "🛡️ 信心盾牆", tacticEn: "Faith Wall", tacticCost: 1, tacticType: "shield",
    tacticDesc: "消耗1信心：自身獲得神聖護盾並回復25 HP。抵達前線可晉升！",
    tacticDescEn: "Cost 1 Faith: Gains Divine Shield & +25 HP. Promotes at far edge!",
    desc: "「行事為人是憑著信心，不是憑著眼見」(林後5:7)。性價比極高，擅長據守城邑。",
    enDesc: "Stalwart frontline infantry. Excels at holding cities and promoting."
  },
  commando: {
    name: "基甸火把勇士", en: "Gideon's Torchbearer", roleZh: "夜襲奇兵", roleEn: "Raider",
    hp: 95, atk: 38, def: 16, mov: 4, rng: 1, domain: "land", vehicle: false, value: 320,
    counter: ["artillery","mortar","katyusha"], tacticName: "🔥 火把驚營突擊", tacticEn: "Torch Ambush", tacticCost: 2, tacticType: "burst",
    tacticDesc: "消耗2信心：造成1.6倍驚營重擊並震懾敵軍士氣-30！",
    tacticDescEn: "Cost 2 Faith: 1.6x Ambush Strike & drops enemy Morale by 30.",
    desc: "高機動夜襲奇兵（MOV 4），專剋敵方遠程投石陣與代禱支隊！",
    enDesc: "High-mobility night raider (MOV 4). Counters ranged slingers & choirs."
  },
  fighter: {
    name: "天使信使", en: "Seraphic Messenger", roleZh: "翼騎斥候", roleEn: "Sky Messenger",
    hp: 90, atk: 33, def: 18, mov: 5, rng: 1, domain: "air", vehicle: false, value: 340,
    counter: ["commando","sub"], tacticName: "🕊️ 佳美腳蹤疾行", tacticEn: "Gospel Swiftness", tacticCost: 2, tacticType: "heal",
    tacticDesc: "消耗2信心：無視地形飛掠，治療自身與相鄰友軍30 HP。",
    tacticDescEn: "Cost 2 Faith: Ignores terrain; heals self & adjacent allies +30 HP.",
    desc: "「傳佳音者的腳登山何等佳美」(賽52:7)。無視山海地形阻礙，高速支援！",
    enDesc: "Airborne herald (MOV 5). Flies freely over mountains, seas, and abyss."
  },
  bomber: {
    name: "雲柱火柱", en: "Pillar of Fire", roleZh: "天火聖光", roleEn: "Celestial Pillar",
    hp: 115, atk: 44, def: 22, mov: 4, rng: 2, domain: "air", vehicle: false, value: 500,
    counter: ["tank","td","infantry"], tacticName: "☄️ 聖火審判", tacticEn: "Pillar Judgment", tacticCost: 3, tacticType: "aoe",
    tacticDesc: "消耗3信心：對目標及十字相鄰敵軍造成高額聖火神罰！",
    tacticDescEn: "Cost 3 Faith: Cross-shaped celestial fire strike on enemies.",
    desc: "日間雲柱引路、夜間火柱光照(出13:21)。跨越一切地形進行2格範圍打擊！",
    enDesc: "Airborne ranged caster (RNG 2). Pierces armor and lights up darkness."
  },
  tank: {
    name: "信德藤牌衛隊", en: "Shield of Faith Phalanx", roleZh: "重裝鐵壁", roleEn: "Heavy Phalanx",
    hp: 145, atk: 34, def: 34, mov: 3, rng: 1, domain: "land", vehicle: true, value: 480,
    counter: ["infantry","commando"], tacticName: "🛡️ 滅盡火箭大陣", tacticEn: "Aegis Phalanx", tacticCost: 2, tacticType: "shield",
    tacticDesc: "消耗2信心：為自身及相鄰1格所有友軍披戴神聖護盾！",
    tacticDescEn: "Cost 2 Faith: Grants Divine Shield to self & adjacent allies.",
    desc: "「拿著信德當作藤牌，滅盡惡者一切火箭」(弗6:16)。防禦極高，敵方則為法老鐵車。",
    enDesc: "Ultra-durable heavy phalanx (145 HP, 34 DEF). Protects frontlines."
  },
  td: {
    name: "聖靈寶劍真道", en: "Sword of the Spirit", roleZh: "雙刃精銳", roleEn: "Twin-Edge Elite",
    hp: 125, atk: 50, def: 24, mov: 3, rng: 1, domain: "land", vehicle: true, value: 680,
    counter: ["tank","hq","armoredtrain"], tacticName: "⚔️ 兩刃利劍貫陣", tacticEn: "Twin-Edge Cleave", tacticCost: 3, tacticType: "pierce",
    tacticDesc: "消耗3信心：穿透目標75%堅盾防禦，施展疾風真道斬擊！",
    tacticDescEn: "Cost 3 Faith: Ignores 75% DEF for devastating anti-armor strike!",
    desc: "「神的道是活潑的，比一切兩刃的劍更快」(來4:12)。專剋堅盾戰陣與巨人頭目！",
    enDesc: "Premier shock vanguard (50 ATK). Shreds heavy shields and giant foes."
  },
  artillery: {
    name: "大衛機弦投石手", en: "David's Slinger", roleZh: "遠程神射", roleEn: "Ranged Slinger",
    hp: 85, atk: 40, def: 14, mov: 2, rng: 3, domain: "land", vehicle: true, value: 390,
    counter: ["tank","td","fighter"], tacticName: "🪨 五顆光滑溪石", tacticEn: "Giant-Slayer Stone", tacticCost: 2, tacticType: "pierce",
    tacticDesc: "消耗2信心：3格超遠精準甩石，對高HP/巨人目標額外+50%傷害！",
    tacticDescEn: "Cost 2 Faith: 3-tile precision shot; +50% dmg vs heavy targets!",
    desc: "取自以拉谷五顆溪石的精準機弦(撒上17:40)。射程遠達3格，切忌被騎兵貼身！",
    enDesc: "Long-range artillery (RNG 3). Devastates heavy foes from afar."
  },
  engineer: {
    name: "尼希米修垣巧匠", en: "Nehemiah Builder", roleZh: "工兵修築", roleEn: "Fortifier",
    hp: 110, atk: 24, def: 26, mov: 3, rng: 1, domain: "land", vehicle: false, value: 290, ignoreMine: true,
    counter: [], tacticName: "🧱 一手作工一手兵器", tacticEn: "Build & Restore", tacticCost: 2, tacticType: "fortify",
    tacticDesc: "消耗2信心：修築腳下地形為守望石牆(t)並為相鄰友軍回復30 HP！",
    tacticDescEn: "Cost 2 Faith: Fortifies current tile & heals adjacent allies +30 HP.",
    desc: "「一手做工，一手拿兵器」(尼4:17)。可無傷清除荊棘網羅(x)與攀爬聖山！",
    enDesc: "Clears thorns (x), climbs mountains, and repairs/fortifies terrain."
  },
  kamikaze: {
    name: "撒拉弗聖壇炭", en: "Seraphic Ember", roleZh: "熾天使兵", roleEn: "Seraph Striker",
    hp: 115, atk: 48, def: 20, mov: 4, rng: 2, domain: "air", vehicle: false, value: 640,
    counter: ["td","hq","bomber"], tacticName: "🔥 壇上紅炭潔淨", tacticEn: "Purifying Flame", tacticCost: 3, tacticType: "aoe",
    tacticDesc: "消耗3信心：降下天火重創敵陣並瞬間補滿自身護盾與士氣！",
    tacticDescEn: "Cost 3 Faith: Heavy AoE flame + grants self Divine Shield.",
    desc: "以賽亞書六翼撒拉弗與創世記火焰之劍。高攻空軍，兼具範圍潔淨力！",
    enDesc: "Elite airborne striker (48 ATK, RNG 2). High burst & self-shielding."
  },
  partisan: {
    name: "曠野開路先鋒", en: "Wilderness Herald", roleZh: "山地游擊", roleEn: "Pathfinder",
    hp: 100, atk: 36, def: 22, mov: 4, rng: 1, domain: "land", vehicle: false, value: 350, ignoreMine: true,
    counter: ["artillery","mortar"], tacticName: "🏔️ 預備主道修直", tacticEn: "Wilderness Ambush", tacticCost: 2, tacticType: "burst",
    tacticDesc: "消耗2信心：在樹林或山地發動必殺突襲（傷害1.5倍）！",
    tacticDescEn: "Cost 2 Faith: 1.5x ambush strike, deadly from forests & peaks.",
    desc: "「在曠野預備主的道」(太3:3)。無視荊棘與高山懲罰，於林木山地戰力暴增！",
    enDesc: "Master of forests, mountains, and traps. Ignores thorn hazards."
  },
  mortar: {
    name: "守望代求祭壇", en: "Watchman Intercessor", roleZh: "祈禱支援", roleEn: "Intercessor",
    hp: 95, atk: 32, def: 20, mov: 2, rng: 3, domain: "land", vehicle: false, allowMtn: true, value: 370,
    counter: ["infantry","commando"], tacticName: "🕯️ 香壇代禱賜福", tacticEn: "Incense Blessing", tacticCost: 2, tacticType: "heal_aoe",
    tacticDesc: "消耗2信心：治療2格內所有友軍35 HP並淨化不良狀態！",
    tacticDescEn: "Cost 2 Faith: Heals all allies within 2 tiles (+35 HP).",
    desc: "「願我的禱告如香陳列在你面前」(詩141:2)。兼具3格遠程攻擊與群體治療！",
    enDesc: "3-tile ranged support & healer. Can climb sacred mountains."
  },
  katyusha: {
    name: "利未讚美詩班", en: "Levite Praise Choir", roleZh: "軍樂號角", roleEn: "Praise Choir",
    hp: 105, atk: 36, def: 20, mov: 3, rng: 2, domain: "land", vehicle: true, value: 520,
    counter: ["commando","partisan"], tacticName: "🎵 約沙法讚美戰歌", tacticEn: "Anthem of Victory", tacticCost: 2, tacticType: "anthem",
    tacticDesc: "消耗2信心：2格內全體友軍士氣+30、攻擊激昂並回復20 HP！",
    tacticDescEn: "Cost 2 Faith: Boosts nearby allies (+30 Morale, +20 HP, ATK surge).",
    desc: "約沙法王軍前稱謝耶和華的利未詩班(代下20:21)。聲波遠擊與極強全軍鼓舞！",
    enDesc: "Inspiring 2-range support choir that rallies morale and heals troops."
  },
  armoredtrain: {
    name: "多坍火車火馬", en: "Chariots of Fire", roleZh: "疾風戰車", roleEn: "Fire Chariots",
    hp: 135, atk: 46, def: 26, mov: 5, rng: 1, domain: "land", vehicle: true, value: 660,
    counter: ["infantry","artillery","katyusha"], tacticName: "🐎 滿山火馬奔騰", tacticEn: "Celestial Charge", tacticCost: 3, tacticType: "burst",
    tacticDesc: "消耗3信心：疾馳突貫1.65倍傷害並粉碎目標防禦護盾！",
    tacticDescEn: "Cost 3 Faith: 1.65x charge that shatters enemy shields!",
    desc: "以利沙禱告所見滿山火車火馬(王下6:17)。陸上最高機動（MOV 5）突擊王牌！",
    enDesc: "Fastest land unit (MOV 5) with devastating shield-breaking charge."
  },
  sub: {
    name: "約拿深海大魚", en: "Great Fish of Jonah", roleZh: "深潛伏兵", roleEn: "Deep Leviathan",
    hp: 105, atk: 38, def: 18, mov: 4, rng: 1, domain: "water", vehicle: false, value: 330, waterOnly: true,
    counter: ["battleship","carrier"], tacticName: "🐋 魚腹禱告伏擊", tacticEn: "Abyssal Surge", tacticCost: 2, tacticType: "burst",
    tacticDesc: "消耗2信心：從深海暴起攻擊1.5倍傷害，並獲得閃避護盾！",
    tacticDescEn: "Cost 2 Faith: 1.5x aquatic ambush & gains Divine Shield.",
    desc: "「救恩出於耶和華！」(拿2:9)。深海特化單位，專門剋制大型遠洋帆船！",
    enDesc: "Stealthy aquatic unit that counters heavy battleships."
  },
  destroyer: {
    name: "約旦護航舟", en: "Jordan Escort Galley", roleZh: "快速戰艦", roleEn: "Escort Galley",
    hp: 115, atk: 36, def: 24, mov: 4, rng: 1, domain: "water", vehicle: false, value: 400,
    counter: ["sub","mtb"], tacticName: "⛵ 破浪撞角突進", tacticEn: "Ramming Prow", tacticCost: 2, tacticType: "burst",
    tacticDesc: "消耗2信心：高速撞擊敵船造成1.5倍傷害，剋制深海伏兵！",
    tacticDescEn: "Cost 2 Faith: 1.5x naval ram; counters abyssal creatures & skiffs.",
    desc: "靈活護航戰舟，專職掃蕩深海大魚伏兵與蘆葦快舟。",
    enDesc: "Fast naval escort that hunts abyssal creatures and light skiffs."
  },
  cruiser: {
    name: "加利利福音船", en: "Galilean Gospel Boat", roleZh: "近岸福音船", roleEn: "Gospel Galley",
    hp: 120, atk: 38, def: 24, mov: 3, rng: 2, domain: "water", vehicle: false, value: 450,
    counter: ["destroyer","infantry"], tacticName: "📢 湖面傳道平浪", tacticEn: "Coastal Grace", tacticCost: 2, tacticType: "heal_aoe",
    tacticDesc: "消耗2信心：湖面揚聲威懾敵陣，或為2格內友軍回復30 HP！",
    tacticDescEn: "Cost 2 Faith: Ranged 2-tile strike or +30 HP AoE heal.",
    desc: "主耶穌向岸邊眾人講道的加利利船，具備2格水面遠攻與沿岸醫治支援。",
    enDesc: "2-range gospel boat capable of supporting coastal land troops."
  },
  battleship: {
    name: "保羅遠洋大帆船", en: "Alexandrian Galleon", roleZh: "遠洋巨艦", roleEn: "Mission Flagship",
    hp: 155, atk: 48, def: 32, mov: 3, rng: 3, domain: "water", vehicle: false, value: 800,
    counter: ["cruiser","destroyer","tank"], tacticName: "⚓ 乘風宣教巨浪", tacticEn: "Oceanic Surge", tacticCost: 3, tacticType: "aoe",
    tacticDesc: "消耗3信心：3格跨海狂瀾奔湧，威懾並橫掃海面與沿岸敵軍！",
    tacticDescEn: "Cost 3 Faith: 3-tile broadside wave across sea & shore!",
    desc: "亞歷山大遠洋大帆船(徒27:6)。海上最強戰力與3格射程（RNG 3），橫跨地中海！",
    enDesc: "Supreme heavy galleon (RNG 3, 48 ATK) dominating sea and coast."
  },
  carrier: {
    name: "得人漁船", en: "Fisher of Men", roleZh: "撒網輔助", roleEn: "Netting Vessel",
    hp: 125, atk: 34, def: 26, mov: 3, rng: 2, domain: "water", vehicle: false, value: 520,
    counter: ["mtb","destroyer"], tacticName: "🕸️ 水深之處下網", tacticEn: "Cast the Net", tacticCost: 2, tacticType: "snare",
    tacticDesc: "消耗2信心：向目標撒網，造成傷害並使敵方士氣驟降40！",
    tacticDescEn: "Cost 2 Faith: Snares enemy ship, slashing its Morale by 40.",
    desc: "「把船開到水深之處下網」(路5:4)。能控場降敵士氣並遠距策應。",
    enDesc: "2-range vessel that snares enemies and crushes their morale."
  },
  mtb: {
    name: "尼羅河蒲草箱舟", en: "Reed Ark Skiff", roleZh: "蘆葦快舟", roleEn: "Reed Skiff",
    hp: 85, atk: 30, def: 18, mov: 5, rng: 1, domain: "water", vehicle: false, value: 310,
    counter: ["battleship","transport"], tacticName: "🌿 蘆葦神蹟隱蔽", tacticEn: "Reed Evasion", tacticCost: 1, tacticType: "shield",
    tacticDesc: "消耗1信心：進入隱蔽護盾狀態並回復25 HP。",
    tacticDescEn: "Cost 1 Faith: Gains Divine Shield & +25 HP.",
    desc: "保護嬰孩摩西的蒲草箱(出2:3)。極高機動（MOV 5），擅長突襲與護航奪點。",
    enDesc: "Ultra-fast water skiff (MOV 5) thriving in reeds & shallows."
  },
  transport: {
    name: "五餅二魚補給隊", en: "Manna & Loaves Supply", roleZh: "恩典輜重", roleEn: "Grace Supply",
    hp: 120, atk: 12, def: 28, mov: 3, rng: 1, domain: "water", amphib: true, vehicle: false, value: 360, noAttack: true,
    counter: [], tacticName: "🍞 祝謝擘餅飽足", tacticEn: "Multiply Loaves", tacticCost: 1, tacticType: "heal_aoe",
    tacticDesc: "消耗1信心：立即治療周圍2格所有友軍45 HP並提升20士氣！",
    tacticDescEn: "Cost 1 Faith: Massive +45 HP & +20 Morale to allies within 2 tiles!",
    desc: "水陸兩棲恩典補給隊！雖無攻擊力，但每回合自動為鄰近友軍回復25 HP，無論曠野或海洋皆可隨軍同行。",
    enDesc: "Amphibious healer; passively heals adjacent allies +25 HP on land or sea."
  }
};

/* ============ 3. 38 位聖經核心領袖 (五維屬靈恩賜 + 雙語金句 + 主動神蹟) ============ */
const BIBLICAL_HEROES = {
  yahweh: {
    id: "yahweh", name: "耶和華（神的靈）", enName: "Spirit of the Lord", title: "創造天地的自有永有者", enTitle: "Creator Almighty",
    ldr: 100, war: 95, int: 100, fai: 100, cha: 100, portraitImg: "assets/portrait-yahweh.jpg",
    ref: "創世記 1:2-3", enRef: "Genesis 1:2-3",
    quote: "神說：「要有光」，就有了光。", enQuote: "And God said, 'Let there be light,' and there was light.",
    duelCry: "「我從起初指明末後的事，我的籌算必立定！」", duelCryEn: "\"I declare the end from the beginning; My purpose shall stand!\"",
    skillName: "✨ 神說：要有光", skillEn: "Let There Be Light",
    skillDesc: "將全場空虛混沌(v)與荊棘(x)化為太初真光(L)，召喚2隊雲柱火柱，信心補滿至10！",
    skillDescEn: "Turns all Void(v) & Thorns(x) into Primeval Light(L), summons 2 Pillars, fills Faith to 10!"
  },
  adam: {
    id: "adam", name: "亞當與夏娃", enName: "Adam & Eve", title: "伊甸園修理看守者", enTitle: "Keepers of Eden",
    ldr: 76, war: 70, int: 78, fai: 82, cha: 84, portraitImg: "assets/portrait-adam.jpg",
    ref: "創世記 2:15", enRef: "Genesis 2:15",
    quote: "耶和華神將那人安置在伊甸園，使他修理，看守。", enQuote: "The LORD God took the man and put him in the Garden of Eden to work it and take care of it.",
    duelCry: "「女人的後裔要傷蛇的頭！」", duelCryEn: "\"The seed of the woman shall crush the serpent's head!\"",
    skillName: "🌳 生命樹庇蔭", skillEn: "Tree of Life",
    skillDesc: "全軍回復35 HP、披戴神聖護盾，信心+3。", skillDescEn: "Allies heal +35 HP, gain Divine Shield, +3 Faith."
  },
  noah: {
    id: "noah", name: "挪亞", enName: "Noah", title: "與神同行的義人", enTitle: "Builder of the Ark",
    ldr: 88, war: 72, int: 85, fai: 96, cha: 86, portraitImg: "assets/portrait-noah.jpg",
    ref: "創世記 6:22", enRef: "Genesis 6:22",
    quote: "挪亞就這樣行。凡神所吩咐他的，他都照樣行了。", enQuote: "Noah did everything just as God commanded him.",
    duelCry: "「虹在雲彩中，作神與地立約的記號！」", duelCryEn: "\"The rainbow in the clouds seals the everlasting covenant!\"",
    skillName: "🕊️ 鴿銜橄欖葉", skillEn: "Olive Branch Dove",
    skillDesc: "清除全場暗礁(r)，召喚2名天使信使，全軍回復30 HP並獲得護盾。", skillDescEn: "Clears reefs, summons 2 Sky Messengers, +30 HP & Shields."
  },
  abraham: {
    id: "abraham", name: "亞伯拉罕", enName: "Abraham", title: "信心之父", enTitle: "Father of Faith",
    ldr: 91, war: 82, int: 86, fai: 99, cha: 93, portraitImg: "assets/portrait-abraham.jpg",
    ref: "創世記 15:6", enRef: "Genesis 15:6",
    quote: "亞伯蘭信耶和華，耶和華就以此為他的義。", enQuote: "Abram believed the LORD, and He credited it to him as righteousness.",
    duelCry: "「在耶和華的山上必有預備！」", duelCryEn: "\"On the mountain of the LORD it will be provided!\"",
    skillName: "🔥 耶和華以勒築壇", skillEn: "Jehovah-Jireh Altar",
    skillDesc: "腳下化為伯特利祭壇(a)，信心+4，全軍回血+35與獲得護盾。", skillDescEn: "Creates Altar(a), +4 Faith, +35 HP & Shields to all."
  },
  jacob: {
    id: "jacob", name: "雅各／以色列", enName: "Jacob / Israel", title: "與神與人較力得勝者", enTitle: "Prince of Israel",
    ldr: 85, war: 80, int: 88, fai: 90, cha: 84, portraitImg: "assets/portrait-jacob.jpg",
    ref: "創世記 28:17", enRef: "Genesis 28:17",
    quote: "這不是別的，乃是神的殿，也是天的門！", enQuote: "How awesome is this place! This is none other than the house of God; this is the gate of heaven.",
    duelCry: "「你不給我祝福，我就不容你去！」", duelCryEn: "\"I will not let you go unless you bless me!\"",
    skillName: "🪜 伯特利天梯使者", skillEn: "Jacob's Ladder",
    skillDesc: "召喚撒拉弗聖壇炭與天使信使各1名助戰，全軍士氣+25。", skillDescEn: "Summons 1 Seraph & 1 Messenger; +25 Morale to all."
  },
  joseph: {
    id: "joseph", name: "約瑟", enName: "Joseph", title: "埃及解夢賢相", enTitle: "Governor of Egypt",
    ldr: 92, war: 74, int: 96, fai: 95, cha: 94, portraitImg: "assets/portrait-joseph.jpg",
    ref: "創世記 50:20", enRef: "Genesis 50:20",
    quote: "神的意思原是好的，要保全許多人的性命。", enQuote: "You intended to harm me, but God intended it for good to accomplish the saving of many lives.",
    duelCry: "「豈能沒有神，我這解夢豈不都在乎神嗎？」", duelCryEn: "\"Do not interpretations belong to God?\"",
    skillName: "🌾 豐年開倉賑糧", skillEn: "Storehouses of Plenty",
    skillDesc: "全軍HP補滿+45、全體披戴護盾，信心直接補滿至10！", skillDescEn: "Heals +45 HP, Shields all allies, fills Faith to 10!"
  },
  moses: {
    id: "moses", name: "摩西", enName: "Moses", title: "神人 · 出埃及領袖", enTitle: "Prophet of the Exodus",
    ldr: 96, war: 84, int: 93, fai: 98, cha: 95, portraitImg: "assets/portrait-moses.jpg",
    ref: "出埃及記 14:16", enRef: "Exodus 14:16",
    quote: "不要懼怕，只管站穩！看耶和華今天向你們所要施行的救恩。", enQuote: "Do not be afraid. Stand firm and you will see the deliverance the LORD will bring you today.",
    duelCry: "「耶和華是我的力量，我的詩歌，也成了我的拯救！」", duelCryEn: "\"The LORD is my strength and my defense; He has become my salvation!\"",
    skillName: "🌊 舉杖分開深水", skillEn: "Part the Waters",
    skillDesc: "將周圍3格水域化為乾地走廊(b)，全軍披戴護盾並回復30 HP！", skillDescEn: "Parts water within 3 tiles into dry path(b), +30 HP & Shields."
  },
  joshua: {
    id: "joshua", name: "約書亞", enName: "Joshua", title: "耶和華軍隊的元帥", enTitle: "Commander of Canaan",
    ldr: 95, war: 93, int: 85, fai: 94, cha: 90, portraitImg: "assets/portrait-joshua.jpg",
    ref: "約書亞記 1:9", enRef: "Joshua 1:9",
    quote: "你當剛強壯膽！不要懼怕，也不要驚惶。", enQuote: "Be strong and courageous. Do not be afraid; do not be discouraged.",
    duelCry: "「至於我和我家，我們必定事奉耶和華！」", duelCryEn: "\"As for me and my household, we will serve the LORD!\"",
    skillName: "📯 繞城吹角塌牆", skillEn: "Trumpets of Jericho",
    skillDesc: "震毀全場石牆(t)/廢墟(u)/荊棘(x)，全軍獲得剛強護盾並重創敵軍士氣！", skillDescEn: "Shatters walls/thorns, shields allies, slashes enemy Morale."
  },
  caleb: {
    id: "caleb", name: "迦勒", enName: "Caleb", title: "專一跟從神的老將", enTitle: "Conqueror of Hebron",
    ldr: 88, war: 91, int: 80, fai: 96, cha: 87, portraitImg: "assets/portrait-caleb.jpg",
    ref: "約書亞記 14:12", enRef: "Joshua 14:12",
    quote: "求你將耶和華那日應許我的這山地給我！", enQuote: "Now give me this hill country that the LORD promised me that day!",
    duelCry: "「我們足能得勝，亞衲族算不得什麼！」", duelCryEn: "\"We can certainly do it! The giants are bread for us!\"",
    skillName: "⛰️ 攻取希伯崙山地", skillEn: "Take This Mountain",
    skillDesc: "將全場高山(m)化為坦途(=)，並將1名門徒晉升為信德藤牌衛隊！", skillDescEn: "Flattens mountains to roads, promotes 1 Pilgrim to Phalanx."
  },
  deborah: {
    id: "deborah", name: "底波拉與巴拉", enName: "Deborah & Barak", title: "棕樹下女先知與士師", enTitle: "Prophetess & Judge",
    ldr: 93, war: 85, int: 92, fai: 94, cha: 95, portraitImg: "assets/portrait-deborah.jpg",
    ref: "士師記 5:20", enRef: "Judges 5:20",
    quote: "星宿從天上爭戰，基順古河把敵人沖沒！", enQuote: "From the heavens the stars fought; the river Kishon swept them away!",
    duelCry: "「耶和華豈不在你前頭行嗎？」", duelCryEn: "\"Has not the LORD gone ahead of you?\"",
    skillName: "🌟 星宿爭戰洪流", skillEn: "Stars & Kishon Flood",
    skillDesc: "對全場敵方鐵車戰車造成45點天災傷害，全軍獲護盾！", skillDescEn: "Deals 45 flood damage to enemy vehicles & shields all allies."
  },
  gideon: {
    id: "gideon", name: "基甸", enName: "Gideon", title: "大能的勇士 · 三百角號", enTitle: "Mighty Warrior",
    ldr: 90, war: 89, int: 91, fai: 90, cha: 88, portraitImg: wikiThumb("Dore joshua sun.jpg"),
    ref: "士師記 7:20", enRef: "Judges 7:20",
    quote: "耶和華和基甸的刀！", enQuote: "A sword for the LORD and for Gideon!",
    duelCry: "「三百人吹角打破瓶子，神必使敵營大亂！」", duelCryEn: "\"Blow the trumpets, break the jars, and watch the host flee!\"",
    skillName: "🔥 打破瓦瓶舉火把", skillEn: "Torches & Pitchers",
    skillDesc: "在身旁召喚2名基甸火把勇士，敵軍全體士氣-25，信心+2！", skillDescEn: "Summons 2 Torchbearers, drops all enemy Morale -25, +2 Faith."
  },
  jephthah: {
    id: "jephthah", name: "耶弗他", enName: "Jephthah", title: "基列大能勇士", enTitle: "Warrior of Gilead",
    ldr: 86, war: 90, int: 79, fai: 85, cha: 80, portraitImg: wikiThumb("Gustave Dore Jephtha.jpg"),
    ref: "士師記 11:29", enRef: "Judges 11:29",
    quote: "耶和華的靈降在耶弗他身上。", enQuote: "Then the Spirit of the LORD came on Jephthah.",
    duelCry: "「耶和華今日必作審判官！」", duelCryEn: "\"Let the LORD, the Judge, decide the dispute this day!\"",
    skillName: "⚔️ 基列精兵衝鋒", skillEn: "Gilead Charge",
    skillDesc: "召喚1隊信德藤牌衛隊，全軍回復25 HP並獲護盾。", skillDescEn: "Summons 1 Heavy Phalanx; +25 HP & Shields to all."
  },
  samson: {
    id: "samson", name: "參孫", enName: "Samson", title: "拿細耳大力士", enTitle: "Nazarite Champion",
    ldr: 72, war: 99, int: 70, fai: 84, cha: 78, portraitImg: wikiThumb("Dore-SamsonSlayingTheLion.jpg"),
    ref: "士師記 15:18", enRef: "Judges 15:18",
    quote: "主耶和華啊，求你眷念我！賜我這一次的力量！", enQuote: "Sovereign LORD, remember me. Please, God, strengthen me just once more!",
    duelCry: "「神靈大大感動，千人如草芥！」", duelCryEn: "\"The Spirit of the LORD rushes upon me with mighty power!\"",
    skillName: "🏛️ 撼動神廟雙柱", skillEn: "Shatter the Pillars",
    skillDesc: "重創周圍2格所有敵軍55 HP並獲得護盾！", skillDescEn: "Deals 55 shockwave dmg to enemies within 2 tiles & shields self."
  },
  ruth: {
    id: "ruth", name: "路得與波阿斯", enName: "Ruth & Boaz", title: "投靠神翅膀下的賢婦", enTitle: "Kindred Redeemer",
    ldr: 80, war: 68, int: 85, fai: 95, cha: 98, portraitImg: wikiThumb("Dore Bible The Gleaners.jpg"),
    ref: "路得記 1:16", enRef: "Ruth 1:16",
    quote: "你的國就是我的國，你的神就是我的神。", enQuote: "Your people will be my people and your God my God.",
    duelCry: "「願你投靠耶和華翅膀下，滿得祂的賞賜！」", duelCryEn: "\"May you be richly rewarded by the LORD under whose wings you take refuge!\"",
    skillName: "🌾 伯利恆麥田飽足", skillEn: "Harvest of Bethlehem",
    skillDesc: "全軍回復40 HP、獲神聖護盾，信心+4！", skillDescEn: "Heals +40 HP, Shields all allies, +4 Faith!"
  },
  samuel: {
    id: "samuel", name: "撒母耳", enName: "Samuel", title: "立以便以謝石的先知", enTitle: "Prophet of Ebenezer",
    ldr: 92, war: 74, int: 95, fai: 98, cha: 94, portraitImg: wikiThumb("Dore Return of the Spies From the Land of Promise.jpg"),
    ref: "撒母耳記上 7:12", enRef: "1 Samuel 7:12",
    quote: "到如今耶和華都幫助我們（以便以謝）！", enQuote: "Thus far the LORD has helped us (Ebenezer).",
    duelCry: "「聽命勝於獻祭，順從勝於公羊的脂油！」", duelCryEn: "\"To obey is better than sacrifice!\"",
    skillName: "🪨 米斯巴雷聲震敵", skillEn: "Thunder at Mizpah",
    skillDesc: "驚亂敵營！我方獲得連續行動兩回合並全軍回血25 HP！", skillDescEn: "Grants an Extra Turn & heals all allies +25 HP!"
  },
  jonathan: {
    id: "jonathan", name: "約拿單", enName: "Jonathan", title: "密抹崖信心勇士", enTitle: "Hero of Michmash",
    ldr: 88, war: 91, int: 84, fai: 94, cha: 93, portraitImg: wikiThumb("Combat between Soldiers of Ish-bosheth and David V-1.png"),
    ref: "撒母耳記上 14:6", enRef: "1 Samuel 14:6",
    quote: "耶和華使人得勝，不在乎人多人少！", enQuote: "Nothing can hinder the LORD from saving, whether by many or by few.",
    duelCry: "「或者耶和華為我們施展能力！」", duelCryEn: "\"Perhaps the LORD will act in our behalf!\"",
    skillName: "🧗 密抹攀崖奇襲", skillEn: "Michmash Climb",
    skillDesc: "召喚2名曠野開路先鋒助陣，全軍士氣+25與獲護盾。", skillDescEn: "Summons 2 Pathfinders; +25 Morale & Shields to all."
  },
  david: {
    id: "david", name: "大衛王", enName: "King David", title: "合神心意的君王", enTitle: "Shepherd King",
    ldr: 95, war: 96, int: 90, fai: 97, cha: 98, portraitImg: "assets/portrait-david.jpg",
    ref: "撒母耳記上 17:45", enRef: "1 Samuel 17:45",
    quote: "我來攻擊你，是靠著萬軍之耶和華的名！", enQuote: "I come against you in the name of the LORD Almighty!",
    duelCry: "「爭戰的勝敗全在乎耶和華！」", duelCryEn: "\"The battle is the LORD's, and He will give all of you into our hands!\"",
    skillName: "🪨 以拉谷五顆溪石", skillEn: "Five Smooth Stones",
    skillDesc: "精準機弦重創場上最強敵方非王精銳（直擊80傷害或一擊擊倒）！", skillDescEn: "Sling strike dealing 80 piercing damage to strongest non-boss foe!"
  },
  solomon: {
    id: "solomon", name: "所羅門王", enName: "King Solomon", title: "建殿智慧之王", enTitle: "King of Wisdom",
    ldr: 90, war: 72, int: 100, fai: 88, cha: 94, portraitImg: wikiThumb("Judgement of Solomon.jpg"),
    ref: "列王紀上 8:11", enRef: "1 Kings 8:11",
    quote: "耶和華的榮光充滿了殿。", enQuote: "The glory of the LORD filled His temple.",
    duelCry: "「敬畏耶和華是智慧的開端！」", duelCryEn: "\"The fear of the LORD is the beginning of wisdom!\"",
    skillName: "☁️ 聖殿榮雲降臨", skillEn: "Temple Glory Cloud",
    skillDesc: "召喚1隊利未讚美詩班，全軍回血+35、獲護盾並信心+3。", skillDescEn: "Summons 1 Praise Choir; +35 HP, Shields & +3 Faith."
  },
  elijah: {
    id: "elijah", name: "以利亞", enName: "Prophet Elijah", title: "迦密山求火先知", enTitle: "Prophet of Fire",
    ldr: 88, war: 86, int: 91, fai: 99, cha: 89, portraitImg: "assets/portrait-elijah.jpg",
    ref: "列王紀上 18:38", enRef: "1 Kings 18:38",
    quote: "耶和華是神！耶和華是神！", enQuote: "The LORD—He is God! The LORD—He is God!",
    duelCry: "「你們心持兩意要到幾時呢？火降下來吧！」", duelCryEn: "\"How long will you waver between two opinions? Let fire fall!\"",
    skillName: "🔥 迦密山天火降臨", skillEn: "Fire from Heaven",
    skillDesc: "召喚雲柱火柱與多坍火車火馬助陣，對敵前鋒造成35火焰傷害！", skillDescEn: "Summons Pillar of Fire & Fire Chariots; burns nearest foes."
  },
  elisha: {
    id: "elisha", name: "以利沙", enName: "Prophet Elisha", title: "承接雙倍感動的先知", enTitle: "Double-Portion Prophet",
    ldr: 87, war: 78, int: 94, fai: 97, cha: 91, portraitImg: wikiThumb("Gustave Doré - 2 Kings 2 - 11.jpg"),
    ref: "列王紀下 6:17", enRef: "2 Kings 6:17",
    quote: "不要懼怕！與我們同在的，比與他們同在的更多。", enQuote: "Don't be afraid. Those who are with us are more than those who are with them.",
    duelCry: "「求耶和華開這少年人的眼目！」", duelCryEn: "\"Open his eyes, LORD, so that he may see the chariots of fire!\"",
    skillName: "🐎 滿山火車火馬", skillEn: "Chariots of Dothan",
    skillDesc: "召喚1隊多坍火車火馬，點亮全場警戒網並全軍獲護盾！", skillDescEn: "Summons Fire Chariots, reveals threat grid & shields all."
  },
  jehoshaphat: {
    id: "jehoshaphat", name: "約沙法王", enName: "King Jehoshaphat", title: "詩班讚美破敵之王", enTitle: "King of Praise",
    ldr: 91, war: 80, int: 86, fai: 94, cha: 92, portraitImg: wikiThumb("Dore joshua crossing.jpg"),
    ref: "歷代志下 20:21", enRef: "2 Chronicles 20:21",
    quote: "當稱謝耶和華，因祂的慈愛永遠長存！", enQuote: "Give thanks to the LORD, for His love endures forever!",
    duelCry: "「我們無力抵擋，我們的眼目單仰望祢！」", duelCryEn: "\"We do not know what to do, but our eyes are on You!\"",
    skillName: "🎵 讚美伏兵破敵", skillEn: "Ambush by Praise",
    skillDesc: "召喚1隊利未詩班，並使隨機2名敵方部隊互相混亂受創40 HP！", skillDescEn: "Summons Praise Choir; confuses enemies (-40 HP to 2 foes)."
  },
  hezekiah: {
    id: "hezekiah", name: "希西家王", enName: "King Hezekiah", title: "聖殿展書禱告之王", enTitle: "Righteous Reformer",
    ldr: 90, war: 78, int: 89, fai: 96, cha: 91, portraitImg: wikiThumb("Angel decimates Sennacherib's army (89398167).jpg"),
    ref: "列王紀下 19:14", enRef: "2 Kings 19:14",
    quote: "唯有你是天下萬國的神，你曾創造天地！", enQuote: "You alone are God over all the kingdoms of the earth.",
    duelCry: "「與他同在的是肉臂，與我們同在的是耶和華！」", duelCryEn: "\"With him is only the arm of flesh, but with us is the LORD our God!\"",
    skillName: "👼 夜間天使護城", skillEn: "Angel of Zion",
    skillDesc: "重創逼近我方的最強敵將60 HP，全軍回復30 HP並披戴護盾！", skillDescEn: "Strikes nearest enemy vanguard (60 dmg); +30 HP & Shields."
  },
  isaiah: {
    id: "isaiah", name: "以賽亞", enName: "Prophet Isaiah", title: "見主寶座的福音先知", enTitle: "Messianic Prophet",
    ldr: 85, war: 74, int: 96, fai: 98, cha: 92, portraitImg: wikiThumb("Ezekiel’s Vision of the Valley of Dry Bones.jpg"),
    ref: "以賽亞書 6:8", enRef: "Isaiah 6:8",
    quote: "我在這裡，請差遣我！", enQuote: "Here am I. Send me!",
    duelCry: "「但那等候耶和華的，必從新得力！」", duelCryEn: "\"Those who hope in the LORD will renew their strength!\"",
    skillName: "🔥 撒拉弗紅炭潔淨", skillEn: "Seraphic Coal",
    skillDesc: "召喚1名撒拉弗聖壇炭，全軍獲得護盾並回血30 HP。", skillDescEn: "Summons Seraph Striker; +30 HP & Shields to all."
  },
  jeremiah: {
    id: "jeremiah", name: "耶利米", enName: "Prophet Jeremiah", title: "流淚守望的先知", enTitle: "Weeping Prophet",
    ldr: 82, war: 68, int: 92, fai: 97, cha: 90, portraitImg: wikiThumb("Le prophète Jérémie à la dictée, par Gustave Doré.jpg"),
    ref: "耶利米書 29:11", enRef: "Jeremiah 29:11",
    quote: "我知道我向你們所懷的意念是賜平安的意念，要叫你們末後有指望。", enQuote: "For I know the plans I have for you, plans to give you hope and a future.",
    duelCry: "「耶和華與我同在，好像甚可怕的勇士！」", duelCryEn: "\"The LORD is with me like a mighty warrior!\"",
    skillName: "📜 賜平安與指望", skillEn: "Future & Hope",
    skillDesc: "信心+4，全軍回血+40 HP並解除低落士氣！", skillDescEn: "+4 Faith, heals +40 HP & restores full Morale!"
  },
  ezekiel: {
    id: "ezekiel", name: "以西結", enName: "Prophet Ezekiel", title: "見枯骨復生異象的先知", enTitle: "Prophet of Dry Bones",
    ldr: 86, war: 78, int: 94, fai: 96, cha: 87, portraitImg: "assets/portrait-ezekiel.jpg",
    ref: "以西結書 37:10", enRef: "Ezekiel 37:10",
    quote: "氣息就進入骸骨，骸骨便活了，並且站起來，成為極大的軍隊！", enQuote: "Breath entered them; they came to life and stood up on their feet—a vast army.",
    duelCry: "「枯骨啊，要聽耶和華的話！」", duelCryEn: "\"Dry bones, hear the word of the LORD!\"",
    skillName: "🌬️ 氣息吹入成大軍", skillEn: "Breath of Life",
    skillDesc: "召喚信德藤牌與基甸勇士各1名，並復活或大補全軍35 HP！", skillDescEn: "Summons 1 Phalanx + 1 Raider & heals all +35 HP."
  },
  daniel: {
    id: "daniel", name: "但以理", enName: "Prophet Daniel", title: "三時禱告的智慧先知", enTitle: "Counselor of Babylon",
    ldr: 90, war: 75, int: 99, fai: 99, cha: 93, portraitImg: "assets/portrait-daniel.jpg",
    ref: "但以理書 6:22", enRef: "Daniel 6:22",
    quote: "我的神差遣使者，封住獅子的口，叫獅子不傷我！", enQuote: "My God sent His angel, and He shut the mouths of the lions.",
    duelCry: "「惟獨認識神的子民必剛強行事！」", duelCryEn: "\"The people who know their God shall stand firm and take action!\"",
    skillName: "🦁 封住獅口得額外回合", skillEn: "Shut Lions' Mouths",
    skillDesc: "神差使者鎮壓敵陣！獲得連續行動兩回合並全軍護盾！", skillDescEn: "Grants Extra Turn + Divine Shield to all allies!"
  },
  jonah: {
    id: "jonah", name: "約拿", enName: "Prophet Jonah", title: "魚腹悔改宣教先知", enTitle: "Messenger to Nineveh",
    ldr: 76, war: 70, int: 83, fai: 84, cha: 82, portraitImg: "assets/portrait-jonah.jpg",
    ref: "約拿書 2:9", enRef: "Jonah 2:9",
    quote: "救恩出於耶和華！", enQuote: "Salvation comes from the LORD!",
    duelCry: "「我在患難中求告耶和華，祂就應允我！」", duelCryEn: "\"In my distress I called to the LORD, and He answered me!\"",
    skillName: "🐋 深海大魚護航", skillEn: "Leviathan Escort",
    skillDesc: "召喚約拿深海大魚助戰，全艦回復35 HP並披戴護盾。", skillDescEn: "Summons Great Fish; +35 HP & Shields to fleet."
  },
  ezra: {
    id: "ezra", name: "文士以斯拉", enName: "Ezra the Scribe", title: "考究遵行律法的祭司", enTitle: "Scribe of the Law",
    ldr: 85, war: 66, int: 97, fai: 96, cha: 91, portraitImg: "assets/portrait-ezra.jpg",
    ref: "以斯拉記 7:10", enRef: "Ezra 7:10",
    quote: "以斯拉定志考究遵行耶和華的律法。", enQuote: "Ezra had devoted himself to the study and observance of the Law of the LORD.",
    duelCry: "「因靠耶和華而得的喜樂是你們的力量！」", duelCryEn: "\"The joy of the LORD is your strength!\"",
    skillName: "📖 水門宣讀律法書", skillEn: "Reading the Law",
    skillDesc: "信心+3，全軍回血30 HP並將1名門徒晉升為聖靈寶劍！", skillDescEn: "+3 Faith, +30 HP to all, promotes 1 Pilgrim to Sword of Spirit."
  },
  esther: {
    id: "esther", name: "以斯帖王后", enName: "Queen Esther", title: "為本族禁食請命王后", enTitle: "Queen of Courage",
    ldr: 89, war: 70, int: 92, fai: 95, cha: 99, portraitImg: "assets/portrait-esther.jpg",
    ref: "以斯帖記 4:14", enRef: "Esther 4:14",
    quote: "焉知妳得了王后的位分，不是為現今的機會嗎？", enQuote: "Who knows but that you have come to your royal position for such a time as this?",
    duelCry: "「我若死就死吧！神必為猶大人興起解脫！」", duelCryEn: "\"If I perish, I perish!\"",
    skillName: "👑 金杖伸出翻轉危局", skillEn: "Royal Golden Scepter",
    skillDesc: "信心+3，全軍回血35 HP與護盾，並晉升1名門徒！", skillDescEn: "+3 Faith, +35 HP & Shields, promotes 1 Pilgrim."
  },
  nehemiah: {
    id: "nehemiah", name: "尼希米", enName: "Nehemiah", title: "五十二日重修城垣省長", enTitle: "Rebuilder of Jerusalem",
    ldr: 94, war: 84, int: 90, fai: 95, cha: 91, portraitImg: "assets/portrait-nehemiah.jpg",
    ref: "尼希米記 2:20", enRef: "Nehemiah 2:20",
    quote: "天上的神必使我們亨通。我們作祂僕人的，要起來建造！", enQuote: "The God of heaven will give us success. We His servants will start rebuilding.",
    duelCry: "「不要怕他們！當記念主是大而可畏的！」", duelCryEn: "\"Do not be afraid of them. Remember the Lord, who is great and awesome!\"",
    skillName: "🧱 一手作工一手兵器", skillEn: "Trowel & Sword",
    skillDesc: "修復荒垣(u)為守望石牆(t)，全軍獲得護盾與+30 HP！", skillDescEn: "Fortifies ruins to walls; grants Shields & +30 HP to all."
  },
  malachi: {
    id: "malachi", name: "瑪拉基", enName: "Prophet Malachi", title: "預言公義日頭的先知", enTitle: "Messenger of Dawn",
    ldr: 82, war: 72, int: 91, fai: 95, cha: 86, portraitImg: wikiThumb("Prophet Amos (89471482).jpg"),
    ref: "瑪拉基書 4:2", enRef: "Malachi 4:2",
    quote: "必有公義的日頭出現，其光線有醫治之能！", enQuote: "The sun of righteousness will rise with healing in its rays!",
    duelCry: "「萬軍之耶和華必如煉金之人的火！」", duelCryEn: "\"He will be like a refiner's fire!\"",
    skillName: "🌅 公義日頭醫治之光", skillEn: "Sun of Righteousness",
    skillDesc: "荊棘(x)化為真光(L)，召喚雲柱火柱並治療全軍35 HP！", skillDescEn: "Turns thorns to Light, summons Fire Pillar & heals +35 HP."
  },
  jesus: {
    id: "jesus", name: "主耶穌基督", enName: "Jesus Christ", title: "萬王之王 · 道路真理生命", enTitle: "King of Kings",
    ldr: 100, war: 98, int: 100, fai: 100, cha: 100, portraitImg: wikiThumb("Dore Bible Sermon on the Mount.jpg"),
    ref: "約翰福音 14:6", enRef: "John 14:6",
    quote: "在世上你們有苦難，但你們可以放心，我已經勝了世界！", enQuote: "In this world you will have trouble. But take heart! I have overcome the world.",
    duelCry: "「住了吧！靜了吧！我就是復活，我就是生命！」", duelCryEn: "\"Quiet! Be still! I am the resurrection and the life!\"",
    skillName: "✝️ 平靜風浪與復活大能", skillEn: "Peace Be Still",
    skillDesc: "清除全場荊棘與暗礁，信心補滿至10，全軍大回血+50 HP、護盾並晉升1名門徒！", skillDescEn: "Clears all hazards, Faith=10, +50 HP & Shields to all, promotes 1 Pilgrim!"
  },
  johnbaptist: {
    id: "johnbaptist", name: "施洗約翰", enName: "John the Baptist", title: "曠野的呼聲", enTitle: "Voice in the Wilderness",
    ldr: 86, war: 84, int: 88, fai: 99, cha: 92, portraitImg: wikiThumb("DoreJohntheBaptistPreachingintheWilderness.jpg"),
    ref: "約翰福音 1:29", enRef: "John 1:29",
    quote: "看哪，神的羔羊，除去世人罪孽的！", enQuote: "Look, the Lamb of God, who takes away the sin of the world!",
    duelCry: "「祂必興旺，我必衰微！」", duelCryEn: "\"He must become greater; I must become less!\"",
    skillName: "🦗 預備主道修直路", skillEn: "Prepare the Way",
    skillDesc: "荊棘與廢墟化為大道(=)，召喚1名曠野開路先鋒助戰！", skillDescEn: "Clears hazards into roads, summons 1 Pathfinder."
  },
  peter: {
    id: "peter", name: "使徒彼得", enName: "Apostle Peter", title: "教會柱石 · 得人漁夫", enTitle: "Apostle Peter",
    ldr: 92, war: 88, int: 85, fai: 95, cha: 94, portraitImg: "assets/portrait-peter.jpg",
    ref: "使徒行傳 2:38", enRef: "Acts 2:38",
    quote: "我奉拿撒勒人耶穌基督的名，叫你起來行走！", enQuote: "In the name of Jesus Christ of Nazareth, walk!",
    duelCry: "「除祂以外，別無拯救！」", duelCryEn: "\"Salvation is found in no one else!\"",
    skillName: "🕊️ 五旬節聖靈充滿", skillEn: "Pentecostal Fire",
    skillDesc: "晉升最多2名信心門徒為精銳兵種，全軍回血+30與信心+2！", skillDescEn: "Promotes up to 2 Pilgrims, +30 HP to all, +2 Faith!"
  },
  stephen: {
    id: "stephen", name: "司提反", enName: "Stephen", title: "滿得恩惠能力的執事", enTitle: "First Martyr",
    ldr: 84, war: 76, int: 94, fai: 99, cha: 95, portraitImg: wikiThumb("The Death of Stephen by Gustave Doré.jpg"),
    ref: "使徒行傳 7:55", enRef: "Acts 7:55",
    quote: "我看見天開了，人子站在神的右邊！", enQuote: "Look, I see heaven open and the Son of Man standing at the right hand of God!",
    duelCry: "「主啊，不要將這罪歸於他們！」", duelCryEn: "\"Lord, do not hold this sin against them!\"",
    skillName: "✨ 天開見主榮耀", skillEn: "Heavens Opened",
    skillDesc: "召喚1名撒拉弗聖壇炭，信心+3，全軍披戴護盾！", skillDescEn: "Summons 1 Seraph Striker, +3 Faith & Shields all."
  },
  philip: {
    id: "philip", name: "傳福音者腓利", enName: "Philip the Evangelist", title: "曠野解經傳道執事", enTitle: "Evangelist Philip",
    ldr: 84, war: 75, int: 91, fai: 95, cha: 93, portraitImg: wikiThumb("DoreStPaulPreachingtotheThessalonians.jpg"),
    ref: "使徒行傳 8:35", enRef: "Acts 8:35",
    quote: "腓利就開口從這經上起，對他傳講耶穌。", enQuote: "Philip began with that very passage of Scripture and told him the good news about Jesus.",
    duelCry: "「看哪，這裡有水，有什麼妨礙呢？」", duelCryEn: "\"Look, here is water. What can stand in the way?\"",
    skillName: "💧 曠野活水喜樂", skillEn: "Living Water Joy",
    skillDesc: "召喚1名天使信使，全軍回復35 HP、獲護盾並信心+3！", skillDescEn: "Summons 1 Sky Messenger, +35 HP, Shields & +3 Faith."
  },
  paul: {
    id: "paul", name: "使徒保羅", enName: "Apostle Paul", title: "外邦人的使徒", enTitle: "Apostle to the Nations",
    ldr: 95, war: 86, int: 99, fai: 99, cha: 94, portraitImg: "assets/portrait-paul.jpg",
    ref: "提摩太後書 4:7", enRef: "2 Timothy 4:7",
    quote: "那美好的仗我已經打過了，當跑的路我已經跑盡了，所信的道我已經守住了。", enQuote: "I have fought the good fight, I have finished the race, I have kept the faith.",
    duelCry: "「誰能使我們與基督的愛隔絕呢？靠主得勝有餘！」", duelCryEn: "\"In all these things we are more than conquerors through Him!\"",
    skillName: "⚔️ 神的全副軍裝", skillEn: "Armor of God",
    skillDesc: "召喚1隊聖靈寶劍真道，全軍回血+35 HP並全體披戴護盾！", skillDescEn: "Summons 1 Sword of the Spirit, +35 HP & Shields to all!"
  },
  john: {
    id: "john", name: "使徒約翰", enName: "Apostle John", title: "主所愛的門徒 · 啟示先見", enTitle: "Beloved Disciple",
    ldr: 90, war: 78, int: 97, fai: 99, cha: 98, portraitImg: wikiThumb("Gustave Doré - St. John's vision of death.jpg"),
    ref: "啟示錄 21:4", enRef: "Revelation 21:4",
    quote: "神要擦去他們一切的眼淚；不再有死亡。", enQuote: "He will wipe every tear from their eyes. There will be no more death.",
    duelCry: "「看哪，神的帳幕在人間！我必快來！」", duelCryEn: "\"Look! God's dwelling place is now among the people!\"",
    skillName: "🌈 新耶路撒冷榮光", skillEn: "New Jerusalem Glory",
    skillDesc: "召喚1名撒拉弗聖壇炭，信心+3，全軍回血+40 HP與獲護盾！", skillDescEn: "Summons 1 Seraph Striker, +3 Faith, +40 HP & Shields."
  }
};

/* ============ 4. 12 件聖物與神的全副軍裝 (Equippable Relics) ============ */
const RELICS = [
  { id: "r_belt",   icon: "🎗️", name: "真理束腰", en: "Belt of Truth", need: 0, bonusDesc: "全軍起始士氣 +15，攻擊 +10%", enBonus: "+15 Starting Morale, +10% ATK", apply: { atkPct: 0.10, morale: 15 } },
  { id: "r_breast", icon: "🦺", name: "公義護心鏡", en: "Breastplate of Righteousness", need: 0, bonusDesc: "全軍防禦 +15%，最大HP +15", enBonus: "+15% DEF, +15 Max HP", apply: { defPct: 0.15, hpFlat: 15 } },
  { id: "r_shoes",  icon: "👟", name: "平安福音鞋", en: "Gospel Shoes of Peace", need: 2, bonusDesc: "所有陸軍移動力 +1 (或水域艦船+1)", enBonus: "+1 MOV to all units", apply: { movFlat: 1 } },
  { id: "r_shield", icon: "🛡️", name: "信德大藤牌", en: "Shield of Faith", need: 4, bonusDesc: "全體我方前鋒開局自動獲得神聖護盾", enBonus: "Allies start with Divine Shield", apply: { startShield: true } },
  { id: "r_helmet", icon: "⛑️", name: "救恩頭盔", en: "Helmet of Salvation", need: 8, bonusDesc: "每回合自動恢復全軍 +8 HP", enBonus: "+8 HP regeneration every turn", apply: { regen: 8 } },
  { id: "r_sword",  icon: "⚔️", name: "聖靈寶劍", en: "Sword of the Spirit", need: 12, bonusDesc: "全軍攻擊 +18%，夾擊連攜傷害額外 +15%", enBonus: "+18% ATK, +15% Combo bonus", apply: { atkPct: 0.18, comboPct: 0.15 } },
  { id: "r_staff",  icon: "🌿", name: "亞倫發芽的杖", en: "Aaron's Budding Staff", need: 18, bonusDesc: "開局信心 +3，神蹟消耗 -1（最低1）", enBonus: "+3 Starting Faith, -1 Miracle Cost", apply: { faithStart: 3, miracleDisc: 1 } },
  { id: "r_lyre",   icon: "🪕", name: "大衛金色詩琴", en: "David's Golden Lyre", need: 25, bonusDesc: "戰法與神蹟治療量 +40%，每回合信心+1", enBonus: "+40% Healing potency", apply: { healPct: 0.40 } },
  { id: "r_torch",  icon: "🔥", name: "基甸火把與角", en: "Gideon's Torch & Horn", need: 35, bonusDesc: "攻擊時額外削減敵方 15 點士氣", enBonus: "Attacks drain 15 extra enemy Morale", apply: { moraleDrain: 15 } },
  { id: "r_mantle", icon: "🧥", name: "以利亞的外衣", en: "Elijah's Mantle", need: 50, bonusDesc: "領袖五維屬性全 +6，雙倍主動技回響", enBonus: "+6 to all Hero Stats", apply: { heroBoost: 6 } },
  { id: "r_scroll", icon: "📜", name: "庇哩亞聖卷", en: "Scroll of Berea", need: 75, bonusDesc: "查經答對額外 +2 信心，經驗值獲取雙倍", enBonus: "+2 Quiz Faith bonus, 2x Unit EXP", apply: { expMult: 2, quizBonus: 2 } },
  { id: "r_crown",  icon: "👑", name: "錫安公義冠冕", en: "Crown of Righteousness", need: 100, bonusDesc: "全軍 ATK/DEF +25%、HP +30，尊榮加冕", enBonus: "+25% ATK/DEF, +30 Max HP", apply: { atkPct: 0.25, defPct: 0.25, hpFlat: 30 } }
];

/* ============ 5. 聖曆七日與榮譽徽章 ============ */
const CREATION_DAYS = [
  { day: 1, name: "第一日 · 神說要有光", en: "Day 1 · Let There Be Light", ref: "Gen 1:3", desc: "真光普照，視野清明，全軍會心一擊率+10%。", enDesc: "Light shines; +10% Crit chance." },
  { day: 2, name: "第二日 · 諸水之間空氣", en: "Day 2 · Expanse of Sky", ref: "Gen 1:6", desc: "天窗敞開，飛翼與遠程單位攻擊+10%。", enDesc: "Sky opens; +10% Air/Ranged ATK." },
  { day: 3, name: "第三日 · 青草結果之樹", en: "Day 3 · Land & Trees", ref: "Gen 1:11", desc: "樹林與草地駐軍每回合回復+8 HP。", enDesc: "Vegetation heals +8 HP in woods/plains." },
  { day: 4, name: "第四日 · 星宿光體節令", en: "Day 4 · Sun, Moon & Stars", ref: "Gen 1:14", desc: "星宿指引，全軍士氣回復+10。", enDesc: "Stars guide; +10 Morale to all." },
  { day: 5, name: "第五日 · 水中魚與飛鳥", en: "Day 5 · Fish & Birds", ref: "Gen 1:20", desc: "水面與空軍防禦+15%。", enDesc: "Naval & Air units gain +15% DEF." },
  { day: 6, name: "第六日 · 照神形象造人", en: "Day 6 · Mankind & Dominion", ref: "Gen 1:26", desc: "陸軍單位攻擊+12%，預備迎接安息日！", enDesc: "Ground troops gain +12% ATK." },
  { day: 7, name: "🕯️ 第七日 · 聖安息日", en: "🕯️ Day 7 · Holy Sabbath", ref: "Gen 2:3", desc: "安息賜福！信心+2，全軍回血+18 HP，聖所/會堂友軍獲護盾！", enDesc: "+2 Faith, +18 HP all, Sanctuary units shielded!" }
];

const BIBLICAL_RANKS = [
  { min: 0,   badge: "🕯️", title: "慕道朝聖行者", en: "Pilgrim Seeker" },
  { min: 3,   badge: "📯", title: "會幕守望利未人", en: "Levite Watchman" },
  { min: 10,  badge: "⚔️", title: "迦南剛強士師", en: "Judge of Canaan" },
  { min: 25,  badge: "🪕", title: "大衛詩琴勇士", en: "Mighty Man of David" },
  { min: 50,  badge: "📜", title: "先知學校守望者", en: "Prophetic Watchman" },
  { min: 85,  badge: "⛵", title: "使徒宣教柱石", en: "Apostolic Pillar" },
  { min: 120, badge: "👑", title: "寶座前雲彩見證人", en: "Cloud of Witnesses" }
];

const BIBLICAL_MEDALS = [
  { id: "m_light",    icon: "✨", name: "起初神創造天地", en: "In the Beginning", desc: "完成第 1 篇《太初神說要有光》", enDesc: "Complete Chapter 1", check: s => s.wonIds.includes(1) },
  { id: "m_ark",      icon: "🌈", name: "歌斐木彩虹之約", en: "Rainbow Covenant", desc: "完成挪亞方舟篇章 (#3)", enDesc: "Complete Chapter 3", check: s => s.wonIds.includes(3) || s.wonIds.length >= 3 },
  { id: "m_redsea",   icon: "🌊", name: "紅海乾地救恩", en: "Red Sea Deliverance", desc: "完成《過紅海如行乾地》(#13)", enDesc: "Complete Chapter 13", check: s => s.wonIds.includes(13) || s.wonIds.length >= 6 },
  { id: "m_jericho",  icon: "📯", name: "耶利哥七日吹角", en: "Walls of Jericho", desc: "完成第 22 篇或施放神蹟", enDesc: "Clear Ch.22 or cast Miracle", check: s => s.miraclesUsed >= 1 || s.wonIds.includes(22) },
  { id: "m_david",    icon: "🪨", name: "以拉谷五顆溪石", en: "Stones of Elah", desc: "擊倒巨人歌利亞 (#38) 或累積 10 勝", enDesc: "Defeat Goliath (#38) or 10 Wins", check: s => s.wonIds.includes(38) || s.wonIds.length >= 10 },
  { id: "m_duel",     icon: "⚔️", name: "論道單挑常勝將", en: "Champion Debater", desc: "在信心論道單挑中獲勝 1 次", enDesc: "Win a Hero Duel / Debate", check: s => (s.duelsWon || 0) >= 1 },
  { id: "m_quiz",     icon: "📖", name: "庇哩亞查經賢者", en: "Berean Scholar", desc: "答對至少 3 題庇哩亞雙語問答", enDesc: "Answer 3 Berean Quizzes", check: s => (s.quizCorrect || 0) >= 3 },
  { id: "m_galilee",  icon: "⛵", name: "平靜加利利風浪", en: "Lord of the Storm", desc: "完成任一四福音書戰役", enDesc: "Complete any Gospel stage", check: s => s.wonIds.some(id => id >= 61 && id <= 90) },
  { id: "m_paul",     icon: "📜", name: "美好的仗已打過", en: "Good Fight Fought", desc: "完成任一使徒或啟示錄戰役", enDesc: "Complete any Acts/Rev stage", check: s => s.wonIds.some(id => id >= 91) },
  { id: "m_cloud12",  icon: "🏛️", name: "十二支派見證", en: "Twelve Tribes", desc: "累計完成 12 篇以上戰役", enDesc: "Complete 12+ Chapters", check: s => s.wonIds.length >= 12 },
  { id: "m_ultimate", icon: "👑", name: "新耶路撒冷榮耀大圓滿", en: "New Jerusalem Victor", desc: "通關第 120 篇史詩大結局", enDesc: "Clear Epic Chapter 120", check: s => s.wonIds.includes(120) }
];

/* ============ 6. 120 篇雙語聖經戰役目錄 ============ */
// [id, theater, ref, enRef, nameZh, nameEn, mapX, mapY, kind, heroId, theme, quoteZh, quoteEn, foeZh, foeEn]
const CHAPTER_CATALOG = [
  [1,  "pentateuch", "創世記 1:1-5", "Genesis 1:1-5", "太初神說要有光", "Let There Be Light", 885, 275, "annihilate", "yahweh", "theme-bible-cosmos", "神說：「要有光」，就有了光。", "And God said, 'Let there be light,' and there was light.", "淵面黑暗與空虛混沌", "Primordial Darkness & Void"],
  [2,  "pentateuch", "創世記 2:8-3:15", "Genesis 2:8-3:15", "伊甸聖園與古蛇試誘", "Eden & The Serpent's Trial", 895, 285, "defend", "adam", "theme-bible-eden", "耶和華神將那人安置在伊甸園，使他修理，看守。", "The LORD God put the man in the Garden of Eden to work it and take care of it.", "古蛇狡詐試探權勢", "The Serpent's Deception"],
  [3,  "pentateuch", "創世記 6:14-8:1", "Genesis 6:14-8:1", "歌斐木方舟與彩虹永約", "Noah's Ark & Rainbow Covenant", 868, 72, "evacuate", "noah", "theme-bible-flood", "我把虹放在雲彩中，這就可作我與地立約的記號了。", "I have set My rainbow in the clouds as the sign of the covenant.", "裂開之深淵大洪水", "Floodwaters of the Deep"],
  [4,  "pentateuch", "創世記 12:1-8", "Genesis 12:1-8", "亞伯蘭蒙召出吾珥", "The Call of Abram", 892, 302, "breakthrough", "abraham", "theme-bible-canaan", "你要離開本地、本族、父家，往我所要指示你的地去。", "Go from your country, your people and your father's household to the land I will show you.", "迦勒底吾珥偶像營壘", "Idol Strongholds of Ur"],
  [5,  "pentateuch", "創世記 14:14-20", "Genesis 14:14-20", "亞伯蘭夜襲破四王救羅得", "Abram Rescues Lot", 662, 290, "annihilate", "abraham", "theme-bible-canaan", "至高的神把敵人交在你手裡，是應當稱頌的！", "Blessed be God Most High, who delivered your enemies into your hand!", "基大老瑪四王聯軍", "Chedorlaomer's Four Kings"],
  [6,  "pentateuch", "創世記 22:1-14", "Genesis 22:1-14", "摩利亞山耶和華以勒", "Mt. Moriah: Jehovah-Jireh", 645, 348, "capture", "abraham", "theme-bible-jerusalem", "在耶和華的山上必有預備。", "On the mountain of the LORD it will be provided.", "摩利亞山順服大試驗", "Supreme Trial of Obedience"],
  [7,  "pentateuch", "創世記 28:10-22", "Genesis 28:10-22", "伯特利天梯與天使往來", "Jacob's Ladder at Bethel", 648, 338, "capture", "jacob", "theme-bible-canaan", "這不是別的，乃是神的殿，也是天的門。", "This is none other than the house of God; this is the gate of heaven.", "路斯荒野之孤寂驚懼", "Wilderness of Luz"],
  [8,  "pentateuch", "創世記 32:22-30", "Genesis 32:22-30", "雅博渡口毗努伊勒較力", "Wrestling at Peniel", 665, 335, "defend", "jacob", "theme-bible-canaan", "你的名不要再叫雅各，要叫以色列；因為你與神與人較力，都得了勝。", "Your name will no longer be Jacob, but Israel, because you have struggled and overcome.", "以掃四百壯丁前鋒", "Esau's 400 Men"],
  [9,  "pentateuch", "創世記 41:38-57", "Genesis 41:38-57", "約瑟治理埃及七豐年", "Joseph Governor of Egypt", 522, 392, "defend", "joseph", "theme-bible-egypt", "神的意思原是好的，要保全許多人的性命。", "God intended it for good to accomplish the saving of many lives.", "席捲全地七年大饑荒", "Seven Years of Famine"],
  [10, "pentateuch", "出埃及記 2:1-10", "Exodus 2:1-10", "尼羅河蒲草箱之拯救", "Moses in the Nile Reeds", 532, 382, "evacuate", "moses", "theme-bible-egypt", "因我把他從水裡拉出來。", "I drew him out of the water.", "法老尼羅河巡邏水軍", "Pharaoh's River Patrol"],
  [11, "pentateuch", "出埃及記 3:1-14", "Exodus 3:1-14", "何烈山荊棘烈焰召命", "The Burning Bush at Horeb", 582, 462, "capture", "moses", "theme-bible-sinai", "我是自有永有的。你所站之地是聖地。", "I AM WHO I AM. The place where you are standing is holy ground.", "米甸曠野督工哨網", "Midian Desert Outposts"],
  [12, "pentateuch", "出埃及記 12:1-28", "Exodus 12:1-28", "逾越節羔羊寶血立約", "The First Passover", 535, 395, "defend", "moses", "theme-bible-egypt", "我一見這血，就越過你們去，災殃必不臨到你們。", "When I see the blood, I will pass over you.", "歌珊心硬之埃及法老", "Hardened Pharaoh of Egypt"],
  [13, "pentateuch", "出埃及記 14:15-31", "Exodus 14:15-31", "伸杖分紅海如行乾地", "Crossing the Red Sea", 565, 422, "breakthrough", "moses", "theme-bible-redsea", "摩西向海伸杖，耶和華便用大東風使水退去，水便分開。", "Moses stretched out his hand over the sea, and the LORD drove the sea back with a strong east wind.", "法老六百特選鐵車", "Pharaoh's 600 Chariots"],
  [14, "pentateuch", "出埃及記 16:11-35", "Exodus 16:11-35", "汛曠野天降嗎哪以琳泉", "Manna & Waters of Elim", 575, 442, "defend", "moses", "theme-bible-sinai", "這就是耶和華給你們吃的食物。", "It is the bread the LORD has given you to eat.", "汛曠野困乏與怨言試探", "Wilderness Trials & Craving"],
  [15, "pentateuch", "出埃及記 17:8-16", "Exodus 17:8-16", "利非訂舉手破亞瑪力", "Victory at Rephidim", 580, 452, "annihilate", "moses", "theme-bible-sinai", "摩西何時舉手，以色列人就得勝；亞倫與戶珥扶著他的手。", "As long as Moses held up his hands, the Israelites were winning.", "亞瑪力劫掠大軍", "Amalekite Raiders"],
  [16, "pentateuch", "出埃及記 19-20章", "Exodus 19-20", "西乃聖山頒布十誡", "Ten Commandments at Sinai", 588, 468, "capture", "moses", "theme-bible-sinai", "你們要歸我作祭司的國度，為聖潔的國民。", "You will be for Me a kingdom of priests and a holy nation.", "山下金牛犢悖逆營壘", "Golden Calf Rebellion"],
  [17, "pentateuch", "出埃及記 40:1-38", "Exodus 40:1-38", "至聖會幕立起榮光充滿", "Glory Fills the Tabernacle", 592, 455, "defend", "moses", "theme-bible-sinai", "當時雲彩遮蓋會幕，耶和華的榮光就充滿了帳幕。", "Then the cloud covered the tent of meeting, and the glory of the LORD filled the tabernacle.", "西乃曠野狂風與外敵", "Desert Hostile Tribes"],
  [18, "pentateuch", "民數記 13:17-33", "Numbers 13:17-33", "迦勒專一窺探迦南美地", "Spies in the Promised Land", 638, 368, "capture", "caleb", "theme-bible-canaan", "我們立刻上去得那地吧！我們足能得勝。", "We should go up and take possession of the land, for we can certainly do it.", "希伯崙亞衲族偉人", "Anakim Giants of Hebron"],
  [19, "pentateuch", "民數記 21:4-9", "Numbers 21:4-9", "曠野高舉銅蛇瞻仰存活", "The Bronze Serpent", 618, 412, "defend", "moses", "theme-bible-sinai", "凡被咬的，一望這銅蛇，就活了。", "When anyone was bitten by a snake and looked at the bronze snake, they lived.", "以東邊境火蛇肆虐", "Fiery Serpents of Edom"],
  [20, "pentateuch", "申命記 34:1-9", "Deuteronomy 34:1-9", "尼波山巔眺望應許交棒", "Mt. Nebo Commissioning", 665, 355, "capture", "joshua", "theme-bible-canaan", "嫩的兒子約書亞被智慧的靈充滿。", "Joshua son of Nun was filled with the spirit of wisdom.", "亞摩利王西宏與巴珊王噩", "Kings Sihon & Og"],

  [21, "joshua", "約書亞記 3:14-17", "Joshua 3:14-17", "抬約櫃踏約旦河水立成壘", "Crossing the Jordan", 656, 342, "breakthrough", "joshua", "theme-bible-redsea", "抬約櫃的祭司腳一入水，水便停住立起成壘。", "As soon as the priests' feet touched the water's edge, the water stopped flowing.", "漲滿兩岸之約旦激流", "Flooded Jordan Currents"],
  [22, "joshua", "約書亞記 6:1-20", "Joshua 6:1-20", "繞行七日吹角攻克耶利哥", "The Fall of Jericho", 651, 345, "capture", "joshua", "theme-bible-canaan", "百姓聽見角聲，便大聲呼喊，城牆就塌陷。", "When the trumpets sounded, the army shouted, and the wall collapsed.", "耶利哥雙層堅固城防", "Jericho Double-Wall Garrison"],
  [23, "joshua", "約書亞記 8:1-29", "Joshua 8:1-29", "艾城誘敵伏兵短槍大捷", "Ambush at Ai", 647, 342, "annihilate", "joshua", "theme-bible-canaan", "約書亞伸手中的短槍指著城，伏兵就急忙起來奪城。", "Joshua held out his javelin toward Ai, and the men in ambush rose quickly.", "艾城王追擊合圍軍", "King of Ai's Pursuers"],
  [24, "joshua", "約書亞記 10:12-14", "Joshua 10:12-14", "亞雅崙谷日頭停留破五王", "Sun Stands Still at Gibeon", 644, 346, "annihilate", "joshua", "theme-bible-canaan", "日頭啊，你要停在基遍！月亮啊，你要止在亞雅崙谷！", "Sun, stand still over Gibeon, and you, moon, over the Valley of Aijalon!", "亞摩利五王聯軍大陣", "Five Amorite Kings"],
  [25, "joshua", "約書亞記 11:1-15", "Joshua 11:1-15", "米倫水邊突襲北方鐵車", "Waters of Merom", 655, 298, "annihilate", "joshua", "theme-bible-canaan", "你要砍斷他們馬的蹄筋，用火焚燒他們的車輛。", "You are to hamstring their horses and burn their chariots.", "夏瑣王耶賓北方鐵車", "King Jabin's Chariots"],
  [26, "joshua", "約書亞記 14:6-14", "Joshua 14:6-14", "迦勒八十五歲取希伯崙", "Caleb Claims Hebron", 644, 362, "capture", "caleb", "theme-bible-canaan", "求你將耶和華那日應許我的這山地給我！", "Give me this hill country that the LORD promised me!", "亞衲族三巨子要塞", "Three Sons of Anak"],
  [27, "joshua", "約書亞記 24:14-27", "Joshua 24:14-27", "示劍立約至於我和我家", "Covenant at Shechem", 649, 328, "defend", "joshua", "theme-bible-canaan", "至於我和我家，我們必定事奉耶和華。", "As for me and my household, we will serve the LORD.", "迦南殘餘偶像之惑", "Canaanite Idolatry"],
  [28, "joshua", "士師記 4:4-23", "Judges 4:4-23", "底波拉他泊山俯衝大捷", "Deborah at Mt. Tabor", 652, 315, "annihilate", "deborah", "theme-bible-canaan", "耶和華豈不在你前頭行嗎？", "Has not the LORD gone ahead of you?", "西西拉九百輛鐵車", "Sisera's 900 Iron Chariots"],
  [29, "joshua", "士師記 5:19-21", "Judges 5:19-21", "星宿爭戰基順古河沖敵", "Stars & Kishon Torrent", 642, 312, "annihilate", "deborah", "theme-bible-canaan", "星宿從天上爭戰，基順古河把敵人沖沒。", "From the heavens the stars fought; the river Kishon swept them away.", "夏羅設外邦鐵車主力", "Harosheth Iron Host"],
  [30, "joshua", "士師記 6:11-24", "Judges 6:11-24", "俄弗拉酒醡耶和華沙龍", "Gideon: Jehovah-Shalom", 648, 324, "defend", "gideon", "theme-bible-canaan", "大能的勇士啊，耶和華與你同在！", "The LORD is with you, mighty warrior!", "米甸亞瑪力掠地軍", "Midianite Camel Raiders"],
  [31, "joshua", "士師記 7:1-22", "Judges 7:1-22", "基甸三百勇士火把夜襲", "Gideon's 300 Warriors", 652, 320, "annihilate", "gideon", "theme-bible-canaan", "三百人就吹角，打破瓶子，喊叫說：耶和華和基甸的刀！", "Blowing the trumpets and smashing the jars, they shouted: A sword for the LORD and for Gideon!", "米甸二王十三萬大營", "Midianite Vast Camp"],
  [32, "joshua", "士師記 11:29-33", "Judges 11:29-33", "耶弗他基列平定亞捫", "Jephthah at Mizpah", 665, 330, "defend", "jephthah", "theme-bible-canaan", "耶和華的靈降在耶弗他身上。", "Then the Spirit of the LORD came on Jephthah.", "犯界侵伐之亞捫聯軍", "Ammonite Invaders"],
  [33, "joshua", "士師記 15:14-19", "Judges 15:14-19", "參孫利希隱鶴泉破敵", "Samson at Lehi", 636, 352, "annihilate", "samson", "theme-bible-canaan", "神就使利希的窪處裂開，有水從其中湧出來。", "God opened up the hollow place in Lehi, and water came out of it.", "非利士千人精甲部隊", "Philistine Thousand Guard"],
  [34, "joshua", "路得記 2:1-16", "Ruth 2:1-16", "伯利恆麥田拾穗恩典", "Fields of Bethlehem", 645, 353, "defend", "ruth", "theme-bible-canaan", "你來投靠耶和華以色列神的翅膀下，願你滿得祂的賞賜。", "May you be richly rewarded by the LORD, under whose wings you have come to take refuge.", "士師荒年窘迫窮乏", "Famine & Scarcity"],
  [35, "joshua", "撒母耳記上 7:7-12", "1 Samuel 7:7-12", "米斯巴雷聲立以便以謝", "Ebenezer Stone at Mizpah", 642, 344, "capture", "samuel", "theme-bible-canaan", "到如今耶和華都幫助我們！", "Thus far the LORD has helped us.", "犯境進擊非利士全軍", "Philistine Offensive"],

  [36, "kingdom", "撒母耳記上 14:6-15", "1 Samuel 14:6-15", "約拿單攀密抹雙峰克敵", "Jonathan at Michmash", 648, 344, "annihilate", "jonathan", "theme-bible-canaan", "因為耶和華使人得勝，不在乎人多人少。", "Nothing can hinder the LORD from saving, whether by many or by few.", "密抹隘口非利士重營", "Philistine Garrison"],
  [37, "kingdom", "撒母耳記上 16:1-13", "1 Samuel 16:1-13", "伯利恆受膏牧童大衛", "Anointing of David", 646, 354, "defend", "david", "theme-bible-canaan", "耶和華不像人看人：人是看外貌；耶和華是看內心。", "People look at the outward appearance, but the LORD looks at the heart.", "曠野猛獅與惡熊", "Lions & Bears of the Wild"],
  [38, "kingdom", "撒母耳記上 17:38-51", "1 Samuel 17:38-51", "以拉谷機弦擊倒歌利亞", "David vs. Goliath", 638, 351, "annihilate", "david", "theme-bible-canaan", "爭戰的勝敗全在乎耶和華。", "For the battle is the LORD's, and He will give all of you into our hands.", "巨人歌利亞與非利士軍", "Goliath of Gath"],
  [39, "kingdom", "撒母耳記上 22:1-5", "1 Samuel 22:1-5", "亞杜蘭洞四百患難勇士", "Cave of Adullam", 639, 355, "defend", "david", "theme-bible-canaan", "凡受窘迫的、欠債的、心裡苦惱的都聚集到大衛那裡。", "All those who were in distress gathered around him, and he became their commander.", "掃羅三千搜捕精卒", "Saul's 3,000 Pursuers"],
  [40, "kingdom", "撒母耳記上 24:1-15", "1 Samuel 24:1-15", "隱基底磐石洞存憐憫", "Mercy at En-Gedi", 651, 365, "defend", "david", "theme-bible-canaan", "願耶和華在你我中間判斷，救我脫離你的手。", "May the LORD judge between you and me.", "荒野逼索之王廷鐵衛", "Royal Guard Patrol"],
  [41, "kingdom", "撒母耳記下 5:6-10", "2 Samuel 5:6-10", "攻取錫安立大衛之城", "Capture of Zion Fortress", 646, 348, "capture", "david", "theme-bible-jerusalem", "大衛日見強盛，因為耶和華萬軍之神與他同在。", "David became more and more powerful, because the LORD God Almighty was with him.", "耶布斯錫安高牆要塞", "Jebusite Citadel"],
  [42, "kingdom", "撒母耳記下 6:12-19", "2 Samuel 6:12-19", "歡呼吹角迎約櫃入錫安", "Bringing the Ark to Zion", 645, 349, "evacuate", "david", "theme-bible-jerusalem", "大衛和以色列的全家歡呼吹角，將耶和華的約櫃抬上來。", "David and all Israel were celebrating with shouts and the sound of trumpets.", "利乏音谷攔截軍", "Valley of Rephaim Host"],
  [43, "kingdom", "列王紀上 8:1-21", "1 Kings 8:1-21", "所羅門聖殿榮雲充溢", "Dedication of Solomon's Temple", 647, 348, "defend", "solomon", "theme-bible-jerusalem", "祭司從聖所出來的時候，有雲充滿耶和華的殿。", "The cloud filled the temple of the LORD.", "列國窺伺與離道危機", "Surrounding Kingdoms"],
  [44, "kingdom", "列王紀上 17:1-16", "1 Kings 17:1-16", "基立溪烏鴉與撒勒法寡婦", "Brook Cherith & Zarephath", 658, 336, "defend", "elijah", "theme-bible-canaan", "罈內的麵必不減少，瓶裡的油必不缺短。", "The jar of flour will not be used up and the jug of oil will not run dry.", "三年六月酷旱災荒", "Three-Year Great Drought"],
  [45, "kingdom", "列王紀上 18:20-39", "1 Kings 18:20-39", "迦密山天火降臨焚燔祭", "Mt. Carmel Fire Showdown", 638, 310, "annihilate", "elijah", "theme-bible-sinai", "耶和華是神！耶和華是神！", "The LORD—He is God! The LORD—He is God!", "巴力四百五十假先知", "450 Prophets of Baal"],
  [46, "kingdom", "列王紀上 19:8-18", "1 Kings 19:8-18", "何烈山微小聲音七千義士", "Still Small Voice at Horeb", 588, 466, "defend", "elijah", "theme-bible-sinai", "火後有微小安靜的聲音……我在以色列人中為自己留下七千人。", "After the fire came a gentle whisper... I reserve seven thousand in Israel.", "耶洗別追殺令", "Jezebel's Hunt"],
  [47, "kingdom", "列王紀下 2:1-14", "2 Kings 2:1-14", "旋風火車升天加倍靈恩", "Whirlwind & Fire Chariot", 656, 344, "breakthrough", "elisha", "theme-bible-redsea", "忽有火車火馬將二人隔開，以利亞就乘旋風升天去了。", "Suddenly a chariot of fire and horses of fire appeared, and Elijah went up in a whirlwind.", "約旦激流攔阻", "Raging Jordan Waters"],
  [48, "kingdom", "列王紀下 6:8-23", "2 Kings 6:8-23", "多坍滿山火車火馬圍繞", "Chariots of Fire at Dothan", 647, 322, "defend", "elisha", "theme-bible-canaan", "不要懼怕！與我們同在的，比與他們同在的更多。", "Those who are with us are more than those who are with them.", "亞蘭王圍城車騎大軍", "Aramean Chariot Siege"],
  [49, "kingdom", "歷代志下 20:1-25", "2 Chronicles 20:1-25", "約沙法詩班讚美破聯軍", "Jehoshaphat's Choir Victory", 648, 358, "annihilate", "jehoshaphat", "theme-bible-jerusalem", "眾人方唱歌讚美的時候，耶和華就派伏兵擊殺敵軍。", "As they began to sing and praise, the LORD set ambushes against the enemy.", "摩押亞捫以東三邦聯軍", "Three-Nation Coalition"],
  [50, "kingdom", "列王紀下 19:14-35", "2 Kings 19:14-35", "希西家禱告使者夜破亞述", "Hezekiah's Prayer vs. Assyria", 646, 349, "defend", "hezekiah", "theme-bible-jerusalem", "耶和華的使者出去，在亞述營中殺了十八萬五千人。", "The angel of the LORD went out and put to death a hundred and eighty-five thousand in the Assyrian camp.", "亞述王西拿基立大軍", "Sennacherib's Assyrian Army"],

  [51, "prophets", "以賽亞書 6:1-8", "Isaiah 6:1-8", "至高寶座紅炭沾唇蒙差", "Isaiah's Throne Vision", 646, 347, "capture", "isaiah", "theme-bible-jerusalem", "我在這裡，請差遣我！", "Here am I. Send me!", "蒙脂油與昏暗世俗", "Dulled Hearts & Darkness"],
  [52, "prophets", "耶利米書 29:10-14", "Jeremiah 29:10-14", "賜平安意念末後有指望", "Plans for Hope & a Future", 892, 292, "defend", "jeremiah", "theme-bible-egypt", "我知道我向你們所懷的意念是賜平安的意念，要叫你們末後有指望。", "For I know the plans I have for you, plans to prosper you and give you hope.", "巴比倫假先知與絕望", "Babylonian Despair"],
  [53, "prophets", "以西結書 37:1-14", "Ezekiel 37:1-14", "平原枯骨吹入氣息成軍", "Valley of Dry Bones", 888, 282, "annihilate", "ezekiel", "theme-bible-canaan", "氣息就進入骸骨，骸骨便活了，成為極大的軍隊。", "Breath entered them; they came to life and stood up—a vast army.", "死蔭極枯骸骨幽谷", "Valley of Lifeless Bones"],
  [54, "prophets", "但以理書 3:16-28", "Daniel 3:16-28", "烈火窯中神子第四人同行", "The Fiery Furnace", 895, 296, "defend", "daniel", "theme-bible-sinai", "第四個的相貌好像神子。", "The fourth looks like a son of the gods.", "尼布甲尼撒七倍火窯", "Nebuchadnezzar's Furnace"],
  [55, "prophets", "但以理書 6:10-23", "Daniel 6:10-23", "但以理禱告神封住獅口", "Daniel in the Lions' Den", 898, 298, "defend", "daniel", "theme-bible-jerusalem", "我的神差遣使者，封住獅子的口，叫獅子不傷我。", "My God sent His angel, and He shut the mouths of the lions.", "瑪代波斯奸佞與飢獅", "Imperial Trap & Lions"],
  [56, "prophets", "約拿書 1-3章", "Jonah 1-3", "魚腹求告救恩出於耶和華", "Jonah & the Great Fish", 875, 198, "evacuate", "jonah", "theme-bible-flood", "救恩出於耶和華！", "Salvation comes from the LORD!", "他施航道狂風巨浪", "Tempest of Tarshish"],
  [57, "prophets", "以斯拉記 1-3章", "Ezra 1-3", "奉旨歸回聖城立原有壇", "Return & Rebuild the Altar", 646, 348, "capture", "ezra", "theme-bible-jerusalem", "祂本為善，祂向以色列人永發慈愛！", "He is good; His love toward Israel endures forever.", "河西敵對阻撓勢力", "Adversaries Beyond the River"],
  [58, "prophets", "以斯帖記 4:13-17", "Esther 4:13-17", "書珊王宮「現今的機會」", "Esther: For Such a Time", 935, 345, "defend", "esther", "theme-bible-jerusalem", "焉知妳得了王后的位分，不是為現今的機會嗎？", "Who knows but that you have come to royal position for such a time as this?", "哈曼滅族惡謀", "Haman's Decree"],
  [59, "prophets", "尼希米記 4:6-23", "Nehemiah 4:6-23", "五十二日一手作工一手兵", "Rebuilding Jerusalem's Wall", 645, 350, "defend", "nehemiah", "theme-bible-jerusalem", "修造城牆的，都一手做工，一手拿兵器。", "Those who carried materials did their work with one hand and held a weapon in the other.", "參巴拉多比雅聯軍", "Sanballat & Tobiah"],
  [60, "prophets", "瑪拉基書 4:1-6", "Malachi 4:1-6", "公義日頭興起醫治破曉", "Sun of Righteousness", 647, 351, "capture", "malachi", "theme-bible-jerusalem", "必有公義的日頭出現，其光線有醫治之能。", "The sun of righteousness will rise with healing in its rays.", "四百年沈寂暗夜", "400 Years of Silence"],

  [61, "gospels", "路加福音 2:8-20", "Luke 2:8-20", "伯利恆晨星顯現天軍讚美", "Nativity at Bethlehem", 645, 354, "capture", "jesus", "theme-bible-cosmos", "在至高之處榮耀歸與神！在地上平安歸與祂所喜悅的人！", "Glory to God in the highest heaven, and on earth peace to those on whom His favor rests!", "希律暗夜封鎖", "Herod's Night Watch"],
  [62, "gospels", "馬太福音 2:1-12", "Matthew 2:1-12", "東方博士隨星朝拜奉獻", "Adoration of the Magi", 646, 355, "evacuate", "jesus", "theme-bible-jerusalem", "他們看見那星，就大大地歡喜。", "When they saw the star, they were overjoyed.", "希律王追查暗哨", "Herod's Secret Sentries"],
  [63, "gospels", "馬太福音 3:1-17", "Matthew 3:1-17", "約旦河受洗天開聖靈降臨", "Baptism in the Jordan", 656, 343, "capture", "johnbaptist", "theme-bible-redsea", "這是我的愛子，我所喜悅的。", "This is My Son, whom I love; with Him I am well pleased.", "假善毒蛇世代", "Hypocritical Traditions"],
  [64, "gospels", "馬太福音 4:1-11", "Matthew 4:1-11", "曠野禁食四十日勝三試探", "Temptation in the Wilderness", 651, 348, "annihilate", "jesus", "theme-bible-sinai", "經上記著說：人活著，不是單靠食物，乃是靠神口裡所出的一切話。", "It is written: Man shall not live on bread alone, but on every word from God.", "曠野試誘者撒但", "The Tempter's Trials"],
  [65, "gospels", "路加福音 5:1-11", "Luke 5:1-11", "革尼撒勒湖水深下網得人", "Put Out into Deep Water", 655, 312, "capture", "jesus", "theme-bible-galilee", "不要怕！從今以後，你要得人了。", "Don't be afraid; from now on you will fish for people.", "整夜勞碌空虛深水", "Empty Night Waters"],
  [66, "gospels", "約翰福音 2:1-11", "John 2:1-11", "迦拿婚筵水變上等美酒", "Wedding at Cana", 648, 314, "capture", "jesus", "theme-bible-galilee", "這是耶穌所行的頭一件神蹟，顯出祂的榮耀來。", "What Jesus did here in Cana was the first of the signs through which He revealed His glory.", "酒竭窘迫疑惑", "Scarcity & Doubt"],
  [67, "gospels", "馬太福音 5:1-16", "Matthew 5:1-16", "八福山寶訓世上的光", "Sermon on the Mount", 654, 308, "defend", "jesus", "theme-bible-galilee", "你們是世上的光。城造在山上是不能隱藏的。", "You are the light of the world. A town built on a hill cannot be hidden.", "斗底幽暗世俗風潮", "Worldly Darkness"],
  [68, "gospels", "馬可福音 2:1-12", "Mark 2:1-12", "迦百農拆房頂縋下癱子", "Healing Through the Roof", 656, 307, "capture", "jesus", "theme-bible-galilee", "我吩咐你，起來！拿你的褥子回家去吧。", "I tell you, get up, take your mat and go home.", "議論阻塞文士階層", "Doubting Scribes"],
  [69, "gospels", "馬可福音 4:35-41", "Mark 4:35-41", "加利利海平靜狂風怒濤", "Calming the Storm", 657, 313, "evacuate", "jesus", "theme-bible-galilee", "住了吧！靜了吧！風就止住，大大地平靜了。", "Quiet! Be still! Then the wind died down and it was completely calm.", "加利利忽起暴浪", "Furious Galilee Squall"],
  [70, "gospels", "馬可福音 5:1-20", "Mark 5:1-20", "格拉森釋放被群鬼附者", "Deliverance at Gerasenes", 661, 314, "annihilate", "jesus", "theme-bible-galilee", "將主為你所做的是何等大的事，都告訴他們。", "Tell them how much the Lord has done for you.", "格拉森墳塋群鬼營壘", "Legion of the Tombs"],
  [71, "gospels", "路加福音 7:1-10", "Luke 7:1-10", "迦百農百夫長大信心", "The Centurion's Faith", 655, 307, "capture", "jesus", "theme-bible-galilee", "這麼大的信心，就是在以色列中，我也沒有遇見過。", "I have not found such great faith even in Israel.", "瀕死重疾陰霾", "Shadow of Sickness"],
  [72, "gospels", "路加福音 7:11-17", "Luke 7:11-17", "拿因城門按棺使少年復活", "Widow's Son of Nain", 649, 317, "defend", "jesus", "theme-bible-canaan", "少年人，我吩咐你，起來！", "Young man, I say to you, get up!", "死亡絕望哀哭權勢", "Shadow of Death"],
  [73, "gospels", "馬太福音 14:13-21", "Matthew 14:13-21", "伯賽大五餅二魚飽五千人", "Five Loaves & Two Fish", 658, 306, "defend", "jesus", "theme-bible-galilee", "他們都吃，並且吃飽了；剩下的裝滿了十二個籃子。", "They all ate and were satisfied, and the disciples picked up twelve basketfuls.", "野地五千人飢匱", "Hunger in Remote Place"],
  [74, "gospels", "馬太福音 14:22-33", "Matthew 14:22-33", "四更天踏浪而行救彼得", "Walking on the Water", 656, 311, "breakthrough", "jesus", "theme-bible-galilee", "你們放心！是我，不要怕！", "Take courage! It is I. Don't be afraid.", "逆風駭浪小信驚慌", "Contrary Winds & Fear"],
  [75, "gospels", "約翰福音 4:5-42", "John 4:5-42", "敘加雅各井旁賜永生活水", "Living Water at Jacob's Well", 649, 329, "capture", "jesus", "theme-bible-canaan", "我所賜的水要在他裡頭成為泉源，直湧到永生。", "The water I give them will become in them a spring of water welling up to eternal life.", "乾渴與族類成見", "Prejudice & Thirst"],
  [76, "gospels", "馬太福音 16:13-20", "Matthew 16:13-20", "該撒利亞腓立比認信磐石", "Peter's Confession", 658, 292, "defend", "peter", "theme-bible-canaan", "你是基督，是永生神的兒子……我要把我的教會建造在這磐石上。", "You are the Messiah, the Son of the living God... on this rock I will build My church.", "陰間權柄敵擋之門", "Gates of Hades"],
  [77, "gospels", "馬太福音 17:1-9", "Matthew 17:1-9", "黑門高山變像面容如日", "The Transfiguration", 660, 288, "capture", "jesus", "theme-bible-cosmos", "臉面明亮如日頭，衣裳潔白如光。", "His face shone like the sun, and His clothes became as white as the light.", "山下不信愁煩世代", "Unbelieving Generation"],
  [78, "gospels", "路加福音 10:1-20", "Luke 10:1-20", "差遣七十門徒踐踏蛇蠍", "Sending of the Seventy", 650, 335, "breakthrough", "jesus", "theme-bible-canaan", "我差你們去，如同羊羔進入狼群。", "I am sending you out like lambs among wolves.", "蛇蠍仇敵一切能力", "Power of the Enemy"],
  [79, "gospels", "路加福音 10:25-37", "Luke 10:25-37", "耶利哥路好撒瑪利亞人", "The Good Samaritan", 650, 346, "evacuate", "jesus", "theme-bible-canaan", "你去照樣行吧。", "Go and do likewise.", "荒徑強盜劫掠伏兵", "Robbers on Jericho Road"],
  [80, "gospels", "約翰福音 9:1-38", "John 9:1-38", "西羅亞池醫治生來瞎眼", "Healing at Siloam Pool", 646, 350, "capture", "jesus", "theme-bible-jerusalem", "從前我是眼瞎的，如今能看見了。", "I was blind but now I see!", "逐出會堂宗教恐嚇", "Religious Intimidation"],
  [81, "gospels", "約翰福音 10:11-18", "John 10:11-18", "好牧人為羊捨命護羊群", "The Good Shepherd", 644, 352, "defend", "jesus", "theme-bible-canaan", "我是好牧人；好牧人為羊捨命。", "I am the good shepherd. The good shepherd lays down his life for the sheep.", "吞噬殺戮之豺狼", "Thieves & Wolves"],
  [82, "gospels", "約翰福音 11:1-44", "John 11:1-44", "伯大尼喚醒拉撒路出來", "Raising of Lazarus", 648, 349, "capture", "jesus", "theme-bible-jerusalem", "復活在我，生命也在我。信我的人雖然死了，也必復活！", "I am the resurrection and the life.", "死亡封石四日幽暗", "Tomb & Four Days' Dark"],
  [83, "gospels", "路加福音 19:1-10", "Luke 19:1-10", "耶利哥桑樹撒該今日得救", "Zacchaeus at Jericho", 652, 345, "capture", "jesus", "theme-bible-canaan", "人子來，為要尋找、拯救失喪的人。", "The Son of Man came to seek and to save the lost.", "貪婪盤剝與譏誚", "Greed & Cynicism"],
  [84, "gospels", "馬太福音 21:1-11", "Matthew 21:1-11", "棕樹主日和散那入聖城", "Triumphal Entry", 646, 348, "breakthrough", "jesus", "theme-bible-jerusalem", "和散那歸於大衛的子孫！奉主名來的是應當稱頌的！", "Hosanna to the Son of David! Blessed is He who comes in the name of the Lord!", "偽善賊窩權勢", "Corrupt Temple Powers"],
  [85, "gospels", "約翰福音 13:1-17", "John 13:1-17", "馬可樓洗腳彼此相愛新約", "Washing the Disciples' Feet", 645, 349, "defend", "jesus", "theme-bible-passion", "我賜給你們一條新命令，乃是叫你們彼此相愛。", "A new command I give you: Love one another.", "爭大驕傲賣主黑夜", "Pride & Betrayal Night"],
  [86, "gospels", "馬太福音 26:36-46", "Matthew 26:36-46", "客西馬尼園順服天父祈禱", "Agony in Gethsemane", 647, 348, "defend", "jesus", "theme-bible-passion", "不要照我的意思，只要照你的意思。", "Yet not as I will, but as You will.", "刀棒火把捉拿差役", "Armed Mob with Torches"],
  [87, "gospels", "約翰福音 19:17-30", "John 19:17-30", "各各他「成了！」裂聖殿幔", "It Is Finished at Calvary", 646, 347, "defend", "jesus", "theme-bible-passion", "成了！便低下頭，將靈魂交付神了。", "It is finished.", "午正遍地黑暗罪權", "Darkness & Sin's Power"],
  [88, "gospels", "馬太福音 28:1-10", "Matthew 28:1-10", "七日清晨空墓主已復活", "He Is Risen!", 646, 348, "annihilate", "jesus", "theme-bible-newjerusalem", "祂不在這裡，照祂所說的，已經復活了！", "He is not here; He has risen, just as He said!", "羅馬封石兵丁死權", "Roman Seal & Death"],
  [89, "gospels", "路加福音 24:13-35", "Luke 24:13-35", "以馬忤斯解經擘餅心火熱", "Road to Emmaus", 641, 347, "breakthrough", "jesus", "theme-bible-canaan", "祂給我們講解聖經的時候，我們的心豈不是火熱的嗎？", "Were not our hearts burning within us while He opened the Scriptures to us?", "愁煩疑惑陰霾", "Grief & Doubt"],
  [90, "gospels", "約翰福音 21:1-19", "John 21:1-19", "提比哩亞海邊「餵我的羊」", "Feed My Sheep at Galilee", 656, 312, "capture", "jesus", "theme-bible-galilee", "主啊，是的，你知道我愛你。耶穌說：你餵養我的小羊。", "Lord, You know that I love You. Jesus said, 'Feed My lambs.'", "悔痛退後網羅", "Remorse & Failure"],

  [91, "acts", "使徒行傳 1:6-11", "Acts 1:6-11", "橄欖山升天直到地極見證", "The Ascension", 647, 348, "capture", "peter", "theme-bible-jerusalem", "聖靈降臨在你們身上，你們就必得著能力，直到地極作我的見證。", "You will receive power when the Holy Spirit comes on you; and you will be My witnesses to the ends of the earth.", "列邦幽暗阻壁", "Unreached Nations"],
  [92, "acts", "使徒行傳 2:1-41", "Acts 2:1-41", "五旬節聖靈降臨三千歸主", "Day of Pentecost", 646, 349, "annihilate", "peter", "theme-bible-jerusalem", "從天上有響聲下來，好像一陣大風吹過。", "Suddenly a sound like the blowing of a violent wind came from heaven.", "語言隔閡與譏誚", "Barriers & Mockery"],
  [93, "acts", "使徒行傳 3:1-10", "Acts 3:1-10", "聖殿美門口奉主名使行走", "Healing at Beautiful Gate", 647, 349, "capture", "peter", "theme-bible-jerusalem", "金銀我都沒有，只把我所有的給你：我奉拿撒勒人耶穌基督的名，叫你起來行走！", "Silver or gold I do not have, but what I do have I give you. In the name of Jesus Christ, walk.", "生來瘸腿無力困鎖", "Lifelong Infirmity"],
  [94, "acts", "使徒行傳 4:23-31", "Acts 4:23-31", "同心禱告聚會處大震動", "Shaken Prayer Room", 645, 348, "defend", "peter", "theme-bible-jerusalem", "禱告完了，聚會的地方震動，他們就都被聖靈充滿，放膽講論神的道。", "After they prayed, the place where they were meeting was shaken.", "公會恐嚇禁令", "Sanhedrin Threats"],
  [95, "acts", "使徒行傳 7:54-60", "Acts 7:54-60", "司提反望天見主榮耀殉道", "Martyrdom of Stephen", 646, 347, "defend", "stephen", "theme-bible-passion", "我看見天開了，人子站在神的右邊！", "Look, I see heaven open and the Son of Man standing at the right hand of God!", "咬牙切齒頑石", "Fury of the Mob"],
  [96, "acts", "使徒行傳 8:26-40", "Acts 8:26-40", "迦薩曠野腓利向太監施洗", "Philip & Ethiopian Eunuch", 632, 362, "breakthrough", "philip", "theme-bible-egypt", "看哪，這裡有水，我受洗有什麼妨礙呢？", "Look, here is water. What can stand in the way of my being baptized?", "曠野孤寂迷思", "Desert Mystery"],
  [97, "acts", "使徒行傳 9:1-22", "Acts 9:1-22", "大馬士革路天光照耀揀選", "Conversion of Saul", 685, 272, "capture", "paul", "theme-bible-mission", "他是我所揀選的器皿，要在外邦人和君王面前宣揚我的名。", "This man is My chosen instrument to proclaim My name to the Gentiles and their kings.", "城門搜捕暗伏", "City Gate Ambushes"],
  [98, "acts", "使徒行傳 10:1-48", "Acts 10:1-48", "約帕異象聖靈臨哥尼流家", "Cornelius & the Gentiles", 636, 336, "capture", "peter", "theme-bible-mission", "神已經賜恩給外邦人，叫他們悔改得生命了！", "God has granted even the Gentiles repentance unto life.", "族類偏見高牆", "Wall of Prejudice"],
  [99, "acts", "使徒行傳 11:19-26", "Acts 11:19-26", "安提阿門徒首稱「基督徒」", "Church at Antioch", 672, 208, "defend", "paul", "theme-bible-mission", "門徒稱為「基督徒」是從安提阿起首。", "The disciples were called Christians first at Antioch.", "異邦風俗同化", "Pagan Assimilation"],
  [100, "acts", "使徒行傳 12:5-17", "Acts 12:5-17", "天使夜救彼得脫鐵門而出", "Peter Freed from Prison", 646, 348, "evacuate", "peter", "theme-bible-passion", "彼得卻被囚在監裡；教會卻為他切切地禱告神。", "Peter was kept in prison, but the church was earnestly praying to God for him.", "希律四班兵丁鐵門", "Herod's Iron Gate"],
  [101, "acts", "使徒行傳 13:1-12", "Acts 13:1-12", "首航居比路帕弗斥術士", "Mission to Cyprus", 548, 218, "breakthrough", "paul", "theme-bible-mission", "要為我分派巴拿巴和掃羅，去做我召他們所做的工。", "Set apart for Me Barnabas and Saul for the work to which I have called them.", "術士以呂馬敵擋", "Elymas the Sorcerer"],
  [102, "acts", "使徒行傳 14:1-23", "Acts 14:1-23", "路司得遭石擊再進城堅固", "Lystra & Derbe", 535, 162, "defend", "paul", "theme-bible-mission", "我們進入神的國，必須經歷許多艱難。", "We must go through many hardships to enter the kingdom of God.", "煽惑石擊暴民", "Hostile Stone Mobs"],
  [103, "acts", "使徒行傳 15:1-31", "Acts 15:1-31", "耶路撒冷會議辨明恩典真道", "Council of Jerusalem", 646, 349, "defend", "peter", "theme-bible-jerusalem", "我們定意不將別的重擔放在你們身上。", "Not to put on the necks of Gentiles a yoke.", "律法轄制紛爭", "Legalistic Yoke"],
  [104, "acts", "使徒行傳 16:6-10", "Acts 16:6-10", "特羅亞夜間馬其頓異象西渡", "Macedonian Call", 402, 122, "breakthrough", "paul", "theme-bible-mission", "請你過到馬其頓來幫助我們！", "Come over to Macedonia and help us!", "愛琴風暴荒途", "Aegean Crossing"],
  [105, "acts", "使徒行傳 16:16-34", "Acts 16:16-34", "腓立比內監頌禱地動門開", "Midnight Praise at Philippi", 342, 88, "annihilate", "paul", "theme-bible-mission", "當信主耶穌，你和你一家都必得救！", "Believe in the Lord Jesus, and you will be saved—you and your household.", "內監木狗嚴酷枷鎖", "Inner Prison Stocks"],
  [106, "acts", "使徒行傳 17:1-15", "Acts 17:1-15", "庇哩亞甘心領受天天查經", "Noble Bereans", 322, 108, "defend", "paul", "theme-bible-mission", "天天考查聖經，要曉得這道是與不是。", "Examined the Scriptures every day to see if what Paul said was true.", "嫉妒聚眾擾亂者", "Agitators of Thessalonica"],
  [107, "acts", "使徒行傳 17:16-34", "Acts 17:16-34", "雅典亞略巴古宣講創造真神", "Areopagus in Athens", 332, 178, "capture", "paul", "theme-bible-mission", "我們生活、動作、存留，都在乎祂。", "For in Him we live and move and have our being.", "滿城偶像與哲士", "Athenian Idols"],
  [108, "acts", "使徒行傳 18:1-11", "Acts 18:1-11", "哥林多「在這城我有許多百姓」", "Vision at Corinth", 312, 185, "defend", "paul", "theme-bible-mission", "不要怕，只管講，不要閉口，有我與你同在。", "Do not be afraid; keep on speaking, do not be silent. For I am with you.", "訟庭刁難攻擊", "Corinthian Opposition"],
  [109, "acts", "使徒行傳 19:1-20", "Acts 19:1-20", "以弗所推喇奴學房焚巫術卷", "Revival at Ephesus", 422, 165, "annihilate", "paul", "theme-bible-mission", "主的道大大興旺，而且得勝。", "The word of the Lord spread widely and grew in power.", "銀匠底米丟偶像暴動", "Artemis Riot"],
  [110, "acts", "使徒行傳 20:17-38", "Acts 20:17-38", "米利都海灘訣別施比受福", "Farewell at Miletus", 426, 176, "defend", "paul", "theme-bible-mission", "只要行完我的路程，成就我所受的職事。", "If only I may finish the race and complete the task the Lord Jesus has given me.", "兇暴豺狼窺伺", "Savage Wolves"],
  [111, "acts", "使徒行傳 27:13-44", "Acts 27:13-44", "地中海風暴天使保全眾命", "Shipwreck at Sea", 245, 235, "evacuate", "paul", "theme-bible-flood", "現在我還勸你們放心，因為你們眾人，一個也不失喪。", "Keep up your courage, because not one of you will be lost.", "友拉革羅滔天狂浪", "Northeaster Hurricane"],
  [112, "acts", "使徒行傳 28:1-31", "Acts 28:1-31", "米利大甩蛇抵羅馬放膽傳道", "Malta to Rome", 72, 82, "breakthrough", "paul", "theme-bible-mission", "放膽傳講神國的道，並沒有人禁止。", "Proclaimed the kingdom of God boldly and without hindrance!", "毒蛇與御營鐐銬", "Viper & Imperial Chains"],
  [113, "acts", "羅馬書 8:31-39", "Romans 8:31-39", "靠主愛在一切事上得勝有餘", "More Than Conquerors", 75, 86, "annihilate", "paul", "theme-bible-mission", "靠著愛我們的主，在這一切的事上已經得勝有餘了。", "In all these things we are more than conquerors through Him who loved us.", "患難困苦與刀劍", "Tribulation & Sword"],
  [114, "acts", "以弗所書 6:10-18", "Ephesians 6:10-18", "穿戴全副軍裝滅惡者火箭", "The Whole Armor of God", 424, 166, "defend", "paul", "theme-bible-mission", "要穿戴神所賜的全副軍裝，就能抵擋魔鬼的詭計。", "Put on the full armor of God, so that you can take your stand against the devil's schemes.", "幽暗管轄惡魔火箭", "Rulers of Darkness"],
  [115, "acts", "希伯來書 11-12章", "Hebrews 11-12", "雲彩見證人仰望信心創始者", "Cloud of Witnesses", 646, 348, "breakthrough", "paul", "theme-bible-jerusalem", "放下各樣的重擔，存心忍耐，奔那擺在我們前頭的路程。", "Let us throw off everything that hinders and run with perseverance the race marked out for us.", "纏累罪孽沉重阻擾", "Entangling Sin & Weight"],
  [116, "acts", "啟示錄 1-3章", "Revelation 1-3", "拔摩海島見七金燈台人子", "Seven Golden Lampstands", 404, 174, "capture", "john", "theme-bible-cosmos", "不要懼怕！我是首先的，我是末後的。", "Do not be afraid. I am the First and the Last.", "起初愛心冷卻危機", "Coldness & Lukewarmness"],
  [117, "acts", "啟示錄 4-5章", "Revelation 4-5", "水晶玻璃海與被殺羔羊配", "Throne & Worthy Lamb", 406, 172, "defend", "john", "theme-bible-newjerusalem", "曾被殺的羔羊是配得權柄、豐富、智慧、能力、尊貴、榮耀、頌讚的！", "Worthy is the Lamb, who was slain, to receive power and wealth and wisdom and strength!", "七印封嚴歷史奧秘", "Sealed Scroll Mystery"],
  [118, "acts", "啟示錄 7:9-17", "Revelation 7:9-17", "萬國白衣棕樹羔羊親牧養", "Great Multitude in White", 402, 176, "defend", "john", "theme-bible-newjerusalem", "神也必擦去他們一切的眼淚。", "God will wipe away every tear from their eyes.", "大患難傷地害海風", "Winds of Tribulation"],
  [119, "acts", "啟示錄 12:7-11", "Revelation 12:7-11", "米迦勒摔下古蛇羔羊血獲勝", "Michael vs. The Dragon", 405, 175, "annihilate", "john", "theme-bible-newjerusalem", "弟兄勝過牠，是因羔羊的血和自己所見證的道。", "They triumphed over him by the blood of the Lamb and by the word of their testimony.", "晝夜控告弟兄大龍", "The Accuser Dragon"],
  [120, "acts", "啟示錄 21-22章", "Revelation 21-22", "聖城新耶路撒冷與生命水河", "New Jerusalem Finale", 646, 348, "annihilate", "john", "theme-bible-newjerusalem", "看哪，神的帳幕在人間！祂要與人同住。", "Look! God's dwelling place is now among the people, and He will dwell with them.", "最後仇敵死亡與陰間", "Death & Hades Defeated"]
];

/* ============ 7. 雙語庇哩亞聖經教育題庫 (20+ Bilingual Questions) ============ */
const BIBLE_QUIZ_BANK = [
  {
    q: "《創世記》1:2-3 中，地是空虛混沌、淵面黑暗時，誰運行在水面上並說「要有光」？",
    qEn: "In Genesis 1:2-3, when darkness was over the surface of the deep, who hovered over the waters and said 'Let there be light'?",
    opts: ["A. 摩西與亞倫", "B. 神的靈（耶和華造物之主）", "C. 亞伯拉罕", "D. 天使米迦勒"],
    optsEn: ["A. Moses and Aaron", "B. The Spirit of God", "C. Abraham", "D. Michael the Archangel"],
    ans: 1,
    exp: "《創世記》1:2-3：神的靈運行在水面上，神說：「要有光」，就有了光。",
    expEn: "Gen 1:2-3: The Spirit of God was hovering over the waters. And God said, 'Let there be light.'"
  },
  {
    q: "《創世記》22:14 中，亞伯拉罕在摩利亞山經歷神預備公羊代替以撒後，給那地方起名叫什麼？",
    qEn: "In Genesis 22:14, what did Abraham name the place on Mt. Moriah where God provided a ram?",
    opts: ["A. 耶和華沙龍 (平安)", "B. 耶和華以勒 (必有預備)", "C. 以便以謝 (幫助之石)", "D. 伯特利 (神之殿)"],
    optsEn: ["A. Jehovah-Shalom", "B. Jehovah-Jireh (The LORD Will Provide)", "C. Ebenezer", "D. Bethel"],
    ans: 1,
    exp: "《創世記》22:14：「亞伯拉罕給那地方起名叫『耶和華以勒』，意思是在耶和華的山上必有預備。」",
    expEn: "Gen 22:14: 'The LORD Will Provide' (Yahweh-Yireh)."
  },
  {
    q: "《出埃及記》14 章過紅海時，耶和華用什麼使紅海的水一夜退去，化為乾地？",
    qEn: "In Exodus 14:21, what did the LORD use to drive the Red Sea back all night and turn it into dry land?",
    opts: ["A. 強烈的大東風", "B. 地震裂開", "C. 南方暖風", "D. 冰雹結冰"],
    optsEn: ["A. A strong east wind", "B. An earthquake", "C. A warm south breeze", "D. Hailstorms"],
    ans: 0,
    exp: "《出埃及記》14:21：「耶和華便用大東風，使海水一夜退去，水便分開，海就成了乾地。」",
    expEn: "Exod 14:21: All that night the LORD drove the sea back with a strong east wind."
  },
  {
    q: "《出埃及記》17 章利非訂之戰中，是哪兩位同工在山頂扶著摩西舉起的手直到日落？",
    qEn: "At Rephidim (Exod 17:12), who held up Moses' hands until sunset so Israel could prevail?",
    opts: ["A. 約書亞與迦勒", "B. 亞倫與戶珥", "C. 拿答與亞比戶", "D. 米利暗與西坡拉"],
    optsEn: ["A. Joshua & Caleb", "B. Aaron & Hur", "C. Nadab & Abihu", "D. Miriam & Zipporah"],
    ans: 1,
    exp: "《出埃及記》17:12：「亞倫與戶珥扶著他的手，一個在這邊，一個在那邊，他的手就穩住。」",
    expEn: "Exod 17:12: Aaron and Hur held his hands up—one on one side, one on the other."
  },
  {
    q: "《約書亞記》6 章，以色列人第七日繞耶利哥城幾次後，吹響羊角並大聲呼喊，城牆便塌陷？",
    qEn: "On the seventh day at Jericho (Josh 6:15), how many times did Israel march around the city before the walls fell?",
    opts: ["A. 三次", "B. 五次", "C. 七次", "D. 十二次"],
    optsEn: ["A. Three times", "B. Five times", "C. Seven times", "D. Twelve times"],
    ans: 2,
    exp: "《約書亞記》6:15：「第七日清早起來，照樣繞城七次；唯獨這日繞城七次。」",
    expEn: "Josh 6:15: On the seventh day they marched around the city seven times."
  },
  {
    q: "《士師記》7 章，基甸只帶了多少名用舌頭舔水、手捧水喝的勇士夜襲米甸十多萬聯軍？",
    qEn: "In Judges 7:7, how many warriors did Gideon bring to defeat the Midianite host?",
    opts: ["A. 70 人", "B. 300 人", "C. 1,000 人", "D. 3,000 人"],
    optsEn: ["A. 70 men", "B. 300 men", "C. 1,000 men", "D. 3,000 men"],
    ans: 1,
    exp: "《士師記》7:7：「我要用這舔水的三百人拯救你們，將米甸人交在你手中。」",
    expEn: "Judg 7:7: 'With the three hundred men that lapped I will save you.'"
  },
  {
    q: "《撒母耳記上》7:12，撒母耳立一塊石頭起名「以便以謝 (Ebenezer)」，其希伯來原意為何？",
    qEn: "What does 'Ebenezer' (1 Samuel 7:12) mean?",
    opts: ["A. 和平之君", "B. 到如今耶和華都幫助我們", "C. 神的羊羔", "D. 磐石教會"],
    optsEn: ["A. Prince of Peace", "B. Thus far the LORD has helped us", "C. Lamb of God", "D. City of Peace"],
    ans: 1,
    exp: "《撒母耳記上》7:12：「給石頭起名叫以便以謝，說：『到如今耶和華都幫助我們。』」",
    expEn: "1 Sam 7:12: Stone of Help — 'Thus far the LORD has helped us.'"
  },
  {
    q: "《撒母耳記上》17:40，牧童大衛在以拉谷溪中挑選了幾顆光滑石子迎戰巨人歌利亞？",
    qEn: "In 1 Samuel 17:40, how many smooth stones did David pick from the stream to face Goliath?",
    opts: ["A. 一顆", "B. 三顆", "C. 五顆光滑石子", "D. 七顆"],
    optsEn: ["A. One stone", "B. Three stones", "C. Five smooth stones", "D. Seven stones"],
    ans: 2,
    exp: "《撒母耳記上》17:40：「又在溪中挑選了五塊光滑石子，放在袋裡……手中拿著甩石的機弦。」",
    expEn: "1 Sam 17:40: He chose five smooth stones from the stream and put them in his pouch."
  },
  {
    q: "《歷代志下》20:21，約沙法王派遣什麼隊伍走在軍隊最前方唱歌稱謝，使敵軍自相擊殺？",
    qEn: "In 2 Chronicles 20:21, whom did King Jehoshaphat appoint to march at the head of the army?",
    opts: ["A. 鐵車戰士", "B. 歌唱讚美耶和華的利未詩班", "C. 外邦僱傭弓箭手", "D. 重盾工匠"],
    optsEn: ["A. Heavy chariots", "B. Levite singers praising the LORD", "C. Foreign archers", "D. Siege engineers"],
    ans: 1,
    exp: "《歷代志下》20:21：「設立歌唱的人，頌讚耶和華，使他們穿上聖潔的禮服，走在軍前讚美耶和華。」",
    expEn: "2 Chr 20:21: Jehoshaphat appointed men to sing to the LORD at the head of the army."
  },
  {
    q: "《以弗所書》6:16 中，信徒要拿著什麼「軍裝」，才能滅盡那惡者一切的火箭？",
    qEn: "According to Ephesians 6:16, which piece of armor extinguishes all the flaming arrows of the evil one?",
    opts: ["A. 公義護心鏡", "B. 信德的藤牌", "C. 救恩的頭盔", "D. 真理的束腰"],
    optsEn: ["A. Breastplate of righteousness", "B. Shield of faith", "C. Helmet of salvation", "D. Belt of truth"],
    ans: 1,
    exp: "《以弗所書》6:16：「此外，又拿著信德當作藤牌，可以滅盡那惡者一切的火箭。」",
    expEn: "Eph 6:16: Take up the shield of faith, with which you can extinguish all the flaming arrows."
  },
  {
    q: "《使徒行傳》17:11 稱讚哪裡的人「甘心領受這道，天天考查聖經，要曉得這道是與不是」？",
    qEn: "In Acts 17:11, people of which city were praised as 'more noble' for examining the Scriptures every day?",
    opts: ["A. 雅典 Athens", "B. 庇哩亞 Berea", "C. 哥林多 Corinth", "D. 羅馬 Rome"],
    optsEn: ["A. Athens", "B. Berea", "C. Corinth", "D. Rome"],
    ans: 1,
    exp: "《使徒行傳》17:11：「這地方（庇哩亞）的人賢於帖撒羅尼迦的人，甘心領受這道，天天考查聖經。」",
    expEn: "Acts 17:11: The Berean Jews received the message with great eagerness and examined the Scriptures every day."
  },
  {
    q: "《啟示錄》12:11 宣告，聖徒勝過那晝夜控告弟兄的古蛇大龍，是憑藉什麼？",
    qEn: "In Revelation 12:11, how did the believers triumph over the Dragon?",
    opts: ["A. 兵強馬壯", "B. 因羔羊的血和自己所見證的道", "C. 堅固城牆", "D. 金銀財寶"],
    optsEn: ["A. Military might", "B. By the blood of the Lamb and the word of their testimony", "C. High walls", "D. Royal wealth"],
    ans: 1,
    exp: "《啟示錄》12:11：「弟兄勝過牠，是因羔羊的血和自己所見證的道；他們雖至於死，也不愛惜性命。」",
    expEn: "Rev 12:11: They triumphed over him by the blood of the Lamb and by the word of their testimony."
  },
  {
    q: "《路加福音》7:11-17 中，主耶穌在哪一座城的城門憐憫寡婦，按著槓說「少年人，我吩咐你，起來」？",
    qEn: "In Luke 7:11-17, at the gate of which town did Jesus raise the widow's only son?",
    opts: ["A. 耶利哥 Jericho", "B. 拿因 Nain", "C. 伯利恆 Bethlehem", "D. 推羅 Tyre"],
    optsEn: ["A. Jericho", "B. Nain", "C. Bethlehem", "D. Tyre"],
    ans: 1,
    exp: "《路加福音》7:11,14：「耶穌往一座城去，這城名叫拿因……耶穌上前按著槓，說：『少年人，我吩咐你，起來！』」",
    expEn: "Luke 7:11-14: At the town gate of Nain, Jesus touched the bier and raised the young man."
  },
  {
    q: "《列王紀下》6:17 中，以利沙祈禱求神開少年人的眼目，少年人看見滿山有什麼圍繞以利沙？",
    qEn: "In 2 Kings 6:17, when Elisha prayed for his servant's eyes to be opened, what filled the hills around them?",
    opts: ["A. 亞蘭鐵車", "B. 火車火馬", "C. 烏鴉與白鴿", "D. 大水與烈風"],
    optsEn: ["A. Aramean chariots", "B. Horses and chariots of fire", "C. Ravens and doves", "D. Floods and wind"],
    ans: 1,
    exp: "《列王紀下》6:17：「耶和華開了少年人的眼目，他就看見滿山有火車火馬圍繞以利沙。」",
    expEn: "2 Kgs 6:17: The LORD opened the servant's eyes, and he saw the hills full of horses and chariots of fire."
  },
  {
    q: "《啟示錄》21:19-21 描寫聖城新耶路撒冷的十二道門是用什麼造成的？",
    qEn: "In Revelation 21:21, what is each of the twelve gates of the New Jerusalem made of?",
    opts: ["A. 精金", "B. 一顆珍珠", "C. 紅瑪瑙", "D. 香柏木"],
    optsEn: ["A. Pure gold", "B. A single pearl", "C. Jasper stone", "D. Cedar wood"],
    ans: 1,
    exp: "《啟示錄》21:21：「十二個門是十二顆珍珠，每門是一顆珍珠；城內的街道是精金，好像明透的玻璃。」",
    expEn: "Rev 21:21: The twelve gates were twelve pearls, each gate made of a single pearl."
  },
  {
    q: "《詩篇》23 篇中，大衛形容耶和華是我的牧者，使我躺臥在青草地上，領我在什麼地方？",
    qEn: "In Psalm 23:2, where does the LORD our Shepherd lead us besides green pastures?",
    opts: ["A. 喧鬧城門", "B. 可安歇的水邊", "C. 炎熱曠野", "D. 峻嶺峭壁"],
    optsEn: ["A. Crowded city gates", "B. Quiet waters", "C. Scorching desert", "D. Steep cliffs"],
    ans: 1,
    exp: "《詩篇》23:2：「祂使我躺臥在青草地上，領我在可安歇的水邊。」",
    expEn: "Ps 23:2: He makes me lie down in green pastures, He leads me beside quiet waters."
  },
  {
    era: "pentateuch",
    q: "《創世記》14 章，亞伯蘭率領家中精練壯丁夜襲四王聯軍救出羅得後，哪一位撒冷王帶著餅和酒出來祝福他？",
    qEn: "In Genesis 14, which King of Salem brought out bread and wine to bless Abram after rescuing Lot?",
    opts: ["A. 麥基洗德 Melchizedek", "B. 亞比米勒 Abimelech", "C. 巴拉 Balak", "D. 葉忒羅 Jethro"],
    optsEn: ["A. Melchizedek", "B. Abimelech", "C. Balak", "D. Jethro"],
    ans: 0,
    exp: "《創世記》14:18：「又有撒冷王麥基洗德帶著餅和酒出來迎接；他是至高神的祭司。」",
    expEn: "Gen 14:18: Melchizedek king of Salem brought out bread and wine; he was priest of God Most High."
  },
  {
    era: "pentateuch",
    q: "《出埃及記》15:27 記載，以色列人離開瑪拉苦水後到了「以琳」，那裡有十二股水泉和七十棵什麼樹？",
    qEn: "In Exodus 15:27, after bitter Marah, Israel camped at Elim with twelve springs and seventy of which tree?",
    opts: ["A. 香柏樹 Cedars", "B. 棕樹 Palm trees", "C. 無花果樹 Fig trees", "D. 皂莢木 Acacia"],
    optsEn: ["A. Cedars", "B. Palm trees", "C. Fig trees", "D. Acacia"],
    ans: 1,
    exp: "《出埃及記》15:27：「他們到了以琳，在那裡有十二股水泉，七十棵棕樹；他們就在那裡的水邊安營。」",
    expEn: "Exod 15:27: At Elim there were twelve springs and seventy palm trees."
  },
  {
    era: "joshua",
    q: "《士師記》4–5 章中，女先知底波拉與巴拉迎戰鐵車九百輛的西西拉大軍時，神藉著哪一條河的暴漲沖沒了敵軍？",
    qEn: "In Judges 4–5, which river surged to sweep away Sisera's 900 iron chariots in Deborah's victory?",
    opts: ["A. 雅博河 Jabbok", "B. 基順河 Kishon", "C. 尼羅河 Nile", "D. 伯拉大河 Euphrates"],
    optsEn: ["A. Jabbok", "B. Kishon", "C. Nile", "D. Euphrates"],
    ans: 1,
    exp: "《士師記》5:21：「基順古河把敵人沖沒；我的靈啊，應當努力前行！」",
    expEn: "Judg 5:21: The river Kishon swept them away, the age-old river!"
  },
  {
    era: "joshua",
    q: "《約書亞記》14:12 中，哪一位八十五歲仍壯志未減的老將說「求你將耶和華那日應許我的這山地（希伯崙）給我」？",
    qEn: "In Joshua 14:12, which 85-year-old veteran boldly asked, 'Give me this hill country that the LORD promised me'?",
    opts: ["A. 迦勒 Caleb", "B. 基甸 Gideon", "C. 俄陀聶 Othniel", "D. 參孫 Samson"],
    optsEn: ["A. Caleb", "B. Gideon", "C. Othniel", "D. Samson"],
    ans: 0,
    exp: "《約書亞記》14:12,14：迦勒因專一跟從耶和華，年屆八十五依然剛強攻取希伯崙！",
    expEn: "Josh 14:12-14: Caleb wholeheartedly followed the LORD and claimed Hebron at age 85."
  },
  {
    era: "kingdom",
    q: "《撒母耳記上》18:4，哪一位王子脫下自己的外袍、戰衣、刀、弓和腰帶，全數贈與大衛，與他結為生死同工之約？",
    qEn: "In 1 Samuel 18:4, which prince gave David his robe, tunic, sword, bow, and belt in a covenant of brotherhood?",
    opts: ["A. 押沙龍 Absalom", "B. 約拿單 Jonathan", "C. 亞比篩 Abishai", "D. 約押 Joab"],
    optsEn: ["A. Absalom", "B. Jonathan", "C. Abishai", "D. Joab"],
    ans: 1,
    exp: "《撒母耳記上》18:3-4：約拿單愛大衛如同愛自己的性命，是聖經最動人的同工情誼典範。",
    expEn: "1 Sam 18:3-4: Jonathan made a covenant with David because he loved him as himself."
  },
  {
    era: "kingdom",
    q: "《列王紀上》3:9，年輕的所羅門王在基遍夢中蒙神問「你願我賜你什麼」，他沒有求壽求富，而是求什麼？",
    qEn: "In 1 Kings 3:9, what did young King Solomon ask God for instead of long life or riches?",
    opts: ["A. 精銳鐵車隊", "B. 智慧與能辨別是非的心", "C. 擴張十倍疆土", "D. 金銀寶石"],
    optsEn: ["A. Elite chariots", "B. A discerning heart to govern wisely", "C. Tenfold territory", "D. Gold and jewels"],
    ans: 1,
    exp: "《列王紀上》3:9：「求你賜我智慧，可以判斷你的民，能辨別是非。」",
    expEn: "1 Kgs 3:9: Give your servant a discerning heart to govern your people and distinguish right from wrong."
  },
  {
    era: "prophets",
    q: "《尼希米記》4:17 記載，面對外敵威嚇時，猶大百姓重修耶路撒冷城牆採取了什麼驚人姿勢？",
    qEn: "In Nehemiah 4:17, how did the builders of Jerusalem work while enemies threatened to attack?",
    opts: ["A. 停工半年等待援軍", "B. 一手做工，一手拿兵器", "C. 棄城遷往巴比倫", "D. 夜間點火假裝人多"],
    optsEn: ["A. Paused for six months", "B. Worked with one hand and held a weapon in the other", "C. Abandoned the walls", "D. Lit decoy fires"],
    ans: 1,
    exp: "《尼希米記》4:17：「修造城牆的……都一手做工，一手拿兵器。」僅用五十二日便修畢城牆！",
    expEn: "Neh 4:17: Those who carried materials did their work with one hand and held a weapon in the other."
  },
  {
    era: "prophets",
    q: "《以斯帖記》4:14，末底改激勵以斯帖王后為本族向王請命時，說了哪一句千古名言？",
    qEn: "In Esther 4:14, what famous words did Mordecai send to encourage Queen Esther?",
    opts: ["A. 焉知妳得了王后的位分，不是為現今的機會嗎？", "B. 忍一時風平浪靜", "C. 趁夜離開書珊城", "D. 先徵召民兵再進宮"],
    optsEn: ["A. Who knows but that you came to royal position for such a time as this?", "B. Wait silently for peace", "C. Flee Susa by night", "D. Raise an army first"],
    ans: 0,
    exp: "《以斯帖記》4:14：以斯帖禁食三日勇敢見王，扭轉了全族的存亡命運。",
    expEn: "Esth 4:14: Esther fasted three days and stepped forward in courage 'for such a time as this'."
  },
  {
    era: "gospels",
    q: "《路加福音》5:4，西門彼得整夜打魚一無所獲，耶穌卻對他說了一句什麼話，使漁網險些裂開？",
    qEn: "In Luke 5:4, after Peter fished all night and caught nothing, what did Jesus tell him to do?",
    opts: ["A. 明天清晨再來", "B. 把船開到水深之處，下網打魚", "C. 換一張新麻網", "D. 改去約旦河口"],
    optsEn: ["A. Return tomorrow morning", "B. Put out into deep water and let down the nets", "C. Buy a newer net", "D. Sail to the Jordan"],
    ans: 1,
    exp: "《路加福音》5:4-5：彼得回應「但依從你的話，我就下網」，經歷滿載兩船的豐收並蒙召作得人漁夫。",
    expEn: "Luke 5:4-5: 'Because you say so, I will let down the nets'—leading to a miraculous catch!"
  },
  {
    era: "gospels",
    q: "《路加福音》24:13-32，復活的主與兩位門徒同行在哪一條路上講解聖經，直到擘餅時他們眼睛才明亮認出主？",
    qEn: "In Luke 24:13-32, on the road to which village did the risen Jesus walk with two disciples and open Scripture?",
    opts: ["A. 以馬忤斯 Emmaus", "B. 拿撒勒 Nazareth", "C. 伯賽大 Bethsaida", "D. 迦百農 Capernaum"],
    optsEn: ["A. Emmaus", "B. Nazareth", "C. Bethsaida", "D. Capernaum"],
    ans: 0,
    exp: "《路加福音》24:32：門徒彼此說：「在路上，他和我們說話，給我們講解聖經的時候，我們的心豈不是火熱的嗎？」",
    expEn: "Luke 24:32: 'Were not our hearts burning within us while He talked with us on the road?'"
  },
  {
    era: "acts",
    q: "《使徒行傳》16:25，保羅和西拉在腓立比內監被上了木狗，半夜他們做了什麼事，忽然地大震動、監門全開？",
    qEn: "In Acts 16:25, what were Paul and Silas doing at midnight in the Philippian prison right before the earthquake?",
    opts: ["A. 挖掘地道", "B. 禱告唱詩讚美神", "C. 靜默沉睡", "D. 寫信給羅馬巡撫"],
    optsEn: ["A. Digging a tunnel", "B. Praying and singing hymns to God", "C. Sleeping silently", "D. Writing to the governor"],
    ans: 1,
    exp: "《使徒行傳》16:25-26：他們在最黑暗的時刻唱詩讚美，不僅鎖鏈鬆落，更帶領禁卒全家信主！",
    expEn: "Acts 16:25-26: Paul and Silas prayed and sang hymns at midnight, and the jailer's household believed."
  },
  {
    era: "acts",
    q: "《使徒行傳》17:11 稱讚哪一座城的人比帖撒羅尼迦人更賢明，甘心領受這道、天天考查聖經？",
    qEn: "In Acts 17:11, people of which city were praised as noble-minded for examining the Scriptures every day?",
    opts: ["A. 庇哩亞 Berea", "B. 哥林多 Corinth", "C. 以弗所 Ephesus", "D. 雅典 Athens"],
    optsEn: ["A. Berea", "B. Corinth", "C. Ephesus", "D. Athens"],
    ans: 0,
    exp: "《使徒行傳》17:11：這正是遊戲中「庇哩亞尋寶」的典故——主動思辨、樂於求真！",
    expEn: "Acts 17:11: The Bereans received the message eagerly and examined Scripture daily."
  }
];

/* ============ 8. 天堂建造模式 · 新耶路撒冷聖城建築群 (Heaven Builder Structures) ============ */
const HEAVEN_BUILDINGS = [
  {
    id: "throne", icon: "🏛️", name: "神與羔羊寶座殿", en: "Throne of the Lamb",
    costGlory: 0, costStone: 0, costFruit: 0, maxLv: 3, unique: true,
    tileBg: "assets/tile-light.jpg",
    buffDesc: "每級提升全軍起始信心 +1、全軍攻擊/防禦 +5%",
    enBuff: "+1 Starting Faith & +5% ATK/DEF per level",
    theology: "「城內我未見有殿，因主神全能者和羔羊為城的殿。」（啟示錄 21:22）",
    enTheology: "'I did not see a temple in the city, because the Lord God Almighty and the Lamb are its temple.' (Rev 21:22)",
    apply: lv => ({ faithStart: lv, atkPct: 0.05 * lv, defPct: 0.05 * lv })
  },
  {
    id: "tree_life", icon: "🌳", name: "生命樹果園", en: "Tree of Life Grove",
    costGlory: 20, costStone: 10, costFruit: 5, maxLv: 3,
    tileBg: "assets/tile-forest.jpg",
    buffDesc: "每級每回合恢復全軍 +4 HP（醫治萬民）",
    enBuff: "+4 HP/turn regeneration to all troops per level",
    theology: "「在河這邊與那邊有生命樹，結十二樣果子，每月都結果子；樹上的葉子乃為醫治萬民。」（啟示錄 22:2）",
    enTheology: "'On each side of the river stood the tree of life... the leaves of the tree are for the healing of the nations.' (Rev 22:2)",
    apply: lv => ({ regen: 4 * lv })
  },
  {
    id: "river_life", icon: "💧", name: "生命水河道", en: "River of Living Water",
    costGlory: 15, costStone: 15, costFruit: 0, maxLv: 3,
    tileBg: "assets/tile-glass.jpg",
    buffDesc: "每級提升全軍起始士氣 +8",
    enBuff: "+8 Starting Morale per level",
    theology: "「天使又指示我在城內街道當中一道生命水的河，明亮如水晶，從神和羔羊的寶座流出來。」（啟示錄 22:1）",
    enTheology: "'Then the angel showed me the river of the water of life, as clear as crystal, flowing from the throne.' (Rev 22:1)",
    apply: lv => ({ morale: 8 * lv })
  },
  {
    id: "jewel_wall", icon: "💎", name: "十二寶石根基城牆", en: "Twelve-Jewel Wall",
    costGlory: 20, costStone: 25, costFruit: 0, maxLv: 3,
    tileBg: "assets/tile-wall.jpg",
    buffDesc: "每級提升全軍防禦 +6%、最大 HP +8",
    enBuff: "+6% DEF & +8 Max HP per level",
    theology: "「城牆有十二根基，根基上有羔羊十二使徒的名字……是用各樣寶石修飾的。」（啟示錄 21:14,19）",
    enTheology: "'The wall of the city had twelve foundations, decorated with every kind of precious stone.' (Rev 21:14,19)",
    apply: lv => ({ defPct: 0.06 * lv, hpFlat: 8 * lv })
  },
  {
    id: "pearl_gate", icon: "🦪", name: "珍珠城門", en: "Gate of Pearl",
    costGlory: 25, costStone: 20, costFruit: 5, maxLv: 2,
    tileBg: "assets/tile-road.jpg",
    buffDesc: "全軍於 Lv.2 時獲得 +1 移動力（白晝永不關閉之門）",
    enBuff: "+1 MOV to all units at Lv.2",
    theology: "「十二個門是十二顆珍珠……城門白晝總不關閉，在那裡原沒有黑夜。」（啟示錄 21:21,25）",
    enTheology: "'The twelve gates were twelve pearls... On no day will its gates ever be shut.' (Rev 21:21,25)",
    apply: lv => ({ movFlat: lv >= 2 ? 1 : 0 })
  },
  {
    id: "lampstand", icon: "🕯️", name: "七金燈台聖殿", en: "Golden Lampstands",
    costGlory: 30, costStone: 15, costFruit: 10, maxLv: 3,
    tileBg: "assets/tile-altar.jpg",
    buffDesc: "每級提升全軍攻擊 +6% 與連攜夾擊傷害 +6%",
    enBuff: "+6% ATK & +6% Combo damage per level",
    theology: "「那七個燈台就是七個教會……不用日月光照，因有神的榮耀光照。」（啟示錄 1:20, 21:23）",
    enTheology: "'The seven lampstands are the seven churches... the glory of God gives it light.' (Rev 1:20, 21:23)",
    apply: lv => ({ atkPct: 0.06 * lv, comboPct: 0.06 * lv })
  },
  {
    id: "berea_academy", icon: "📖", name: "庇哩亞聖言書院", en: "Berean Academy",
    costGlory: 20, costStone: 10, costFruit: 10, maxLv: 3,
    tileBg: "assets/tile-city.jpg",
    buffDesc: "每級查經問答額外 +1 信心，部隊經驗值 +25%",
    enBuff: "+1 Quiz Faith & +25% EXP per level",
    theology: "「甘心領受這道，天天考查聖經，要曉得這道是與不是。」（使徒行傳 17:11）",
    enTheology: "'They received the message with great eagerness and examined the Scriptures every day.' (Acts 17:11)",
    apply: lv => ({ quizBonus: lv, expBonus: 0.25 * lv })
  },
  {
    id: "choir_hall", icon: "🪕", name: "利未天軍頌讚堂", en: "Celestial Choir Hall",
    costGlory: 25, costStone: 10, costFruit: 15, maxLv: 3,
    tileBg: "assets/tile-oasis.jpg",
    buffDesc: "每級提升所有治療與祈禱效果 +15%",
    enBuff: "+15% Healing & Prayer potency per level",
    theology: "「在寶座前唱新歌……頌讚、榮耀、智慧、感謝、尊貴、權柄、大力都歸與我們的神！」（啟示錄 7:12）",
    enTheology: "'Praise and glory and wisdom and thanks and honor and power and strength be to our God!' (Rev 7:12)",
    apply: lv => ({ healPct: 0.15 * lv })
  },
  {
    id: "manna_store", icon: "🍞", name: "隱藏嗎哪恩典庫", en: "Hidden Manna Vault",
    costGlory: 20, costStone: 15, costFruit: 10, maxLv: 2,
    tileBg: "assets/tile-plain.jpg",
    buffDesc: "每級開局額外獲得 1 張戰場「祈禱聖言卡」",
    enBuff: "+1 Starting Tactical Scripture Card per level",
    theology: "「得勝的，我必將那隱藏的嗎哪賜給他，並賜他一塊白石。」（啟示錄 2:17）",
    enTheology: "'To the one who is victorious, I will give some of the hidden manna.' (Rev 2:17)",
    apply: lv => ({ extraCards: lv })
  }
];

/* ============ 9. 戰場「祈禱聖言卡」錦囊系統 (Tactical Scripture Cards) ============ */
const SCRIPTURE_CARDS = [
  {
    id: "c_ps23", icon: "🌿", name: "詩篇23 · 青草水邊", en: "Psalm 23 · Quiet Waters",
    desc: "全軍立即回復 35 HP 並恢復 20 士氣！",
    enDesc: "All allies heal +35 HP & recover +20 Morale!",
    cast(st) {
      for (const u of piecesOf(st, "player")) {
        u.hp = Math.min(u.maxHp, u.hp + 35);
        u.morale = Math.min(100, u.morale + 20);
        VFX.addParticles(u.r, u.c, "#72f59a", 10);
        VFX.addText(u.r, u.c, "+35 HP", "#72f59a");
      }
      return "🌿 【詩篇 23 篇】主領我們在青草地與可安歇水邊！全軍回復 +35 HP！";
    }
  },
  {
    id: "c_josh1", icon: "🔥", name: "書1:9 · 剛強壯膽", en: "Josh 1:9 · Be Courageous",
    desc: "全軍進入「聖靈高昂(士氣100)」狀態且本局攻擊永久 +6！",
    enDesc: "All allies reach 100 Morale and gain +6 ATK permanently!",
    cast(st) {
      for (const u of piecesOf(st, "player")) {
        u.morale = 100;
        u.atk += 6;
        VFX.addRing(u.r, u.c, "#ffe688");
        VFX.addText(u.r, u.c, "ATK+6!", "#ffe688");
      }
      return "🔥 【約書亞記 1:9】剛強壯膽！全軍士氣滿溢且攻擊 +6！";
    }
  },
  {
    id: "c_eph6", icon: "🛡️", name: "弗6:16 · 信德藤牌陣", en: "Eph 6:16 · Faith Shield",
    desc: "為場上所有我方部隊立即披戴神聖護盾 🛡️ 並防禦 +5！",
    enDesc: "Grants Divine Shield 🛡️ & +5 DEF to all player units!",
    cast(st) {
      for (const u of piecesOf(st, "player")) {
        u.entrenched = true;
        u.def += 5;
        VFX.addRing(u.r, u.c, "#68d8f5");
        VFX.addText(u.r, u.c, "🛡️DEF+5", "#68d8f5");
      }
      return "🛡️ 【以弗所書 6:16】拿著信德當作藤牌！全員護盾且防禦 +5！";
    }
  },
  {
    id: "c_isa40", icon: "🦅", name: "賽40:31 · 如鷹展翅", en: "Isa 40:31 · Mount Up Like Eagles",
    desc: "重置所有已行動的我方部隊（全軍可立即再行動一次）！",
    enDesc: "Refreshes all exhausted player units to march & act again!",
    cast(st) {
      for (const u of piecesOf(st, "player")) {
        u.hasMoved = false;
        u.hasActed = false;
        VFX.addParticles(u.r, u.c, "#8ee5ff", 10);
        VFX.addText(u.r, u.c, "REFRESH!", "#8ee5ff");
      }
      return "🦅 【以賽亞書 40:31】等候耶和華的必從新得力！全軍行動重置！";
    }
  }
];

/* ============ 10. 戰場生命抉擇事件 · Living Scripture Choices ============ */
const COVENANT_CHOICE_EVENTS = {
  pentateuch: {
    icon: "⛰️", title: "利非訂山頂的呼求", enTitle: "Prayers on the Ridge of Rephidim",
    ref: "出埃及記 17:11-12", enRef: "Exodus 17:11-12",
    story: "前方戰鼓震天，約書亞正在山谷迎敵；山崗上摩西高舉的手杖漸感沉重——亞倫與戶珥奔上前來左右扶持！此刻你帶領全軍作何抉擇？",
    enStory: "Battle rages in the valley while Moses' lifted hands grow heavy on the hill—Aaron and Hur rush to hold them up. How will your host respond?",
    options: [
      {
        label: "🙏 扶手同心仰望神蹟 (+2 信心 · 全軍回血 +25 HP 並獲護盾)",
        enLabel: "🙏 Uphold His Hands (+2 Faith, +25 HP & Divine Shield to all)",
        apply(st) {
          st.faith = Math.min(10, st.faith + 2);
          for (const u of piecesOf(st, "player")) { u.hp = Math.min(u.maxHp, u.hp + 25); u.entrenched = true; VFX.addRing(u.r, u.c, "#ffe688"); }
          return "🙏 亞倫與戶珥左右扶持！+2 信心、全軍回復 +25 HP 並蒙神聖護盾！";
        }
      },
      {
        label: "⚔️ 剛強迎戰不看環境 (全軍士氣 100 · 本局攻擊 +5)",
        enLabel: "⚔️ Press Forward in Valor (100 Morale & +5 ATK)",
        apply(st) {
          for (const u of piecesOf(st, "player")) { u.morale = 100; u.atk += 5; VFX.addText(u.r, u.c, "ATK+5!", "#ffe688"); }
          return "⚔️ 約書亞聞訊振奮！全軍進入聖靈熱忱(士氣100)且攻擊永久 +5！";
        }
      }
    ]
  },
  joshua: {
    icon: "🔥", title: "哈律泉夜襲：瓦瓶與火把", enTitle: "Gideon's Pitchers & Torches",
    ref: "士師記 7:19-20", enRef: "Judges 7:19-20",
    story: "三更換更之際，黑夜籠罩營盤。手握空瓶與火把的勇士屏息以待——是要趁暗隱蔽合圍，還是齊聲吹角打破瓦瓶震驚敵膽？",
    enStory: "At the middle watch of the night, your torchbearers crouch around the valley with trumpets and empty jars. Strike with thunder or steady the line?",
    options: [
      {
        label: "📯 齊碎瓦瓶大呼得勝 (全敵士氣 -28 · 防禦 -4)",
        enLabel: "📯 Shatter the Jars! (Enemies -28 Morale & -4 DEF)",
        apply(st) {
          for (const f of piecesOf(st, "ai")) { f.morale = Math.max(0, f.morale - 28); f.def = Math.max(4, f.def - 4); VFX.addText(f.r, f.c, "驚慌!", "#ffae42"); }
          return "📯 瓦瓶應聲破碎、火光衝天！敵陣大亂士氣驟降！";
        }
      },
      {
        label: "🛡️ 穩守崗位如水不動 (全軍防禦 +5 · 獲得護盾 🛡️)",
        enLabel: "🛡️ Stand Firm at Your Post (+5 DEF & Divine Shield)",
        apply(st) {
          for (const u of piecesOf(st, "player")) { u.def += 5; u.entrenched = true; VFX.addRing(u.r, u.c, "#68d8f5"); }
          return "🛡️ 各站在本處四圍站住！全員披戴神聖護盾且防禦 +5！";
        }
      }
    ]
  },
  kingdom: {
    icon: "🪨", title: "以拉谷的抉擇：銅甲抑或五石？", enTitle: "Valley of Elah: Armor or Smooth Stones?",
    ref: "撒母耳記上 17:39-45", enRef: "1 Samuel 17:39-45",
    story: "戰前有人遞上沉重銅盔與鎖子甲，然而牧童深知這不是自己習慣的兵器——「我來攻擊你，是靠著萬軍之耶和華的名！」",
    enStory: "Royal bronze armor weighs heavily on your shoulders, while five smooth stones wait in the brook. Which way will you fight?",
    options: [
      {
        label: "🪨 卸下重甲取五光滑石 (+2 信心 · 全軍攻擊 +6)",
        enLabel: "🪨 Choose the Five Smooth Stones (+2 Faith & +6 ATK to all)",
        apply(st) {
          st.faith = Math.min(10, st.faith + 2);
          for (const u of piecesOf(st, "player")) { u.atk += 6; VFX.addText(u.r, u.c, "順從+6!", "#ffe688"); }
          return "🪨 輕裝上陣單單信靠主名！獲得 +2 信心，全軍攻擊 +6！";
        }
      },
      {
        label: "🎵 利未詩班先行稱謝 (全軍回血 +30 · 士氣補滿至 100)",
        enLabel: "🎵 Send the Praise Choir Ahead (+30 HP & 100 Morale)",
        apply(st) {
          for (const u of piecesOf(st, "player")) { u.hp = Math.min(u.maxHp, u.hp + 30); u.morale = 100; VFX.addParticles(u.r, u.c, "#72f59a", 8); }
          return "🎵 歌聲響起時伏兵已備！全軍回復 +30 HP、士氣沸騰！";
        }
      }
    ]
  },
  prophets: {
    icon: "🔥", title: "多坍清晨：開我僕人的眼目", enTitle: "Sunrise at Dothan: Open His Eyes",
    ref: "列王紀下 6:16-17", enRef: "2 Kings 6:16-17",
    story: "清晨城外鐵騎環伺，少年僕人神色驚惶；先知卻平靜祈求：「耶和華啊，求你開這少年人的眼目！」——剎那間山頭佈滿榮光。",
    enStory: "Surrounding armies choke the dawn roads, yet the prophet prays calmly for his servant's eyes to open to unseen heavenly hosts.",
    options: [
      {
        label: "🐎 看見滿山火車火馬 (於主帥旁顯現「多坍火車火馬」助戰!)",
        enLabel: "🐎 Behold Chariots of Fire (Summon Chariots of Fire near Leader)",
        apply(st) {
          const k = findKing(st, "player");
          if (k) {
            for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1],[-1,1],[-1,-1]]) {
              const nr = k.r + dr, nc = k.c + dc;
              if (inBounds(st, nr, nc) && !st.board[nr][nc] && canStand(PIECE_DEFS.armoredtrain, terrAt(st, nr, nc))) {
                st.board[nr][nc] = spawnUnit(P("armoredtrain", nr, nc), "player", selectedDifficulty, getRelicBonuses());
                VFX.addRing(nr, nc, "#ffaa44");
                return "🐎 與我們同在的比與他們同在的更多！天火馳援抵達陣前！";
              }
            }
          }
          for (const u of piecesOf(st, "player")) { u.atk += 8; u.entrenched = true; }
          return "🐎 滿山天軍庇護！全軍攻擊 +8 並獲護盾！";
        }
      },
      {
        label: "🕯️ 但以理向耶路撒冷屈膝 (+3 信心 · 全軍披戴 🛡️)",
        enLabel: "🕯️ Kneel in Steady Prayer (+3 Faith & Divine Shield to all)",
        apply(st) {
          st.faith = Math.min(10, st.faith + 3);
          for (const u of piecesOf(st, "player")) { u.entrenched = true; VFX.addRing(u.r, u.c, "#68d8f5"); }
          return "🕯️ 一日三次坦然禱告！+3 信心，全員蒙神聖護盾！";
        }
      }
    ]
  },
  gospels: {
    icon: "🍞", title: "青草地上的五餅二魚", enTitle: "Five Loaves on the Green Grass",
    ref: "約翰福音 6:9-12", enRef: "John 6:9-12",
    story: "黃昏將近，群眾隨行疲乏，手邊只有孩童獻上的五個大麥餅、兩條小魚。面對巨大的需要，你要如何憑信心擺上所有？",
    enStory: "Dusk approaches and supplies look impossibly small—only five barley loaves and two fish from a boy. How will you respond in faith?",
    options: [
      {
        label: "🧺 舉目祝謝分給眾人 (全軍回血 +40 HP · 獲得 +1 信心)",
        enLabel: "🧺 Give Thanks & Distribute (+40 HP to all & +1 Faith)",
        apply(st) {
          st.faith = Math.min(10, st.faith + 1);
          for (const u of piecesOf(st, "player")) { u.hp = Math.min(u.maxHp, u.hp + 40); VFX.addText(u.r, u.c, "+40 HP", "#72f59a"); }
          return "🍞 在神手中微小的奉獻化為十二籃的餘剩！全員回復 +40 HP！";
        }
      },
      {
        label: "🌊 定睛望主踏出水船 (全軍士氣 100 · 全員攻擊 +5)",
        enLabel: "🌊 Step Out Onto the Waves (100 Morale & +5 ATK)",
        apply(st) {
          for (const u of piecesOf(st, "player")) { u.morale = 100; u.atk += 5; VFX.addRing(u.r, u.c, "#8ee5ff"); }
          return "🌊 只要定睛仰望主，風浪亦成履坦平地！全軍士氣滿盈、攻擊 +5！";
        }
      }
    ]
  },
  acts: {
    icon: "⛓️", title: "腓立比牢獄的半夜歌聲", enTitle: "Midnight Hymns in the Inner Prison",
    ref: "使徒行傳 16:25-26", enRef: "Acts 16:25-26",
    story: "腳上上了木狗、背上帶著鞭傷，最深的幽暗籠罩半夜。眾囚犯都在側耳聽著——此刻你要發出怨言，還是唱起讚美的詩歌？",
    enStory: "With stocks on their feet in the deepest cell at midnight, will the witnesses yield to despair or lift up a song of praise?",
    options: [
      {
        label: "🎶 半夜唱詩讚美震開鎖鏈 (敵軍防禦 -5 · +2 信心 · 榮耀 +12)",
        enLabel: "🎶 Sing at Midnight! (Enemy -5 DEF, +2 Faith & +12 Heaven Glory)",
        apply(st) {
          st.faith = Math.min(10, st.faith + 2);
          const h = ensureHeavenState(); h.glory += 12; saveUserStats();
          for (const f of piecesOf(st, "ai")) { f.def = Math.max(4, f.def - 5); f.entrenched = false; }
          return "🎶 地大震動、監門全開！+2 信心與 +12 天城榮耀，敵陣壁壘瓦解！";
        }
      },
      {
        label: "📖 如庇哩亞人同心查驗聖經 (全員獲經卷悟性 EXP+45 · 🛡️ 護盾)",
        enLabel: "📖 Examine Scripture Eagerly (+45 EXP & Divine Shield to all)",
        apply(st) {
          for (const u of piecesOf(st, "player")) { u.entrenched = true; awardExp(st, u, 45); }
          return "📖 真理使人得以自由！全軍領受啟發大幅升級成長並獲護盾！";
        }
      }
    ]
  }
};

/* ============ 11. 開局「聖靈恩賜三選一」流派祝福 (Blessing Drafts) ============ */
const BLESSING_DRAFTS = [
  { id: "b_ladder", icon: "🪜", name: "雅各的天梯", en: "Jacob's Ladder", ref: "創 28:12", desc: "全軍本局移動力 +1，搶佔祭壇與高地快人一步！", enDesc: "+1 MOV to all player units this battle.", apply(st) { st.blessingMod.mov += 1; } },
  { id: "b_stones", icon: "🪨", name: "以拉谷五石", en: "Five Smooth Stones", ref: "撒上 17:40", desc: "全軍本局攻擊 +7，遠程與反制威力大增！", enDesc: "+7 ATK to all player units this battle.", apply(st) { for (const u of piecesOf(st, "player")) u.atk += 7; } },
  { id: "b_elim",   icon: "🌴", name: "以琳十二水泉", en: "Springs of Elim", ref: "出 15:27", desc: "每回合自動為全軍多回復 +10 HP！", enDesc: "+10 extra HP regeneration per turn for all allies.", apply(st) { st.blessingMod.regen += 10; } },
  { id: "b_wall",   icon: "🧱", name: "尼希米堅垣", en: "Walls of Nehemiah", ref: "尼 4:17", desc: "全軍防禦 +6 且全體前鋒立即披戴神聖護盾 🛡️！", enDesc: "+6 DEF & immediate Divine Shield for all allies.", apply(st) { for (const u of piecesOf(st, "player")) { u.def += 6; u.entrenched = true; } } },
  { id: "b_choir",  icon: "🎵", name: "約沙法讚美軍", en: "Jehoshaphat's Choir", ref: "代下 20:21", desc: "全軍起始士氣升至 100（開局即觸發聖靈熱忱 +18% 攻防）！", enDesc: "All allies start at 100 Morale (Holy Zeal active!).", apply(st) { for (const u of piecesOf(st, "player")) u.morale = 100; } },
  { id: "b_manna",  icon: "🍞", name: "清晨雙倍嗎哪", en: "Double Portion Manna", ref: "出 16:22", desc: "立即獲得 +3 信心，開局即可發動強大神蹟！", enDesc: "Gain +3 Faith immediately for early Miracles.", apply(st) { st.faith = Math.min(10, st.faith + 3); } },
  { id: "b_eagle",  icon: "🦅", name: "如鷹展翅上騰", en: "Wings of Eagles", ref: "賽 40:31", desc: "我方主帥生命上限 +50、攻擊 +10，親征無畏！", enDesc: "Your Leader gains +50 Max HP & +10 ATK.", apply(st) { const k = findKing(st, "player"); if (k) { k.maxHp += 50; k.hp += 50; k.atk += 10; } } },
  { id: "b_pincer", icon: "⚡", name: "二人同心連攜", en: "Two Are Better Than One", ref: "傳 4:9", desc: "本局「同心夾擊」額外增傷 +25%！", enDesc: "+25% extra Pincer Combo damage this battle.", apply(st) { st.blessingMod.combo += 0.25; } },
  { id: "b_berea",  icon: "✨", name: "庇哩亞恩典豐收", en: "Berean Harvest", ref: "徒 17:11", desc: "本局勝利額外獲得 +15 天國榮耀 ✨，全軍經驗獲取翻倍！", enDesc: "+15 Bonus Heaven Glory on victory & double EXP.", apply(st) { st.blessingMod.gloryBonus += 15; st.blessingMod.expMult = 2; } }
];

/* ============ 12. 雲彩同行牽絆系統 (Covenant Fellowship Bonds) ============ */
const FELLOWSHIP_BONDS = [
  {
    id: "bond_moses_joshua", pair: "摩西 × 約書亞", enPair: "Moses & Joshua", icons: "🌊⚔️",
    heroes: ["moses", "joshua"], needWins: 1,
    buffZh: "永久加成：全軍起始信心 +1", buffEn: "Permanent: +1 Starting Faith",
    apply: { faithStart: 1 },
    dialogueZh: "約書亞：「老師，百姓在山下喧嘩，我這年輕人真能接下約旦河的重擔嗎？」\n摩西微笑按手在他肩上：「不是你接下重擔，是那位曾分開紅海的主親自走在前面——你只管剛強壯膽！」",
    dialogueEn: "Joshua: 'Master, can I truly carry Israel across the Jordan?'\nMoses smiles warmly: 'You do not carry them alone—the One who parted the Red Sea goes ahead of you. Be strong and courageous!'"
  },
  {
    id: "bond_david_jonathan", pair: "大衛 × 約拿單", enPair: "David & Jonathan", icons: "🪨🏹",
    heroes: ["david", "jonathan"], needWins: 2,
    buffZh: "永久加成：同心夾擊傷害 +6%", buffEn: "Permanent: +6% Pincer Combo DMG",
    apply: { comboPct: 0.06 },
    dialogueZh: "約拿單解下王子的外袍與良弓遞給大衛：「別推辭了，牧羊弟兄！你我既在神前立約，王位算什麼？這把弓比宮廷榮華更配得上真誠的友誼。」\n大衛緊握弓身：「無論未來風雨多大，我必永遠記念你的恩情！」",
    dialogueEn: "Jonathan hands David his royal robe and bow: 'Take it, shepherd brother! A covenant before God outshines any throne.'\nDavid clasps his hand: 'Through every storm ahead, I will never forget your faithfulness!'"
  },
  {
    id: "bond_elijah_elisha", pair: "以利亞 × 以利沙", enPair: "Elijah & Elisha", icons: "🔥🐎",
    heroes: ["elijah", "elisha"], needWins: 3,
    buffZh: "永久加成：全軍攻擊 +4%", buffEn: "Permanent: +4% ATK to all units",
    apply: { atkPct: 0.04 },
    dialogueZh: "以利亞回頭看著緊跟不捨的門徒：「耶和華差我往約旦河去，你留在這裡歇息吧。」\n以利沙堅定搖頭：「我指著永生的耶和華起誓，我必不離開你！而且——若容我求一件事，願感動你的靈加倍感動我！」",
    dialogueEn: "Elijah looks back: 'Stay here and rest, Elisha.'\nElisha shakes his head firmly: 'As surely as the LORD lives, I will not leave you—and let me inherit a double portion of your spirit!'"
  },
  {
    id: "bond_ruth_naomi", pair: "路得 × 拿俄米", enPair: "Ruth & Naomi", icons: "🌾💛",
    heroes: ["ruth", "abraham"], needWins: 4,
    buffZh: "永久加成：戰法與聖言卡治療量 +10%", buffEn: "Permanent: +10% Healing potency",
    apply: { healPct: 0.10 },
    dialogueZh: "拿俄米含淚勸道：「孩子，回摩押娘家去吧，跟著我這苦命婆婆前途渺茫。」\n路得輕輕挽起她的手：「不要催我回去！妳往哪裡去，我也往哪裡去；妳的神就是我的神。」",
    dialogueEn: "Naomi weeps: 'Go back home to Moab, daughter; my road is bitter.'\nRuth holds her hand gently: 'Do not urge me to leave you. Where you go I will go, and your God will be my God.'"
  },
  {
    id: "bond_deborah_barak", pair: "底波拉 × 巴拉", enPair: "Deborah & Barak", icons: "🌴🌟",
    heroes: ["deborah", "caleb"], needWins: 5,
    buffZh: "永久加成：全軍防禦 +4%", buffEn: "Permanent: +4% DEF to all units",
    apply: { defPct: 0.04 },
    dialogueZh: "巴拉望著九百輛鐵車皺眉：「若妳同我去，我就去；若妳不同我去，我就不去！」\n底波拉朗聲一笑，起身披上外袍：「我必與你同去！今天耶和華要把基順河的星宿都調來助陣！」",
    dialogueEn: "Barak hesitates before 900 iron chariots: 'If you go with me, I will go!'\nDeborah rises with a bright smile: 'I will surely go with you—today even the stars from heaven will fight beside us!'"
  },
  {
    id: "bond_peter_john", pair: "彼得 × 約翰", enPair: "Peter & John", icons: "⛵🕊️",
    heroes: ["peter", "john"], needWins: 7,
    buffZh: "永久加成：全軍每回合額外回血 +3 HP", buffEn: "Permanent: +3 HP regen per turn",
    apply: { regen: 3 },
    dialogueZh: "美門口前，瘸腿的乞丐仰頭望著兩位使徒。\n約翰輕聲道：「彼得，我們袋裡連一枚銀幣也沒有呢。」\n彼得眼睛一亮，伸出結實的漁夫大手：「金銀我都沒有，只把我所有的給你——奉主耶穌的名，起來行走！」",
    dialogueEn: "At the Beautiful Gate, John whispers: 'Peter, our purses are empty.'\nPeter grins and extends his fisherman's hand: 'Silver or gold I do not have, but what I do have I give you—walk!'"
  },
  {
    id: "bond_paul_silas", pair: "保羅 × 提摩太與西拉", enPair: "Paul, Silas & Timothy", icons: "🎶📜",
    heroes: ["paul", "philip"], needWins: 10,
    buffZh: "永久加成：全軍起始士氣 +8，庇哩亞尋寶額外 +1 信心", buffEn: "Permanent: +8 Morale & +1 Berean Quiz Faith",
    apply: { morale: 8, quizBonus: 1 },
    dialogueZh: "夜半船艙燈火搖曳，保羅寫信寫到一半忽然笑了，補上一句叮嚀：「提摩太呀，因你胃口不清屢次患病，別再照常只喝冷水，稍微用點酒保養身子！」\n西拉在旁打趣：「使徒連打屬靈硬仗也不忘當大家的家庭醫生呢！」",
    dialogueEn: "By flickering lamplight, Paul smiles and adds a note: 'Timothy, stop drinking only water and use a little wine for your stomach!'\nSilas chuckles: 'Even in the middle of a mission, our apostle plays family doctor!'"
  },
  {
    id: "bond_esther_mordecai", pair: "以斯帖 × 末底改", enPair: "Esther & Mordecai", icons: "👑🕯️",
    heroes: ["esther", "daniel"], needWins: 12,
    buffZh: "永久加成：全軍最大生命 +12 HP", buffEn: "Permanent: +12 Max HP to all units",
    apply: { hpFlat: 12 },
    dialogueZh: "以斯帖在禁食第三夜望向書珊城燈火：「三十日未蒙召見，擅入內院按例必死。」\n末底改的字條在燭光下閃耀：「焉知妳得了王后的位分，不是為現今的機會嗎？」她深吸一口氣：「我若死，就死吧！」",
    dialogueEn: "On the third night of fasting, Esther reads Mordecai's message: 'Who knows but that you came to royal position for such a time as this?'\nShe lifts her head: 'If I perish, I perish!'"
  }
];

/* ============ 13. 正傳積分殿堂解鎖項目 (特效 / 特殊兵種 / 特殊能力) ============ */
const CHRONICLE_UNLOCKS = [
  { id: "u_fx_halo",     cat: "fx",      cost: 100, icon: "✨", name: "至聖金耀光環",   en: "Sacred Halo FX",       desc: "正傳模式我方主帥腳下常駐金色聖光脈動環與進場星芒！", enDesc: "Glowing golden halo rings surround your Leader in Chronicle battles." },
  { id: "u_unit_chariot",cat: "unit",    cost: 180, icon: "🐎", name: "增援：火車火馬", en: "Reinforce: Fire Chariots", desc: "正傳模式開局於主帥旁額外派出 1 隊「多坍火車火馬」助戰！", enDesc: "Deploys 1 bonus Chariots of Fire beside your Leader at battle start." },
  { id: "u_ab_swift",    cat: "ability", cost: 220, icon: "👟", name: "約櫃開路神行",   en: "Ark Trailblazer",       desc: "正傳模式全軍所有部隊移動力永久 +1！", enDesc: "Chronicle ability: All player units gain +1 MOV." },
  { id: "u_fx_rainbow",  cat: "fx",      cost: 300, icon: "🌈", name: "彩虹立約流光",   en: "Rainbow Canopy FX",     desc: "戰場漂浮粒子升級為七彩聖約星輝，氛圍更顯神聖！", enDesc: "Transforms ambient battlefield particles into rainbow covenant glow." },
  { id: "u_unit_seraph", cat: "unit",    cost: 350, icon: "🔥", name: "增援：撒拉弗炭", en: "Reinforce: Seraph",     desc: "正傳模式開局於主帥旁額外派出 1 隊「撒拉弗聖壇炭」空軍！", enDesc: "Deploys 1 bonus Seraph Striker flyer beside your Leader." },
  { id: "u_ab_faith",    cat: "ability", cost: 400, icon: "🕯️", name: "聖靈充沛泉源",   en: "Overflowing Faith",     desc: "正傳模式開局起始信心額外 +2，可早發動神蹟！", enDesc: "Chronicle ability: +2 additional Starting Faith." },
  { id: "u_unit_pillar", cat: "unit",    cost: 500, icon: "☄️", name: "增援：雲柱火柱", en: "Reinforce: Fire Pillar", desc: "正傳模式開局額外派出 1 隊「雲柱火柱」遠程天火單位！", enDesc: "Deploys 1 bonus Pillar of Fire caster at battle start." },
  { id: "u_fx_wings",    cat: "fx",      cost: 550, icon: "🕊️", name: "熾天使羽翼會心", en: "Seraphic Surge FX",     desc: "施放神蹟或擊出會心一擊時爆發雙重金羽聖光紋！", enDesc: "Unleashes radiant double wing bursts on Crits & Miracles." },
  { id: "u_ab_grace",    cat: "ability", cost: 750, icon: "🛡️", name: "天使免死護航",   en: "Angelic Preservation",  desc: "正傳模式每場主帥首次承受致命傷時免死，鎖血 30 HP 並獲護盾！", enDesc: "Chronicle ability: Once per battle, Leader survives a fatal hit at 30 HP + Shield." }
];

/* ============ 14. 免版權名畫聖經閃卡圖鑑 (Wikimedia Commons · Gustave Doré 1866 Public Domain) ============ */
function wikiThumb(filename) {
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}?width=520`;
}

const FOIL_PLATES = {
  creation:   { file: "Formation of Eve.png", zh: "太初造光與創世奧秘", en: "Creation Dawn (Doré)" },
  eden:       { file: "Adam and Eve Driven out of Eden.png", zh: "伊甸園與應許黎明", en: "Garden of Eden (Doré)" },
  flood:      { file: "Deluge gustave dore.jpg", zh: "方舟大洪水與彩虹之約", en: "The Deluge (Doré 1866)" },
  dove:       { file: "Dove Sent Forth from the Ark.png", zh: "鴿子銜橄欖枝歸回方舟", en: "Dove Sent Forth (Doré)" },
  abraham:    { file: "Abraham Journeying into the Land of Canaan.png", zh: "亞伯拉罕憑信出吾珥入迦南", en: "Journey into Canaan (Doré)" },
  angels:     { file: "Abraham and the Three Angels.png", zh: "幔利橡樹下三位使者造訪", en: "Abraham & Three Angels (Doré)" },
  jacob:      { file: "Jacob Wrestling with the Angel.jpg", zh: "雅博渡口毗努伊勒較力", en: "Jacob Wrestling the Angel (Doré)" },
  joseph:     { file: "Dore Bible Joseph Makes Himself Known to His Brethren.jpg", zh: "約瑟與眾弟兄相認饒恕", en: "Joseph Revealed in Egypt (Doré)" },
  moses:      { file: "Moses dore.jpg", zh: "摩西西乃頒法與榮光", en: "Moses with the Tablets (Doré)" },
  horeb:      { file: "Dore Moses Striking the Rock in Horeb.jpg", zh: "何烈磐石流出曠野活水", en: "Striking the Rock (Doré)" },
  spies:      { file: "Dore Return of the Spies From the Land of Promise.jpg", zh: "窺探應許地帶回大串葡萄", en: "Return of the Spies (Doré)" },
  joshua:     { file: "Dore joshua crossing.jpg", zh: "約書亞抬約櫃過約旦河", en: "Crossing the Jordan (Doré)" },
  rahab:      { file: "Rahab dore.jpg", zh: "耶利哥城紅線與約櫃得勝", en: "Jericho & Rahab (Doré)" },
  gibeon:     { file: "Dore joshua sun.jpg", zh: "亞雅崙谷日頭停留神蹟", en: "Sun Stands Still (Doré)" },
  sisera:     { file: "Gustavo-Dore-Bibbia-Giaele-e-Sisara.jpg", zh: "底波拉基順河大破鐵車", en: "Victory of Deborah & Barak (Doré)" },
  jephthah:   { file: "Gustave Dore Jephtha.jpg", zh: "基列勇士耶弗他得勝歸來", en: "Jephthah Returns (Doré)" },
  samson:     { file: "Dore-SamsonSlayingTheLion.jpg", zh: "參孫撕裂少壯獅子", en: "Samson Slays the Lion (Doré)" },
  ruth:       { file: "Dore Bible The Gleaners.jpg", zh: "路得在伯利恆麥田拾穗", en: "Ruth Gleaning in Bethlehem (Doré)" },
  goliath:    { file: "David-goliath28.jpg", zh: "大衛機弦擊倒巨人歌利亞", en: "David and Goliath (Doré)" },
  david:      { file: "Combat between Soldiers of Ish-bosheth and David V-1.png", zh: "大衛眾勇士立國之戰", en: "David's Valiant Men (Doré)" },
  solomon:    { file: "Judgement of Solomon.jpg", zh: "所羅門王神賜卓越智慧", en: "Judgement of Solomon (Doré)" },
  elijah:     { file: "Elijah taken up into heaven (89401747).jpg", zh: "以利亞乘火車火馬旋風升天", en: "Elijah Taken to Heaven (Doré)" },
  elisha:     { file: "Gustave Doré - 2 Kings 2 - 11.jpg", zh: "加倍感動的靈與火馬天軍", en: "Chariots of Fire (Doré)" },
  hezekiah:   { file: "Angel decimates Sennacherib's army (89398167).jpg", zh: "天使一夜擊破亞述大軍", en: "Angel Defeats Sennacherib (Doré)" },
  jeremiah:   { file: "Le prophète Jérémie à la dictée, par Gustave Doré.jpg", zh: "先知耶利米賜平安意念書卷", en: "Prophet Jeremiah (Doré)" },
  ezekiel:    { file: "Ezekiel’s Vision of the Valley of Dry Bones.jpg", zh: "以西結平原枯骨復生異象", en: "Valley of Dry Bones (Doré)" },
  daniel:     { file: "La Vision de Daniel.jpg", zh: "但以理獅子坑禱告見異象", en: "Vision of Daniel (Doré)" },
  jonah:      { file: "Dore jonah whale.jpg", zh: "約拿獲救大魚拋向旱地", en: "Jonah and the Great Fish (Doré)" },
  nativity:   { file: "The Birth of Jesus.jpg", zh: "伯利恆降生大喜信息", en: "Birth of Jesus (Doré)" },
  baptism:    { file: "Gustave Dore - John the Baptist baptizes Jesus.jpg", zh: "約旦河受洗天開聖靈降臨", en: "Baptism of Jesus (Doré)" },
  sermon:     { file: "Dore Bible Sermon on the Mount.jpg", zh: "八福山寶訓世上的光", en: "Sermon on the Mount (Doré)" },
  cana:       { file: "Marriage at Cana engraving by Gustave Doré.jpg", zh: "迦拿婚筵水變上好美酒", en: "Marriage at Cana (Doré)" },
  galilee:    { file: "DoreJesusSeaGalilee.jpg", zh: "加利利湖邊傳揚天國福音", en: "Preaching by Galilee (Doré)" },
  tempest:    { file: "JesusCalmingtheTempestDore.jpg", zh: "主斥責風浪平靜海面", en: "Calming the Tempest (Doré)" },
  loaves:     { file: "JesusFeedingMultitude.jpg", zh: "青草地五餅二魚飽五千人", en: "Feeding the Multitude (Doré)" },
  walksea:    { file: "Jesus walks on the sea.jpg", zh: "四更天主踏浪而行", en: "Walking on the Sea (Doré)" },
  well:       { file: "Jesus asks the Samaritan woman for a draft from the well.jpg", zh: "雅各井旁賜永生活水", en: "Woman at the Well (Doré)" },
  transfig:   { file: "Gustave Dore - The Transfiguration.jpg", zh: "高山變像面容如日放光", en: "The Transfiguration (Doré)" },
  palm:       { file: "Gustave Doré - Christ's Entry into Jerusalem.jpg", zh: "棕樹主日榮耀入聖城", en: "Entry into Jerusalem (Doré)" },
  supper:     { file: "Jesus and the disciples at the Last Supper.jpg", zh: "馬可樓最後晚餐立新約", en: "The Last Supper (Doré)" },
  gethsemane: { file: "DoreJesusPrayingintheGarden.jpg", zh: "客西馬尼園順服禱告", en: "Agony in Gethsemane (Doré)" },
  calvary:    { file: "Crucifixion-dore.jpg", zh: "各各他「成了！」救恩成全", en: "The Crucifixion (Doré)" },
  resurrect:  { file: "DoreTheDeadchrist.jpg", zh: "第三日清晨勝過死亡復活", en: "Resurrection Dawn (Doré)" },
  ascension:  { file: "Gusta Dore - The Ascension.jpg", zh: "橄欖山升天直到地極見證", en: "The Ascension (Doré)" },
  stephen:    { file: "The Death of Stephen by Gustave Doré.jpg", zh: "司提反望天見主榮耀", en: "Death of Stephen (Doré)" },
  peter_free: { file: "Peter'sEscapefromPrison.jpg", zh: "天使夜引彼得過鐵門而出", en: "Peter Escapes Prison (Doré)" },
  cornelius:  { file: "StPeterattheHouseofCornelius.jpg", zh: "彼得於哥尼流家萬邦歸主", en: "House of Cornelius (Doré)" },
  paul_free:  { file: "St Paul in prison.jpg", zh: "保羅牢獄書信與半夜讚美", en: "Paul in Prison (Doré)" },
  paul_preach:{ file: "DoreStPaulPreachingtotheThessalonians.jpg", zh: "保羅宣教踏遍地中海列邦", en: "Paul Preaching (Doré)" },
  revelation: { file: "Gustave Doré - St. John's vision of death.jpg", zh: "拔摩海島與新耶路撒冷啟示", en: "Vision of Revelation (Doré)" }
};

function getFoilArtForBattle(battle) {
  const id = battle.id;
  const exactMap = {
    1: "creation", 2: "eden", 3: "flood", 4: "abraham", 5: "angels", 6: "angels",
    7: "jacob", 8: "jacob", 9: "joseph", 10: "moses", 11: "moses", 12: "moses",
    13: "moses", 14: "horeb", 15: "horeb", 16: "moses", 17: "moses", 18: "spies",
    19: "horeb", 20: "joshua", 21: "joshua", 22: "rahab", 23: "rahab", 24: "gibeon",
    28: "sisera", 29: "sisera", 32: "jephthah", 33: "samson", 34: "ruth",
    38: "goliath", 41: "david", 42: "david", 43: "solomon", 45: "elijah", 47: "elisha",
    48: "elisha", 50: "hezekiah", 51: "ezekiel", 52: "jeremiah", 53: "ezekiel",
    54: "daniel", 55: "daniel", 56: "jonah", 61: "nativity", 62: "nativity", 63: "baptism",
    65: "galilee", 66: "cana", 67: "sermon", 69: "tempest", 73: "loaves", 74: "walksea",
    75: "well", 77: "transfig", 84: "palm", 85: "supper", 86: "gethsemane", 87: "calvary",
    88: "resurrect", 91: "ascension", 95: "stephen", 100: "peter_free", 98: "cornelius",
    105: "paul_free", 107: "paul_preach", 120: "revelation"
  };
  let key = exactMap[id];
  if (!key) {
    if (id <= 3) key = "dove";
    else if (id <= 8) key = "abraham";
    else if (id <= 20) key = "moses";
    else if (id <= 27) key = "joshua";
    else if (id <= 35) key = "samson";
    else if (id <= 44) key = "david";
    else if (id <= 50) key = "elijah";
    else if (id <= 60) key = "daniel";
    else if (id <= 75) key = "galilee";
    else if (id <= 90) key = "resurrect";
    else if (id <= 115) key = "paul_preach";
    else key = "revelation";
  }
  const plate = FOIL_PLATES[key] || FOIL_PLATES.creation;
  const fallback = (typeof BIBLICAL_HEROES !== "undefined" && BIBLICAL_HEROES[battle.heroId]?.portraitImg) || "assets/cover-art.jpg";
  return {
    url: wikiThumb(plate.file),
    fallback,
    titleZh: plate.zh,
    titleEn: plate.en,
    credit: "Gustave Doré (1866 · Public Domain)"
  };
}


