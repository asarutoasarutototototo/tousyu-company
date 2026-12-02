// 回避・防御・反撃の新仕様(合戦なし)の確認
//  回避: 回避コイン威力 >= 相手のコイン威力 → そのコインを無効化 / 防御: コイン威力分のバリアがHPダメージを吸収 / 反撃: 被弾後に一方攻撃
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + process.cwd() + '/test_full.html'); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => {
    const out = []; let ok = true; const chk = (c, m) => { if (!c) { ok = false; out.push('NG: ' + m); } };
    const mk = (ik, seed, elv) => buildBattle({ team: [{ sid: ik.replace(/\d+$/, ''), ik, lv: 30, sync: 1 }], supports: [], gifts: [], enemies: [{ k: 'hound', lv: elv || 30 }] }, { rng: mulberry32(seed || 7) });   // 回避の威力比較テストは敵Lv1(レベル成長ボーナスを除く)
    const atkSk = (base, cp, n) => mkSk('e', 'テスト攻撃', 'wrath', 'pierce', base, cp, n, []);   // 零は突撃に強い(×0.5)ので、一撃で倒れない
    const setup = (ik, atk, opt) => {
      opt = opt || {};
      const B = mk(ik, opt.seed, opt.elv); B.manual = true; B.startTurn();
      const A = B.alive('A')[0], E = B.alive('E')[0];
      E.maxHp = E.hp = 1e7; E.slots.forEach((s, i) => { if (i) s.canceled = true; });
      const es = E.slots[0]; es.skill = atk; es.key = 'e'; es.spd = 99; es.target = { u: A.id, s: 0 }; es.canceled = false; es.used = false;
      const as = A.slots[0]; as.key = 'def'; as.skill = A.kit.def; as.target = { u: A.id, s: null }; as.dtarget = opt.dtarget ? { u: E.id, s: 0 } : null; as.used = false; as.canceled = false;
      A.slots.forEach((s, i) => { if (i) s.canceled = true; });
      if (opt.heads != null) { B.flip = () => !!opt.heads; }
      return { B, A, E, es, as };
    };
    // ---------- 回避 ----------
    out.push('evade kit: ' + IDENTS.rei1.kit.def.kind + ' base' + IDENTS.rei1.kit.def.base + ' cp' + IDENTS.rei1.kit.def.cp + ' nC' + IDENTS.rei1.kit.def.nC);
    { // E1: 回避威力(裏でも3+) >= 相手のコイン威力(1) → 全コイン無効
      const { B, A, E } = setup('rei1', atkSk(1, 0, 3), { heads: false, elv: 1 }); const h0 = A.hp; const ev = B.resolve();
      const coins = ev.filter(e => e.t === 'coin'); chk(coins.length === 3, 'E1 coin events ' + coins.length);
      chk(coins.every(e => e.miss === 2), 'E1 all evaded'); chk(A.hp === h0, 'E1 hp unchanged ' + (h0 - A.hp)); chk(!ev.some(e => e.t === 'clash'), 'E1 no clash');
      chk(ev.some(e => e.t === 'react' && e.k === 'evade'), 'E1 react event'); out.push(`E1: 3コイン全て回避 pe=${coins[0].pe} power=${coins[0].power}`); }
    { // E2: 相手のコイン威力が高すぎる → 回避失敗(被弾)。失敗の出目 ef が付く
      const { B, A } = setup('rei1', atkSk(60, 0, 2), { heads: true, elv: 1 }); const h0 = A.hp; const ev = B.resolve();
      const coins = ev.filter(e => e.t === 'coin'); chk(coins.length === 2 && coins.every(e => !e.miss && e.dmg > 0), 'E2 hits land ' + coins.length); chk(coins.every(e => e.ef && e.ef.pe < e.power), 'E2 ef info');
      chk(A.hp < h0, 'E2 hp reduced'); out.push(`E2: 回避失敗 ef.pe=${coins[0].ef.pe} < power=${coins[0].power}, dmg=${coins[0].dmg}`); }
    { // E3: 威力が等しい場合は成功(以上)
      const { B, A } = setup('rei1', atkSk(1, 0, 1), { heads: false, elv: 1 }); const sk = A.kit.def; const pe = sk.base + B.clashPow(A, B.alive('E')[0], sk);
      B.rng = () => .99; const E = B.alive('E')[0]; const atk2 = atkSk(Math.max(1, pe - B.clashPow(E, A, atkSk(1, 0, 1))), 0, 1); E.slots[0].skill = atk2; B.flip = () => false; const ev = B.resolve(); const c = ev.find(e => e.t === 'coin');
      chk(c && c.miss === 2 && c.pe === c.power, 'E3 equal power evades ' + JSON.stringify(c && [c.pe, c.power, c.miss])); out.push(`E3: 同威力(${c.pe}=${c.power})は回避成功`); }
    { // E4: 回避は1回の被弾(攻撃)で使い切り。2発目の攻撃は当たる
      const B = mk('rei1', 3, 1); B.manual = true; B.startTurn(); const A = B.alive('A')[0], E = B.alive('E')[0]; E.maxHp = E.hp = 1e7; E.slotsN = 2; E.slots.push({ i: 1, spd: 98, skill: null, key: 'e', dealt: null, target: null, used: false, canceled: false, pulled: false, egoV: null, paid: 0, tie: .5 });
      E.slots.forEach(s => { s.skill = atkSk(1, 0, 1); s.key = 'e'; s.target = { u: A.id, s: null }; s.spd = 99 - s.i; s.canceled = false; });
      A.slots.forEach((s, i) => { s.canceled = i > 0; }); const as = A.slots[0]; as.key = 'def'; as.skill = A.kit.def; as.target = { u: A.id, s: null }; B.flip = () => false;
      const h0 = A.hp; const ev = B.resolve(); const cs = ev.filter(e => e.t === 'coin'); chk(cs.length === 2 && cs[0].miss === 2 && !cs[1].miss, 'E4 2nd attack lands ' + JSON.stringify(cs.map(c => c.miss))); chk(A.hp < h0, 'E4 hp reduced by 2nd'); out.push('E4: 回避スロット1つ=最初の攻撃1回分のみ'); }
    // ---------- 防御(バリア) ----------
    out.push('guard kit: ' + IDENTS.rei2.kit.def.kind + ' base' + IDENTS.rei2.kit.def.base + ' cp' + IDENTS.rei2.kit.def.cp + ' nC' + IDENTS.rei2.kit.def.nC);
    { // G1: バリア >= 受けるダメージ → HP減少なし、バリアが減る
      const { B, A } = setup('rei2', atkSk(1, 0, 1), { heads: true }); const h0 = A.hp; const ev = B.resolve(); const g = ev.find(e => e.t === 'guard');
      chk(g && g.v > 0, 'G1 guard event'); chk(g && g.fe.length === A.kit.def.nC, 'G1 guard coins'); const c = ev.find(e => e.t === 'coin');
      chk(c.dmg === 0 && c.ab > 0, 'G1 absorbed ' + JSON.stringify([c.dmg, c.ab])); chk(A.hp === h0, 'G1 hp unchanged'); chk(Math.abs(A.bar - (g.v - c.ab)) <= 1, 'G1 remaining ' + A.bar + ' vs ' + (g.v - c.ab));
      chk(!ev.some(e => e.t === 'clash'), 'G1 no clash'); out.push(`G1: バリア${g.v}(威力${g.power}) → 吸収${c.ab} → 残り${A.bar} / HP変化なし`);
      // バリアは次のターンにも残る(削りきられるまで)
      const bar1 = A.bar; B.startTurn(); chk(A.bar === bar1, 'G1 persists to next turn ' + A.bar + '/' + bar1); }
    { // G2: ダメージ > バリア → バリアが割れ、超過分だけHPが減る
      const { B, A } = setup('rei2', atkSk(50, 0, 1), { heads: false }); const base = B.calcDamage(B.alive('E')[0], A, B.alive('E')[0].slots[0].skill, 50, {}).dmg; const h0 = A.hp; const ev = B.resolve(); const g = ev.find(e => e.t === 'guard'); const c = ev.find(e => e.t === 'coin');
      chk(c.bb === 1, 'G2 barrier break flag'); chk(A.bar === 0, 'G2 bar 0'); chk(c.ab === g.v, 'G2 absorbed all barrier'); chk(h0 - A.hp === base - g.v, `G2 overflow ${h0 - A.hp} vs ${base - g.v}`); chk(c.dmg === base - g.v, 'G2 event dmg');
      out.push(`G2: 威力${base}のダメージ - バリア${g.v} = HP-${h0 - A.hp}、バリア破壊`); }
    { // G3: 継続ダメージ(灼熱)もバリアが吸収する
      const { B, A } = setup('rei2', atkSk(1, 0, 1), { heads: true }); B.addStatus(A, 'burn', 5, 2, true); const h0 = A.hp; B.resolve(); const burn = Math.round(5 * BAL.burn * lvMA(5) / 1.3); chk(A.hp === h0, 'G3 dot absorbed hp ' + (h0 - A.hp)); out.push('G3: 灼熱の継続ダメージ(' + burn + ')もバリアが吸収'); }
    { // G4: 防御スロットは敵の攻撃が速くても(遅くても)戦闘開始時にバリアが張られる=速度に依存しない
      const { B, A, as } = setup('rei2', atkSk(1, 0, 1), { heads: true }); as.spd = 1; const ev = B.resolve(); const gi = ev.findIndex(e => e.t === 'guard'), ci = ev.findIndex(e => e.t === 'coin'); chk(gi >= 0 && gi < ci, 'G4 guard before first hit'); out.push('G4: 遅い防御でも先にバリア'); }
    // ---------- 反撃 ----------
    out.push('counter kit: ' + IDENTS.rei3.kit.def.kind + ' base' + IDENTS.rei3.kit.def.base + ' cp' + IDENTS.rei3.kit.def.cp + ' nC' + IDENTS.rei3.kit.def.nC);
    { // C1: 攻撃を受けた後に一方攻撃で反撃(合戦なし)
      const { B, A, E } = setup('rei3', atkSk(2, 0, 2), { heads: true }); const e0 = E.hp, h0 = A.hp; const ev = B.resolve();
      const idx = ev.findIndex(e => e.t === 'atk' && e.counter); chk(idx >= 0, 'C1 counter atk event'); const lastHit = ev.map((e, i) => e.t === 'coin' && e.dst === A.id ? i : -1).filter(i => i >= 0).pop(); chk(idx > lastHit, 'C1 counter after being hit');
      const cc = ev.filter(e => e.t === 'coin' && e.src === A.id); chk(cc.length === 2 && cc.every(e => e.dmg > 0), 'C1 counter coins hit ' + cc.length); chk(E.hp < e0, 'C1 enemy damaged'); chk(A.hp < h0, 'C1 ally was hit first'); chk(!ev.some(e => e.t === 'clash'), 'C1 no clash');
      out.push(`C1: 被弾(-${h0 - A.hp})→反撃 ${cc.length}コイン 与ダメージ${e0 - E.hp}`); }
    { // C2: 反撃は倒れたら発動しない / 混乱したら発動しない
      const { B, A, E } = setup('rei3', atkSk(2, 0, 2), { heads: true }); A.hp = 1; const ev = B.resolve(); chk(!A.alive, 'C2 ally died'); chk(!ev.some(e => e.t === 'atk' && e.counter), 'C2 no counter when dead'); out.push('C2: 倒されたら反撃しない'); }
    // ---------- 合戦への影響 ----------
    { // M1: 敵の攻撃が味方の防御スロットを指定していても合戦にならない(直接攻撃になる)
      const { B, A, E, es } = setup('rei2', atkSk(2, 0, 2), { heads: true }); const pr = B.predict(); const pe = pr.get(es); chk(pe && pe.k === 'one', 'M1 enemy attack is direct ' + JSON.stringify(pe && pe.k)); out.push('M1: 敵の攻撃→防御スロット指定でも直接攻撃(合戦なし)'); }
    { // M2: 味方の攻撃が敵の防御スキルを指定 → 「防御態勢」で直接攻撃
      const B = mk('rei1', 5); B.manual = true; B.startTurn(); const A = B.alive('A')[0], E = B.alive('E')[0]; E.slots.forEach(s => { s.skill = IDENTS.rei2.kit.def; s.key = 'e'; s.canceled = false; s.target = { u: E.id, s: null }; });
      const as = A.slots[0]; as.key = 's1'; as.skill = A.kit.s1; as.spd = 99; as.target = { u: E.id, s: 0 }; const pr = B.predict().get(as); chk(pr && pr.k === 'one' && pr.why === '防御態勢', 'M2 why=' + (pr && pr.why)); out.push('M2: 敵の防御スキルへの指定 → ' + pr.why); }
    // ---------- 敵の防御 ----------
    { // N1: 敵が回避スキルを使うと、味方の攻撃コインを無効化できる
      const B = buildBattle({ team: [{ sid: 'rei', ik: 'rei3', lv: 30, sync: 1 }], supports: [], gifts: [], enemies: [{ k: 'hound', lv: 1 }] }, { rng: mulberry32(9) }); B.manual = true; B.startTurn(); const A = B.alive('A')[0], E = B.alive('E')[0];
      const evSk = ES('回避', 'wrath', 'slash', 50, 0, 1, [], 1, { kind: 'evade' }); E.maxHp = E.hp = 1e7; E.slots.forEach((s, i) => { s.skill = evSk; s.key = 'e'; s.target = { u: E.id, s: null }; s.canceled = false; });
      const as = A.slots[0]; as.key = 's1'; as.skill = A.kit.s1; as.spd = 99; as.target = { u: E.id, s: null }; A.slots.forEach((s, i) => { if (i) s.canceled = true; });
      B.flip = () => true; const e0 = E.hp; const ev = B.resolve(); const cs = ev.filter(e => e.t === 'coin' && e.src === A.id); chk(cs.length > 0 && cs.every(c => c.miss === 2), 'N1 all my coins evaded ' + JSON.stringify(cs.map(c => c.miss))); chk(E.hp === e0, 'N1 enemy unharmed'); out.push(`N1: 敵の回避が味方のコイン${cs.length}枚を無効化`); }
    { // N2: 敵の防御(バリア)
      const B = buildBattle({ team: [{ sid: 'rei', ik: 'rei3', lv: 30, sync: 1 }], supports: [], gifts: [], enemies: [{ k: 'hound', lv: 1 }] }, { rng: mulberry32(9) }); B.manual = true; B.startTurn(); const A = B.alive('A')[0], E = B.alive('E')[0];
      const gSk = ES('防御', 'wrath', 'slash', 6, 2, 2, [], 1, { kind: 'guard' }); E.slots.forEach(s => { s.skill = gSk; s.key = 'e'; s.target = { u: E.id, s: null }; s.canceled = false; });
      const as = A.slots[0]; as.key = 's1'; as.skill = A.kit.s1; as.spd = 99; as.target = { u: E.id, s: null }; A.slots.forEach((s, i) => { if (i) s.canceled = true; }); B.flip = () => true;
      const e0 = E.hp; const ev = B.resolve(); const g = ev.find(e => e.t === 'guard'); chk(g && g.v > 0, 'N2 enemy guard'); const cs = ev.filter(e => e.t === 'coin' && e.src === A.id); chk(cs.some(c => c.ab > 0), 'N2 absorbed by enemy barrier'); out.push(`N2: 敵のバリア${g.v} → 味方の攻撃を吸収(${cs.reduce((t, c) => t + (c.ab || 0), 0)})・HP-${e0 - E.hp}`); }
    out.push(ok ? 'ALL OK' : 'FAILED'); return out;
  });
  console.log(r.join('\n')); console.log('errors', errs); await b.close();
})();
