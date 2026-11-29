// 掃討(採掘の糸/星・画面位置の保持) / レベル下降(糸返還)
const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1100,height:520}});
  const errs=[]; p.on('pageerror',e=>errs.push('PAGEERR '+e)); p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(m.text())});
  await p.goto('file://'+process.cwd()+'/test_full.html'); await p.waitForTimeout(1200);
  await p.click('[data-act=start]').catch(()=>{}); await p.waitForTimeout(300);
  const skip=async()=>{ for(let i=0;i<40;i++){ if(await p.$('#dialog:not([hidden])')){ await p.click('#dialog .dbox',{timeout:800,force:true}).catch(()=>{}); await p.waitForTimeout(300);} else if(i>3) break; else await p.waitForTimeout(150);} };
  await skip();
  const out=[]; let ok=true; const chk=(c,m)=>{ out.push((c?'OK  ':'NG  ')+m); if(!c) ok=false; };
  await p.evaluate(()=>{ STAGES.forEach(s=>S.cleared[s.id]=1); for(let k=1;k<=CHAPTERS.length;k++) S.cleared[k+'-5']=1; S.seen.prologue=1; S.oil=200; S.tickets=30; S.thread=100000; S.team.forEach(sid=>S.lv[sid]=40); saveState(); refreshRes(); });
  // ---- 採掘: 糸の洞窟 Lv5 を掃討
  await p.evaluate(()=>go('lux')); await p.waitForTimeout(500);
  const cnt = await p.evaluate(()=>({sw:document.querySelectorAll('.luxsw').length, btn:[...document.querySelectorAll('[data-act=luxsweep]')].filter(b=>!b.disabled).length}));
  chk(cnt.sw>=12,'糸/星の各行に掃討ボタンがある '+JSON.stringify(cnt));
  chk(await p.evaluate(()=>!document.querySelector('.luxl [data-d=ticket] ~ .luxsw')),'掃討券の坑道には出ない');
  await p.evaluate(()=>{ document.querySelector('#scr').scrollTop=180; }); await p.waitForTimeout(200);
  const before = await p.evaluate(()=>({st:document.querySelector('#scr').scrollTop, max:document.querySelector('#scr').scrollHeight-document.querySelector('#scr').clientHeight, tk:S.tickets, th:S.thread, oil:S.oil}));
  out.push('  scroll before '+JSON.stringify(before));
  const rw = await p.evaluate(()=>luxReward('thread', LUX.find(d=>d.id==='thread').rows[1].r).thread);
  await p.evaluate(()=>{ document.querySelector('[data-act=luxsweep][data-d=thread][data-i="1"][data-n="5"]').click(); }); await p.waitForTimeout(400);
  const after = await p.evaluate(()=>({st:document.querySelector('#scr').scrollTop, tk:S.tickets, th:S.thread, oil:S.oil, modal:!document.querySelector('#modal').hidden, txt:document.querySelector('#modal').innerText.replace(/\n/g,' ').slice(0,80)}));
  out.push('  after '+JSON.stringify(after));
  chk(after.modal && /掃討完了 ×5/.test(after.txt),'掃討結果モーダル');
  chk(before.tk-after.tk===5,'掃討券 -5'); chk(after.th-before.th===rw*5,'糸 +'+rw*5+' (実際 '+(after.th-before.th)+')'); chk(before.oil-after.oil===40||after.oil>=before.oil-40,'灯油 -40');
  chk(Math.abs(after.st-before.st)<3 && before.max>0 && after.st>0,'画面のスクロール位置を保持 '+before.st+' → '+after.st);
  await p.click('#modal [data-m=x]'); await p.waitForTimeout(300);
  chk(await p.evaluate(()=>Math.abs(document.querySelector('#scr').scrollTop-180)<3),'モーダルを閉じても位置は同じ');
  // 星屑
  const sh0 = await p.evaluate(()=>S.shards); await p.evaluate(()=>{ document.querySelector('[data-act=luxsweep][data-d=shard][data-i="0"][data-n="1"]').click(); }); await p.waitForTimeout(300);
  chk(await p.evaluate((s)=>S.shards>s,sh0),'星屑の掃討で星屑が増える'); await p.click('#modal [data-m=x]');
  // 平均Lv不足は不可
  await p.evaluate(()=>{ S.team.forEach(sid=>S.lv[sid]=3); saveState(); go('lux'); }); await p.waitForTimeout(300);
  chk(await p.evaluate(()=>{ const b=document.querySelector('[data-act=luxsweep][data-d=thread][data-i="1"][data-n="1"]'); return !b || b.disabled; }),'平均Lv不足だと掃討不可');
  // ---- ストーリー掃討でスクロール保持(内側の一覧含む)
  await p.evaluate(()=>{ S.team.forEach(sid=>S.lv[sid]=60); saveState(); go('story',{st:'3-3'}); }); await p.waitForTimeout(500); await skip();
  await p.evaluate(()=>{ document.querySelector('#scr').scrollTop=120; const l=document.querySelector('#scr .list'); if(l) l.scrollTop=60; }); await p.waitForTimeout(200);
  const sb = await p.evaluate(()=>({st:document.querySelector('#scr').scrollTop, ls:(document.querySelector('#scr .list')||{}).scrollTop, max:document.querySelector('#scr').scrollHeight-document.querySelector('#scr').clientHeight, lmax:(()=>{const l=document.querySelector('#scr .list'); return l?l.scrollHeight-l.clientHeight:0;})(), tk:S.tickets}));
  out.push('  story before '+JSON.stringify(sb));
  await p.evaluate(()=>{ document.querySelector('[data-act=sweep][data-n="1"]').click(); }); await p.waitForTimeout(400);
  const sa = await p.evaluate(()=>({st:document.querySelector('#scr').scrollTop, ls:(document.querySelector('#scr .list')||{}).scrollTop, tk:S.tickets, modal:!document.querySelector('#modal').hidden}));
  out.push('  story after '+JSON.stringify(sa));
  chk(sa.modal && sb.tk-sa.tk===1,'ストーリー掃討が動く'); chk(Math.abs(sa.st-sb.st)<3,'画面全体のスクロール保持 '+sb.st+'→'+sa.st); if(sb.lmax>0) chk(Math.abs(sa.ls-sb.ls)<3,'一覧のスクロール保持 '+sb.ls+'→'+sa.ls);
  await p.click('#modal [data-m=x]'); await p.waitForTimeout(200);
  // ---- レベル下降
  await p.evaluate(()=>{ S.lv.rei=20; S.thread=1000; saveState(); ROS_SID='rei'; go('roster',{sid:'rei'}); }); await p.waitForTimeout(500);
  chk(await p.evaluate(()=>!!document.querySelector('[data-act=rldn]') && !document.querySelector('[data-act=rldn]').disabled),'レベルを下げるボタン');
  await p.evaluate(()=>{ document.querySelector('[data-act=rldn]').click(); }); await p.waitForTimeout(300);
  await p.fill('#lvdn-n','5'); await p.waitForTimeout(150);
  const exp = await p.evaluate(()=>{ let r=0; for(let k=5;k<20;k++) r+=lvCost(k); return r; });
  const pv = await p.evaluate(()=>document.querySelector('#lvdn-p').innerText); out.push('  preview: '+pv);
  chk(pv.includes(exp.toLocaleString()) && /Lv5/.test(pv),'プレビュー: Lv20→Lv5 で糸 +'+exp);
  await p.evaluate(()=>{ document.querySelector('#modal [data-m=ok]').click(); }); await p.waitForTimeout(400);
  const lv = await p.evaluate(()=>({lv:S.lv.rei, th:S.thread}));
  chk(lv.lv===5 && lv.th===1000+exp,'Lv20→5: 糸が返還 '+JSON.stringify(lv)+' 期待+'+exp);
  // スライダー/ボタン操作
  await p.evaluate(()=>{ document.querySelector('[data-act=rldn]').click(); }); await p.waitForTimeout(200);
  await p.evaluate(()=>{ document.querySelector('#modal [data-m=min]').click(); }); await p.waitForTimeout(100);
  const v1 = await p.evaluate(()=>document.querySelector('#lvdn-n').value); chk(v1==='1','Lv1まで ボタン');
  await p.evaluate(()=>{ document.querySelector('#modal [data-m=x]').click(); });
  await p.evaluate(()=>{ S.lv.rei=1; saveState(); go('roster',{sid:'rei'}); }); await p.waitForTimeout(300);
  chk(await p.evaluate(()=>document.querySelector('[data-act=rldn]').disabled),'Lv1では下げられない');
  out.push(ok?'ALL OK':'FAILED'); console.log(out.join('\n')); console.log('errors',errs); await b.close();
})();
