'use strict';
/* ============================================================
   LAMPWARDEN COMPANY — data_enemy.js
   【2026-11 敵の拡張】新しい敵パッシブ / 通常敵12種 / ボス5種 / 既存ステージへの配置
   - data.js の後・data_ext.js の前に読み込む(ES / eSt / PASS / ENEMIES / STAGES を使う)
   - 敵スキルは回避・防御・反撃(kind)、多体攻撃(aoe)、拘束(bind)、処刑(exec)を使い分ける
   - ph = 出現フェーズ(HP が閾値を割るたびに +1)。ボスは後半ほど手数が増える
   ============================================================ */

/* ---------- 敵パッシブ(e_ = 敵専用。to:'allies' は敵側の仲間、'allE' は灯守側) ---------- */
Object.assign(PASS, {
  e_venom:     { n: '猛毒', d: 'コイン命中時、25%で相手に出血1/2。', on: 'hit', ch: .25, fx: [{ k: 'st', s: 'bleed', p: 1, c: 2, to: 'tgt' }] },
  e_web:       { n: '絡みつく糸', d: 'ターン開始時、ランダムな敵に弱化1/1。', on: 'turnStart', fx: [{ k: 'st', s: 'feeble', p: 1, c: 1, to: 'rndE' }] },
  e_afterglow: { n: '残り火', d: '回避・防御・反撃に成功した時、攻撃者に灼熱2/2。', on: 'defWin', fx: [{ k: 'st', s: 'burn', p: 2, c: 2, to: 'tgt' }] },
  e_mirror:    { n: '鏡面', d: '被弾時、30%で攻撃者の正気度-3。', on: 'damaged', ch: .3, fx: [{ k: 'sp', v: -3, to: 'src' }] },
  e_ironwill:  { n: '不屈', d: 'HP50%以下の時、被ダメージ-12%。', on: 'always', cond: { hp: ['<=', .5] }, mod: { def: .12 } },
  e_howl:      { n: '鬨の声', d: 'ターン開始時、味方全員のコイン表確率+5%(このターン)。', on: 'turnStart', fx: [{ k: 'mod', key: 'heads', v: .05, to: 'allies' }] },
  e_dirge:     { n: '弔鐘', d: 'ターン終了時、敵全員の正気度-2。', on: 'turnEnd', fx: [{ k: 'sp', v: -2, to: 'allE' }] },
  e_grudge:    { n: '怨恨', d: '合戦ラウンドに負けるたび、このターンの与ダメージ+6%。', on: 'clashLose', fx: [{ k: 'mod', key: 'dmg', v: .06, to: 'self' }] },
  e_inferno:   { n: '業火', d: 'ターン終了時、ランダムな敵に灼熱2/2。', on: 'turnEnd', fx: [{ k: 'st', s: 'burn', p: 2, c: 2, to: 'rndE' }] },
  e_snare:     { n: '蜘蛛の巣', d: 'ターン開始時、敵全員に弱化1/1。', on: 'turnStart', fx: [{ k: 'st', s: 'feeble', p: 1, c: 1, to: 'allE' }] }
});

