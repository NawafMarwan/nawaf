(() => {
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ================= الشخصيات: 5 تلميحات من العام إلى الخاص ================= */
const FIGURES = [
 {c:'prophets', a:'إدريس عليه السلام', h:['ذُكر اسمي في القرآن مرتين فقط','وصفني الله بأني كنت صدّيقًا نبيًّا','قال الله عني: ﴿ورفعناه مكانًا عليًّا﴾','لقيني النبي ﷺ في السماء الرابعة ليلة المعراج','ذُكرت مع إسماعيل وذي الكفل: ﴿كلٌّ من الصابرين﴾']},
 {c:'prophets', a:'شعيب عليه السلام', h:['يلقّبني بعض العلماء بخطيب الأنبياء','قال لي قومي: ﴿أصلاتك تأمرك أن نترك ما يعبد آباؤنا﴾','أخذ أصحاب الأيكة عذاب يوم الظُّلّة','كان قومي يُنقصون المكيال والميزان','أُرسلت إلى أهل مدين']},
 {c:'prophets', a:'هود عليه السلام', h:['قومي كانوا يبنون بكل ريعٍ آيةً يعبثون','سكن قومي الأحقاف','قال قومي: من أشد منا قوة؟','أُهلك قومي بريح صرصر عاتية','قومي هم عاد، وسُمّيت باسمي سورة']},
 {c:'prophets', a:'صالح عليه السلام', h:['كان قومي ينحتون من الجبال بيوتًا فارهين','سكن قومي الحِجر','مرّ النبي ﷺ بديار قومي في طريقه إلى تبوك','قلت لقومي: ﴿هذه ناقة الله لكم آية﴾','قومي هم ثمود، عقروا الناقة']},
 {c:'prophets', a:'يونس عليه السلام', h:['سُمّيت باسمي سورة في القرآن','أُرسلت إلى قوم في نينوى','خرجت من قومي مغاضبًا','التقمني الحوت','دعوت: لا إله إلا أنت سبحانك إني كنت من الظالمين']},
 {c:'prophets', a:'سليمان عليه السلام', h:['ورثت الملك والنبوة عن أبي','سخّر الله لي الريح والجن','علّمني الله منطق الطير','سمعت نملة تحذّر قومها فتبسّمت','جاءني الهدهد بخبر ملكة سبأ']},
 {c:'sahaba', a:'حذيفة بن اليمان', h:['قُتل أبي خطأً بأيدي المسلمين يوم أحد','أرسلني النبي ﷺ ليلة الأحزاب لآتيه بخبر القوم','كنت أسأل النبي ﷺ عن الشر مخافة أن يدركني','أخبرني النبي ﷺ بأسماء المنافقين','لقبي صاحب سرّ رسول الله ﷺ']},
 {c:'sahaba', a:'عمار بن ياسر', h:['شاركت في بناء أول مسجد في الإسلام','عُذّبت حتى نزل فيّ: ﴿إلا من أُكره وقلبه مطمئن بالإيمان﴾','قال لي النبي ﷺ: «تقتلك الفئة الباغية»','أمي سمية أول شهيدة في الإسلام','قال النبي ﷺ لأسرتي: «صبرًا آل ياسر»']},
 {c:'sahaba', a:'عبد الله بن مسعود', h:['كنت أرعى غنمًا لعقبة بن أبي معيط','أول من جهر بالقرآن في مكة بعد النبي ﷺ','ضحك الصحابة من دقة ساقيّ فقال النبي ﷺ: لهما أثقل في الميزان من أُحد','كنت صاحب نعل النبي ﷺ وسواكه ووساده','قال النبي ﷺ: من أحب أن يقرأ القرآن غضًّا فليقرأه على قراءة ابن أم عبد']},
 {c:'sahaba', a:'معاذ بن جبل', h:['أسلمت وعمري ثماني عشرة سنة','أخذ النبي ﷺ بيدي وقال: «والله إني لأحبك»','بعثني النبي ﷺ قاضيًا ومعلمًا إلى اليمن','سألني النبي ﷺ: «بم تقضي؟» فقلت: بكتاب الله','قال النبي ﷺ: «أعلمهم بالحلال والحرام…»']},
 {c:'sahaba', a:'أبو ذر الغفاري', h:['كنت أصلي لله قبل أن ألقى النبي ﷺ بثلاث سنين','أقمت في مكة شهرًا لا طعام لي إلا ماء زمزم','صرخت بالشهادة بين ظهراني قريش فضربوني','قال النبي ﷺ: «ما أقلّت الغبراء ولا أظلّت الخضراء أصدق لهجة من…»','مِتّ وحيدًا في الرَّبَذة']},
 {c:'sahaba', a:'سعد بن معاذ', h:['أسلمت على يد مصعب بن عمير','كنت سيد الأوس','أُصبت بسهم في غزوة الخندق','حكمت في بني قريظة فقال النبي ﷺ: «لقد حكمت بحكم الله»','اهتز لموتي عرش الرحمن']},
 {c:'sahaba', a:'سلمان الفارسي', h:['جئت من بلاد فارس','تنقّلت بين البلاد والأديان بحثًا عن الحق','بِعت عبدًا حتى وصلت إلى المدينة','أعانني النبي ﷺ والصحابة على عتقي','أشرت بحفر الخندق']},
 {c:'sahaba', a:'مصعب بن عمير', h:['كنت أنعم فتيان مكة وأحسنهم لباسًا','تركت النعيم لأجل الإسلام','أرسلني النبي ﷺ أول سفير إلى المدينة','حملت لواء المسلمين يوم أحد','استُشهدت ولم يجدوا ما يكفّنونني به إلا بردة قصيرة']},
 {c:'sahaba', a:'أبو هريرة', h:['أسلمت عام خيبر','لازمت النبي ﷺ ملازمة شديدة','دعا لي النبي ﷺ فما نسيت شيئًا سمعته','أنا أكثر الصحابة رواية للحديث','كُنيت بهرة صغيرة كنت أحملها']},
 {c:'sahaba', a:'عائشة بنت أبي بكر', h:['أنا أم من أمهات المؤمنين','أبي أول الخلفاء الراشدين','نزلت براءتي في القرآن','كنت من أكثر الصحابة رواية للحديث وأعلمهم بالفقه','لقبي الصدّيقة بنت الصدّيق']},
 {c:'sahaba', a:'خديجة بنت خويلد', h:['كنت تاجرة شريفة في مكة','عمل النبي ﷺ في تجارتي قبل البعثة','كنت أول من آمن به','لم يتزوج عليّ في حياتي','أرسل الله لي السلام مع جبريل']},
 {c:'ulama', a:'الإمام البخاري', h:['وُلدت في مدينة من بلاد ما وراء النهر','رحلت سنين طويلة في طلب الحديث','اشترطت في كتابي أشد الشروط في قبول الرواية','ألّفت أصح كتاب بعد القرآن الكريم','اسم كتابي «الجامع الصحيح»']},
 {c:'ulama', a:'ابن سينا', h:['طبيب وفيلسوف عاش في القرن الرابع والخامس الهجري','حفظت القرآن وأنا صغير','عالجت أمير بخارى فأذن لي بمكتبته','ألّفت كتاب «الشفاء» في الفلسفة','اشتهرت بكتاب «القانون في الطب»']},
 {c:'ulama', a:'الخوارزمي', h:['عالم عشت في بغداد في عهد المأمون','عملت في بيت الحكمة','اشتُق من اسمي مصطلح «الخوارزميات»','ألّفت كتابًا في «الجبر والمقابلة»','أُعدّ مؤسس علم الجبر']},
 {c:'ulama', a:'أحمد بن حنبل', h:['وُلدت في بغداد','رحلت إلى اليمن والحجاز في طلب الحديث','ألّفت كتاب «المسند»','صبرت على السجن والضرب في محنة خلق القرآن','أنا آخر الأئمة الأربعة']},
 {c:'ulama', a:'ابن بطوطة', h:['وُلدت في مدينة طنجة','خرجت للحج فطالت رحلتي سنين','زرت الهند والصين وجزر المالديف','أمضيت قرابة ثلاثين سنة مسافرًا','أشهر رحالة في التاريخ الإسلامي']},
 {c:'leaders', a:'يوسف بن تاشفين', h:['أنا من قبيلة لمتونة الصنهاجية','اتخذت مراكش عاصمة لدولتي','لُقّبت بأمير المسلمين','عبرت إلى الأندلس لنصرة ملوك الطوائف','انتصرت على ألفونسو في معركة الزلاقة']},
 {c:'leaders', a:'عقبة بن نافع', h:['قُتلت في معركة تهودة','وقفت بفرسي على ساحل المحيط الأطلسي','قلت: لو أعلم أن وراء هذا البحر أرضًا لخضته','أسست مدينة القيروان','قائد فتح المغرب في العهد الأموي']},
 {c:'leaders', a:'طارق بن زياد', h:['قائد أمازيغي مسلم','كنت واليًا على طنجة','عبرت البحر بجيش المسلمين سنة 92هـ','سُمّي جبل ومضيق باسمي','فتحت الأندلس']},
 {c:'leaders', a:'عمر بن عبد العزيز', h:['خليفة من بني أمية','أمي من نسل عمر بن الخطاب','حكمت نحو سنتين ونصف فقط','ردَدتُ المظالم وعمّ العدل في عهدي','يلقبونني خامس الخلفاء الراشدين']},
 {c:'leaders', a:'قطز', h:['سلطان مملوكي','حكمت مصر في وقت عصيب','واجهت أعظم خطر هدد المسلمين في زمني','صرخت في المعركة: واإسلاماه','انتصرت على المغول في عين جالوت']},
 {c:'places', a:'سمرقند', h:['اشتهرت قديمًا بصناعة الورق','فتحها قتيبة بن مسلم الباهلي','اتخذها تيمورلنك عاصمة لدولته','فيها ساحة ريجستان الشهيرة','تقع اليوم في أوزبكستان']},
 {c:'places', a:'القيروان', h:['كنت عاصمة دولة الأغالبة','كنت قاعدة فتح المغرب','تأسست سنة 50هـ','فيّ جامع عقبة بن نافع','أقع اليوم في تونس']},
 {c:'places', a:'غرناطة', h:['حكمني بنو نصر (بنو الأحمر)','كنت آخر حاضرة إسلامية في الأندلس','سلّمني أبو عبد الله الصغير سنة 897هـ','فيّ قصر الحمراء','سقطت سنة 1492م']},
 {c:'places', a:'بغداد', h:['بناني خليفة عباسي','سُمّيت «مدينة السلام»','يمر بي نهر دجلة','كان فيّ بيت الحكمة','دمّرني المغول سنة 656هـ']},
 {c:'places', a:'قرطبة', h:['أنا مدينة في الأندلس','يمر بي نهر الوادي الكبير','كنت عاصمة الأمويين في الأندلس','فيّ جامع عظيم من أشهر مساجد العالم','وُلد فيّ ابن رشد']},
];
const CATS = [ {id:'prophets', name:'الأنبياء'}, {id:'sahaba', name:'الصحابة'}, {id:'ulama', name:'العلماء'}, {id:'leaders', name:'القادة'}, {id:'places', name:'الأماكن'} ];
const VALUES = [50,40,30,20,10];
const TCOL = ['#2b7fff','#ef3b4f','#16a34a','#f59e0b','#8b5cf6','#0ea5a4'];
const DEF_NAMES = ['الأذكياء','الأقوياء','النجوم','الأبطال','الفرسان','الرواد'];

const S = { n:2, names:DEF_NAMES.slice(), cats:CATS.map(c => c.id), rounds:8, time:15,
  teams:[], deck:[], round:0, cur:null, shown:1, out:[], phase:'play', verdict:'', ok:false, t:0, timer:0, paused:false, over:false, used:new Set() };
// phase: play | done

/* الإعداد */
function drawTeams(){ $('#teamN').textContent = S.n; $('#teams').innerHTML = Array.from({length:S.n}, (_,i) => `<label class="team-in" style="--tc:${TCOL[i]}"><i></i><input data-i="${i}" maxlength="18" value="${esc(S.names[i])}"></label>`).join(''); }
$('#teams').addEventListener('input', e => { if (e.target.dataset.i) S.names[+e.target.dataset.i] = e.target.value; });
$('#teamStep').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.n = Math.max(2, Math.min(6, S.n + +b.dataset.d)); drawTeams(); });
function drawCats(){ $('#cats').innerHTML = CATS.map(c => `<button class="cat ${S.cats.includes(c.id) ? 'sel' : ''}" data-id="${c.id}">${c.name} <small>(${FIGURES.filter(f => f.c === c.id).length})</small></button>`).join(''); }
$('#cats').addEventListener('click', e => { const b = e.target.closest('.cat'); if (!b) return; const id = b.dataset.id;
  if (S.cats.includes(id)) { if (S.cats.length > 1) S.cats = S.cats.filter(x => x !== id); } else S.cats.push(id); drawCats(); });
