(() => {
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CATS = window.DUEL, TCOL = ['#2b6fe8','#d9364a'], DEF = ['المتسابق الأول','المتسابق الثاني'], SKIP = 3000;
const shuffle = a => { for (let i=a.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]]; } return a; };

/* ================= الحالة =================
   phase: idle | ready (عدّ تنازلي) | play | skip (تظهر الإجابة 3 ثوانٍ والوقت يمشي) | done */
const S = { names:['',''], cat:CATS[0].id, time:45, clk:[0,0], turn:0, wins:[0,0], phase:'idle', q:[], i:0, step:0, missed:[], hist:[], paused:false, cnt:0, skipAt:0, win:-1, first:0 };
const cat = () => CATS.find(c => c.id === S.cat);
const cur = () => S.q[S.i];
const nm = i => S.names[i].trim() || DEF[i];

/* ---------- الإعداد ---------- */
function drawSetup(){
  const inp = i => `<label class="team-in" style="--tc:${TCOL[i]}"><i></i><input data-i="${i}" maxlength="18" placeholder="${DEF[i]}" aria-label="${DEF[i]}" value="${esc(S.names[i])}"></label>`;
  $('#teams').innerHTML = inp(0) + '<span class="vs">ضد</span>' + inp(1);
  drawCats();
}
function drawCats(){ $('#cats').innerHTML = CATS.map(c => `<button class="cat ${c.id === S.cat ? 'sel' : ''}" data-id="${c.id}"><em>${c.icon}</em>${c.name}</button>`).join(''); }
$('#teams').addEventListener('input', e => { if (e.target.dataset.i){ S.names[+e.target.dataset.i] = e.target.value; S.wins = [0,0]; } });
$('#cats').addEventListener('click', e => { const b = e.target.closest('.cat'); if (b){ S.cat = b.dataset.id; drawCats(); } });
$('#timeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.time = +b.dataset.v; $('#timeSeg').querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b)); });
function show(id){ document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); if (id === 'setup') requestAnimationFrame(fitSetup); }
function fitSetup(){ const sc = $('#setup'), c = $('#setupCard'); c.style.transform = `scale(${Math.min(1,(sc.clientWidth-32)/c.offsetWidth,(sc.clientHeight-32)/c.offsetHeight)})`; }
{ const ro = new ResizeObserver(fitSetup); ro.observe($('#setup')); ro.observe($('#setupCard')); }
drawSetup();
$('#startBtn').onclick = () => { show('game'); startRoom(); newDuel(); };

/* ---------- ترتيب الصور: اللي ما ظهر من قبل أولًا (محفوظ في الجهاز) ---------- */
const seenKey = () => 'badir.duel.' + S.cat;
const getSeen = () => { try { return new Set(JSON.parse(localStorage.getItem(seenKey()) || '[]')); } catch(e){ return new Set(); } };
const markSeen = f => { const s = getSeen(); s.add(f); if (s.size >= cat().items.length) s.clear(); try { localStorage.setItem(seenKey(), JSON.stringify([...s])); } catch(e){} };
function makeQueue(){ const s = getSeen(), all = shuffle(cat().items.slice()); return all.filter(x => !s.has(x.f)).concat(all.filter(x => s.has(x.f))); }

