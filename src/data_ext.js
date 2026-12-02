'use strict';
/* ============ 章の拡張(第6〜80幕)・採掘の拡張(〜Lv400) ============ */
const CH_COUNT = 80;
const KN = '〇一二三四五六七八九';
const kanjiNum = n => n < 10 ? KN[n] : n < 20 ? '十' + (n % 10 ? KN[n % 10] : '') : n < 100 ? KN[Math.floor(n / 10)] + '十' + (n % 10 ? KN[n % 10] : '') : String(n);
/* 第6幕以降のボスLv = その章に入った時点のLv上限(10+5×(k-1))より3低い。差を一定にして、章ごとの難易度のばらつき(レベル差ボーナスの段差)を防ぐ */
const bossLvOf = k => k <= 5 ? [5, 10, 16, 22, 28][k - 1] : 5 * k + 2;
/* ボスの強さの章別調整: 全スキルの基礎威力に加算する整数。ボスの種類・お供・レベルごとの強さの差を均すため、
   tests/nsim_calib.js が「熟練度15・Lv上限・5人編成で勝率およそ60%」になる値を算出する(キャラ追加後は再実行して貼り直す)。
   BOSS_DELTA[k-6] = 第k幕(6〜80)のボス / BOSS_DELTA_ORIG = 第1〜5幕のボス(週替わりの試練にも反映される) */
