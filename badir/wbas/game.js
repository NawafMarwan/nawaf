(() => {
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ================= بنك الأسئلة =================
   كل سؤال: قائمة إجابات صحيحة مرتّبة من الأشهر (الأكثر توقعًا) إلى الأقل.
   في وضع 6/8/10 تُعرض أول N إجابة، فلا يدخل السؤال إلا وضعًا تكفيه إجاباته. */
const BANK = [
 {c:'شرعي', q:'اذكر القرّاء العشرة', a:['نافع','ابن كثير','أبو عمرو البصري','ابن عامر','عاصم','حمزة','الكسائي','أبو جعفر','يعقوب','خلف العاشر']},
 {c:'شرعي', q:'اذكر رواة القراءات المشهورين', a:['حفص','شعبة','ورش','قالون','البزّي','قنبل','الدوري','السوسي','هشام','ابن ذكوان']},
 {c:'شرعي', q:'اذكر سورًا مدنية', a:['البقرة','آل عمران','النساء','المائدة','الأنفال','التوبة','النور','الأحزاب','الحجرات','الحشر']},
 {c:'شرعي', q:'اذكر أسماء الله الحسنى الواردة في آخر سورة الحشر', a:['الملك','القدوس','السلام','المؤمن','المهيمن','العزيز','الجبار','المتكبر','الخالق','البارئ']},
 {c:'شرعي', q:'اذكر أنبياء ذُكروا في سورة الأنعام (الآيات 83–86)', a:['إبراهيم','نوح','داود','سليمان','أيوب','يوسف','موسى','هارون','زكريا','يحيى']},
 {c:'شرعي', q:'اذكر أسماءً لسورة الفاتحة', a:['أم الكتاب','السبع المثاني','أم القرآن','الحمد','الشافية','الكافية','الوافية','الأساس','الصلاة','الرقية']},
 {c:'شرعي', q:'اذكر مؤلفات ابن القيم', a:['زاد المعاد','مدارج السالكين','إعلام الموقعين','الجواب الكافي (الداء والدواء)','الفوائد','الروح','الوابل الصيب','طريق الهجرتين','حادي الأرواح','إغاثة اللهفان']},
 {c:'تاريخ', q:'اذكر شعراء المعلقات', a:['امرؤ القيس','زهير بن أبي سلمى','عنترة بن شداد','طرفة بن العبد','لبيد بن ربيعة','عمرو بن كلثوم','الحارث بن حلّزة','النابغة الذبياني','الأعشى','عبيد بن الأبرص']},
 {c:'تاريخ', q:'اذكر سلاطين دولة المماليك', a:['قطز','بيبرس','قلاوون','الناصر محمد بن قلاوون','قايتباي','قانصوه الغوري','طومان باي','الأشرف خليل','برقوق','برسباي']},
 {c:'تاريخ', q:'اذكر دولًا يمر بها نهر النيل أو تقع في حوضه', a:['مصر','السودان','إثيوبيا','جنوب السودان','أوغندا','كينيا','تنزانيا','رواندا','بوروندي','الكونغو الديمقراطية']},
 {c:'شرعي', q:'اذكر العشرة المبشّرين بالجنة', a:['أبو بكر الصديق','عمر بن الخطاب','عثمان بن عفان','علي بن أبي طالب','عبد الرحمن بن عوف','سعد بن أبي وقاص','الزبير بن العوام','طلحة بن عبيد الله','أبو عبيدة بن الجراح','سعيد بن زيد']},
 {c:'سيرة', q:'اذكر أمهات المؤمنين (زوجات النبي ﷺ)', a:['خديجة بنت خويلد','عائشة بنت أبي بكر','حفصة بنت عمر','أم سلمة','سودة بنت زمعة','زينب بنت جحش','صفية بنت حيي','ميمونة بنت الحارث','جويرية بنت الحارث','أم حبيبة']},
 {c:'سيرة', q:'اذكر غزوات غزاها النبي ﷺ', a:['بدر','أحد','الخندق (الأحزاب)','فتح مكة','خيبر','تبوك','حنين','بني قريظة','بني المصطلق','الطائف']},
 {c:'شرعي', q:'اذكر أسماءً ليوم القيامة وردت في القرآن الكريم', a:['يوم القيامة','الساعة','يوم الدين','الآخرة','القارعة','الحاقة','الغاشية','يوم الحساب','الطامة الكبرى','الصاخّة']},
 {c:'سيرة', q:'اذكر أسماء النبي ﷺ وألقابه', a:['محمد','أحمد','المصطفى','الأمين','الصادق','البشير','النذير','الماحي','الحاشر','العاقب']},
 {c:'تاريخ', q:'اذكر مدنًا كانت عواصم للخلافة أو الدولة الإسلامية', a:['المدينة المنورة','دمشق','بغداد','إسطنبول','القاهرة','الكوفة','قرطبة','سامراء','الرقة','حرّان']},
 {c:'تاريخ', q:'اذكر دولًا إسلامية قامت عبر التاريخ', a:['الدولة العباسية','الدولة الأموية','الدولة العثمانية','الدولة الأيوبية','دولة المماليك','الدولة الفاطمية','الدولة السلجوقية','دولة المرابطين','دولة الموحدين','الدولة الغزنوية']},
 {c:'تاريخ', q:'اذكر معارك مشهورة في التاريخ الإسلامي بعد وفاة النبي ﷺ', a:['اليرموك','القادسية','حطين','عين جالوت','نهاوند','الزلاقة','ملاذكرد','ذات الصواري','بلاط الشهداء','موهاكس']},
 {c:'تاريخ', q:'اذكر علماء مسلمين اشتهروا في العلوم والطب', a:['ابن سينا','الخوارزمي','ابن الهيثم','أبو بكر الرازي','جابر بن حيان','البيروني','الزهراوي','ابن النفيس','الإدريسي','ابن رشد']},
 {c:'تاريخ', q:'اذكر سلاطين الدولة العثمانية', a:['محمد الفاتح','سليمان القانوني','عبد الحميد الثاني','عثمان الأول','سليم الأول','أورخان غازي','مراد الثاني','بايزيد الأول','مراد الأول','أحمد الأول']},
 {c:'تاريخ', q:'اذكر خلفاء الدولة الأموية', a:['معاوية بن أبي سفيان','عمر بن عبد العزيز','عبد الملك بن مروان','يزيد بن معاوية','هشام بن عبد الملك','الوليد بن عبد الملك','مروان بن الحكم','سليمان بن عبد الملك','مروان بن محمد','يزيد بن عبد الملك']},
 {c:'تاريخ', q:'اذكر خلفاء الدولة العباسية', a:['هارون الرشيد','أبو جعفر المنصور','المأمون','أبو العباس السفاح','المعتصم','المهدي','الأمين','المتوكل','الواثق','المستعصم']},
 {c:'سيرة', q:'اذكر صحابة من كتّاب الوحي للنبي ﷺ', a:['زيد بن ثابت','علي بن أبي طالب','عثمان بن عفان','معاوية بن أبي سفيان','أبي بن كعب','أبو بكر الصديق','عمر بن الخطاب','عبد الله بن أرقم','خالد بن سعيد بن العاص','شرحبيل بن حسنة']},
 {c:'شرعي', q:'اذكر كتب الحديث المشهورة', a:['صحيح البخاري','صحيح مسلم','سنن أبي داود','جامع الترمذي','سنن النسائي','سنن ابن ماجه','موطأ مالك','مسند أحمد']},
 {c:'شرعي', q:'اذكر أسماء ملائكة ورد ذكرهم في الكتاب والسنة', a:['جبريل','ميكائيل','إسرافيل','مالك (خازن النار)','ملك الموت','منكر','نكير','هاروت','ماروت']},
 {c:'شرعي', q:'اذكر سورًا من القرآن تبدأ بالحروف المقطعة', a:['البقرة','آل عمران','يس','مريم','طه','ص','ق','الأعراف','يوسف','القلم']},
 {c:'سيرة', q:'اذكر أبناء النبي ﷺ وبناته', a:['فاطمة','إبراهيم','زينب','رقية','أم كلثوم','القاسم','عبد الله']},
 {c:'شرعي', q:'اذكر سورًا سُمّيت بأسماء حيوانات أو حشرات', a:['البقرة','الفيل','النحل','النمل','العنكبوت','الأنعام']},
 {c:'شرعي', q:'اذكر سورًا سُمّيت بأسماء أنبياء', a:['يوسف','يونس','إبراهيم','محمد','نوح','هود']},
 {c:'شرعي', q:'اذكر أسماءً لمكة المكرمة وردت في القرآن الكريم', a:['مكة','بكة','أم القرى','البلد الأمين','البلد','البلدة']},
 {c:'سيرة', q:'اذكر أبرز أحداث السنة الأولى والثانية للهجرة', a:['بناء المسجد النبوي','غزوة بدر','المؤاخاة بين المهاجرين والأنصار','تحويل القبلة','فرض صيام رمضان','وثيقة المدينة','فرض زكاة الفطر','الأذان']},
 {c:'تاريخ', q:'اذكر مدنًا فتحها المسلمون في عهد عمر بن الخطاب', a:['القدس','دمشق','المدائن','الإسكندرية','حمص','تستر']},
 {c:'سيرة', q:'اذكر صحابة لُقّبوا بألقاب مشهورة (اذكر اللقب)', a:['الصديق (أبو بكر)','الفاروق (عمر)','ذو النورين (عثمان)','سيف الله المسلول (خالد)','أمين الأمة (أبو عبيدة)','أسد الله (حمزة)','حواري الرسول (الزبير)','ترجمان القرآن (ابن عباس)']},
 {c:'شرعي', q:'اذكر أنبياء ذكر القرآن قصصهم مع أقوامهم', a:['موسى','نوح','هود','صالح','لوط','شعيب','إبراهيم','يونس','عيسى','إلياس']},
];
const POINTS = { 6:[30,24,18,13,9,6], 8:[25,20,16,12,10,8,5,4], 10:[20,17,14,12,10,8,7,5,4,3] };

/* ================= الحالة ================= */
const S = { names:['الأذكياء','الأقوياء'], mode:6, rounds:5, round:0, scores:[0,0], used:new Set(), cur:null, rev:[], strikes:0, rp:[0,0], over:false };
// rev[k]: 0 مخفية · 1 للفريق الأول · 2 للفريق الثاني · 3 كُشفت بلا نقاط
let muted = false;

/* الخلفية */
[{x:8,y:12,s:46,c:'#7c3aed',d:'19s'},{x:70,y:6,s:38,c:'#db2777',d:'23s'},{x:82,y:62,s:52,c:'#6d28d9',d:'27s'},{x:22,y:70,s:40,c:'#b45309',d:'21s'},{x:46,y:38,s:30,c:'#a855f7',d:'17s'},{x:-6,y:40,s:34,c:'#ec4899',d:'25s'}]
.forEach((b,i) => { const el = document.createElement('div'); el.className = 'bub';
  el.style.cssText = `left:${b.x}%;top:${b.y}%;width:${b.s}vmax;height:${b.s}vmax;margin:-${b.s/2}vmax 0 0 -${b.s/2}vmax`;
  const r = n => (Math.random()*2-1)*n;
  el.innerHTML = `<i style="--c:${b.c};--d:${b.d};--x1:${r(6)}vmax;--y1:${r(6)}vmax;--x2:${r(6)}vmax;--y2:${r(6)}vmax;animation-delay:-${i*3}s"></i>`;
  $('#bg').appendChild(el); });

/* الإعداد */
function seg(id, key){ $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S[key] = +b.dataset.v; $(id).querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b)); }); }
seg('#modeSeg','mode');
$('#roundStep').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.rounds = Math.max(1, Math.min(20, S.rounds + +b.dataset.d)); $('#roundVal').textContent = S.rounds; });
function show(id){ document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); if (id === 'setup') requestAnimationFrame(fitSetup); }
function fitSetup(){ const sc = $('#setup'), c = $('#setupCard'); c.style.transform = `scale(${Math.min(1,(sc.clientWidth-32)/c.offsetWidth,(sc.clientHeight-32)/c.offsetHeight)})`; }
{ const ro = new ResizeObserver(fitSetup); ro.observe($('#setup')); ro.observe($('#setupCard')); }
if (document.fonts) document.fonts.ready.then(fitSetup);
$('#startBtn').onclick = () => {
  S.names = [$('#n1').value.trim() || 'الأذكياء', $('#n2').value.trim() || 'الأقوياء'];
  newMatch(); show('game'); startRoom();
};