$('#roundStep').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.rounds = Math.max(1, Math.min(30, S.rounds + +b.dataset.d)); $('#roundN').textContent = S.rounds; });
$('#timeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.time = +b.dataset.v; $('#timeSeg').querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b)); });
function show(id){ document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); if (id === 'setup') requestAnimationFrame(fitSetup); }
function fitSetup(){ const sc = $('#setup'), c = $('#setupCard'); c.style.transform = `scale(${Math.min(1,(sc.clientWidth-32)/c.offsetWidth,(sc.clientHeight-32)/c.offsetHeight)})`; }
{ const ro = new ResizeObserver(fitSetup); ro.observe($('#setup')); ro.observe($('#setupCard')); }
if (document.fonts) document.fonts.ready.then(fitSetup);
drawTeams(); drawCats();
$('#startBtn').onclick = () => { newMatch(); show('game'); startRoom(); };

/* منطق اللعبة */
const shuffle = a => { for (let i=a.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]]; } return a; };
function newMatch(){
  S.teams = Array.from({length:S.n}, (_,i) => ({ name:(S.names[i]||'').trim() || DEF_NAMES[i], c:TCOL[i], score:0 }));
  let pool = FIGURES.map((f,i) => ({...f, i})).filter(f => S.cats.includes(f.c) && !S.used.has(f.i));
  if (pool.length < S.rounds){ S.used.clear(); pool = FIGURES.map((f,i) => ({...f, i})).filter(f => S.cats.includes(f.c)); }
  S.deck = shuffle(pool).slice(0, S.rounds);
  S.round = 0; S.over = false; stopConfetti(); $('#endModal').classList.remove('on');
  nextRound();
}
function nextRound(){
  if (S.round >= S.deck.length){ endMatch(); return; }
  S.cur = S.deck[S.round++]; S.used.add(S.cur.i);
  S.shown = 1; S.out = []; S.phase = 'play'; S.verdict = ''; S.ok = false; S.winner = -1;
  render(true); startTimer();
}
const value = () => VALUES[Math.min(S.shown, 5) - 1];
function render(fresh){
  const f = S.cur; if (!f) return;
  $('#mRound').textContent = `الجولة ${S.round} من ${S.deck.length}`;
  $('#mCat').textContent = CATS.find(c => c.id === f.c).name;
  $('#mVal').innerHTML = S.phase === 'play' ? `${value()} <small>نقطة</small>` : '—';
  const my = $('#mystery'); my.classList.toggle('solved', S.phase === 'done' && S.ok);
  $('#mName').textContent = S.phase === 'done' ? f.a : 'من أنا؟';
  const prev = fresh ? 0 : $('#clues').childElementCount ? [...$('#clues').children].filter(x => !x.classList.contains('hidden')).length : 0;
  $('#clues').innerHTML = f.h.map((t,k) => k < S.shown || S.phase === 'done'
      ? `<div class="clue ${k >= prev && k < S.shown ? 'new' : ''}"><i>${k+1}</i><span>${esc(t)}</span></div>`
      : `<div class="clue hidden"><i>${k+1}</i><span>تلميح مخفي · ${VALUES[k]} نقطة</span></div>`).join('');
  const v = $('#verdict'); v.textContent = S.verdict; v.className = 'verdict ' + (S.phase === 'done' ? (S.ok ? 'ok' : 'no') : '');
  $('#side').innerHTML = S.teams.map((t,i) => `<div class="tm ${S.out.includes(i) ? 'out' : ''} ${S.winner === i ? 'win' : ''}" style="--tc:${t.c}"><div class="nm"><i></i>${esc(t.name)}</div><div class="sc">${t.score}</div>
    <div class="ctl local-only">${S.phase === 'play' && !S.out.includes(i) ? `<button class="ok" data-ok="${i}">✓ صحيحة</button><button class="no" data-no="${i}">✗ خاطئة</button>` : ''}<button data-adj="${i}" data-d="-10">−10</button><button data-adj="${i}" data-d="10">+10</button></div></div>`).join('');
  $('#cClue').hidden = S.phase !== 'play'; $('#cClue').disabled = S.shown >= 5; $('#cReveal').hidden = S.phase !== 'play';
  $('#cNext').hidden = S.phase === 'play'; $('#cNext').textContent = S.round >= S.deck.length ? 'النتيجة النهائية 🏆' : 'الجولة التالية ←';
  drawT();
}
function revealNext(auto){
  if (S.phase !== 'play') return;
  if (S.shown < 5){ S.shown++; tone(auto ? 520 : 660,.12); render(); startTimer(); }
  else { stopTimer(); reveal('⏰ انتهت التلميحات — لم يعرفها أحد'); }
}
function correct(i){
  if (S.phase !== 'play' || !S.teams[i] || S.out.includes(i)) return;
  stopTimer(); const pts = value(); S.teams[i].score += pts; S.winner = i;
  S.phase = 'done'; S.ok = true; S.verdict = `✓ ${S.teams[i].name} عرفها من التلميح ${S.shown} — +${pts}`;
  tone(880,.12); setTimeout(() => tone(1320,.2),120); render();
}
function wrong(i){
  if (S.phase !== 'play' || !S.teams[i] || S.out.includes(i)) return;
  S.out.push(i); tone(200,.35,'sawtooth');
  if (S.out.length >= S.teams.length){ stopTimer(); reveal('✗ أخطأت كل الفرق'); return; }
  render();
}
function reveal(msg){ S.phase = 'done'; S.ok = false; S.verdict = msg || 'كُشفت الإجابة'; stopTimer(); render(); }
function adjust(i, d){ if (S.teams[i]){ S.teams[i].score += d; render(); } }
function endMatch(){
  S.over = true; stopTimer();
  const r = S.teams.map((t,i) => ({...t, i})).sort((a,b) => b.score - a.score), tie = r.length > 1 && r[0].score === r[1].score;
  $('#endCard').style.setProperty('--wc', tie ? 'var(--accent1)' : r[0].c);
  $('#endTitle').textContent = tie ? 'انتهت المسابقة بالتعادل' : 'انتهت المسابقة — الفوز لفريق';
  $('#endName').textContent = tie ? 'تعادل!' : r[0].name;
  $('#endRank').innerHTML = r.map((t,k) => `<div style="color:${t.c}"><span>${k+1}. ${esc(t.name)}</span><span>${t.score}</span></div>`).join('');
  $('#endModal').classList.add('on'); confetti(tie ? ['#7c6cf2','#f472b6','#3fb6a8'] : [r[0].c,'#f472b6','#ffffff']);
}
/* التحكم من الشاشة نفسها (حين لا يكون جوال المقدّم متصلًا) */
const localMode = () => !document.body.classList.contains('phone');
$('#cClue').onclick = () => localMode() && revealNext(false);
$('#cReveal').onclick = () => localMode() && reveal('كُشفت الإجابة');
$('#cNext').onclick = () => localMode() && nextRound();
$('#cEnd').onclick = () => localMode() && confirmBox('إنهاء المسابقة؟', 'تُعرض النتيجة الحالية والترتيب.', endMatch);
$('#again').onclick = () => localMode() && newMatch();
$('#side').addEventListener('click', e => { if (!localMode()) return;
  const o = e.target.closest('[data-ok]'); if (o) return correct(+o.dataset.ok);
  const n = e.target.closest('[data-no]'); if (n) return wrong(+n.dataset.no);
  const a = e.target.closest('[data-adj]'); if (a) adjust(+a.dataset.adj, +a.dataset.d); });