/* ---------- 通常敵 12 種 ---------- */
Object.assign(ENEMIES, {
  /* 蜘蛛(lust): 弱化・出血・拘束で動きを縛る */
  lamp_spider: { n: '灯蜘蛛', art: 'spider', hp: 450, spd: [3, 7], slots: 1, sc: 1.0, thr: [.5], rt: { slash: 2, pierce: .5, blunt: 1 }, rs: { greed: 1.25 }, pass: ['e_web', 'e_venom'],
    skills: [ES('糸吐き', 'lust', 'pierce', 4, 2, 3, [eSt('feeble', 2, 2, 0)], 3), ES('毒牙', 'lust', 'pierce', 4, 2, 3, [eSt('bleed', 2, 2, 1, 'hit')], 2), ES('巣に絡める', 'lust', 'blunt', 4, 2, 2, [{ k: 'bind', coin: 'last', t: 'hit', to: 'tgt' }], 1), ES('脚で払う', 'lust', 'slash', 4, 2, 2, [], 1, { aoe: 2 }), ES('天井へ逃れる', 'lust', 'pierce', 4, 3, 2, [], 2, { kind: 'evade' })] },
  web_hunter: { n: '巣の狩人', art: 'spider', hp: 520, spd: [3, 8], slots: 1, sc: 1.05, thr: [.5], rt: { slash: 1, pierce: 2, blunt: .5 }, rs: { lust: 1.25, sloth: .75 }, pass: ['e_venom', 'e_grudge', 'e_swift'], pal: { a: '#3a1620', b: '#ff6a6a', glow: '#ffb0a0' },
    skills: [ES('追い詰める牙', 'wrath', 'pierce', 4, 2, 3, [eSt('bleed', 2, 2, 0)], 3), ES('毒の滴り', 'wrath', 'slash', 4, 2, 3, [eSt('rupture', 2, 2, 1, 'hit')], 2, { exec: .3 }), ES('待ち伏せ', 'wrath', 'pierce', 5, 2, 3, [], 2, { kind: 'counter' }), ES('糸伝いの跳躍', 'wrath', 'pierce', 4, 3, 2, [], 1, { kind: 'evade' }), ES('獲物の吊り下げ', 'wrath', 'blunt', 4, 3, 3, [{ k: 'sp', v: -6, to: 'tgt', t: 'use' }], 1)] },
  /* 提灯(greed): 灼熱を撒く。倒れにくいが火力は控えめ */
  lantern_ghost: { n: '提灯お化け', art: 'lantern', hp: 400, spd: [2, 6], slots: 1, sc: 1.0, thr: [.5], rt: { slash: 2, pierce: 1, blunt: .5 }, rs: { wrath: 1.25 }, pass: ['e_ember', 'e_afterglow'],
    skills: [ES('灯火の揺らぎ', 'greed', 'blunt', 4, 2, 3, [eSt('burn', 2, 2, 0)], 3), ES('油をこぼす', 'greed', 'blunt', 4, 2, 2, [eSt('burn', 1, 2, 1, 'hit')], 2, { aoe: 2 }), ES('鬼火の舌', 'greed', 'slash', 4, 3, 3, [eSt('sink', 2, 2, 2, 'hit')], 1), ES('火を絞る', 'greed', 'blunt', 4, 2, 2, [], 2, { kind: 'guard' }), ES('ふわり', 'greed', 'blunt', 4, 3, 2, [], 1, { kind: 'evade' })] },
  wick_warden: { n: '芯守りの亡霊', art: 'lantern', hp: 640, spd: [1, 5], slots: 1, sc: 1.1, thr: [.6, .3], rt: { slash: 1, pierce: 2, blunt: .5 }, rs: { pride: 1.25 }, pass: ['e_guard', 'e_regen', 'e_mirror'], pal: { a: '#1a2a44', b: '#7ab8ff', glow: '#d8f0ff' },
    skills: [ES('芯の一突き', 'pride', 'pierce', 5, 2, 2, [eSt('vuln', 2, 2, 0)], 3), ES('燭台の殴打', 'pride', 'blunt', 5, 3, 2, [eSt('rupture', 2, 2, 1, 'hit')], 2), ES('蝋の雨', 'pride', 'blunt', 4, 2, 2, [eSt('feeble', 1, 2, 0)], 1, { aoe: 'all' }), ES('消えぬ炎', 'pride', 'blunt', 5, 2, 2, [], 2, { kind: 'guard' }), ES('灯を掲げる', 'pride', 'pierce', 5, 2, 2, [], 2, { kind: 'counter' })] },
  /* 凍て猟犬(sloth): 弱化・脆弱で削り、吹雪で全体を巻き込む */
  frost_hound: { n: '凍て猟犬', art: 'hound', hp: 480, spd: [4, 8], slots: 1, sc: 1.0, thr: [.5], rt: { slash: 1, pierce: 2, blunt: .5 }, rs: { sloth: 1.25, wrath: .75 }, pass: ['e_howl', 'e_mist'], pal: { a: '#1c2c3a', b: '#8ad0ff', glow: '#dff6ff' },
    skills: [ES('凍える牙', 'sloth', 'slash', 4, 2, 3, [eSt('feeble', 2, 2, 0)], 3), ES('霜の跳躍', 'sloth', 'blunt', 4, 2, 2, [eSt('sink', 1, 2, 1)], 2), ES('氷柱落とし', 'sloth', 'pierce', 4, 3, 3, [eSt('vuln', 2, 2, 2, 'hit')], 1), ES('吹雪の咆哮', 'sloth', 'blunt', 3, 2, 2, [eSt('feeble', 1, 2, 0)], 1, { aoe: 'all' }), ES('霜の外套', 'sloth', 'blunt', 4, 2, 2, [], 1, { kind: 'guard' }), ES('雪煙に紛れる', 'sloth', 'slash', 4, 3, 2, [], 1, { kind: 'evade' })] },
  /* 墨染めの人形(glut): 沈降と拘束 */
  ink_puppet: { n: '墨染めの人形', art: 'puppet', hp: 470, spd: [2, 6], slots: 1, sc: 1.0, thr: [.5], rt: { slash: 1, pierce: 2, blunt: .5 }, rs: { glut: 1.25 }, pass: ['e_curse', 'e_drain'], pal: { a: '#14141c', b: '#8a8aa8', glow: '#c8c8ff' },
    skills: [ES('墨の筆', 'glut', 'slash', 4, 2, 3, [eSt('sink', 2, 2, 0)], 3), ES('にじむ染み', 'glut', 'blunt', 4, 2, 2, [eSt('feeble', 2, 2, 1)], 2), ES('墨流し', 'glut', 'blunt', 3, 2, 2, [eSt('sink', 1, 2, 1, 'hit')], 1, { aoe: 2 }), ES('墨の壁', 'glut', 'blunt', 4, 2, 2, [], 1, { kind: 'guard' }), ES('にじんで消える', 'glut', 'pierce', 4, 3, 2, [], 1, { kind: 'evade' }), ES('糸で絡め取る', 'glut', 'slash', 4, 2, 3, [{ k: 'bind', coin: 'last', t: 'hit', to: 'tgt' }], 1, { ph: 1 })] },
  /* 薄衣の影(lust): 回避が主体。当てにくいが脆い */
  veil_shade: { n: '薄衣の影', art: 'shade', hp: 340, spd: [4, 9], slots: 1, sc: 1.0, thr: [.5], rt: { slash: 1, pierce: 1, blunt: 2 }, rs: { lust: 1.25, pride: 1.25 }, pass: ['e_swift', 'e_mirror'], pal: { a: '#2a2a3a', b: '#e8e8ff', glow: '#ffffff' },
    skills: [ES('薄衣の抱擁', 'lust', 'pierce', 4, 2, 3, [eSt('sink', 2, 2, 0)], 3), ES('耳元の囁き', 'lust', 'slash', 4, 2, 3, [{ k: 'sp', v: -6, to: 'tgt', t: 'use' }], 2), ES('朧の爪', 'lust', 'pierce', 4, 3, 3, [eSt('vuln', 2, 2, 2, 'hit')], 1), ES('霞に紛れる', 'lust', 'pierce', 4, 3, 2, [], 3, { kind: 'evade' }), ES('幻の身代わり', 'lust', 'slash', 4, 2, 2, [], 1, { kind: 'counter' })] },
  /* 攻城の鎧(wrath): 重い一撃と全体攻撃 */
  siege_armor: { n: '攻城の鎧', art: 'armor', hp: 960, spd: [1, 4], slots: 1, sc: 1.25, thr: [.6, .3], rt: { slash: .5, pierce: .5, blunt: 2 }, rs: { wrath: 1.25 }, pass: ['e_brute', 'e_guard', 'e_ironwill'], pal: { a: '#3a3038', b: '#b89a9a', glow: '#ffb0a0' },
    skills: [ES('破城槌', 'wrath', 'blunt', 6, 2, 2, [eSt('vuln', 2, 2, 0)], 3), ES('城壁崩し', 'wrath', 'blunt', 5, 2, 2, [], 1, { aoe: 'all' }), ES('鉄塊の薙ぎ', 'wrath', 'slash', 5, 3, 3, [eSt('rupture', 2, 2, 2, 'hit')], 2), ES('攻城盾', 'wrath', 'blunt', 6, 2, 2, [], 2, { kind: 'guard' }), ES('押し返す', 'wrath', 'blunt', 5, 3, 2, [], 1, { kind: 'counter' })] },
  /* 仮面の子(envy): 軽い攻撃と囁き。合唱の前触れ */
  mask_child: { n: '仮面の子', art: 'chorus', hp: 420, spd: [3, 8], slots: 1, sc: 1.0, thr: [.5], rt: { slash: 1, pierce: 2, blunt: .5 }, rs: { envy: .75, pride: 1.25 }, pass: ['e_drain', 'e_howl'], pal: { a: '#e8dcc0', b: '#ffb060', glow: '#ffd9a0' },
    skills: [ES('お面の笑い声', 'envy', 'slash', 4, 2, 3, [eSt('vuln', 2, 2, 1, 'head')], 3), ES('ひそひそ話', 'envy', 'pierce', 4, 2, 3, [{ k: 'sp', v: -5, to: 'tgt', t: 'use' }, eSt('sink', 1, 2, 0)], 2), ES('輪唱', 'envy', 'blunt', 3, 2, 2, [eSt('feeble', 1, 2, 0)], 1, { aoe: 2 }), ES('面を被る', 'envy', 'blunt', 4, 2, 2, [], 2, { kind: 'guard' }), ES('くるりと躱す', 'envy', 'slash', 4, 3, 2, [], 1, { kind: 'evade' })] },
  /* 歯車の使い魔(sloth): 亀裂と出血。時を乱す拘束 */
  gear_imp: { n: '歯車の使い魔', art: 'clock', hp: 520, spd: [2, 6], slots: 1, sc: 1.0, thr: [.5], rt: { slash: .5, pierce: 1, blunt: 2 }, rs: { sloth: 1.25 }, pass: ['e_focus', 'e_regen'], pal: { a: '#33291f', b: '#c9a45a', glow: '#ffe6a0' },
    skills: [ES('歯車の噛み合い', 'sloth', 'blunt', 4, 2, 3, [eSt('rupture', 2, 2, 1)], 3), ES('秒針の突き', 'sloth', 'pierce', 4, 2, 3, [eSt('bleed', 2, 2, 0)], 3), ES('刻の乱れ', 'sloth', 'blunt', 4, 3, 2, [{ k: 'bind', coin: 'last', t: 'hit', to: 'tgt' }], 1, { ph: 1 }), ES('ゼンマイ巻き', 'sloth', 'blunt', 4, 2, 2, [], 1, { kind: 'guard' }), ES('刻み戻し', 'sloth', 'slash', 4, 3, 2, [], 1, { kind: 'evade' })] },
  /* 灰燼の蛾(glut): 燃え殻の全体攻撃 */
  ash_moth: { n: '灰燼の蛾', art: 'moth', hp: 400, spd: [2, 7], slots: 1, sc: 1.0, thr: [.5], rt: { slash: 2, pierce: 1, blunt: .5 }, rs: { glut: 1.25 }, pass: ['e_scale', 'e_ember'], pal: { a: '#2a2a2e', b: '#b0aaa0', glow: '#ffd090' },
    skills: [ES('灰の鱗粉', 'glut', 'pierce', 4, 2, 2, [eSt('burn', 2, 2, 0)], 3), ES('燃え殻の舞', 'glut', 'blunt', 3, 2, 2, [eSt('burn', 1, 2, 1, 'hit')], 2, { aoe: 'all' }), ES('灰を啄む', 'glut', 'slash', 4, 2, 3, [eSt('sink', 2, 2, 1, 'head')], 2), ES('灰に紛れる', 'glut', 'blunt', 4, 3, 2, [], 2, { kind: 'evade' }), ES('灰の繭', 'glut', 'blunt', 4, 2, 2, [], 1, { kind: 'guard' })] },
  /* 墓守の人形(sloth): 硬くて重い。弔いの歌で正気度を削る */
  grave_puppet: { n: '墓守の人形', art: 'puppet', hp: 600, spd: [1, 5], slots: 1, sc: 1.1, thr: [.5], rt: { slash: 2, pierce: .5, blunt: 1 }, rs: { pride: .75, lust: 1.25 }, pass: ['e_dirge', 'e_tough'], pal: { a: '#1e2a22', b: '#9ac8a0', glow: '#d0ffd8' },
    skills: [ES('墓標の一撃', 'sloth', 'blunt', 5, 2, 2, [eSt('vuln', 2, 2, 0)], 3), ES('土葬の抱擁', 'sloth', 'blunt', 4, 2, 3, [eSt('rupture', 2, 2, 2, 'hit')], 2), ES('弔いの歌', 'sloth', 'pierce', 4, 2, 2, [{ k: 'sp', v: -6, to: 'tgt', t: 'use' }, eSt('sink', 2, 2, 0)], 1, { aoe: 2 }), ES('土の盾', 'sloth', 'blunt', 5, 2, 2, [], 2, { kind: 'guard' }), ES('墓石返し', 'sloth', 'blunt', 5, 2, 2, [], 1, { kind: 'counter' })] }
});

