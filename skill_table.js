'use strict';
/* ============================================================
   スキル表 — 人格ごとのスキル数値(1人格=1行)
   ここに書いた値が、そのまま人格のスキルになります。パターンはありません。
   各スキルの項目(書いてある項目だけが上書きされます):
     sin  = 罪(pride/wrath/lust/sloth/greed/glut/envy)  ← スキルごとに別の罪にできます
     type = 手法(slash=斬撃 / pierce=突撃 / blunt=打撃) ← スキルごとに別にできます
     base = 威力   cp = コイン威力(+n)   nC = コインの数(2以上)
   def は防御スキル(base / cp / nC)。
   ※ 人格名・スキル名・パッシブは data.js 側の人格リストにあります。
   ============================================================ */
const SKILL_TABLE = {
  // 夜更けの少女
  rei1: { s1: { sin: 'pride', type: 'slash', base: 4, cp: 2, nC: 3 }, s2: { sin: 'pride', type: 'slash', base: 5, cp: 2, nC: 3 }, s3: { sin: 'pride', type: 'slash', base: 6, cp: 3, nC: 3 }, def: { base: 3, cp: 3, nC: 1 } },
  // 結晶の剣姫
  rei2: { s1: { sin: 'pride', type: 'slash', base: 5, cp: 2, nC: 2 }, s2: { sin: 'pride', type: 'slash', base: 6, cp: 3, nC: 2 }, s3: { sin: 'pride', type: 'slash', base: 7, cp: 3, nC: 5 }, def: { base: 5, cp: 2, nC: 1 } },
  // 零時の執行者
  rei3: { s1: { sin: 'pride', type: 'slash', base: 6, cp: 2, nC: 4 }, s2: { sin: 'pride', type: 'slash', base: 7, cp: 3, nC: 3 }, s3: { sin: 'pride', type: 'slash', base: 8, cp: 3, nC: 5 }, def: { base: 5, cp: 2, nC: 2 } },
  // 雪原の斥候
  rei4: { s1: { sin: 'pride', type: 'pierce', base: 4, cp: 2, nC: 3 }, s2: { sin: 'pride', type: 'pierce', base: 5, cp: 2, nC: 2 }, s3: { sin: 'pride', type: 'slash', base: 6, cp: 3, nC: 4 }, def: { base: 3, cp: 3, nC: 1 } },
  // 結晶の守人
  rei5: { s1: { sin: 'pride', type: 'blunt', base: 5, cp: 2, nC: 3 }, s2: { sin: 'pride', type: 'blunt', base: 6, cp: 3, nC: 2 }, s3: { sin: 'pride', type: 'slash', base: 7, cp: 3, nC: 4 }, def: { base: 5, cp: 2, nC: 1 } },
  // 氷河の裁定者
  rei6: { s1: { sin: 'pride', type: 'slash', base: 6, cp: 2, nC: 3 }, s2: { sin: 'pride', type: 'slash', base: 7, cp: 3, nC: 4 }, s3: { sin: 'pride', type: 'slash', base: 8, cp: 3, nC: 5 }, def: { base: 5, cp: 2, nC: 2 } },
  // 霜夜の見習い
  rei7: { s1: { sin: 'pride', type: 'slash', base: 4, cp: 2, nC: 3 }, s2: { sin: 'pride', type: 'slash', base: 5, cp: 2, nC: 3 }, s3: { sin: 'pride', type: 'slash', base: 6, cp: 3, nC: 3 }, def: { base: 4, cp: 2, nC: 1 } },
  // 蒼穹の舞姫
  rei8: { s1: { sin: 'pride', type: 'slash', base: 5, cp: 2, nC: 2 }, s2: { sin: 'pride', type: 'slash', base: 6, cp: 3, nC: 3 }, s3: { sin: 'pride', type: 'slash', base: 7, cp: 3, nC: 4 }, def: { base: 4, cp: 3, nC: 1 } },
  // 永凍の女帝
  rei9: { s1: { sin: 'pride', type: 'blunt', base: 6, cp: 2, nC: 4 }, s2: { sin: 'pride', type: 'blunt', base: 7, cp: 3, nC: 4 }, s3: { sin: 'pride', type: 'slash', base: 8, cp: 3, nC: 4 }, def: { base: 5, cp: 2, nC: 2 } },
  // 凍夜の灯り番
  rei10: { s1: { sin: 'pride', type: 'pierce', base: 4, cp: 2, nC: 3 }, s2: { sin: 'pride', type: 'pierce', base: 5, cp: 2, nC: 2 }, s3: { sin: 'pride', type: 'slash', base: 6, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 1 } },
  // 蒼氷の司祭
  rei11: { s1: { sin: 'pride', type: 'blunt', base: 5, cp: 2, nC: 2 }, s2: { sin: 'pride', type: 'blunt', base: 6, cp: 3, nC: 4 }, s3: { sin: 'pride', type: 'slash', base: 7, cp: 3, nC: 3 }, def: { base: 4, cp: 2, nC: 2 } },
  // 終雪の剣聖
  rei12: { s1: { sin: 'pride', type: 'slash', base: 6, cp: 2, nC: 3 }, s2: { sin: 'pride', type: 'slash', base: 7, cp: 3, nC: 3 }, s3: { sin: 'pride', type: 'slash', base: 8, cp: 3, nC: 6 }, def: { base: 5, cp: 3, nC: 1 } },
  // 月影の巡礼者
  rei13: { s1: { sin: 'pride', type: 'pierce', base: 4, cp: 2, nC: 3 }, s2: { sin: 'pride', type: 'pierce', base: 5, cp: 2, nC: 2 }, s3: { sin: 'pride', type: 'slash', base: 6, cp: 3, nC: 4 }, def: { base: 3, cp: 3, nC: 1 } },
  // 硝子の騎士
  rei14: { s1: { sin: 'pride', type: 'slash', base: 5, cp: 2, nC: 3 }, s2: { sin: 'pride', type: 'slash', base: 6, cp: 3, nC: 2 }, s3: { sin: 'pride', type: 'slash', base: 7, cp: 3, nC: 4 }, def: { base: 5, cp: 2, nC: 1 } },
  // 時の氷像
  rei15: { s1: { sin: 'pride', type: 'pierce', base: 6, cp: 2, nC: 3 }, s2: { sin: 'pride', type: 'pierce', base: 7, cp: 3, nC: 3 }, s3: { sin: 'pride', type: 'slash', base: 8, cp: 3, nC: 6 }, def: { base: 5, cp: 2, nC: 2 } },
  // 血桜の鎌使い
  kuro1: { s1: { sin: 'wrath', type: 'slash', base: 4, cp: 2, nC: 3 }, s2: { sin: 'wrath', type: 'slash', base: 5, cp: 2, nC: 3 }, s3: { sin: 'wrath', type: 'pierce', base: 6, cp: 3, nC: 3 }, def: { base: 4, cp: 2, nC: 1 } },
  // 緋刃の亡霊
  kuro2: { s1: { sin: 'wrath', type: 'slash', base: 5, cp: 2, nC: 3 }, s2: { sin: 'wrath', type: 'slash', base: 6, cp: 3, nC: 3 }, s3: { sin: 'wrath', type: 'pierce', base: 7, cp: 3, nC: 3 }, def: { base: 4, cp: 2, nC: 2 } },
  // 朧月の葬送者
  kuro3: { s1: { sin: 'wrath', type: 'slash', base: 6, cp: 2, nC: 3 }, s2: { sin: 'wrath', type: 'slash', base: 7, cp: 3, nC: 3 }, s3: { sin: 'wrath', type: 'pierce', base: 8, cp: 3, nC: 6 }, def: { base: 5, cp: 3, nC: 1 } },
  // 月下の傀儡師
  kuro4: { s1: { sin: 'wrath', type: 'pierce', base: 4, cp: 2, nC: 2 }, s2: { sin: 'wrath', type: 'pierce', base: 5, cp: 2, nC: 2 }, s3: { sin: 'wrath', type: 'pierce', base: 6, cp: 3, nC: 5 }, def: { base: 3, cp: 3, nC: 1 } },
  // 鎮魂の巫女
  kuro5: { s1: { sin: 'wrath', type: 'blunt', base: 5, cp: 2, nC: 3 }, s2: { sin: 'wrath', type: 'blunt', base: 6, cp: 3, nC: 3 }, s3: { sin: 'wrath', type: 'pierce', base: 7, cp: 3, nC: 3 }, def: { base: 5, cp: 2, nC: 1 } },
  // 紅き満月
  kuro6: { s1: { sin: 'wrath', type: 'slash', base: 6, cp: 2, nC: 4 }, s2: { sin: 'wrath', type: 'slash', base: 7, cp: 3, nC: 4 }, s3: { sin: 'wrath', type: 'pierce', base: 8, cp: 3, nC: 4 }, def: { base: 5, cp: 2, nC: 2 } },
  // 血桜の学徒
  kuro7: { s1: { sin: 'wrath', type: 'slash', base: 4, cp: 2, nC: 2 }, s2: { sin: 'wrath', type: 'slash', base: 5, cp: 2, nC: 2 }, s3: { sin: 'wrath', type: 'pierce', base: 6, cp: 3, nC: 5 }, def: { base: 3, cp: 3, nC: 1 } },
  // 墓守の鎌
  kuro8: { s1: { sin: 'wrath', type: 'blunt', base: 5, cp: 2, nC: 3 }, s2: { sin: 'wrath', type: 'blunt', base: 6, cp: 3, nC: 2 }, s3: { sin: 'wrath', type: 'pierce', base: 7, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 2 } },
  // 紅月の死神
  kuro9: { s1: { sin: 'wrath', type: 'slash', base: 6, cp: 2, nC: 4 }, s2: { sin: 'wrath', type: 'slash', base: 7, cp: 3, nC: 3 }, s3: { sin: 'wrath', type: 'pierce', base: 8, cp: 3, nC: 5 }, def: { base: 6, cp: 2, nC: 1 } },
  // 桜守の少女
  kuro10: { s1: { sin: 'wrath', type: 'pierce', base: 4, cp: 2, nC: 3 }, s2: { sin: 'wrath', type: 'pierce', base: 5, cp: 2, nC: 3 }, s3: { sin: 'wrath', type: 'pierce', base: 6, cp: 3, nC: 3 }, def: { base: 3, cp: 3, nC: 1 } },
  // 血の説教師
  kuro11: { s1: { sin: 'wrath', type: 'blunt', base: 5, cp: 2, nC: 2 }, s2: { sin: 'wrath', type: 'blunt', base: 6, cp: 3, nC: 3 }, s3: { sin: 'wrath', type: 'pierce', base: 7, cp: 3, nC: 4 }, def: { base: 5, cp: 2, nC: 1 } },
  // 朱殷の巫女
  kuro12: { s1: { sin: 'wrath', type: 'slash', base: 6, cp: 2, nC: 4 }, s2: { sin: 'wrath', type: 'slash', base: 7, cp: 3, nC: 3 }, s3: { sin: 'wrath', type: 'pierce', base: 8, cp: 3, nC: 5 }, def: { base: 5, cp: 2, nC: 2 } },
  // 血染めの人形師
  kuro13: { s1: { sin: 'wrath', type: 'pierce', base: 4, cp: 2, nC: 2 }, s2: { sin: 'wrath', type: 'pierce', base: 5, cp: 2, nC: 2 }, s3: { sin: 'wrath', type: 'pierce', base: 6, cp: 3, nC: 5 }, def: { base: 3, cp: 3, nC: 1 } },
  // 紅の伶人
  kuro14: { s1: { sin: 'wrath', type: 'slash', base: 5, cp: 2, nC: 2 }, s2: { sin: 'wrath', type: 'slash', base: 6, cp: 3, nC: 4 }, s3: { sin: 'wrath', type: 'pierce', base: 7, cp: 3, nC: 3 }, def: { base: 5, cp: 2, nC: 1 } },
  // 血月の姫
  kuro15: { s1: { sin: 'wrath', type: 'slash', base: 6, cp: 2, nC: 3 }, s2: { sin: 'wrath', type: 'slash', base: 7, cp: 3, nC: 4 }, s3: { sin: 'wrath', type: 'pierce', base: 8, cp: 3, nC: 5 }, def: { base: 5, cp: 2, nC: 2 } },
  // ハートの射手
  ren1: { s1: { sin: 'lust', type: 'pierce', base: 4, cp: 2, nC: 2 }, s2: { sin: 'lust', type: 'pierce', base: 5, cp: 2, nC: 3 }, s3: { sin: 'lust', type: 'slash', base: 6, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 1 } },
  // リボンの魔女
  ren2: { s1: { sin: 'lust', type: 'pierce', base: 5, cp: 2, nC: 2 }, s2: { sin: 'lust', type: 'pierce', base: 6, cp: 3, nC: 4 }, s3: { sin: 'lust', type: 'slash', base: 7, cp: 3, nC: 3 }, def: { base: 4, cp: 3, nC: 1 } },
  // 愛に飢えた者
  ren3: { s1: { sin: 'lust', type: 'pierce', base: 6, cp: 2, nC: 3 }, s2: { sin: 'lust', type: 'pierce', base: 7, cp: 3, nC: 4 }, s3: { sin: 'lust', type: 'slash', base: 8, cp: 3, nC: 5 }, def: { base: 5, cp: 2, nC: 2 } },
  // 薔薇の囚人
  ren4: { s1: { sin: 'lust', type: 'slash', base: 4, cp: 2, nC: 2 }, s2: { sin: 'lust', type: 'slash', base: 5, cp: 2, nC: 3 }, s3: { sin: 'lust', type: 'slash', base: 6, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 1 } },
  // 祈りの恋人
  ren5: { s1: { sin: 'lust', type: 'blunt', base: 5, cp: 2, nC: 2 }, s2: { sin: 'lust', type: 'blunt', base: 6, cp: 3, nC: 2 }, s3: { sin: 'lust', type: 'slash', base: 7, cp: 3, nC: 5 }, def: { base: 4, cp: 2, nC: 2 } },
  // ハートの女王
  ren6: { s1: { sin: 'lust', type: 'slash', base: 6, cp: 2, nC: 4 }, s2: { sin: 'lust', type: 'slash', base: 7, cp: 3, nC: 3 }, s3: { sin: 'lust', type: 'slash', base: 8, cp: 3, nC: 5 }, def: { base: 5, cp: 3, nC: 1 } },
  // 薔薇の射手
  ren7: { s1: { sin: 'lust', type: 'pierce', base: 4, cp: 2, nC: 3 }, s2: { sin: 'lust', type: 'pierce', base: 5, cp: 2, nC: 3 }, s3: { sin: 'lust', type: 'slash', base: 6, cp: 3, nC: 3 }, def: { base: 3, cp: 3, nC: 1 } },
  // 甘い毒の令嬢
  ren8: { s1: { sin: 'lust', type: 'pierce', base: 5, cp: 2, nC: 3 }, s2: { sin: 'lust', type: 'pierce', base: 6, cp: 3, nC: 3 }, s3: { sin: 'lust', type: 'slash', base: 7, cp: 3, nC: 3 }, def: { base: 5, cp: 2, nC: 1 } },
  // 愛欲の絶頂
  ren9: { s1: { sin: 'lust', type: 'slash', base: 6, cp: 2, nC: 3 }, s2: { sin: 'lust', type: 'slash', base: 7, cp: 3, nC: 3 }, s3: { sin: 'lust', type: 'slash', base: 8, cp: 3, nC: 6 }, def: { base: 5, cp: 2, nC: 2 } },
  // 夜会の見習い
  ren10: { s1: { sin: 'lust', type: 'pierce', base: 4, cp: 2, nC: 3 }, s2: { sin: 'lust', type: 'pierce', base: 5, cp: 2, nC: 2 }, s3: { sin: 'lust', type: 'slash', base: 6, cp: 3, nC: 4 }, def: { base: 3, cp: 3, nC: 1 } },
  // 蜜蝋の貴婦人
  ren11: { s1: { sin: 'lust', type: 'blunt', base: 5, cp: 2, nC: 2 }, s2: { sin: 'lust', type: 'blunt', base: 6, cp: 3, nC: 3 }, s3: { sin: 'lust', type: 'slash', base: 7, cp: 3, nC: 4 }, def: { base: 5, cp: 2, nC: 1 } },
  // 恋獄の主
  ren12: { s1: { sin: 'lust', type: 'slash', base: 6, cp: 2, nC: 4 }, s2: { sin: 'lust', type: 'slash', base: 7, cp: 3, nC: 4 }, s3: { sin: 'lust', type: 'slash', base: 8, cp: 3, nC: 4 }, def: { base: 5, cp: 2, nC: 2 } },
  // 夜の花屋
  ren13: { s1: { sin: 'lust', type: 'pierce', base: 4, cp: 2, nC: 3 }, s2: { sin: 'lust', type: 'pierce', base: 5, cp: 2, nC: 3 }, s3: { sin: 'lust', type: 'slash', base: 6, cp: 3, nC: 3 }, def: { base: 4, cp: 2, nC: 1 } },
  // 薔薇十字の射手
  ren14: { s1: { sin: 'lust', type: 'pierce', base: 5, cp: 2, nC: 3 }, s2: { sin: 'lust', type: 'pierce', base: 6, cp: 3, nC: 3 }, s3: { sin: 'lust', type: 'slash', base: 7, cp: 3, nC: 3 }, def: { base: 4, cp: 3, nC: 1 } },
  // 愛執の魔女
  ren15: { s1: { sin: 'lust', type: 'slash', base: 6, cp: 2, nC: 4 }, s2: { sin: 'lust', type: 'slash', base: 7, cp: 3, nC: 4 }, s3: { sin: 'lust', type: 'slash', base: 8, cp: 3, nC: 4 }, def: { base: 5, cp: 2, nC: 2 } },
  // 大剣の少女
  aka1: { s1: { sin: 'sloth', type: 'slash', base: 4, cp: 2, nC: 2 }, s2: { sin: 'sloth', type: 'slash', base: 5, cp: 2, nC: 4 }, s3: { sin: 'sloth', type: 'blunt', base: 6, cp: 3, nC: 3 }, def: { base: 4, cp: 2, nC: 1 } },
  // 金色の剣士
  aka2: { s1: { sin: 'sloth', type: 'slash', base: 5, cp: 2, nC: 3 }, s2: { sin: 'sloth', type: 'slash', base: 6, cp: 3, nC: 2 }, s3: { sin: 'sloth', type: 'blunt', base: 7, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 2 } },
  // 暁を呼ぶ者
  aka3: { s1: { sin: 'sloth', type: 'slash', base: 6, cp: 2, nC: 4 }, s2: { sin: 'sloth', type: 'slash', base: 7, cp: 3, nC: 3 }, s3: { sin: 'sloth', type: 'blunt', base: 8, cp: 3, nC: 5 }, def: { base: 5, cp: 3, nC: 1 } },
  // 眠りの番人
  aka4: { s1: { sin: 'sloth', type: 'blunt', base: 4, cp: 2, nC: 2 }, s2: { sin: 'sloth', type: 'blunt', base: 5, cp: 2, nC: 2 }, s3: { sin: 'sloth', type: 'blunt', base: 6, cp: 3, nC: 5 }, def: { base: 4, cp: 2, nC: 1 } },
  // 黄金の騎士
  aka5: { s1: { sin: 'sloth', type: 'pierce', base: 5, cp: 2, nC: 2 }, s2: { sin: 'sloth', type: 'pierce', base: 6, cp: 3, nC: 3 }, s3: { sin: 'sloth', type: 'blunt', base: 7, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 2 } },
  // 暁の裁定
  aka6: { s1: { sin: 'sloth', type: 'slash', base: 6, cp: 2, nC: 3 }, s2: { sin: 'sloth', type: 'slash', base: 7, cp: 3, nC: 4 }, s3: { sin: 'sloth', type: 'blunt', base: 8, cp: 3, nC: 5 }, def: { base: 5, cp: 3, nC: 1 } },
  // 暁の寝坊助
  aka7: { s1: { sin: 'sloth', type: 'blunt', base: 4, cp: 2, nC: 2 }, s2: { sin: 'sloth', type: 'blunt', base: 5, cp: 2, nC: 3 }, s3: { sin: 'sloth', type: 'blunt', base: 6, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 1 } },
  // 朝焼けの大剣
  aka8: { s1: { sin: 'sloth', type: 'slash', base: 5, cp: 2, nC: 2 }, s2: { sin: 'sloth', type: 'slash', base: 6, cp: 3, nC: 3 }, s3: { sin: 'sloth', type: 'blunt', base: 7, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 2 } },
  // 白日の聖剣
  aka9: { s1: { sin: 'sloth', type: 'slash', base: 6, cp: 2, nC: 3 }, s2: { sin: 'sloth', type: 'slash', base: 7, cp: 3, nC: 5 }, s3: { sin: 'sloth', type: 'blunt', base: 8, cp: 3, nC: 4 }, def: { base: 5, cp: 3, nC: 1 } },
  // 朝寝の剣士
  aka10: { s1: { sin: 'sloth', type: 'slash', base: 4, cp: 2, nC: 2 }, s2: { sin: 'sloth', type: 'slash', base: 5, cp: 2, nC: 2 }, s3: { sin: 'sloth', type: 'blunt', base: 6, cp: 3, nC: 5 }, def: { base: 4, cp: 2, nC: 1 } },
  // 茜空の守護者
  aka11: { s1: { sin: 'sloth', type: 'blunt', base: 5, cp: 2, nC: 3 }, s2: { sin: 'sloth', type: 'blunt', base: 6, cp: 3, nC: 2 }, s3: { sin: 'sloth', type: 'blunt', base: 7, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 2 } },
  // 天道の担い手
  aka12: { s1: { sin: 'sloth', type: 'slash', base: 6, cp: 2, nC: 3 }, s2: { sin: 'sloth', type: 'slash', base: 7, cp: 3, nC: 4 }, s3: { sin: 'sloth', type: 'blunt', base: 8, cp: 3, nC: 5 }, def: { base: 5, cp: 3, nC: 1 } },
  // 日向の居眠り
  aka13: { s1: { sin: 'sloth', type: 'blunt', base: 4, cp: 2, nC: 3 }, s2: { sin: 'sloth', type: 'blunt', base: 5, cp: 2, nC: 2 }, s3: { sin: 'sloth', type: 'blunt', base: 6, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 1 } },
  // 夕凪の騎士
  aka14: { s1: { sin: 'sloth', type: 'slash', base: 5, cp: 2, nC: 3 }, s2: { sin: 'sloth', type: 'slash', base: 6, cp: 3, nC: 3 }, s3: { sin: 'sloth', type: 'blunt', base: 7, cp: 3, nC: 3 }, def: { base: 4, cp: 2, nC: 2 } },
  // 暁天の大剣
  aka15: { s1: { sin: 'sloth', type: 'slash', base: 6, cp: 2, nC: 3 }, s2: { sin: 'sloth', type: 'slash', base: 7, cp: 3, nC: 4 }, s3: { sin: 'sloth', type: 'blunt', base: 8, cp: 3, nC: 5 }, def: { base: 5, cp: 3, nC: 1 } },
  // 金の外套
  rai1: { s1: { sin: 'greed', type: 'pierce', base: 4, cp: 2, nC: 3 }, s2: { sin: 'greed', type: 'blunt', base: 5, cp: 2, nC: 3 }, s3: { sin: 'greed', type: 'blunt', base: 6, cp: 3, nC: 3 }, def: { base: 3, cp: 3, nC: 1 } },
  // 狂笑の焔
  rai2: { s1: { sin: 'greed', type: 'pierce', base: 5, cp: 2, nC: 3 }, s2: { sin: 'greed', type: 'blunt', base: 6, cp: 3, nC: 3 }, s3: { sin: 'greed', type: 'blunt', base: 7, cp: 3, nC: 3 }, def: { base: 4, cp: 2, nC: 2 } },
  // 灼熱の笑み
  rai3: { s1: { sin: 'greed', type: 'pierce', base: 6, cp: 2, nC: 3 }, s2: { sin: 'greed', type: 'blunt', base: 7, cp: 3, nC: 4 }, s3: { sin: 'greed', type: 'blunt', base: 8, cp: 3, nC: 5 }, def: { base: 6, cp: 2, nC: 1 } },
  // 火花の少女
  rai4: { s1: { sin: 'greed', type: 'blunt', base: 4, cp: 2, nC: 2 }, s2: { sin: 'greed', type: 'blunt', base: 5, cp: 2, nC: 2 }, s3: { sin: 'greed', type: 'blunt', base: 6, cp: 3, nC: 5 }, def: { base: 3, cp: 3, nC: 1 } },
  // 黄金の道化
  rai5: { s1: { sin: 'greed', type: 'slash', base: 5, cp: 2, nC: 3 }, s2: { sin: 'greed', type: 'slash', base: 6, cp: 3, nC: 3 }, s3: { sin: 'greed', type: 'blunt', base: 7, cp: 3, nC: 3 }, def: { base: 4, cp: 2, nC: 2 } },
  // 業火の指揮者
  rai6: { s1: { sin: 'greed', type: 'slash', base: 6, cp: 2, nC: 3 }, s2: { sin: 'greed', type: 'slash', base: 7, cp: 3, nC: 5 }, s3: { sin: 'greed', type: 'blunt', base: 8, cp: 3, nC: 4 }, def: { base: 6, cp: 2, nC: 1 } },
  // 導火線の少女
  rai7: { s1: { sin: 'greed', type: 'blunt', base: 4, cp: 2, nC: 2 }, s2: { sin: 'greed', type: 'blunt', base: 5, cp: 2, nC: 4 }, s3: { sin: 'greed', type: 'blunt', base: 6, cp: 3, nC: 3 }, def: { base: 3, cp: 3, nC: 1 } },
  // 金色の爆弾魔
  rai8: { s1: { sin: 'greed', type: 'blunt', base: 5, cp: 2, nC: 2 }, s2: { sin: 'greed', type: 'blunt', base: 6, cp: 3, nC: 4 }, s3: { sin: 'greed', type: 'blunt', base: 7, cp: 3, nC: 3 }, def: { base: 5, cp: 2, nC: 1 } },
  // 焔の女王
  rai9: { s1: { sin: 'greed', type: 'slash', base: 6, cp: 2, nC: 4 }, s2: { sin: 'greed', type: 'slash', base: 7, cp: 3, nC: 4 }, s3: { sin: 'greed', type: 'blunt', base: 8, cp: 3, nC: 4 }, def: { base: 5, cp: 2, nC: 2 } },
  // 線香花火
  rai10: { s1: { sin: 'greed', type: 'pierce', base: 4, cp: 2, nC: 2 }, s2: { sin: 'greed', type: 'pierce', base: 5, cp: 2, nC: 4 }, s3: { sin: 'greed', type: 'blunt', base: 6, cp: 3, nC: 3 }, def: { base: 3, cp: 3, nC: 1 } },
  // 黄金の仕掛け人
  rai11: { s1: { sin: 'greed', type: 'blunt', base: 5, cp: 2, nC: 3 }, s2: { sin: 'greed', type: 'blunt', base: 6, cp: 3, nC: 3 }, s3: { sin: 'greed', type: 'blunt', base: 7, cp: 3, nC: 3 }, def: { base: 5, cp: 2, nC: 1 } },
  // 業火の道化師
  rai12: { s1: { sin: 'greed', type: 'slash', base: 6, cp: 2, nC: 3 }, s2: { sin: 'greed', type: 'slash', base: 7, cp: 3, nC: 4 }, s3: { sin: 'greed', type: 'blunt', base: 8, cp: 3, nC: 5 }, def: { base: 5, cp: 2, nC: 2 } },
  // 雷鳴の見習い
  rai13: { s1: { sin: 'greed', type: 'pierce', base: 4, cp: 2, nC: 3 }, s2: { sin: 'greed', type: 'pierce', base: 5, cp: 2, nC: 2 }, s3: { sin: 'greed', type: 'blunt', base: 6, cp: 3, nC: 4 }, def: { base: 3, cp: 3, nC: 1 } },
  // 稲妻の道化
  rai14: { s1: { sin: 'greed', type: 'blunt', base: 5, cp: 2, nC: 3 }, s2: { sin: 'greed', type: 'blunt', base: 6, cp: 3, nC: 2 }, s3: { sin: 'greed', type: 'blunt', base: 7, cp: 3, nC: 4 }, def: { base: 5, cp: 2, nC: 1 } },
  // 雷帝の戯れ
  rai15: { s1: { sin: 'greed', type: 'slash', base: 6, cp: 2, nC: 3 }, s2: { sin: 'greed', type: 'slash', base: 7, cp: 3, nC: 4 }, s3: { sin: 'greed', type: 'blunt', base: 8, cp: 3, nC: 5 }, def: { base: 5, cp: 2, nC: 2 } },
  // バットの男
  tetsu1: { s1: { sin: 'glut', type: 'blunt', base: 4, cp: 2, nC: 2 }, s2: { sin: 'glut', type: 'blunt', base: 5, cp: 2, nC: 4 }, s3: { sin: 'glut', type: 'pierce', base: 6, cp: 3, nC: 3 }, def: { base: 4, cp: 2, nC: 1 } },
  // 路地裏の用心棒
  tetsu2: { s1: { sin: 'glut', type: 'blunt', base: 5, cp: 2, nC: 2 }, s2: { sin: 'glut', type: 'blunt', base: 6, cp: 3, nC: 3 }, s3: { sin: 'glut', type: 'pierce', base: 7, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 2 } },
  // 沈黙の暴風
  tetsu3: { s1: { sin: 'glut', type: 'blunt', base: 6, cp: 2, nC: 3 }, s2: { sin: 'glut', type: 'blunt', base: 7, cp: 3, nC: 4 }, s3: { sin: 'glut', type: 'pierce', base: 8, cp: 3, nC: 5 }, def: { base: 5, cp: 3, nC: 1 } },
  // 夜警の男
  tetsu4: { s1: { sin: 'glut', type: 'blunt', base: 4, cp: 2, nC: 2 }, s2: { sin: 'glut', type: 'blunt', base: 5, cp: 2, nC: 3 }, s3: { sin: 'glut', type: 'pierce', base: 6, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 1 } },
  // 鉄の門番
  tetsu5: { s1: { sin: 'glut', type: 'blunt', base: 5, cp: 2, nC: 3 }, s2: { sin: 'glut', type: 'blunt', base: 6, cp: 3, nC: 2 }, s3: { sin: 'glut', type: 'pierce', base: 7, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 2 } },
  // 崩壊の巨人
  tetsu6: { s1: { sin: 'glut', type: 'blunt', base: 6, cp: 2, nC: 3 }, s2: { sin: 'glut', type: 'blunt', base: 7, cp: 3, nC: 3 }, s3: { sin: 'glut', type: 'pierce', base: 8, cp: 3, nC: 6 }, def: { base: 5, cp: 3, nC: 1 } },
  // 夜勤の守衛
  tetsu7: { s1: { sin: 'glut', type: 'blunt', base: 4, cp: 2, nC: 3 }, s2: { sin: 'glut', type: 'blunt', base: 5, cp: 2, nC: 3 }, s3: { sin: 'glut', type: 'pierce', base: 6, cp: 3, nC: 3 }, def: { base: 4, cp: 2, nC: 1 } },
  // 鋼のバッター
  tetsu8: { s1: { sin: 'glut', type: 'blunt', base: 5, cp: 2, nC: 3 }, s2: { sin: 'glut', type: 'blunt', base: 6, cp: 3, nC: 3 }, s3: { sin: 'glut', type: 'pierce', base: 7, cp: 3, nC: 3 }, def: { base: 4, cp: 2, nC: 2 } },
  // 鉄屑の王
  tetsu9: { s1: { sin: 'glut', type: 'blunt', base: 6, cp: 2, nC: 4 }, s2: { sin: 'glut', type: 'blunt', base: 7, cp: 3, nC: 4 }, s3: { sin: 'glut', type: 'pierce', base: 8, cp: 3, nC: 4 }, def: { base: 6, cp: 2, nC: 1 } },
  // バット磨き
  tetsu10: { s1: { sin: 'glut', type: 'blunt', base: 4, cp: 2, nC: 3 }, s2: { sin: 'glut', type: 'blunt', base: 5, cp: 2, nC: 2 }, s3: { sin: 'glut', type: 'pierce', base: 6, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 1 } },
  // 廃材の職人
  tetsu11: { s1: { sin: 'glut', type: 'blunt', base: 5, cp: 2, nC: 2 }, s2: { sin: 'glut', type: 'blunt', base: 6, cp: 3, nC: 2 }, s3: { sin: 'glut', type: 'pierce', base: 7, cp: 3, nC: 5 }, def: { base: 4, cp: 2, nC: 2 } },
  // 終末の四番
  tetsu12: { s1: { sin: 'glut', type: 'blunt', base: 6, cp: 2, nC: 3 }, s2: { sin: 'glut', type: 'blunt', base: 7, cp: 3, nC: 3 }, s3: { sin: 'glut', type: 'pierce', base: 8, cp: 3, nC: 6 }, def: { base: 5, cp: 3, nC: 1 } },
  // 夜道の用心棒
  tetsu13: { s1: { sin: 'glut', type: 'blunt', base: 4, cp: 2, nC: 3 }, s2: { sin: 'glut', type: 'blunt', base: 5, cp: 2, nC: 2 }, s3: { sin: 'glut', type: 'pierce', base: 6, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 1 } },
  // 錆鉄の戦士
  tetsu14: { s1: { sin: 'glut', type: 'blunt', base: 5, cp: 2, nC: 2 }, s2: { sin: 'glut', type: 'blunt', base: 6, cp: 3, nC: 2 }, s3: { sin: 'glut', type: 'pierce', base: 7, cp: 3, nC: 5 }, def: { base: 4, cp: 2, nC: 2 } },
  // 鉄血の将
  tetsu15: { s1: { sin: 'glut', type: 'blunt', base: 6, cp: 2, nC: 3 }, s2: { sin: 'glut', type: 'blunt', base: 7, cp: 3, nC: 5 }, s3: { sin: 'glut', type: 'pierce', base: 8, cp: 3, nC: 4 }, def: { base: 5, cp: 3, nC: 1 } },
  // 外套の剣客
  nagi1: { s1: { sin: 'envy', type: 'slash', base: 4, cp: 2, nC: 3 }, s2: { sin: 'envy', type: 'slash', base: 5, cp: 2, nC: 3 }, s3: { sin: 'envy', type: 'pierce', base: 6, cp: 3, nC: 3 }, def: { base: 3, cp: 3, nC: 1 } },
  // 緋の居合
  nagi2: { s1: { sin: 'envy', type: 'slash', base: 5, cp: 2, nC: 3 }, s2: { sin: 'envy', type: 'slash', base: 6, cp: 3, nC: 3 }, s3: { sin: 'envy', type: 'pierce', base: 7, cp: 3, nC: 3 }, def: { base: 4, cp: 2, nC: 2 } },
  // 静寂の執行者
  nagi3: { s1: { sin: 'envy', type: 'slash', base: 6, cp: 2, nC: 3 }, s2: { sin: 'envy', type: 'slash', base: 7, cp: 3, nC: 4 }, s3: { sin: 'envy', type: 'pierce', base: 8, cp: 3, nC: 5 }, def: { base: 6, cp: 2, nC: 1 } },
  // 雨の巡回者
  nagi4: { s1: { sin: 'envy', type: 'pierce', base: 4, cp: 2, nC: 2 }, s2: { sin: 'envy', type: 'pierce', base: 5, cp: 2, nC: 2 }, s3: { sin: 'envy', type: 'pierce', base: 6, cp: 3, nC: 5 }, def: { base: 4, cp: 2, nC: 1 } },
  // 夜行の剣舞
  nagi5: { s1: { sin: 'envy', type: 'slash', base: 5, cp: 2, nC: 2 }, s2: { sin: 'envy', type: 'slash', base: 6, cp: 3, nC: 3 }, s3: { sin: 'envy', type: 'pierce', base: 7, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 2 } },
  // 無明の太刀
  nagi6: { s1: { sin: 'envy', type: 'slash', base: 6, cp: 2, nC: 4 }, s2: { sin: 'envy', type: 'slash', base: 7, cp: 3, nC: 3 }, s3: { sin: 'envy', type: 'pierce', base: 8, cp: 3, nC: 5 }, def: { base: 5, cp: 3, nC: 1 } },
  // 凪の見習い
  nagi7: { s1: { sin: 'envy', type: 'pierce', base: 4, cp: 2, nC: 2 }, s2: { sin: 'envy', type: 'pierce', base: 5, cp: 2, nC: 3 }, s3: { sin: 'envy', type: 'pierce', base: 6, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 1 } },
  // 外套の暗殺者
  nagi8: { s1: { sin: 'envy', type: 'slash', base: 5, cp: 2, nC: 2 }, s2: { sin: 'envy', type: 'slash', base: 6, cp: 3, nC: 2 }, s3: { sin: 'envy', type: 'pierce', base: 7, cp: 3, nC: 5 }, def: { base: 4, cp: 3, nC: 1 } },
  // 嵐の前の凪
  nagi9: { s1: { sin: 'envy', type: 'slash', base: 6, cp: 2, nC: 3 }, s2: { sin: 'envy', type: 'slash', base: 7, cp: 3, nC: 4 }, s3: { sin: 'envy', type: 'pierce', base: 8, cp: 3, nC: 5 }, def: { base: 5, cp: 2, nC: 2 } },
  // 凪の弟子
  nagi10: { s1: { sin: 'envy', type: 'slash', base: 4, cp: 2, nC: 2 }, s2: { sin: 'envy', type: 'slash', base: 5, cp: 2, nC: 4 }, s3: { sin: 'envy', type: 'pierce', base: 6, cp: 3, nC: 3 }, def: { base: 4, cp: 2, nC: 1 } },
  // 緋色の浪人
  nagi11: { s1: { sin: 'envy', type: 'slash', base: 5, cp: 2, nC: 3 }, s2: { sin: 'envy', type: 'slash', base: 6, cp: 3, nC: 2 }, s3: { sin: 'envy', type: 'pierce', base: 7, cp: 3, nC: 4 }, def: { base: 4, cp: 2, nC: 2 } },
  // 凪ぎ果てる者
  nagi12: { s1: { sin: 'envy', type: 'pierce', base: 6, cp: 2, nC: 3 }, s2: { sin: 'envy', type: 'pierce', base: 7, cp: 3, nC: 3 }, s3: { sin: 'envy', type: 'pierce', base: 8, cp: 3, nC: 6 }, def: { base: 5, cp: 3, nC: 1 } },
  // 夜雨の旅人
  nagi13: { s1: { sin: 'envy', type: 'pierce', base: 4, cp: 2, nC: 3 }, s2: { sin: 'envy', type: 'pierce', base: 5, cp: 2, nC: 3 }, s3: { sin: 'envy', type: 'pierce', base: 6, cp: 3, nC: 3 }, def: { base: 3, cp: 3, nC: 1 } },
  // 紅椿の剣客
  nagi14: { s1: { sin: 'envy', type: 'slash', base: 5, cp: 2, nC: 2 }, s2: { sin: 'envy', type: 'slash', base: 6, cp: 3, nC: 3 }, s3: { sin: 'envy', type: 'pierce', base: 7, cp: 3, nC: 4 }, def: { base: 5, cp: 2, nC: 1 } },
  // 無風の極み
  nagi15: { s1: { sin: 'envy', type: 'slash', base: 6, cp: 2, nC: 3 }, s2: { sin: 'envy', type: 'slash', base: 7, cp: 3, nC: 5 }, s3: { sin: 'envy', type: 'pierce', base: 8, cp: 3, nC: 4 }, def: { base: 5, cp: 2, nC: 2 } },
};
