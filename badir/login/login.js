const $ = id => document.getElementById(id), A = window.BADIR_AUTH;
A.check().then(ok => { if (ok) location.replace(A.next()); });   // مسجّل من قبل

$('show').onclick = () => {
  const hidden = $('password').type === 'password';
  $('password').type = hidden ? 'text' : 'password';
  $('show').textContent = hidden ? 'إخفاء' : 'إظهار';
};

$('form').addEventListener('submit', async e => {
  e.preventDefault();
  $('password').type = 'password'; $('show').textContent = 'إظهار';   // ليعرض المتصفح حفظها
  $('err').textContent = ''; $('go').disabled = true; $('go').textContent = 'جارٍ التحقق…';
  let ok = false, msg = 'اسم المستخدم أو كلمة المرور غير صحيحة';
  try { ok = await A.login($('username').value, $('password').value, $('remember').checked); }
  catch(err){ msg = 'تعذّر تسجيل الدخول في هذا المتصفح. جرّب متصفحًا آخر أو أوقف التصفح الخاص.'; }
  if (ok) { location.replace(A.next()); return; }
  $('err').textContent = msg; $('go').disabled = false; $('go').textContent = 'دخول'; $('password').select();
});
