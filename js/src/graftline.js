import { $, on, say, views, hm, download, clamp } from './lib.js';
import { stage, THREE, mat, mesh, box, cyl, slab, paint } from './stage.js';

const LIMIT = 240, T0 = 134; // Four hours of cold storage, counted from 02:14.
const legs = [
  { id: 'pack', team: 'Recovery team', name: 'Pack', min: 22, late: 0, to: 'courier' },
  { id: 'road1', team: 'Courier', name: 'Road to airport', min: 31, late: 0, to: 'courier' },
  { id: 'air', team: 'Flight crew', name: 'Flight', min: 68, late: 0, to: 'margin' },
  { id: 'road2', team: 'Second courier', name: 'Road to hospital', min: 24, late: 0, to: 'courier' },
  { id: 'prep', team: 'Theatre', name: 'Theatre', min: 25, late: 0, to: 'wall' }];
const risks = [
  { id: 'fog', leg: 'air', t: 'Fog holds the aircraft', d: 'Tower expects a slot at 03:42', by: 35 },
  { id: 'road', leg: 'road2', t: 'Ring road closed', d: 'Police escort follows the river instead', by: 14 },
  { id: 'sew', leg: 'prep', t: 'Scar tissue slows the surgeon', d: 'Recipient has had surgery before', by: 30 }];
const fixes = [
  { id: 'early', leg: 'prep', t: 'Open the recipient earlier', d: 'Longer anaesthetic, the surgeon must agree', by: -17 },
  { id: 'heli', leg: 'road2', t: 'Land on the hospital roof', d: 'Helicopter is crewed and waiting', by: -15 }];
const active = new Set(['fog']);
const log = [[T0, 'Recovery team', 'Cold storage started, clock opened', 70], [T0 + 6, 'Coordinator', 'Aircraft and both cars confirmed', 70], [T0 + 41, 'Flight crew', 'Fog holds the aircraft', 35]];
let now = 47;
const used = () => legs.reduce((s, l) => s + l.min + l.late, 0), spare = () => LIMIT - used();
const word = m => m < 0 ? 'The plan no longer fits' : m < 25 ? 'On time, with very little room' : 'On time';
const stamp = (who, what) => { log.push([T0 + now, who, what, spare()]); render(); };

