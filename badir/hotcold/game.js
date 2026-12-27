(() => {
'use strict';
/* حار بارد: دولة مخفية، وكل تخمين يتلوّن حسب قرب حدوده منها.
   100 دولة: أسماؤها ومعلوماتها من duel/data.js (قسما خرائط الدول وأعلام الدول)، وأشكالها ومسافاتها في geo.js */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TCOL = ['#2b6fe8','#d9364a'], G = window.HOTGEO;
const NICK = { gb:'بريطانيا', cd:'الكونغو الديمقراطية' };   // أسماء أقصر لتناسب الأزرار
const LAND = (() => { const m = {}; for (const id of ['maps','flags']) for (const x of window.DUEL.find(c => c.id === id).items) m[(x.f.match(/(g\d\d|f-\w\w)\./) || [])[1]] = x;
  return G.c.map((g, i) => { const old = /^g\d\d$/.test(g.k), x = m[old ? g.k : 'f-' + g.k]; return x && { i, a:NICK[g.k] || x.a, info:x.i, f:old ? '../duel/' + x.f : `img/${g.k}.webp` }; }); })();
const ORDER = LAND.filter(Boolean).slice().sort((a, b) => a.a.localeCompare(b.a, 'ar')).map(x => x.i);
const REGS = [['g','الخليج والشام'],['f','أفريقيا'],['a','آسيا'],['e','أوروبا'],['m','الأمريكتان وأستراليا']];
/* الحرارة حسب أقصر مسافة بين الحدود (كم) */
const HEAT = [ { max:60, t:'تحترق', e:'🔥', c:'#dc1f30', ink:'#fff', s:'جارتها أو تكاد تلامسها' }, { max:800, t:'ساخنة', e:'🌶️', c:'#f97316', ink:'#2a1200', s:'قريبة جدًا' }, { max:2200, t:'دافئة', e:'☀️', c:'#fbbf24', ink:'#2a1a00', s:'اقتربتم' },
  { max:4500, t:'باردة', e:'💧', c:'#7dd3fc', ink:'#06283b', s:'ما زالت بعيدة' }, { max:Infinity, t:'متجمدة', e:'❄️', c:'#2f6fe0', ink:'#fff', s:'بعيدة جدًا' } ], HIT = { t:'وصلت', e:'✅', c:'#15803d', ink:'#fff' };
const heatOf = i => i === S.secret ? HIT : HEAT.find(h => G.dist[S.secret][i] < h.max);

/* ================= الحالة =================
   phase: idle | play | done (وصل أحد، أو انتهت الجولات، أو كُشف الجواب) */
const S = { names:['',''], players:1, tries:8, secret:-1, g:[], turn:0, first:0, wins:[0,0], phase:'idle', win:-1, step:0 };
const DEFN = i => S.players === 1 ? 'المتسابق' : ['المتسابق الأول','المتسابق الثاني'][i];
const nm = i => S.names[i].trim() || DEFN(i);
const used = i => S.g.filter(x => x.p === i).length;
const cnt = n => n === 1 ? 'تخمين واحد' : n === 2 ? 'تخمينان' : n < 11 ? n + ' تخمينات' : n + ' تخمينًا';
const left = i => S.tries ? S.tries - used(i) : Infinity;

/* ---------- الإعداد ---------- */
function drawSetup(){
  const inp = i => `<label class="team-in" style="--tc:${TCOL[i]}"><i></i><input data-i="${i}" maxlength="18" placeholder="${DEFN(i)}" aria-label="${DEFN(i)}" value="${esc(S.names[i])}"></label>`;
  $('#teams').classList.toggle('one', S.players === 1); $('#teams').innerHTML = S.players === 1 ? inp(0) : inp(0) + '<span class="vs">ضد</span>' + inp(1);
  $('#triesNote').textContent = !S.tries ? 'بلا حد: تستمر الجولات حتى الوصول إلى الدولة' : S.players === 1 ? `عند المتسابق ${cnt(S.tries)} ليصل إلى الدولة` : `لكل متسابق ${cnt(S.tries)}، بالتناوب على نفس الدولة`;
}
$('#teams').addEventListener('input', e => { if (e.target.dataset.i){ S.names[+e.target.dataset.i] = e.target.value; S.wins = [0,0]; } });
function seg(id, key, after){ $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S[key] = +b.dataset.v; $(id).querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b)); if (after) after(); drawSetup(); }); }
seg('#plSeg', 'players', () => { S.wins = [0,0]; S.first = 0; }); seg('#trSeg', 'tries');
function show(id){ document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); if (id === 'setup') requestAnimationFrame(fitSetup); }
function fitSetup(){ const sc = $('#setup'), c = $('#setupCard'); c.style.transform = `scale(${Math.min(1,(sc.clientWidth-32)/c.offsetWidth,(sc.clientHeight-32)/c.offsetHeight)})`; }
{ const ro = new ResizeObserver(fitSetup); ro.observe($('#setup')); ro.observe($('#setupCard')); }
drawSetup();
$('#startBtn').onclick = () => { show('game'); startRoom(); wait(); };