/* ================= منطق اللعبة ================= */
function pool(){ return BANK.map((q,i) => ({...q, i})).filter(q => q.a.length >= S.mode && !S.used.has(q.i)); }
function newMatch(){
  S.round = 0; S.scores = [0,0]; S.over = false; stopConfetti();
  document.querySelectorAll('.n1').forEach(e => e.textContent = S.names[0]);
  document.querySelectorAll('.n2').forEach(e => e.textContent = S.names[1]);
  $('#sc1n').textContent = S.names[0]; $('#sc2n').textContent = S.names[1];
  $('#rTot').textContent = S.rounds;
  if (pool().length < S.rounds) S.used.clear();     // نعيد التدوير إذا نفدت الأسئلة
  nextRound();
}
function nextRound(){
  if (S.round >= S.rounds){ endMatch(); return; }
  const p = pool(); if (!p.length){ S.used.clear(); return nextRound(); }
  const q = p[Math.random()*p.length|0];
  S.used.add(q.i); S.round++;
  S.cur = { q:q.q, c:q.c, ans: q.a.slice(0, S.mode).map((t,k) => ({ t, p:POINTS[S.mode][k] })) };
  S.rev = S.cur.ans.map(() => 0); S.strikes = 0; S.rp = [0,0];
  buildBoard(); render();
}
function buildBoard(){
  const n = S.mode, half = n/2, A = $('#colA'), B = $('#colB');
  A.innerHTML = ''; B.innerHTML = '';
  S.cur.ans.forEach((a,k) => {
    const t = document.createElement('div'); t.className = 'tile'; t.dataset.k = k;
    t.innerHTML = `<div class="in"><div class="f"><span>${k+1}</span></div><div class="b"><span>${esc(a.t)}</span><b>${a.p}</b></div></div>`;
    (k < half ? A : B).appendChild(t);
  });
  sizeTiles();
}
function sizeTiles(){
  const n = S.mode/2, c = $('.center'); if (!c) return;
  const avail = c.clientHeight - $('.qbox').offsetHeight - $('.strip').offsetHeight - 70;
  const th = Math.max(34, Math.min(70, (avail - (n-1)*14) / n));
  $('#board').style.setProperty('--th', th + 'px');
}
new ResizeObserver(sizeTiles).observe($('#game'));
function render(){
  $('#qText').textContent = S.cur.q; $('#qCat').textContent = S.cur.c;
  $('#rNo').textContent = S.round; $('#rTot').textContent = S.rounds;
  $('#rp1').textContent = S.rp[0]; $('#rp2').textContent = S.rp[1];
  $('#sc1p').textContent = S.scores[0]; $('#sc2p').textContent = S.scores[1];
  $('#sc1').classList.toggle('lead', S.scores[0] > S.scores[1]); $('#sc2').classList.toggle('lead', S.scores[1] > S.scores[0]);
  document.querySelectorAll('#strikes i').forEach((e,k) => e.classList.toggle('on', k < S.strikes));
  document.querySelectorAll('.tile').forEach(t => { const v = S.rev[+t.dataset.k];
    t.classList.toggle('rev', !!v); t.classList.toggle('w1', v === 1); t.classList.toggle('w2', v === 2); t.classList.toggle('late', v === 3); });
  $('#cNext').textContent = S.round >= S.rounds ? 'النتيجة النهائية 🏆' : 'الجولة التالية ←';
}
/* كشف إجابة: team = 1 أو 2 (تُضاف نقاطها لذلك الفريق فورًا) أو 0 (كشف بلا نقاط) — يمكن منح النقاط في كل إجابة */
function reveal(k, team){
  if (S.over || k < 0 || k >= S.rev.length || S.rev[k]) return;
  const p = S.cur.ans[k].p;
  if (team === 1 || team === 2){ S.rev[k] = team; S.scores[team-1] += p; S.rp[team-1] += p; tone(880,.12); setTimeout(() => tone(1320,.18), 120); }
  else { S.rev[k] = 3; tone(520,.12); }
  render();
}
function undo(k){
  const v = S.rev[k]; if (!v) return;
  if (v === 1 || v === 2){ const p = S.cur.ans[k].p; S.scores[v-1] -= p; S.rp[v-1] -= p; }
  S.rev[k] = 0; render();
}
function strike(){
  if (S.strikes >= 3) return;
  S.strikes++;
  const bx = $('#bigX'); bx.innerHTML = '<i>✗</i>'.repeat(S.strikes); bx.classList.remove('on'); void bx.offsetWidth; bx.classList.add('on');
  clearTimeout(S.xt); S.xt = setTimeout(() => bx.classList.remove('on'), 950);
  tone(150,.45,'sawtooth'); render();
}
function unstrike(){ if (S.strikes > 0){ S.strikes--; render(); } }
function revealAll(){ S.cur.ans.forEach((a,k) => { if (!S.rev[k]) S.rev[k] = 3; }); tone(520,.15); render(); }   // كشف المتبقي بلا نقاط
function confirmBox(t, p, yes){ $('#cfT').textContent = t; $('#cfP').textContent = p; $('#confirmModal').classList.add('on'); $('#cfYes').onclick = () => { $('#confirmModal').classList.remove('on'); yes(); }; }
$('#cfNo').onclick = () => $('#confirmModal').classList.remove('on');
function goNext(){ nextRound(); }
function endMatch(){
  S.over = true;
  const [a,b] = S.scores, w = a === b ? 0 : (a > b ? 1 : 2);
  $('#endCard').style.setProperty('--wc', w === 1 ? 'var(--t1)' : w === 2 ? 'var(--t2)' : 'var(--gold)');
  $('#endTitle').textContent = w ? 'انتهت المسابقة — الفوز لفريق' : 'انتهت المسابقة بالتعادل';
  $('#endName').textContent = w ? S.names[w-1] : 'تعادل!';
  $('#endSub').textContent = `${S.names[0]} ${a} — ${b} ${S.names[1]}`;
  $('#endModal').classList.add('on');
  confetti(w === 1 ? ['#2b7fff','#ffd166','#fff'] : w === 2 ? ['#ef3b4f','#ffd166','#fff'] : ['#ffd166','#a78bfa','#fff']);
}
$('#again').onclick = () => { $('#endModal').classList.remove('on'); newMatch(); };
$('#toSetup').onclick = () => { $('#endModal').classList.remove('on'); stopConfetti(); show('setup'); };
// احتياط بلا جوال: النقر على المربع يكشفه بلا نقاط · Shift+رقم للفريق الأول · Alt+رقم للفريق الثاني
/* التحكم من الشاشة نفسها (حين لا يكون جوال المقدّم متصلًا) */
const localMode = () => !document.body.classList.contains('phone');
$('#board').addEventListener('click', e => { if (!localMode()) return; const t = e.target.closest('.tile'); if (!t) return;
  const k = +t.dataset.k, v = S.rev[k], a = S.cur.ans[k];
  $('#pkT').textContent = `الإجابة رقم ${k+1} · ${a.p} نقطة`;
  $('#pkA').textContent = a.t;
  if (v){ $('#pkP').textContent = v === 3 ? 'كُشفت بلا نقاط' : `مُنحت لـ ${S.names[v-1]}`;
    $('#pkB').innerHTML = `<button class="btn" data-u="${k}">↺ تراجع عن كشفها</button><button class="btn" data-x="1">إغلاق</button>`; }
  else { $('#pkP').textContent = 'لمن تُحسب هذه الإجابة؟';
    $('#pkB').innerHTML = `<button class="btn" style="background:linear-gradient(180deg,var(--t1),var(--t1d));color:#fff;border:0" data-r="${k}" data-t="1">${esc(S.names[0])}</button><button class="btn" style="background:linear-gradient(180deg,var(--t2),var(--t2d));color:#fff;border:0" data-r="${k}" data-t="2">${esc(S.names[1])}</button><button class="btn" data-r="${k}" data-t="0">كشف بلا نقاط</button><button class="btn" data-x="1">إلغاء</button>`; }
  $('#pickModal').classList.add('on'); });
