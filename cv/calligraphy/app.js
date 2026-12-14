(function(){
  'use strict';
  var C = window.CV, app = document.getElementById('app');
  var ORN = '<svg class="orn" viewBox="0 0 40 40"><g fill="none" stroke="#b08a3e" stroke-width="1.4"><path d="M20 2 L25 15 L38 20 L25 25 L20 38 L15 25 L2 20 L15 15 Z"/><rect x="11" y="11" width="18" height="18" transform="rotate(45 20 20)"/></g><circle cx="20" cy="20" r="3" fill="#9c2b1e"/></svg>';
  function rosette(){
    var p = '';
    for (var i = 0; i < 12; i++) p += '<path d="M100 100 Q118 50 100 14 Q82 50 100 100Z" transform="rotate(' + (i * 30) + ' 100 100)" fill="' + (i % 2 ? '#9c2b1e' : '#1f5f5b') + '" opacity=".85"/>';
    var s = '';
    for (var j = 0; j < 8; j++) s += '<rect x="70" y="70" width="60" height="60" transform="rotate(' + (j * 11.25) + ' 100 100)" fill="none" stroke="#b08a3e" stroke-width="1.2"/>';
    return '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="none" stroke="#b08a3e" stroke-width="2"/><circle cx="100" cy="100" r="90" fill="none" stroke="#b08a3e" stroke-width=".8" stroke-dasharray="3 4"/>' + p + s + '<circle cx="100" cy="100" r="26" fill="#f1e6cc" stroke="#b08a3e" stroke-width="2"/><text x="100" y="114" text-anchor="middle" font-family="Aref Ruqaa" font-weight="700" font-size="40" fill="#2a1d12">ن</text></svg>';
  }
  function ch(title, sub, body){ return '<section class="ch"><div class="ch-h">' + ORN + '<div><small>' + sub + '</small><h2>' + title + '</h2></div>' + ORN + '</div><div class="scroll"><div class="rod"></div><div class="sheet">' + body + '</div><div class="rod b"></div></div></section>'; }

  var h = '';
  /* opening */
  h += '<header class="open"><div class="basm">بسم الله الرحمن الرحيم</div><div class="rosette">' + rosette() + '</div>' +
    '<svg id="nm" viewBox="0 0 900 260"><text x="450" y="185" text-anchor="middle">' + C.name + '</text></svg>' +
    '<div class="sub">' + C.roles.join(' <b>·</b> ') + '</div>' +
    '<p class="pitch">' + C.pitch + '</p>' +
    '<div class="avail"><i></i>متاح للعمل فورًا · ' + C.city.split('،')[0] + '</div>' +
    '<div class="qbtns"><a class="qb p" href="' + C.wa + '" target="_blank" rel="noopener"><i class="fab fa-whatsapp"></i>راسلني</a><a class="qb" href="' + C.tel + '"><i class="fas fa-phone"></i>اتصل</a><a class="qb" href="mailto:' + C.email + '"><i class="fas fa-envelope"></i>البريد</a></div>' +
    '<div class="down">افتح المخطوطة<i class="fas fa-chevron-down"></i></div></header>';

  /* 1 education */
  h += ch('المؤهِّل', 'الباب الأول', '<div class="edu"><div class="medal"><svg viewBox="0 0 160 160"><circle class="bg" cx="80" cy="80" r="70"/><circle class="fg" cx="80" cy="80" r="70"/></svg><b data-c="97.35" data-d="2">0%</b></div><div><h3>' + C.edu.title + '</h3><p>بتقدير <b style="color:var(--red)">' + C.edu.grade + '</b></p></div></div>' +
    '<div class="nums"><div><b data-c="' + C.courses.reduce(function(a, c){ return a + (c.h || 0); }, 0) + '" data-p="+">0</b><span>ساعة تدريب</span></div><div><b data-c="' + C.courses.length + '">0</b><span>دورات وبرامج</span></div><div><b data-c="' + C.jobs.length + '">0</b><span>جهات عمل</span></div></div>');
  /* 2 jobs */
  h += ch('الخبرات', 'الباب الثاني', '<div class="jobs">' + C.jobs.map(function(j){ return '<div class="job"><div class="arch" style="background:' + j.lb + '">' + '<img src="../logos/' + j.logo + '" alt="' + j.org + '">' + '</div><div><h3>' + j.role + '</h3><p>' + j.org + '</p></div></div>'; }).join('') + '</div>');
  /* 3 skills */
  var sk = [], more = [];
  C.skills.forEach(function(k){ k.items.forEach(function(it){ sk.push(it); }); (k.more || []).forEach(function(m){ more.push(m); }); });
  h += ch('المهارات', 'الباب الثالث', '<div class="skg">' + sk.map(function(s){ return '<div class="sk"><div class="r"><span>' + s[0] + '</span><small>' + s[1] + '</small></div><div class="brush"><i style="--p:' + s[2] + '%"></i></div></div>'; }).join('') + '</div>' +
    '<div class="more">ومعها: ' + more.map(function(m){ return '<span>' + m + '</span>'; }).join('') + '</div>');
  /* 4 achievements */
  h += ch('الدورات والشهادات', 'الباب الرابع', '<div class="courses">' + C.courses.map(function(c){ return '<div class="cr"><div><b>' + c.t + '</b> <span>— ' + c.from + '</span></div>' + (c.h ? '<em>' + c.h + ' ساعة</em>' : '') + '</div>'; }).join('') + '</div>');
  /* 5 traits poem */
  var T = C.traits, poem = '';
  for (var i = 0; i < T.length; i += 2) poem += '<div class="bayt" style="transition-delay:' + (.4 + i * .12) + 's"><span>' + T[i][1] + '</span><span class="st">❁</span><span>' + (T[i + 1] ? T[i + 1][1] : '') + '</span></div>';
  h += ch('الشمائل', 'الباب الخامس', '<div class="poem">' + poem + '</div><div class="langs">' + C.langs.map(function(l){ return '<div class="lg"><b>' + l.t + '</b><span>' + l.l + '</span></div>'; }).join('') + '</div>');
  /* 6 ask */
  h += ch('سَلْني', 'الباب السادس', '<div class="asks">' + C.qa.map(function(q, i){ return '<button class="ask" data-i="' + i + '">' + q[0] + '</button>'; }).join('') + '</div><div class="ans" id="ans">اختر سؤالًا، وأجيبك بخطّ يدي…</div>');
  /* 7 contact */
  h += ch('الخاتمة', 'وحسن الختام', '<div class="final"><h3>يسعدني أن أكون في فريقكم</h3><p>' + C.objective + '</p>' +
    '<div class="cts"><a class="ct" href="' + C.tel + '"><i class="fas fa-phone"></i><b>اتصال</b><span>' + C.phone + '</span></a>' +
    '<a class="ct" href="' + C.wa + '" target="_blank" rel="noopener"><i class="fab fa-whatsapp"></i><b>واتساب</b><span>رسالة مباشرة</span></a>' +
    '<a class="ct" href="mailto:' + C.email + '?subject=' + encodeURIComponent('فرصة عمل') + '"><i class="fas fa-envelope"></i><b>البريد</b><span>' + C.email + '</span></a></div>' +
    '<button class="copy" id="copy">نسخ البريد الإلكتروني</button></div>');
  h += '<div class="colophon">تمّت بحمد الله<small>' + C.full + ' · ' + C.city + '</small></div>';
  app.innerHTML = h;

  /* name writing */
  var nm = document.getElementById('nm');
  function startName(){ nm.classList.add('go'); }
  if (document.fonts && document.fonts.load) document.fonts.load('700 150px "Aref Ruqaa"').then(startName, startName); else startName();
  setTimeout(startName, 2500);

  /* reveal chapters + counters */
  function count(el){
    var to = +el.dataset.c, d = +(el.dataset.d || 0), p = el.dataset.p || '', suf = d ? '%' : '', t0 = null;
    function f(t){ if (!t0) t0 = t; var k = Math.min((t - t0) / 1800, 1), e = 1 - Math.pow(1 - k, 3); el.textContent = p + (to * e).toFixed(d) + suf; if (k < 1) requestAnimationFrame(f); }
    setTimeout(function(){ requestAnimationFrame(f); }, 700);
  }
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('on'); [].forEach.call(e.target.querySelectorAll('[data-c]'), count); io.unobserve(e.target); } }); }, { threshold:.18 });
  [].forEach.call(document.querySelectorAll('.ch'), function(c){ io.observe(c); });

  /* ask: typewriter */
  var ans = document.getElementById('ans'), tm = null;
  [].forEach.call(document.querySelectorAll('.ask'), function(b){
    b.onclick = function(){
      [].forEach.call(document.querySelectorAll('.ask'), function(x){ x.classList.toggle('on', x === b); });
      var s = C.qa[+b.dataset.i][1], i = 0; clearInterval(tm);
      tm = setInterval(function(){ i += 1; ans.innerHTML = s.slice(0, i) + '<span class="cur"></span>'; if (i >= s.length) clearInterval(tm); }, 28);
    };
  });

  /* copy */
  var toast = document.getElementById('toast');
  function say(t){ toast.textContent = t; toast.classList.add('show'); setTimeout(function(){ toast.classList.remove('show'); }, 2000); }
  document.getElementById('copy').onclick = function(){
    (navigator.clipboard ? navigator.clipboard.writeText(C.email) : Promise.reject()).then(function(){ say('تم نسخ البريد ✓'); }, function(){ say(C.email); });
  };

  /* ink drops on click */
  addEventListener('pointerdown', function(e){
    var d = document.createElement('div'); d.className = 'ink-drop'; d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px';
    document.body.appendChild(d); setTimeout(function(){ d.remove(); }, 700);
  });
})();
