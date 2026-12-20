import { $, $$, on, say, views, hm, dur, clamp, download } from './lib.js';
import { stage, THREE, mat, mesh, box } from './stage.js';

const LEN = 900, A0 = 360, A1 = 1800, RATE = 28, CRANES = 8, DEEP = 640; // metres, minutes, moves per crane hour
const C = { blue: '#1d49b8', brick: '#c14a2a', sun: '#e8b62f', moss: '#4b7a51', plum: '#7c57a3', ink: '#3a4643' };
const ships = [
  { id: 'nordvik', n: 'Nordvik', c: 'blue', L: 290, draft: 14.5, moves: 900, eta: 870, was: 480, rate: 0, agent: 'Elin, Nordvik Line' },
  { id: 'elvira', n: 'Santa Elvira', c: 'moss', L: 210, draft: 12, moves: 520, eta: 420, rate: 2600, agent: 'Rafael, Costa Agents' },
  { id: 'kestrel', n: 'Kestrel Bay', c: 'ink', L: 160, draft: 9.5, moves: 300, eta: 360, rate: 1400, agent: 'Moira, Kestrel Feeders' },
  { id: 'lotus', n: 'Lotus Gate', c: 'brick', L: 260, draft: 14.2, moves: 700, eta: 1200, rate: 4200, agent: 'Min, Lotus Shipping' },
  { id: 'orsa', n: 'Orsa Minor', c: 'plum', L: 170, draft: 10, moves: 340, eta: 780, rate: 1500, agent: 'Luca, Orsa Navigazione' },
  { id: 'pelican', n: 'Pelican', c: 'sun', L: 110, draft: 8, moves: 220, eta: 900, rate: 900, agent: 'Aya, Pelican Feeder' }];
const by = Object.fromEntries(ships.map(x => [x.id, x]));
const P = { // where, when, how many cranes
  A: { nordvik: [20, 870, 3], elvira: [345, 420, 2], kestrel: [590, 360, 2], lotus: [30, 1200, 3], orsa: [590, 780, 2], pelican: [780, 900, 2] },
  B: { nordvik: [20, 870, 3], elvira: [345, 420, 2], kestrel: [590, 360, 2], lotus: [330, 1200, 3], orsa: [590, 780, 2], pelican: [780, 900, 1] },
  C: { nordvik: [20, 870, 4], elvira: [345, 420, 2], kestrel: [590, 360, 2], lotus: [30, 1365, 4], orsa: [590, 780, 2], pelican: [780, 1155, 2] }
};
const copy = p => JSON.parse(JSON.stringify(p));
let plan = copy(P.A), hist = [], sel = 'lotus', time = 1260, committed = false;
const end = (id, p = plan) => p[id][1] + by[id].moves / (RATE * p[id][2]) * 60;

