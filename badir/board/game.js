(() => {
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ================= بنك الأسئلة: لكل تصنيف 4 أسئلة لكل مستوى (يُختار منها 2) ================= */
const CATS = [
 { id:'quran', name:'القرآن الكريم', q:{
   100:[['ما السورة التي لا تبدأ بالبسملة؟','التوبة'],['ما السورة التي تكررت فيها البسملة مرتين؟','النمل'],['ما أعظم آية في كتاب الله؟','آية الكرسي'],['ما المرأة الوحيدة التي ذُكر اسمها صريحًا في القرآن؟','مريم عليها السلام']],
   300:[['كم مرة ورد اسم «محمد» ﷺ صريحًا في القرآن؟','4 مرات'],['ما السورة التي ذُكر فيها اسم الصحابي زيد بن حارثة؟','الأحزاب'],['ما السورة التي تنتهي كل آياتها بحرف الراء وعددها ثلاث آيات؟','الكوثر'],['ما آخر آية نزلت من القرآن على المشهور؟','﴿واتقوا يومًا ترجعون فيه إلى الله﴾ (البقرة 281)']],
   500:[['ما السورة التي تُسمّى أيضًا «سورة بني إسرائيل»؟','الإسراء'],['ما السورة التي تُسمّى «سورة النِّعَم»؟','النحل'],['ما أطول آية في القرآن الكريم؟','آية الدَّين (البقرة 282)'],['ما السورة التي سمّاها ابن عباس «الفاضحة»؟','التوبة']],
   1000:[['ما السورة التي تُسمّى «سورة المؤمن»؟','غافر'], ['ما السورة التي تُسمّى «المانعة» و«المنجية»؟','الملك'], ['ما السورة التي تُلقّب بـ«عروس القرآن»؟','الرحمن'], ['بأي آية يبدأ الجزء السادس من القرآن؟','﴿لا يحب الله الجهر بالسوء من القول﴾ (النساء 148)']]
 }},
 { id:'sira', name:'السيرة النبوية', q:{
   100:[['كم كان عمر النبي ﷺ حين بُعث؟','40 سنة'],['ما أول مسجد بُني في الإسلام؟','مسجد قباء'],['من صاحب النبي ﷺ في الهجرة إلى المدينة؟','أبو بكر الصديق'],['في أي غزوة شُجّ وجه النبي ﷺ وكُسرت رباعيته؟','غزوة أحد']],
   300:[['كم سنة مكث النبي ﷺ في مكة بعد البعثة؟','13 سنة'],['ما اسم الدليل الذي استأجره النبي ﷺ في طريق الهجرة؟','عبد الله بن أريقط'],['في أي سنة هجرية كانت حجة الوداع؟','السنة العاشرة'],['ما اسم الجبل الذي وضع عليه النبي ﷺ الرماة يوم أحد؟','جبل عينين (جبل الرماة)']],
   500:[['من التي أرضعت النبي ﷺ قبل حليمة السعدية؟','ثويبة مولاة أبي لهب'],['من الصحابي الذي أشار على النبي ﷺ بالنزول عند ماء بدر؟','الحُباب بن المنذر'],['ما اسم ناقة النبي ﷺ التي هاجر عليها؟','القصواء'],['في أي سنة من البعثة كانت الهجرة الأولى إلى الحبشة؟','السنة الخامسة']],
   1000:[['ما اسم المرأة التي مرّ النبي ﷺ بخيمتها في طريق الهجرة وحلب شاتها؟','أم معبد'], ['من الحادي الذي قال له النبي ﷺ: «رويدك، رفقًا بالقوارير»؟','أنجشة'], ['من مفاوض قريش الذي عقد صلح الحديبية؟','سهيل بن عمرو'], ['كم كان عدد المسلمين يوم بدر تقريبًا؟','بضعة عشر وثلاثمئة (نحو 313)']]
 }},
 { id:'hist', name:'التاريخ الإسلامي', q:{
   100:[['في أي سنة هجرية كان فتح مكة؟','السنة الثامنة'],['ما المعركة التي انتصر فيها المسلمون على الفرس بقيادة سعد بن أبي وقاص؟','القادسية'],['من القائد الذي عبر بالمسلمين إلى الأندلس سنة 92هـ؟','طارق بن زياد'],['في عهد أي خليفة بدأ العمل بالتاريخ الهجري؟','عمر بن الخطاب']],
   300:[['في أي سنة هجرية سقطت بغداد بيد المغول؟','656هـ'],['من قائد المسلمين في معركة الزلاقة؟','يوسف بن تاشفين'],['في أي سنة هجرية كانت معركة حطين؟','583هـ'],['في أي سنة ميلادية سقطت غرناطة آخر معاقل المسلمين في الأندلس؟','1492م']],
   500:[['في أي سنة ميلادية فُتحت القسطنطينية؟','1453م (857هـ)'],['من القائد الذي فتح بلاد السند في عهد الوليد بن عبد الملك؟','محمد بن القاسم الثقفي'],['في أي سنة هجرية كانت معركة بلاط الشهداء؟','114هـ'],['من الفقيه الذي أسس دعوة المرابطين؟','عبد الله بن ياسين']],
   1000:[['في أي سنة هجرية كانت معركة عين جالوت؟','658هـ'], ['من السلطان العثماني الذي ضم الشام ومصر (922–923هـ)؟','سليم الأول'], ['ما المعركة التي انتصر فيها ألب أرسلان على البيزنطيين سنة 463هـ؟','ملاذكرد'], ['من آخر ملوك بني الأحمر في غرناطة؟','أبو عبد الله محمد الصغير']]
 }},
 { id:'sahaba', name:'الصحابة', q:{
   100:[['من الصحابي الملقب بأمين هذه الأمة؟','أبو عبيدة بن الجراح'],['من الصحابي الذي اهتز لموته عرش الرحمن؟','سعد بن معاذ'],['من الصحابي الملقب بـ«حِبّ رسول الله وابن حِبّه»؟','أسامة بن زيد'],['من الصحابي الذي تستحيي منه الملائكة؟','عثمان بن عفان']],
   300:[['من الصحابي الذي غسّلته الملائكة بعد استشهاده في أحد؟','حنظلة بن أبي عامر'],['من أول سفير في الإسلام أرسله النبي ﷺ إلى المدينة؟','مصعب بن عمير'],['من الصحابي الملقب بـ«ذي الجناحين»؟','جعفر بن أبي طالب'],['من الصحابي الذي وصفه النبي ﷺ بأنه أعلم الأمة بالحلال والحرام؟','معاذ بن جبل']],
   500:[['من الصحابي الذي كلّفه أبو بكر بجمع القرآن؟','زيد بن ثابت'],['من الصحابي الذي قال فيه النبي ﷺ: «إن لكل نبي حواريًّا وحواريّي ...»؟','الزبير بن العوام'],['من أول شهيدة في الإسلام؟','سمية بنت خياط'],['من الصحابي الملقب بـ«صاحب سر رسول الله ﷺ»؟','حذيفة بن اليمان']],
   1000:[['من الصحابي الملقب بـ«ذي الشهادتين»؟','خزيمة بن ثابت'], ['من الصحابي الملقب بـ«ذي اليدين»؟','الخِرباق بن عمرو'], ['من الصحابية «أم عمارة» التي دافعت عن النبي ﷺ يوم أحد؟','نسيبة بنت كعب'], ['من الصحابي الذي قال فيه النبي ﷺ: «أعلمهم بالحلال والحرام»؟','معاذ بن جبل']]
 }},
 { id:'geo', name:'الجغرافيا الإسلامية', q:{
   100:[['في أي مدينة يقع جامع القرويين؟','فاس'],['ما المدينة التي أسسها عقبة بن نافع في تونس؟','القيروان'],['ما المدينة التي بناها أبو جعفر المنصور عاصمة للعباسيين؟','بغداد'],['في أي مدينة يقع الجامع الأموي؟','دمشق']],
   300:[['ما المدينة التي أسسها جوهر الصقلي للفاطميين؟','القاهرة'],['ما اسم المضيق الذي عبره المسلمون إلى الأندلس ويحمل اسم قائدهم؟','مضيق جبل طارق'],['ما المدينة التي اتخذها المعتصم عاصمة جديدة للعباسيين؟','سامراء'],['ما الاسم العربي القديم لنهر «سير داريا» في آسيا الوسطى؟','سيحون']],
   500:[['ما المدينة التي كانت عاصمة الخلافة الأموية في الأندلس؟','قرطبة'],['ما المدينة التي تُلقّب بـ«مدينة الألف مئذنة»؟','القاهرة'],['في أي دولة اليوم تقع مدينتا سمرقند وبخارى؟','أوزبكستان'],['في أي مدينة يقع قصر الحمراء؟','غرناطة']],
   1000:[['ما الجزيرة التي فتحها الأغالبة سنة 212هـ؟','صقلية'], ['ما المدينة التي أسسها عمرو بن العاص في مصر؟','الفسطاط'], ['في أي دولة اليوم تقع مدينة «مرو» التاريخية؟','تركمانستان'], ['ما الاسم الحالي للنهر الذي سمّاه المسلمون «جيحون»؟','آمو داريا']]
 }},
 { id:'dyn', name:'الدولتان الأموية والعباسية', q:{
   100:[['من الخليفة الأموي الملقب بخامس الخلفاء الراشدين؟','عمر بن عبد العزيز'],['من أول خلفاء بني العباس؟','أبو العباس السفاح'],['في عهد أي خليفة عباسي ازدهر «بيت الحكمة» وحركة الترجمة؟','المأمون'],['من الخليفة الأموي الذي عرّب الدواوين وبنى قبة الصخرة؟','عبد الملك بن مروان']],
   300:[['ما المعركة التي انتهت بها الدولة الأموية سنة 132هـ؟','معركة الزاب'],['من آخر خلفاء بني أمية في المشرق؟','مروان بن محمد'],['من آخر خلفاء بني العباس في بغداد؟','المستعصم بالله'],['من الأمير الأموي الذي فرّ إلى الأندلس وأسس فيها دولة؟','عبد الرحمن الداخل']],
   500:[['من الخليفة العباسي الذي نقل العاصمة إلى سامراء؟','المعتصم بالله'],['في عهد أي خليفة أموي فُتحت الأندلس والسند؟','الوليد بن عبد الملك'],['من القائد الذي قاد الدعوة العباسية في خراسان؟','أبو مسلم الخراساني'],['في أي سنة هجرية قامت الدولة العباسية؟','132هـ']],
   1000:[['من الخليفة الأموي الذي بنى قبة الصخرة؟','عبد الملك بن مروان'], ['في عهد أي خليفة عباسي وقعت نكبة البرامكة؟','هارون الرشيد'], ['في أي معركة استشهد الحسين بن علي رضي الله عنهما سنة 61هـ؟','كربلاء'], ['في عهد أي خليفة عباسي بدأت محنة خلق القرآن؟','المأمون']]
 }},
 { id:'ulama', name:'العلماء المسلمون', q:{
   100:[['من مؤلف كتاب «رياض الصالحين»؟','النووي'],['من مؤلف «المقدمة» في علم الاجتماع والتاريخ؟','ابن خلدون'],['من صاحب التفسير المشهور «تفسير القرآن العظيم»؟','ابن كثير'],['من الإمام الذي صبر في محنة «خلق القرآن»؟','أحمد بن حنبل']],
   300:[['من مؤلف «فتح الباري بشرح صحيح البخاري»؟','ابن حجر العسقلاني'],['من العالم الذي وصف الدورة الدموية الصغرى؟','ابن النفيس'],['من مؤلف كتاب «إحياء علوم الدين»؟','الغزالي'],['من الإمام الذي ألّف «الرسالة» أول كتاب في أصول الفقه؟','الشافعي']],
   500:[['من مؤلف معجم «لسان العرب»؟','ابن منظور'],['من مؤلف كتاب «معجم البلدان»؟','ياقوت الحموي'],['من الطبيب الأندلسي صاحب كتاب «التصريف» الملقب بأبي الجراحة؟','أبو القاسم الزهراوي'],['من إمام النحو صاحب «الكتاب»؟','سيبويه']],
   1000:[['من مؤلف كتاب «الأغاني»؟','أبو الفرج الأصفهاني'], ['من مؤلف «تهذيب الكمال في أسماء الرجال»؟','المزي'], ['من مؤلف «الكامل في التاريخ»؟','ابن الأثير'], ['من مؤلف «وفيات الأعيان»؟','ابن خلكان']]
 }},
];
const ALL_LV = [100,300,500,1000];
let ROWS = [100,100,300,300,500,500,1000,1000];
const TCOL = ['#2b7fff','#ef3b4f','#16a34a','#f59e0b','#8b5cf6','#0ea5a4'];
const DEF_NAMES = ['الأذكياء','الأقوياء','النجوم','الأبطال','الفرسان','الرواد'];

/* ================= الحالة ================= */
const S = { n:2, names:DEF_NAMES.slice(0,6), cats:['quran','sira','hist','sahaba','geo','dyn'], time:20, lv:[100,300,500,1000], per:2,
  teams:[], board:[], turn:0, open:null, phase:'board', t:0, timer:0, over:false };
// board[col] = { id, name, cells:[{lv, q, a, used:false, by:-1, res:''}] }
// open = { c, r, team, mult, verdict } ; phase: board | ask | done

/* الإعداد */
function drawTeams(){
  $('#teamN').textContent = S.n;
  $('#teams').innerHTML = Array.from({length:S.n}, (_,i) => `<label class="team-in" style="--tc:${TCOL[i]}"><i></i><input data-i="${i}" maxlength="18" value="${esc(S.names[i])}"></label>`).join('');
}
$('#teams').addEventListener('input', e => { if (e.target.dataset.i) S.names[+e.target.dataset.i] = e.target.value; });
$('#teamStep').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.n = Math.max(2, Math.min(6, S.n + +b.dataset.d)); drawTeams(); fitSetup(); });
function drawCats(){
  $('#cats').innerHTML = CATS.map(c => `<button class="cat ${S.cats.includes(c.id) ? 'sel' : ''}" data-id="${c.id}">${c.name}</button>`).join('');
  $('#catCount').textContent = `(${S.cats.length} من 6)`;
}
$('#cats').addEventListener('click', e => { const b = e.target.closest('.cat'); if (!b) return; const id = b.dataset.id;
  if (S.cats.includes(id)) { if (S.cats.length > 3) S.cats = S.cats.filter(x => x !== id); }
  else if (S.cats.length < 6) S.cats.push(id);
  drawCats(); });