/* ---------- تحميل الصور قبل البداية حتى لا يضيع وقت المتسابق ---------- */
const cache = {};
const load = f => cache[f] ||= new Promise(ok => { const im = new Image(); im.onload = () => (im.decode ? im.decode() : Promise.resolve()).then(() => ok(true), () => ok(true)); im.onerror = () => { delete cache[f]; ok(false); }; im.src = f; });
let run = 0;
async function newDuel(){
  const my = ++run;
  stopConfetti(); $('#endModal').classList.remove('on');
  Object.assign(S, { clk:[S.time*1000, S.time*1000], turn:S.first, q:makeQueue(), i:0, missed:[], hist:[], paused:false, win:-1, phase:'ready', cnt:0 }); S.first = 1 - S.first; S.step++;
  capOff(); render();
  let n = 0; const list = S.q.map(x => x.f), files = list.slice(0, 60), tick = () => { if (my === run) $('#big').innerHTML = `<small>نجهّز الصور… ${Math.round(100*n/files.length)}%</small>`; };
  $('#big').hidden = false; tick();
  const bad = new Set();
  const all = Promise.all(files.map(f => load(f).then(ok => { n++; if (!ok) bad.add(f); tick(); })));
  /* الأقسام الكبيرة: نبدأ بأول 60 صورة والباقي يُحمّل أثناء اللعب */
  all.then(() => list.slice(60).forEach(f => load(f).then(ok => { if (!ok && my === run) S.q = S.q.filter((x, i) => i <= S.i || x.f !== f); })));
  await Promise.race([all, new Promise(r => setTimeout(r, 20000))]);
  if (my !== run) return;
  S.q = S.q.filter(x => !bad.has(x.f));
  if (S.q.length < 4){ $('#big').innerHTML = '<small>تعذّر تحميل الصور. تأكد من الإنترنت ثم ابدأ من جديد</small>'; S.phase = 'idle'; render(); return; }
  for (let c = 3; c > 0; c--){ S.cnt = c; $('#big').innerHTML = `<small>${cat().icon} ${esc(cat().name)}<br>يبدأ: ${esc(nm(S.turn))}</small>${c}`; tone(520,.12); await new Promise(r => setTimeout(r, 900)); if (my !== run) return; while (S.paused){ await new Promise(r => setTimeout(r, 200)); if (my !== run) return; } }
  $('#big').hidden = true; S.cnt = 0; S.phase = 'play'; last = performance.now(); tone(880,.25); pic(); render();
}