// Gives every ship neighbouring cranes. Cranes share one rail, so of two ships worked at the same time
// the one further along the quay always gets the higher crane numbers. Returns null when that is impossible.
function assign(p) {
  const l = [...ships].sort((a, b) => p[a.id][0] - p[b.id][0]), pos = {}; let best = null, low = 1e9;
  const meet = (a, b) => p[a.id][1] < end(b.id, p) && p[b.id][1] < end(a.id, p);
  const go = (i, cost) => {
    if (cost >= low) return; if (i === l.length) { low = cost; best = { ...pos }; return; }
    const a = l[i], c = p[a.id][2], ideal = (p[a.id][0] + a.L / 2) / LEN * CRANES - c / 2; let from = 0;
    for (let k = 0; k < i; k++) if (meet(l[k], a)) from = Math.max(from, pos[l[k].id] + p[l[k].id][2]);
    for (let v = from; v <= CRANES - c; v++) { pos[a.id] = v; go(i + 1, cost + Math.abs(v - ideal)); }
  };
  go(0, 0); return best;
}
function check(p) {
  const out = [], bad = new Set();
  ships.forEach((a, i) => {
    const [x, t] = p[a.id];
    if (a.draft > 11.5 && x + a.L > DEEP) { out.push(`${a.n} needs ${a.draft} m of water. Past ${DEEP} m the quay has 11.5 m.`); bad.add(a.id); }
    ships.slice(i + 1).forEach(b => { const [x2, t2] = p[b.id]; if (x < x2 + b.L + 15 && x2 < x + a.L + 15 && t < end(b.id, p) && t2 < end(a.id, p)) { out.push(`${a.n} and ${b.n} need the same quay from ${hm(Math.max(t, t2))}.`); bad.add(a.id); bad.add(b.id); } });
  });
  let peak = 0, at = 0; for (let m = A0; m < A1 + 300; m += 15) { const n = ships.reduce((s, a) => s + (p[a.id][1] <= m && end(a.id, p) > m ? p[a.id][2] : 0), 0); if (n > peak) { peak = n; at = m; } }
  if (peak > CRANES) out.push(`${peak} cranes are needed at ${hm(at)}. The quay has ${CRANES}.`);
  else if (!out.length && !assign(p)) out.push('Two crane gangs would have to pass each other on the rail.');
  const wait = ships.reduce((s, a) => s + (p[a.id][1] - a.eta) / 60 * a.rate, 0);
  const truck = ships.reduce((s, a) => s + Math.abs(p[a.id][0] - P.A[a.id][0]) * 11, 0);
  const crew = ships.reduce((s, a) => s + Math.max(0, p[a.id][2] - P.A[a.id][2]) * 1900, 0);
  return { out, bad, wait, truck, crew, total: wait + truck + crew, last: Math.max(...ships.map(a => end(a.id, p))), peak };
}
const eur = n => '€' + Math.round(n).toLocaleString('en-GB');
const X = v => v / LEN * 100 + '%', Y = t => (t - A0) / (A1 - A0) * 100 + '%';

$('#metres').innerHTML = Array.from({ length: 9 }, (_, i) => `<li class="${i * 100 >= DEEP - 40 ? '' : 'deep'}">${i * 100} m</li>`).join('');
$('#grid').innerHTML = `<div class="shallow" style="left:${X(DEEP)};right:0"><span>Shallow, 11.5 m</span></div>` + Array.from({ length: 12 }, (_, i) => `<div class="hr" style="top:${Y(A0 + i * 120)}"><b>${hm(A0 + i * 120)}</b></div>`).join('');

