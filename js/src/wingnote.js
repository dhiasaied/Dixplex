import { $, $$, on, esc, say, views, calm } from './lib.js';
import { stage, THREE, mat, mesh, box, cyl, paint } from './stage.js';

const jobs = [
  { n: 1, z: 'Engine', t: 'Hydraulic pump, left engine', at: [1.75, .02, 1.55], did: 'New pump in place, two of four bolts in.', todo: 'Two lower bolts, torque, leak check.', dont: 'Left hydraulic switch, tagged off', who: 'Nour', len: 24, left: 55, q: 'How many bolts still go in?', o: ['None, only the torque check', 'Two lower bolts', 'All four bolts'], a: 1 },
  { n: 2, z: 'Wing', t: 'Flap track fairing, right wing', at: [-2.3, .42, -.35], did: 'Fairing removed, track greased.', todo: 'Refit the fairing with twelve new screws.', dont: 'Flap lever, flaps are out', who: 'Nour', len: 17, left: 40, q: 'What must nobody touch?', o: ['The flap lever', 'The grease gun', 'The cabin lights'], a: 0 },
  { n: 3, z: 'Gear', t: 'Tyre change, nose wheel', at: [0, -.72, 3.7], did: 'Both tyres changed and torqued.', todo: 'Nothing. An inspector must sign.', dont: 'Wheel chocks stay in', who: 'Adel', len: 9, left: 10, q: 'What is left on the nose wheel?', o: ['Change the second tyre', 'An inspector signature', 'Pump up both tyres'], a: 1 },
  { n: 4, z: 'Tail', t: 'Beacon light, top of fin', at: [0, 2.35, -4.75], did: 'Lamp tested, fault is in the cable.', todo: 'Cable arrives from stores at 05:45.', dont: 'Breaker C 14, pulled', who: 'Adel', len: 21, left: 35, q: 'Why has the beacon work stopped?', o: ['It is raining', 'The lamp is broken', 'A cable is on its way'], a: 2 },
  { n: 5, z: 'Cabin', t: 'Seat 14 C will not recline', at: [.42, .55, .2], did: 'Recline cable replaced, seat tested.', todo: 'Nothing. Closed and signed.', dont: '', who: 'Lina', len: 6, left: 0, ok: 1 }];
let sel = 1, zone = '';
const fits = j => !zone || j.z === zone, open = () => jobs.filter(j => !j.ok);
const bars = n => Array.from({ length: 34 }, (_, i) => `<b style="height:${24 + Math.abs(Math.sin(i * 1.7 + n) * Math.cos(i * .6 + n * 2)) * 76}%"></b>`).join('');

function draw() {
  $('#count').textContent = open().length + (open().length === 1 ? ' open job' : ' open jobs');
  $('#zones').innerHTML = ['', ...new Set(jobs.map(j => j.z))].map(z => `<button data-zone="${z}" aria-pressed="${z === zone}">${z || 'Whole aircraft'}</button>`).join('');
  $('#tags').innerHTML = jobs.map(j => `<li class="${fits(j) ? '' : 'off'}"><button data-job="${j.n}" class="${j.ok ? 'ok' : ''}" aria-pressed="${j.n === sel}"><span><span class="st">${j.n} ${j.z}</span><br>${esc(j.t)}</span><span>${j.ok ? 'Signed' : j.left + ' min left'}</span></button></li>`).join('');
  const j = jobs.find(x => x.n === sel);
  $('#detail').innerHTML = `<h2>${esc(j.t)}</h2><dl><div><dt>Done</dt><dd>${esc(j.did)}</dd></div><div><dt>Not done</dt><dd>${esc(j.todo)}</dd></div></dl>${j.dont ? `<p class="never">Do not touch: ${esc(j.dont)}</p>` : ''}<button class="play" data-play><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 2l14 8-14 8z" fill="currentColor"/></svg><span>${j.who}, 0:${String(j.len).padStart(2, '0')}</span><i aria-hidden="true">${bars(j.n)}</i></button>`;
  $$('.pin').forEach(p => { const x = jobs[p.dataset.job - 1]; p.setAttribute('aria-pressed', x.n === sel); p.classList.toggle('off', !fits(x)); });
  $('#boardRows').innerHTML = [...jobs].sort((a, b) => b.left - a.left).map(j => `<div class="br"><span class="st">${j.n}</span><span>${esc(j.t)}</span><span>${j.ok ? 'Closed' : j.taken ? 'Taken by Jonas' : 'Waiting for handover'}</span><em class="${j.left > 50 ? 'w' : ''}">${j.ok ? 'Signed' : j.left + ' min left'}</em></div>`).join('');
}
on('click', '[data-zone]', b => { zone = b.dataset.zone; const f = jobs.find(fits); if (zone) pick(f.n); else draw(); $(`[data-zone="${zone}"]`).focus(); });
on('click', '[data-job]', b => { pick(+b.dataset.job); if (b.closest('.tags')) $(`.tags [data-job="${sel}"]`).focus(); });
let timer;
on('click', '[data-play]', b => { clearInterval(timer); const j = jobs.find(x => x.n === sel), k = $$('i b', b); let i = 0; k.forEach(x => x.className = ''); say(`Voice note from ${j.who}: ${j.did} ${j.todo}`); timer = setInterval(() => { if (i >= k.length) { clearInterval(timer); return; } k[i++].className = 'on'; }, 60); if (window.speechSynthesis) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(`${j.did} ${j.todo} ${j.dont ? 'Do not touch: ' + j.dont : ''}`); u.lang = 'en-GB'; speechSynthesis.speak(u); } });

