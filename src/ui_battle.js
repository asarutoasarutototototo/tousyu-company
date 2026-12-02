'use strict';
/* ============================================================
   LAMPWARDEN COMPANY — ui_battle.js
   戦闘HUD・計画フェーズ(スキル選択/ターゲット指定/矢印/勝率)・リザルト
   ============================================================ */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function posIn(el, root) { let x = 0, y = 0, e = el; while (e && e !== root) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; }
const KEYN = { s1: 'S1', s2: 'S2', s3: 'S3', def: 'DEF', ego: 'EGO' };
function coinsHtml(n) { let s = ''; for (let i = 0; i < n; i++) s += '<i></i>'; return s; }
function kindName(sk) { return sk.kind === 'guard' ? '防御' : sk.kind === 'evade' ? '回避' : sk.kind === 'counter' ? '反撃' : (sk.ego ? 'E.G.O' : '攻撃') + (sk.aoe === 'all' ? '・全体' : sk.aoe ? '・' + sk.aoe + '体' : ''); }
function skillLine(sk, r, cp) { return `威力${r ? r[0] + '〜' + r[1] : sk.base} コイン+${cp != null ? cp : sk.cp} ×${sk.nC}`; }   /* cp: レベル成長込みのコイン威力(cpOf) */
const TYN = { slash: '斬', pierce: '突', blunt: '打' };
function rtBadges(u) { return ['slash', 'pierce', 'blunt'].map(t => { const m = (u.rt && u.rt[t]) || 1; return `<i class="rt ${m >= 2 ? 'w' : m < 1 ? 's' : ''}" title="${TYN[t]}撃への耐性 ${rtName(m)}">${TYN[t]}${m >= 2 ? '×2' : m < 1 ? '×½' : '×1'}</i>`; }).join(''); }