/* ---------- اختيار الدولة: لا تتكرر حتى تمر أغلب الدول (محفوظ في الجهاز) ---------- */
const SEEN = 'badir.hotcold.seen';
function pick(){
  let seen = []; try { seen = JSON.parse(localStorage.getItem(SEEN) || '[]'); } catch(e){}
  if (!Array.isArray(seen)) seen = [];
  seen = seen.slice(-Math.floor(ORDER.length * .7)); const pool = ORDER.filter(i => !seen.includes(i) && i !== S.secret), i = pool[Math.random()*pool.length|0];
  try { localStorage.setItem(SEEN, JSON.stringify(seen.concat(i))); } catch(e){}
  return i;
}

/* ---------- منطق اللعبة ---------- */
/* قبل الجولة: المقدّم يختار الدولة من جواله، أو يختارها الموقع عشوائيًا إن لم يكن هناك مقدّم */
function wait(){ Object.assign(S, { secret:-1, g:[], turn:S.first, phase:'idle', win:-1 }); S.step++; look(null); render(); }
function newGame(c){
  $('#endModal').classList.remove('on'); stopConfetti(); capOff();
  if (S.players === 1) S.first = 0;
  Object.assign(S, { secret:LAND[c] ? c : pick(), g:[], turn:S.first, phase:'play', win:-1 }); S.first = S.players === 2 ? 1 - S.first : 0; S.step++;
  look(null); render();
}
function guess(i){
  if (S.phase !== 'play' || !LAND[i] || S.g.some(x => x.i === i)) return;
  const p = S.turn; S.g.push({ i, p }); S.step++; const h = heatOf(i), k = HEAT.indexOf(h);
  if (i === S.secret){ S.phase = 'done'; S.win = p; S.wins[p]++; cap(`✅ ${LAND[i].a}!`, h); look(i); tone(880,.12); setTimeout(() => tone(1320,.25), 110); end(1700); }
  else {
    cap(`${h.e} ${LAND[i].a}: ${h.t}`, h, 2300); tone([760,620,480,340,240][k], .22, k > 2 ? 'triangle' : 'sine'); look(i);
    if (S.players === 2 && left(1 - p) > 0) S.turn = 1 - p;
    if (left(S.turn) <= 0) reveal();
  }
  render();
}
/* انتهت الجولات أو طُلب الجواب: لا فائز */
function reveal(){ if (S.phase !== 'play') return; S.phase = 'done'; S.win = -1; S.step++; setTimeout(() => tone(200,.6,'sawtooth'), 250); end(2300); render(); }
function undo(){
  if (S.phase === 'idle' || (S.phase === 'play' && !S.g.length)) return;
  $('#endModal').classList.remove('on'); stopConfetti(); capOff();
  if (S.phase === 'done' && S.win >= 0) S.wins[S.win]--;
  const l = S.g.pop(); if (l) S.turn = l.p; S.phase = 'play'; S.win = -1; S.step++; look(S.g.length ? S.g.at(-1).i : null); render();
}
function swap(i){ if (S.phase !== 'play' || S.g.length) return; S.secret = LAND[i] ? i : pick(); S.step++; render(); }
function end(ms){ const st = S.step; setTimeout(() => { if (S.phase === 'done' && S.step === st) { look(S.secret); render(); showEnd(); } }, ms); }
function showEnd(){
  const x = LAND[S.secret], w = S.win >= 0; $('#endCard').style.setProperty('--wc', w ? TCOL[S.win] : 'var(--ink)');
  $('#endT').textContent = w ? (S.players === 1 ? `🏆 وصل ${nm(0)} ${S.g.length === 1 ? 'من أول تخمين' : 'بعد ' + (S.g.length === 2 ? 'تخمينين' : cnt(S.g.length))}` : `🏆 وصل إليها ${nm(S.win)}`) : 'لم يصل أحد، والدولة هي';
  $('#endName').textContent = x.a; $('#endImg').src = x.f; $('#endInfo').textContent = x.info;
  $('#endScore').textContent = S.players === 2 ? `النتيجة: ${nm(0)} ${S.wins[0]} · ${nm(1)} ${S.wins[1]}` : S.wins[0] ? `الدول التي وصل إليها: ${S.wins[0]}` : '';
  $('#endModal').classList.add('on'); if (w) confetti([TCOL[S.win],'#f0a33a','#ffffff']);
}
function exit(){ S.phase = 'idle'; S.g = []; S.secret = -1; S.wins = [0,0]; S.first = 0; S.step++; stopConfetti(); capOff(); $('#endModal').classList.remove('on'); show('setup'); push(); }
let capT = 0;
function cap(t, h, ms){ const c = $('#cap'); clearTimeout(capT); c.textContent = t; c.style.background = h.c; c.style.color = h.ink; c.className = 'on'; if (ms) capT = setTimeout(capOff, ms); }
function capOff(){ clearTimeout(capT); $('#cap').className = ''; }

