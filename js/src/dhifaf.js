import { $, $$, on, esc, say, views, press } from './lib.js';
import { stage, THREE, mat, mesh, slab, paint } from './stage.js';

const T = {
  en: { dir: 'ltr', pay: 'Pay the marina', step: ['Boat', 'Dates', 'Payment'], amount: 'Amount', hint: 'You will see the total before you pay', next: 'Continue', back: 'Back', cur: 'TND 248.500', name: 'Account holder', who: 'Yasmine Ben Amor',
    tabs: ['Arrivals', 'Departures'], tabText: ['Three boats arrive today', 'One boat leaves at 16:30'], alert: 'Strong wind tonight', alertT: 'Gusts of 45 km/h from 21:00. Check your lines.', tide: 'Berth length', unit: 'm', month: 'March 2027', days: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], led: ['Item', 'Cost'], items: [['Berth, 4 nights', '196.000'], ['Water and power', '52.500']], phone: 'Phone', titles: ['Buttons', 'Mixed input', 'Progress', 'Tabs', 'Message', 'Slider', 'Date picker', 'Table'] },
  ar: { dir: 'rtl', pay: 'دفع رسوم المرسى', step: ['القارب', 'التواريخ', 'الدفع'], amount: 'المبلغ', hint: 'سترى المجموع قبل أن تدفع', next: 'متابعة', back: 'رجوع', cur: '248.500 د.ت', name: 'صاحب الحساب', who: 'ياسمين بن عمر',
    tabs: ['الوصول', 'المغادرة'], tabText: ['تصل ثلاثة قوارب اليوم', 'يغادر قارب واحد عند 16:30'], alert: 'رياح قوية الليلة', alertT: 'هبّات بسرعة 45 كم/س ابتداءً من 21:00. تحقّق من الحبال.', tide: 'طول الرصيف', unit: 'م', month: 'مارس 2027', days: ['ن', 'ث', 'ر', 'خ', 'ج', 'س', 'ح'], led: ['البند', 'التكلفة'], items: [['الرصيف، 4 ليالٍ', '196.000'], ['الماء والكهرباء', '52.500']], phone: 'الهاتف', titles: ['الأزرار', 'حقل مختلط', 'التقدّم', 'الألسنة', 'رسالة', 'المنزلق', 'اختيار التاريخ', 'الجدول'] }
};
let num = 'latn';
const N = s => num === 'latn' ? String(s) : String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/(?<=[٠-٩])\.(?=[٠-٩])/g, '٫');
const loc = (s, l) => l === 'ar' ? N(s) : s;
const arrow = '<svg class="turn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg>';
const P = {
  button: (t, l) => `<div class="row2"><button class="btn">${t.next}${arrow}</button><button class="btn ghost">${t.back}</button></div>`,
  input: (t, l) => `<div class="field"><label for="ph-${l}">${t.phone}</label><input id="ph-${l}" dir="ltr" style="text-align:${l === 'ar' ? 'right' : 'left'}" value="+216 72 555 018" inputmode="tel"></div>`,
  steps: (t, l, at = 1) => `<ol class="steps">${t.step.map((s, i) => `<li class="${i <= at ? 'on' : ''}" ${i === at ? 'aria-current="step"' : ''}>${s}</li>`).join('')}</ol>`,
  tabs: (t, l) => `<div><div class="tabs" role="tablist">${t.tabs.map((s, i) => `<button role="tab" data-tab="${i}" data-l="${l}" aria-selected="${!i}">${s}</button>`).join('')}</div><p style="padding-top:14px" data-tabtext="${l}">${t.tabText[0]}</p></div>`,
  alert: (t, l) => `<div class="alert"><svg viewBox="0 0 24 24" width="30" fill="none" stroke="#8a2a1a" stroke-width="2.4" aria-hidden="true" class="turn"><path d="M2 8h12a3 3 0 1 0-3-3M2 13h17a3 3 0 1 1-3 3M2 18h8"/></svg><p><b>${t.alert}</b><br>${loc(t.alertT, l)}</p></div>`,
  slider: (t, l) => `<div class="slide"><label for="sl-${l}">${t.tide}</label><input id="sl-${l}" data-slide="${l}" type="range" min="6" max="30" value="14"><div><span>${loc('6', l)} ${t.unit}</span><b data-slidev="${l}">${loc('14', l)} ${t.unit}</b><span>${loc('30', l)} ${t.unit}</span></div></div>`,
  date: (t, l) => `<div><p style="font-weight:600;margin-bottom:8px">${loc(t.month, l)}</p><div class="cal">${t.days.map(d => `<b>${d}</b>`).join('')}${Array.from({ length: 28 }, (_, i) => `<button data-day="${i + 1}" aria-pressed="${i + 1 === 9}">${loc(i + 1, l)}</button>`).join('')}</div></div>`,
  table: (t, l) => `<table class="led"><thead><tr>${t.led.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${t.items.map(r => `<tr><td>${loc(r[0], l)}</td><td>${loc(r[1], l)}</td></tr>`).join('')}</tbody></table>`
};
const demo = l => { const t = T[l]; return `<div class="card"><h3>${t.pay}</h3>${P.steps(t, l, 2)}<div class="field"><label for="am-${l}">${t.amount}</label><div class="in"><input id="am-${l}" value="${loc('248.500', l)}" inputmode="decimal"><b>${l === 'ar' ? 'د.ت' : 'TND'}</b></div><p class="hint">${t.hint}</p></div>${P.button(t, l)}</div>`; };
function draw() {
  for (const l of ['en', 'ar']) $(`[data-demo=${l}]`).innerHTML = demo(l);
  $('#rows').innerHTML = Object.keys(P).map((k, i) => `<div class="part">${['en', 'ar'].map(l => `<div class="side ${l === 'en' ? 'l' : 'r'}" lang="${l}" dir="${T[l].dir}"><h2>${T[l].titles[i]}</h2><div class="card">${P[k](T[l], l)}</div></div>`).join('')}</div>`).join('');
}
on('click', '[data-num]', b => { num = b.dataset.num; press(b, '[data-num]'); draw(); });
on('click', '[data-size]', b => { document.documentElement.style.setProperty('--z', b.dataset.size); press(b, '[data-size]'); });
on('click', '[data-tab]', b => { $$(`[data-tab][data-l=${b.dataset.l}]`).forEach(x => x.setAttribute('aria-selected', x === b)); $(`[data-tabtext=${b.dataset.l}]`).textContent = loc(T[b.dataset.l].tabText[b.dataset.tab], b.dataset.l); });
on('input', '[data-slide]', e => { for (const l of ['en', 'ar']) { $(`[data-slide=${l}]`).value = e.value; $(`[data-slidev=${l}]`).textContent = `${loc(e.value, l)} ${T[l].unit}`; } });
on('click', '[data-day]', b => $$('[data-day]').forEach(x => x.setAttribute('aria-pressed', x.dataset.day === b.dataset.day)));