/* ---------- ボス 5 種(第7幕以降、既存ボスと交互に登場。data_ext.js が BOSS_BASES を参照する) ---------- */
Object.assign(ENEMIES, {
  weaver: { n: '紅糸の女主人', art: 'spider', boss: 1, hp: 2600, spd: [3, 8], slots: 3, sc: 1.6, thr: [.75, .5, .25], rt: { slash: 2, pierce: 1, blunt: .5 }, rs: { lust: .75, sloth: 1.25, pride: 1.25 }, pass: ['e_rage', 'e_web', 'e_venom', 'e_grudge', 'e_focus'], pal: { a: '#3a1626', b: '#ff5a8a', glow: '#ffc0d8' },
    skills: [ES('紅糸の一閃', 'lust', 'slash', 4, 2, 3, [eSt('bleed', 2, 3, 0)], 3), ES('絡め取る糸', 'lust', 'pierce', 4, 2, 3, [eSt('feeble', 3, 2, 1), { k: 'sp', v: -5, to: 'tgt', t: 'use' }], 3), ES('縛りの網', 'lust', 'pierce', 5, 3, 3, [{ k: 'bind', coin: 'last', t: 'hit', to: 'tgt' }], 2, { ph: 1 }), ES('毒牙の抱擁', 'lust', 'pierce', 6, 3, 4, [eSt('rupture', 3, 3, 3, 'hit')], 2, { ph: 2, exec: .35 }), ES('蜘蛛の巣', 'lust', 'blunt', 4, 2, 3, [eSt('feeble', 2, 2, 0)], 2, { aoe: 'all', ph: 2 }), ES('糸を渡る', 'lust', 'pierce', 5, 3, 3, [], 2, { kind: 'evade', ph: 1 }), ES('巣の反撃', 'lust', 'slash', 5, 3, 3, [], 2, { kind: 'counter' }), ES('繭の防壁', 'lust', 'blunt', 5, 2, 3, [], 1, { kind: 'guard', ph: 2 })] },
  lantern_mother: { n: '大提灯の母', art: 'lantern', boss: 1, hp: 2400, spd: [2, 7], slots: 3, sc: 1.6, thr: [.75, .5, .25], rt: { slash: 2, pierce: 1, blunt: .5 }, rs: { greed: .75, wrath: 1.25 }, pass: ['e_rage', 'e_ember', 'e_afterglow', 'e_regen', 'e_dirge'], pal: { a: '#3a1e10', b: '#ff9a4a', glow: '#ffd890' },
    skills: [ES('灯火の抱擁', 'greed', 'blunt', 4, 2, 3, [eSt('burn', 2, 3, 0)], 3), ES('油の雨', 'greed', 'blunt', 4, 2, 3, [eSt('burn', 2, 2, 1, 'hit')], 2, { aoe: 2 }), ES('鬼火の舌', 'greed', 'slash', 4, 2, 3, [eSt('sink', 3, 2, 1, 'head')], 3), ES('燃え落ちる天蓋', 'greed', 'blunt', 6, 3, 4, [eSt('burn', 3, 3, 3, 'hit')], 2, { ph: 2 }), ES('百の灯', 'greed', 'pierce', 4, 2, 3, [eSt('burn', 1, 2, 0)], 2, { aoe: 'all', ph: 2 }), ES('火を絞る', 'greed', 'blunt', 5, 2, 3, [], 2, { kind: 'guard', ph: 1 }), ES('ゆらり', 'greed', 'blunt', 5, 3, 3, [], 2, { kind: 'evade', ph: 1 }), ES('灯の返し', 'greed', 'slash', 5, 3, 3, [], 1, { kind: 'counter', ph: 3 })] },
  bell_king: { n: '鐘撞きの王', art: 'armor', boss: 1, hp: 3600, spd: [2, 6], slots: 3, sc: 1.8, thr: [.75, .5, .25], rt: { slash: .5, pierce: .5, blunt: 2 }, rs: { pride: .5, wrath: 1.25, lust: 1.25 }, pass: ['e_rage', 'e_guard', 'e_brute', 'e_ironwill', 'e_dirge'], pal: { a: '#3a3a52', b: '#a8b8ff', glow: '#e0e8ff' },
    skills: [ES('王鐘の一撃', 'pride', 'blunt', 5, 2, 3, [eSt('vuln', 3, 2, 0)], 3), ES('響く鐘', 'pride', 'blunt', 4, 2, 3, [{ k: 'sp', v: -5, to: 'tgt', t: 'use' }], 2, { aoe: 2 }), ES('断罪の薙ぎ', 'pride', 'slash', 5, 3, 3, [eSt('rupture', 3, 3, 2, 'hit')], 3, { ph: 1 }), ES('終鐘乱打', 'pride', 'blunt', 5, 3, 5, [eSt('vuln', 3, 3, 4)], 2, { ph: 2 }), ES('弔いの大鐘', 'pride', 'blunt', 4, 2, 3, [{ k: 'sp', v: -8, to: 'tgt', t: 'use' }], 1, { aoe: 'all', ph: 3 }), ES('鐘楼の盾', 'pride', 'blunt', 6, 2, 3, [], 2, { kind: 'guard' }), ES('王の返礼', 'pride', 'blunt', 6, 3, 3, [], 2, { kind: 'counter', ph: 1 })] },
  ink_master: { n: '墨染めの人形師', art: 'puppet', boss: 1, hp: 2800, spd: [3, 8], slots: 3, sc: 1.6, thr: [.75, .5, .25], rt: { slash: 1, pierce: 2, blunt: .5 }, rs: { glut: .75, envy: 1.25 }, pass: ['e_rage', 'e_drain', 'e_curse', 'e_mirror', 'e_focus'], pal: { a: '#101018', b: '#9a8aff', glow: '#d0c8ff' },
    skills: [ES('墨の一筆', 'glut', 'slash', 4, 2, 3, [eSt('sink', 3, 3, 0)], 3), ES('糸操り', 'glut', 'pierce', 4, 2, 3, [eSt('feeble', 3, 2, 1), eSt('sink', 2, 2, 2, 'hit')], 3), ES('傀儡にする', 'glut', 'blunt', 5, 3, 3, [{ k: 'bind', coin: 'last', t: 'hit', to: 'tgt' }], 2, { ph: 1 }), ES('墨の大洪水', 'glut', 'blunt', 4, 2, 3, [eSt('sink', 2, 2, 1, 'hit')], 2, { aoe: 'all', ph: 2 }), ES('人形劇の終幕', 'glut', 'pierce', 6, 3, 4, [eSt('vuln', 3, 3, 3, 'hit')], 2, { ph: 2, exec: .35 }), ES('墨に消える', 'glut', 'pierce', 5, 3, 3, [], 2, { kind: 'evade', ph: 1 }), ES('墨の壁', 'glut', 'blunt', 5, 2, 3, [], 2, { kind: 'guard', ph: 1 }), ES('糸返し', 'glut', 'slash', 5, 3, 3, [], 2, { kind: 'counter', ph: 2 })] },
  shade_king: { n: '影の王', art: 'shade', boss: 1, hp: 3000, spd: [4, 9], slots: 3, sc: 1.75, thr: [.75, .5, .25], rt: { slash: 1, pierce: 1, blunt: 2 }, rs: { envy: .5, pride: 1.5, lust: 1.25 }, pass: ['e_rage', 'e_swift', 'e_curse', 'e_vamp', 'e_grudge'], pal: { a: '#0c0a18', b: '#c06aff', glow: '#e8b8ff' },
    skills: [ES('影の戴冠', 'envy', 'pierce', 4, 2, 3, [eSt('sink', 3, 2, 0)], 3), ES('羨望の王爪', 'envy', 'slash', 4, 2, 3, [eSt('vuln', 3, 2, 1, 'head')], 3), ES('王の囁き', 'envy', 'pierce', 5, 3, 3, [{ k: 'sp', v: -8, to: 'tgt', t: 'use' }], 2, { ph: 1 }), ES('万影', 'envy', 'slash', 4, 2, 3, [eSt('rupture', 2, 2, 1)], 2, { aoe: 'all', ph: 2 }), ES('玉座の影', 'envy', 'pierce', 6, 3, 4, [eSt('rupture', 3, 3, 3, 'hit')], 2, { ph: 2, exec: .35 }), ES('影に沈む', 'envy', 'pierce', 5, 3, 3, [], 3, { kind: 'evade' }), ES('影の返し', 'envy', 'slash', 5, 3, 3, [], 2, { kind: 'counter', ph: 1 }), ES('王の闇衣', 'envy', 'blunt', 5, 2, 3, [], 1, { kind: 'guard', ph: 2 })] }
});
/* 既存ボスのパッシブ調整: 夜明けの時計守・鏡の女王ミラは強化(+1合戦威力/味方回復)が重なり、後半の章で勝率が極端に低かったため一部を外す */
ENEMIES.dawnclock.pass = ENEMIES.dawnclock.pass.filter(p => p !== 'e_focus' && p !== 'e_ward');
ENEMIES.mira.pass = ENEMIES.mira.pass.filter(p => p !== 'e_focus');
ENEMIES.dawnclock.hp = 3000;   /* 3600 → 3000(体力が多すぎて長期戦で押し切られやすかった) */
/* 重量級の通常敵(章の編成では最大1種類。ボス戦のお供には出さない) */
const ENEMY_HEAVY = ['armor', 'bell_knight', 'bronze_sentinel', 'siege_armor', 'wick_warden', 'grave_puppet'];
/* ボスのローテーション表(data_ext.js の第6幕以降と週替わりの試練が参照)。既存5体と新5体を交互に */
const BOSS_BASES = ['gatekeeper', 'weaver', 'chorus', 'lantern_mother', 'clock', 'bell_king', 'mira', 'ink_master', 'dawnclock', 'shade_king'];
/* 新しい敵の耐性は ×2.0 / ×1.0 / ×0.5 に統一(data.js の既存敵と同じ規則) */
['lamp_spider', 'web_hunter', 'lantern_ghost', 'wick_warden', 'frost_hound', 'ink_puppet', 'veil_shade', 'siege_armor', 'mask_child', 'gear_imp', 'ash_moth', 'grave_puppet', 'weaver', 'lantern_mother', 'bell_king', 'ink_master', 'shade_king']
  .forEach(k => { const e = ENEMIES[k]; for (const t in e.rt) e.rt[t] = e.rt[t] >= 1.2 ? 2 : e.rt[t] <= .8 ? .5 : 1; });

