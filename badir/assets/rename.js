/* تبديل مؤقت للاسم: «فريق بادر» / «بادر» ← «طلاب حلقات المقارئ»
   يعمل حتى الوقت المحدد في UNTIL فقط، ثم يتوقف تلقائيًا ويعود كل شيء كما كان (لا يغيّر الملفات الأصلية).
   UNTIL بتوقيت UTC — 2026-12-03 الساعة 22:55 بتوقيت الرياض. */
(function(){
  'use strict';
  var UNTIL = Date.parse('2026-12-03T19:55:00Z');
  var qs = new URLSearchParams(location.search);
  if (qs.get('renameFor')) UNTIL = Date.now() + qs.get('renameFor') * 1000;   // للاختبار: مدة بالثواني
  if (qs.get('rename') === 'off') return;                       // للاختبار
  if (Date.now() >= UNTIL && qs.get('rename') !== 'on') return;  // انتهت المدة: لا شيء يتغير
  var RE = /(?:فريق\s+)?بادِ?ر/g, NEW = 'طلاب حلقات المقارئ';   // «فريق بادر» و«بادر» كلاهما ← الاسم الجديد
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/rename\.js.*$/, '');
  var LOGO = BASE + 'hawami-logo.png';   // شعار مدرسة جامع الحوامي — يظهر خلال المدة نفسها
  var fix = function(t){ RE.lastIndex = 0; return t && RE.test(t) ? t.replace(RE, NEW) : t; };
  var undo = [], origTitle = document.title, obs = null;   // لإعادة الأصل عند انتهاء المدة
  document.documentElement.classList.add('alt-name');
  var css = document.createElement('style');
  css.textContent = '.alt-name .game b{font-size:17px;line-height:1.35}.alt-name .game>span:nth-last-child(2){min-width:0}.alt-name .hero p{font-size:clamp(13px,2vh,18px)}@media (max-width:700px),(max-height:820px){.hero .hawami-logo{display:none!important}body>.hawami-logo{height:38px!important}}@media (max-width:700px){.alt-name .home-link{max-width:46px;overflow:hidden;white-space:nowrap}}';
  document.head.appendChild(css); undo.push([css, '__remove']);

  // أسماء الألعاب في القائمة (تُعرض في الرئيسية)
  if (window.BADIR_GAMES) window.BADIR_GAMES.forEach(function(g){ g.name = fix(g.name); g.desc = fix(g.desc); });

  function walk(root){
    if (!root) return;
    if (root.nodeType === 3){ RE.lastIndex = 0; if (RE.test(root.nodeValue)){ RE.lastIndex = 0; undo.push([root, null, root.nodeValue]); root.nodeValue = root.nodeValue.replace(RE, NEW); } return; }
    if (root.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(root.tagName)) return;
    ['title','placeholder','aria-label','alt'].forEach(function(a){ var v = root.getAttribute && root.getAttribute(a); if (v){ RE.lastIndex = 0; if (RE.test(v)){ RE.lastIndex = 0; undo.push([root, a, v]); root.setAttribute(a, v.replace(RE, NEW)); } } });
    for (var c = root.firstChild; c; c = c.nextSibling) walk(c);
  }
  // تصغير الشعارات الطويلة لتناسب مكانها
  function fitLogos(){
    document.querySelectorAll('.logo').forEach(function(el){
      if (el.textContent.indexOf(NEW) < 0) return;   // فقط الشعارات التي تغيّر اسمها
      if (!el.dataset.fs) el.dataset.fs = parseFloat(getComputedStyle(el).fontSize);
      var base = +el.dataset.fs, box = el.parentElement, fs = base;
      el.style.fontSize = base + 'px'; el.style.whiteSpace = 'nowrap';
      var room = box.clientWidth - 8;
      if (box.classList.contains('top') || box.classList.contains('g-head') || box.classList.contains('ptop')) room = Math.min(room, box.clientWidth * .6);
      while (el.scrollWidth > room && fs > 14){ fs -= 2; el.style.fontSize = fs + 'px'; }
    });
  }
  function restore(){
    if (obs) obs.disconnect();
    undo.forEach(function(u){ if (u[1] === '__remove') u[0].remove(); else if (u[1]) u[0].setAttribute(u[1], u[2]); else if (u[0].nodeValue && u[0].nodeValue.indexOf(NEW) > -1) u[0].nodeValue = u[2]; });
    document.title = origTitle;
    document.querySelectorAll('.logo').forEach(function(el){ el.style.fontSize = ''; el.style.whiteSpace = ''; });
    document.documentElement.classList.remove('alt-name');
    if (window.BADIR_GAMES && document.getElementById('games')) location.reload();   // الرئيسية فقط: لا لعبة فيها، فتُحدَّث القائمة
  }
  function addLogo(){
    var img = new Image();
    img.onload = function(){
      var hero = document.querySelector('.hero');
      if (hero){ var h = document.createElement('img'); h.src = LOGO; h.alt = 'مدرسة جامع الحوامي'; h.className = 'hawami-logo';
        h.setAttribute('style','display:block;margin:0 auto 2px;height:clamp(50px,7vh,84px);width:auto;border-radius:12px;padding:3px 6px;background:rgba(255,255,255,.92)'); hero.insertBefore(h, hero.firstChild); undo.push([h, '__remove']); }
      document.querySelectorAll('#setupCard').forEach(function(card){ var c = document.createElement('img'); c.src = LOGO; c.alt = 'مدرسة جامع الحوامي'; c.className = 'hawami-logo';
        c.setAttribute('style','display:block;margin:0 auto 6px;height:84px;width:auto;border-radius:14px;padding:4px 8px;background:rgba(255,255,255,.92)'); card.insertBefore(c, card.firstChild); undo.push([c, '__remove']); });
      var corner = document.createElement('img'); corner.src = LOGO; corner.alt = 'مدرسة جامع الحوامي'; corner.className = 'hawami-logo';
      corner.setAttribute('style','position:fixed;bottom:12px;right:14px;z-index:26;height:clamp(44px,8vh,72px);width:auto;border-radius:12px;padding:3px 6px;background:rgba(255,255,255,.92);box-shadow:0 6px 20px rgba(0,0,0,.18);pointer-events:none');
      document.body.appendChild(corner); undo.push([corner, '__remove']);
      fitLogos();
    };
    img.src = LOGO;   // إن لم يُرفع الملف بعد فلا يظهر شيء
  }
  function run(){
    addLogo();
    document.title = document.title.replace(RE, NEW);
    walk(document.body);
    fitLogos();
    obs = new MutationObserver(function(ms){
      ms.forEach(function(m){ if (m.type === 'characterData') walk(m.target); else m.addedNodes.forEach(walk); });
    });
    obs.observe(document.body, { childList:true, subtree:true, characterData:true });
    addEventListener('resize', function(){ clearTimeout(run.t); run.t = setTimeout(fitLogos, 150); });
    if (document.fonts) document.fonts.ready.then(fitLogos);
    setTimeout(fitLogos, 400);
    // عند انتهاء المدة والصفحة مفتوحة: تعود الأسماء الأصلية فورًا بدون إعادة تحميل (لا تضيع اللعبة الجارية)
    if (Date.now() < UNTIL) setTimeout(restore, UNTIL - Date.now() + 500);
  }
  if (document.body) run(); else document.addEventListener('DOMContentLoaded', run);
})();