// Stop a job
const spots = { Engine: [-1.75, .02, 1.55], Wing: [3.4, .4, -.6], Gear: [.75, -.7, -.4], Tail: [1.3, .75, -4.9], Cabin: [-.4, .55, 2] };
$('#where').innerHTML = Object.keys(spots).map((z, i) => `<label><input type="radio" name="z" value="${z}" ${i ? '' : 'checked'}><span>${z}</span></label>`).join('');
const prev = () => $('#preview').innerHTML = `<p class="st">${$('[name=z]:checked').value}</p><div><b>Done</b><p>${esc($('#did').value)}</p></div><div><b>Not done</b><p>${esc($('#todo').value)}</p></div>${$('#dont').value ? `<p class="no">Do not touch: ${esc($('#dont').value)}</p>` : ''}`;
$('#stopForm').addEventListener('input', prev); prev();
let t0 = 0, rec = 0, secs = 0;
const wave = () => $('#wave').innerHTML = Array.from({ length: 60 }, (_, i) => { const h = i < secs * 4 ? 8 + Math.abs(Math.sin(i * 2.1) * Math.cos(i * .7)) * 40 : 3; return `<rect x="${i * 5}" y="${25 - h / 2}" width="3" height="${h}" fill="#1a1f10"/>`; }).join('');
wave();
$('#rec').onclick = e => { if (rec) { clearInterval(rec); rec = 0; e.target.textContent = 'Record again'; e.target.setAttribute('aria-pressed', false); return; } t0 = Date.now(); e.target.textContent = 'Stop recording'; e.target.setAttribute('aria-pressed', true); rec = setInterval(() => { secs = (Date.now() - t0) / 1000; $('#recTime').textContent = '0:' + String(Math.min(59, secs | 0)).padStart(2, '0'); wave(); if (secs >= 30) $('#rec').click(); }, 100); };
$('#stopForm').addEventListener('submit', e => {
  e.preventDefault(); if (rec) $('#rec').click(); const z = $('[name=z]:checked').value, n = jobs.length + 1;
  const todo = $('#todo').value; jobs.push({ n, z, t: todo.split(/[,.]/)[0], at: spots[z], did: $('#did').value, todo, dont: $('#dont').value, who: 'Nour', len: Math.max(1, secs | 0), left: 30, q: 'What is still not done here?', o: [todo, 'Nothing, it is ready to fly', 'Only the paperwork'], a: 0 });
  addPin(jobs.at(-1)); zone = ''; sel = n; h = 0; hand(); draw(); location.hash = 'aircraft'; say('Tag hung on the aircraft'); setTimeout(() => pick(n), 60);
});

// Handover: the arriving mechanic repeats each job back
let h = 0, wrong = -1, right = false;
function hand() {
  const list = open(), j = list[h];
  if (!j) { $('#q').textContent = 'Jonas has the aircraft'; $('#say').innerHTML = `<div class="done"><p>All ${list.length} open jobs were repeated back correctly. Nour can go home.</p><button data-again>Run the handover again</button></div>`; return; }
  $('#q').textContent = j.q;
  $('#say').innerHTML = `<div class="told"><p class="st" style="font-size:40px">${j.n} ${j.z}</p><p>${esc(j.t)}</p>${right || wrong >= 0 ? `<p><b>Done:</b> ${esc(j.did)}</p><p><b>Not done:</b> ${esc(j.todo)}</p>${j.dont ? `<p class="never">Do not touch: ${esc(j.dont)}</p>` : ''}` : `<p>Nour has just explained this job at the aircraft. Jonas now says it back in his own words, and Nour listens.</p>`}</div><div class="ans">${j.o.map((o, i) => `<button data-ans="${i}" class="${right && i === j.a ? 'good' : i === wrong ? 'bad' : ''}">${esc(o)}</button>`).join('')}<p class="note">${right ? 'Correct. The job is now Jonas’s.' : wrong >= 0 ? 'Not quite. Look at the card together, then try again.' : ''}</p>${right ? '<button class="good" data-next>Next job</button>' : ''}<div class="prog" aria-label="Job ${h + 1} of ${list.length}" role="img">${list.map((_, i) => `<i class="${i < h + (right ? 1 : 0) ? 'on' : ''}"></i>`).join('')}</div></div>`;
}
on('click', '[data-ans]', b => { if (right) return; const j = open()[h], i = +b.dataset.ans; if (i === j.a) { right = true; wrong = -1; j.taken = 1; draw(); } else wrong = i; hand(); say($('.note').textContent); (right ? $('[data-next]') : $(`[data-ans="${i}"]`)).focus(); });
on('click', '[data-next]', () => { h++; right = false; hand(); $('#q').tabIndex = -1; $('#q').focus(); });
on('click', '[data-again]', () => { h = 0; jobs.forEach(j => j.taken = 0); draw(); hand(); });