function draw() {
  const r = check(plan);
  $('#headline').textContent = committed ? 'Plan committed. The quay is settled until 06:00.' : r.out.length ? 'Nordvik is six and a half hours late. The old plan no longer fits.' : 'This plan fits. Nobody shares a berth or a crane.';
  const f = document.activeElement?.dataset?.ship;
  $('#ships').innerHTML = ships.map(a => { const [x, t, c] = plan[a.id], [ox, ot] = P.A[a.id], e = Math.min(end(a.id), A1);
    return (x !== ox || t !== ot ? `<div class="ghost" style="left:${X(ox)};top:${Y(ot)};width:${X(a.L)};height:${(Math.min(end(a.id, P.A), A1) - ot) / (A1 - A0) * 100}%"></div>` : '') +
      `<button class="sh ${a.c} ${r.bad.has(a.id) ? 'bad' : ''}" data-ship="${a.id}" aria-pressed="${a.id === sel}" aria-label="${a.n}, ${x} metres, ${hm(t)} to ${hm(end(a.id))}, ${c} cranes. Arrow keys move it." style="left:${X(x)};top:${Y(t)};width:${X(a.L)};height:${(e - t) / (A1 - A0) * 100}%;background:${C[a.c]}"><b>${a.n}</b><span>${hm(t)} to ${hm(end(a.id))}</span><span>${c} crane${c > 1 ? 's' : ''}</span>${r.bad.has(a.id) ? '<span class="cl">Clash</span>' : ''}</button>`; }).join('');
  if (f) $(`[data-ship=${f}]`)?.focus({ preventScroll: true });
  $('#clash').className = r.out.length ? 'bad' : ''; $('#clash').innerHTML = `<h2>${r.out.length ? r.out.length + (r.out.length > 1 ? ' problems' : ' problem') : 'No problems'}</h2><ul>${r.out.map(o => `<li>${o}</li>`).join('') || '<li>Berths, water depth and cranes all fit.</li>'}</ul>`;
  $('#cost').innerHTML = `<h2>Cost of this plan</h2><p class="tot">${eur(r.total)}</p><dl><div><dt>Ships waiting</dt><dd>${eur(r.wait)}</dd></div><div><dt>Longer truck trips</dt><dd>${eur(r.truck)}</dd></div><div><dt>Extra crane crews</dt><dd>${eur(r.crew)}</dd></div></dl>`;
  const a = by[sel], [x, t, c] = plan[sel];
  $('#ship').innerHTML = `<h2>${a.n}</h2><p>${a.L} m long, ${a.moves} containers to move. ${t > a.eta ? `Waits ${dur(t - a.eta)} at anchor.` : 'Starts on arrival.'}</p><div class="step"><button data-cr="-1" aria-label="One crane fewer" ${c < 2 ? 'disabled' : ''}>−</button><output>${c} crane${c > 1 ? 's' : ''}</output><button data-cr="1" aria-label="One crane more" ${c > 3 ? 'disabled' : ''}>+</button></div>`;
  $('#undo').disabled = !hist.length; $('#commit').disabled = !!r.out.length || committed;
  clock(); quay(); other(r);
}
const keep = () => { hist.push(copy(plan)); committed = false; };
function move(id, x, t) { const a = by[id]; plan[id][0] = clamp(Math.round(x / 10) * 10, 0, LEN - a.L); plan[id][1] = clamp(Math.round(t / 15) * 15, a.eta, A1 - 60); }
const board = $('#board'); let drag = null;
board.addEventListener('pointerdown', e => { const b = e.target.closest('[data-ship]'); if (!b) return; sel = b.dataset.ship; drag = { id: sel, x: e.clientX, y: e.clientY, from: [...plan[sel]], old: copy(plan) }; board.setPointerCapture(e.pointerId); draw(); });
board.addEventListener('pointermove', e => { if (!drag) return; const r = board.getBoundingClientRect(); move(drag.id, drag.from[0] + (e.clientX - drag.x) / r.width * LEN, drag.from[1] + (e.clientY - drag.y) / r.height * (A1 - A0)); committed = false; draw(); });
const drop = () => { if (!drag) return; if (JSON.stringify(drag.old) !== JSON.stringify(plan)) hist.push(drag.old); $(`[data-ship=${drag.id}]`)?.focus({ preventScroll: true }); drag = null; draw(); };
board.addEventListener('pointerup', drop); board.addEventListener('pointercancel', drop);
on('click', '[data-ship]', b => { if (sel !== b.dataset.ship) { sel = b.dataset.ship; draw(); } });
board.addEventListener('keydown', e => { const b = e.target.closest('[data-ship]'), k = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] }[e.key]; if (!b || !k) return; e.preventDefault(); keep(); sel = b.dataset.ship; const [x, t] = plan[sel]; move(sel, x + k[0], t + k[1]); draw(); say(`${by[sel].n}, ${plan[sel][0]} metres, ${hm(plan[sel][1])}. ${check(plan).out.length} problems`); });
on('click', '[data-cr]', b => { keep(); plan[sel][2] += +b.dataset.cr; draw(); $(`[data-cr="${b.dataset.cr}"]`).focus(); });
const load = k => { keep(); plan = copy(P[k]); draw(); say(`Plan ${k} loaded. ${check(plan).out.length} problems`); };
$('#p1').onclick = () => load('B'); $('#p2').onclick = () => load('C'); $('#undo').onclick = () => { plan = hist.pop(); committed = false; draw(); }; $('#commit').onclick = () => { committed = true; draw(); say('Plan committed'); };

// Time line across the board
function clock() { $('#line').style.top = Y(time); $('#grip').textContent = hm(time); $('#grip').setAttribute('aria-valuenow', time); $('#grip').setAttribute('aria-valuetext', hm(time)); }
const grip = $('#grip'); let gd = false; grip.addEventListener('pointerdown', e => { e.stopPropagation(); gd = true; grip.setPointerCapture(e.pointerId); });
grip.addEventListener('pointermove', e => { if (!gd) return; const r = board.getBoundingClientRect(); time = clamp(Math.round((A0 + (e.clientY - r.top) / r.height * (A1 - A0)) / 5) * 5, A0, A1 - 5); clock(); quay(); }); grip.addEventListener('pointerup', () => gd = false);
grip.addEventListener('keydown', e => { const d = { ArrowUp: -15, ArrowLeft: -15, ArrowDown: 15, ArrowRight: 15 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); time = clamp(time + d, A0, A1 - 15); clock(); quay(); });

