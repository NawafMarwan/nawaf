(function(){
  'use strict';
  var C = window.CV, $ = function(s, r){ return (r || document).querySelector(s); }, $$ = function(s, r){ return [].slice.call((r || document).querySelectorAll(s)); };
  var phone = function(){ return matchMedia('(max-width:760px)').matches; };
  var esc = function(t){ return String(t).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); };

  $('#tcall').href = C.tel; $('#twa').href = C.wa;

  /* ---------- apps ---------- */
  var APPS = {
    about: { t:'عني.txt', i:'fas fa-file-lines', g:'linear-gradient(135deg,#5b7cfa,#8aa4ff)', w:620, h:690, body: aboutApp },
    skills:{ t:'المهارات.xlsx', i:'fas fa-file-excel', g:'linear-gradient(135deg,#1f7a4c,#3bb273)', w:760, h:650, body: excelApp },
    work:  { t:'الخبرات', i:'fas fa-folder-open', g:'linear-gradient(135deg,#e7a83a,#f7cf6b)', w:680, h:440, body: explorerApp },
    certs: { t:'الدورات والشهادات', i:'fas fa-award', g:'linear-gradient(135deg,#c98d22,#f5b74a)', w:760, h:520, body: photosApp },
    ask:   { t:'اسألني', i:'fas fa-comments', g:'linear-gradient(135deg,#2a9d8f,#4fd1c5)', w:460, h:520, body: chatApp },
    mail:  { t:'تواصل معي', i:'fas fa-envelope', g:'linear-gradient(135deg,#2563eb,#60a5fa)', w:560, h:470, body: mailApp },
    bin:   { t:'سلة المحذوفات', i:'fas fa-trash-can', g:'linear-gradient(135deg,#4b5567,#7a8599)', w:420, h:360, body: binApp }
  };
  var ORDER = ['about', 'skills', 'work', 'certs', 'ask', 'mail', 'bin'];

  $('#icons').innerHTML = ORDER.map(function(k){
    var a = APPS[k];
    return '<button class="ico" data-open="' + k + '"><span class="g" style="background:' + a.g + '"><i class="' + a.i + '"></i></span><span class="l"><bdi dir="ltr">' + a.t + '</bdi></span></button>';
  }).join('');

  /* ---------- window manager ---------- */
  var wins = {}, z = 20, cascade = 0;
  function focus(k){
    $$('.win').forEach(function(w){ w.classList.remove('focus'); });
    $$('.task').forEach(function(t){ t.classList.toggle('on', t.dataset.k === k); });
    if (wins[k]){ wins[k].style.zIndex = ++z; wins[k].classList.add('focus'); }
  }
  function open(k){
    $('#hint').style.opacity = 0;
    if (wins[k]){ wins[k].classList.remove('min'); focus(k); return; }
    var a = APPS[k], W = innerWidth, H = innerHeight;
    var w = Math.min(a.w, W - 40), h = Math.min(a.h, H - 110);
    var x = Math.max(10, (W - w) / 2 - 140 + cascade * 34), y = Math.max(44, (H - h) / 2 - 30 + cascade * 26);
    cascade = (cascade + 1) % 5;
    var el = document.createElement('div');
    el.className = 'win'; el.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px';
    el.innerHTML = '<div class="tbar"><div class="ti"><i class="' + a.i + '"></i><bdi dir="ltr">' + a.t + '</bdi></div><div class="ctl"><button class="mn" aria-label="تصغير"><i class="fas fa-minus"></i></button><button class="mx" aria-label="تكبير"><i class="far fa-square"></i></button><button class="x" aria-label="إغلاق"><i class="fas fa-xmark"></i></button></div></div><div class="wbody"></div>';
    $('#desk').appendChild(el); wins[k] = el;
    a.body($('.wbody', el), el);
    $('.x', el).onclick = function(e){ e.stopPropagation(); close(k); };
    $('.mn', el).onclick = function(e){ e.stopPropagation(); el.classList.add('min'); $$('.task').forEach(function(t){ if (t.dataset.k === k) t.classList.remove('on'); }); };
    $('.mx', el).onclick = function(e){ e.stopPropagation(); el.classList.toggle('max'); };
    $('.tbar', el).addEventListener('dblclick', function(){ if (!phone()) el.classList.toggle('max'); });
    el.addEventListener('pointerdown', function(){ focus(k); });
    drag(el);
    var t = document.createElement('button'); t.className = 'task'; t.dataset.k = k; t.innerHTML = '<i class="' + a.i + '"></i><bdi dir="ltr">' + a.t + '</bdi>';
    t.onclick = function(){ if (el.classList.contains('min')){ el.classList.remove('min'); focus(k); } else if (el.classList.contains('focus')){ el.classList.add('min'); t.classList.remove('on'); } else focus(k); };
    $('#tasks').appendChild(t);
    focus(k);
  }
  function close(k){
    var el = wins[k]; if (!el) return;
    el.classList.add('closing'); delete wins[k];
    var t = $('.task[data-k="' + k + '"]'); if (t) t.remove();
    setTimeout(function(){ el.remove(); }, 260);
  }
  function drag(el){
    var bar = $('.tbar', el), sx, sy, ox, oy, on = false;
    bar.addEventListener('pointerdown', function(e){
      if (phone() || e.target.closest('.ctl') || el.classList.contains('max')) return;
      on = true; sx = e.clientX; sy = e.clientY; ox = el.offsetLeft; oy = el.offsetTop; bar.setPointerCapture(e.pointerId);
    });
    bar.addEventListener('pointermove', function(e){
      if (!on) return;
      var nx = Math.min(innerWidth - 80, Math.max(-el.offsetWidth + 120, ox + e.clientX - sx));
      var ny = Math.min(innerHeight - 100, Math.max(34, oy + e.clientY - sy));
      el.style.left = nx + 'px'; el.style.top = ny + 'px';
    });
    bar.addEventListener('pointerup', function(){ on = false; });
  }
  document.addEventListener('click', function(e){
    var o = e.target.closest('[data-open]'); if (o){ open(o.dataset.open); $('#smenu').classList.remove('on'); $('#notif').classList.remove('on'); }
  });
  addEventListener('keydown', function(e){ if (e.key === 'Escape'){ var top = null, zz = -1; Object.keys(wins).forEach(function(k){ var v = +wins[k].style.zIndex; if (v > zz){ zz = v; top = k; } }); if (top) close(top); } });

  /* ---------- app bodies ---------- */
  function aboutApp(b){
    b.innerHTML = '<div class="np"><div class="menu"><span>ملف</span><span>تحرير</span><span>تنسيق</span><span>عرض</span></div><div id="npt"></div></div>';
    var parts = [
      ['h1', C.name],
      ['p', '📍 ' + C.city + '\n'],
      ['p', C.pitch + '\n\n'],
      ['p', '🎓 خرّيج ' + C.edu.title + ' بمعدل '], ['mark', C.edu.gpa + '% (' + C.edu.grade + ')'], ['p', '\n'],
      ['p', '🎯 ' + C.objective + '\n\n'],
      ['p', '💡 أبرز صفاتي: ' + C.traits.map(function(t){ return t[1]; }).join('، ') + '.\n\n'],
      ['p', '🌐 اللغات: العربية (اللغة الأم) · الإنجليزية (مستوى أساسي، في تطوّر)\n\n'],
      ['p', '✅ '], ['mark', 'متاح للعمل فورًا'], ['p', '\n\n'],
      ['p', '← افتح «المهارات.xlsx» لترى ما أتقنه.']
    ];
    var host = $('#npt', b), pi = 0, ci = 0, node = null, car = document.createElement('span'); car.className = 'car';
    (function tick(){
      if (pi >= parts.length){ host.appendChild(car); return; }
      var p = parts[pi];
      if (!node){ node = document.createElement(p[0] === 'p' ? 'span' : p[0]); host.appendChild(node); host.appendChild(car); }
      ci += p[0] === 'h1' ? 1 : 3;
      node.textContent = p[1].slice(0, ci);
      if (ci >= p[1].length){ pi++; ci = 0; node = null; }
      setTimeout(tick, p[0] === 'h1' ? 55 : 14);
    })();
  }

  var CATC = ['#2b7cd3', '#8b5cf6', '#0d9488', '#db2777', '#ea580c', '#0284c7'];
  function excelApp(b){
    var all = [];
    C.skills.forEach(function(k, ci){ k.items.forEach(function(it){ all.push({ n: it[0], c: k.t, l: it[1], v: it[2], col: CATC[ci % CATC.length] }); }); });
    var avg = Math.round(all.reduce(function(a, x){ return a + x.v; }, 0) / all.length);
    b.innerHTML = '<div class="xl"><div class="rib"><span class="on">الصفحة الرئيسية</span><span>إدراج</span><span>صيغ</span><span class="hide-m">بيانات</span><span class="hide-m">عرض</span></div>' +
      '<div class="fx"><div class="nb" id="nb">A1</div><div class="fi">fx</div><div class="fv" id="fv">اضغط على أي خلية لترى صيغتها</div></div>' +
      '<div class="kpis"><div class="kpi" style="background:linear-gradient(135deg,#1f7a4c,#34c27a)"><i class="fas fa-gauge-high"></i><b>' + avg + '%</b><span>متوسط المهارات</span></div>' +
      '<div class="kpi" style="background:linear-gradient(135deg,#6d28d9,#a78bfa)"><i class="fas fa-layer-group"></i><b>' + all.length + '</b><span>مهارة في ' + C.skills.length + ' مجالات</span></div>' +
      '<div class="kpi" style="background:linear-gradient(135deg,#c2410c,#fb923c)"><i class="fas fa-trophy"></i><b>' + Math.max.apply(null, all.map(function(x){ return x.v; })) + '%</b><span>أعلى مهارة: Claude</span></div></div>' +
      '<div id="sheet" style="flex:1"></div>' +
      '<div class="tabs"><span class="on">المهارات</span></div></div>';
    var sheet = $('#sheet', b), nb = $('#nb', b), fv = $('#fv', b);
    function td(cell, f, inner, cls){ return '<td' + (cls ? ' class="' + cls + '"' : '') + ' data-c="' + cell + '" data-f="' + esc(f) + '">' + inner + '</td>'; }
    function bars(){ setTimeout(function(){ $$('.db', sheet).forEach(function(d, i){ setTimeout(function(){ d.style.width = d.dataset.w + '%'; d.classList.add('on'); }, i * 60); }); }, 60); }
    function draw(){
      var h;
      h = '<table><tr><th class="rn"></th><th>A</th><th class="hide-m" style="width:27%">B</th><th style="width:20%">C</th><th style="width:30%">D</th></tr>' +
          '<tr class="hd"><td class="rn">1</td><td>المهارة</td><td class="hide-m">المجال</td><td>المستوى</td><td>التقييم</td></tr>';
      all.forEach(function(x, i){
        var r = i + 2;
        h += '<tr><td class="rn">' + r + '</td>' +
          td('A' + r, x.n, '<span class="nm"><i style="background:' + x.col + '"></i>' + esc(x.n) + '</span>') +
          td('B' + r, x.c, '<span class="cat" style="background:' + x.col + '1a;color:' + x.col + '">' + esc(x.c) + '</span>', 'hide-m') +
          td('C' + r, '=المستوى(A' + r + ')  → ' + x.l, '<span class="lv" style="background:' + x.col + '1f;color:' + x.col + '">' + esc(x.l) + '</span>') +
          td('D' + r, '=REPT("█", ' + x.v + '/10)  → ' + x.v + '%', '<div class="db" data-w="' + x.v + '" style="background:linear-gradient(90deg,' + x.col + 'cc,' + x.col + ')"><em>' + x.v + '%</em></div>') + '</tr>';
      });
      var n = all.length + 2;
      h += '<tr class="sum"><td class="rn">' + n + '</td>' + td('A' + n, 'متوسط التقييم', 'المتوسط') + '<td class="hide-m"></td><td></td>' + td('D' + n, '=AVERAGE(D2:D' + (n - 1) + ')  → ' + avg + '%', avg + '%') + '</tr></table>';
      sheet.innerHTML = h; bars();
    }
    sheet.addEventListener('click', function(e){
      var t = e.target.closest('[data-c]'); if (!t) return;
      $$('.sel', sheet).forEach(function(x){ x.classList.remove('sel'); }); t.classList.add('sel');
      nb.textContent = t.dataset.c; fv.textContent = t.dataset.f;
    });
    draw();
  }

  function explorerApp(b){
    b.innerHTML = '<div class="ex"><div class="side"><div class="on"><i class="fas fa-briefcase"></i>الخبرات</div><div><i class="fas fa-star"></i>المفضلة</div><div><i class="fas fa-desktop"></i>سطح المكتب</div></div>' +
      '<div class="main"><div class="path">نواف ‹ السيرة ‹ الخبرات</div><div class="grid" id="fg"></div><div id="fd"></div></div></div>';
    var g = $('#fg', b), d = $('#fd', b);
    g.innerHTML = C.jobs.map(function(j, i){ return '<button class="fold" data-i="' + i + '"><span class="fi"><i class="fas fa-folder"></i><b class="flg" style="background:' + j.lb + '"><img src="cv/logos/' + j.logo + '" alt=""></b></span><p>' + j.role + '</p></button>'; }).join('');
    function show(i){
      var j = C.jobs[i];
      $$('.fold', g).forEach(function(f){ f.classList.toggle('on', +f.dataset.i === i); });
      d.innerHTML = '<div class="det"><div class="lg lgo" style="background:' + j.lb + '">' + '<img src="cv/logos/' + j.logo + '" alt="' + j.org + '">' + '</div><div><h3>' + j.role + '</h3><p>' + j.org + '</p></div></div>';
    }
    g.addEventListener('click', function(e){ var f = e.target.closest('.fold'); if (f) show(+f.dataset.i); });
    show(0);
  }

  function photosApp(b){
    var tot = C.courses.reduce(function(a, c){ return a + (c.h || 0); }, 0);
    b.innerHTML = '<div class="cg"><div class="sum"><span>' + C.courses.length + ' دورات وبرامج</span><span class="t">+' + tot + ' ساعة تدريبية موثّقة</span></div><div class="grid">' +
      C.courses.map(function(c, i){ var col = CATC[i % CATC.length]; return '<div class="cc" style="--c:' + col + ';animation-delay:' + i * 60 + 'ms"><span class="ic"><i class="' + c.i + '"></i></span><b>' + c.t + '</b><small>' + c.from + '</small>' + (c.h ? '<em>' + c.h + ' ساعة</em>' : '<em>شهادة إتمام</em>') + '</div>'; }).join('') +
      '</div></div>';
  }

  function chatApp(b){
    b.innerHTML = '<div class="ch"><div class="msgs" id="cm"><div class="m a">أهلًا! أنا نواف 👋 اختر سؤالًا من الأسفل وسأجيبك.</div></div><div class="qs" id="cq"></div></div>';
    var cm = $('#cm', b), cq = $('#cq', b), busy = false;
    cq.innerHTML = C.qa.map(function(q, i){ return '<button data-i="' + i + '">' + q[0] + '</button>'; }).join('');
    cq.addEventListener('click', function(e){
      var t = e.target.closest('button'); if (!t || busy) return; busy = true;
      var q = C.qa[+t.dataset.i];
      cm.insertAdjacentHTML('beforeend', '<div class="m q">' + q[0] + '</div><div class="m a"><span class="dots3"><i></i><i></i><i></i></span></div>');
      var last = cm.lastElementChild; b.parentNode.scrollTop = 1e6; b.scrollTop = 1e6;
      setTimeout(function(){ last.textContent = q[1]; busy = false; b.scrollTop = 1e6; }, 900);
    });
  }

  function mailApp(b){
    b.innerHTML = '<div class="ml"><div class="row"><b>إلى:</b><span class="to">' + C.email + '</span></div>' +
      '<div class="row"><b>الموضوع:</b><input id="ms" value="فرصة عمل لنواف"></div>' +
      '<textarea id="mb">السلام عليكم نواف،\n\nاطلعت على سيرتك الذاتية، وأودّ التواصل معك بخصوص فرصة عمل.\n\n</textarea>' +
      '<div class="bar"><button class="send" id="msend"><i class="fas fa-paper-plane"></i>إرسال</button><a class="wa" href="' + C.wa + '" target="_blank" rel="noopener"><i class="fab fa-whatsapp"></i>واتساب</a><a class="call" href="' + C.tel + '"><i class="fas fa-phone"></i>' + C.phone + '</a></div></div>';
    $('#msend', b).onclick = function(){
      location.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent($('#ms', b).value) + '&body=' + encodeURIComponent($('#mb', b).value);
    };
  }

  function binApp(b){
    b.innerHTML = '<div class="bin">' + [['fas fa-hourglass-end', 'التسويف.exe'], ['far fa-file-word', 'الأعذار.docx'], ['fas fa-file-zipper', 'الفوضى.zip'], ['far fa-clock', 'التأخير_عن_المواعيد.lnk']]
      .map(function(x){ return '<div class="it"><i class="' + x[0] + '"></i><bdi dir="ltr">' + x[1] + '</bdi></div>'; }).join('') +
      '<div class="note">🗑️ تم حذف هذه العادات نهائيًا، ولا يمكن استعادتها.</div></div>';
  }

  /* ---------- start menu ---------- */
  $('#smenu').innerHTML = '<div class="me"><div class="a">' + document.querySelector('.blogo').innerHTML + '</div><div><b>' + C.name + '</b><small>● متاح للعمل فورًا</small></div></div>' +
    ORDER.filter(function(k){ return k !== 'bin'; }).map(function(k){ return '<button class="it" data-open="' + k + '"><i class="' + APPS[k].i + '"></i>' + APPS[k].t + '</button>'; }).join('') +
    '<a class="it" href="' + C.wa + '" target="_blank" rel="noopener"><i class="fab fa-whatsapp"></i>واتساب</a>';
  $('#startb').onclick = function(e){ e.stopPropagation(); $('#smenu').classList.toggle('on'); };
  document.addEventListener('click', function(e){ if (!e.target.closest('#smenu')) $('#smenu').classList.remove('on'); });
  $('#nclose').onclick = function(){ $('#notif').classList.remove('on'); };

  /* ---------- clock ---------- */
  function tick(){
    var d = new Date(), t = d.toLocaleTimeString('ar-SA-u-nu-latn', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Riyadh' });
    $('#clock').innerHTML = t + '<br><span style="opacity:.7;font-weight:600">' + d.toLocaleDateString('en-GB', { timeZone: 'Asia/Riyadh' }) + '</span>';
    $('#tclock').textContent = t;
  }
  tick(); setInterval(tick, 15000);

  /* ---------- boot ---------- */
  var msgs = ['تحميل المهارات…', 'تجهيز الخبرات…', 'ترتيب الشهادات…', 'جاهز ✓'], p = 0, booted = false;
  var iv = setInterval(function(){
    p += 7 + Math.random() * 12; if (p > 100) p = 100;
    $('#bbar').style.width = p + '%'; $('#bmsg').textContent = msgs[Math.min(3, Math.floor(p / 26))];
    if (p >= 100) done();
  }, 120);
  function done(){
    if (booted) return; booted = true; clearInterval(iv);
    $('#bbar').style.width = '100%';
    setTimeout(function(){
      $('#boot').classList.add('off');
      $$('.ico').forEach(function(ic, i){ setTimeout(function(){ ic.classList.add('in'); }, 120 + i * 70); });
      // رابط مباشر لنافذة: nawaf1.com/#skills
      var want = asked();
      setTimeout(function(){ if (want) open(want); else if (!phone()) open('about'); }, 700);
      setTimeout(function(){ $('#notif').classList.add('on'); }, phone() ? 900 : 2600);
      setTimeout(function(){ $('#notif').classList.remove('on'); }, phone() ? 7000 : 11000);
    }, 250);
  }
  function asked(){ var k = location.hash.slice(1); return ORDER.indexOf(k) > -1 ? k : ''; }
  addEventListener('hashchange', function(){ if (booted && asked()) open(asked()); });
  $('#boot').addEventListener('click', done);
})();