/* ---------- منطق المواجهة ---------- */
let last = 0, capT = 0, lowBeep = 0;
const snap = () => ({ clk:S.clk.slice(), turn:S.turn, i:S.i, q:S.q.slice(), missed:S.missed.slice() });
function pic(){ const x = cur(), im = $('#img'); im.src = x.f; im.classList.remove('in'); void im.offsetWidth; im.classList.add('in'); $('#pic').classList.toggle('white', !!cat().white); markSeen(x.f); }
function next(){ S.i++; S.step++; if (S.i >= S.q.length){ const recent = new Set(S.q.slice(-Math.min(8, S.q.length >> 1))); S.q = S.q.concat(shuffle(cat().items.filter(x => cache[x.f] && !recent.has(x)))); } pic(); render(); }
function cap(t, k, ms){ const c = $('#cap'); clearTimeout(capT); c.textContent = t; c.className = 'on ' + k; if (ms) capT = setTimeout(capOff, ms); }
function capOff(){ clearTimeout(capT); $('#cap').className = ''; }
function correct(){
  if (S.phase !== 'play' || S.paused) return;
  settle(); if (S.phase !== 'play') return;
  S.hist.push(snap()); cap('✓ ' + cur().a, 'ok', 1100); tone(880,.1); setTimeout(() => tone(1320,.14), 90);
  S.turn = 1 - S.turn; next();
}
function skip(){
  if (S.phase !== 'play' || S.paused) return;
  settle(); if (S.phase !== 'play') return;
  S.hist.push(snap()); if (!S.missed.includes(cur())) S.missed.push(cur());
  S.phase = 'skip'; S.skipAt = SKIP; S.step++; cap(cur().a, 'no'); tone(240,.25,'sawtooth'); render();
}
function undo(){
  if (S.phase === 'ready' || S.phase === 'idle' || !S.hist.length) return;
  if (S.phase === 'done'){ S.wins[S.win]--; S.win = -1; $('#endModal').classList.remove('on'); stopConfetti(); S.paused = true; }
  Object.assign(S, S.hist.pop()); S.phase = 'play'; S.step++; last = performance.now(); capOff(); pic(); render();
}
function pause(v){ if (S.phase === 'idle' || S.phase === 'done') return; settle(); S.paused = v === undefined ? !S.paused : v; last = performance.now(); render(); }
function finish(){
  if (!S.missed.includes(cur())) S.missed.push(cur());
  S.hist.push(Object.assign(snap(), { clk:S.clk.map((c,i) => i === S.turn ? 3000 : c) }));   // التراجع بعد النهاية يعيد 3 ثوانٍ
  S.phase = 'done'; S.win = 1 - S.turn; S.wins[S.win]++; S.step++; cap(cur().a, 'see'); tone(200,.7,'sawtooth');
  const my = run, st = S.step; render(); setTimeout(() => { if (my === run && st === S.step && S.phase === 'done') showEnd(); }, 1800);
}
function showEnd(){
  $('#endCard').style.setProperty('--wc', TCOL[S.win]); $('#endName').textContent = nm(S.win);
  $('#endScore').textContent = `النتيجة بين المتسابقين: ${nm(0)} ${S.wins[0]} · ${nm(1)} ${S.wins[1]}`;
  $('#lT').textContent = '📖 تعلّمنا اليوم';
  $('#lGrid').innerHTML = S.missed.map(x => `<div class="lc"><img class="${cat().white ? 'fit' : ''}" src="${x.f}" alt=""><div><b>${esc(x.a)}</b><span>${esc(x.i || '')}</span></div></div>`).join('');
  $('#endModal').classList.add('on'); tone(660,.15); setTimeout(() => tone(990,.3), 150); confetti([TCOL[S.win],'#f0a33a','#ffffff']);
}
function settle(){ const t = performance.now(), d = t - last; last = t; if (S.paused || (S.phase !== 'play' && S.phase !== 'skip')) return;
  S.clk[S.turn] = Math.max(0, S.clk[S.turn] - d);
  if (S.clk[S.turn] <= 0){ finish(); return; }
  if (S.phase === 'skip'){ S.skipAt -= d; if (S.skipAt <= 0){ S.phase = 'play'; capOff(); next(); } }
  const s = Math.ceil(S.clk[S.turn]/1000); if (s <= 5 && s !== lowBeep){ tone(620,.07); } lowBeep = s; }
setInterval(() => { settle(); drawClk(); }, 50);
const fmt = ms => ms <= 0 ? '0' : ms < 10000 ? (Math.ceil(ms/100)/10).toFixed(1) : String(Math.ceil(ms/1000));
function drawClk(){ for (const i of [0,1]){ const p = $('#pl'+i); p.querySelector('.ck').textContent = fmt(S.clk[i]); p.querySelector('.fill').style.transform = `scaleY(${S.clk[i]/(S.time*1000)})`; p.classList.toggle('low', i === S.turn && S.clk[i] < 10000 && S.clk[i] > 0 && !S.paused && (S.phase === 'play' || S.phase === 'skip')); } }
function render(){
  for (const i of [0,1]){ const p = $('#pl'+i); p.style.setProperty('--tc', TCOL[i]); p.classList.toggle('turn', i === S.turn && S.phase !== 'done' || S.win === i);
    p.querySelector('.nm').textContent = nm(i); p.querySelector('.bdg').textContent = S.win === i ? 'فائز' : 'دورك'; p.querySelector('.wn').textContent = S.wins[i] ? `🏆 ${S.wins[i]}` : ''; }
  $('#qT').textContent = cat().ask; $('#qC').textContent = `${cat().icon} ${cat().name}`;
  $('#bPause').textContent = S.paused ? '▶ متابعة' : '⏸ إيقاف';
  if (S.phase === 'play' || S.phase === 'skip'){ $('#big').hidden = !S.paused; if (S.paused) $('#big').innerHTML = '⏸<small>متوقفة مؤقتًا</small>'; }
  else if (S.phase === 'ready' && S.paused){ $('#big').hidden = false; $('#big').innerHTML = '⏸<small>متوقفة مؤقتًا</small>'; }
  drawClk(); push();
}
function exit(){ run++; S.phase = 'idle'; S.wins = [0,0]; S.first = 0; stopConfetti(); $('#endModal').classList.remove('on'); show('setup'); push(); }
if (window.BadirPray){ BadirPray.onStart(() => pause(true)); BadirPray.onEnd(() => pause(false)); }