/* ---------- الخريطة ---------- */
const SMALL = 18, svg = $('#map'), V = { x:0, y:0, w:G.w, h:G.h }; let raf = 0;
svg.innerHTML = `<path class="land" d="${G.land}"/>` + ORDER.map(i => `<path class="c" data-i="${i}" d="${G.c[i].d}"/>`).join('') + ORDER.filter(i => G.c[i].s < SMALL).map(i => `<circle class="dot" data-i="${i}" cx="${G.c[i].x}" cy="${G.c[i].y}"/>`).join('') + '<text id="lab"></text>';
const lab = svg.querySelector('#lab');
/* الحركة السريعة: أثناء السحب والتقريب نحرّك الصورة المرسومة نفسها (transform)، ولا نعيد رسم الحدود إلا بعد التوقف.
   عنصر الخريطة ضعف حجم الإطار حتى لا تظهر حواف فارغة أثناء السحب. V المنظر الحالي، وC آخر منظر مرسوم */
const box = $('.mapbox'), C = { x:0, y:0, w:G.w }; let frame = 0, idleT = 0, moving = false;
const unit = w => Math.max(1, Math.min(box.clientWidth, box.clientHeight*G.w/G.h)) / w;   // بكسل لكل وحدة خريطة
const midY = v => v.y + v.w*G.h/G.w/2;
function sizes(w){ const px = 1/unit(w); svg.querySelectorAll('.dot').forEach(d => d.setAttribute('r', G.c[d.dataset.i].s > 16*px ? 0 : 5.5*px)); lab.setAttribute('font-size', 17*px); lab.setAttribute('stroke-width', 4*px); if (lab.dataset.i) lab.setAttribute('y', G.c[lab.dataset.i].y - 11*px); }
function commit(){ clearTimeout(idleT); cancelAnimationFrame(frame); frame = 0; moving = false; const k = unit(V.w), w = 2*box.clientWidth/k, h = 2*box.clientHeight/k;
  svg.setAttribute('viewBox', `${V.x + V.w/2 - w/2} ${midY(V) - h/2} ${w} ${h}`); svg.style.transform = ''; Object.assign(C, { x:V.x, y:V.y, w:V.w }); sizes(V.w); }
