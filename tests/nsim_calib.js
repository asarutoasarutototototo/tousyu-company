// ボスの強さ(全スキル基礎威力の増減 d)を章ごとに自動調整する:
//   node ../tests/nsim_calib.js [N=100] [target=.6] [from=1] [to=80]   (OUT=ファイル で結果JSONを保存)
//  第k幕のボス戦(Lv上限・5人編成)の勝率が target に最も近くなる d を選ぶ。熟練度は第1〜5幕=8、第6幕〜=15 を想定。
//  出力の d を data_ext.js の BOSS_DELTA(第6〜80幕) / BOSS_DELTA_ORIG(第1〜5幕のボス)に貼り直す。
const { A, runBattle } = require('./nsim.js');
const N = +(process.argv[2] || 100), TARGET = +(process.argv[3] || .6), K0 = +(process.argv[4] || 1), K1 = +(process.argv[5] || 80);
const T = ['rei', 'kuro', 'ren', 'aka', 'rai'], ORIG = ['gatekeeper', 'chorus', 'clock', 'mira', 'dawnclock'];
const winRate = (st, lv) => { let w = 0; for (let i = 0; i < N; i++) { const team = T.map(sid => ({ sid, ik: sid + (1 + (i % 3)), lv })); if (runBattle(team, st.en.map(e => ({ k: e.k, lv: e.lv })), 9000 + i).result === 'win') w++; } return w / N; };
const out = {};
for (let k = K0; k <= K1; k++) {
  const st = A.STAGES.find(s => s.id === `${k}-5`), cap = Math.min(A.LV_MAX, 10 + 5 * (st.ch - 1));
  const skills = k <= 5 ? A.ENEMIES[ORIG[k - 1]].skills : A.ENEMIES['b' + k].skills;
  const cur = k <= 5 ? A.BOSS_DELTA_ORIG[ORIG[k - 1]] : A.BOSS_DELTA[k - 6];
  const pre = skills.map(s => s.base - cur);
  process.env.MAST = k <= 5 ? '8' : '15';
  const set = d => skills.forEach((s, i) => { s.base = Math.max(1, pre[i] + d); });
  let best = null; const row = [];
  if (k <= 2) { out[k] = 0; console.error(`${k}-5 (チュートリアル級のため調整しない)`); continue; }
  for (let d = (k <= 5 ? -4 : -5); d <= 5; d++) { set(d); const w = winRate(st, cap); row.push(w); const sc = Math.abs(w - TARGET) + Math.abs(d) * 0.004; if (!best || sc < best.sc) best = { d, w, sc }; if (w < TARGET - .25) break; }
  set(best.d); const w4 = winRate(st, Math.max(1, cap - 4)); process.env.MAST = '0'; const w0 = winRate(st, cap); process.env.MAST = '50'; const w50 = winRate(st, cap);
  set(cur);
  out[k] = best.d;
  console.error(`${String(k).padStart(2)}-5 ${st.en.map(e => e.k).join('+').padEnd(34)} d=${String(best.d).padStart(2)} win ${Math.round(best.w * 100)}%  cap-4 ${Math.round(w4 * 100)}%  mast0 ${Math.round(w0 * 100)}%  mast50 ${Math.round(w50 * 100)}%   scan[${row.map(x => Math.round(x * 100)).join(',')}]`);
}
if (process.env.OUT) require('fs').writeFileSync(process.env.OUT, JSON.stringify(out));