/* التحكم من الشاشة نفسها — يعمل فقط حين لا يكون جوال المقدّم متصلًا */
const localMode = () => !document.body.classList.contains('phone');
for (const [id, fn] of [['bOk',correct],['bSkip',skip],['bUndo',undo],['bPause',() => pause()],['again',newDuel],['bShow',() => { if (S.phase === 'play' && !S.paused) cap(cur().a, 'see', 1500); }]]) $('#'+id).onclick = e => { e.currentTarget.blur(); if (localMode()) fn(); };
$('#endBtn').onclick = () => confirmBox('الخروج من المواجهة؟', 'ترجع لاختيار المتسابقين والتصنيف.', exit);
$('#toSetup').onclick = exit;
document.addEventListener('keydown', e => { if (!localMode() || e.repeat || !$('#game').classList.contains('on') || document.querySelector('.modal.on')) return;
  if (e.code === 'Space' || e.code === 'Enter'){ e.preventDefault(); correct(); } else if (e.code === 'KeyS') skip(); else if (e.code === 'Backspace') undo(); else if (e.code === 'KeyP') pause(); });
function confirmBox(t, p, yes){ $('#cfT').textContent = t; $('#cfP').textContent = p; $('#confirmModal').classList.add('on'); $('#cfYes').onclick = () => { $('#confirmModal').classList.remove('on'); yes(); }; }
$('#cfNo').onclick = () => $('#confirmModal').classList.remove('on');


/* صوت */
let actx = null;
function tone(f, d, type){ try { actx ||= new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.type = type || 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(.0001, actx.currentTime); g.gain.exponentialRampToValueAtTime(.18, actx.currentTime+.01); g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime+d);
  o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime+d+.02); } catch(e){} }

/* كونفيتي */
const cv = $('#confetti'), ctx = cv.getContext('2d'); let parts = [], cfRaf = 0, until = 0, cols = [], lt = 0;
function confetti(c){ cols = c; const d = Math.min(devicePixelRatio||1,2); cv.width = innerWidth*d; cv.height = innerHeight*d; ctx.setTransform(d,0,0,d,0,0); until = performance.now()+3800; if (!cfRaf){ lt = performance.now(); cfRaf = requestAnimationFrame(cf); } }
function cf(t){ const dt = Math.min(.05,(t-lt)/1000); lt = t;
  if (t < until) for (let i=0;i<Math.max(2,innerWidth/180|0);i++) parts.push({x:Math.random()*innerWidth,y:-20,vx:(Math.random()-.5)*120,vy:120+Math.random()*180,w:6+Math.random()*7,h:9+Math.random()*10,a:Math.random()*6,va:(Math.random()-.5)*10,f:Math.random()*6,vf:4+Math.random()*6,c:cols[Math.random()*cols.length|0]});
  ctx.clearRect(0,0,innerWidth,innerHeight); parts = parts.filter(p => p.y < innerHeight+30);
  for (const p of parts){ p.vy += 60*dt; p.x += (p.vx+Math.sin(p.f)*40)*dt; p.y += p.vy*dt; p.a += p.va*dt; p.f += p.vf*dt;
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.a); ctx.scale(1,Math.cos(p.f)); ctx.fillStyle = p.c; ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h); ctx.restore(); }
  if (parts.length || t < until) cfRaf = requestAnimationFrame(cf); else { cfRaf = 0; ctx.clearRect(0,0,innerWidth,innerHeight); } }
