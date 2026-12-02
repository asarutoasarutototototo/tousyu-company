// 敵の種類ごとの強さ診断: node ../tests/nsim_enemy.js '{cfg}' [enemyLv] [allyLvOffset] [N] [teamSize]
const { A, runBattle } = require('./nsim.js');
const cfg = JSON.parse(process.argv[2] || '{}'), LV = +(process.argv[3] || 20), OFF = +(process.argv[4] != null ? process.argv[4] : 4), N = +(process.argv[5] || 30), NT = +(process.argv[6] || 5);
Object.assign(A.BAL, cfg.BAL || {});
const tweakSk = (sk, db, dc) => { if (!sk || sk.nC == null) return; sk.base = Math.max(1, sk.base + db); sk.cp = Math.max(1, sk.cp + dc); };
if (cfg.allyBase || cfg.allyCp || cfg.allyCp3) for (const ik in A.IDENTS) { const k = A.IDENTS[ik].kit; for (const key of ['s1', 's2', 's3']) { const sk = k[key]; tweakSk(sk, cfg.allyBase || 0, (cfg.allyCp || 0) + (sk.cp >= 3 ? (cfg.allyCp3 || 0) : 0)); } }
for (const ek in A.ENEMIES) { const boss = !!A.ENEMIES[ek].boss, elite = ['armor', 'bell_knight', 'bronze_sentinel', 'siege_armor', 'wick_warden', 'grave_puppet'].includes(ek); const b = boss ? (cfg.bossBase != null ? cfg.bossBase : (cfg.enemyBase || 0)) : elite && cfg.eliteBase != null ? cfg.eliteBase : (cfg.enemyBase || 0), c = boss ? (cfg.bossCp != null ? cfg.bossCp : (cfg.enemyCp || 0)) : (cfg.enemyCp || 0); if (b || c) for (const sk of A.ENEMIES[ek].skills) tweakSk(sk, b, c); }
if (cfg.bossHp || cfg.eliteHp || cfg.hp) for (const ek in A.ENEMIES) { const e = A.ENEMIES[ek], elite = ['armor', 'bell_knight', 'bronze_sentinel', 'siege_armor', 'wick_warden', 'grave_puppet'].includes(ek); if (cfg.hp && cfg.hp[ek]) e.hp = cfg.hp[ek]; else if (e.boss && cfg.bossHp) e.hp = Math.round(e.hp * cfg.bossHp); else if (elite && cfg.eliteHp) e.hp = Math.round(e.hp * cfg.eliteHp); }
const T = ['rei', 'kuro', 'ren', 'aka', 'rai', 'tetsu', 'nagi'];
const keys = Object.keys(A.ENEMIES).filter(k => !/^b\d+$/.test(k)); const grp = { fodder: [], elite: [], boss: [] };
for (const ek of keys) {
  const d = A.ENEMIES[ek], boss = !!d.boss, cnt = boss ? 1 : 3;
  let w = 0, turns = 0, rr = 0, rw = 0, hp = 0;
  for (let i = 0; i < N; i++) {
    const team = T.slice(0, NT).map(sid => ({ sid, ik: sid + (1 + (i % 3)), lv: LV + OFF }));
    const en = []; for (let q = 0; q < cnt; q++) en.push({ k: ek, lv: LV }); if (boss) { en.push({ k: 'hound', lv: LV - 1 }); en.push({ k: 'moth', lv: LV - 1 }); }
    const r = runBattle(team, en, 500 + i);
    if (r.result === 'win') { w++; hp += r.hpFrac; } turns += r.turns; rr += r.rounds; rw += r.roundWin;
  }
  const sk = d.skills.map(s => `${s.base}/${s.cp}x${s.nC}`).join(' ');
  (boss ? grp.boss : ['armor', 'bell_knight', 'bronze_sentinel', 'siege_armor', 'wick_warden', 'grave_puppet'].includes(ek) ? grp.elite : grp.fodder).push([w / N, rr ? rw / rr : 0, turns / N]);
  if (!process.env.QUIET) console.log(`${ek.padEnd(16)}${boss ? 'B' : ' '} hp${String(d.hp).padStart(5)} win ${String(Math.round(w / N * 100)).padStart(3)}% T${(turns / N).toFixed(1)} round ${rr ? Math.round(rw / rr * 100) : 0}% hp ${(w ? hp / w * 100 : 0).toFixed(0)}%  [${sk}]`);
}

const av = (g, i) => g.length ? (g.reduce((s, x) => s + x[i], 0) / g.length) : 0;
console.log(['fodder', 'elite', 'boss'].map(k => `${k}: win ${Math.round(av(grp[k], 0) * 100)}% round ${Math.round(av(grp[k], 1) * 100)}% T${av(grp[k], 2).toFixed(1)}`).join('  |  '));
