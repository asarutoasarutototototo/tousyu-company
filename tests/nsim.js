// DOM非依存の戦闘シミュレーター(Nodeのみで動く): const { A, runBattle } = require('./nsim.js')
// データ(skill_table/data/data_ext)とエンジンだけを読み込み、ブラウザ無しでバランスを測る。
const fs = require('fs'), vm = require('vm'), path = require('path');
const SRC = path.join(__dirname, '..', 'src');
function load(extra) {
  const files = ['skill_table.js', 'data.js', 'data_enemy.js', 'data_ext.js', 'engine.js'];
  let code = files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8').replace("'use strict';", '')).join('\n');
  code += '\n;globalThis.__A = { BAL, STAGES, CHAPTERS, ENEMIES, IDENTS, IDENT_LIST, SINNERS, SINNER_KEYS, Battle, buildBattle, makeAlly, makeEnemy, lvMA, lvME, lvCost, LV_MAX, LUX, mkSk, ES, SIN_KEYS, SKILL_TABLE, BOSS_BASES, ENEMY_HEAVY, PASS, BOSS_DELTA, BOSS_DELTA_ORIG };' + (extra || '');
  const ctx = vm.createContext({ console, Math, Date, JSON, Object, Array, Set, Map, Number, String, Promise, setTimeout, clearTimeout });
  vm.runInContext(code, ctx, { filename: 'bundle.js' });
  return ctx.__A;
}
const A = load();
/* 1戦を最後まで自動で回す(エンジンの自動標的)。team: [{sid, ik, lv}] / enemies: [{k, lv}] */
function runBattle(team, enemies, seed, opt) {
  opt = opt || {};
  const B = A.buildBattle({ team: team.map(t => ({ sid: t.sid, ik: t.ik, lv: t.lv, sync: t.sync || 4, mast: t.mast || (process.env.MAST ? { s1: +process.env.MAST, s2: +process.env.MAST, s3: +process.env.MAST, def: +process.env.MAST } : {}) })), supports: [], gifts: [], plBonus: 0, lvBonus: 0, enemies }, { seed });
  let guard = 0, cw = 0, cl = 0, rounds = 0, rw = 0;
  while (!B.over && guard++ < (opt.maxTurns || 40)) {
    B.startTurn(); const ev = B.resolve();
    for (const e of ev) if (e.t === 'round') { rounds++; if (e.w === 1 || e.w === 2) { const au = B.U(e.a.u).isAlly; if ((e.w === 1) === au) rw++; } }
  }
  const al = B.side('A'), alive = al.filter(u => u.alive);
  return { result: B.result, turns: B.turn, rounds, roundWin: rw, hpFrac: al.reduce((s, u) => s + (u.alive ? u.hp / u.maxHp : 0), 0) / al.length, alive: alive.length, stat: B.stat };
}
module.exports = { A, runBattle, load };
