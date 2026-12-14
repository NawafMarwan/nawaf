/* أيقونة التنقل بين تصاميم السيرة (مؤقتة لاختيار الأفضل) */
(function(){
  var src = (document.currentScript && document.currentScript.src) || '';
  var ROOT = src.replace(/cv\/switch\.js.*$/, '');
  var PAGES = [
    ['', 'الكلاسيكي', '✦'],
    ['cv/os/', 'سطح المكتب', '🖥️'],
    ['cv/interview/', 'المقابلة', '🎬'],
    ['cv/metro/', 'مترو الرياض', '🚇'],
    ['cv/magazine/', 'مجلة الغلاف', '📰'],
    ['cv/calligraphy/', 'الخط العربي', '✒️']
  ];
  var here = location.href.split('#')[0].split('?')[0];
  var css = document.createElement('style');
  css.textContent =
    '.dsw{position:fixed;top:14px;left:14px;z-index:99999;font-family:Cairo,system-ui,sans-serif;direction:rtl}' +
    '.dsw>button{width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(20,22,30,.82);backdrop-filter:blur(10px);color:#fff;font-size:20px;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.35);transition:transform .25s}' +
    '.dsw>button:hover{transform:rotate(180deg)}' +
    '.dsw ul{position:absolute;top:54px;left:0;list-style:none;margin:0;padding:8px;border-radius:16px;background:rgba(20,22,30,.95);border:1px solid rgba(255,255,255,.14);box-shadow:0 16px 40px rgba(0,0,0,.45);min-width:190px;opacity:0;transform:translateY(-8px) scale(.96);transform-origin:top left;pointer-events:none;transition:.22s}' +
    '.dsw.on ul{opacity:1;transform:none;pointer-events:auto}' +
    '.dsw li a{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:10px;color:#e8ebf2;text-decoration:none;font-weight:700;font-size:15px}' +
    '.dsw li a:hover{background:rgba(255,255,255,.08)}' +
    '.dsw li a.cur{background:linear-gradient(120deg,#f5b74a,#4fd1c5);color:#14110a}' +
    '.dsw .h{font-size:12px;color:#98a1b3;padding:4px 12px 6px;font-weight:700}' +
    '@media print{.dsw{display:none}}';
  document.head.appendChild(css);
  function build(){
    var d = document.createElement('div'); d.className = 'dsw';
    d.innerHTML = '<button aria-label="تبديل التصميم" title="تبديل التصميم">⇄</button><ul><li class="h">اختر التصميم</li>' +
      PAGES.map(function(p){
        var url = ROOT + p[0], cur = here === url || here === url + 'index.html';
        return '<li><a href="' + url + '"' + (cur ? ' class="cur"' : '') + '><span>' + p[2] + '</span>' + p[1] + '</a></li>';
      }).join('') + '</ul>';
    d.firstChild.addEventListener('click', function(e){ e.stopPropagation(); d.classList.toggle('on'); });
    document.addEventListener('click', function(){ d.classList.remove('on'); });
    document.body.appendChild(d);
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