$('#pkB').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('#pickModal').classList.remove('on');
  if (b.dataset.r !== undefined) reveal(+b.dataset.r, +b.dataset.t); else if (b.dataset.u !== undefined) undo(+b.dataset.u); });
$('#pickModal').addEventListener('click', e => { if (e.target.id === 'pickModal') $('#pickModal').classList.remove('on'); });
$('#cX').onclick = () => localMode() && strike(); $('#cUnX').onclick = () => localMode() && unstrike();
$('#cAll').onclick = () => localMode() && revealAll(); $('#cMore').onclick = () => { if (localMode()){ S.rounds = Math.min(30, S.rounds + 1); render(); } };
$('#cEnd').onclick = () => localMode() && confirmBox('إنهاء المسابقة؟', 'تُعرض النتيجة الحالية.', endMatch);
$('#cNext').onclick = () => goNext();
addEventListener('keydown', e => {
  if (!$('#game').classList.contains('on') || e.target.tagName === 'INPUT' || document.querySelector('.modal.on')) return;
  const d = e.code && /^Digit[0-9]$/.test(e.code) ? +e.code.slice(5) : null;
  if (d !== null){ const k = d === 0 ? 9 : d - 1; if (k < S.mode) reveal(k, e.shiftKey ? 1 : e.altKey ? 2 : 0); }
  else if (e.key.toLowerCase() === 'x') strike();
  else if (e.key === 'Enter') goNext();
});

