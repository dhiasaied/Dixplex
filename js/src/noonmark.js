import { $, $$, on, say, views, hm, clamp } from './lib.js';
import { stage, THREE, mat, mesh, box, cyl, paint } from './stage.js';

// Sun position, after the NOAA solar equations. Azimuth is clockwise from north.
const LAT = 38.708, LON = -9.137, D = Math.PI / 180;
const dst = n => n >= 89 && n < 299; // Portugal in 2025, from 30 March to 26 October
function sun(n, min) {
  const utc = min - (dst(n) ? 60 : 0), g = 2 * Math.PI / 365 * (n - 1 + (utc / 60 - 12) / 24);
  const eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
  const de = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
  const ha = ((utc + eq + 4 * LON) / 4 - 180) * D, el = Math.asin(Math.sin(LAT * D) * Math.sin(de) + Math.cos(LAT * D) * Math.cos(de) * Math.cos(ha));
  const az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(LAT * D) - Math.tan(de) * Math.cos(LAT * D)) + Math.PI;
  return { el, az, v: [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)] }; // x east, z south
}
const H = 9.4, TRUE = sun(287, 910); // The clip itself: 14 October, 15:10.
const TL = H / Math.tan(TRUE.el);
let day = 79, hour = 590; // The claim: 20 March, morning.
const nice = n => new Date(Date.UTC(2025, 0, n)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
function miss(n, m) { const p = sun(n, m); if (p.el < .05) return { da: 180, dl: 99, p }; let da = (p.az - TRUE.az) / D; da = ((da + 540) % 360) - 180; return { da, dl: H / Math.tan(p.el) - TL, p }; }

const clues = [['shadow', 'Column shadow', 'A vertical column on flat ground is a sundial. Its shadow gives the direction and height of the sun.', [4, .1, -5.4]], ['leaves', 'Leaves on the tree', 'These are plane trees. In Lisbon they are bare in early spring and still full in mid October.', [-14, 6.2, -8]], ['tram', 'Tram number', 'Route 7 changed from yellow plates to white plates in summer 2025. This plate is white.', [12.2, 2.9, -13]], ['sign', 'Pharmacy sign', 'The name matches a shop on the north side of the square. It moved here in 2024.', [-3.2, 4.7, -19]]];
let clue = 0, shots = [], still = '';
const drawClues = () => { $('#clues').innerHTML = clues.map((c, i) => `<li><button data-clue="${i}" aria-expanded="${i === clue}">${c[1]}<span aria-hidden="true">${i === clue ? '−' : '+'}</span></button>${i === clue ? `<p>${c[2]}</p>` : ''}</li>`).join(''); $$('.mk').forEach((m, i) => m.setAttribute('aria-pressed', i === clue)); };
on('click', '[data-clue]', b => { clue = +b.dataset.clue; const list = b.closest('#clues'); drawClues(); if (list) $(`#clues [data-clue="${clue}"]`).focus(); });

let cast = () => {};
const s = stage($('#scene'), { pos: [17, 13, 20], target: [2, 2.6, -6], fov: 42, shadow: 38, env: .12, sunI: 3.6, keep: true, minPolar: .3, maxPolar: 1.5, narrow: 1.25, tone: THREE.NoToneMapping, label: 'Black and white still of a square with a column, trees, a tram and a pharmacy' });
const CAM = [[17, 13, 20, 2, 2.6, -6], [9, 4, 17, -3, 4, -14], [24, 5, 4, 2, 3, -8], [5, 12, 24, 1, 1, -6], [-6, 3, 15, 5, 4, -12], [17, 3, 11, 10, 3, -12]]; let cam = 0, loose = false;
if (s) {
  const G = (v, r = .9) => mat(new THREE.Color(v, v, v * .97), r), dark = G(.05), mid = G(.25), lite = G(.62), pale = G(.8);
  s.sun.position.set(...TRUE.v.map(x => x * 90)); s.scene.fog = new THREE.Fog('#d9d9d3', 50, 130); s.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a84, .75));
  const ground = paint(1024, 1024, (c, w) => { c.fillStyle = '#c9c9c3'; c.fillRect(0, 0, w, w); c.lineWidth = 34; c.strokeStyle = '#a3a39b'; for (let y = -64; y < w + 64; y += 128) { c.beginPath(); for (let x = -10; x <= w + 10; x += 8) c.lineTo(x, y + Math.sin(x / w * Math.PI * 8) * 38); c.stroke(); } c.fillStyle = 'rgba(40,40,36,.16)'; for (let i = 0; i < 9000; i++) c.fillRect(Math.random() * w, Math.random() * w, 5, 2); }); ground.wrapS = ground.wrapT = THREE.RepeatWrapping; ground.repeat.set(11, 11);
  mesh(new THREE.PlaneGeometry(150, 150).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: ground, roughness: 1 }), 0, 0, 0, s.scene, false);
  // Column and figure
  mesh(cyl(2.3, 2.5, .5, 8), lite, 0, .25, 0, s.scene); mesh(box(2, 1.6, 2), pale, 0, 1.3, 0, s.scene); mesh(cyl(.42, .5, 5.2), pale, 0, 4.7, 0, s.scene); mesh(box(1.2, .35, 1.2), pale, 0, 7.45, 0, s.scene); mesh(new THREE.CapsuleGeometry(.3, .85, 6, 16), mid, 0, 8.3, 0, s.scene); mesh(new THREE.SphereGeometry(.2, 16, 12), mid, 0, 9.15, 0, s.scene); mesh(box(.12, .95, .12), mid, .4, 8.75, 0, s.scene).rotation.z = -.5;
  // Buildings with windows
  const win = [], doors = []; const block = (x, z, w, h, d, m, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; s.scene.add(g); mesh(box(w, h, d), m, 0, h / 2, 0, g); mesh(box(w + .5, .35, d + .5), lite, 0, h, 0, g); const rf = mesh(new THREE.ConeGeometry(.72, 1, 4).rotateY(Math.PI / 4), mid, 0, h + .9, 0, g); rf.scale.set(w, 1.8, d); mesh(box(w, .18, .3), lite, 0, 4, d / 2, g); g.updateMatrixWorld();
    for (let a = -w / 2 + 1.2; a < w / 2 - .6; a += 2.05) { for (let y = 5.3; y < h - 1; y += 2.9) win.push(new THREE.Matrix4().makeTranslation(a, y, d / 2 + .02).premultiply(g.matrixWorld)); doors.push(new THREE.Matrix4().makeTranslation(a, 1.6, d / 2 + .02).premultiply(g.matrixWorld)); } };
  [[-24, 12, 10, .5], [-13.5, 14.5, 10.6, .74], [-3, 11.5, 10, .56], [7.2, 15.5, 10, .7], [17.6, 12.6, 10.4, .48], [28.4, 14, 10.8, .66]].forEach(([x, h, w, v]) => block(x, -24, w, h, 9, G(v))); [[-14, 13, .6], [-3, 11, .72], [8, 14, .52]].forEach(([z, h, v]) => block(-27, z, 10.6, h, 8, G(v), Math.PI / 2));
  const put = (geo, m, list) => { const i = new THREE.InstancedMesh(geo, m, list.length); list.forEach((x, k) => i.setMatrixAt(k, x)); i.frustumCulled = false; s.scene.add(i); }; put(box(.95, 1.75, .12), dark, win); put(box(1.25, .12, .3).translate(0, -1, 0), pale, win); put(box(1.4, 3, .14), dark, doors);
  // Tower behind the roofs
  mesh(box(5, 24, 5), G(.58), 13, 12, -42, s.scene); mesh(new THREE.SphereGeometry(2.8, 32, 16, 0, 7, 0, 1.57), mid, 13, 24, -42, s.scene); mesh(cyl(.5, .6, 3), lite, 13, 28, -42, s.scene);
  // Trees, tram, sign, lamps, people
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const [x, z] of [[-14, -8], [-15, 3], [-13, 12]]) { mesh(cyl(.22, .34, 4.4), mid, x, 2.2, z, s.scene); for (let i = 0; i < 26; i++) { const a = rnd() * 6.3, r = rnd() * 2.1; mesh(new THREE.IcosahedronGeometry(.75 + rnd() * .65, 0), G(.14 + rnd() * .2), x + Math.cos(a) * r, 5.1 + rnd() * 2.8, z + Math.sin(a) * r, s.scene); } }
  mesh(box(8.4, 2.1, 2.3), pale, 13, 1.8, -14.2, s.scene); mesh(box(8.5, .95, 2.36), dark, 13, 2.25, -14.2, s.scene); for (let i = -3; i <= 3; i++) mesh(box(.14, 1, 2.4), pale, 13 + i * 1.38, 2.25, -14.2, s.scene); mesh(box(8.8, .25, 2.5), lite, 13, 3.05, -14.2, s.scene); mesh(box(6, .5, 1.6), dark, 13, .45, -14.2, s.scene); for (const z of [-15, -13.4]) mesh(box(60, .02, .12), dark, 10, .02, z, s.scene, false);
  const txt = (t, w, h, x, y, z, bg, fg) => mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: paint(w * 120 | 0, h * 120 | 0, (c, W, Hh) => { c.fillStyle = bg; c.fillRect(0, 0, W, Hh); c.fillStyle = fg; c.font = `800 ${Hh * .72}px Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, W / 2, Hh * .54); }) }), x, y, z, s.scene, false);
  txt('7', 1, .8, 12.2, 3.62, -13, '#f4f4ee', '#111'); txt('FARMÁCIA DO CAIS', 6.2, .72, -3.2, 4.62, -19.2, '#1c1c1a', '#eee');
  for (const [x, z] of [[-7, 7], [8, 6], [-7, -10], [8, -9]]) { mesh(cyl(.07, .11, 4.6), dark, x, 2.3, z, s.scene); mesh(new THREE.SphereGeometry(.28, 16, 12), pale, x, 4.75, z, s.scene); }
  for (const [x, z, v] of [[5, 3, .1], [5.8, 3.4, .4], [-5, -4, .2], [2, -12, .15], [10, 0, .3], [-9, 2, .08], [-2, 9, .5], [7, -11, .12]]) { mesh(new THREE.CapsuleGeometry(.23, .85, 4, 12), G(v), x, .75, z, s.scene); mesh(new THREE.SphereGeometry(.15, 12, 10), G(.5), x, 1.6, z, s.scene); }
  // The predicted shadow, drawn flat in marker yellow
  const yel = new THREE.MeshBasicMaterial({ color: '#cfee2f', transparent: true, opacity: .86, side: 2, depthWrite: false, fog: false }), g = new THREE.BufferGeometry(); const pr = new THREE.Mesh(g, yel); pr.position.y = .05; pr.renderOrder = 2; s.scene.add(pr);
  cast = () => { pr.visible = document.body.dataset.at === 'shadow'; const p = sun(day, hour); if (p.el < .05) { pr.visible = false; s.draw(); return; }
    const k = 1 / Math.tan(p.el), dx = -Math.sin(p.az), dz = Math.cos(p.az), v = [], q = (w, a, b) => { const A = [dx * a * k + dz * w, dz * a * k - dx * w], B = [dx * a * k - dz * w, dz * a * k + dx * w], C2 = [dx * b * k + dz * w, dz * b * k - dx * w], E = [dx * b * k - dz * w, dz * b * k + dx * w]; for (const z of [A, B, C2, B, E, C2]) v.push(z[0], 0, z[1]); };
    q(1.1, 0, 2.1); q(.45, 2.1, 7.2); q(.62, 7.2, 7.7); q(.3, 7.7, H); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeBoundingSphere(); s.draw(); };
  clues.forEach((c, i) => { const b = document.createElement('button'); b.className = 'mk'; b.dataset.clue = i; b.innerHTML = `<b>${c[1]}</b>`; $('#scene').append(b); s.label(b, new THREE.Vector3(...c[3])); });
  const look = i => { const c = CAM[i]; s.controls.target.set(c[3], c[4], c[5]); s.camera.position.set(c[0], c[1], c[2]); s.controls.update(); s.draw(); };
  s.controls.enabled = false; s.controls.enableDamping = false;
  const w = 480, h = 300, rt = new THREE.PerspectiveCamera(42, 1.6, .1, 400); // Contact sheet
  pr.visible = false; const size = s.renderer.getSize(new THREE.Vector2()), pxr = s.renderer.getPixelRatio();
  const shoot = (c, W, Hh) => { s.renderer.setPixelRatio(1); s.renderer.setSize(W, Hh, false); s.scene.background = new THREE.Color('#d9d9d3'); rt.aspect = W / Hh; rt.updateProjectionMatrix(); rt.position.set(c[0], c[1], c[2]); rt.lookAt(c[3], c[4], c[5]); s.renderer.render(s.scene, rt); return s.renderer.domElement.toDataURL('image/jpeg', .86); };
  shots = CAM.map(c => shoot(c, w, h)); still = () => { const keep = day, kh = hour; cast(); pr.visible = true; const u = shoot(CAM[0], 1600, 760); s.renderer.setPixelRatio(pxr); s.renderer.setSize($('#scene').clientWidth || size.x, $('#scene').clientHeight || size.y, false); s.scene.background = null; cast(); return u; };
  s.renderer.setPixelRatio(pxr); s.renderer.setSize(size.x, size.y, false); s.scene.background = null;
  const strip = () => $('#strip').innerHTML = shots.map((u, i) => `<button data-cam="${i}" aria-pressed="${i === cam && !loose}" aria-label="Frame ${i + 1} of the clip"><img src="${u}" alt=""></button>`).join(''); strip();
  on('click', '[data-cam]', b => { cam = +b.dataset.cam; loose = false; gate(); look(cam); $(`[data-cam="${cam}"]`).focus(); });
  const gate = () => { s.controls.enabled = loose; $('#out').setAttribute('aria-pressed', loose); $('#out').textContent = loose ? 'Back to the frame' : 'Step out of the frame'; strip(); };
  $('#out').onclick = () => { loose = !loose; gate(); if (loose) { const a = s.camera.position.clone(), b = new THREE.Vector3(26, 30, 24), t = s.controls.target.clone(), u = new THREE.Vector3(2, 0, -6); s.ease(900, k => { s.camera.position.lerpVectors(a, b, k); s.controls.target.lerpVectors(t, u, k); s.camera.lookAt(s.controls.target); s.controls.update(); }); } else look(cam); };
}

function shadow() {
  const { da, dl, p } = miss(day, hour); $('#day').value = day; $('#hour').value = hour; $('#dayO').textContent = nice(day); $('#hourO').textContent = hm(hour); $('#day').setAttribute('aria-valuetext', nice(day)); $('#hour').setAttribute('aria-valuetext', hm(hour));
  const ok = Math.abs(da) < 1.8 && Math.abs(dl) < .36; $('#match').className = ok ? 'ok' : '';
  $('#match').innerHTML = p.el < .05 ? '<b>The sun is down</b><p>No shadow at this time.</p>' : `<b>${ok ? 'The shadows agree' : 'The shadows do not agree'}</b><p>${Math.abs(da) < 1.8 ? 'The direction fits' : `The direction is ${Math.round(Math.abs(da))}° off`}, and the length ${Math.abs(dl) < .36 ? 'fits' : `is ${Math.abs(dl).toFixed(1)} m too ${dl > 0 ? 'long' : 'short'}`}.${ok ? (day > 172 ? ' The same sun returns around the first of March, so the leaves must decide between the two.' : ' The same sun returns in mid October, so the leaves must decide between the two.') : ''}</p>`; cast();
}
$('#day').oninput = e => { day = +e.target.value; shadow(); }; $('#hour').oninput = e => { hour = +e.target.value; shadow(); };
$('#claim').onclick = () => { day = 79; hour = 590; shadow(); };
$('#fit').onclick = () => { let b = 1e9, h = hour; for (let m = 480; m <= 1140; m += 5) { const { da, dl } = miss(day, m), e = Math.abs(da) + Math.abs(dl) * 3; if (e < b) { b = e; h = m; } } hour = h; shadow(); };

// Roofline
const REAL = [120, 120, 145, 145, 115, 115, 155, 155, 235, 260, 235, 126, 126, 140, 140], OFF = 240;
const sq = [['Praça do Faroleiro', i => { const k = i - OFF / 40; return k >= 0 && k < REAL.length ? REAL[k | 0] : 95 + (i * 37 % 50); }], ['Largo da Âncora', i => 100 + (i * 53 % 70) + (i === 20 || i === 21 ? 90 : 0)], ['Rua do Sal', i => 130 + (i * 29 % 40) - (i > 15 ? 30 : 0)]]; let cd = 1, off = 120;
const path = (f, n, x0) => { let d = `M${x0} 380`; for (let i = 0; i < n; i++) d += `V${380 - f(i)}h40`; return d; };
function sky() {
  const f = sq[cd][1], n = REAL.length; let e = 0; for (let i = 0; i < n; i++) e += Math.abs(REAL[i] - f(i + off / 40 | 0)); e = e / n + Math.abs(off % 40) * .2;
  $('#cands').innerHTML = sq.map((q, i) => `<button data-cand="${i}" aria-pressed="${i === cd}">${q[0]}</button>`).join('');
  const b = Array.from({ length: 30 }, (_, i) => Array.from({ length: Math.max(0, (f(i) - 70) / 34 | 0) }, (_, k) => `<path d="M${i * 40 + 9} ${380 - f(i) + 20 + k * 34}h8v14h-8zm14 0h8v14h-8z" fill="#e5e5de"/>`).join('')).join('');
  $('#sk').innerHTML = `<path d="${path(f, 30, 0)}V380Z" fill="#3b3b37"/>${b}<path d="M0 380h1200v40H0z" fill="#b9b9b0"/><path d="${path(i => REAL[i], n, off)}" fill="none" stroke="#131311" stroke-width="15"/><path d="${path(i => REAL[i], n, off)}" fill="none" stroke="#cfee2f" stroke-width="10"/>`;
  $('#sk').setAttribute('aria-label', `Roofline of ${sq[cd][0]} with the traced line on top`); $('#off').value = off; $('#offO').textContent = off / 10 + ' m'; const ok = e < 2;
  $('#skT').textContent = ok ? `It fits ${sq[cd][0]} along fifteen points, including the dome.` : e < 22 ? 'Close. Some roofs still stick out.' : `The line misses by ${Math.round(e / 10)} m on average. Keep sliding, or try another square.`;
}
on('click', '[data-cand]', b => { cd = +b.dataset.cand; sky(); $(`[data-cand="${cd}"]`).focus(); }); $('#off').oninput = e => { off = +e.target.value; sky(); };

// Argument
const ev = [['Shadow of the column', 'Fits 12 to 16 October, or 26 February to 4 March, in the middle of the afternoon.', 'Strong', 1], ['Roofline with dome', 'Fits one of three squares along fifteen points.', 'Strong', 1], ['Leaves on the trees', 'Full crowns. These trees are bare around the first of March.', 'Strong', 1], ['White tram plate', 'Not in use before summer 2025.', 'Medium', 1], ['Pharmacy sign', 'The shop has been here since 2024.', 'Medium', 1], ['File date', 'Says 20 March 2026, but any upload resets it.', 'Weak', 1]];
function verdict() { const [sh, ro, le, tr, ph] = ev.map(e => e[3]); const where = ro ? 'in Praça do Faroleiro, Lisbon' : ph ? 'probably in Praça do Faroleiro, Lisbon' : 'in a square we cannot name'; const when = sh && le && tr ? 'between 12 and 16 October 2025' : sh && le ? 'in mid October, in a year we cannot prove' : sh ? 'in mid October or around the first of March' : le ? 'while the trees had leaves, so not in March' : 'at a time we cannot prove'; return { where, when, t: `Filmed ${where}, ${when}.` }; }
function argue() { $('#verdict').textContent = verdict().t; $('#ev').innerHTML = ev.map((e, i) => `<li><label class="${e[2] === 'Strong' ? 's' : ''} ${e[3] ? '' : 'off'}"><input type="checkbox" data-ev="${i}" ${e[3] ? 'checked' : ''}><b>${e[0]}</b><i>${e[2]}</i><p>${e[1]}</p></label></li>`).join(''); }
on('change', '[data-ev]', i => { ev[i.dataset.ev][3] = i.checked ? 1 : 0; const n = i.dataset.ev; argue(); $(`[data-ev="${n}"]`).focus(); say(verdict().t); });
$('#dis').innerHTML = `<blockquote>“One tree can keep its leaves in a mild winter. I would not lean on it alone.”<cite>Teresa, picture desk</cite></blockquote><blockquote>“All three trees are full, and city photographs from 1 March show them bare.”<cite>Idris, investigations</cite></blockquote><blockquote class="end">Agreed. We give a range of five days, and we show the March photographs.<cite>Both names stay on the record</cite></blockquote>`;
function report() { const v = verdict(), old = /October/.test(v.when) || !ev[0][3]; const d = day, h = hour; day = 287; hour = 910; const u = s ? still() : ''; day = d; hour = h; cast();
  $('#art').innerHTML = `<h1>${ev[0][3] || ev[2][3] ? 'No, this video was not filmed this morning' : 'We cannot say when this video was filmed'}</h1><p class="st">A clip shared on 20 March 2026 shows a quiet square. It was filmed <mark>${v.where}</mark>, <mark>${v.when}</mark>.</p><p class="by"><span>Checked by Teresa and Idris</span><button onclick="print()">Print this page</button></p>${u ? `<img src="${u}" alt="Still from the clip with the calculated shadow in yellow on top of the real one">` : ''}${ev.filter(e => e[3] && e[2] !== 'Weak').map(e => `<div><h2>${e[0]}</h2><p>${e[1]}</p></div>`).join('')}<div><h2>What we do not know</h2><p>We do not know who filmed it, or why it was shared with the wrong date.</p></div>`; }
drawClues(); shadow(); sky(); argue(); views({ frame: cast, shadow: cast, report });