function stopConfetti(){ until = 0; parts = []; if (cfRaf) cancelAnimationFrame(cfRaf); cfRaf = 0; ctx.clearRect(0,0,cv.width,cv.height); }


/* ================= غرفة المقدّم (WebRTC عبر PeerJS) — نفس نظام ألعاب بادر ================= */
const PEER_SRC = '../assets/peerjs.min.js', PREFIX = 'badir-duel-', ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const peerOpts = () => { const m = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).get('peer'); if (!m) return {debug:0}; const [host,port] = m.split(':'); return {host, port:+port||9000, path:'/', secure:false, debug:0}; };
let lib = null;
const loadPeer = () => window.Peer ? Promise.resolve() : (lib ||= new Promise((ok,no) => { const s = document.createElement('script'); s.src = PEER_SRC; s.onload = ok; s.onerror = () => { lib = null; no(); }; document.head.appendChild(s); }));
const newCode = () => Array.from({length:4}, () => ABC[Math.random()*ABC.length|0]).join('');
const devTag = t => (t||'').replace(/[^a-z0-9]/gi,'').slice(-4).toUpperCase() || '----';
const R = { peer:null, code:'', conn:null, token:'', seen:0, approved:new Set(), pending:null, show:false, last:'', tries:0 };
function chip(st){ const c = $('#roomChip'); c.classList.toggle('on', st==='on'); c.classList.toggle('err', st==='err'); }
function drawCode(){ const on = R.conn && R.conn.open; document.body.classList.toggle('phone', !!on); $('#roomCode').textContent = on ? '' : (R.show && R.code ? R.code : ''); $('#roomLbl').textContent = on ? '📱 المقدّم متصل' : (R.show ? '📱 الغرفة' : '📱 إظهار رمز الغرفة'); }
function startRoom(){ if (R.peer && !R.peer.destroyed) return; loadPeer().then(() => openRoom(newCode())).catch(() => { chip('err'); $('#roomLbl').textContent = '📱 الربط يحتاج إنترنت'; }); }
function openRoom(code){
  const peer = new Peer(PREFIX + code, peerOpts()); R.peer = peer;
  peer.on('open', () => { R.code = code; R.tries = 0; drawCode(); chip(R.conn && R.conn.open ? 'on' : ''); });
  peer.on('connection', conn => {
    const token = (conn.metadata && conn.metadata.token) || '';
    conn.on('open', () => {
      const alive = R.conn && R.conn.open && R.conn !== conn && Date.now() - R.seen < 8000;
      const reject = k => { try { conn.send(JSON.stringify({k})); } catch(e){} setTimeout(() => { try { conn.close(); } catch(e){} }, 400); };
      if (alive && token !== R.token) return reject('busy');
      if (R.approved.has(token)) return accept(conn, token);
      if (R.pending) return reject('busy');
      R.pending = { conn, token };
      try { conn.send(JSON.stringify({k:'wait', tag:devTag(token)})); } catch(e){}
      $('#joinTag').textContent = devTag(token); $('#joinDev').textContent = conn.metadata && conn.metadata.dev ? String(conn.metadata.dev).slice(0,80) : 'نوع الجهاز غير معروف';
      $('#joinModal').classList.add('on');
    });
    conn.on('data', d => { if (R.conn === conn) onCmd(d); });
    conn.on('close', () => { if (R.pending && R.pending.conn === conn){ R.pending = null; $('#joinModal').classList.remove('on'); } if (R.conn === conn){ R.conn = null; R.token = ''; chip(''); drawCode(); } });
  });
  peer.on('disconnected', () => { chip('err'); setTimeout(() => { try { if (!peer.destroyed) peer.reconnect(); } catch(e){} }, Math.min(15000, 2000*(++R.tries))); });
  peer.on('error', e => { if (e.type === 'unavailable-id'){ try { peer.destroy(); } catch(_){}; openRoom(newCode()); } else if (/network|server-error|socket-error/.test(e.type)) chip('err'); });
  setInterval(push, 400);
}
function accept(conn, token){ if (R.conn && R.conn !== conn) try { R.conn.close(); } catch(e){} R.conn = conn; R.token = token; R.seen = Date.now(); R.approved.add(token); R.show = false; R.last = ''; drawCode(); chip('on'); push(); }
$('#joinOk').onclick = () => { const p = R.pending; R.pending = null; $('#joinModal').classList.remove('on'); if (p && p.conn.open) accept(p.conn, p.token); };
$('#joinNo').onclick = () => { const p = R.pending; R.pending = null; $('#joinModal').classList.remove('on'); if (!p) return; try { p.conn.send(JSON.stringify({k:'denied'})); } catch(e){} setTimeout(() => { try { p.conn.close(); } catch(e){} }, 300); };
$('#roomChip').onclick = () => { if (!R.conn || !R.conn.open){ R.show = !R.show; drawCode(); return; }
  confirmBox('فصل مقدّم المسابقة؟', 'يقدر بعدها مقدّم آخر يطلب الدخول بالرمز.', () => { const c = R.conn; try { c.send(JSON.stringify({k:'kicked'})); } catch(e){} R.approved.delete(R.token); R.conn = null; R.token = ''; setTimeout(() => { try { c.close(); } catch(e){} }, 300); chip(''); drawCode(); }); };