/* صوت */
let actx = null;
function tone(f, d, type){ if (muted) return; try { actx ||= new (window.AudioContext || window.webkitAudioContext)();
  const o = actx.createOscillator(), g = actx.createGain(); o.type = type || 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(.0001, actx.currentTime); g.gain.exponentialRampToValueAtTime(.2, actx.currentTime+.01); g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime+d);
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

/* ================= غرفة المقدّم (WebRTC عبر PeerJS) — نفس نظام لعبة «بادِر» ================= */
const PEER_SRC = '../assets/peerjs.min.js', PREFIX = 'badir-wbas-', ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const peerOpts = () => { const m = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).get('peer'); if (!m) return {debug:0}; const [host,port] = m.split(':'); return {host, port:+port||9000, path:'/', secure:false, debug:0}; };
let lib = null;
const loadPeer = () => window.Peer ? Promise.resolve() : (lib ||= new Promise((ok,no) => { const s = document.createElement('script'); s.src = PEER_SRC; s.onload = ok; s.onerror = () => { lib = null; no(); }; document.head.appendChild(s); }));
const newCode = () => Array.from({length:4}, () => ABC[Math.random()*ABC.length|0]).join('');
const devTag = t => (t||'').replace(/[^a-z0-9]/gi,'').slice(-4).toUpperCase() || '----';