// Aircraft
const s = stage($('#plane'), { pos: [9.4, 5.6, 11.5], target: [0, .1, -.4], fov: 30, shadow: 9, sun: [4, 12, 5], sunI: 1.9, env: .6, minPolar: .35, maxPolar: 1.75, narrow: 1.45, label: 'Twin engine airliner with numbered pins on open work' });
let spin = () => {};
if (s) {
  const g = new THREE.Group(); s.scene.add(g); const alu = mat('#eceeea', .38, .15), dark = mat('#1a1f10', .5), prim = mat('#8fa23f', .6), grey = mat('#9aa19e', .4, .4), red = mat('#c4161c', .5);
  const R = .72, prof = [[0, 5.2], [.16, 5.13], [.34, 4.95], [.52, 4.6], [.65, 4.15], [R, 3.6], [R, -2.2], [.64, -3.2], [.46, -4.4], [.24, -5.5], [.1, -5.9], [0, -5.95]].map(q => new THREE.Vector2(q[0], q[1]));
  const body = new THREE.LatheGeometry(prof, 64); body.rotateX(Math.PI / 2); const bp = body.attributes.position; for (let i = 0; i < bp.count; i++) { const z = bp.getZ(i), y = bp.getY(i); if (z < -2) bp.setY(i, y + (-2 - z) * .085); if (z > 3.9) bp.setY(i, y - (z - 3.9) * .16); } body.computeVertexNormals(); mesh(body, alu, 0, .3, 0, g);
  const foil = (root, tip, span, sweep, dih, th, m, zoff = 0) => { // tapered swept surface from x = 0 outwards
    const v = [], idx = [], P = 14, pts = []; for (let i = 0; i <= P; i++) { const t = i / P; pts.push([t, th * 2.6 * (.2969 * Math.sqrt(t) - .126 * t - .3516 * t * t + .2843 * t ** 3 - .1036 * t ** 4)]); }
    const ring = [...pts, ...pts.slice(1, -1).reverse().map(q => [q[0], -q[1] * .6])];
    for (const [k, c] of [[0, root], [1, tip]]) for (const q of ring) v.push(k * span, q[1] * c * (k ? .8 : 1) + k * dih, zoff - k * sweep - q[0] * c);
    const n = ring.length; for (let i = 0; i < n; i++) { const a = i, b = (i + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); } for (let i = 1; i < n - 1; i++) idx.push(n, n + i + 1, n + i);
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); q.setIndex(idx); const f = q.toNonIndexed(); f.computeVertexNormals(); m = m.clone(); m.side = 2; return new THREE.Mesh(f, m); };
  const add = (o, x, y, z, flip) => { o.position.set(x, y, z); if (flip) o.scale.x = -1; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  for (const f of [0, 1]) { const q = f ? -1 : 1;
    add(foil(2.5, .72, 5, 2.35, .55, .13, alu, 1.5), q * .45, .02, 0, f); add(foil(1.25, .5, 1.95, 1, .22, .1, alu, 0), q * .18, .72, -4.25, f);
    const wl = add(foil(.7, .28, .62, .45, 0, .09, red, 0), q * 5.43, .57, -.9, f); wl.rotation.z = q * 1.35;
    const e = new THREE.Group(); e.position.set(q * 1.75, -.42, 1.35); g.add(e); const bare = !f; // The left engine is on the +x side, seen from the pilot's seat.
    mesh(new THREE.LatheGeometry([[.36, .9], [.42, .86], [.45, .6], [.44, 0], [.34, -.75], [.3, -.8]].map(a => new THREE.Vector2(...a)), 48).rotateX(Math.PI / 2), bare ? prim : alu, 0, 0, 0, e).material.side = 2;
    mesh(new THREE.TorusGeometry(.39, .045, 16, 48), grey, 0, 0, .88, e); const fan = new THREE.Group(); fan.position.z = .62; e.add(fan); for (let i = 0; i < 18; i++) { const bl = mesh(box(.05, .32, .03), dark, 0, 0, 0, fan, false); bl.rotation.z = i / 18 * Math.PI * 2; bl.translateY(.2); bl.rotateY(.6); } mesh(new THREE.ConeGeometry(.1, .24, 24).rotateX(Math.PI / 2), grey, 0, 0, .7, e); mesh(new THREE.ConeGeometry(.2, .7, 24).rotateX(-Math.PI / 2), grey, 0, 0, -1, e); mesh(new THREE.CircleGeometry(.4, 40), dark, 0, 0, .5, e, false); mesh(box(.1, .42, 1.1), alu, 0, .5, -.35, e);
    if (bare) { const pump = mesh(cyl(.11, .11, .34), red, .38, -.12, .1, e); pump.rotation.x = Math.PI / 2; mesh(new THREE.TorusGeometry(.5, .022, 8, 40, 2.6), grey, 0, 0, .1, e).rotation.z = -1.6; mesh(new THREE.TorusGeometry(.5, .018, 8, 40, 2), red, 0, 0, -.15, e).rotation.z = -1.2; }
    const leg = mesh(cyl(.05, .05, .75), grey, q * .78, -.5, -.55, g); for (const z of [-.16, .16]) { const w = mesh(cyl(.21, .21, .28), dark, q * .78, -.84, -.55 + z * 0, g); w.rotation.z = Math.PI / 2; } }
  const fin = foil(1.75, .75, 1.95, 1.45, 0, .1, red, 0); fin.rotation.z = Math.PI / 2; add(fin, 0, .88, -3.85);
  mesh(cyl(.04, .04, .7), grey, 0, -.55, 3.7, g); for (const x of [-.09, .09]) mesh(cyl(.16, .16, .1), dark, x, -.88, 3.7, g).rotation.z = Math.PI / 2;
  const wg = new THREE.CapsuleGeometry(.045, .05, 4, 10); const wins = new THREE.InstancedMesh(wg, dark, 64), o = new THREE.Object3D(); for (let i = 0; i < 64; i++) { const q = i < 32 ? 1 : -1; o.position.set(q * .712, .46, 3.2 - (i % 32) * .175); o.updateMatrix(); wins.setMatrixAt(i, o.matrix); } g.add(wins);
  const cock = mesh(new THREE.SphereGeometry(.3, 32, 16, 0, Math.PI * 2, 0, 1.1), dark, 0, .5, 4.45, g); cock.scale.set(1.35, .72, 1);
  for (const x of [-1, 1]) for (const z of [3.5, -2.6]) mesh(box(.02, .5, .26), grey, x * .712, .42, z, g, false);
  document.fonts.load('800 40px Stencil').finally(() => { const reg = paint(512, 128, (c, w, h) => { c.fillStyle = '#1a1f10'; c.font = '800 104px Stencil, Impact'; c.fillText('TS WNA', 10, 98); }); for (const q of [1, -1]) { const d = mesh(new THREE.PlaneGeometry(1.1, .28), new THREE.MeshStandardMaterial({ map: reg, transparent: true, roughness: .5 }), q * .74, .2, -2.1, g, false); d.rotation.y = q * Math.PI / 2; } s.draw(); });
  mesh(new THREE.CircleGeometry(60, 48).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#1a1f10', opacity: .25 }), 0, -1.06, 0, s.scene, false);
  for (const [x, z] of [[-3.4, 1.4], [3.2, -1.6]]) { mesh(box(1, .08, .9), red, x, -.5, z, g); for (const a of [-.45, .45]) for (const b of [-.4, .4]) mesh(box(.05, .6, .05), red, x + a, -.78, z + b, g); }
  let want = null; s.controls.addEventListener('start', () => want = null);
  spin = n => { const a = jobs.find(x => x.n === n).at, sp = new THREE.Spherical().setFromVector3(s.camera.position.clone().sub(s.controls.target)); let th = Math.atan2(a[0] || .7, a[2]) , d = th - sp.theta; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < .75) return; const from = sp.theta, ph = sp.phi; want = n; s.ease(800, k => { if (want !== n) return; sp.theta = from + d * .8 * k; sp.phi = ph; s.camera.position.setFromSpherical(sp).add(s.controls.target); s.controls.update(); }); };
}
const pins = $('#plane');
function addPin(j) { if (!s) return; const b = document.createElement('button'); b.className = 'pin' + (j.ok ? ' ok' : ''); b.dataset.job = j.n; b.textContent = j.n; b.setAttribute('aria-label', `Job ${j.n}, ${j.t}`); pins.append(b); s.label(b, new THREE.Vector3(...j.at)); }
function pick(n) { sel = n; draw(); spin(n); }
jobs.forEach(addPin); draw(); hand(); views();