// Mirror rules
const rules = [
  ['Back', 1, 'M20 12H5M11 5l-7 7 7 7', 'Back points to where reading began, so it changes sides.'],
  ['List', 1, 'M4 6h2M4 12h2M4 18h2M10 6h10M10 12h10M10 18h7', 'Bullets sit where each line starts.'],
  ['Send', 1, 'M3 4l18 8-18 8 4-8zM7 12h8', 'The message travels forward, along the reading line.'],
  ['Volume', 1, 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6a8 8 0 0 1 0 12', 'The sound leaves toward the end of the line.'],
  ['Chart', 1, 'M4 4v16h16M7 15l4-4 3 2 5-6', 'Time on a chart follows the reading direction.'],
  ['Search', 0, 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12M14.5 14.5L20 20', 'It is an object held in the right hand. It stays.'],
  ['Clock', 0, 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l4 2', 'Clocks turn the same way in every country.'],
  ['Play', 0, 'M7 4l13 8-13 8z', 'It shows the direction of tape, not of text.'],
  ['Tick', 0, 'M4 13l5 5L20 6', 'The tick is a sign, not a direction.'],
  ['Phone number', 0, 'M6 3h12v18H6zM9 7h1M12 7h1M15 7h.5M9 11h1M12 11h1M15 11h.5M9 15h1M12 15h1M15 15h.5', 'Digits always run from left to right, in Arabic too.']];
let sel = 0, crossed = false; const tiles = [];
const s = stage($('#tiles'), { pos: [0, 2.6, 15.5], target: [0, -.1, 0], fov: 27, shadow: 9, sun: [-5, 9, 9], sunI: 1.9, minPolar: 1, maxPolar: 1.6, minAz: -.5, maxAz: .5, narrow: 1.9, label: 'Ten icon tiles. Tiles that follow reading direction turn over, the others stay' });
if (s) {
  const face = (d, flip, bg, fg) => paint(256, 256, (c, w) => { c.fillStyle = bg; c.fillRect(0, 0, w, w); c.translate(flip ? 208 : 48, 48); c.scale(flip ? -6.7 : 6.7, 6.7); c.strokeStyle = fg; c.lineWidth = 2.3; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(d)); });
  const lime = mat('#f3f1e7', .75), ox = mat('#b5432c', .7), geo = slab(1.7, 1.7, .3, .12, .05), pl = new THREE.PlaneGeometry(1.5, 1.5);
  rules.forEach(([n, flips, d], i) => {
    const g = new THREE.Group(), k = i % 5, sg = i < 5 ? -1 : 1; g.userData = { i };
    // Wide screens: turning icons on the left shore, steady ones on the right. Narrow: one above the other.
    const place = () => innerWidth > 1000 ? g.position.set(sg * (k < 3 ? 2.35 + k * 2.15 : 3.4 + (k - 3) * 2.15), k < 3 ? 1.12 : -1.12, g.position.z) : g.position.set((k - 2) * 2.15, -sg * 1.12, g.position.z);
    place(); addEventListener('resize', () => { place(); s.draw(); });
    mesh(geo, lime, 0, 0, 0, g);
    mesh(pl, new THREE.MeshStandardMaterial({ map: face(d, 0, '#f3f1e7', '#231512'), roughness: .8 }), 0, 0, .156, g, false);
    if (flips) { const back = mesh(slab(1.7, 1.7, .04, .12, .015), ox, 0, 0, -.16, g); const p = mesh(pl, new THREE.MeshStandardMaterial({ map: face(d, 1, '#b5432c', '#f3f1e7'), roughness: .8 }), 0, 0, -.186, g, false); p.rotation.y = Math.PI; }
    s.scene.add(g); tiles.push(g);
  });
  const sh = mesh(new THREE.PlaneGeometry(60, 30), new THREE.ShadowMaterial({ color: '#231512', opacity: .22 }), 0, 0, -1.6, s.scene, false);
  s.pick(tiles, h => { let o = h.object; while (o.userData.i === undefined) o = o.parent; choose(o.userData.i); });
}
function choose(i) {
  sel = i; const [n, f, , why] = rules[i]; $('#rule').innerHTML = `<h2>${n}: ${f ? 'turns' : 'stays'}</h2><p>${why}</p>`;
  $('#rules').innerHTML = rules.map((r, k) => `<li><button data-rule="${k}" aria-pressed="${k === i}">${r[0]}</button></li>`).join('');
  tiles.forEach((g, k) => { const a = g.position.z, b = k === i ? .9 : 0; if (a !== b) s.ease(350, q => g.position.z = a + (b - a) * q); });
}
on('click', '[data-rule]', b => { const i = +b.dataset.rule; choose(i); $(`[data-rule="${i}"]`).focus(); });
$('#cross').addEventListener('click', e => {
  crossed = !crossed; e.target.setAttribute('aria-pressed', crossed); e.target.textContent = crossed ? 'Return to the Latin shore' : 'Cross to the Arabic shore'; say(crossed ? 'Five icons turned, five stayed' : 'All icons face the Latin shore');
  tiles.forEach((g, i) => { if (!rules[i][1]) return; const a = g.rotation.y, b = crossed ? Math.PI : 0; setTimeout(() => s.ease(800, k => g.rotation.y = a + (b - a) * k), i * 90); });
});

// Mixed text
const samples = ['اتصل بالرقم +216 72 555 018 قبل الساعة 17:00.', 'تم دفع الفاتورة INV-2027/034 (Marina Azur) بنجاح!', 'افتح تطبيق Harbour Pro ثم اختر Wi-Fi 6.'];
$('#samples').innerHTML = samples.map((x, i) => `<button data-sample="${i}">${['Phone number', 'Invoice', 'Product name'][i]}</button>`).join('');
on('click', '[data-sample]', b => { $('#txt').value = samples[b.dataset.sample]; mixed(); });
const RUN = /[+(]?[A-Za-z0-9][A-Za-z0-9+\-/.:()]*(?: (?=[A-Za-z0-9])[A-Za-z0-9+\-/.:()]*)*/g;
function mixed() {
  const t = $('#txt').value; let i = 0; const parts = [];
  for (const m of t.matchAll(RUN)) { let x = m[0], cut = x.match(/[.:]+$/); if (cut) x = x.slice(0, -cut[0].length); if (x[0] === '(' !== x.endsWith(')')) x[0] === '(' ? x = x.slice(1) : x = x.slice(0, -1); const at = t.indexOf(x, m.index); if (at > i) parts.push([0, t.slice(i, at)]); parts.push([1, x]); i = at + x.length; }
  if (i < t.length) parts.push([0, t.slice(i)]);
  const ar = /[\u0600-\u06ff]/.test(t);
  $('#raw').dir = 'ltr'; $('#raw').textContent = t;
  $('#rawNote').textContent = ar ? 'The page direction is forced on the sentence. Punctuation jumps to the wrong end and the pieces change order.' : 'Add some Arabic to see the problem.';
  $('#safe').dir = ar ? 'rtl' : 'ltr'; $('#safe').innerHTML = parts.map(([k, x]) => k ? `<bdi dir="ltr">${esc(x)}</bdi>` : esc(x)).join('');
  $('#runs').style.direction = ar ? 'rtl' : 'ltr'; $('#runs').innerHTML = parts.filter(p => p[1].trim()).map(([k, x]) => `<li class="${k ? 'iso' : ''}"><span dir="auto">${esc(x.trim())}</span><small>${k ? 'kept as one piece' : 'sentence'}</small></li>`).join('');
}
$('#txt').value = samples[1]; $('#txt').addEventListener('input', mixed);

// Harbour permit
const A = {
  ar: { dir: 'rtl', h: ['ما نوع قاربك؟', 'متى ستصل؟', 'راجع ثم أرسل'], boats: ['قارب صيد', 'قارب شراعي', 'زورق آلي'], d: 'تاريخ الوصول', reg: 'رقم التسجيل', go: 'متابعة', send: 'إرسال الطلب', back: 'رجوع', sum: ['القارب', 'الوصول', 'التسجيل', 'الرسوم'], done: 'تم استلام طلبك', doneT: 'سنرسل الإجابة خلال يومين.', again: 'طلب جديد', cur: n => n + ' د.ت', loc: 'ar-TN-u-nu-latn' },
  fr: { dir: 'ltr', h: ['Quel est votre bateau ?', 'Quand arrivez-vous ?', 'Vérifiez, puis envoyez'], boats: ['Bateau de pêche', 'Voilier', 'Bateau à moteur'], d: 'Date d’arrivée', reg: 'Numéro d’immatriculation', go: 'Continuer', send: 'Envoyer la demande', back: 'Retour', sum: ['Bateau', 'Arrivée', 'Immatriculation', 'Frais'], done: 'Demande reçue', doneT: 'Nous répondons sous deux jours.', again: 'Nouvelle demande', cur: n => n + ' TND', loc: 'fr-FR' },
  en: { dir: 'ltr', h: ['What kind of boat is it?', 'When do you arrive?', 'Check, then send'], boats: ['Fishing boat', 'Sailing boat', 'Motor boat'], d: 'Arrival date', reg: 'Registration number', go: 'Continue', send: 'Send request', back: 'Back', sum: ['Boat', 'Arrival', 'Registration', 'Fee'], done: 'Request received', doneT: 'We reply within two days.', again: 'New request', cur: n => 'TND ' + n, loc: 'en-GB' }
};
const fee = ['18.000', '32.500', '45.000']; let lang = 'ar', st = 0, boat = 1, date = '2027-03-09', reg = 'NB 4471 TN';
function app(focus) {
  const a = A[lang], el = $('#app'); el.lang = lang; el.dir = a.dir;
  const nice = new Intl.DateTimeFormat(a.loc, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(date + 'T12:00'));
  el.innerHTML = st === 3 ? `<h3 tabindex="-1">${a.done}</h3><p>${a.doneT}</p><p style="font-weight:500"><bdi dir="ltr">HP-2027-0318</bdi></p><div class="foot"><button class="btn" data-go="0">${a.again}</button></div>` :
    `<ol class="steps" aria-label="${st + 1} / 3">${[0, 1, 2].map(i => `<li class="${i <= st ? 'on' : ''}" ${i === st ? 'aria-current="step"' : ''}>${i + 1}</li>`).join('')}</ol><h3 tabindex="-1">${a.h[st]}</h3>` +
    (st === 0 ? `<div class="pick" role="radiogroup">${a.boats.map((b, i) => `<label><input type="radio" name="boat" value="${i}" ${i === boat ? 'checked' : ''}><span>${b}</span><span>${a.cur(fee[i])}</span></label>`).join('')}</div>`
      : st === 1 ? `<div class="field"><label for="dt">${a.d}</label><input id="dt" type="date" value="${date}"></div><div class="field"><label for="rg">${a.reg}</label><input id="rg" dir="ltr" style="text-align:${a.dir === 'rtl' ? 'right' : 'left'}" value="${esc(reg)}"></div>`
        : `<table class="led"><tbody>${[a.boats[boat], nice, `<bdi dir="ltr">${esc(reg)}</bdi>`, a.cur(fee[boat])].map((v, i) => `<tr><th scope="row">${a.sum[i]}</th><td>${v}</td></tr>`).join('')}</tbody></table>`) +
    `<div class="foot">${st ? `<button class="btn ghost" data-go="${st - 1}">${a.back}</button>` : ''}<button class="btn" data-go="${st + 1}">${st === 2 ? a.send : a.go}${st === 2 ? '' : arrow}</button></div>`;
  $('#facts').innerHTML = [['Reading direction', a.dir === 'rtl' ? 'Right to left' : 'Left to right'], ['Layouts drawn again', 'None'], ['Answers lost when switching', 'None']].map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('');
  if (focus) $('h3', el).focus();
}
on('click', '[data-go]', b => { st = +b.dataset.go; app(true); });
on('change', '[name=boat]', i => boat = +i.value); on('input', '#dt', i => date = i.value || date); on('input', '#rg', i => reg = i.value);
on('click', '[data-lang]', b => { lang = b.dataset.lang; press(b, '[data-lang]'); app(); });
draw(); choose(0); mixed(); app(); views();
