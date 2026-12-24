/* ============================================================
   قائمة ألعاب فريق بادر — مكان واحد للتحكم
   لإيقاف لعبة مؤقتًا بدون حذف كودها: غيّر  on: true  إلى  on: false
   ستختفي من الصفحة الرئيسية، ومن يفتح رابطها مباشرة تظهر له رسالة «غير متاحة حاليًا».
   ============================================================ */
window.BADIR_GAMES = [
  { id:'huroof', on:true,  name:'حروف مع بادر', icon:'ب', grad:'linear-gradient(135deg,#a78bfa,#e879f9)', desc:'تحدّي الحروف · لوح خلية النحل · من يربط خطّه أولًا يفوز' },
  { id:'wbas',   on:true,  name:'بادر فيود',    icon:'✦', grad:'linear-gradient(135deg,#ffe08a,#f4a52b)', desc:'الإجابات الأشهر · أسئلة شرعية وتاريخية · 6 أو 8 أو 10 إجابات' },
  { id:'board',  on:true,  name:'بنك الأسئلة',  icon:'▦', grad:'linear-gradient(135deg,#3fb6a8,#7a6ff0)', desc:'تصنيفات وأسئلة من 100 إلى 1000 نقطة · 2 إلى 6 فرق · مضاعفة وحرمان' },
  { id:'whoami', on:true,  name:'من أنا',       icon:'؟', grad:'linear-gradient(135deg,#f472b6,#7a6ff0)', desc:'تلميحات تتكشّف واحدًا بعد الآخر · كلما خمّنت أبكر ربحت أكثر' },
  { id:'duel',   on:true,  name:'وجهًا لوجه',   icon:'⏱', grad:'linear-gradient(135deg,#5aa2ff,#f0616d)', desc:'متسابقان وعدّادان وصورة · سمِّ ما تراه قبل أن ينتهي وقتك · 6 تصنيفات تعليمية', isNew:true },
];

/* حماية صفحة اللعبة نفسها إذا كانت موقوفة */
(function(){
  var seg = location.pathname.replace(/\/+$/,'').split('/').pop();
  var g = (window.BADIR_GAMES || []).find(function(x){ return x.id === seg; });
  if (!g || g.on) return;
  function block(){
    var d = document.createElement('div');
    d.setAttribute('style','position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;padding:20px;background:var(--bg,#eef0f8);font-family:Cairo,system-ui,sans-serif;direction:rtl;text-align:center;color:var(--ink,#1f2140)');
    d.innerHTML = '<div><div style="font-size:56px">🛠️</div><h2 style="margin:8px 0;font-weight:900">«' + g.name + '» غير متاحة حاليًا</h2>' +
                  '<p style="color:var(--muted,#666a8a);font-weight:700">أوقفها المشرف مؤقتًا</p>' +
                  '<a href="../" style="display:inline-block;margin-top:14px;padding:10px 20px;border-radius:14px;background:var(--accent1,#6f63e6);color:#fff;text-decoration:none;font-weight:800">العودة للصفحة الرئيسية</a></div>';
    document.body.appendChild(d);
  }
  if (document.body) block(); else document.addEventListener('DOMContentLoaded', block);
})();