function shift(){ frame = 0; const k = unit(V.w); svg.style.transform = `translate(${(C.x + C.w/2 - V.x - V.w/2)*k}px,${(midY(C) - midY(V))*k}px) scale(${C.w/V.w})`; }
function setV(v){
  const w = Math.min(G.w, Math.max(110, v.w)), h = w*G.h/G.w; V.w = w; V.h = h; V.x = Math.min(G.w - w, Math.max(0, v.x)); V.y = Math.min(G.h - h, Math.max(0, v.y));
  moving = true; if (!frame) frame = requestAnimationFrame(shift); clearTimeout(idleT); idleT = setTimeout(() => { if (ptr.size) idleT = setTimeout(commit, 400); else commit(); }, 140);
}
function fly(t){ cancelAnimationFrame(raf); if (moving) commit(); sizes(Math.min(G.w, Math.max(110, t.w))); const a = { ...V }, t0 = performance.now(), D = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 650;
  (function f(n){ const k = Math.min(1, Math.max(0, (n - t0)/D)), e = 1 - (1-k)**3; setV({ x:a.x+(t.x-a.x)*e, y:a.y+(t.y-a.y)*e, w:a.w+(t.w-a.w)*e }); if (k < 1) raf = requestAnimationFrame(f); else commit(); })(t0); }
/* البعيدة تُعرض على خريطة العالم، والقريبة نقرّب عليها */
function look(i){ if (i === null || i === undefined){ lab.textContent = ''; lab.dataset.i = ''; return fly({ x:0, y:0, w:G.w }); }
  const c = G.c[i], k = HEAT.indexOf(heatOf(i)), w = k < 0 ? Math.max(260, c.s*2) : k < 2 ? Math.max(400, c.s*2) : k === 2 ? Math.max(800, c.s*1.6) : G.w, h = w*G.h/G.w;
  lab.textContent = LAND[i].a; lab.dataset.i = i; lab.setAttribute('x', c.x); fly({ x:c.x - w/2, y:c.y - h/2, w }); }
const zoom = (f, cx = V.x + V.w/2, cy = V.y + V.h/2) => { cancelAnimationFrame(raf); const w = Math.min(G.w, Math.max(110, V.w*f)), k = w/V.w; setV({ x:cx - (cx - V.x)*k, y:cy - (cy - V.y)*k, w }); };
$('#zIn').onclick = () => zoom(.7); $('#zOut').onclick = () => zoom(1.43); $('#zAll').onclick = () => fly({ x:0, y:0, w:G.w });
const at = (x, y) => { const b = box.getBoundingClientRect(), k = unit(V.w); return [V.x + V.w/2 + (x - b.x - b.width/2)/k, midY(V) + (y - b.y - b.height/2)/k]; };
const pos = i => { const b = box.getBoundingClientRect(), k = unit(V.w); return [b.x + b.width/2 + (G.c[i].x - V.x - V.w/2)*k, b.y + b.height/2 + (G.c[i].y - midY(V))*k]; };
svg.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.15 : .87, ...at(e.clientX, e.clientY)); }, { passive:false });
const ptr = new Map(); let gap = 0, down = null;
svg.addEventListener('pointerdown', e => { cancelAnimationFrame(raf); ptr.set(e.pointerId, [e.clientX, e.clientY]); svg.setPointerCapture(e.pointerId); gap = 0; down = ptr.size === 1 ? [e.clientX, e.clientY] : null; });
svg.addEventListener('pointermove', e => { const o = ptr.get(e.pointerId); if (!o) return; const [ax, ay] = at(...o), [bx, by] = at(e.clientX, e.clientY); ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 8){ ptr.set(e.pointerId, o); return; }
  if (ptr.size === 1) setV({ x:V.x + ax - bx, y:V.y + ay - by, w:V.w });
  else { const [a, b] = [...ptr.values()], d = Math.hypot(a[0]-b[0], a[1]-b[1]); if (gap && d) zoom(gap/d, ...at((a[0]+b[0])/2, (a[1]+b[1])/2)); gap = d; } });