function drawLv(){
  $('#lvls').innerHTML = ALL_LV.map(lv => `<button class="cat ${S.lv.includes(lv) ? 'sel' : ''}" data-lv="${lv}">${lv} <small>${lv === 100 ? 'سهل' : lv === 300 ? 'متوسط' : lv === 500 ? 'صعب' : 'صعب جدًا'}</small></button>`).join('');
  const rows = S.lv.slice().sort((a,b) => a-b).flatMap(lv => Array(S.per).fill(lv));
  $('#lvHint').textContent = `كل تصنيف فيه ${rows.length} أسئلة متدرّجة: ${rows.join(' · ')} — كلما زادت النقاط زادت الصعوبة`;
}
$('#lvls').addEventListener('click', e => { const b = e.target.closest('[data-lv]'); if (!b) return; const lv = +b.dataset.lv;
  if (S.lv.includes(lv)) { if (S.lv.length > 2) S.lv = S.lv.filter(x => x !== lv); } else S.lv.push(lv);
  drawLv(); fitSetup(); });
$('#perSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.per = +b.dataset.v; $('#perSeg').querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b)); drawLv(); });
$('#timeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.time = +b.dataset.v; $('#timeSeg').querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b)); });
function show(id){ document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); if (id === 'setup') requestAnimationFrame(fitSetup); }
function fitSetup(){ const sc = $('#setup'), c = $('#setupCard'); c.style.transform = `scale(${Math.min(1,(sc.clientWidth-32)/c.offsetWidth,(sc.clientHeight-32)/c.offsetHeight)})`; }
{ const ro = new ResizeObserver(fitSetup); ro.observe($('#setup')); ro.observe($('#setupCard')); }
if (document.fonts) document.fonts.ready.then(fitSetup);
drawTeams(); drawCats(); drawLv();
$('#startBtn').onclick = () => { newMatch(); show('game'); startRoom(); };

/* ================= منطق اللعبة ================= */
const shuffle = a => { for (let i=a.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]]; } return a; };
function newMatch(){
  S.teams = Array.from({length:S.n}, (_,i) => ({ name:(S.names[i]||'').trim() || DEF_NAMES[i], c:TCOL[i], score:0, dbl:'ready', ban:'ready', skip:false }));
  // dbl/ban: ready | armed | used
  ROWS = S.lv.slice().sort((a,b) => a-b).flatMap(lv => Array(S.per).fill(lv));     // الأسئلة متدرّجة: كلما زادت النقاط زادت الصعوبة
  const order = CATS.filter(c => S.cats.includes(c.id));
  S.board = order.map(c => { const pick = {}, k = {}; for (const lv of ALL_LV){ pick[lv] = shuffle(c.q[lv].slice()); k[lv] = 0; }
    return { id:c.id, name:c.name, cells: ROWS.map(lv => { const [q,a] = pick[lv][k[lv]++]; return { lv, q, a, used:false, by:-1, res:'' }; }) }; });
  S.turn = 0; S.open = null; S.phase = 'board'; S.over = false;
  S.seen = new Set(); stopTimer(); stopConfetti();
  $('#qModal').classList.remove('on'); $('#endModal').classList.remove('on');
  render();
}
function lvClass(lv){ return lv === 100 ? 'l1' : lv === 300 ? 'l3' : lv === 500 ? 'l5' : 'l10'; }
function lvColor(lv){ return lv === 100 ? 'var(--l1)' : lv === 300 ? 'var(--l3)' : lv === 500 ? 'var(--l5)' : 'var(--l10)'; }
function render(){
  const cols = S.board.length, g = $('#grid');
  g.style.gridTemplateColumns = `repeat(${cols},1fr)`; g.style.gridTemplateRows = `auto repeat(${ROWS.length},1fr)`;
  let h = S.board.map(c => `<div class="head">${esc(c.name)}</div>`).join('');
  for (let r=0;r<ROWS.length;r++) h += S.board.map((c,ci) => { const x = c.cells[r], open = S.open && S.open.c === ci && S.open.r === r;
    return x.used ? `<button class="cell used" disabled><span data-who="${x.by >= 0 ? (x.res === 'ok' ? '✓ ' : '✗ ') + esc(S.teams[x.by].name) : 'أُلغي'}"></span></button>`
                  : `<button class="cell ${lvClass(x.lv)} ${open ? 'open' : ''}" data-c="${ci}" data-r="${r}">${x.lv}</button>`; }).join('');
  g.innerHTML = h;
  $('#side').innerHTML = S.teams.map((t,i) => `<div class="tm ${i === S.turn && !S.over ? 'turn' : ''}" style="--tc:${t.c}">
      <div class="nm"><i></i>${esc(t.name)}</div><div class="sc">${t.score}</div>
      <div class="pw"><span class="${t.dbl === 'used' ? 'used' : t.dbl === 'armed' ? 'on' : ''}">×2 مضاعفة</span><span class="${t.ban === 'used' ? 'used' : ''}">⛔ حرمان</span></div>
      ${t.skip ? '<div class="skip">⛔ محروم من دوره القادم</div>' : ''}
      ${S.over ? '' : `<div class="ctl local-only">
        ${i === S.turn && t.dbl !== 'used' && S.phase !== 'done' ? `<button class="${t.dbl === 'armed' ? 'on' : ''}" data-dbl="${i}">${t.dbl === 'armed' ? '✓ ×2 مفعّلة' : '×2 فعّل المضاعفة'}</button>` : ''}
        ${i !== S.turn && S.teams[S.turn] && S.teams[S.turn].ban === 'ready' && !t.skip ? `<button data-ban="${i}">⛔ احرمه</button>` : ''}
        ${i !== S.turn && S.phase === 'board' ? `<button data-turn="${i}">اجعل الدور له</button>` : ''}
        <button data-adj="${i}" data-d="-100">−100</button><button data-adj="${i}" data-d="100">+100</button></div>`}</div>`).join('');
}
function confirmBox(t, p, yes){ $('#cfT').textContent = t; $('#cfP').textContent = p; $('#confirmModal').classList.add('on'); $('#cfYes').onclick = () => { $('#confirmModal').classList.remove('on'); yes(); }; }
$('#cfNo').onclick = () => $('#confirmModal').classList.remove('on');

