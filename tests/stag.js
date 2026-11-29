// 混乱の仕様確認: 倍率(2倍)と持続(そのターン+次のターンのみ)
const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file://'+process.cwd()+'/test_full.html'); await p.waitForTimeout(1200);
  const r = await p.evaluate(()=>{
    const out=[]; let ok=true; const chk=(c,m)=>{ if(!c){ ok=false; out.push('NG: '+m); } };
    const mk=()=>{ const B=buildBattle({team:['rei','kuro','ren'].map(sid=>({sid,ik:sid+'3',lv:60,sync:1})),supports:[],gifts:[],enemies:[{k:'dawnclock',lv:28},{k:'moth',lv:28}]},{rng:mulberry32(5)}); return B; };
    // --- シナリオA: ターン途中(戦闘中)に混乱 ---
    { const B=mk(); const E=B.alive('E')[0], A=B.alive('A')[0], sk=A.kit.s1;
      B.startTurn(); E.maxHp=E.hp=1e9;
      const d0=B.calcDamage(A,E,sk,10,{}).dmg; E.hp=Math.floor(E.maxHp*E.thr[0])-5; B.checkStagger(E,A);
      const d1=B.calcDamage(A,E,sk,10,{}).dmg; chk(Math.abs(d1/d0-2)<.02, `倍率 ${d1}/${d0}`);
      out.push(`A: dmg ratio=${(d1/d0).toFixed(3)} thrIdx=${E.thrIdx} (3閾値のうち跨いだ分を消費)`);
      chk(E.stag===2,'A stag=2'); B.resolve(); chk(E.stag===1,'A T1end stag=1 got '+E.stag);
      B.startTurn(); chk(E.slots.length===0,'A T2 slots=0'); B.resolve(); chk(E.stag===0,'A T2end recovered stag='+E.stag);
      B.startTurn(); chk(E.slots.length>0,'A T3 slots>0'); out.push('A: T1後 stag=1 → T2後 0 → T3は行動可 ✔'); }
    // --- シナリオB: 終了時DoT(燃焼)で混乱 → 次のターンだけ ---
    { const B=mk(); const E=B.alive('E')[0];
      B.startTurn(); E.maxHp=E.hp=1e9; E.hp=Math.floor(E.maxHp*E.thr[0])+2; B.addStatus(E,'burn',9,3,true);
      B.ev=[]; B.endTurn(); chk(B.ev.some(e=>e.t==='stagger'&&e.u===E.id),'B burnで混乱'); 
      out.push(`B: burn後 stag=${E.stag}(期待1)`); chk(E.stag===1,'B stag after burn-endTurn='+E.stag);
      B.startTurn(); chk(E.slots.length===0,'B T2 slots=0'); B.endTurn(); chk(E.stag===0,'B T2end recovered');
      B.startTurn(); chk(E.slots.length>0,'B T3 slots>0'); }
    // --- シナリオC: 一度に複数閾値を跨いでも、回復直後に連続混乱しない ---
    { const B=mk(); const E=B.alive('E')[0], A=B.alive('A')[0];
      B.startTurn(); E.maxHp=E.hp=1e9; E.hp=Math.floor(E.maxHp*.10); B.checkStagger(E,A);
      chk(E.thrIdx===E.thr.length,'C 全閾値消費 thrIdx='+E.thrIdx+'/'+E.thr.length); chk(E.stag===2,'C stag');
      B.endTurn(); B.startTurn(); B.endTurn(); chk(E.stag===0,'C recovered');
      B.startTurn(); const n0=B.stat.stag; B.dealRaw(E,1,A,{}); chk(B.stat.stag===n0,'C 回復直後に再混乱しない'); }
    // --- シナリオD: DoTも2倍 ---
    { const B=mk(); const E=B.alive('E')[0]; B.startTurn(); E.maxHp=E.hp=1e9; E.stag=2; const h0=E.hp; B.dealRaw(E,100,null,{k:'burn'}); chk(h0-E.hp===200,'D dot x2 '+(h0-E.hp)); E.stag=0; const h1=E.hp; B.dealRaw(E,100,null,{k:'burn'}); chk(h1-E.hp===100,'D dot x1'); }
    // --- 熟練度の上限 ---
    { const B=mk(); const A=B.alive('A')[0]; A.mast={s1:1000}; const sk=A.kit.s1; const E=B.alive('E')[0];
      chk(B.mastPow(A,sk)===3,'mastPow cap '+B.mastPow(A,sk)); A.mast={s1:10}; chk(B.mastPow(A,sk)===2,'mastPow 10→2');
      A.mast={}; const d0=B.calcDamage(A,E,sk,10,{mk:'s1'}).dmg; A.mast={s1:1000}; const d1=B.calcDamage(A,E,sk,10,{mk:'s1'}).dmg; A.mast={s1:50}; const d2=B.calcDamage(A,E,sk,10,{mk:'s1'}).dmg;
      chk(Math.abs(d1/d0-1.5)<.02,'mast dmg cap '+(d1/d0).toFixed(3)); chk(d1===d2,'mast 50==1000');
      out.push(`熟練度: 1000pt → ダメージ×${(d1/d0).toFixed(2)} / 合戦威力+${B.mastPow({...A,mast:{s1:1000}},sk)}`); }
    out.push(ok?'ALL OK':'FAILED'); return out;
  });
  console.log(r.join('\n')); console.log('errors',errs); await b.close();
})();