const R = { peer:null, code:'', conn:null, token:'', seen:0, approved:new Set(), pending:null, show:false, last:'', tries:0 };
function chip(state){ const c = $('#roomChip'); c.classList.toggle('on', state==='on'); c.classList.toggle('err', state==='err'); }
function drawCode(){ const on = R.conn && R.conn.open; document.body.classList.toggle('phone', !!on); $('#roomCode').textContent = on ? '' : (R.show && R.code ? R.code : ''); $('#roomLbl').textContent = on ? '📱 المقدّم متصل' : (R.show ? '📱 الغرفة' : '📱 إظهار رمز الغرفة'); }
function startRoom(){
  if (R.peer && !R.peer.destroyed) return;
  loadPeer().then(() => openRoom(newCode())).catch(() => { chip('err'); $('#roomLbl').textContent = '📱 الربط يحتاج إنترنت'; });
}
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
      $('#joinTag').textContent = devTag(token);
      $('#joinDev').textContent = conn.metadata && conn.metadata.dev ? String(conn.metadata.dev).slice(0,80) : 'نوع الجهاز غير معروف';
      $('#joinModal').classList.add('on');
    });
    conn.on('data', d => { if (R.conn === conn) onCmd(d); });
    conn.on('close', () => {
      if (R.pending && R.pending.conn === conn){ R.pending = null; $('#joinModal').classList.remove('on'); }
      if (R.conn === conn){ R.conn = null; R.token = ''; chip(''); drawCode(); }
    });
  });
  peer.on('disconnected', () => { chip('err'); setTimeout(() => { try { if (!peer.destroyed) peer.reconnect(); } catch(e){} }, Math.min(15000, 2000*(++R.tries))); });
  peer.on('error', e => { if (e.type === 'unavailable-id'){ try { peer.destroy(); } catch(_){}; openRoom(newCode()); } else if (/network|server-error|socket-error/.test(e.type)) chip('err'); });
  setInterval(push, 400);
}
function accept(conn, token){
  if (R.conn && R.conn !== conn) try { R.conn.close(); } catch(e){}
  R.conn = conn; R.token = token; R.seen = Date.now(); R.approved.add(token); R.show = false; R.last = '';
  drawCode(); chip('on'); push();
}
$('#joinOk').onclick = () => { const p = R.pending; R.pending = null; $('#joinModal').classList.remove('on'); if (p && p.conn.open) accept(p.conn, p.token); };
$('#joinNo').onclick = () => { const p = R.pending; R.pending = null; $('#joinModal').classList.remove('on'); if (!p) return; try { p.conn.send(JSON.stringify({k:'denied'})); } catch(e){} setTimeout(() => { try { p.conn.close(); } catch(e){} }, 300); };
$('#roomChip').onclick = () => {
  if (!R.conn || !R.conn.open){ R.show = !R.show; drawCode(); return; }
  confirmBox('فصل مقدّم المسابقة؟', 'يقدر بعدها مقدّم آخر يطلب الدخول بالرمز.', () => {
    const c = R.conn; try { c.send(JSON.stringify({k:'kicked'})); } catch(e){}
    R.approved.delete(R.token); R.conn = null; R.token = ''; setTimeout(() => { try { c.close(); } catch(e){} }, 300); chip(''); drawCode();
  });
};
function push(){
  if (!R.conn || !R.conn.open || !S.cur) return;
  const st = JSON.stringify({ k:'state', names:S.names, scores:S.scores, round:S.round, rounds:S.rounds, q:S.cur.q, c:S.cur.c, ans:S.cur.ans, rev:S.rev, strikes:S.strikes, rp:S.rp, over:S.over, pray: window.BadirPray ? BadirPray.current() : null });
  if (st === R.last) return; R.last = st; try { R.conn.send(st); } catch(e){}
}
function onCmd(raw){
  let m; try { m = JSON.parse(raw); } catch(e){ return; }
  R.seen = Date.now(); if (m.k === 'ping' || !$('#game').classList.contains('on') || document.querySelector('#endModal.on,#confirmModal.on')) return;
  if (m.k === 'rev') reveal(+m.i, +m.t); else if (m.k === 'undo') undo(+m.i);
  else if (m.k === 'x') strike(); else if (m.k === 'unx') unstrike(); else if (m.k === 'all') revealAll();
  else if (m.k === 'next') goNext(); else if (m.k === 'more'){ S.rounds = Math.min(30, S.rounds + 1); render(); }
  else if (m.k === 'end') endMatch();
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
function pRender(){
  const s = P.st;
  for (const t of [1,2]){ const el = $('#pS'+t); el.querySelector('span').textContent = s.names[t-1]; el.querySelector('b').textContent = s.scores[t-1]; }
  document.querySelectorAll('.n1').forEach(e => e.textContent = s.names[0]); document.querySelectorAll('.n2').forEach(e => e.textContent = s.names[1]);
  $('#pQ').innerHTML = (s.pray ? `<div style="padding:8px 12px;margin-bottom:8px;border-radius:12px;background:rgba(249,168,212,.16);border:1px solid rgba(249,168,212,.45);text-align:center">🕌 حان الآن وقت صلاة ${esc(s.pray)} — الرياض</div>` : '') + `<small>الجولة ${s.round} من ${s.rounds} · ${esc(s.c)}</small>${esc(s.q)}`;
  $('#pStr').textContent = s.strikes;
  $('#pList').innerHTML = s.ans.map((a,k) => { const v = s.rev[k];
    const act = v ? `<em class="${v === 1 ? 't1' : v === 2 ? 't2' : ''}">${v === 3 ? 'كُشفت' : '✓ ' + esc(s.names[v-1])}</em><button class="mini" data-u="${k}">تراجع</button>`
                  : `<button class="mini t1" data-r="${k}" data-t="1">${esc(s.names[0])}</button><button class="mini t2" data-r="${k}" data-t="2">${esc(s.names[1])}</button><button class="mini" data-r="${k}" data-t="0" title="كشف بلا نقاط">👁</button>`;
    return `<div class="pa ${v ? 'rev' : ''}"><i>${k+1}</i><span>${esc(a.t)}</span><b>${a.p}</b><div class="acts">${act}</div></div>`; }).join('');
  const q = sel => document.querySelector(`.pctrl [data-k="${sel}"]`);
  q('x').disabled = s.strikes >= 3; q('unx').disabled = s.strikes === 0;
  q('all').disabled = s.rev.every(Boolean);
  q('next').textContent = s.round >= s.rounds ? 'النتيجة النهائية 🏆' : 'الجولة التالية ←';
}
$('#pList').addEventListener('click', e => {
  const r = e.target.closest('[data-r]'); if (r) return pSend('rev', { i:+r.dataset.r, t:+r.dataset.t });
  const u = e.target.closest('[data-u]'); if (u && confirm('التراجع عن كشف هذه الإجابة؟ (تُخصم نقاطها إن مُنحت)')) pSend('undo', { i:+u.dataset.u });
});
document.querySelector('.pctrl').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || b.disabled) return;
  if (b.dataset.k === 'end' && !confirm('إنهاء المسابقة الآن وعرض النتيجة؟')) return;
  pSend(b.dataset.k); });
})();
