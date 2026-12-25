/* بوابة دخول فريق بادر — تُحمَّل أول ملف في <head> بكل صفحة.
   لا تُكتب هنا كلمة المرور، بل بصمة مشتقة منها (PBKDF2). تغيير الملح والبصمة يُخرج كل الأجهزة.
   تنبيه: الموقع ثابت والمستودع عام، فهذه بوابة للزوار وليست حماية لأسرار. */
(function(){
  var SALT = 'a20188a36672213b364cfacc71f8d419', HASH = '33f12c2fdc67cc54a623e3d3f18c5197cb7accc915214fa4943bbb2e7b70ee90', ROUNDS = 600000, KEY = 'badir.auth';
  var root = document.documentElement;
  var base = new URL('..', document.currentScript.src);        // مجلد بادر
  var stores = ['localStorage', 'sessionStorage'];
  function each(fn){ stores.forEach(function(n){ try { fn(window[n]); } catch(e){} }); }
  function read(){ var t = ''; each(function(s){ t = t || s.getItem(KEY) || ''; }); return t; }
  function clear(){ each(function(s){ s.removeItem(KEY); }); }
  function hex(buf){ return Array.from(new Uint8Array(buf), function(b){ return b.toString(16).padStart(2, '0'); }).join(''); }
  var enc = new TextEncoder();
  async function valid(token){ return !!token && hex(await crypto.subtle.digest('SHA-256', enc.encode(token))) === HASH; }

  async function login(user, pass, remember){
    var key = await crypto.subtle.importKey('raw', enc.encode(user.trim().toLowerCase() + '\n' + pass.trim()), 'PBKDF2', false, ['deriveBits']);
    var salt = Uint8Array.from(SALT.match(/../g), function(h){ return parseInt(h, 16); });
    var token = hex(await crypto.subtle.deriveBits({ name:'PBKDF2', hash:'SHA-256', salt:salt, iterations:ROUNDS }, key, 256));
    if (!await valid(token)) return false;
    clear();
    (remember ? localStorage : sessionStorage).setItem(KEY, token);
    return true;
  }
  /* الصفحة المطلوبة بعد الدخول: من داخل بادر فقط */
  function next(){
    try { var u = new URL(new URLSearchParams(location.search).get('next') || '', base); if (u.origin === base.origin && u.pathname.indexOf(base.pathname) === 0 && u.pathname.indexOf(base.pathname + 'login') !== 0) return u.href; } catch(e){}
    return base.href;
  }
  function toLogin(){
    var u = new URL('login/', base), here = location.pathname.slice(base.pathname.length) + location.search;
    if (here) u.searchParams.set('next', here);
    location.replace(u.href);
  }
  window.BADIR_AUTH = { login:login, next:next, check:function(){ return valid(read()); }, logout:function(){ clear(); location.replace(new URL('login/', base).href); } };

  if (location.pathname.indexOf(base.pathname + 'login') === 0) return;
  function guard(){
    root.style.visibility = 'hidden';
    valid(read()).then(function(ok){ if (ok) root.style.visibility = ''; else { clear(); toLogin(); } }, toLogin);
  }
  guard();
  addEventListener('pageshow', function(e){ if (e.persisted) guard(); });   // زر الرجوع بعد الخروج
})();