svg.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 8) tap(e.clientX, e.clientY); down = null; });
for (const t of ['pointerup','pointercancel']) svg.addEventListener(t, e => { ptr.delete(e.pointerId); gap = 0; });
new ResizeObserver(() => { setV(V); commit(); }).observe(box);

/* ---------- العرض ---------- */
$('#legend').innerHTML = HEAT.slice().reverse().map(h => `<span style="background:${h.c};color:${h.ink}">${h.e} ${h.t}</span>`).join('');
/* أسماء الدول لا تُعرض على الشاشة (تكشف الخيارات للاعبين): القائمة في جوال المقدّم فقط.
   بدون جوال يكون هذا الجهاز جهاز التقديم: يضغط المقدّم الدولة على الخريطة ثم يؤكدها، فلا تُحسب الضغطة الخاطئة */
let sel = -1;
function choose(i){
  if (i >= 0 && i === sel){ sel = -1; choose(-1); return guess(i); }
  sel = i; svg.querySelectorAll('.sel').forEach(e => e.classList.remove('sel')); $('#sure').hidden = i < 0; if (i < 0) return;
  capOff(); $('#sureN').textContent = LAND[i].a; svg.querySelectorAll(`[data-i="${i}"]`).forEach(e => e.classList.add('sel'));
}
$('#sureY').onclick = () => { if (localMode() && sel >= 0) choose(sel); }; $('#sureX').onclick = () => choose(-1);
function tap(x, y){
  if (!localMode() || S.phase !== 'play') return;
  if (moving) commit();
  /* الدول الصغيرة (ذات النقطة) تُقبل بالضغط قريبًا منها، وإن تلاصقت نقاطها نقرّب الخريطة أولًا ليضغط المقدّم الصحيحة */
  const e = document.elementFromPoint(x, y), hit = e && e.matches('#map .c') ? +e.dataset.i : -1;
  const near = ORDER.filter(i => G.c[i].s < 30).map(i => { const [bx, by] = pos(i); return [Math.hypot(bx - x, by - y), i]; }).sort((a, b) => a[0] - b[0]);
  if (near[0][0] < 14 && near[1][0] < 26 && V.w > 200 || hit >= 0 && V.w > 200 && G.c[hit].s*unit(V.w) < 24){ const [cx, cy] = at(x, y), w = Math.max(120, V.w*.25); choose(-1); return fly({ x:cx - w/2, y:cy - w*G.h/G.w/2, w }); }
  const i = hit >= 0 && G.c[hit].s < SMALL ? hit : near[0][0] < (hit >= 0 ? 7 : 14) && G.c[near[0][1]].s < SMALL ? near[0][1] : hit;
  choose(i >= 0 && !S.g.some(g => g.i === i) ? i : -1);
}
$('#bRnd').onclick = () => { if (localMode() && S.phase === 'idle'){ newGame(); } };
const roundsTxt = i => S.tries ? `باقي ${Math.max(0, left(i))} من ${S.tries}` : used(i) ? cnt(used(i)) : 'لم يخمّن بعد';
function render(){
  const done = S.phase === 'done', m = new Map(S.g.map(x => [x.i, x]));
  $('#game').classList.toggle('solo', S.players === 1);
  for (const i of [0,1]){ const p = $('#pl'+i), mine = S.g.filter(x => x.p === i); p.style.setProperty('--tc', TCOL[i]); p.classList.toggle('turn', done ? S.win === i : i === S.turn);
    p.querySelector('.nm').textContent = nm(i); p.querySelector('.bdg').textContent = done ? 'وصل!' : 'دورك'; p.querySelector('.ck').textContent = S.tries ? Math.max(0, left(i)) : used(i); p.querySelector('.cl').textContent = S.tries ? 'تخمينات باقية' : 'عدد التخمينات'; p.querySelector('.wn').textContent = S.wins[i] ? `🏆 ${S.wins[i]}` : '';
    p.querySelector('.hs').innerHTML = mine.map(x => `<i style="background:${heatOf(x.i).c}" title="${esc(LAND[x.i].a)}"></i>`).join(''); }
  svg.querySelectorAll('.c,.dot').forEach(e => { const i = +e.dataset.i, x = m.has(i) || (done && i === S.secret); e.style.fill = x ? heatOf(i).c : ''; e.classList.toggle('g', x); });
  $('#hist').innerHTML = S.g.map(x => { const h = heatOf(x.i); return `<span style="background:${h.c};color:${h.ink}">${h.e} ${esc(LAND[x.i].a)}</span>`; }).join('');
  const idle = S.phase === 'idle', off = S.phase !== 'play'; $('#pick').hidden = !idle;
  choose(-1); $('#gMsg').textContent = off ? '' : `اضغط على الخريطة الدولة التي قالها ${nm(S.turn)}`;
  const l = S.g.at(-1); $('#qT').textContent = done ? 'انتهت الجولة' : idle ? 'بانتظار اختيار الدولة المخفية' : l ? `${LAND[l.i].a}: ${heatOf(l.i).t}، ${heatOf(l.i).s || ''}` : 'أي دولة نخفيها؟ ابدأ بأي تخمين';
  $('#bUndo').disabled = !S.g.length && !done; $('#bShow').disabled = off; push();
}
const localMode = () => !document.body.classList.contains('phone');
for (const [id, fn] of [['bUndo',undo],['again',() => newGame()],['bShow',() => confirmBox('كشف الدولة؟', 'تنتهي الجولة بدون فائز.', reveal)]]) $('#'+id).onclick = e => { e.currentTarget.blur(); if (localMode()) fn(); };
$('#endBtn').onclick = () => confirmBox('الخروج من اللعبة؟', 'ترجع لاختيار المتسابقين وعدد الجولات.', exit);
$('#toSetup').onclick = exit;
function confirmBox(t, p, yes){ $('#cfT').textContent = t; $('#cfP').textContent = p; $('#confirmModal').classList.add('on'); $('#cfYes').onclick = () => { $('#confirmModal').classList.remove('on'); yes(); }; }
$('#cfNo').onclick = () => $('#confirmModal').classList.remove('on');
/* عند اتصال جوال المقدّم أو فصله تتغير صلاحية أزرار الشاشة */
new MutationObserver(() => { if ($('#game').classList.contains('on')) render(); }).observe(document.body, { attributes:true, attributeFilter:['class'] });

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
const PEER_SRC = '../assets/peerjs.min.js', PREFIX = 'badir-hotcold-', ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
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
  const st = JSON.stringify({ k:'state', names:[nm(0),nm(1)], players:S.players, left:[0,1].map(roundsTxt), wins:S.wins, turn:S.turn, phase:S.phase, win:S.win, step:S.step, secret:S.secret,
    g:S.g.map(x => [x.i, HEAT.indexOf(heatOf(x.i))]), pray: window.BadirPray ? BadirPray.current() : null });
  if (st === R.last) return; R.last = st; try { R.conn.send(st); } catch(e){}
}
function onCmd(raw){
  let m; try { m = JSON.parse(raw); } catch(e){ return; }
  R.seen = Date.now(); if (m.k === 'ping' || document.querySelector('#confirmModal.on')) return;
  /* step يمنع الضغطة المكررة أو المتأخرة */
  if (m.step === S.step){
    if (m.k === 'guess') guess(+m.i); else if (m.k === 'swap') swap(m.i === undefined || m.i === '' ? -1 : +m.i); else if (m.k === 'reveal') reveal(); else if (m.k === 'undo') undo();
    else if (m.k === 'new' && S.phase !== 'play'){ show('game'); newGame(m.i === undefined || m.i === '' ? -1 : +m.i); }
  }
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

let pHtml = '', ask = -1, reg = 'g';
function pRender(){
  const s = P.st, btn = (k, t, c, off) => `<button class="btn ${c||''}" data-k="${k}" ${off ? 'disabled' : ''}>${t}</button>`, H = k => k < 0 ? HIT : HEAT[k];
  if (ask !== s.step) ask = -1;   // تأكيد الكشف يخص هذه اللحظة فقط
  const m = new Map(s.g), last = s.g.at(-1);
  const sel = `<select class="btn" id="pSel" aria-label="اختر الدولة المخفية بنفسك"><option value="">📋 اختر الدولة بنفسك</option>${REGS.map(([k, n]) => `<optgroup label="${n}">${ORDER.filter(i => G.c[i].r === k).map(i => `<option value="${i}">${esc(LAND[i].a)}</option>`).join('')}</optgroup>`).join('')}</select>`;
  let h = s.pray ? `<div class="pcard" style="text-align:center;font-weight:800">🕌 حان الآن وقت صلاة ${esc(s.pray)} — الرياض</div>` : '';
  h += `<div class="pvs ${s.players === 1 ? 'one' : ''}">${[0,1].slice(0, s.players).map(i => `<div class="pp ${(s.phase === 'done' ? s.win : s.turn) === i ? 'turn' : ''}" style="--tc:${TCOL[i]}"><span>${esc(s.names[i])}${s.wins[i] ? ' 🏆' + s.wins[i] : ''}</span><b>${s.left[i]}</b></div>`).join('')}</div>`;
  if (s.phase === 'idle' || !LAND[s.secret]) h += `<div class="pcard pans"><b>حدّد الدولة المخفية</b></div>${btn('new','🎲 اختيار عشوائي','primary')}<div class="psub">${sel}</div>`;
  else {
    const x = LAND[s.secret], done = s.phase === 'done';
    h += `<div class="pcard psec"><img src="${esc(x.f)}" alt=""><div><small>${done ? (s.win >= 0 ? 'وصل إليها ' + esc(s.names[s.win]) : 'لم يصل أحد') : 'الدولة المخفية (تظهر لك فقط)'}</small><b>${esc(x.a)}</b>${last ? `<i>آخر تخمين: ${esc(LAND[last[0]].a)} ${H(last[1]).e} ${H(last[1]).t}</i>` : ''}</div></div>`;
    if (done) h += btn('new','🎲 دولة جديدة عشوائية','primary') + `<div class="psub">${sel}</div>` + btn('undo','↩ تراجع عن آخر تخمين');
    else h += (s.g.length ? `<div class="psub two">${btn('undo','↩ تراجع')}${btn('reveal', ask === s.step ? 'اضغط ثانية للتأكيد' : '👁 كشف وإنهاء', ask === s.step ? 'no' : '')}</div>`
        : `<div class="psub two">${btn('swap','🔄 دولة ثانية')}${sel}</div>`)
      + `<div style="font-weight:900">اضغط الدولة التي قالها ${esc(s.names[s.turn])}:</div><div class="regs">${REGS.map(([k, n]) => `<button class="rg ${k === reg ? 'on' : ''}" data-r="${k}">${n}</button>`).join('')}</div><div class="plist" data-r="${reg}">${ORDER.filter(i => G.c[i].r === reg).map(i => { const k = m.get(i), t = k !== undefined && H(k); return `<button class="co" data-k="guess" data-i="${i}" ${t ? `disabled style="background:${t.c};color:${t.ink}"` : ''}>${t ? t.e + ' ' : ''}${esc(LAND[i].a)}</button>`; }).join('')}</div>`;
  }
  if (h !== pHtml){ pHtml = h; const o = $('#pLive .plist'), y = o && o.dataset.r === reg ? o.scrollTop : 0; $('#pLive').innerHTML = h; const n = $('#pLive .plist'); if (n) n.scrollTop = y; }
}
$('#pLive').addEventListener('click', e => { const g = e.target.closest('[data-r].rg'); if (g){ reg = g.dataset.r; pRender(); return; }
  const b = e.target.closest('[data-k]'); if (!b || b.disabled || !P.st) return; const k = b.dataset.k;
  if (k === 'reveal' && ask !== P.st.step){ ask = P.st.step; pRender(); return; }
  if (navigator.vibrate) navigator.vibrate(20); pSend(k, { step:P.st.step, i:b.dataset.i }); });
$('#pLive').addEventListener('change', e => { if (e.target.id === 'pSel' && e.target.value !== '' && P.st) pSend(P.st.phase === 'play' ? 'swap' : 'new', { step:P.st.step, i:e.target.value }); });
})();