function rngHtml(p) { const r = p.rng; if (!r) return ''; return `<span class="rng">自 ${r.a[0]}〜${r.a[1]}${r.b ? ` / 敵 ${r.b[0]}〜${r.b[1]}` : ''}<br>${TYN[r.ty]}耐性 <b style="color:${r.rt >= 2 ? '#7ee08a' : r.rt < 1 ? '#ff8a7a' : '#fff'}">${rtName(r.rt)}</b></span>`; }
const WHY_SHORT = { '速度負け': '遅い', '同速は奪えない': '同速', '先に動く味方が合戦中': '先行', '味方が先に合戦': '奪われ', '相手は交戦済み': '交戦済', '相手が行動不能': '不能', '相手スキルが中断': '中断', '標的なし': '標的なし' };
const whyShort = w => WHY_SHORT[w] || '直接攻撃';
class BattleUI {
  constructor(spec, ctx) {
    this.spec = spec; this.ctx = ctx; this.view = null; this.B = null; this.phase = 'init'; this.sel = null; this.autoMode = S.set.autoMode || (S.set.auto ? 'full' : 'off'); this.auto = this.autoMode !== 'off'; this.go = null; this.alive = true; this.lastRes = {}; this.cache = {};
  }
  build() {
    const wrap = $('#bwrap'); wrap.hidden = false;
    wrap.innerHTML = `<div id="stage"><canvas id="bcv"></canvas><div class="hud" id="hud">
      <div class="hud-top"><div class="turn"><small>TURN</small><span id="turnN">1</span></div><div class="stg">${esc(this.spec.title || '')}</div></div>
      <div class="hud-btns"><button class="btn sm" data-b="info">敵情報</button><button class="btn sm" data-b="log">ログ</button><button class="btn sm" data-b="spd">×1</button><button class="btn sm" data-b="auto">AUTO</button><button class="btn sm" data-b="snd">♪</button><button class="btn sm red" data-b="quit">撤退</button></div>
      <div id="ahots"></div><div class="intents" id="intents"></div><div id="hotspots"></div><svg class="arrows" id="arrows"></svg><svg class="arrows" id="dragsvg"></svg><div id="wrbub" hidden></div><div class="menu amenu" id="amenu" hidden></div>
      <div class="cards" id="cards"></div>
      <div class="side" id="side"><div class="resbar" id="resbar"></div><div class="hint2" id="hint"><b>スロットを敵スキルへドラッグ</b>して標的を指定<br><b>自分の速度 &gt; 敵スキルの速度</b>なら、他と合戦中の敵スキルも<b>奪取</b>できます<br>敵本体へドラッグで直接攻撃 / タップでスキル変更<br><b>回避・反撃</b>は自分を狙う敵スキルへドラッグで指定(省略可) / <b>防御</b>はバリア<br>回避・防御・反撃は<b>合戦しません</b></div><button class="btn pri startbtn" data-b="go"><span>戦闘開始</span><em id="unsetn"></em></button></div>
      <div class="menu" id="menu" hidden></div></div><div id="result" hidden></div></div>`;
    this.stage = $('#stage'); this.hud = $('#hud');
    this.view = new BattleView($('#bcv'));
    const sp = buildBattle(this.spec.battle, {}); sp.manual = true; this.B = sp; this.view.setup(sp, this.spec.theme || 'station');
    this.view.spd = S.set.spd || 1;
    this.fit(); this.buildCards(); this.renderAllyHots(); this.updateBtns();
    this.onAutoReset = () => { if (this.autoMode === 'toss') this.armAuto(); }; this.stage.addEventListener('pointerdown', this.onAutoReset); this.stage.addEventListener('pointerup', this.onAutoReset);
    this.onClick = e => this.click(e); this.stage.addEventListener('click', this.onClick); this.bindDrag();
    this.onHi = e => this.hoverHi(e); this.stage.addEventListener('mouseover', this.onHi);
    this.onResize = () => { this.fit(); this.view.fit(); if (this.phase === 'plan') this.renderArrows(); }; window.addEventListener('resize', this.onResize);
    this.onKey = e => { if (this.phase === 'plan' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.startTurn(); } if (e.key === 'Escape') this.closeMenu(); }; window.addEventListener('keydown', this.onKey);
    this.tickId = requestAnimationFrame(() => this.tick());
  }
  fit() {
    const w = $('#bwrap').clientWidth, h = $('#bwrap').clientHeight, st = this.stage.style;
    this.rot = h > w * 1.15;
    if (this.rot) { // 縦持ち: ステージを90°回して画面を使い切る
      const s = Math.min(h / 1280, w / 720); this.scale = s; st.left = '0px'; st.top = '0px';
      st.transform = `translate(${(w + 720 * s) / 2}px,${(h - 1280 * s) / 2}px) rotate(90deg) scale(${s})`;
    } else {
      const s = Math.min(w / 1280, h / 720); this.scale = s; st.transform = `scale(${s})`; st.left = ((w - 1280 * s) / 2) + 'px'; st.top = ((h - 720 * s) / 2) + 'px';
    }
  }
  destroy() {
    this.alive = false; clearTimeout(this.autoT); if (this.view) this.view.stop(); cancelAnimationFrame(this.tickId);
    if (this.stage && this.onAutoReset) { this.stage.removeEventListener('pointerdown', this.onAutoReset); this.stage.removeEventListener('pointerup', this.onAutoReset); }
    this.unbindDrag(); if (this.stage) { this.stage.removeEventListener('click', this.onClick); this.stage.removeEventListener('mouseover', this.onHi); } window.removeEventListener('resize', this.onResize); window.removeEventListener('keydown', this.onKey);
    const w = $('#bwrap'); w.hidden = true; w.innerHTML = '';
    $('#scr').hidden = false; $('#topbar').hidden = false; $('#bgc').style.visibility = 'visible'; CURRENT_BATTLE = null;
  }
  /* ---------- カード ---------- */
  buildCards() {
    const cards = $('#cards'); cards.innerHTML = ''; this.prevHp = {};
    this.B.side('A').forEach((u, idx) => {
      const sc = SIN[u.sinc], el = document.createElement('div'); el.className = 'bcard'; el.dataset.u = u.id; el.style.setProperty('--sin', sc.c); el.style.setProperty('--sind', sc.d); el.style.setProperty('--i', idx);
      el.innerHTML = `<div class="rail"></div><div class="top"><div class="ptw"><canvas class="pt" width="120" height="120"></canvas><span class="sinb">${sc.n}</span></div><div class="info"><div class="nm"><b>${esc(u.name)}</b><span class="lv">Lv${u.lv}</span></div><div class="rtb">${rtBadges(u)}</div>
        <div class="bar hp"><i class="g"></i><i class="f"></i><i class="b"></i><i class="z"></i><span class="tls"></span><span class="hpn"></span></div>
        <div class="hpsub"><span class="tgt"></span></div>
        <div class="bar sp"><i></i><span class="spn"></span></div></div></div>
        <div class="stl"></div><div class="slots"></div>`;
      cards.appendChild(el);
      const cv = $('canvas.pt', el), pc = portrait(u.look, u.key, 120, 120, 'face'); cv.getContext('2d').drawImage(pc, 0, 0);
      this.prevHp[u.id] = u.hp;
    });
    $('#resbar').innerHTML = SIN_KEYS.map(k => `<div class="gem" data-k="${k}" style="--sin:${SIN[k].c}"><small>${SIN[k].n}</small><b>0</b></div>`).join('');
  }
  tick() {
    if (!this.alive) return; const v = this.view, B = this.B;
    const md = this.mdEl || (this.mdEl = $('#modal')); v.paused = !!md && !md.hidden; // 情報ウィンドウを開いている間は演出を止める
    if (v.slow && !(this.pend && this.pend.drag)) v.slow = 0; // ドラッグが終わっているのに描画の間引きが残らないように
    $('#turnN').textContent = (B.turn || 1) + (B.turnLimit ? '/' + B.turnLimit : '');
    B.side('A').forEach(u => {
      const el = $(`.bcard[data-u="${u.id}"]`); if (!el) return; const vu = v.vus[u.id], d = vu.d; if (!d) return;
      const hp = Math.round(vu.hpv), ti = d.ti | 0, bar = Math.round(vu.barv || 0), key = hp + '|' + bar + '|' + Math.round(vu.spv) + '|' + d.stag + '|' + d.panic + '|' + d.alive + '|' + ti + '|' + d.st.map(s => s.join('.')).join();
      if (hp < (this.prevHp[u.id] || 0) - 0) { el.classList.remove('hurt'); void el.offsetWidth; el.classList.add('hurt'); }
      this.prevHp[u.id] = hp;
      if (this.cache[u.id] === key && Math.abs(vu.hpg - vu.hpv) < .5) return; this.cache[u.id] = key;
      $('.bar.hp i.f', el).style.width = (100 * clamp(vu.hpv / u.maxHp, 0, 1)) + '%'; $('.bar.hp i.g', el).style.width = (100 * clamp(vu.hpg / u.maxHp, 0, 1)) + '%';
      const th = u.thr.filter((t, i) => i >= ti);
      $('.bar.hp i.b', el).style.width = (100 * clamp((vu.barv || 0) / u.maxHp, 0, 1)) + '%';
      $('.bar.hp i.z', el).style.width = th.length ? (th[0] * 100) + '%' : '0%';
      const tls = $('.tls', el), sig = th.join(','); if (tls.dataset.sig !== sig) { tls.dataset.sig = sig; tls.innerHTML = th.map(t => `<b style="left:${t * 100}%"></b>`).join(''); }
      el.classList.toggle('near', !!th.length && d.alive && !d.stag && vu.hpv / u.maxHp - th[0] < .12);
      $('.tgt', el).textContent = !d.alive ? '' : d.stag > 0 ? '混乱中' : th.length ? `混乱まで ${Math.max(0, Math.ceil(vu.hpv - th[0] * u.maxHp))}` : '混乱済み';
      { /* 精神力・状態に応じて、名札の顔を表情差分に切り替え */
        const spv = vu.spv, FC = IMGCH[u.look.img].FACE, pk = (...ks) => ks.find(k => FC[k]) || 'n', ex = !d.alive ? 'n' : d.panic > 0 ? pk('mad', 'shout') : d.stag > 0 ? pk('sad', 'closed') : spv <= -15 ? pk('void', 'think') : spv >= 25 ? pk('smile') : 'n';
        if (el.dataset.ex !== ex) { el.dataset.ex = ex; const c2 = $('canvas.pt', el), ctx = c2.getContext('2d'); ctx.clearRect(0, 0, c2.width, c2.height); ctx.drawImage(portrait(u.look, u.key, 120, 120, 'face', ex), 0, 0); }
      }
      const sp = vu.spv, sb = $('.bar.sp i', el); sb.className = sp < 0 ? 'neg' : ''; sb.style.left = sp >= 0 ? '50%' : (50 + sp / 45 * 50) + '%'; sb.style.width = (Math.abs(sp) / 45 * 50) + '%';
      $('.hpn', el).innerHTML = `<b>${hp}</b><small>/${u.maxHp}</small>${bar > 0 ? `<em class="barn">+${bar}</em>` : ''}`; $('.spn', el).textContent = `SP ${Math.round(vu.spv)}`;
      el.classList.toggle('dead', !d.alive); el.classList.toggle('stag', d.stag > 0 && d.alive); el.classList.toggle('pan', d.panic > 0 && d.alive); el.dataset.st = d.panic > 0 ? 'パニック' : '混乱';
      $('.stl', el).innerHTML = d.st.map(s => `<span class="stic" title="${ST[s[0]].n} ${s[1]}/${s[2]}" style="background:${ST[s[0]].c}">${ST[s[0]].g}</span>`).join('');
    });
    // 資源
    const R = v.R || this.B.res, rv = this.phase === 'plan' ? this.B.reserved() : {};
    SIN_KEYS.forEach(k => { const g = $(`.gem[data-k="${k}"]`); if (!g) return; const val = (R[k] || 0), shown = val - (rv[k] || 0); const b = $('b', g); if (b.textContent !== String(shown)) { b.textContent = shown; if ((this.lastRes[k] || 0) < val) { g.classList.remove('pop'); void g.offsetWidth; g.classList.add('pop'); } } this.lastRes[k] = val; g.style.opacity = shown > 0 ? 1 : .55; });
    this.dragFrame();
    this.tickId = requestAnimationFrame(() => this.tick());
  }
  updateBtns() {
    const b = $('[data-b="spd"]'); if (b) b.textContent = '×' + (S.set.spd || 1);
    const a = $('[data-b="auto"]'); if (a) { a.classList.toggle('on', this.auto); a.textContent = this.autoMode === 'toss' ? 'AUTO:コイン' : this.autoMode === 'target' ? 'AUTO:対象' : this.autoMode === 'full' ? 'AUTO:フル' : 'AUTO'; }
    const s = $('[data-b="snd"]'); if (s) s.textContent = SFX.muted ? '🔇' : '♪';
  }
  /* ---------- 計画フェーズ ---------- */
  renderPlan() {
    const B = this.B; this.phase = 'plan'; this.sel = null; this.closeMenu(); this.pred = B.predict(); this.wrc = new Map();
    $('#cards').classList.remove('low'); $('#side').classList.remove('hide');
    // スロット
    B.side('A').forEach(u => {
      const el = $(`.bcard[data-u="${u.id}"] .slots`); if (!el) return; el.innerHTML = '';
      if (!u.alive) return;
      u.slots.forEach(s => this.slotEl(u, s, el));
    });
    this.renderAllyHots(); this.renderIntents(); this.renderArrows(); this.refreshStart();
  }
  /* 味方の立ち絵の上に、タップで詳細を開くための透明な当たり判定を置く */
  renderAllyHots() {
    const root = $('#ahots'); if (!root || !this.view) return; root.innerHTML = '';
    this.B.side('A').forEach(u => {
      const vu = this.view.vus[u.id]; if (!vu || vu.pw == null) return;
      const h = document.createElement('div'); h.className = 'ahot'; h.dataset.u = u.id; h.title = u.name + '(タップで状態・ステータス)';
      h.style.cssText = `left:${vu.px - vu.pw / 2}px;top:${vu.py - vu.ph}px;width:${vu.pw}px;height:${vu.ph}px`; root.appendChild(h);
    });
  }
  showAlly(id) {
    const u = this.B.U(id); if (!u || typeof showAllyInfo !== 'function') return;
    SFX.play('ui'); if (this.phase === 'plan') { this.sel = null; this.closeMenu(); this.markSel(); this.renderArrows(); } this.closeAutoMenu();
    showAllyInfo(this.B, u, this.view);
  }
  slotEl(u, s, parent) {
    const sk = s.skill, sc = SIN[sk.sin], b = document.createElement('button'), atk = sk.kind === 'atk' || sk.ego;
    b.className = 'slot' + (sk.kind === 'guard' || sk.kind === 'evade' || sk.kind === 'counter' ? ' def' : '') + (sk.ego ? ' ego' : '') + (this.sel && this.sel.u === u.id && this.sel.i === s.i ? ' sel' : '') + (atk && !s.target ? ' unset' : '');
    b.dataset.u = u.id; b.dataset.i = s.i; b.style.setProperty('--sin', sc.c);
    b.title = (descSkill(sk) || kindName(sk)) + (atk ? '\n(敵スキル/敵本体へドラッグで標的指定)' : '');
    let to = '';
    if (atk) {
      if (!s.target) to = '<span class="to un">ドラッグ ⇢</span>';
      else {
        const tu = this.B.U(s.target.u), n = this.B.side('E').indexOf(tu) + 1, pr = this.pred && this.pred.get(s); let mk = s.target.s != null ? ' ⚔' : '', cl = '';
        if (pr && pr.k === 'steal') { mk = ' ⚔奪'; cl = ' stl'; } else if (pr && pr.k === 'pulled') { mk = ' ⚔引'; cl = ' pul'; } else if (pr && pr.k === 'one' && s.target.s != null) { mk = ' ✕' + whyShort(pr.why); cl = ' bad'; b.title += '\n※マッチ不成立: ' + (pr.why || '直接攻撃'); }
        to = `<span class="to${cl}">⇢ 敵${n}${mk}</span>`;
      }
    } else if (sk.kind === 'guard') {
      const br = this.B.barrierRange(u, sk); to = `<span class="to dfn">防壁 ${br[0]}〜${br[1]}</span>`; b.title += '\n' + DEF_RULE.guard;
    } else {
      const dt = s.dtarget && this.B.dtPending(s) ? s.dtarget : null;
      if (dt) { const tu = this.B.U(dt.u), n = this.B.side('E').indexOf(tu) + 1; to = `<span class="to dfn">⇢ 敵${n}に備え</span>`; }
      else to = '<span class="to dfn">⇢ 被弾待ち</span>';
      b.title += '\n' + DEF_RULE[sk.kind] + '\n(自分を狙う敵スキルへドラッグで、備える攻撃を指定できます)';
    }
    b.innerHTML = `<span class="spd">${s.spd}</span><span class="t"><span class="nm">${esc(sk.n)}</span><span class="cn">${coinsHtml(sk.nC)}<em>${TYN[sk.type] || ''} ${this.B.powerRange(u, sk).join('-')}</em></span></span>${s.key !== s.dealt ? '<span class="sw">変更</span>' : ''}${to}`;
    if (u.panic > 0) b.disabled = true;
    parent.appendChild(b); return b;
  }
  refreshSlots() { this.pred = this.B.predict(); this.B.side('A').forEach(u => { const el = $(`.bcard[data-u="${u.id}"] .slots`); if (!el || !u.alive) return; el.innerHTML = ''; u.slots.forEach(s => this.slotEl(u, s, el)); }); this.refreshStart(); }
  unsetSlots() { const out = []; this.B.alive('A').forEach(u => u.slots.forEach(s => { const sk = s.skill; if (sk && (sk.kind === 'atk' || sk.ego) && !s.target && u.panic <= 0) out.push({ u, s }); })); return out; }
  refreshStart() { const n = this.unsetSlots().length, e = $('#unsetn'); if (e) { e.textContent = n ? `未設定 ${n}` : '準備OK'; e.className = n ? 'warn' : 'ok'; } }
  enemyAnchor(vu) { const top = vu.py - vu.ph - 96; return { x: vu.px, y: clamp(top, 170, 480) }; }
  renderIntents() {
    const B = this.B, root = $('#intents'), hot = $('#hotspots'); root.innerHTML = ''; hot.innerHTML = '';
    B.alive('E').forEach(e => {
      const vu = this.view.vus[e.id], a = this.enemyAnchor(vu);
      const hs = document.createElement('div'); hs.className = 'hot'; hs.dataset.e = e.id; hs.title = '敵' + (B.side('E').indexOf(e) + 1) + ' (ドラッグで直接攻撃)'; hs.style.cssText = `left:${vu.px - vu.pw / 2}px;top:${vu.py - vu.ph}px;width:${vu.pw}px;height:${vu.ph}px`; hot.appendChild(hs);
      if (e.stag > 0 || !e.slots.length) return;
      const box = document.createElement('div'); box.className = 'itn'; box.style.left = a.x + 'px'; box.style.top = a.y + 'px'; box.insertAdjacentHTML('beforeend', `<div class="en">敵${B.side('E').indexOf(e) + 1} <span class="rtb">${rtBadges(e)}</span></div>`);
      e.slots.forEach(s => {
        if (s.canceled || !s.skill) return; const sc = SIN[s.skill.sin];
        const df = isDefSk(s.skill), pr = this.B.powerRange(e, s.skill);
        const c = document.createElement('button'); c.className = 'chip' + (df ? ' dfn' : ''); c.dataset.e = e.id; c.dataset.s = s.i; c.style.setProperty('--sin', sc.c);
        c.title = df ? `${s.skill.n} [${kindName(s.skill)}]  ${DEF_RULE[s.skill.kind] || ''}  ${descSkill(s.skill)}` : `${s.skill.n} [${TYN[s.skill.type] || ''}]  ${skillLine(s.skill, pr, this.B.cpOf(e, s.skill))}  ${descSkill(s.skill)}`;
        c.innerHTML = `<span class="spd">${s.spd}</span><span><span class="nm">${esc(s.skill.n)}</span><span class="cn">${coinsHtml(s.skill.nC)} <em>${df ? kindName(s.skill) : (TYN[s.skill.type] || '')}</em> ${df && s.skill.kind === 'guard' ? '防壁' + this.B.barrierRange(e, s.skill).join('-') : pr.join('-')}</span></span>`;
        box.appendChild(c);
      });
      root.appendChild(box);
    });
  }
  renderArrows() {
    const B = this.B, svg = $('#arrows'); if (!svg) return; let h = '<defs>';
    SIN_KEYS.concat(['e', 'c']).forEach(k => { const c = k === 'e' ? '#ff4d5e' : k === 'c' ? '#7ee0ff' : SIN[k].c; h += `<marker id="mk-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`; });
    h += '</defs>'; const st = this.stage;
    const sr = st.getBoundingClientRect(), ctr = el => { const p = this.rectOf(el, sr); return { x: p.x + p.w / 2, y: p.y + p.h / 2, t: p.y, b: p.y + p.h, l: p.x, r: p.x + p.w }; };
    // 敵→味方: 敵スキルのチップの下から、狙われている味方カードの上端まで。太い赤の破線+大きな矢じり+速度バッジ。
    // (奪われた敵スキルは元の矢印を薄くし、奪った味方スキルへ向ける)
    const pred = B.predict(); this.pred = pred;
    const eg = {}; // 狙われ先ごとにまとめる(同じ先への矢印は横にずらす)
    B.alive('E').forEach(e => e.slots.forEach(s => {
      if (!s.target || s.canceled || !s.skill || isDefSk(s.skill)) return; const ce = $(`.chip[data-e="${e.id}"][data-s="${s.i}"]`); if (!ce) return;
      const key = s.target.u + ':' + (s.target.s == null ? 'u' : s.target.s); (eg[key] = eg[key] || []).push({ e, s, ce });
    }));
    const hitSlots = [];
    Object.keys(eg).forEach(key => {
      const list = eg[key], f = list[0].s.target, cardEl = $(`.bcard[data-u="${f.u}"]`), slotEl = f.s != null ? $(`.slot[data-u="${f.u}"][data-i="${f.s}"]`) : null, tgt = slotEl || cardEl; if (!tgt || !cardEl) return;
      const tr = ctr(tgt), cr = ctr(cardEl), by = Math.min(tr.t, cr.t) - 6; if (slotEl) hitSlots.push([slotEl, list.length]);
      list.forEach((o, i) => {
        const c = ctr(o.ce), ax = c.x, ay = c.b, bx = tr.x + (i - (list.length - 1) / 2) * 24, pe = pred.get(o.s), sin = SIN[o.s.skill.sin].c;
        const moved = pe && pe.k === 'pulled' && pe.p && pe.p.u.isAlly && !(pe.p.u.id === o.s.target.u && pe.p.slot.i === o.s.target.s);
        const sel = this.sel && this.sel.u === o.s.target.u && this.sel.i === o.s.target.s;
        const d = `M${ax.toFixed(1)} ${ay.toFixed(1)} C${ax.toFixed(1)} ${(ay + 110).toFixed(1)} ${bx.toFixed(1)} ${(by - 16 - 110).toFixed(1)} ${bx.toFixed(1)} ${(by - 16).toFixed(1)}`;
        h += `<g class="earr${moved ? ' mv' : ''}" data-e="${o.e.id}" data-s="${o.s.i}" data-tu="${o.s.target.u}" data-ts="${o.s.target.s == null ? 'u' : o.s.target.s}"${sel ? ' data-sel="1"' : ''}>`
          + `<path class="eo" d="${d}" fill="none" stroke="rgba(0,0,0,.7)" stroke-width="8" stroke-linecap="round"/>`
          + `<path class="ec" d="${d}" fill="none" stroke="#ff4057" stroke-width="4" stroke-linecap="round" stroke-dasharray="${moved ? '3 8' : '13 7'}"/>`
          + `<polygon points="${bx.toFixed(1)},${by.toFixed(1)} ${(bx - 10).toFixed(1)},${(by - 17).toFixed(1)} ${(bx + 10).toFixed(1)},${(by - 17).toFixed(1)}" fill="#ff4057" stroke="rgba(0,0,0,.75)" stroke-width="2" stroke-linejoin="round"/>`
          + `<circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="5" fill="#ff4057" stroke="#fff" stroke-width="1.5"/>`
          + `<g transform="translate(${bx.toFixed(1)} ${(by - 30).toFixed(1)})"><rect x="-13" y="-10" width="26" height="19" fill="${sin}" stroke="#08060e" stroke-width="2"/><text x="0" y="5" text-anchor="middle" style="font:700 14px var(--f-num),sans-serif" fill="#0a0610">${o.s.spd}</text></g></g>`;
        if (moved) { const t2 = $(`.slot[data-u="${pe.p.u.id}"][data-i="${pe.p.slot.i}"]`); if (t2) { const b2 = ctr(t2), by2 = Math.min(b2.t, ctr($(`.bcard[data-u="${pe.p.u.id}"]`) || t2).t) - 6; h += `<path d="M${ax.toFixed(1)} ${ay.toFixed(1)} C${ax.toFixed(1)} ${(ay + 110).toFixed(1)} ${b2.x.toFixed(1)} ${(by2 - 126).toFixed(1)} ${b2.x.toFixed(1)} ${(by2 - 4).toFixed(1)}" fill="none" stroke="#7ee0ff" stroke-width="3.5" stroke-dasharray="3 6" stroke-linecap="round" opacity=".95" marker-end="url(#mk-c)" style="filter:drop-shadow(0 0 3px #000)"/>`; } }
      });
    });
    // 味方→敵
    B.alive('A').forEach(u => u.slots.forEach(s => {
      const sk = s.skill; if (!sk || !s.target || (sk.kind !== 'atk' && !sk.ego)) return;
      const se = $(`.slot[data-u="${u.id}"][data-i="${s.i}"]`); if (!se) return; const a = ctr(se);
      const tu = B.U(s.target.u); if (!tu || !tu.alive) return;
      let b, wr = null, tag = null; const vu = this.view.vus[tu.id];
      const pr = pred.get(s), pp = pr && pr.p && pr.k !== 'one' && pr.p.slot.skill ? pr.p : null;
      const ce = pp ? $(`.chip[data-e="${pp.u.id}"][data-s="${pp.slot.i}"]`) : null;
      if (ce) { const p = ctr(ce); b = { x: p.l, y: p.y, end: 1 }; wr = this.winRate(u, sk, pp.u, pp.slot.skill); tag = pr.k === 'steal' ? ['奪取', '#7ee0ff'] : pr.k === 'pulled' ? ['敵に引かれる', '#ffd479'] : null; }
      else { b = { x: vu.px, y: vu.py - vu.ph * .55 }; if (s.target.s != null && pr && pr.k === 'one' && pr.why) tag = ['✕ ' + pr.why, '#ff9a7a']; }
      const c = SIN[sk.sin].c, sel = this.sel && this.sel.u === u && this.sel.i === s.i;
      h += `<path d="M${a.x} ${a.t} C${a.x} ${a.t - 150} ${b.x - 50} ${b.y + 40} ${b.x} ${b.y}" fill="none" stroke="${c}" stroke-width="${sel ? 4.5 : 3}" opacity="${sel ? 1 : .85}" marker-end="url(#mk-${sk.sin})" style="filter:drop-shadow(0 0 4px ${c})"${tag && !ce ? ' stroke-dasharray="7 6"' : ''}/>`;
      if (wr != null) { const mx = (a.x + b.x) / 2 + 8, my = (a.t + b.y) / 2 - 24, col = wr >= .6 ? '#7ee08a' : wr >= .4 ? '#ffd479' : '#ff6b6b'; h += `<g transform="translate(${mx} ${my})"><rect x="-24" y="-13" width="48" height="22" fill="rgba(6,3,12,.92)" stroke="${col}" stroke-width="1.5"/><text class="wr" x="0" y="3" text-anchor="middle" fill="${col}">${Math.round(wr * 100)}%</text></g>`; }
      if (tag) { const tx = (a.x + b.x) / 2 + 8, ty = (a.t + b.y) / 2 - (wr != null ? 50 : 24), w = tag[0].length * 12 + 16; h += `<g transform="translate(${tx} ${ty})"><rect x="${-w / 2}" y="-11" width="${w}" height="20" fill="rgba(6,3,12,.92)" stroke="${tag[1]}" stroke-width="1.5"/><text class="wr" x="0" y="4" text-anchor="middle" fill="${tag[1]}" style="font-size:12px">${tag[0]}</text></g>`; }
    }));
    // 防御/回避 → 敵スキル(選択)
    B.alive('A').forEach(u => u.slots.forEach(s => {
      const sk = s.skill; if (!sk || !s.dtarget || (sk.kind === 'atk' || sk.ego)) return;
      const se = $(`.slot[data-u="${u.id}"][data-i="${s.i}"]`), ce = $(`.chip[data-e="${s.dtarget.u}"][data-s="${s.dtarget.s}"]`); if (!se || !ce) return;
      const a = ctr(se), p = ctr(ce), b = { x: p.l, y: p.y };
      h += `<path d="M${a.x} ${a.t} C${a.x} ${a.t - 150} ${b.x - 50} ${b.y + 40} ${b.x} ${b.y}" fill="none" stroke="#7ec8ff" stroke-width="3" stroke-dasharray="3 6" opacity=".9" marker-end="url(#mk-e)" style="filter:drop-shadow(0 0 4px #7ec8ff)"/>`;
    }));
    svg.innerHTML = h;
    $$('.slot.hit').forEach(x => { x.classList.remove('hit'); delete x.dataset.inc; });
    hitSlots.forEach(([el, n]) => { el.classList.add('hit'); el.dataset.inc = n > 1 ? '←敵×' + n : '←敵'; });
    this.applyHi();
    // ターゲットされているチップを強調
    $$('.chip').forEach(c => { c.classList.remove('targeted'); delete c.dataset.m; });
    B.alive('E').forEach(e => e.slots.forEach(s => {
      const c = $(`.chip[data-e="${e.id}"][data-s="${s.i}"]`), pe = pred.get(s); if (!c || !pe) return;
      if (pe.k === 'pulled') c.dataset.m = pe.p && pe.p.u.isAlly ? '奪取' : '敵に引かれ';
      else if (pe.k === 'steal') c.dataset.m = '敵奪取';
      else if (pe.k === 'clash') c.dataset.m = '合戦';
      else if (pe.k === 'one') c.dataset.m = '直撃';
    }));
    B.alive('A').forEach(u => u.slots.forEach(s => { const t = s.dtarget || (s.target && s.target.u !== u.id ? s.target : null); if (t && t.s != null) { const c = $(`.chip[data-e="${t.u}"][data-s="${t.s}"]`); if (c) c.classList.add('targeted'); } }));
  }
  closeMenu() { const m = $('#menu'); if (m) m.hidden = true; }
  openMenu(u, s) {
    const B = this.B, m = $('#menu'); m.hidden = false;
    const keys = ['s1', 's2', 's3', 'def', 'ego']; let h = `<h5>${esc(u.name)} — スキルを選択</h5>`;
    keys.forEach(k => {
      const sk = k === 'ego' ? (u.sp >= 0 ? u.ego.aw : u.ego.co) : u.kit[k]; const can = B.canChoose(u, s, k), c = B.slotCost(u, s, k);
      const costTxt = k === 'ego' ? `<span class="cost">${SIN[u.ego.sin].n}-3</span>` : c.sin ? `<span class="cost">${SIN[c.sin].n}-1</span>` : k === s.dealt ? '<span class="cost">配布</span>' : '';
      const dk = isDefSk(sk), rule = dk ? `<div class="rule">${esc(DEF_RULE[sk.kind] || '')}</div>` : '', bar = dk && sk.kind === 'guard' ? ` / バリア ${B.barrierRange(u, sk).join('〜')}` : '';
      h += `<button class="mopt ${s.key === k ? 'cur' : ''}" data-k="${k}" style="--sin:${k === 'def' ? '#5b8cff' : SIN[sk.sin].c}" ${can ? '' : 'disabled'}><span class="ic">${KEYN[k]}</span><span><b>${esc(sk.n)} ${costTxt}</b><small>${kindName(sk)}・${TYN[sk.type] || ''} / ${skillLine(sk, B.powerRange(u, sk), B.cpOf(u, sk))}${bar}${k === 'ego' ? (u.sp >= 0 ? ' / 覚醒' : ' / 侵蝕') : ''}</small>${descSkillHtml(sk)}${rule}</span></button>`;
    });
    m.innerHTML = h; const se = $(`.slot[data-u="${u.id}"][data-i="${s.i}"]`), p = posIn(se, this.stage);
    m.style.left = clamp(p.x - 40, 8, 1280 - 272) + 'px'; m.style.top = Math.max(60, p.y - m.offsetHeight - 8) + 'px';
  }
  click(e) {
    SFX.init();
    const t = e.target, B = this.B, bt = t.closest('[data-b]');
    if (bt) { this.btn(bt.dataset.b); return; }
    const am = t.closest('[data-am]'); if (am) { this.setAutoMode(am.dataset.am); return; }
    if (!t.closest('#amenu')) this.closeAutoMenu();
    if (this.suppressClick) { this.suppressClick = false; return; }
    const ah = t.closest('.bcard[data-u], .ahot[data-u]');   // 味方のカード/立ち絵をタップ → 状態・ステータス
    if (ah && !t.closest('.slot') && !t.closest('#menu')) { this.showAlly(+ah.dataset.u); return; }
    if (this.phase !== 'plan') return;
    const mo = t.closest('.mopt');
    if (mo && this.sel) { const u = B.U(this.sel.u), s = u.slots[this.sel.i]; if (B.setSkill(u, s.i, mo.dataset.k)) { if (this.autoMode === 'target' || this.autoMode === 'full') { const sl2 = s; if (!sl2.target) B.autoTargets(m => m.s === sl2); } SFX.play('pick'); this.refreshSlots(); this.sel = { u: u.id, i: s.i }; this.markSel(); this.renderArrows(); this.openMenu(u, s); } else SFX.play('deny'); return; }
    if (t.closest('#menu')) return;
    const sl = t.closest('.slot');
    if (sl) { const u = B.U(+sl.dataset.u), s = u.slots[+sl.dataset.i]; this.sel = { u: u.id, i: s.i }; SFX.play('ui'); this.markSel(); this.openMenu(u, s); this.renderArrows(); return; }
    this.sel = null; this.closeMenu(); this.markSel(); this.renderArrows();
  }
  markSel() { $$('.slot').forEach(b => b.classList.toggle('sel', !!this.sel && +b.dataset.u === this.sel.u && +b.dataset.i === this.sel.i)); }
  /* ---------- ドラッグで標的指定 ---------- */
  /* 回避・反撃の対象にできるのは「この灯守を狙っている敵の攻撃スキル」 */
  defOk(u, ts, tu) { return !!(ts && ts.skill && !isDefSk(ts.skill) && !ts.used && !ts.canceled && tu && tu.stag <= 0 && ts.target && ts.target.u === u.id); }
  toStage(cx, cy, r0) {
    const r = r0 || this.stage.getBoundingClientRect(), s = this.scale || 1;
    return this.rot ? { x: (cy - r.top) / s, y: (r.right - cx) / s } : { x: (cx - r.left) / s, y: (cy - r.top) / s };
  }
  /* 要素の見た目どおりの矩形(ステージ座標)。CSS transform や縦持ちの回転があっても正しい */
  rectOf(el, sr) {
    const r = el.getBoundingClientRect(); sr = sr || this.stage.getBoundingClientRect();
    const a = this.toStage(r.left, r.top, sr), b = this.toStage(r.right, r.bottom, sr);
    return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
  }
  /* チップ/スロットにマウスを乗せたら、関係する敵の矢印を強調して他を薄くする */
  hoverHi(e) {
    const c = e.target.closest ? e.target.closest('.chip,.slot') : null;
    const key = c ? (c.classList.contains('chip') ? 'c:' + c.dataset.e + ':' + c.dataset.s : 's:' + c.dataset.u + ':' + c.dataset.i) : null;
    if (key !== this.hiKey) { this.hiKey = key; this.applyHi(); }
  }
  applyHi() {
    const svg = $('#arrows'); if (!svg) return; let any = false;
    $$('.earr', svg).forEach(g => { const on = (!!this.hiKey && (this.hiKey === `c:${g.dataset.e}:${g.dataset.s}` || this.hiKey === `s:${g.dataset.tu}:${g.dataset.ts}`)) || g.dataset.sel === '1'; g.classList.toggle('hi', on); any = any || on; });
    svg.classList.toggle('hasHi', any);
  }
  bindDrag() {
    this.pd = e => this.onPD(e); this.pm = e => this.onPM(e); this.pu = e => this.onPU(e);
    this.stage.addEventListener('pointerdown', this.pd);
    window.addEventListener('pointermove', this.pm, { passive: false }); window.addEventListener('pointerup', this.pu); window.addEventListener('pointercancel', this.pu);
  }
  unbindDrag() { if (this.stage) this.stage.removeEventListener('pointerdown', this.pd); window.removeEventListener('pointermove', this.pm); window.removeEventListener('pointerup', this.pu); window.removeEventListener('pointercancel', this.pu); }
  onPD(e) {
    if (this.phase !== 'plan' || (e.pointerType === 'mouse' && e.button > 0)) return;
    const sl = e.target.closest('.slot'); if (!sl || sl.disabled) return;
    const u = this.B.U(+sl.dataset.u), s = u.slots[+sl.dataset.i]; if (!s) return;
    this.pend = { u, s, el: sl, x0: e.clientX, y0: e.clientY, id: e.pointerId, drag: false };
  }
  onPM(e) {
    const p = this.pend; if (!p || e.pointerId !== p.id) return;
    if (!p.drag) {
      if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < (e.pointerType === 'mouse' ? 3 : 5)) return;
      this.beginDrag(p); e.preventDefault(); p.lx = e.clientX; p.ly = e.clientY; this.dragMove(); this.dragDraw(p); return;
    }
    // 次の描画フレームを待たず、動いた瞬間に矢印を更新する(体感の遅れを減らす)
    e.preventDefault(); p.lx = e.clientX; p.ly = e.clientY; p.dirty = false; this.dragMove(); this.dragDraw(p);
  }
  beginDrag(p) {
    if (p.s.skill && p.s.skill.kind === 'guard') { this.pend = null; toast('防御はバリアを張るだけです(標的の指定は不要)'); return; }
    p.drag = true; this.sel = { u: p.u.id, i: p.s.i }; this.closeMenu(); this.markSel(); SFX.play('pick');
    const sp = this.rectOf(p.el); p.sx = sp.x + sp.w / 2; p.sy = sp.y + 2; p.cx = p.sx; p.cy = p.sy - 30; p.tx = p.cx; p.ty = p.cy; p.over = null;
    // 当たり判定の領域をステージ座標で先に集めておく(ドラッグ中はレイアウトを読まない)
    p.sr = this.stage.getBoundingClientRect();
    const rc = el => { const r = el.getBoundingClientRect(), a = this.toStage(r.left, r.top, p.sr), b = this.toStage(r.right, r.bottom, p.sr); return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) }; };
    p.nf = 0; p.heavy = 0; p.lastT = 0; p.hits = []; $$('.chip').forEach(el => p.hits.push({ k: 'chip', el, e: +el.dataset.e, s: +el.dataset.s, r: rc(el) })); $$('.hot').forEach(el => p.hits.push({ k: 'hot', el, e: +el.dataset.e, s: null, r: rc(el) }));
    p.el.classList.add('dragsrc'); this.stage.classList.add('dragging'); this.initDragSvg(p); this.renderArrows(); this.markDragChips(p);
    if (this.view) this.view.slow = 1 / 20; // ドラッグ中は背景の描画を間引いて、矢印の追従を最優先にする
  }
  /* ドラッグ矢印の要素は最初に1度だけ作り、以後は属性だけ更新する(再生成・CSSフィルタなし) */
  initDragSvg(p) {
    const svg = $('#dragsvg'); if (!svg) return; const c = SIN[p.s.skill.sin].c;
    svg.innerHTML = `<path class="dg-glow" fill="none" stroke="${c}" stroke-width="15" stroke-linecap="round" opacity=".28"/><path class="dg-bk" fill="none" stroke="rgba(0,0,0,.55)" stroke-width="9" stroke-linecap="round"/><path class="dg-c" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 9"/><path class="dg-w" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/><polygon class="dg-h" fill="${c}"/><circle class="dg-o" r="6" fill="${c}" stroke="#fff" stroke-width="2" cx="${p.sx}" cy="${p.sy}"/>`;
    p.sv = { g: $('.dg-glow', svg), k: $('.dg-bk', svg), c: $('.dg-c', svg), w: $('.dg-w', svg), h: $('.dg-h', svg), snap: false, col: c };
  }
  /* ドラッグ中: 各敵スキルに「奪取OK / 合戦 / 速度負け…」のタグを表示する */
  markDragChips(p) {
    const B = this.B, defk = p.s.skill.kind !== 'atk' && !p.s.skill.ego;
    $$('.chip').forEach(c => {
      const tu = B.U(+c.dataset.e), ts = tu && tu.slots[+c.dataset.s]; if (!ts) return; let cls = '', txt = '';
      if (defk) { const ok = this.defOk(p.u, ts, tu); cls = ok ? 'clash' : 'no'; txt = ok ? '備える' : (ts.skill && !isDefSk(ts.skill) && ts.target && ts.target.u !== p.u.id ? '他を狙う' : '指定不可'); }
      else { const pr = B.predictWith(p.s, { target: { u: tu.id, s: ts.i } }); if (!pr) return;
        if (pr.k === 'steal') { cls = 'steal'; txt = '奪取OK'; } else if (pr.k === 'clash') { cls = 'clash'; txt = '合戦'; } else if (pr.k === 'pulled') { cls = 'pull'; txt = '別の合戦'; } else { cls = 'no'; txt = whyShort(pr.why); } }
      c.dataset.d = cls; c.dataset.dt = txt;
    });
  }
  clearDragChips() { $$('.chip').forEach(c => { delete c.dataset.d; delete c.dataset.dt; }); }
  /* 勝率(モンテカルロ)は計画中は変わらないのでキャッシュする */
  winRate(u, sk, pu, psk, n) {
    const key = u.id + '|' + sk.key + sk.n + '|' + pu.id + '|' + psk.key + psk.n, c = this.wrc || (this.wrc = new Map()); let v = c.get(key);
    if (v === undefined) { v = this.B.estWin(u, sk, pu, psk, n || 200); c.set(key, v); } return v;
  }
  /* ポインタ位置(ステージ座標)の下にある敵スキル/敵本体。スキルは少し広めに判定する */
  hitAt(p, x, y) {
    let best = null, bd = 1e9;
    for (const h of p.hits) { if (h.k !== 'chip') continue; const r = h.r, pad = 6; if (x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad) { const d = Math.hypot(x - (r.x + r.w / 2), y - (r.y + r.h / 2)); if (d < bd) { bd = d; best = h; } } }
    if (best) return best;
    for (let i = p.hits.length - 1; i >= 0; i--) { const h = p.hits[i]; if (h.k === 'hot' && x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h) return h; }
    return null;
  }
  dragMove() {
    const p = this.pend; if (!p || !p.drag) return; const pt = this.toStage(p.lx, p.ly, p.sr); p.px = pt.x; p.py = pt.y;
    const over = this.hitAt(p, pt.x, pt.y);
    if (!p.over || !over || p.over.el !== over.el) { if (p.over) p.over.el.classList.remove('over'); if (over) { over.el.classList.add('over'); SFX.play('pick'); } p.over = over; p.wr = null; }
    if (over) {
      const q = over.r;
      if (over.k === 'chip') { p.tx = q.x + 4; p.ty = q.y + q.h / 2; } else { p.tx = q.x + q.w / 2; p.ty = q.y + q.h * .45; }
      if (p.wr == null) this.evalOver(p, over);
    } else { p.tx = pt.x; p.ty = pt.y; }
  }
  /* いまのドラッグ先に落としたときの結果(奪取/合戦/直接攻撃…)を求める */
  evalOver(p, over) {
    const B = this.B, tu = B.U(over.e), ts = over.s != null ? tu.slots[over.s] : null;
    if (p.s.skill.kind !== 'atk' && !p.s.skill.ego) {
      const ok = this.defOk(p.u, ts, tu);
      p.tsSpd = ts ? ts.spd : null; p.cs = 'dfn'; p.wr = !ts ? -5 : ok ? -3 : -4; p.rng = null; return;
    }
    const pr = B.predictWith(p.s, { target: { u: tu.id, s: ts ? ts.i : null } }), pp = pr && pr.p && pr.k !== 'one' && pr.p.slot.skill ? pr.p : null;
    let cs = 'none'; if (pr) { if (pr.k === 'steal') cs = 'steal'; else if (pr.k === 'clash') cs = 'mutual'; else if (pr.k === 'pulled') cs = 'pulled'; else if (ts) cs = /速度|同速/.test(pr.why || '') ? 'slow' : 'prot'; }
    p.tsSpd = ts ? ts.spd : null; p.why = pr && pr.why || '';
    p.rng = { a: B.powerRange(p.u, p.s.skill, tu), b: pp ? B.powerRange(pp.u, pp.slot.skill, p.u) : null, rt: tu.rt[p.s.skill.type] || 1, ty: p.s.skill.type }; p.cs = cs;
    p.wr = pp ? this.winRate(p.u, p.s.skill, pp.u, pp.slot.skill) : (ts && pr && pr.k === 'one') ? -2 : -1;
  }
  /* 勝率バブルの内容 [色, HTML] */
  bubbleOf(p) {
    if (!p.over || p.wr == null) return null;
    if (p.wr >= 0) { const col = p.wr >= .6 ? '#7ee08a' : p.wr >= .4 ? '#ffd479' : '#ff6b6b'; return [col, `<small>${p.cs === 'steal' ? '奪取 速度' + p.s.spd + '>' + p.tsSpd + '・勝率' : p.cs === 'pulled' ? '別の合戦に引かれる・勝率' : '勝率'}</small>${Math.round(p.wr * 100)}%${rngHtml(p)}`]; }
    if (p.wr === -2) return ['#ff9a7a', (p.cs === 'slow' ? `<small>${p.s.spd === p.tsSpd ? '同速は奪えない' : '速度不足'} ${p.s.spd}≦${p.tsSpd}</small>直接攻撃` : `<small>${esc(p.why || 'マッチ不可')}</small>直接攻撃`) + rngHtml(p)];
    if (p.wr === -3 || p.wr === -4 || p.wr === -5) { const m = { '-3': ['#7ee08a', '自分を狙う攻撃', 'この攻撃に備える'], '-4': ['#ff9a7a', '自分を狙っていない', '指定できません'], '-5': ['#ff9a7a', '敵スキルを選択', '敵本体は不可'] }[p.wr]; return [m[0], `<small>${m[1]}</small>${m[2]}`]; }
    if (p.wr === -1) return ['#ffd479', '<small>直接攻撃</small>' + rngHtml(p)];
    return null;
  }
  dragFrame() {
    const p = this.pend, svg = $('#dragsvg'), bub = $('#wrbub'); if (!svg) return;
    if (!p || !p.drag) { if (svg.firstChild) svg.innerHTML = ''; if (bub && !bub.hidden) bub.hidden = true; return; }
    const sv = p.sv; if (!sv) return;
    // 端末が重くフレームが落ちるときは、ドラッグ中だけ背景の描画を止めて矢印の追従を守る
    const now = performance.now(); if (p.lastT && ++p.nf > 4 && now - p.lastT > 30 && ++p.heavy >= 3 && this.view) this.view.slow = 99; p.lastT = now;
    if (p.dirty) { p.dirty = false; this.dragMove(); }
    this.dragDraw(p);
  }
  dragDraw(p) {
    const sv = p && p.sv, bub = $('#wrbub'); if (!sv || !bub) return;
    const snap = !!p.over, k = snap ? .9 : 1; // 自由移動中はポインタに直接追従。スナップ時だけごく軽く補間
    p.cx += (p.tx - p.cx) * k; p.cy += (p.ty - p.cy) * k; if (Math.abs(p.tx - p.cx) < .4) p.cx = p.tx; if (Math.abs(p.ty - p.cy) < .4) p.cy = p.ty;
    const pos = p.cx + ',' + p.cy + (snap ? 'S' : 'F');
    if (pos !== p.lastPos) {
      p.lastPos = pos;
      const a = { x: p.sx, y: p.sy }, b = { x: p.cx, y: p.cy }, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), lift = Math.min(170, 60 + L * .35);
      const c1 = { x: a.x, y: a.y - lift }, c2 = { x: b.x - dx * .25, y: b.y + (snap ? 50 : 30) + Math.min(60, L * .1) };
      const d = `M${a.x} ${a.y} C${c1.x} ${c1.y} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      sv.g.setAttribute('d', d); sv.k.setAttribute('d', d); sv.c.setAttribute('d', d); sv.w.setAttribute('d', d);
      const ang = Math.atan2(b.y - c2.y, b.x - c2.x), ah = 16;
      sv.h.setAttribute('points', `${b.x.toFixed(1)},${b.y.toFixed(1)} ${(b.x - Math.cos(ang - .45) * ah).toFixed(1)},${(b.y - Math.sin(ang - .45) * ah).toFixed(1)} ${(b.x - Math.cos(ang + .45) * ah).toFixed(1)},${(b.y - Math.sin(ang + .45) * ah).toFixed(1)}`);
    }
    if (sv.snap !== snap) { sv.snap = snap; sv.c.setAttribute('stroke-dasharray', snap ? '0' : '2 9'); sv.h.setAttribute('fill', snap ? '#fff' : sv.col); }
    const bb = snap ? this.bubbleOf(p) : null;
    if (bb) {
      if (p.bk !== bb[1]) { p.bk = bb[1]; bub.innerHTML = bb[1]; bub.style.color = bb[0]; bub.style.borderColor = bb[0]; }
      if (bub.hidden) bub.hidden = false;
      const bx = Math.round(p.cx + 14), by = Math.round(p.cy - 46), bp = bx + ',' + by; if (p.bpos !== bp) { p.bpos = bp; bub.style.transform = `translate(${bx}px,${by}px)`; }
    } else if (!bub.hidden) { bub.hidden = true; p.bk = null; }
  }
  onPU(e) {
    const p = this.pend; if (!p || (e && e.pointerId !== p.id)) return; this.pend = null;
    if (!p.drag) return;
    this.suppressClick = true; setTimeout(() => { this.suppressClick = false; }, 80);
    if (this.view) this.view.slow = 0;
    p.el.classList.remove('dragsrc'); this.stage.classList.remove('dragging'); if (p.over) p.over.el.classList.remove('over'); this.clearDragChips();
    const svg = $('#dragsvg'); if (svg) svg.innerHTML = ''; const bub = $('#wrbub'); if (bub) bub.hidden = true;
    this.sel = null; this.markSel();
    if (p.over && this.phase === 'plan') {
      const tu = this.B.U(p.over.e); const defk = p.s.skill.kind !== 'atk' && !p.s.skill.ego;
      if (defk) {
        const ts2 = tu && p.over.s != null ? tu.slots[p.over.s] : null;
        if (tu && tu.alive && ts2 && this.defOk(p.u, ts2, tu)) {
          const same = p.s.dtarget && p.s.dtarget.u === tu.id && p.s.dtarget.s === p.over.s;
          p.s.dtarget = same ? null : { u: tu.id, s: p.over.s }; SFX.play('ok'); this.refreshSlots(); this.renderArrows(); if (same) toast('指定を解除しました(最初の被弾に使います)');
        } else { SFX.play('deny'); toast('回避・反撃は、自分を狙っている敵のスキルを選んでください'); this.renderArrows(); }
        return;
      }
      if (tu && tu.alive) {
        const was = this.B.predict(); p.s.target = { u: tu.id, s: p.over.s }; const now = this.B.predict(); this.pred = now;
        SFX.play(now.get(p.s) && now.get(p.s).k === 'steal' ? 'flip' : 'ok'); this.refreshSlots(); this.renderArrows(); this.notifyDisplaced(p, was, now);
        const sl = $(`.slot[data-u="${p.u.id}"][data-i="${p.s.i}"]`); if (sl) { sl.classList.add('assigned'); setTimeout(() => sl.classList.remove('assigned'), 500); } return;
      }
    }
    SFX.play('back'); this.renderArrows();
  }
  /* 奪取で合戦相手を失った味方スキルを知らせる */
  notifyDisplaced(p, was, now) {
    now = now || this.B.predict(); const me = now.get(p.s), out = [];
    this.B.alive('A').forEach(u => u.slots.forEach(s => { if (s === p.s) return; const a = was.get(s), b = now.get(s); if (a && b && (a.k === 'clash' || a.k === 'steal') && b.k === 'one') out.push(u.name + (b.why ? '(' + b.why + ')' : '')); }));
    if (me && me.k === 'steal') toast('マッチ奪い成立!' + (out.length ? ' 合戦を失う: ' + out.join('、') + ' → 標的を選び直せます' : ''));
    else if (out.length) toast('合戦が崩れました: ' + out.join('、'));
  }
  btn(k) {
    SFX.init();
    if (k === 'go') { if (this.phase === 'plan') this.startTurn(); }
    else if (k === 'spd') { const n = (S.set.spd || 1) === 1 ? 2 : (S.set.spd === 2 ? 4 : 1); S.set.spd = n; this.view.spd = n; saveState(); this.updateBtns(); SFX.play('ui'); }
    else if (k === 'auto') { this.openAutoMenu(); SFX.play('ui'); }
    else if (k === 'snd') { SFX.setMute(!SFX.muted); S.set.mute = SFX.muted; saveState(); this.updateBtns(); }
    else if (k === 'quit') { this.confirmQuit(); }
    else if (k === 'info') { if (typeof showEnemyInfo === 'function') showEnemyInfo(this.B); }
    else if (k === 'log') { if (typeof showBattleLog === 'function') showBattleLog(this); }
  }
  confirmQuit() {
    if ($('#qbox')) return; const d = document.createElement('div'); d.id = 'qbox'; d.style.cssText = 'position:absolute;inset:0;z-index:20;background:rgba(3,2,8,.8);display:flex;align-items:center;justify-content:center';
    d.innerHTML = `<div class="mbox" style="width:420px"><h3>撤退しますか?</h3><p style="color:var(--dim)">戦闘は敗北扱いになり、消費した灯油は戻りません。</p><div class="acts"><button class="btn" data-q="no">続ける</button><button class="btn red" data-q="yes">撤退する</button></div></div>`;
    d.addEventListener('click', e => { const q = e.target.closest('[data-q]'); if (!q) return; e.stopPropagation(); d.remove(); if (q.dataset.q === 'yes') { this.retreat = true; this.view.abort = true; this.B.over = true; this.B.result = 'lose'; if (this.go) { const g = this.go; this.go = null; g(); } } });
    $('#stage').appendChild(d);
  }
  startTurn(force) {
    if (this.phase !== 'plan' || !this.go) return;
    const un = this.unsetSlots();
    if (un.length) {
      if (this.autoMode === 'full' || force) this.B.autoTargets(m => un.some(x => x.s === m.s));
      else { this.askUnset(un); return; }
    }
    SFX.play('resolve'); const g = this.go; this.go = null; g();
  }
  askUnset(un) {
    if ($('#qbox')) return; SFX.play('deny');
    $$('.slot.unset').forEach(b => { b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); });
    const d = document.createElement('div'); d.id = 'qbox'; d.style.cssText = 'position:absolute;inset:0;z-index:20;background:rgba(3,2,8,.72);display:flex;align-items:center;justify-content:center';
    d.innerHTML = `<div class="mbox" style="width:460px"><h3>標的が未設定です</h3><p style="color:var(--dim)">未設定のスロットが <b style="color:var(--lamp)">${un.length}</b> 個あります。スロットを敵のスキル(または敵本体)へドラッグして標的を指定してください。</p><div class="acts"><button class="btn pri" data-q="back">設定に戻る</button><button class="btn" data-q="auto">自動で割り当てて開始</button></div></div>`;
    d.addEventListener('click', e => { const q = e.target.closest('[data-q]'); if (!q) return; e.stopPropagation(); d.remove(); if (q.dataset.q === 'auto') this.startTurn(true); });
    $('#stage').appendChild(d);
  }
  autoExtra() {
    const B = this.B;
    B.alive('A').forEach(u => u.slots.forEach(s => {
      if (u.panic > 0 || u.stag > 0) return;
      if (!u.slots.some(o => o.key === 'ego') && B.canChoose(u, s, 'ego') && Math.random() < .55) B.setSkill(u, s.i, 'ego');
      else if (B.canChoose(u, s, 's3') && s.key !== 's3' && Math.random() < .25) B.setSkill(u, s.i, 's3');
      else if (u.hp / u.maxHp < .35 && Math.random() < .4) B.setSkill(u, s.i, 'def');
    }));
    B.autoTargets();
  }
  plan() {
    return new Promise(res => {
      this.go = res;
      if (this.autoMode === 'target' || this.autoMode === 'full') this.B.autoTargets();   // 毎ターン、標的を自動で割り当てる
      this.renderPlan(); this.armAuto();
    });
  }
  /* ---------- オート(3種) ---------- */
  closeAutoMenu() { const m = $('#amenu'); if (m) m.hidden = true; }
  openAutoMenu() {
    const m = $('#amenu'); if (!m) return; if (!m.hidden) { m.hidden = true; return; }
    this.closeMenu();
    const items = [['off', '×', 'オフ', '手動で操作します', '#8a8fa8'], ['toss', '●', 'コイントスのオート', '標的をすべて決めたら、操作が止まって約1.5秒後に自動でコイントス(戦闘開始)。スキル変更・標的指定は手動', '#ffb347'], ['target', '◎', '対象選択のみオート', '毎ターン標的(敵スキル/敵本体)を自動で割り当て。スキル変更と戦闘開始は手動', '#7ee0ff'], ['full', '▶▶', 'フルオート', 'スキル選択・標的・戦闘開始をすべて自動(E.G.Oや防御も使用)', '#ff6b8a']];
    m.innerHTML = '<h5>AUTO — 自動化の範囲</h5>' + items.map(([k, ic, t, d, c]) => `<button class="mopt${this.autoMode === k ? ' cur' : ''}" data-am="${k}" style="--sin:${c}"><span class="ic">${ic}</span><span><b>${t}</b><small>${d}</small></span></button>`).join('');
    m.hidden = false;
  }
  setAutoMode(mode) {
    this.autoMode = mode; this.auto = mode !== 'off'; S.set.autoMode = mode; S.set.auto = mode === 'full'; saveState(); this.updateBtns(); this.closeAutoMenu(); SFX.play('ui');
    toast({ off: 'オート:オフ', toss: 'コイントスのオート', target: '対象選択のみオート', full: 'フルオート' }[mode]);
    if (this.phase === 'plan' && this.go) {
      if (mode === 'target' || mode === 'full') { const un = new Set(this.unsetSlots().map(x => x.s)); if (un.size) { this.B.autoTargets(m => un.has(m.s)); this.refreshSlots(); this.renderArrows(); } }
      this.armAuto();
    } else clearTimeout(this.autoT);
  }
  /* フルオート=約0.75秒後に開始 / コイントスのオート=操作が止まって約1.5秒後(標的が全部決まっているとき)に開始 */
  armAuto() {
    clearTimeout(this.autoT); this.autoT = null;
    if (this.phase !== 'plan' || !this.go) return;
    const spd = S.set.spd || 1;
    if (this.autoMode === 'full') this.autoT = setTimeout(() => { if (this.phase === 'plan' && this.go) { this.autoExtra(); this.startTurn(true); } }, 750 / spd);
    else if (this.autoMode === 'toss') this.autoT = setTimeout(() => {
      if (this.phase !== 'plan' || !this.go) return;
      const md = $('#modal'), mn = $('#menu'), busy = this.pend || (mn && !mn.hidden) || (md && !md.hidden) || $('#qbox');
      if (!busy && !this.unsetSlots().length) this.startTurn(); else this.armAuto();
    }, 1500 / spd);
  }
  hidePlan() {
    this.pend = null; this.phase = 'play'; this.closeMenu(); $('#cards').classList.add('low'); $('#side').classList.add('hide'); $('#arrows').innerHTML = ''; $('#intents').innerHTML = ''; $('#hotspots').innerHTML = '';
    $$('.slots').forEach(e => e.innerHTML = '');
  }
  /* ---------- 進行 ---------- */
  async run() {
    this.build(); const B = this.B, v = this.view; v.start();
    SFX.bgm(this.spec.boss ? 'boss' : 'battle');
    if (this.spec.boss && typeof bossIntroFx === 'function') { try { await bossIntroFx(this.spec, B); } catch (e) { console.error(e); } }
    else { v.banner(this.spec.title || 'BATTLE', this.spec.boss ? '#ff6b6b' : '#ffd479', 1.6, this.spec.boss ? 'BOSS BATTLE' : ''); await v.wait(1100); }
    try {
      while (!B.over && this.alive) {
        const ev = B.startTurn(); await v.play(ev); if (B.over || !this.alive) break;
        await this.plan(); if (!this.alive) return; if (this.retreat) break; this.hidePlan();
        const ev2 = B.resolve(); if (typeof pushBattleLog === 'function') pushBattleLog(this, B, ev2); await v.play(ev2); if (this.retreat) break;
        this.cache = {};
      }
      if (this.alive) await this.finish();
    } catch (err) {
      console.error(err); toast('戦闘処理でエラーが発生しました'); if (this.alive) { await this.finish(); }
    }
  }
  async finish() {
    const B = this.B, v = this.view, win = B.result === 'win' && !this.retreat; this.phase = 'end';
    this.hidePlan(); SFX.bgm(null);
    if (!this.retreat) { v.banner(win ? 'VICTORY' : 'DEFEAT', win ? '#ffd479' : '#ff4d5e', 2.2); SFX.play(win ? 'reveal' : 'lose', { rare: 1 }); await v.wait(1900); }
    if (B.use) { addMast(B.use); saveState(); }
    if (typeof dexRecord === 'function') { dexRecord(B, this.spec); saveState(); }
    const out = this.ctx.onResult ? this.ctx.onResult(win, B, this.retreat) : { html: '', buttons: [{ t: '戻る', cls: 'pri', fn: () => { } }] };
    if (out.fx && this.alive) { try { await out.fx(); } catch (e) { console.error(e); } }
    const r = $('#result'); r.hidden = false;
    const st = B.stat;
    r.innerHTML = `<div class="rbox ${win ? 'win' : 'lose'}"><h2>${win ? 'VICTORY' : this.retreat ? 'RETREAT' : B.timeUp ? 'TIME UP' : 'DEFEAT'}</h2>
      <p style="text-align:center;color:var(--dim)">${esc(this.spec.title || '')}</p>
      <div class="stt"><div><small>ターン</small><b>${B.turn}</b></div><div><small>与ダメージ</small><b>${st.dmg}</b></div><div><small>クラッシュ勝利</small><b>${st.clashW}</b></div><div><small>混乱させた数</small><b>${st.stag}</b></div></div>
      ${typeof dmgTable === 'function' ? dmgTable(B) : ''}${out.html || ''}<div class="acts">${out.buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-r="${i}">${esc(b.t)}</button>`).join('')}</div></div>`;
    if (typeof resultFx === 'function') { try { resultFx(win, r, this.retreat); } catch (e) { console.error(e); } }
    r.onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; SFX.init(); SFX.play('ok'); const btn = out.buttons[+b.dataset.r]; r.onclick = null; this.destroy(); if (btn.fn) btn.fn(); };
  }
}
let CURRENT_BATTLE = null;
function launchBattle(spec, ctx) {
  CURRENT_BATTLE = new BattleUI(spec, ctx); $('#scr').hidden = true; $('#topbar').hidden = true; $('#bgc').style.visibility = 'hidden';
  CURRENT_BATTLE.run(); return CURRENT_BATTLE;
}