const BOSS_DELTA = [0, 1, -2, -1, 0, -2, -1, -1, -2, 0, 0, -2, -1, -1, 0, -5, -1, -1, -2, -1, 0, 0, 1, -3, -2, -2, -2, -1, -3, 0, 0, -2, -1, -1, -2, -2, -2, -1, -2, -2, 1, -2, -1, 0, -2, -5, -1, -4, -3, -1, 0, -1, 0, -1, -4, -4, -1, -4, -5, -1, 0, 0, -5, -2, -2, -2, -1, -1, -2, 0, 0, -5, -1, -1, -1];
const BOSS_DELTA_ORIG = { gatekeeper: 0, chorus: 0, clock: -1, mira: -2, dawnclock: -4 };
(function () {
  const CH_ADJ = ['霧', '灰', '硝子', '鐘', '硫黄', '白磁', '深紅', '蒼', '銀', '黒曜', '琥珀', '翡翠', '白金', '錆', '紫紺'];
  const CH_PLACE = ['運河', '劇場', '温室', '工房', '墓所'];
  const BOSS_ADJ = ['燻る', '凍える', '叫ぶ', '微笑む', '崩れた', '眠れる', '嘆きの', '歪んだ', '焦がれる', '囁く', '軋む', '穢れた', '輝く', '忘れられた', '終わらぬ'];
  const BASES = BOSS_BASES;   /* data_enemy.js: 既存5体 + 新5体を交互に */
  const STG = ['外郭', '回廊', '広間', '裏路地', '螺旋階段', '中庭', '地下水路', '鐘楼', '渡り橋', '奥の間', '屋根裏', '格納庫'];
  const THEMES = ['station', 'library', 'clock', 'mirror'];
  const HINT = ['空気が、少し重たいですね。', '灯りを絶やさないでください。', '足跡が、先へ続いています。', '夜の底は、まだ深いようです。', 'ここの住人は気が立っています。', '道が、勝手に組み変わっています。', '遠くで鐘が鳴っています。', '油の匂いがします。近いですよ。', '影が、こちらを見ています。', '慎重に進みましょう。', 'まだ誰も戻ってきていません。', 'あなたの灯が、頼りです。'];
  const VOICE = ['零: 「行きましょう。時間は待ってくれないわ。」', '紅: 「ふふ、血が騒ぐわね。」', '恋: 「ねえ、怖くなったらいつでも言ってね?」', '暁: 「準備はいい?燃やしにいくよ!」', '雷: 「ぶっ飛ばす。それだけだ。」', '鉄: 「……前に出る。」', '凪: 「静かに、斬る。」'];
  const QUOTE = ['「ここから先へは、行かせない。」', '「灯りを、よこせ……」', '「夜は、終わらない。終わらせない。」', '「お前の灯も、いずれ消える。」', '「ようこそ。そして、さようなら。」', '「まだ、足りない……もっと、もっと。」', '「名を、置いていけ。」', '「針は、止まったままだ。」', '「歌え。それが、お前の最期の仕事だ。」', '「この鏡に、お前は映らない。」'];
  const NORMAL = Object.keys(ENEMIES).filter(k => !ENEMIES[k].boss);
  /* 重量級(HP・攻撃が大きい敵)は章あたり最大1種類まで。ボス戦のお供は軽量級だけにして、主役をボスに保つ */
  const HEAVY = NORMAL.filter(k => ENEMY_HEAVY.includes(k)), LIGHT = NORMAL.filter(k => !ENEMY_HEAVY.includes(k));
  const rotRt = (rt, n) => { const ks = ['slash', 'pierce', 'blunt'], vs = ks.map(k => rt[k] == null ? 1 : rt[k]); const o = {}; ks.forEach((k, i) => { o[k] = vs[(i + n) % 3]; }); return o; };
  const lcg = seed => { let s = seed >>> 0; return n => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return Math.floor(s / 4294967296 * n); }; };
  for (let k = 6; k <= CH_COUNT; k++) {
    const i = Math.floor((k - 6) / 5), j = (k - 6) % 5, rnd = lcg(k * 7919);
    const title = `${CH_ADJ[i % 15]}の${CH_PLACE[j]}`, bLv = bossLvOf(k);
    const bkey = 'b' + k, base = ENEMIES[BASES[(k - 6) % BASES.length]];
    /* スキルは複製して章ごとに基礎威力を増減する(原本は共有しない)。門番・合唱は第6幕以降、3回行動に強化 */
    const dl = BOSS_DELTA[k - 6] || 0;
    ENEMIES[bkey] = Object.assign({}, base, { n: `${BOSS_ADJ[i % 15]}${base.n}`, rt: rotRt(base.rt, k % 3), slots: Math.max(base.slots, 3), skills: base.skills.map(s => Object.assign({}, s, { base: Math.max(1, s.base + dl) })) });
    CHAPTERS.push({ id: k, n: `第${kanjiNum(k)}幕「${title}」`, theme: THEMES[k % 4], lv: [bLv - 4, bLv], intro: [`ルーメン: 「${title}に到着しました。${HINT[rnd(HINT.length)]}」`, VOICE[rnd(VOICE.length)]] });
    const kinds = [LIGHT[rnd(LIGHT.length)], LIGHT[rnd(LIGHT.length)], rnd(3) ? HEAVY[rnd(HEAVY.length)] : LIGHT[rnd(LIGHT.length)]], lite = [kinds[0], kinds[1]];
    for (let s = 1; s <= 5; s++) {
      const lv = bLv - (5 - s), boss = s === 5, en = [];
      if (boss) { en.push(E(bkey, lv)); en.push(E(lite[rnd(2)], lv - 1)); en.push(E(lite[rnd(2)], lv - 1)); }
      else { const n = s <= 2 ? 3 : 4; for (let q = 0; q < n; q++) en.push(E(kinds[rnd(3)], lv)); }
      const st = { id: `${k}-${s}`, ch: k, n: boss ? ENEMIES[bkey].n : `${CH_ADJ[i % 15]}の${STG[(k * 5 + s * 3) % STG.length]}`, lv, en };
      if (boss) { st.boss = 1; st.story = [`${ENEMIES[bkey].n}: ${QUOTE[rnd(QUOTE.length)]}`, 'ルーメン: 「強い反応です。ご注意を、指揮者さま。」']; }
      STAGES.push(st);
    }
  }
  /* 第1〜5幕のボス(原本)にも調整を適用。複製は作成済みなので、第6幕以降には影響しない */
  for (const key in BOSS_DELTA_ORIG) if (BOSS_DELTA_ORIG[key]) ENEMIES[key].skills.forEach(s => { s.base = Math.max(1, s.base + BOSS_DELTA_ORIG[key]); });
  /* 採掘: Lv40〜Lv400 の段階を追加(券は段階ごとに+1枚) */
  const EXTRA = [40, 50, 60, 70, 80, 90, 100, 120, 140, 160, 180, 200, 220, 240, 260, 280, 300, 320, 340, 360, 380, 400];
  LUX.forEach(d => {
    const top = d.rows[d.rows.length - 1];
    EXTRA.forEach((L, x) => {
      const r = d.id === 'thread' ? { thread: Math.round(lvCost(L) * 2.2 / 10) * 10 } : d.id === 'shard' ? { shards: 1000 + 6 * (L - 30) } : { tickets: 7 + x };
      d.rows.push({ n: 'Lv' + L, lv: L, en: top.en.map(e => E(e.k, L)), r });
    });
  });
})();