function push(){
  if (!R.conn || !R.conn.open) return;
  const on = S.phase === 'play' || S.phase === 'skip' || S.phase === 'done', x = on ? cur() : null, nx = on ? S.q[S.i+1] : S.q[0];
  const st = JSON.stringify({ k:'state', names:[nm(0),nm(1)], clk:S.clk.map(c => Math.ceil(c/1000)), turn:S.turn, wins:S.wins, phase:S.phase, cnt:S.cnt, paused:S.paused, step:S.step, win:S.win, cat:S.cat, undo:S.hist.length > 0,
    a:x ? x.a : '', alt:x ? x.alt || [] : [], f:x ? x.f : '', nf:nx ? nx.f : '', pray: window.BadirPray ? BadirPray.current() : null });
  if (st === R.last) return; R.last = st; try { R.conn.send(st); } catch(e){}
}
function onCmd(raw){
  let m; try { m = JSON.parse(raw); } catch(e){ return; }
  R.seen = Date.now(); if (m.k === 'ping' || document.querySelector('#confirmModal.on')) return;
  /* step يمنع الضغطة المكررة أو المتأخرة من الانطباق على صورة أخرى */
  if ((m.k === 'ok' || m.k === 'skip') && m.step === S.step) m.k === 'ok' ? correct() : skip();
  else if (m.k === 'undo') undo(); else if (m.k === 'pause') pause(!!m.on);   // المطلوب صريح (إيقاف أو متابعة) فلا تنعكس الضغطة المكررة
  else if (m.k === 'new' && (S.phase === 'done' || S.phase === 'idle')){ if (CATS.some(c => c.id === m.cat)) S.cat = m.cat; drawCats(); show('game'); newDuel(); }
  R.last = ''; push();
}

/* ---------- جهة المقدّم ---------- */
const P = { peer:null, conn:null, code:'', st:null, want:false, hb:0, to:0, retry:0, dev:'',
  token: Array.from(crypto.getRandomValues(new Uint8Array(8)), x => x.toString(36).padStart(2,'0')).join('') };