function other(r) {
  const mini = p => `<svg viewBox="0 0 900 620" role="img" aria-label="Small quay plan">${ships.map(a => { const [x, t] = p[a.id], e = Math.min(end(a.id, p), A1); return `<rect x="${x}" y="${(t - A0) / (A1 - A0) * 620}" width="${a.L}" height="${(e - t) / (A1 - A0) * 620}" fill="${C[a.c]}" ${check(p).bad.has(a.id) ? 'stroke="#111413" stroke-width="10" fill-opacity=".72"' : ''}/>`; }).join('')}</svg>`;
  $('#plans').innerHTML = [['A', 'Keep the old plan', 'It does not work. Two ships want the same quay.'], ['B', 'Move Lotus Gate down the quay', 'Lotus Gate starts on time, trucks drive further.'], ['C', 'Finish Nordvik faster', 'A fourth crane, and Lotus Gate waits at anchor.']].map(([k, h, d]) => { const q = check(P[k]); return `<article class="pl ${k === 'B' ? 'best' : ''}">${mini(P[k])}<h2>Plan ${k}. ${h}</h2><p>${d}</p><p class="tot">${q.out.length ? 'Not possible' : eur(q.total)}</p><dl><div><dt>Problems</dt><dd>${q.out.length}</dd></div><div><dt>Ships waiting</dt><dd>${dur(ships.reduce((s, a) => s + (a.rate ? P[k][a.id][1] - a.eta : 0), 0))}</dd></div><div><dt>Most cranes at once</dt><dd>${q.peak} of ${CRANES}</dd></div><div><dt>Last ship finished</dt><dd>${hm(q.last)}</dd></div></dl><button data-load="${k}">${k === 'B' ? 'Use plan B, the cheapest' : 'Open plan ' + k}</button></article>`; }).join('');
  // Cranes keep their order on the rail
  const rows = Array.from({ length: CRANES }, () => []), got = assign(plan);
  if (got) for (const a of ships) for (let i = 0; i < plan[a.id][2]; i++) rows[got[a.id] + i].push({ a, t: plan[a.id][1], e: end(a.id) });
  const W = t => clamp((t - A0) / (A1 - A0) * 100, 0, 100);
  $('#crane').innerHTML = (got ? '' : '<p style="padding:8px 0 16px;font-weight:700">This plan cannot be worked. Open the quay plan and solve the problems first.</p>') + `<div class="cr ax"><b></b><div>${Array.from({ length: 8 }, (_, i) => `<span style="left:${W(A0 + i * 180)}%">${hm(A0 + i * 180)}</span>`).join('')}</div></div>` + rows.map((q, i) => `<div class="cr"><b>Crane ${i + 1}</b><div>${q.map(z => `<i class="${z.a.c}" style="left:${W(z.t)}%;width:${W(z.e) - W(z.t)}%;background:${C[z.a.c]}">${z.a.n}</i>`).join('')}</div></div>`).join('');
  const mv = ships.filter(a => plan[a.id].join() !== P.A[a.id].join());
  $('#msgs').innerHTML = (mv.length ? mv : [by.lotus]).map(a => { const [x, t] = plan[a.id], moved = mv.includes(a), st = replies[a.id];
    return `<article class="msg"><h2 class="${a.c}" style="background:${C[a.c]}">${a.n}</h2><p><b>To ${a.agent}</b></p><p>${moved ? `Nordvik is late, so we suggest berth ${x} to ${x + a.L} m from ${hm(t)}. You would ${t > a.eta ? 'wait ' + dur(t - a.eta) : 'start on arrival'} and finish at ${hm(end(a.id))}.` : 'Nothing has moved yet. Change the plan and the message is written for you.'}</p>${st ? `<p class="r">${st === 'ok' ? 'That works for us. Please send the pilot time.' : 'We finish later than we hoped. Can we have a second crane when Orsa Minor leaves?'}</p>` : ''}<div>${moved && !st ? `<button data-ask="${a.id}" class="main">Send to the agent</button>` : ''}</div></article>`; }).join('');
  $('#note').innerHTML = note(r).map(n => `<div><h2>${n[0]}</h2><p>${n[1]}</p></div>`).join('');
}
const replies = {}; on('click', '[data-ask]', b => { const id = b.dataset.ask; b.disabled = true; b.textContent = 'Waiting for an answer'; setTimeout(() => { replies[id] = id === 'pelican' ? 'ask' : 'ok'; draw(); say('The agent answered'); }, 900); });
on('click', '[data-load]', b => { load(b.dataset.load); location.hash = 'plan'; });
const note = r => [['What happened', 'Nordvik was due at 08:00 and arrives at 14:30. It takes the same berth as planned.'], ['What we changed', ships.filter(a => plan[a.id].join() !== P.A[a.id].join()).map(a => `${a.n} is at ${plan[a.id][0]} m from ${hm(plan[a.id][1])} with ${plan[a.id][2]} crane${plan[a.id][2] > 1 ? 's' : ''}.`).join(' ') || 'Nothing yet.'], ['What to watch', r.out.join(' ') || `The last ship finishes at ${hm(r.last)}. At most ${r.peak} of ${CRANES} cranes work at once.`], ['Cost', `${eur(r.total)}, ${committed ? 'committed' : 'not committed yet'}.`]];
$('#save').onclick = () => download('quayshift-note.txt', note(check(plan)).map(n => n.join('\n')).join('\n\n'));

