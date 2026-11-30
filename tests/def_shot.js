// 回避・防御・反撃のUI確認: node ../tests/def_shot.js [w] [h]  → def_plan.png / def_play*.png
const { chromium } = require('playwright');
(async()=>{
  const W=+(process.argv[2]||1280), H=+(process.argv[3]||720);
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:W,height:H}});
  const errs=[]; p.on('pageerror',e=>errs.push('PAGEERR '+e)); p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(m.text())});
  await p.goto('file://'+process.cwd()+'/test_full.html'); await p.waitForTimeout(1200);
  await p.click('[data-act=start]').catch(()=>{}); await p.waitForTimeout(300);
  const skip=async()=>{ for(let i=0;i<40;i++){ if(await p.$('#dialog:not([hidden])')){ await p.click('#dialog .dbox',{timeout:800,force:true}).catch(()=>{}); await p.waitForTimeout(300);} else if(i>3) break; else await p.waitForTimeout(150);} };
  await skip();
  await p.evaluate(()=>{ S.cleared['1-1']=1; S.seen['pre:1-1']=1; S.oil=99; S.set.autoMode='off'; S.set.auto=false; saveState(); go('story',{st:'1-2'}); }); await p.waitForTimeout(500); await skip();
  await p.click('[data-act=stgo]',{force:true}).catch(e=>console.log('stgo?',String(e).slice(0,80))); await p.waitForTimeout(800); await skip();
  await p.waitForSelector('#bwrap:not([hidden]) .slot',{timeout:10000}); await p.waitForTimeout(1800);
  const info = await p.evaluate(()=>{ const ui=CURRENT_BATTLE, B=ui.B; const out=[];
    for(const u of B.alive('A')){ const s=u.slots[0]; const d=(u.kit&&u.kit.def)||null; out.push(u.id+':'+u.name+' def='+(d?d.kind:'-')); }
    return out; });
  console.log(info.join(' | '));
  // 防御スキルを割り当て
  await p.evaluate(()=>{ const ui=CURRENT_BATTLE, B=ui.B; for(const u of B.alive('A')){ const s=u.slots[0]; B.setSkill(u, s.i, 'def'); } ui.refreshSlots&&ui.refreshSlots(); ui.renderArrows&&ui.renderArrows(); });
  await p.waitForTimeout(500);
  await p.screenshot({path:'def_plan.png'});
  // 回避/反撃の対象: 敵スキルを指定
  const r = await p.evaluate(()=>{ const ui=CURRENT_BATTLE, B=ui.B; return B.alive('A').map(u=>u.slots.map(s=>s.skill.kind+':'+(s.target?'T':'-')+(s.dtarget?'D':'-')).join(',')).join(' | '); });
  console.log('slots', r);
  // 戦闘開始
  await p.evaluate(()=>{ CURRENT_BATTLE.startTurn(true); });
  for(let i=0;i<8;i++){ await p.waitForTimeout(900); await p.screenshot({path:`def_play${i}.png`}); }
  console.log('errors',errs); await b.close();
})();
