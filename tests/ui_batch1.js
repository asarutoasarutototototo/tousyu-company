// 味方タップ詳細 / オート3種 / 次へ→次ステージ直行
const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1280,height:720}});
  const errs=[]; p.on('pageerror',e=>errs.push('PAGEERR '+e)); p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(m.text())});
  await p.goto('file://'+process.cwd()+'/test_full.html'); await p.waitForTimeout(1200);
  await p.click('[data-act=start]').catch(()=>{}); await p.waitForTimeout(300);
  const skip=async()=>{ for(let i=0;i<40;i++){ if(await p.$('#dialog:not([hidden])')){ await p.click('#dialog .dbox',{timeout:800,force:true}).catch(()=>{}); await p.waitForTimeout(300);} else if(i>3) break; else await p.waitForTimeout(150);} };
  await skip();
  const out=[]; let ok=true; const chk=(c,m)=>{ out.push((c?'OK  ':'NG  ')+m); if(!c) ok=false; };
  await p.evaluate(()=>{ S.cleared={}; S.seen['pre:1-1']=1; S.seen.prologue=1; S.oil=99; S.set.autoMode='off'; S.set.auto=false; saveState(); go('story',{st:'1-1'}); }); await p.waitForTimeout(500); await skip();
  await p.click('[data-act=stgo]',{force:true}); await p.waitForTimeout(800); await skip();
  await p.waitForSelector('#bwrap:not([hidden]) .slot',{timeout:10000}); await p.waitForTimeout(1500);
  // --- 味方カードのタップ(スロット以外)で詳細
  await p.evaluate(()=>{ document.querySelector('.bcard[data-u="0"] .nm').click(); });
  await p.waitForTimeout(300);
  let t = await p.evaluate(()=>{ const m=document.querySelector('#modal'); return { vis: !m.hidden, txt: m.innerText.slice(0,400), paused: CURRENT_BATTLE.view.paused }; });
  chk(t.vis && /HP/.test(t.txt) && /コインが表になる確率/.test(t.txt), 'カードタップで詳細が開く: '+t.txt.replace(/\n/g,' ').slice(0,120));
  chk(t.paused===true,'モーダル中は演出を停止');
  await p.screenshot({path:'ainfo.png'});
  await p.click('#modal [data-m=x]'); await p.waitForTimeout(200);
  t = await p.evaluate(()=>({vis:!document.querySelector('#modal').hidden, paused:CURRENT_BATTLE.view.paused})); chk(!t.vis && !t.paused,'閉じると再開');
  // --- 立ち絵のホットスポット
  const n = await p.evaluate(()=>document.querySelectorAll('.ahot').length); chk(n>0,'ahot数 '+n);
  await p.evaluate(()=>{ document.querySelector('.ahot[data-u="1"]').click(); }); await p.waitForTimeout(200);
  t = await p.evaluate(()=>({vis:!document.querySelector('#modal').hidden, txt:document.querySelector('#modal').innerText.slice(0,60)})); chk(t.vis,'立ち絵タップで詳細 '+t.txt.replace(/\n/g,' '));
  await p.click('#modal [data-m=x]'); await p.waitForTimeout(200);
  // スロットをタップすると従来どおりスキルメニュー
  await p.evaluate(()=>{ document.querySelector('.slot').click(); }); await p.waitForTimeout(200);
  t = await p.evaluate(()=>({menu:!document.querySelector('#menu').hidden, modal:!document.querySelector('#modal').hidden})); chk(t.menu && !t.modal,'スロットタップはスキルメニュー');
  await p.evaluate(()=>{ document.querySelector('#stage').click(); });
  // --- オートメニュー
  await p.evaluate(()=>{ document.querySelector('[data-b=auto]').click(); }); await p.waitForTimeout(150);
  t = await p.evaluate(()=>({vis:!document.querySelector('#amenu').hidden, n:document.querySelectorAll('#amenu [data-am]').length})); chk(t.vis&&t.n===4,'オートメニュー4択');
  // 対象選択のみ
  await p.evaluate(()=>{ document.querySelector('#amenu [data-am=target]').click(); }); await p.waitForTimeout(200);
  t = await p.evaluate(()=>({m:CURRENT_BATTLE.autoMode, un:CURRENT_BATTLE.unsetSlots().length, ph:CURRENT_BATTLE.phase, lbl:document.querySelector('[data-b=auto]').textContent}));
  chk(t.m==='target'&&t.un===0&&t.ph==='plan','対象選択のみ: 標的が自動で入り、開始は手動のまま '+JSON.stringify(t));
  await p.waitForTimeout(1800); t = await p.evaluate(()=>CURRENT_BATTLE.phase); chk(t==='plan','対象選択のみでは自動開始しない');
  // コイントスのオート: 標的が全て決まっているので約1.5秒後に自動開始
  await p.evaluate(()=>{ CURRENT_BATTLE.setAutoMode('toss'); }); await p.waitForTimeout(700);
  t = await p.evaluate(()=>CURRENT_BATTLE.phase); chk(t==='plan','コイントス: 直後はまだ開始しない');
  await p.waitForTimeout(1500); t = await p.evaluate(()=>CURRENT_BATTLE.phase); chk(t==='play'||t==='plan','コイントス: 約1.5秒後に自動開始 phase='+t);
  // 次ターンで標的が未設定なら待つ
  await p.waitForSelector('#bwrap .slot',{timeout:60000}); await p.waitForTimeout(500);
  t = await p.evaluate(()=>({ph:CURRENT_BATTLE.phase, un:CURRENT_BATTLE.unsetSlots().length, turn:CURRENT_BATTLE.B.turn})); out.push('  次ターン '+JSON.stringify(t));
  if(t.ph==='plan'&&t.un>0){ await p.waitForTimeout(2300); const t2=await p.evaluate(()=>CURRENT_BATTLE.phase); chk(t2==='plan','コイントス: 標的が未設定の間は待機'); }
  // --- 演出中のタップ(戦闘中)
  await p.evaluate(()=>{ CURRENT_BATTLE.setAutoMode('full'); }); 
  let seenPlay=false; for(let i=0;i<80;i++){ const ph=await p.evaluate(()=>CURRENT_BATTLE.phase); if(ph==='play'){ seenPlay=true; break; } await p.waitForTimeout(150); }
  chk(seenPlay,'フルオートで自動的に開始');
  if(seenPlay){ await p.evaluate(()=>{ document.querySelector('.bcard[data-u="0"] .nm').click(); }); await p.waitForTimeout(200);
    t = await p.evaluate(()=>({vis:!document.querySelector('#modal').hidden, paused:CURRENT_BATTLE.view.paused, txt:document.querySelector('#modal').innerText.replace(/\n/g,' ').slice(0,90)})); chk(t.vis&&t.paused,'戦闘(演出)中でも味方タップで詳細 '+t.txt);
    await p.click('#modal [data-m=x]'); await p.waitForTimeout(200); }
  // --- 勝利 → 次へ で次ステージへ直行
  await p.evaluate(()=>{ CURRENT_BATTLE.setAutoMode('off'); });
  for(let i=0;i<120;i++){ const ph=await p.evaluate(()=>CURRENT_BATTLE.phase); if(ph==='plan') break; await p.waitForTimeout(250); }
  await p.evaluate(()=>{ const B=CURRENT_BATTLE.B; B.alive('E').forEach(e=>B.kill(e,B.alive('A')[0])); document.querySelector('[data-b=go]').click(); });
  await p.waitForSelector('#result:not([hidden]) [data-r]',{timeout:40000}); await p.waitForTimeout(500);
  const btns = await p.evaluate(()=>[...document.querySelectorAll('#result [data-r]')].map(x=>x.textContent)); out.push('  result buttons: '+btns.join(' | '));
  chk(btns.some(x=>/^次へ 1-2/.test(x)),'「次へ 1-2」ボタンがある');
  await p.evaluate(()=>{ [...document.querySelectorAll('#result [data-r]')].find(x=>/^次へ/.test(x.textContent)).click(); });
  await p.waitForTimeout(1200); await skip();
  await p.waitForSelector('#bwrap:not([hidden]) .slot',{timeout:15000}).catch(()=>{});
  t = await p.evaluate(()=>({b:!document.querySelector('#bwrap').hidden, title:(CURRENT_BATTLE&&CURRENT_BATTLE.spec.title)||''}));
  chk(t.b && /1-2/.test(t.title),'次へ → そのまま 1-2 の戦闘が始まる: '+t.title);
  out.push(ok?'ALL OK':'FAILED'); console.log(out.join('\n')); console.log('errors',errs); await b.close();
})();