function nextTurn(){
  if (S.board.every(c => c.cells.every(x => x.used))) { endMatch(); return; }
  let guard = 0;
  do { S.turn = (S.turn + 1) % S.teams.length;
       if (S.teams[S.turn].skip){ S.teams[S.turn].skip = false; continue; }   // يُحرم من هذا الدور
       break; } while (++guard < 20);
}
function pick(c, r){
  if (S.over || S.phase !== 'board') return;
  const x = S.board[c] && S.board[c].cells[r]; if (!x || x.used) return;
  const t = S.teams[S.turn];
  S.open = { c, r, team:S.turn, mult: t.dbl === 'armed' ? 2 : 1, verdict:'' };
  S.phase = 'ask';
  const cat = S.board[c];
  $('#qCat').textContent = cat.name;
  $('#qTeam').textContent = `دور: ${t.name}`; $('#qTeam').style.setProperty('--tc', t.c);
  $('#qPts').innerHTML = `${x.lv}${S.open.mult === 2 ? ' <small>×2</small>' : ''}`; $('#qPts').style.setProperty('--lc', lvColor(x.lv));
  $('#qText').textContent = x.q; $('#qAnsT').textContent = x.a;
  $('#qAns').classList.remove('on'); $('#qVerdict').textContent = ''; $('#qVerdict').className = 'verdict';
  $('#qBtns').hidden = false; $('#qNextB').hidden = true;
  $('#qModal').classList.add('on'); render(); startTimer(); tone(660,.12);
}
function judge(ok){
  if (S.phase !== 'ask') return;
  stopTimer();
  const o = S.open, x = S.board[o.c].cells[o.r], t = S.teams[o.team];
  const gain = x.lv * o.mult;
  if (ok){ t.score += gain; o.verdict = `✓ إجابة صحيحة — +${gain} لـ ${t.name}`; tone(880,.12); setTimeout(() => tone(1320,.2),120); }
  else   { t.score -= x.lv; o.verdict = `✗ إجابة خاطئة — −${x.lv} من ${t.name}`; tone(200,.4,'sawtooth'); }
  o.ok = ok; o.stole = -1;
  if (o.mult === 2) t.dbl = 'used';
  x.used = true; x.by = o.team; x.res = ok ? 'ok' : 'no';
  S.phase = 'done';
  $('#qAns').classList.add('on'); $('#qVerdict').textContent = o.verdict; $('#qVerdict').className = 'verdict ' + (ok ? 'ok' : 'no');
  $('#qBtns').hidden = true; $('#qNextB').hidden = false;
  drawSteal(); render();
}
/* تحويل نقاط السؤال لفريق آخر إذا أخطأ صاحب الدور */
function drawSteal(){
  const o = S.open, el = $('#qSteal');
  if (!o || S.phase !== 'done' || o.ok || o.stole >= 0){ el.hidden = true; el.innerHTML = ''; return; }
  const x = S.board[o.c].cells[o.r];
  el.innerHTML = `<span>جاوب فريق ثاني صح؟ حوّل له ${x.lv} نقطة:</span>` + S.teams.map((t,i) => i === o.team ? '' : `<button data-steal="${i}" style="--tc:${t.c}">${esc(t.name)} +${x.lv}</button>`).join('');
  el.hidden = false;
}
function steal(i){
  const o = S.open; if (!o || S.phase !== 'done' || o.ok || o.stole >= 0 || i === o.team || !S.teams[i]) return;
  const x = S.board[o.c].cells[o.r], t = S.teams[i];
  t.score += x.lv; o.stole = i; x.by = i; x.res = 'ok';
  o.verdict += ` · ↪ +${x.lv} لـ ${t.name}`; $('#qVerdict').textContent = o.verdict;
  tone(880,.12); setTimeout(() => tone(1320,.2),120); drawSteal(); render();
}
/* تغيير السؤال المعروض بسؤال آخر من نفس التصنيف ونفس الفئة */
function swapQ(){
  if (S.phase !== 'ask' || !S.open) return;
  const o = S.open, col = S.board[o.c], x = col.cells[o.r], cat = CATS.find(c => c.id === col.id); if (!cat) return;
  S.seen = S.seen || new Set();
  S.seen.add(x.q);
  const onBoard = new Set(S.board.flatMap(c => c.cells.map(y => y.q)));
  const free = lv => (cat.q[lv] || []).filter(([q]) => !onBoard.has(q) && !S.seen.has(q));
  const pool = free(x.lv);
  if (!pool.length){ $('#qVerdict').textContent = `ما فيه أسئلة بديلة من فئة ${x.lv} في هذا التصنيف`; $('#qVerdict').className = 'verdict'; return; }
  const [q, a] = pool[Math.random() * pool.length | 0];
  x.q = q; x.a = a;
  $('#qText').textContent = q; $('#qAnsT').textContent = a;
  $('#qAns').classList.remove('on'); $('#qVerdict').textContent = '🔄 تم تغيير السؤال'; $('#qVerdict').className = 'verdict';
  startTimer(); tone(520,.1); render();
}
function cancelQ(){
  if (S.phase !== 'ask') return;
  stopTimer(); S.open = null; S.phase = 'board'; $('#qModal').classList.remove('on'); render();
}
function backToBoard(){
  if (S.phase !== 'done') return;
  $('#qModal').classList.remove('on'); $('#qSteal').hidden = true; S.open = null; S.phase = 'board';
  nextTurn(); render();
}
function armDouble(i){ const t = S.teams[i]; if (!t || S.phase === 'done') return; if (t.dbl === 'ready') t.dbl = 'armed'; else if (t.dbl === 'armed' && S.phase === 'board') t.dbl = 'ready';
  if (S.phase === 'ask' && S.open && S.open.team === i){ S.open.mult = t.dbl === 'armed' ? 2 : 1; const x = S.board[S.open.c].cells[S.open.r]; $('#qPts').innerHTML = `${x.lv}${S.open.mult === 2 ? ' <small>×2</small>' : ''}`; }
  render(); }
