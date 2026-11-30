/* النظام الليلي والنهاري — يُحمَّل في <head> قبل الرسم لتفادي الوميض.
   يتبع إعداد الجهاز حتى يختار المستخدم يدويًا، ويحفظ اختياره. */
(function(){
  var KEY = 'badir.theme', root = document.documentElement, saved = null;
  try { saved = localStorage.getItem(KEY); } catch(e){}
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function apply(t){ root.setAttribute('data-theme', t); var b = document.querySelector('.theme-btn'); if (b){ b.textContent = t === 'dark' ? '☀️' : '🌙'; b.title = t === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'; } }
  apply(saved || (mq && mq.matches ? 'dark' : 'light'));
  if (mq && mq.addEventListener) mq.addEventListener('change', function(e){ if (!saved) apply(e.matches ? 'dark' : 'light'); });
  function mount(){
    var b = document.createElement('button'); b.className = 'theme-btn'; b.type = 'button';
    b.onclick = function(){ var t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; saved = t; try { localStorage.setItem(KEY, t); } catch(e){} apply(t); };
    document.body.appendChild(b); apply(root.getAttribute('data-theme'));
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