function render() {
  legs.forEach(l => l.late = [...risks, ...fixes].filter(r => r.leg === l.id && active.has(r.id)).reduce((s, r) => s + r.by, 0));
  const m = spare(); let at = 0;
  $('#bar').innerHTML = legs.map(l => {
    const len = l.min + l.late, a = at; at += len; l.end = at;
    const st = now >= at ? 'done' : now >= a ? 'here' : '';
    return `<li class="${st} ${l.late > 0 ? 'late' : ''}" style="flex-grow:${Math.max(len, 16)}"><a href="#${l.to}" aria-label="${l.name}, ${len} minutes, ${l.team}${st === 'here' ? ', happening now' : st ? ', done' : ''}"><span>${l.name}</span><b ${l.late > 0 ? `data-late="${l.late}"` : ''}>${len}</b></a></li>`;
  }).join('') + `<li class="${m <= 0 ? 'none' : ''}" style="flex-grow:${Math.max(m, 16)}"><div class="left"><span>${m > 0 ? 'To spare' : 'Over by'}</span><b>${Math.abs(m)}</b></div></li>`;
  $('#clock').textContent = hm(T0 + now); $('#now').value = now; $('#now').setAttribute('aria-valuetext', hm(T0 + now));
  document.body.classList.toggle('low', m < 25); document.body.classList.toggle('late', m < 25);
  $('#verdict').textContent = word(m); $('#spare').textContent = m < 0 ? '−' + -m : m;
  const bad = legs.filter(l => l.late > 0).sort((a, b) => b.late - a.late)[0];
  $('#why').textContent = (bad ? `${bad.name} is using ${bad.late} minutes more than planned. ` : 'Every leg is running to plan. ') + `The heart is in place at ${hm(T0 + used())}. Cold storage runs out at ${hm(T0 + LIMIT)}.`;
  const row = r => `<button data-mod="${r.id}" aria-pressed="${active.has(r.id)}"><b>${r.t}</b><span>${r.d}</span><em>${r.by > 0 ? '+' : '−'}${Math.abs(r.by)} min</em></button>`;
  const f = document.activeElement?.dataset?.mod;
  $('#risks').innerHTML = risks.map(row).join(''); $('#fixes').innerHTML = fixes.map(row).join('');
  if (f) $(`[data-mod=${f}]`)?.focus();
  $('#teams').innerHTML = legs.map(l => `<li><b>${l.team}</b><p>${l.name} ends ${hm(T0 + l.end)}</p><p class="${l.late > 0 ? 'must' : ''}">${now >= l.end ? 'Done' : l.late > 0 ? l.late + ' min later than planned' : l.late < 0 ? -l.late + ' min quicker than planned' : 'As planned'}</p></li>`).join('');
  const door = legs[3].end;
  $('#arrive').textContent = `At your theatre door at ${hm(T0 + door)}, in place at ${hm(T0 + used())}. That is ${Math.floor(used() / 60)} h ${String(used() % 60).padStart(2, '0')} in cold storage, with ${m} minutes to spare.`;
  const cur = legs.find(l => now < l.end), land = door - now;
  $('#w1').textContent = cur ? `Now: ${cur.name.toLowerCase()}` : 'The heart is in the recipient';
  $('#w2').textContent = Math.max(land, 0); $('#w2s').textContent = land > 0 ? 'minutes until the heart is at the door' : 'minutes, the heart is here';
  $('#w3').innerHTML = [['At the door', hm(T0 + door)], ['In place no later than', hm(T0 + LIMIT)], ['To spare', m + ' min']].map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('');
  $('#log').innerHTML = [...log].reverse().map(r => `<tr><td>${hm(r[0])}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]} min</td></tr>`).join('');
}
on('click', '[data-mod]', b => {
  const r = [...risks, ...fixes].find(x => x.id === b.dataset.mod), was = active.has(r.id); was ? active.delete(r.id) : active.add(r.id);
  render(); stamp('Coordinator', (was ? 'No longer expected: ' : '') + r.t); say(`${spare()} minutes to spare. ${word(spare())}`);
});
$('#now').addEventListener('input', e => { now = +e.target.value; render(); });
on('click', '[data-ans]', b => { if (b.dataset.ans === 'Declined') { $('#reason').hidden = false; $('#why2').focus(); } else send('Accepted the heart for R 208'); });
$('#reason').addEventListener('submit', e => { e.preventDefault(); send('Declined the heart. ' + $('#why2').value); });
function send(t) { stamp('Surgeon', t); $('#reason').hidden = true; $('#answer').hidden = true; $('#sent').hidden = false; $('#sent').textContent = t + '. All five teams were told at ' + hm(T0 + now) + '.'; say($('#sent').textContent); }
$('#save').addEventListener('click', () => download('graftline-H4471.txt', 'Graftline record, heart H 4471\n\n' + log.map(r => `${hm(r[0])}  ${r[1]}: ${r[2]} (${r[3]} min to spare)`).join('\n')));

// Courier checklist
const steps = ['Seal number ends 4471', 'Label says heart, this way up', 'Inside is between 4 and 8 °C', 'Box is in my hands']; let step = 1;
const drawSteps = () => { $('#steps').innerHTML = steps.map((s, i) => `<li class="${i < step ? 'ok' : i === step ? 'cur' : ''}"><i aria-hidden="true">${i < step ? '✓' : i + 1}</i><span>${s}${i < step ? '<span class="sr">, confirmed</span>' : ''}</span></li>`).join(''); const h = $('#hold'); h.disabled = step === steps.length; $('span', h).textContent = h.disabled ? 'You have the heart' : 'Hold to confirm'; };
const next = () => { if (step >= steps.length) return; step++; drawSteps(); say(steps[step - 1] + ', confirmed'); if (step === steps.length) stamp('Courier', 'Took the box, seal and temperature checked'); };
let t; const hold = $('#hold');
hold.addEventListener('pointerdown', () => { if (hold.disabled) return; hold.classList.add('on'); t = setTimeout(() => { hold.classList.remove('on'); next(); }, 1000); });
for (const e of ['pointerup', 'pointerleave', 'pointercancel']) hold.addEventListener(e, () => { clearTimeout(t); hold.classList.remove('on'); });
hold.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) next(); });
drawSteps();