function ban(from, target){ const a = S.teams[from], b = S.teams[target]; if (!a || !b || from === target || a.ban !== 'ready') return; a.ban = 'used'; b.skip = true; tone(330,.25); render(); }
function adjust(i, d){ const t = S.teams[i]; if (!t) return; t.score += d; render(); }
function endMatch(){
  S.over = true; stopTimer(); $('#qModal').classList.remove('on');
  const r = S.teams.map((t,i) => ({...t, i})).sort((a,b) => b.score - a.score);
  const tie = r.length > 1 && r[0].score === r[1].score;
  $('#endCard').style.setProperty('--wc', tie ? 'var(--accent1)' : r[0].c);
  $('#endTitle').textContent = tie ? 'انتهت المسابقة بالتعادل' : 'انتهت المسابقة — الفوز لفريق';
  $('#endName').textContent = tie ? 'تعادل!' : r[0].name;
  $('#endRank').innerHTML = r.map((t,k) => `<div style="color:${t.c}"><span>${k+1}. ${esc(t.name)}</span><span>${t.score}</span></div>`).join('');
  $('#endModal').classList.add('on'); render();
  confetti(tie ? ['#7c6cf2','#f0a33a','#3fb6a8'] : [r[0].c,'#f0a33a','#ffffff']);
}
$('#toSetup').onclick = () => { $('#endModal').classList.remove('on'); stopConfetti(); show('setup'); };
/* التحكم من الشاشة نفسها — يعمل فقط حين لا يكون جوال المقدّم متصلًا */
const localMode = () => !document.body.classList.contains('phone');
$('#grid').addEventListener('click', e => { if (!localMode()) return; const b = e.target.closest('.cell[data-c]'); if (b) pick(+b.dataset.c, +b.dataset.r); });
$('#bOk').onclick = () => localMode() && judge(true); $('#bNo').onclick = () => localMode() && judge(false);
$('#bCancel').onclick = () => localMode() && cancelQ(); $('#bBack').onclick = () => localMode() && backToBoard();
$('#qSteal').addEventListener('click', e => { if (!localMode()) return; const b = e.target.closest('[data-steal]'); if (b) steal(+b.dataset.steal); });
$('#bSwap').onclick = () => localMode() && swapQ();
$('#bShow').onclick = () => { if (localMode()) $('#qAns').classList.add('on'); };
$('#again').onclick = () => localMode() && newMatch();
$('#endBtn').onclick = () => confirmBox('إنهاء المسابقة؟', 'تُعرض النتيجة الحالية والترتيب.', endMatch);
$('#side').addEventListener('click', e => { if (!localMode()) return;
  const d = e.target.closest('[data-dbl]'); if (d) return armDouble(+d.dataset.dbl);
  const bn = e.target.closest('[data-ban]'); if (bn) return confirmBox('حرمان من الدور القادم؟', `يُحرم «${S.teams[+bn.dataset.ban].name}» من دوره القادم (مرة واحدة لـ«${S.teams[S.turn].name}»).`, () => ban(S.turn, +bn.dataset.ban));
  const tn = e.target.closest('[data-turn]'); if (tn && S.phase === 'board'){ S.turn = +tn.dataset.turn; render(); return; }
  const a = e.target.closest('[data-adj]'); if (a) adjust(+a.dataset.adj, +a.dataset.d); });