/* ---------- 手作りステージへの配置(新しい敵を第2幕から登場させる) ---------- */
(function () {
  const put = (id, list) => { const s = STAGES.find(x => x.id === id); if (!s) return; const lv = s.lv; s.en = list.map(k => E(k, lv)); };
  put('2-2', ['puppet', 'ink_puppet', 'hound']);
  put('2-4', ['moth', 'moth', 'lantern_ghost', 'shade']);
  put('3-1', ['hound', 'frost_hound', 'puppet', 'lamp_spider']);
  put('3-2', ['armor', 'gear_imp', 'gear_imp']);
  put('3-3', ['veil_shade', 'shade', 'armor', 'ash_moth']);
  put('3-4', ['armor', 'wick_warden', 'hound', 'frost_hound']);
  put('4-1', ['glass_shade', 'mask_child', 'lantern_moth', 'ember_hound']);
  put('4-2', ['silk_puppet', 'web_hunter', 'glass_shade']);
  put('4-3', ['ember_hound', 'lantern_ghost', 'lantern_moth', 'ash_moth']);
  put('4-4', ['bell_knight', 'siege_armor', 'silk_puppet', 'mask_child']);
  put('5-1', ['dawn_moth', 'ash_moth', 'ash_wolf', 'prism_shade']);
  put('5-2', ['ash_wolf', 'grave_puppet', 'thread_widow']);
  put('5-3', ['prism_shade', 'veil_shade', 'dawn_moth', 'thread_widow']);
  put('5-4', ['bronze_sentinel', 'siege_armor', 'ash_wolf']);
  /* ボス戦のお供は軽量級にして、主役をボスに保つ */
  put('4-5', ['mira', 'lantern_moth', 'glass_shade']);
  put('5-5', ['dawnclock', 'dawn_moth', 'prism_shade']);
})();