(async () => { try { const ua = navigator.userAgent; let model = '', os = '';
  const ios = ua.match(/(iPhone|iPad).*?OS (\d+)[_.](\d+)/), and = ua.match(/Android (\d+(?:\.\d+)?)(?:; ([^;)]+))?/);
  if (ios){ model = ios[1]; os = 'iOS ' + ios[2] + '.' + ios[3]; } else if (and){ os = 'Android ' + and[1]; if (and[2] && and[2].trim() !== 'K') model = and[2].trim(); }
  if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues){ const h = await navigator.userAgentData.getHighEntropyValues(['model']); if (h.model) model = h.model; }
  const br = /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox/.test(ua) ? 'Firefox' : /Safari/.test(ua) ? 'Safari' : '';
  P.dev = [model, os, br].filter(Boolean).join(' · '); } catch(e){} })();
const pChip = (st, t) => { const c = $('#pChip'); c.classList.toggle('on', st==='on'); c.classList.toggle('err', st==='err'); $('#pChipTxt').textContent = t; };
const pMsg = t => $('#pMsg').textContent = t || '';
$('#presenterBtn').onclick = () => { show('presenter'); setTimeout(() => $('#pCode').focus(), 50); };
$('#pExit').onclick = () => { pStop(''); try { P.peer && P.peer.destroy(); } catch(e){} P.peer = null; show('setup'); };
$('#pCode').addEventListener('input', e => e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4));
$('#pCode').addEventListener('keydown', e => { if (e.key === 'Enter') $('#pGo').click(); });
$('#pGo').onclick = () => { const c = $('#pCode').value.trim(); if (!/^[A-Z]{4}$/.test(c)) return pMsg('الرمز 4 حروف إنجليزية');
  P.code = c; P.want = true; pMsg('جارٍ الاتصال…'); pChip('', 'جارٍ الاتصال…'); loadPeer().then(pConnect).catch(() => pMsg('تعذّر تحميل أداة الربط — تأكد من الإنترنت')); };
function pConnect(){
  if (!P.want) return;
  const go = () => {
    const conn = P.peer.connect(PREFIX + P.code, { reliable:true, metadata:{ token:P.token, dev:P.dev } }); P.conn = conn;
    P.to = setTimeout(() => { if (!conn.open){ try { conn.close(); } catch(e){} pStop('لم تستجب الشاشة — تأكد من الرمز وأن المسابقة مفتوحة'); } }, 15000);
    conn.on('open', () => { clearTimeout(P.to); P.retry = 0; clearInterval(P.hb); P.hb = setInterval(() => { if (conn.open) try { conn.send('{"k":"ping"}'); } catch(e){} }, 2000); });
    conn.on('data', d => { let m; try { m = JSON.parse(d); } catch(e){ return; }
      if (m.k === 'wait'){ clearTimeout(P.to); pMsg('بانتظار موافقة الشاشة… رمز جهازك: ' + m.tag); return; }
      if (m.k === 'denied'){ P.conn = null; return pStop('رفضت الشاشة طلب الدخول'); }
      if (m.k === 'busy'){ P.conn = null; return pStop('يوجد مقدّم متصل بهذه الغرفة الآن'); }
      if (m.k === 'kicked'){ P.conn = null; return pStop('تم فصلك من الشاشة'); }
      if (m.k === 'state'){ if (!P.st){ pChip('on', 'متصل · ' + P.code); pMsg(''); $('#pJoin').style.display = 'none'; $('#pLive').classList.add('on'); } P.st = m; pRender(); } });
    conn.on('close', () => { if (P.conn !== conn) return; clearInterval(P.hb);
      if (P.want && P.st){ pChip('err','غير متصل'); pMsg('انقطع الاتصال — نعيد المحاولة…'); setTimeout(pConnect, Math.min(8000, 1500*(++P.retry))); } else pStop('انقطع الاتصال'); });
  };
  if (P.peer && !P.peer.destroyed && P.peer.open) return go();
  try { P.peer && P.peer.destroy(); } catch(e){}
  P.peer = new Peer(peerOpts()); P.peer.on('open', go);
  P.peer.on('error', e => { if (e.type === 'peer-unavailable') pStop('لا توجد شاشة بهذا الرمز'); else if (!P.st) pStop('تعذّر الاتصال بخادم الربط'); });
}
function pStop(msg){ P.want = false; clearInterval(P.hb); clearTimeout(P.to); P.st = null; $('#pLive').classList.remove('on'); $('#pJoin').style.display = ''; pChip('err','غير متصل'); pMsg(msg); }
const pSend = (k, x) => { if (P.conn && P.conn.open) try { P.conn.send(JSON.stringify(Object.assign({k}, x||{}))); } catch(e){} };