$('#toSetup').onclick = () => { $('#endModal').classList.remove('on'); stopConfetti(); stopTimer(); show('setup'); };
function confirmBox(t, p, yes){ $('#cfT').textContent = t; $('#cfP').textContent = p; $('#confirmModal').classList.add('on'); $('#cfYes').onclick = () => { $('#confirmModal').classList.remove('on'); yes(); }; }
$('#cfNo').onclick = () => $('#confirmModal').classList.remove('on');

/* المؤقت: عند انتهائه يُكشف التلميح التالي */
function startTimer(){ stopTimer(); if (!S.time || S.phase !== 'play'){ drawT(); return; } S.t = S.time; drawT();
  S.timer = setInterval(() => { if (S.paused) return; S.t--; if (S.t <= 3 && S.t > 0) tone(600,.08); if (S.t <= 0){ revealNext(true); } drawT(); }, 1000); }
function stopTimer(){ clearInterval(S.timer); S.timer = 0; }
function drawT(){ const m = $('#mTime'); if (!S.time || S.phase !== 'play'){ m.style.display = 'none'; return; } m.style.display = ''; m.textContent = `⏱ ${S.t}${S.paused ? ' ⏸' : ''}`; }
if (window.BadirPray){ BadirPray.onStart(() => { S.paused = true; drawT(); }); BadirPray.onEnd(() => { S.paused = false; drawT(); }); }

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
const PEER_SRC = '../assets/peerjs.min.js', PREFIX = 'badir-whoami-', ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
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
  if (!R.conn || !R.conn.open || !S.cur) return;
  const st = JSON.stringify({ k:'state', teams:S.teams, round:S.round, total:S.deck.length, cat:CATS.find(c => c.id === S.cur.c).name, a:S.cur.a, h:S.cur.h,
    shown:S.shown, out:S.out, phase:S.phase, verdict:S.verdict, ok:S.ok, val:value(), t:S.t, time:S.time, paused:S.paused, over:S.over, pray: window.BadirPray ? BadirPray.current() : null });
  if (st === R.last) return; R.last = st; try { R.conn.send(st); } catch(e){}
}
function onCmd(raw){
  let m; try { m = JSON.parse(raw); } catch(e){ return; }
  R.seen = Date.now(); if (m.k === 'ping' || !$('#game').classList.contains('on') || document.querySelector('#confirmModal.on')) return;
  if (m.k === 'clue') revealNext(false); else if (m.k === 'ok') correct(+m.i); else if (m.k === 'no') wrong(+m.i);
  else if (m.k === 'reveal') reveal('كُشفت الإجابة'); else if (m.k === 'next') nextRound(); else if (m.k === 'adj') adjust(+m.i, +m.d);
  else if (m.k === 'pause'){ S.paused = !S.paused; drawT(); } else if (m.k === 'end') endMatch(); else if (m.k === 'again') newMatch();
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
  const s = P.st, T = s.teams;
  const pray = s.pray ? `<div style="padding:8px;margin-bottom:6px;border-radius:12px;background:rgba(111,99,230,.14);text-align:center;font-weight:800">🕌 حان الآن وقت صلاة ${esc(s.pray)} — الرياض</div>` : '';
  if (s.over){ $('#pTop').innerHTML = pray + '<div style="text-align:center;font-weight:900;font-size:18px">🏆 انتهت المسابقة</div>'; $('#pTeams').innerHTML = ''; $('#pAct').innerHTML = '<button class="btn primary wide" data-k="again">مسابقة جديدة</button>'; return; }
  $('#pTop').innerHTML = pray + `<div style="display:flex;justify-content:space-between;font-weight:800;font-size:13px"><span>الجولة ${s.round}/${s.total} · ${esc(s.cat)}</span><span>${s.phase === 'play' ? `<b>${s.val}</b> نقطة` : ''}</span>${s.time && s.phase === 'play' ? `<span data-k="pause" style="cursor:pointer">⏱ ${s.t}${s.paused ? ' ⏸' : ''}</span>` : ''}</div>
    <div class="pans" style="margin-top:6px"><small>الإجابة (تظهر لك فقط)</small><b>${esc(s.a)}</b></div>
    ${s.h.map((t,k) => `<div class="pclue ${k < s.shown ? '' : 'off'}">${k+1}. ${esc(t)}</div>`).join('')}
    ${s.verdict ? `<div class="verdict ${s.phase === 'done' ? (s.ok ? 'ok' : 'no') : ''}" style="margin-top:6px">${esc(s.verdict)}</div>` : ''}`;
  $('#pTeams').innerHTML = T.map((t,i) => { const out = s.out.includes(i);
    return `<div class="pteam ${out ? 'out' : ''}" style="--tc:${t.c}"><div class="h"><i></i><span>${esc(t.name)}</span><button class="btn" style="padding:2px 8px" data-adj="${i}" data-d="-10">−</button><b>${t.score}</b><button class="btn" style="padding:2px 8px" data-adj="${i}" data-d="10">+</button></div>
      ${s.phase === 'play' && !out ? `<div class="a"><button class="btn ok" data-ok="${i}">✓ صحيحة</button><button class="btn no" data-no="${i}">✗ خاطئة</button></div>` : ''}</div>`; }).join('');
  $('#pAct').innerHTML = s.phase === 'play'
    ? `<button class="btn primary" data-k="clue" ${s.shown >= 5 ? 'disabled' : ''}>التلميح التالي ←</button><button class="btn" data-k="reveal">كشف الإجابة</button><button class="btn wide" data-k="end">إنهاء المسابقة</button>`
    : `<button class="btn primary wide" data-k="next">${s.round >= s.total ? 'النتيجة النهائية 🏆' : 'الجولة التالية ←'}</button><button class="btn wide" data-k="end">إنهاء المسابقة</button>`;
}
document.querySelector('#pLive').addEventListener('click', e => {
  const ok = e.target.closest('[data-ok]'); if (ok) return pSend('ok', { i:+ok.dataset.ok });
  const no = e.target.closest('[data-no]'); if (no) return pSend('no', { i:+no.dataset.no });
  const a = e.target.closest('[data-adj]'); if (a) return pSend('adj', { i:+a.dataset.adj, d:+a.dataset.d });
  const b = e.target.closest('[data-k]'); if (!b || b.disabled) return;
  if (b.dataset.k === 'end' && !confirm('إنهاء المسابقة وعرض النتيجة؟')) return;
  pSend(b.dataset.k);
});
})();