// The quay, seen from the water. One unit is 50 metres, and the view is exactly as wide as the board.
const U = 50; let quay = () => {};
const s = stage($('#quay'), { ortho: ({ w, h }) => LEN / U * h / w, pos: [9, 9.5, 17], target: [9, .35, .7], orbit: false, shadow: 14, sun: [3, 13, 9], sunI: 2, env: .6, label: 'Ships and cranes along the quay at the chosen time' });
if (s) {
  s.sun.target.position.set(9, 0, 0); s.sun.position.set(4, 14, 10);
  const con = mat('#c9cbc5', .95), ink = mat('#1b201e', .7), white = mat('#eef0ec', .6), cols = ['#1d49b8', '#c14a2a', '#e8b62f', '#4b7a51', '#eef0ec', '#7c57a3', '#8b918d'].map(c => mat(c, .75));
  mesh(new THREE.PlaneGeometry(60, 40).rotateX(-Math.PI / 2), mat('#8fa3ad', .9), 9, -.5, 10, s.scene); mesh(box(60, 1, 14), con, 9, -.5 + .02, -6.2, s.scene); mesh(box(60, .12, .12), mat('#e8b62f'), 9, .06, .76, s.scene);
  for (const z of [.35, -1.35]) mesh(box(60, .03, .05), ink, 9, .05, z, s.scene, false);
  let seed = 3; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; const cg = box(.25, .11, .1);
  const pile = (parent, list) => { const g = cols.map(() => []); list.forEach(p => g[rnd() * cols.length | 0].push(p)); const o = new THREE.Object3D(); g.forEach((l, i) => { const m = new THREE.InstancedMesh(cg, cols[i], l.length); l.forEach((p, k) => { o.position.set(...p); o.updateMatrix(); m.setMatrixAt(k, o.matrix); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent.add(m); }); };
  const yard = []; for (let b = 0; b < 9; b++) for (let r = 0; r < 3; r++) for (let x = 0; x < 6; x++) for (let z = 0; z < 5; z++) { const h = 1 + (rnd() * 4 | 0); for (let y = 0; y < h; y++) yard.push([.35 + b * 2 + x * .27, .1 + y * .115, -2.9 - r * 1.1 - z * .125]); } pile(s.scene, yard);
  const S = {}; for (const a of ships) { const g = new THREE.Group(), L = a.L / U, w = .42 + L * .075, f = new THREE.Shape(); f.moveTo(0, -w / 2); f.lineTo(L * .84, -w / 2); f.quadraticCurveTo(L * .96, -w / 2, L, 0); f.quadraticCurveTo(L * .96, w / 2, L * .84, w / 2); f.lineTo(0, w / 2); f.lineTo(0, -w / 2);
    const hull = new THREE.ExtrudeGeometry(f, { depth: .5, bevelEnabled: false }).rotateX(-Math.PI / 2), red = new THREE.ExtrudeGeometry(f, { depth: .13, bevelEnabled: false }).rotateX(-Math.PI / 2);
    mesh(hull, mat(C[a.c], .6), 0, -.36, 0, g); mesh(red, mat('#742818', .8), 0, -.49, 0, g); mesh(box(.28, .85, w * .86), white, L * .13, .55, 0, g); mesh(box(.3, .1, w * 1.02), ink, L * .13, .88, 0, g); mesh(box(.16, .3, .16), mat(C[a.c]), L * .05, .5, 0, g);
    const l = []; for (let x = L * .2; x < L * .86; x += .27) for (let z = -w / 2 + .08; z < w / 2 - .04; z += .115) { const h = 1 + (rnd() * 4.6 | 0); for (let y = 0; y < h; y++) l.push([x, .2 + y * .115, z]); } pile(g, l); g.position.z = .86 + w / 2 + .06; g.userData = { z: g.position.z }; s.scene.add(g); S[a.id] = g; }
  const cr = Array.from({ length: CRANES }, () => { const g = new THREE.Group(), m = mat('#f3f4f0', .5), y = mat('#e8b62f', .6); for (const x of [-.22, .22]) for (const z of [.35, -1.35]) mesh(box(.06, 2, .06), m, x, 1, z, g); for (const z of [.35, -1.35]) mesh(box(.5, .06, .06), m, 0, 1.15, z, g); for (const x of [-.22, .22]) mesh(box(.06, .06, 1.76), m, x, 1.15, -.5, g); mesh(box(.12, .1, 4.4), y, 0, 2, .25, g); mesh(box(.05, .85, .05), m, 0, 2.4, .35, g); const st = mesh(box(.03, .03, 2.1), m, 0, 2.4, 1.35, g); st.rotation.x = .36; mesh(box(.34, .24, .5), y, 0, 2.15, -1.2, g); const t = mesh(box(.16, .12, .2), ink, 0, 1.9, 1.2, g); const c = mesh(box(.02, .7, .02), ink, 0, 1.55, 1.2, g); mesh(cg, cols[1], 0, 1.18, 1.2, g); g.userData.t = t; s.scene.add(g); return g; });
  const goal = new Map(); let run = null;
  quay = () => {
    let n = 0; const free = [];
    const here = ships.filter(a => plan[a.id][1] <= time && end(a.id) > time).sort((a, b) => plan[a.id][0] - plan[b.id][0]);
    ships.forEach(a => { const g = S[a.id], on = here.includes(a), soon = !on && time < plan[a.id][1] && time >= a.eta; g.visible = on || soon; const z = g.userData.z + (soon ? 2.6 : 0); if (on) g.position.x = plan[a.id][0] / U; else if (soon) g.position.x = clamp(plan[a.id][0] / U, 0, 18 - a.L / U); goal.set(g, ['z', z]); });
    here.forEach(a => { const c = plan[a.id][2]; for (let i = 0; i < c && n < CRANES; i++) goal.set(cr[n++], ['x', (plan[a.id][0] + a.L * (.28 + (c > 1 ? i / (c - 1) : .5) * .52)) / U]); });
    const last = n ? goal.get(cr[n - 1])[1] : 0; for (let i = n; i < CRANES; i++) goal.set(cr[i], ['x', Math.max(last + .6 * (i - n + 1), 17.7 - (CRANES - 1 - i) * .62)]);
    if (!run) run = s.tick(() => { let m = 0; for (const [g, [k, v]] of goal) { const d = v - g.position[k]; if (Math.abs(d) > .004) { g.position[k] += d * .16; m = 1; } else g.position[k] = v; } if (!m) { run = null; return false; } });
  };
}
draw(); views();