// Transport box, opened layer by layer
const layers = [['Closed', 'Seal intact. The probe reads 5.4 °C, steady for 41 minutes.'], ['Lid', 'The probe wire leaves through the lid, so the reading never needs the box open.'], ['Ice', 'Crushed ice surrounds the jar. It must never touch the heart.'], ['Jar', 'A rigid jar of cold solution keeps the heart from pressing on the walls.'], ['Heart', 'The heart floats in solution inside sterile bags.']];
const s = stage($('#boxStage'), { pos: [5.6, 4.6, 9.4], target: [0, 1.7, 0], fov: 35, shadow: 6, minPolar: .5, maxPolar: 1.5, narrow: 1.05, label: 'Transport box with lid, ice, jar and heart' });
let explode = () => {};
if (s) {
  const g = new THREE.Group(); s.scene.add(g);
  mesh(new THREE.CircleGeometry(30, 64).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#04231f', opacity: .28 }), 0, -1.02, 0, s.scene, false);
  const shell = mat('#f4f7f1', .45), dark = mat('#07443d', .5), coral = mat('#e8404f', .5), W = 3.4, D = 2.6, wall = .22, H = 2;
  for (const z of [1, -1]) mesh(slab(W + wall, H, wall, .06, .03), shell, 0, 0, z * D / 2, g);
  for (const x of [1, -1]) mesh(box(wall, H, D), shell, x * W / 2, 0, 0, g);
  mesh(box(W, .2, D), shell, 0, -.9, 0, g);
  document.fonts.load('700 20px Encode').finally(() => {
    const lab = paint(1024, 460, (c, w, h) => { c.fillStyle = '#07443d'; c.fillRect(0, 0, w, h); c.fillStyle = '#eff7f2'; c.font = '700 150px Encode, sans-serif'; c.fillText('HEART', 50, 190); c.font = '600 62px Encode, sans-serif'; c.fillText('H 4471', 54, 290); c.fillText('Human organ. Keep upright.', 54, 385); c.fillStyle = '#e8404f'; c.fillRect(800, 60, 160, 160); });
    mesh(new THREE.PlaneGeometry(2.35, 1.05), new THREE.MeshStandardMaterial({ map: lab, roughness: .6 }), 0, -.1, D / 2 + .125, g, false); s.draw();
  });
  for (const x of [-1, 1]) mesh(slab(.26, .62, .12, .05), dark, x * 1.45, .75, D / 2 + .15, g);
  const ice = new THREE.Group(), jar = new THREE.Group(), lid = new THREE.Group(), heart = new THREE.Group(); g.add(ice, jar, lid, heart);
  const top = mesh(slab(W + .3, D + .3, .34, .1, .05), shell, 0, 1.18, 0, lid); top.rotation.x = -Math.PI / 2;
  mesh(box(1.5, .12, .22), dark, 0, 1.62, 0, lid); for (const x of [-.7, .7]) mesh(box(.14, .3, .22), dark, x, 1.46, 0, lid);
  const probe = mesh(slab(.8, .42, .1, .06), dark, 1.05, 1.4, .85, lid); probe.rotation.x = -Math.PI / 2;
  const ro = paint(256, 128, (c, w, h) => { c.fillStyle = '#d9f2e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#04231f'; c.font = '700 78px sans-serif'; c.fillText('5.4°', 48, 92); });
  mesh(new THREE.PlaneGeometry(.66, .3).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: ro }), 1.05, 1.465, .85, lid, false);
  const inst = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.2, 0), new THREE.MeshPhysicalMaterial({ color: '#dff3f4', roughness: .25, clearcoat: .6 }), 230), o = new THREE.Object3D();
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 230;) { const x = (rnd() - .5) * 2.8, z = (rnd() - .5) * 2, y = rnd() * 1.4 - .7; if (Math.hypot(x, z) < .92) continue; o.position.set(x, y, z); o.rotation.set(rnd() * 6, rnd() * 6, 0); o.scale.setScalar(.6 + rnd() * .7); o.updateMatrix(); inst.setMatrixAt(i++, o.matrix); }
  inst.castShadow = inst.receiveShadow = true; inst.frustumCulled = false; ice.add(inst);
  const glass = new THREE.MeshPhysicalMaterial({ color: '#bfe9e2', roughness: .08, transparent: true, opacity: .3, side: 2, depthWrite: false, clearcoat: 1 });
  mesh(cyl(.74, .74, 1.4, 48), glass, 0, 0, 0, jar, false); const cap = mesh(cyl(.8, .8, .2, 48), coral, 0, .78, 0, jar); mesh(cyl(.72, .72, .06, 48), mat('#8fcfc4', .4), 0, -.68, 0, jar);
  // Heart: one sculpted mass with vessels
  const hg = new THREE.SphereGeometry(.46, 64, 48), p = hg.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const y = v.y / .46, k = .62 + .42 * Math.sqrt(Math.max(0, (y + 1) / 2)); v.x = v.x * k * 1.12 + (1 - y) * -.07; v.z *= k * .92; v.y *= 1.22; v.z -= Math.sign(v.z) * Math.exp(-((v.x - v.y * .25) ** 2) / .003) * .035; p.setXYZ(i, v.x, v.y, v.z); } hg.computeVertexNormals();
  const flesh = mat('#b5323f', .38), fat = mat('#e9c27e', .5), art = mat('#e26a67', .4), vein = mat('#5d6fa8', .42);
  mesh(hg, flesh, 0, 0, 0, heart); mesh(new THREE.SphereGeometry(.2, 32, 24), flesh, .3, .4, .05, heart); mesh(new THREE.SphereGeometry(.2, 32, 24), flesh, -.28, .4, .05, heart);
  const tube = (pts, r, m) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a))), 40, r, 16), m, 0, 0, 0, heart);
  tube([[0, .4, 0], [.02, .74, .02], [.16, .9, 0], [.34, .8, -.05], [.36, .62, -.1]], .1, art); tube([[.1, .38, .18], [.04, .62, .2], [-.12, .74, .08]], .085, vein); tube([[-.26, .45, -.02], [-.27, .82, -.02]], .075, vein);
  tube([[.06, .42, .38], [.03, .1, .45], [-.05, -.22, .36], [-.12, -.45, .16]], .018, fat); tube([[.03, .1, .45], [.2, -.1, .38], [.22, -.3, .24]], .013, art); tube([[.06, .3, .41], [-.16, .12, .4], [-.28, -.08, .28]], .013, art);
  heart.scale.setScalar(.82); heart.position.y = -.1;
  const part = (k, a, b) => clamp((k - a) / (b - a), 0, 1);
  explode = k => {
    const a = part(k, 0, .3), b = part(k, .25, .55), c = part(k, .5, .8), d = part(k, .75, 1);
    lid.position.y = a * 3.3; lid.rotation.z = a * .1; ice.position.y = b * .7; jar.position.y = c * 1.75; cap.position.y = .78 + d * .75;
    heart.position.set(d * .2, -.1 + c * 1.75 + d * .1, d * 1.7); heart.scale.setScalar(.82 + d * .7); heart.rotation.y = d * .4; s.draw();
  };
}
const open = v => { const i = v < 4 ? 0 : v < 32 ? 1 : v < 57 ? 2 : v < 82 ? 3 : 4; $('#layer').textContent = layers[i][0]; $('#layerText').textContent = layers[i][1]; explode(v / 100); };
$('#open').addEventListener('input', e => open(+e.target.value)); open(0);
render(); views();
