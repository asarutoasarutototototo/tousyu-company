// バランス実験: 設定(JSON)を当ててから、章ごとの勝率・マッチ勝率を測る
//   node ../tests/nsim_tune.js '{"allyBase":-1,"allyCp":0,"enemyBase":1,"BAL":{"kA":2.6}}' [teamSize] [levelBelowCap] [N]
const { A, runBattle } = require('./nsim.js');
const cfg = JSON.parse(process.argv[2] || '{}'), NT = +(process.argv[3] || 5), BELOW = +(process.argv[4] || 0), N = +(process.argv[5] || 40);
Object.assign(A.BAL, cfg.BAL || {});
const tweakSk = (sk, db, dc) => { if (!sk || sk.nC == null) return; sk.base = Math.max(1, sk.base + db); sk.cp = Math.max(1, sk.cp + dc); };
if (cfg.allyBase || cfg.allyCp) for (const ik in A.IDENTS) { const k = A.IDENTS[ik].kit; for (const key of ['s1', 's2', 's3']) tweakSk(k[key], cfg.allyBase || 0, cfg.allyCp || 0); }
for (const ek in A.ENEMIES) { const boss = !!A.ENEMIES[ek].boss, elite = ['armor', 'bell_knight', 'bronze_sentinel', 'siege_armor', 'wick_warden', 'grave_puppet'].includes(ek); const b = boss ? (cfg.bossBase != null ? cfg.bossBase : (cfg.enemyBase || 0)) : elite && cfg.eliteBase != null ? cfg.eliteBase : (cfg.enemyBase || 0), c = boss ? (cfg.bossCp != null ? cfg.bossCp : (cfg.enemyCp || 0)) : (cfg.enemyCp || 0); if (b || c) for (const sk of A.ENEMIES[ek].skills) tweakSk(sk, b, c); }
if (cfg.bossHp || cfg.eliteHp || cfg.hp) for (const ek in A.ENEMIES) { const e = A.ENEMIES[ek], elite = ['armor', 'bell_knight', 'bronze_sentinel', 'siege_armor', 'wick_warden', 'grave_puppet'].includes(ek); if (cfg.hp && cfg.hp[ek]) e.hp = cfg.hp[ek]; else if (e.boss && cfg.bossHp) e.hp = Math.round(e.hp * cfg.bossHp); else if (elite && cfg.eliteHp) e.hp = Math.round(e.hp * cfg.eliteHp); }
const T = ['rei', 'kuro', 'ren', 'aka', 'rai', 'tetsu', 'nagi'];
const pick = (process.env.STG || '1-1,1-3,1-5,2-3,2-5,3-3,3-5,4-3,4-5,5-3,5-5,8-3,8-5,12-5,20-3,20-5,40-5,80-5').split(',');
const rows = [];
for (const id of pick) {
  const st = A.STAGES.find(s => s.id === id); if (!st) continue;
  const cap = Math.min(A.LV_MAX, 10 + 5 * (st.ch - 1)), lv = Math.max(1, cap - BELOW);
  let w = 0, turns = 0, rr = 0, rw = 0, hp = 0;
  for (let i = 0; i < N; i++) {
    const team = T.slice(0, NT).map(sid => ({ sid, ik: sid + (1 + (i % 3)), lv }));
    const r = runBattle(team, st.en.map(e => ({ k: e.k, lv: e.lv })), 1000 + i);
    if (r.result === 'win') { w++; hp += r.hpFrac; } turns += r.turns; rr += r.rounds; rw += r.roundWin;
  }
  rows.push(`${st.id.padEnd(5)} st${String(st.lv).padStart(3)} al${String(lv).padStart(3)} win ${String(Math.round(w / N * 100)).padStart(3)}% T${(turns / N).toFixed(1)} round ${rr ? Math.round(rw / rr * 100) : 0}% hp ${(w ? hp / w * 100 : 0).toFixed(0)}%`);
}
console.log(rows.join('\n'));