let pHtml = '';
function pRender(){
  const s = P.st, live = s.phase === 'play' || s.phase === 'skip';
  if (s.nf) load(s.nf);
  const btn = (k, t, c, off, d) => `<button class="btn ${c||''}" data-k="${k}" ${d||''} ${off ? 'disabled' : ''}>${t}</button>`;
  const pz = btn('pause', s.paused ? '▶ متابعة المسابقة' : '⏸ إيقاف المسابقة', 'pz ' + (s.paused ? 'go' : ''), false, `data-on="${s.paused ? '' : 1}"`);
  const pray = s.pray ? `<div class="pcard" style="text-align:center;font-weight:800">🕌 حان الآن وقت صلاة ${esc(s.pray)} — الرياض</div>` : '';
  let h = pray + `<div class="pvs">${[0,1].map(i => `<div class="pp ${i === s.turn && s.phase !== 'done' || s.win === i ? 'turn' : ''}" style="--tc:${TCOL[i]}"><span>${esc(s.names[i])}${s.wins[i] ? ' 🏆' + s.wins[i] : ''}</span><b>${s.clk[i]}</b></div>`).join('')}</div>`;
  if (live) h += `${pz}<div class="pcard pans"><small>${s.phase === 'skip' ? 'تخطّي — الصورة التالية بعد لحظات' : s.paused ? 'متوقفة مؤقتًا' : 'الإجابة (تظهر لك فقط)'}</small><b>${esc(s.a)}</b>${s.alt.length ? `<i>ويُقبل أيضًا: ${s.alt.map(esc).join('، ')}</i><br>` : ''}<img src="${esc(s.f)}" alt=""></div>
    <div class="pbig">${btn('ok','✓ صحيحة','ok', s.phase !== 'play' || s.paused)}${btn('skip','تخطّي','no', s.phase !== 'play' || s.paused)}</div>
    ${btn('undo','↩ تراجع','',!s.undo)}`;
  else if (s.phase === 'ready') h += `<div class="pcard pans"><small>استعدّوا، يبدأ ${esc(s.names[s.turn])}</small><b>${s.paused ? 'متوقفة مؤقتًا' : s.cnt || 'نجهّز الصور…'}</b></div>${pz}`;
  else h += `<div class="pcard pans">${s.phase === 'done' ? `<small>انتهى الوقت، والفائز</small><b style="color:${TCOL[s.win]}">${esc(s.names[s.win])}</b><i>آخر صورة: ${esc(s.a)}</i>` : '<b>جاهز للمواجهة</b>'}</div>
    ${s.phase === 'done' ? btn('undo','↩ تراجع عن النهاية (إرجاع 3 ثوانٍ)') : ''}
    <div style="font-weight:900">ابدأ مواجهة جديدة:</div><div class="pcats">${CATS.map(c => btn('new', c.icon + ' ' + c.name, c.id === s.cat ? 'primary' : '', false, `data-cat="${c.id}"`)).join('')}</div>`;
  if (h !== pHtml){ pHtml = h; $('#pLive').innerHTML = h; }
}
$('#pLive').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || b.disabled || !P.st) return; const k = b.dataset.k;
  if (k === 'ok' || k === 'skip'){ b.disabled = true; if (navigator.vibrate) navigator.vibrate(25); }
  pSend(k, { step:P.st.step, cat:b.dataset.cat, on:!!b.dataset.on }); });
})();
