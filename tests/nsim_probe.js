// 現状のマッチ勝率・勝率・ターン数を、章ごとに測る: node ../tests/nsim_probe.js [teamSize] [lvOffset]
const { A, runBattle } = require('./nsim.js');
const NT = +(process.argv[2] || 5), OFF = process.argv[3] != null ? +process.argv[3] : 0, N = +(process.argv[4] || 60);
const T = ['rei', 'kuro', 'ren', 'aka', 'rai', 'tetsu', 'nagi'];
const pick = process.env.STG ? process.env.STG.split(',') : ['1-1', '1-3', '1-5', '2-3', '2-5', '3-3', '3-5', '4-3', '4-5', '5-3', '5-5', '8-3', '8-5', '12-5', '20-5', '40-5', '80-5'];
for (const id of pick) {
  const st = A.STAGES.find(s => s.id === id); if (!st) continue;
  const k = st.ch, cap = Math.min(A.LV_MAX, 10 + 5 * (k - 1));
  const lv = Math.min(cap, Math.max(1, st.lv + OFF));   // 手前の章まで進めた時の上限レベル
  let w = 0, turns = 0, rr = 0, rw = 0, hp = 0, al = 0;
  for (let i = 0; i < N; i++) {
    const team = T.slice(0, NT).map(sid => ({ sid, ik: sid + (1 + (i % 3)), lv }));
    const r = runBattle(team, st.en.map(e => ({ k: e.k, lv: e.lv })), 1000 + i);
    if (r.result === 'win') { w++; hp += r.hpFrac; al += r.alive; } turns += r.turns; rr += r.rounds; rw += r.roundWin;
  }
  console.log(`${st.id.padEnd(5)} stLv${String(st.lv).padStart(3)} allyLv${String(lv).padStart(3)} win ${String(Math.round(w / N * 100)).padStart(3)}% turns ${(turns / N).toFixed(1)} roundWin ${(rr ? Math.round(rw / rr * 100) : 0)}% hpLeft ${(w ? hp / w * 100 : 0).toFixed(0)}%`);
}
