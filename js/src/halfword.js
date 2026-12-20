import { $, $$, on, say, views, press, download } from './lib.js';
import { stage, THREE, mesh, box, cyl } from './stage.js';

// Cut paper pictures, 100 by 100
const K = '#131b3a', L = '#f7e94a', O = '#e64f34', G = '#2b8f60', B = '#6f80e0', W = '#e9e6d6', S = '#d9905f', N = '#8a4b32', A = '#9fd6e8';
const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, r = (x, y, w, h, f, q = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"/>`, p = (d, f) => `<path d="${d}" fill="${f}"/>`, l = (d, f, w = 5) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const man = (h, b) => c(50, 32, 17, S) + p(`M33 30c0-26 34-26 34 0-8-6-24-8-34 0Z`, h) + p('M18 92c0-50 64-50 64 0Z', b);
const ART = {
  tea: l('M72 46c20-4 20 24-2 22', O, 7) + p('M20 36h54c0 34-10 46-27 46S20 70 20 36Z', O) + p('M24 40h46l-1 8H25Z', N) + r(12, 84, 70, 7, K) + l('M38 26c-6-8 6-10 0-18M54 26c-6-8 6-10 0-18', B, 4),
  water: p('M26 14h48l-7 74H33Z', W) + p('M29 40h42l-4 48H33Z', A) + p('M33 40h8l3 48h-7Z', '#d6f0f7'),
  bread: p('M12 44c-8-28 84-28 76 0-2 6-6 8-6 8v34H18V52s-5-2-6-8Z', N) + p('M20 44c-4-18 64-18 60 0-2 4-6 6-6 6v29H26V50s-5-2-6-6Z', '#f0c98d'),
  soup: p('M8 46h84c0 30-16 44-42 44S8 76 8 46Z', B) + `<ellipse cx="50" cy="46" rx="42" ry="11" fill="${O}"/>` + c(38, 45, 5, G) + c(56, 48, 5, L) + l('M70 42 88 12', K, 6),
  coffee: l('M70 44c18-2 18 24-2 22', K, 6) + r(22, 34, 50, 50, K, 8) + r(28, 40, 38, 8, N) + l('M47 26c-6-8 6-10 0-18', O, 4),
  pills: r(26, 30, 48, 60, O, 8) + r(22, 14, 56, 18, K, 5) + r(26, 46, 48, 26, W, 0) + p('M46 49h8v7h7v7h-7v7h-8v-7h-7v-7h7Z', O),
  tv: r(8, 18, 84, 56, K, 6) + r(14, 24, 72, 44, A, 2) + p('M14 68l22-26 16 16 12-10 22 20Z', G) + c(70, 36, 7, L) + r(34, 80, 32, 7, K),
  radio: l('M30 34 66 10', K, 4) + r(10, 34, 80, 50, O, 8) + c(34, 59, 16, K) + c(34, 59, 8, O) + r(58, 44, 24, 9, L) + c(63, 68, 5, W) + c(77, 68, 5, W),
  window: r(14, 10, 72, 80, N, 2) + r(21, 17, 26, 66, A, 0) + p('M54 17h25v66H54l14-8V25Z', '#d6f0f7') + c(34, 34, 8, L),
  blanket: r(14, 30, 72, 56, O, 8) + r(14, 44, 72, 8, L, 0) + r(14, 64, 72, 8, L, 0) + p('M14 30h72c0-20-72-20-72 0Z', '#b93a24'),
  paper: p('M14 16h60v72H14Z', W) + p('M74 30h12v50c0 10-12 10-12 0Z', '#c9c5b0') + r(22, 24, 44, 10, K, 0) + r(22, 42, 20, 20, B, 0) + l('M48 44h18M48 52h18M48 60h18M22 72h44M22 80h30', K, 3),
  glasses: c(28, 54, 19, K) + c(72, 54, 19, K) + c(28, 54, 12, A) + c(72, 54, 12, A) + l('M46 50c2-4 6-4 8 0M10 48 4 34M90 48l6-14', K, 6),
  bed: r(6, 22, 9, 64, N) + r(6, 56, 88, 18, N) + r(86, 50, 9, 36, N) + r(17, 40, 26, 18, W, 7) + p('M42 42h40c8 0 8 16 4 16H42Z', B),
  slippers: p('M10 70c0-18 12-28 26-28 12 0 12 14 12 30H10Z', O) + p('M52 70c0-18 12-28 26-28 12 0 12 14 12 30H52Z', O) + r(8, 70, 42, 9, K, 4) + r(51, 70, 42, 9, K, 4) + c(34, 50, 6, W) + c(76, 50, 6, W),
  lamp: p('M32 14h36l14 36H18Z', L) + r(46, 50, 8, 32, K, 0) + r(30, 82, 40, 8, K, 4),
  jumper: p('M34 16h32l26 18-10 24-12-6v38H30V52l-12 6L8 34Z', G) + p('M40 16h20c0 14-20 14-20 0Z', W) + r(30, 62, 40, 7, L, 0),
  shower: r(16, 12, 8, 78, K, 0) + r(16, 12, 48, 8, K, 0) + p('M46 20h34l8 14H38Z', K) + l('M46 44l-4 14M62 44v14M78 44l4 14M44 68l-3 12M62 68v12M80 68l3 12', B, 5),
  toilet: r(20, 12, 34, 36, W, 4) + p('M16 50h66c0 20-12 28-24 30l2 12H30l2-14c-10-4-16-14-16-28Z', W) + r(14, 46, 70, 9, K, 4) + c(30, 24, 4, B),
  towel: r(8, 16, 84, 7, K) + r(24, 16, 52, 72, B, 2) + r(24, 64, 52, 8, W, 0) + r(24, 76, 52, 4, W, 0),
  brush: p('M8 60 78 26l6 11L14 72Z', G) + p('M62 14l20-8 8 18-20 8Z', W),
  walk: c(56, 16, 11, S) + p('M44 30h18l6 30H42Z', O) + l('M48 60 34 90M60 60l12 14 2 16', K, 9) + l('M46 36 32 54M64 36l14 14', O, 8) + l('M80 48v42', N, 5),
  dog: p('M22 44h46v24H22Z', N) + p('M60 24h16l14 12v10H72l-4 6-8-8Z', N) + p('M62 24l-10 18 10 4Z', K) + r(24, 64, 8, 24, N) + r(58, 64, 8, 24, N) + l('M22 48 8 34', N, 7) + c(76, 33, 2.5, K) + c(89, 38, 3.5, K),
  car: p('M6 54l10-4 12-20h38l16 20 12 4v20H6Z', O) + p('M32 36h15v14H24ZM52 36h11l12 14H52Z', A) + c(28, 74, 11, K) + c(74, 74, 11, K) + c(28, 74, 4, W) + c(74, 74, 4, W),
  flowers: l('M50 50v40M50 74 34 62M50 80l18-14', G, 5) + [[50, 16], [66, 28], [60, 46], [40, 46], [34, 28]].map(q => c(q[0], q[1], 11, O)).join('') + c(50, 33, 9, L),
  daughter: c(50, 36, 25, N) + r(25, 34, 50, 34, N, 8) + c(50, 36, 17, S) + p('M33 32c4-20 30-20 34 0-12 0-22-2-34 0Z', N) + p('M20 94c0-40 60-40 60 0Z', L),
  doctor: man(K, W) + l('M40 58c0 22 20 22 20 0M50 74v8', K, 4) + c(50, 84, 5, O),
  friend: man('#b9b6a8', B) + l('M40 34h8M54 34h8', K, 3),
  phone: r(28, 6, 44, 88, K, 9) + r(33, 16, 34, 62, A, 2) + c(50, 86, 4, W) + p('M50 34l14 14H36Z', O) + r(46, 46, 8, 18, O, 0),
  pain: c(50, 50, 40, O) + l('M26 36l14 6M74 36l-14 6', K, 5) + c(35, 48, 4, K) + c(65, 48, 4, K) + l('M34 74c8-14 24-14 32 0', K, 6),
  cold: c(50, 54, 36, A) + p('M14 46C14-4 86-4 86 46Z', B) + c(50, 10, 8, W) + r(12, 40, 76, 10, W, 5) + c(37, 60, 4, K) + c(63, 60, 4, K) + l('M36 76l7-5 7 5 7-5 7 5', K, 4),
  hot: c(50, 50, 24, L) + l('M50 6v12M50 82v12M6 50h12M82 50h12M19 19l8 8M73 73l8 8M81 19l-8 8M27 73l-8 8', O, 7) + c(42, 46, 3, K) + c(58, 46, 3, K) + l('M42 60h16', K, 4),
  tired: c(46, 56, 34, S) + l('M28 52h12M52 52h12', K, 5) + `<ellipse cx="46" cy="72" rx="7" ry="9" fill="${K}"/>` + l('M70 12h16L70 30h16', B, 6),
  thing: r(14, 34, 72, 54, N, 3) + r(10, 24, 80, 16, O, 3) + r(44, 24, 12, 64, L, 0),
  again: l('M76 34A30 30 0 1 0 80 56', K, 9) + p('M62 36h26V10Z', K), slow: c(62, 48, 26, N) + c(62, 48, 15, S) + p('M8 74h80c4 12-80 14-80 0Z', G) + l('M16 74V52M10 50v-8M22 50v-8', G, 7),
  wait: c(50, 50, 40, W) + l('M50 24v28l18 10', K, 8), home: p('M50 10 94 48H6Z', O) + r(18, 46, 64, 44, W, 0) + r(42, 60, 16, 30, N, 0), chart: r(12, 52, 18, 36, O) + r(40, 30, 18, 58, L) + r(68, 14, 18, 74, G), ear: p('M30 44C28 4 80 4 76 42c-2 20-20 20-22 38-2 14-24 12-24-2Z', S) + l('M42 42c0-20 24-20 22 0-2 10-12 10-12 20', N, 6)
};
const pic = (k, cls = '') => `<svg viewBox="0 0 100 100" class="${cls}" aria-hidden="true">${ART[k]}</svg>`;
// word, sentence, place, kind
const V = [['tea', 'Tea', 'I want a cup of tea', 'kitchen'], ['water', 'Water', 'I want some water', 'kitchen bathroom'], ['bread', 'Bread', 'I want some bread', 'kitchen'], ['soup', 'Soup', 'I want hot soup', 'kitchen'], ['coffee', 'Coffee', 'I want a coffee', 'kitchen'], ['pills', 'Tablets', 'I need my tablets', 'kitchen bathroom'],
  ['tv', 'Television', 'Turn on the television', 'sitting'], ['radio', 'Radio', 'Turn on the radio', 'sitting kitchen'], ['window', 'Window', 'Open the window please', 'sitting bedroom'], ['blanket', 'Blanket', 'I want a blanket', 'sitting bedroom'], ['paper', 'Newspaper', 'Where is my newspaper?', 'sitting'], ['glasses', 'Glasses', 'Where are my glasses?', 'sitting bedroom'],
  ['bed', 'Bed', 'I want to lie down', 'bedroom'], ['slippers', 'Slippers', 'Where are my slippers?', 'bedroom'], ['lamp', 'Lamp', 'Turn on the lamp', 'bedroom sitting'], ['jumper', 'Jumper', 'I want my jumper', 'bedroom'],
  ['shower', 'Shower', 'I want a shower', 'bathroom'], ['toilet', 'Toilet', 'I need the toilet', 'bathroom'], ['towel', 'Towel', 'I need a towel', 'bathroom'], ['brush', 'Toothbrush', 'Where is my toothbrush?', 'bathroom'],
  ['walk', 'Walk', 'I want to go for a walk', 'garden'], ['dog', 'Dog', 'Take the dog out', 'garden'], ['car', 'Car', 'Can we take the car?', 'garden'], ['flowers', 'Flowers', 'Water the flowers', 'garden'],
  ['daughter', 'Daughter', 'I want to talk to my daughter', 'sitting kitchen', 'person'], ['doctor', 'Doctor', 'I need to see the doctor', 'bedroom', 'person'], ['friend', 'Friend', 'I want to see my friend', 'garden sitting', 'person'], ['phone', 'Phone', 'Please help me call', 'sitting'],
  ['pain', 'Pain', 'Something hurts', 'bedroom bathroom', 'feeling'], ['cold', 'Cold', 'I am cold', 'bedroom garden', 'feeling'], ['hot', 'Hot', 'I am too hot', 'kitchen garden', 'feeling'], ['tired', 'Tired', 'I am tired', 'bedroom sitting', 'feeling']].map(v => ({ id: v[0], w: v[1], s: v[2], at: v[3].split(' '), k: v[4] || 'thing' }));
const PLACES = [['kitchen', 'Kitchen'], ['sitting', 'Sitting room'], ['bedroom', 'Bedroom'], ['bathroom', 'Bathroom'], ['garden', 'Outside']];
const clue = { k: '', at: 'kitchen', l: '' }; let page = 0, chosen = V[0];
const list = () => V.filter(v => (!clue.k || v.k === clue.k) && (!clue.at || v.at.includes(clue.at)) && (!clue.l || v.w[0] === clue.l));

$('#kinds').innerHTML = [['thing', 'A thing', 'thing'], ['person', 'A person', 'friend'], ['feeling', 'A feeling', 'pain']].map(k => `<button data-kind="${k[0]}" aria-pressed="false">${pic(k[2])}<span class="lab">${k[1]}</span></button>`).join('');
$('#rooms').innerHTML = PLACES.map(q => `<button data-room="${q[0]}" aria-pressed="false">${q[1]}</button>`).join('');
$('#tabs').innerHTML = [['say', 'Find it', 'home'], ['show', 'Show it', 'ear'], ['phone', 'Phone', 'phone'], ['family', 'Family', 'daughter'], ['week', 'My week', 'chart']].map(t => `<a href="#${t[0]}">${pic(t[2])}<span class="lab">${t[1]}</span></a>`).join('');
function cards() {
  const all = list(); if (page * 4 >= all.length) page = 0; const four = all.slice(page * 4, page * 4 + 4);
  $('#ask').textContent = four.length ? four.length === 1 ? 'Is it this?' : 'Do you mean one of these?' : 'Try a different clue';
  $('#cards').innerHTML = four.map(v => `<button class="pc" data-w="${v.id}">${pic(v.id)}<span class="lab">${v.w}</span></button>`).join('');
  $$('[data-kind]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === clue.k)); $$('[data-room]').forEach(b => b.setAttribute('aria-pressed', b.dataset.room === clue.at));
  $('#letterNow').textContent = clue.l; $('#letterNow').hidden = !clue.l;
  const ok = new Set(V.filter(v => (!clue.k || v.k === clue.k) && (!clue.at || v.at.includes(clue.at))).map(v => v.w[0]));
  $('#abc').innerHTML = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(x => `<button data-letter="${x}" aria-pressed="${x === clue.l}" ${ok.has(x) ? '' : 'disabled'}>${x}</button>`).join('');
  $('#none').disabled = !four.length; lift();
}
const set = (k, v) => { clue[k] = clue[k] === v ? '' : v; page = 0; if (k !== 'l' && !list().length) clue.l = ''; cards(); say(`${list().length} pictures fit`); };
on('click', '[data-kind]', b => set('k', b.dataset.kind)); on('click', '[data-room]', b => set('at', b.dataset.room));
on('click', '[data-letter]', b => { const x = b.dataset.letter; set('l', x); $(`[data-letter=${x}]`)?.focus(); });
$('#none').onclick = () => { page++; cards(); say('Other pictures'); }; $('#clear').onclick = () => { clue.k = clue.at = clue.l = ''; page = 0; cards(); };
on('click', '[data-words]', b => { press(b, '[data-words]'); document.body.classList.toggle('hide', b.dataset.words === '0'); });
on('click', '[data-w]', b => { chosen = V.find(v => v.id === b.dataset.w); show(); location.hash = 'show'; });

const voice = t => { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; u.rate = .85; speechSynthesis.speak(u); };
function show() {
  $('#card').innerHTML = `${pic(chosen.id, 'pic')}<div><h1>${chosen.s}</h1><div class="row"><button class="big" id="speak">Say it out loud</button><button class="big quiet" id="draw">Add a drawing</button><a class="big quiet" href="#say" style="text-decoration:none;display:grid;place-items:center">Not this</a></div><canvas id="pad" width="900" height="420" hidden aria-label="Drawing area"></canvas></div>`;
  $('#speak').onclick = () => voice(chosen.s);
  $('#draw').onclick = () => { const cv = $('#pad'); cv.hidden = !cv.hidden; if (cv.hidden) return; const x = cv.getContext('2d'); x.lineWidth = 11; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = K; let d = 0; const at = e => [e.offsetX * 900 / cv.clientWidth, e.offsetY * 420 / cv.clientHeight]; cv.onpointerdown = e => { d = 1; cv.setPointerCapture(e.pointerId); x.beginPath(); x.moveTo(...at(e)); x.lineTo(...at(e)); x.stroke(); }; cv.onpointermove = e => { if (d) { x.lineTo(...at(e)); x.stroke(); } }; cv.onpointerup = () => d = 0; };
}
const lines = [['wait', 'Hello. I know what I want to say, but words are slow for me. Please wait.'], ['slow', 'Please speak slowly and use short sentences.'], ['again', 'Please say that again.'], ['home', 'My name is Sami Haddad. I live at 18 Mill Lane.'], ['daughter', 'You can also call my daughter. Her number is on my file.']];
$('#lines').innerHTML = lines.map((x, i) => `<button data-line="${i}">${pic(x[0])}<span>${x[1]}</span></button>`).join('');
on('click', '[data-line]', b => { const t = lines[b.dataset.line][1]; $$('[data-line]').forEach(x => x.classList.toggle('now', x === b)); $('#heard').textContent = t; voice(t); });
$('#stop').onclick = () => { window.speechSynthesis?.cancel(); $$('.now').forEach(x => x.classList.remove('now')); $('#heard').textContent = 'Quiet'; };
const coach = [['Finish the sentence for him', 'It is kind, but it takes away his turn. Guessing also adds new words to sort through.', 0], ['Wait ten seconds, then ask: “Is it a drink?”', 'Yes. Silence gives time, and a yes or no question needs no new word.', 1], ['Ask him to try harder', 'Effort is not the problem. The word is there, the road to it is damaged.', 0], ['Show the kettle and the cooker', 'Yes. Two real things are easier than an open question.', 1]];
$('#coach').innerHTML = coach.map((x, i) => `<button data-coach="${i}" aria-expanded="false"><b>${x[0]}</b><em></em></button>`).join('');
on('click', '[data-coach]', b => { const x = coach[b.dataset.coach]; if (b.className) return; b.className = x[2] ? 'yes' : 'no'; b.setAttribute('aria-expanded', true); $('em', b).textContent = x[2] ? 'This helps' : 'Try another way'; b.insertAdjacentHTML('beforeend', `<span>${x[1]}</span>`); say(x[1]); });
const wk = [['A place', 23], ['First letter', 9], ['A feeling', 7], ['A drawing', 4]];
$('#bars').innerHTML = wk.map(w => `<li><span>${w[0]}</span><i style="width:${w[1] / 23 * 100}%"></i><b>${w[1]}</b></li>`).join('');
$('#most').innerHTML = ['tea', 'daughter', 'glasses', 'walk', 'radio', 'tired'].map(k => `<div>${pic(k)}${V.find(v => v.id === k).w}</div>`).join('');
$('#share').onclick = () => download('halfword-week.txt', 'Halfword, one week\n\nClues that worked\n' + wk.map(w => `${w[0]}: ${w[1]}`).join('\n'));

// The house: point at a room
let lift = () => {};
const s = stage($('#house'), { pos: [4.6, 5, 17], target: [1.3, 3, 0], fov: 27, shadow: 8, sun: [4, 5, 12], sunI: 1.5, env: 0, minPolar: .9, maxPolar: 1.5, minAz: -.6, maxAz: .9, narrow: 1.45, tone: THREE.NoToneMapping, label: 'A house with four rooms and a garden. Select a room to give a clue' });
if (s) {
  const m = x => new THREE.MeshLambertMaterial({ color: x }), C = Object.fromEntries(Object.entries({ K, L, O, G, B, W, S, N, A, P: '#fbfaf3', D: '#c7cff6' }).map(([k, v]) => [k, m(v)]));
  const rooms = {}; s.scene.add(new THREE.HemisphereLight(0xffffff, 0xd8dcff, 2.1));
  const room = (id, x, y, wall, floor) => { const g = new THREE.Group(); g.position.set(x, y, 0); g.userData.id = id; mesh(box(3.3, .14, 2.6), m(floor), 0, 0, 0, g); mesh(box(3.3, 2.1, .12), m(wall), 0, 1.1, -1.3, g); mesh(box(.12, 2.1, 2.6), m(wall), -1.65, 1.1, 0, g); s.scene.add(g); rooms[id] = g; return g; };
  const k = room('kitchen', -1.7, 0, '#f7e94a', '#fbfaf3'), t = room('sitting', 1.7, 0, '#f39a80', '#8a4b32'), d = room('bedroom', -1.7, 2.3, '#8b99e3', '#d9905f'), b = room('bathroom', 1.7, 2.3, '#9fd6e8', '#fbfaf3');
  // Kitchen
  mesh(box(2.6, .8, .7), C.P, .15, .47, -.88, k); mesh(box(2.7, .08, .78), C.N, .15, .9, -.86, k); mesh(box(.62, .5, .04), C.K, -.5, .45, -.5, k); for (const x of [-.65, -.35]) mesh(cyl(.11, .11, .03), C.K, x, .96, -.85, k);
  mesh(new THREE.SphereGeometry(.2, 24, 16), C.O, .5, 1.12, -.85, k); mesh(cyl(.03, .05, .22), C.O, .72, 1.18, -.85, k).rotation.z = -.9; mesh(new THREE.TorusGeometry(.14, .025, 8, 24, Math.PI), C.K, .5, 1.28, -.85, k);
  mesh(box(.7, 1.6, .7), C.B, 1.22, .87, -.86, k); mesh(box(.04, .4, .05), C.P, 1, 1.1, -.49, k); mesh(cyl(.62, .62, .07), C.P, -.2, .72, .55, k); mesh(cyl(.06, .1, .66), C.K, -.2, .38, .55, k); mesh(cyl(.1, .08, .14), C.O, -.05, .82, .55, k); mesh(cyl(.1, .08, .14), C.B, -.45, .82, .65, k);
  // Sitting room
  mesh(box(1.7, .4, .75), C.G, .1, .34, -.75, t); mesh(box(1.7, .6, .22), C.G, .1, .7, -1.06, t); for (const x of [-.85, 1.05]) mesh(box(.22, .6, .8), C.G, x, .42, -.75, t); mesh(box(.42, .42, .14), C.L, -.35, .72, -.82, t).rotation.z = .3;
  mesh(cyl(.05, .05, 1.5), C.K, 1.35, .8, -.95, t); mesh(cyl(.17, .33, .36), C.L, 1.35, 1.58, -.95, t); mesh(cyl(.85, .85, .03, 40), C.P, .1, .09, .5, t); mesh(box(.9, .07, .5), C.N, .1, .42, .5, t); for (const x of [-.25, .45]) mesh(box(.07, .34, .4), C.N, x, .25, .5, t); mesh(box(.36, .03, .26), C.W, -.05, .47, .5, t); mesh(box(.8, .55, .04), C.A, .1, 1.5, -1.22, t);
  // Bedroom
  mesh(box(1.1, .3, 1.9), C.N, -.5, .24, -.25, d); mesh(box(1, .22, 1.8), C.P, -.5, .48, -.25, d); mesh(box(1.06, .26, 1.15), C.O, -.5, .5, .1, d); mesh(box(.7, .16, .36), C.W, -.5, .65, -.92, d); mesh(box(1.2, .9, .1), C.N, -.5, .6, -1.2, d); mesh(box(.45, .5, .45), C.N, .45, .32, -.95, d); mesh(cyl(.1, .2, .24), C.L, .45, .82, -.95, d); mesh(cyl(.04, .04, .2), C.K, .45, .64, -.95, d); mesh(box(.65, 1.7, .5), C.P, 1.25, .92, -.98, d); mesh(box(.03, 1.6, .02), C.K, 1.25, .92, -.72, d);
  // Bathroom
  mesh(box(1.7, .55, .8), C.P, -.6, .36, -.8, b); mesh(box(1.5, .04, .6), C.B, -.6, .64, -.8, b); mesh(box(.06, 1.2, .06), C.K, -1.3, 1.2, -1.1, b); mesh(box(.3, .05, .2), C.K, -1.18, 1.8, -1, b); mesh(box(.5, .7, .22), C.P, .95, .85, -1.1, b); mesh(cyl(.28, .18, .42), C.P, .95, .28, -.72, b); mesh(cyl(.31, .31, .06), C.K, .95, .51, -.72, b); mesh(box(.5, .85, .05), C.L, .2, 1.35, -1.2, b);
  // Roof and garden
  const roof = new THREE.Shape([[-3.7, 0], [3.7, 0], [0, 1.65]].map(q => new THREE.Vector2(...q))); const rf = mesh(new THREE.ExtrudeGeometry(roof, { depth: 2.7, bevelEnabled: false }), C.O, 0, 4.62, -1.35, s.scene); mesh(box(.5, 1, .5), C.N, 1.7, 5.7, -.4, s.scene);
  const g = new THREE.Group(); g.userData.id = 'garden'; rooms.garden = g; s.scene.add(g); mesh(box(3, .14, 4.4), C.G, 5.1, 0, .4, g); mesh(cyl(.12, .16, 1.2), C.N, 5.6, .6, -1, g); mesh(new THREE.IcosahedronGeometry(.85, 1), m('#3aa873'), 5.6, 1.8, -1, g); mesh(new THREE.IcosahedronGeometry(.5, 1), C.G, 6, 2.5, -.9, g);
  for (const [x, z, q] of [[4.2, -1.1, C.O], [4.5, -.7, C.L], [4.05, -.4, C.O], [4.4, -.2, C.P]]) { mesh(cyl(.02, .02, .4), C.K, x, .25, z, g); mesh(new THREE.IcosahedronGeometry(.13, 0), q, x, .5, z, g); }
  mesh(box(1.5, .35, .72), C.L, 5.2, .4, 1.4, g); mesh(box(.85, .32, .64), C.A, 5.1, .72, 1.4, g); for (const x of [4.75, 5.7]) for (const z of [1.05, 1.75]) mesh(cyl(.17, .17, .1), C.K, x, .23, z, g).rotation.x = Math.PI / 2;
  mesh(new THREE.CircleGeometry(40, 48).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: K, opacity: .25 }), 0, -.08, 0, s.scene, false);
  s.pick(() => Object.values(rooms), h => { let o = h.object; while (!o.userData.id) o = o.parent; set('at', o.userData.id); });
  lift = () => { for (const [id, o] of Object.entries(rooms)) { const a = o.position.z, q = id === clue.at ? (id === 'garden' ? .6 : 1.5) : 0; if (a !== q) s.ease(420, f => o.position.z = a + (q - a) * f); } };
}
cards(); show(); views();
