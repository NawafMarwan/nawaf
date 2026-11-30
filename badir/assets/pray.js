/* أوقات الصلاة — مدينة الرياض (حساب فلكي محلي بطريقة أم القرى، بلا إنترنت)
   وحدة مشتركة لألعاب فريق بادر: تضيف أيقونة «الوقت المتبقي للصلاة» في الزاوية العلوية اليسرى،
   وتنبيهًا قبل الصلاة بـ 10 دقائق، ونافذة «حان الآن وقت صلاة …» عند دخول الوقت.
   الاستخدام:  <script src="../assets/pray.js"></script>
               BadirPray.onStart(name => …)   // مثلًا: إيقاف المؤقت
               BadirPray.onEnd(() => …)        // عند الضغط على «متابعة» */
(function(){
  'use strict';
  const RIYADH = { lat:24.7136, lng:46.6753, tz:3 };
  const PRAYERS = [['fajr','الفجر'],['dhuhr','الظهر'],['asr','العصر'],['maghrib','المغرب'],['isha','العشاء']];
  const dtr = d => d*Math.PI/180, rtd = r => r*180/Math.PI;
  const fixA = a => (a % 360 + 360) % 360, fixH = h => (h % 24 + 24) % 24;
  const qs = new URLSearchParams(location.search), T0 = performance.now();

  function now(){
    const t = qs.get('now');                                     // للاختبار فقط: ?now=2026-11-28T14:40 (الدقيقة = ثانية)
    if (!t) return new Date();
    const [d, hm] = t.split('T'), [Y,M,D] = d.split('-').map(Number), [h,m] = (hm||'0:0').split(':').map(Number);
    return new Date(Date.UTC(Y, M-1, D, h - RIYADH.tz, m) + (performance.now() - T0) * 60);
  }
  function parts(date){ const d = new Date(date.getTime() + RIYADH.tz*3600e3);
    return { Y:d.getUTCFullYear(), M:d.getUTCMonth()+1, D:d.getUTCDate(), h:d.getUTCHours()+d.getUTCMinutes()/60+d.getUTCSeconds()/3600, wd:d.getUTCDay() }; }
  function julian(Y,M,D){ if (M <= 2){ Y -= 1; M += 12; } const A = Math.floor(Y/100), B = 2 - A + Math.floor(A/4);
    return Math.floor(365.25*(Y+4716)) + Math.floor(30.6001*(M+1)) + D + B - 1524.5; }
  function sun(jd){ const D = jd - 2451545.0, g = fixA(357.529 + 0.98560028*D), q = fixA(280.459 + 0.98564736*D);
    const L = fixA(q + 1.915*Math.sin(dtr(g)) + 0.020*Math.sin(dtr(2*g))), e = 23.439 - 0.00000036*D;
    const RA = rtd(Math.atan2(Math.cos(dtr(e))*Math.sin(dtr(L)), Math.cos(dtr(L))))/15;
    return { decl: rtd(Math.asin(Math.sin(dtr(e))*Math.sin(dtr(L)))), eqt: q/15 - fixH(RA) }; }
  function times(Y,M,D){
    const { lat, lng, tz } = RIYADH, jd0 = julian(Y,M,D) - lng/(15*24), at = t => sun(jd0 + t/24), noon = t => fixH(12 - at(t).eqt);
    const ang = (a, t, ccw) => { const { decl } = at(t), n = noon(t);
      const x = (-Math.sin(dtr(a)) - Math.sin(dtr(decl))*Math.sin(dtr(lat))) / (Math.cos(dtr(decl))*Math.cos(dtr(lat)));
      const T = rtd(Math.acos(Math.max(-1, Math.min(1, x))))/15; return n + (ccw ? -T : T); };
    const asr = t => { const { decl } = at(t); return ang(-rtd(Math.atan(1/(1 + Math.tan(dtr(Math.abs(lat - decl)))))), t, false); };
    let tt = { fajr:5, sunrise:6, dhuhr:12, asr:13, maghrib:18 };
    for (let i=0;i<2;i++) tt = { fajr:ang(18.5, tt.fajr, true), sunrise:ang(0.833, tt.sunrise, true), dhuhr:noon(tt.dhuhr), asr:asr(tt.asr), maghrib:ang(0.833, tt.maghrib, false) };
    const out = {}; for (const k in tt) out[k] = tt[k] + tz - lng/15;
    let ramadan = false;
    try { ramadan = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month:'numeric', timeZone:'UTC' }).format(new Date(Date.UTC(Y,M-1,D,12))) === '9'; } catch(e){}
    out.isha = out.maghrib + (ramadan ? 2 : 1.5);                 // أم القرى: العشاء بعد المغرب بـ 90 دقيقة (120 في رمضان)
    for (const k in out) out[k] = Math.round(out[k]*60)/60;
    return out;
  }
  function fmt12(h){ h = fixH(h); let H = Math.floor(h), m = Math.round((h - H)*60); if (m === 60){ H++; m = 0; }
    return `${(H % 12) || 12}:${String(m).padStart(2,'0')} ${H < 12 ? 'ص' : 'م'}`; }
  function left(mins){ mins = Math.max(0, Math.round(mins)); if (mins < 60) return `${mins} د`; const h = Math.floor(mins/60), m = mins % 60; return `${h}:${String(m).padStart(2,'0')} س`; }

  /* الواجهة */
  const css = `
  .bp-chip{position:fixed;top:12px;left:14px;z-index:26;display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:14px;
    font:800 clamp(13px,1.9vh,15px)/1.3 inherit;font-family:inherit;color:var(--ink,#f5f2ff);background:var(--glass,rgba(255,255,255,.09));border:1px solid var(--line,rgba(255,255,255,.14));
    backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);white-space:nowrap;direction:rtl}
  .bp-chip small{font-weight:700;opacity:.75}
  .bp-chip b{font-weight:900}
  @media (max-width:600px){.bp-chip{padding:7px 10px;font-size:13px}.bp-chip small{display:none}}
  .bp-chip.soon{background:rgba(155,140,242,.22);border-color:rgba(155,140,242,.6)}
  .bp-toast{position:fixed;top:14px;left:50%;transform:translateX(-50%);width:max-content;z-index:41;display:none;align-items:center;gap:10px;padding:10px 16px;border-radius:16px;font-family:inherit;font-weight:800;line-height:1.5;
    color:var(--ink,#f5f2ff);background:var(--modal,rgba(40,26,90,.96));border:1px solid rgba(155,140,242,.5);box-shadow:var(--shadow,0 14px 40px rgba(0,0,0,.45));max-width:calc(100% - 28px);direction:rtl}
  .bp-toast.on{display:flex;animation:bpfade .3s ease}
  .bp-toast button{font:inherit;font-size:18px;color:var(--muted,#b9b0dd);background:none;border:0;cursor:pointer}
  .bp-modal{position:fixed;inset:0;z-index:42;display:none;align-items:center;justify-content:center;padding:16px;background:var(--overlay,rgba(10,6,30,.7));backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);direction:rtl}
  .bp-modal.on{display:flex;animation:bpfade .25s ease}
  .bp-card{width:min(520px,100%);text-align:center;padding:26px 24px;border-radius:26px;font-family:inherit;color:var(--ink,#f5f2ff);background:var(--modal,#25264a);border:1px solid var(--line,rgba(255,255,255,.14));box-shadow:var(--shadow,0 30px 90px rgba(0,0,0,.6))}
  .bp-ic{font-size:60px;line-height:1;animation:bppulse 1.6s ease-in-out infinite}
  .bp-card h2{font-size:22px;font-weight:800;color:var(--muted,#b9b0dd);margin:6px 0 0}
  .bp-name{font-size:clamp(34px,7vh,54px);font-weight:900;line-height:1.5;margin:4px 0;background:var(--logo-grad,linear-gradient(100deg,#fff,#f5d0fe 50%,#fff));-webkit-background-clip:text;background-clip:text;color:transparent}
  .bp-card p{color:var(--muted,#b9b0dd);font-weight:600;margin:0}
  .bp-card button{margin-top:18px;width:100%;padding:12px;border-radius:16px;border:0;cursor:pointer;font:800 17px inherit;font-family:inherit;color:var(--accent-ink,#1a0d33);background:linear-gradient(135deg,var(--accent1,#a78bfa),var(--accent2,#e879f9))}
  @keyframes bpfade{from{opacity:0}} @keyframes bppulse{50%{transform:scale(1.1)}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const chip = document.createElement('div'); chip.className = 'bp-chip'; chip.title = 'الوقت المتبقي للصلاة — حسب توقيت مدينة الرياض';
  const toast = document.createElement('div'); toast.className = 'bp-toast'; toast.innerHTML = '<span></span><button aria-label="إغلاق">×</button>';
  const modal = document.createElement('div'); modal.className = 'bp-modal';
  modal.innerHTML = '<div class="bp-card"><div class="bp-ic">🕌</div><h2>حان الآن وقت صلاة</h2><div class="bp-name"></div><p></p><button>متابعة</button></div>';
  function mount(){ document.body.append(chip, toast, modal); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  const S = { day:'', t:null, done:new Set(), soon:new Set(), cur:null, start:[], end:[] };
  function beep(f, d){ try { const a = S.ac || (S.ac = new (window.AudioContext || window.webkitAudioContext)()); const o = a.createOscillator(), g = a.createGain();
    o.frequency.value = f; g.gain.setValueAtTime(.0001, a.currentTime); g.gain.exponentialRampToValueAtTime(.18, a.currentTime+.01); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime+d);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime+d+.02); } catch(e){} }
  function tick(){
    const n = now(), p = parts(n), key = `${p.Y}-${p.M}-${p.D}`;
    if (S.day !== key){ S.day = key; S.t = times(p.Y, p.M, p.D); S.done.clear(); S.soon.clear();
      for (const [k] of PRAYERS) if (p.h > S.t[k] + 10/60) S.done.add(k); }
    const T = S.t, label = k => (k === 'dhuhr' && p.wd === 5) ? 'الجمعة' : PRAYERS.find(x => x[0] === k)[1];
    const next = PRAYERS.find(([k]) => T[k] > p.h);
    if (next){ const mins = (T[next[0]] - p.h)*60;
      chip.innerHTML = `🕌 ${label(next[0])} <small>بعد</small> <b>${left(mins)}</b>`; chip.title = `صلاة ${label(next[0])} ${fmt12(T[next[0]])} — توقيت الرياض`;
      chip.classList.toggle('soon', mins <= 10);
    } else { const q = parts(new Date(n.getTime() + 86400e3)), t2 = times(q.Y, q.M, q.D), mins = (24 - p.h + t2.fajr)*60;
      chip.innerHTML = `🕌 الفجر <small>بعد</small> <b>${left(mins)}</b>`; chip.title = `صلاة الفجر ${fmt12(t2.fajr)} — توقيت الرياض`; chip.classList.remove('soon'); }
    document.documentElement.style.setProperty('--bp-w', chip.offsetWidth + 'px');   // لتفسح الألعاب مكانًا بجانبها
    for (const [k] of PRAYERS){
      const diff = (T[k] - p.h)*60;
      if (diff <= 10 && diff > .5 && !S.soon.has(k) && !S.done.has(k)){ S.soon.add(k);
        toast.firstChild.textContent = `⏳ صلاة ${label(k)} بعد ${Math.ceil(diff)} دقائق (${fmt12(T[k])}) — الرياض`; toast.classList.add('on');
        clearTimeout(S.tt); S.tt = setTimeout(() => toast.classList.remove('on'), 60000); }
      if (diff <= 0 && diff > -10 && !S.done.has(k)){ S.done.add(k); fire(label(k), T[k]); }
    }
  }
  function fire(name, h){
    toast.classList.remove('on'); S.cur = name;
    modal.querySelector('.bp-name').textContent = name;
    modal.querySelector('p').textContent = `حسب توقيت مدينة الرياض · ${fmt12(h)}`;
    modal.classList.add('on'); beep(660,.25); setTimeout(() => beep(880,.3), 260); setTimeout(() => beep(990,.45), 560);
    S.start.forEach(f => { try { f(name); } catch(e){} });
  }
  toast.querySelector('button').onclick = () => toast.classList.remove('on');
  modal.querySelector('button').onclick = () => { modal.classList.remove('on'); S.cur = null; S.end.forEach(f => { try { f(); } catch(e){} }); };
  window.BadirPray = { onStart: f => S.start.push(f), onEnd: f => S.end.push(f), current: () => S.cur, times, fmt12 };
  tick(); setInterval(tick, qs.get('now') ? 500 : 15000);
})();