/* المؤقت */
function startTimer(){ stopTimer(); if (!S.time){ $('#qTime').style.display = 'none'; return; } $('#qTime').style.display = ''; S.t = S.time; drawT();
  S.timer = setInterval(() => { if (S.paused) return; S.t--; if (S.t <= 5 && S.t > 0) tone(560 + (5-S.t)*90,.1); if (S.t <= 0){ S.t = 0; stopTimer(); tone(260,.6); } drawT(); }, 1000); }
function stopTimer(){ clearInterval(S.timer); S.timer = 0; }
function drawT(){ const q = $('#qTime'); q.textContent = S.t > 0 ? S.t : '⏰'; q.classList.toggle('warn', S.t <= 5); }
if (window.BadirPray){ BadirPray.onStart(() => { S.paused = true; }); BadirPray.onEnd(() => { S.paused = false; }); }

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
const PEER_SRC = '../assets/peerjs.min.js', PREFIX = 'badir-board-', ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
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
  if (!R.conn || !R.conn.open || !S.board.length) return;
  const o = S.open, x = o ? S.board[o.c].cells[o.r] : null;
  const st = JSON.stringify({ k:'state', teams:S.teams, turn:S.turn, over:S.over, phase:S.phase,
    heads:S.board.map(c => c.name), grid:S.board.map(c => c.cells.map(y => ({ lv:y.lv, used:y.used, by:y.by, res:y.res }))),
    q: x ? { cat:S.board[o.c].name, lv:x.lv, q:x.q, a:x.a, team:o.team, mult:o.mult, verdict:o.verdict, ok:!!o.ok, stole: o.stole == null ? -1 : o.stole } : null,
    t:S.t, pray: window.BadirPray ? BadirPray.current() : null });
  if (st === R.last) return; R.last = st; try { R.conn.send(st); } catch(e){}
}
function onCmd(raw){
  let m; try { m = JSON.parse(raw); } catch(e){ return; }
  R.seen = Date.now(); if (m.k === 'ping' || !$('#game').classList.contains('on') || document.querySelector('#confirmModal.on')) return;
  if (m.k === 'pick') pick(+m.c, +m.r); else if (m.k === 'ok') judge(true); else if (m.k === 'no') judge(false);
  else if (m.k === 'steal') steal(+m.i);
  else if (m.k === 'swap') swapQ();
  else if (m.k === 'cancel') cancelQ(); else if (m.k === 'back') backToBoard(); else if (m.k === 'dbl') armDouble(+m.i);
  else if (m.k === 'ban') ban(+m.i, +m.t); else if (m.k === 'adj') adjust(+m.i, +m.d); else if (m.k === 'turn'){ if (S.phase === 'board' && S.teams[+m.i]) { S.turn = +m.i; render(); } }
  else if (m.k === 'pause') S.paused = !S.paused; else if (m.k === 'end') endMatch(); else if (m.k === 'again') newMatch();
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
  $('#pTeams').innerHTML = T.map((t,i) => `<div class="pteam ${i === s.turn ? 'turn' : ''}" style="--tc:${t.c}"><i></i><span data-turn="${i}">${esc(t.name)}</span><button data-adj="${i}" data-d="-100">−</button><b>${t.score}</b><button data-adj="${i}" data-d="100">+</button></div>`).join('');
  const cur = T[s.turn], others = T.map((t,i) => ({t,i})).filter(o => o.i !== s.turn);
  const pray = s.pray ? `<div style="padding:8px;margin-bottom:6px;border-radius:12px;background:rgba(111,99,230,.14);text-align:center;font-weight:800">🕌 حان الآن وقت صلاة ${esc(s.pray)} — الرياض</div>` : '';
  const powers = cur && !s.over ? `<div class="ppw">
      <span style="color:${cur.c}">${esc(cur.name)}:</span>
      <button class="btn" data-k="dbl" ${cur.dbl === 'used' || s.phase === 'done' ? 'disabled' : ''}>${cur.dbl === 'armed' ? '✓ ×2 مفعّلة' : '×2 مضاعفة'}</button>
      ${cur.ban === 'ready' ? `<select id="pBanT">${others.map(o => `<option value="${o.i}">${esc(o.t.name)}</option>`).join('')}</select><button class="btn" data-k="ban">⛔ حرمان</button>` : '<span style="opacity:.6">⛔ الحرمان مستخدم</span>'}
    </div>` : '';
  if (s.over) $('#pQ').innerHTML = pray + `<div style="text-align:center;font-weight:900;font-size:18px">🏆 انتهت المسابقة</div><div class="pact" style="margin-top:8px"><button class="btn primary wide" data-k="again">مسابقة جديدة</button></div>`;
  else if (s.q){ const q = s.q, tm = T[q.team];
    $('#pQ').innerHTML = pray + `<div style="display:flex;justify-content:space-between;font-weight:800;font-size:13px"><span>${esc(q.cat)} · <b>${q.lv}${q.mult === 2 ? ' ×2' : ''}</b></span><span style="color:${tm.c}">${esc(tm.name)}</span><span data-k="pause" style="cursor:pointer">⏱ ${s.t || ''}</span></div>
      <div class="qtext">${esc(q.q)}</div>
      <div class="ans"><small>الإجابة (تظهر لك فقط)</small><b style="font-size:22px">${esc(q.a)}</b></div>
      ${s.phase === 'done' ? `<div class="verdict">${esc(q.verdict)}</div>${!q.ok && q.stole < 0 ? `<div style="margin-top:8px;font-weight:800;font-size:13px;opacity:.8">جاوب فريق ثاني صح؟ حوّل له ${q.lv} نقطة:</div><div class="pact" style="margin-top:6px">${T.map((t,i) => i === q.team ? '' : `<button class="btn" data-k="steal" data-i="${i}" style="background:${t.c};color:#fff">${esc(t.name)} +${q.lv}</button>`).join('')}</div>` : ''}<div class="pact" style="margin-top:8px"><button class="btn primary wide" data-k="back">العودة للوحة ←</button></div>`
        : `<div class="pact" style="margin-top:8px"><button class="btn ok" data-k="ok">✓ صحيحة</button><button class="btn no" data-k="no">✗ خاطئة</button><button class="btn" data-k="swap">🔄 تغيير السؤال</button><button class="btn" data-k="cancel">إلغاء السؤال</button></div>${powers}`}`;
  } else $('#pQ').innerHTML = pray + `<div style="font-weight:800;margin-bottom:6px">اختر سؤالًا لـ <span style="color:${cur.c}">${esc(cur.name)}</span> من اللوحة 👇</div>${powers}<div class="pact" style="margin-top:8px"><button class="btn wide" data-k="end">إنهاء المسابقة</button></div>`;
  const cols = s.heads.length;
  $('#pGrid').style.gridTemplateColumns = `repeat(${cols},1fr)`;
  let h = s.heads.map(n => `<div class="head">${esc(n)}</div>`).join('');
  for (let r=0;r<(s.grid[0]||[]).length;r++) h += s.grid.map((c,ci) => { const x = c[r]; return x.used ? `<button class="cell used" disabled><span data-who="${x.by >= 0 ? (x.res === 'ok' ? '✓' : '✗') : '—'}"></span></button>` : `<button class="cell ${lvClass(x.lv)}" data-pc="${ci}" data-pr="${r}" ${s.phase !== 'board' ? 'disabled' : ''}>${x.lv}</button>`; }).join('');
  $('#pGrid').innerHTML = h;
}
$('#pGrid').addEventListener('click', e => { const b = e.target.closest('[data-pc]'); if (b) pSend('pick', { c:+b.dataset.pc, r:+b.dataset.pr }); });
$('#pTeams').addEventListener('click', e => { const a = e.target.closest('[data-adj]'); if (a) return pSend('adj', { i:+a.dataset.adj, d:+a.dataset.d });
  const t = e.target.closest('[data-turn]'); if (t && P.st && P.st.phase === 'board' && confirm('جعل الدور لهذا الفريق؟')) pSend('turn', { i:+t.dataset.turn }); });
$('#pQ').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || b.disabled) return; const k = b.dataset.k, s = P.st;
  if (k === 'dbl') return pSend('dbl', { i:s.turn });
  if (k === 'steal') return pSend('steal', { i:+b.dataset.i });
  if (k === 'ban'){ const t = +$('#pBanT').value; if (confirm(`حرمان «${s.teams[t].name}» من دوره القادم؟`)) pSend('ban', { i:s.turn, t }); return; }
  if (k === 'end' && !confirm('إنهاء المسابقة وعرض النتيجة؟')) return;
  pSend(k); });
})();
