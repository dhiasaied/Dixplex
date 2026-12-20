import { $, $$, on, say, views, clamp } from './lib.js';
import { stage, THREE, mat, mesh, box, cyl, paint } from './stage.js';

// Pulses: vibration, pause, vibration … in milliseconds
const PU = { on: ['Keep going', [60, 220, 60, 220, 60], 'Small steps, evenly spaced'], left: ['Turn left', [320, 90, 60], 'Long, then short'], right: ['Turn right', [60, 90, 320], 'Short, then long'], stop: ['Stop', [700], 'One long press'], down: ['Going down', [60, 60, 110, 60, 180, 60, 280], 'Each one heavier'], here: ['You are here', [60, 60, 60, 60, 60, 260, 60, 60, 60, 60, 60], 'Three quick taps, twice'] };
const steps = [
  { p: [-11, 0, 8], w: 'South entrance', d: 'Find the raised strip, then walk straight', f: 'Long ridges under your feet', h: 'Street noise behind you', u: 'on', s: 'street', pan: 0 },
  { p: [-11, 0, 2], w: 'First square of dots', d: 'Turn right at the dots', f: 'Round dots mean a choice', h: 'Gates beeping on your right', u: 'right', s: 'beep', pan: .9 },
  { p: [-3.4, 0, 2], w: 'Ticket gates', d: 'Tap your card, the wide gate is open', f: 'Smooth floor for four steps', h: 'Two beeps close in front', u: 'on', s: 'beep', pan: 0 },
  { p: [8, 0, 2], w: 'Second square of dots', d: 'Turn left toward the hum', f: 'Dots again, then ridges', h: 'Escalator humming on your left', u: 'left', s: 'hum', pan: -.9 },
  { p: [8, 0, -4.6], w: 'Top of the escalator', d: 'Going down, hold the rail on your right', f: 'A metal comb, then moving steps', h: 'Hum all around you', u: 'down', s: 'hum', pan: 0 },
  { p: [8, -3, -12.4], w: 'Foot of the escalator', d: 'Stop. Your train moved to platform 2', f: 'Dots under both feet', h: 'A low voice repeats the change', u: 'stop', s: 'voice', pan: .2, alert: 1 },
  { p: [8, -3, -18.4], w: 'Island platform', d: 'Walk to the far side, then turn left', f: 'Ridges cross the platform', h: 'Air from the tunnel on your face', u: 'left', s: 'wind', pan: -.3 },
  { p: [-1, -3, -18.4], w: 'Platform 2, middle door', d: 'You are here. The door opens in front', f: 'Dots show the platform edge', h: 'Doors chime to your right', u: 'here', s: 'chime', pan: .5 }];
let at = 3, vib = null, ctx = null;

// Sounds made on the spot, placed left or right
function sound(st) {
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx ||= new A(); ctx.resume(); const t = ctx.currentTime, pan = ctx.createStereoPanner(), g = ctx.createGain(); pan.pan.value = st.pan; g.gain.value = .16; g.connect(pan).connect(ctx.destination);
  const tone = (f, a, d, type = 'sine', v = 1) => { const o = ctx.createOscillator(), e = ctx.createGain(); o.type = type; o.frequency.value = f; e.gain.setValueAtTime(0, t + a); e.gain.linearRampToValueAtTime(v, t + a + .03); e.gain.setValueAtTime(v, t + a + d - .05); e.gain.linearRampToValueAtTime(0, t + a + d); o.connect(e).connect(g); o.start(t + a); o.stop(t + a + d); };
  const noise = (f, d) => { const b = ctx.createBuffer(1, ctx.sampleRate * d, ctx.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * Math.sin(i / c.length * Math.PI); const n = ctx.createBufferSource(), q = ctx.createBiquadFilter(); n.buffer = b; q.type = 'lowpass'; q.frequency.value = f; n.connect(q).connect(g); n.start(t); };
  ({ street: () => noise(700, 1.6), wind: () => noise(380, 1.8), beep: () => { tone(1250, 0, .12); tone(1250, .25, .12); }, hum: () => { tone(82, 0, 1.6, 'sawtooth', .5); tone(123, 0, 1.6, 'triangle', .8); }, voice: () => { tone(210, 0, .25, 'triangle'); tone(180, .3, .3, 'triangle'); tone(150, .7, .4, 'triangle'); }, chime: () => { tone(880, 0, .4); tone(660, .4, .6); } })[st.s]();
}
const feel = p => { navigator.vibrate?.(p); vib?.(p); };
const dots = (p, h = 60, w = 300) => { const T = p.reduce((a, b) => a + b, 0), k = w / Math.max(T, 900); let x = 0; return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${p.map((d, i) => { const o = i % 2 ? '' : `<rect x="${x * k}" y="${h * .18}" width="${Math.max(d * k, 15)}" height="${h * .64}" rx="${Math.min(h * .32, Math.max(d * k, 15) / 2)}" fill="currentColor"/>`; x += d; return o; }).join('')}</svg>`; };
// A printed score: what the hand feels below, what the ears get above, left and right kept
function score(st) {
  const p = PU[st.u][1], T = p.reduce((a, b) => a + b, 0), k = 430 / Math.max(T, 900); let x = 84, v = ''; p.forEach((d, i) => { if (!(i % 2)) v += `<rect x="${x}" y="112" width="${Math.max(12, d * k)}" height="34" rx="${Math.min(17, Math.max(12, d * k) / 2)}" fill="#1b2bd6"/>`; x += d * k; });
  const y = 46 + st.pan * 26, wv = { hum: 22, street: 8, wind: 10, beep: 2, voice: 5, chime: 2 }[st.s]; let w = `M84 ${y}`; for (let i = 0; i < wv; i++) { const q = 430 / wv; w += `q${q / 4} ${i % 3 ? -15 : -22} ${q / 2} 0t${q / 2} 0`; }
  return `<svg viewBox="0 0 520 156" role="img" aria-label="${st.h}. Pulse: ${PU[st.u][2]}"><g stroke="#05083a" stroke-width="1.5"><path d="M84 20h430M84 46h430M84 72h430" opacity=".3"/><path d="M84 12v138"/></g><g font-family="Onest" font-weight="700" font-size="15" fill="#05083a"><text x="0" y="25">Left ear</text><text x="0" y="77">Right ear</text><text x="0" y="135">Hand</text></g><path d="${w}" fill="none" stroke="#05083a" stroke-width="5" stroke-linecap="round"/>${v}</svg>`;
}
let go = () => {};
function draw(quiet) {
  const s = steps[at]; $('#where').textContent = `${s.w}, ${at + 1} of ${steps.length}`; $('#do').textContent = s.d; $('#senses').innerHTML = `<div><dt>Feel</dt><dd>${s.f}</dd></div><div><dt>Hear</dt><dd>${s.h}</dd></div>`;
  $('#score').innerHTML = score(s); $('#scoreT').textContent = `Pulse: ${PU[s.u][0].toLowerCase()}`; $('#back').disabled = !at; $('#next').textContent = at === steps.length - 1 ? 'Start again' : 'Next step'; go(at); if (!quiet) { say(`${s.w}. ${s.d}. ${s.f}. ${s.h}.`); feel(PU[s.u][1]); sound(s); }
}
$('#next').onclick = () => { at = (at + 1) % steps.length; draw(); }; $('#back').onclick = () => { at = Math.max(0, at - 1); draw(); };
$('#me').onclick = () => { const s = steps[at]; const t = `You are at ${s.w.toLowerCase()}. ${steps.length - 1 - at} steps to your door. Last thing you passed: ${at ? steps[at - 1].w.toLowerCase() : 'the street'}.`; $('#do').textContent = t; say(t); feel(PU.here[1]); };
$('#play').onclick = () => { feel(PU[steps[at].u][1]); sound(steps[at]); };

$('#words').innerHTML = Object.entries(PU).map(([k, p]) => `<button data-p="${k}">${p[0]}${dots(p[1], 66, 280)}<span>${p[2]}</span></button>`).join('');
const shake = (el, p) => { let t = 0; p.forEach((d, i) => { if (!(i % 2)) setTimeout(() => el.animate([{ transform: 'translate(0)' }, { transform: 'translate(3px,-2px)' }, { transform: 'translate(-3px,2px)' }, { transform: 'translate(0)' }], { duration: 50, iterations: Math.max(1, d / 50) }), t); t += d; }); };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
on('click', '[data-p]', b => { feel(PU[b.dataset.p][1]); $$('.hit').forEach(x => x.classList.remove('hit')); b.classList.add('hit'); if (!calm) shake(b, PU[b.dataset.p][1]); say(PU[b.dataset.p][2]); });
let want = '', score2 = [0, 0];
$('#opts').innerHTML = Object.entries(PU).map(([k, p]) => `<button data-o="${k}" disabled>${p[0]}</button>`).join('');
$('#ask').onclick = e => { const k = Object.keys(PU).filter(x => x !== want); want = k[Math.random() * k.length | 0]; $$('#opts button').forEach(b => b.disabled = false); $('#res').textContent = 'Wait for it, then choose.'; feel(PU[want][1]); if (!calm) shake(e.target, PU[want][1]); e.target.textContent = 'Send it again'; };
on('click', '[data-o]', b => { if (!want) return; score2[1]++; const ok = b.dataset.o === want; if (ok) { score2[0]++; $('#res').textContent = `Yes, ${PU[want][0].toLowerCase()}. ${score2[0]} right out of ${score2[1]}.`; want = ''; $$('#opts button').forEach(x => x.disabled = true); $('#ask').textContent = 'Send me another'; } else { $('#res').textContent = `Not that one. ${PU[b.dataset.o][2]} is “${PU[b.dataset.o][0].toLowerCase()}”. Feel it once more.`; feel(PU[want][1]); } });

// Help and the staff side share one queue
const queue = [{ n: 'Bashir', t: 'Walk with me to the train', w: 'North entrance', m: 4 }]; let mine = null, tick;
const asks = ['Walk with me to the train', 'Describe what is in front of me', 'Something is blocking the strip'];
function help() { if (!mine) { $('#helpH').textContent = 'What would help?'; $('#helpB').innerHTML = asks.map((a, i) => `<button data-help="${i}">${a}</button>`).join(''); return; } $('#helpH').textContent = mine.by ? 'Amina is on her way' : 'We asked the station team'; $('#helpB').innerHTML = `<div class="come">${mine.by ? `<b>${mine.m} min</b><p>She will say “Leila, I am Amina” before anything else. Stay where you are, at the ${mine.w.toLowerCase()}.</p>` : `<p>They know you are at the ${mine.w.toLowerCase()}. Your phone pulses once when somebody answers.</p>`}</div><button data-cancel>I no longer need help</button>`; }
function staff() { $('#queue').innerHTML = queue.map((q, i) => `<article class="rq ${q.by ? 'mine' : ''}"><h2>${q.n}</h2><p>${q.t}</p><p><b>${q.w}</b>, ${q.m} minutes on foot</p>${q.by ? '<p><b>You are on your way.</b></p>' : `<button data-take="${i}">I am going</button>`}</article>`).join(''); }
on('click', '[data-help]', b => { mine = { n: 'Leila', t: asks[b.dataset.help], w: steps[at].w, m: 2 }; queue.unshift(mine); help(); staff(); say($('#helpH').textContent); clearTimeout(tick); tick = setTimeout(() => { if (mine) { mine.by = 1; help(); staff(); feel([300]); say('Amina is on her way'); } }, 2600); });
on('click', '[data-cancel]', () => { queue.splice(queue.indexOf(mine), 1); mine = null; help(); staff(); }); on('click', '[data-take]', b => { queue[b.dataset.take].by = 1; staff(); help(); });

// The station as a tactile model
const s = stage($('#station'), { pos: [-19, 24, 28], target: [0, -1, -4], fov: 31, shadow: 22, sun: [-10, 24, 12], sunI: 2, env: .55, minPolar: .4, maxPolar: 1.25, narrow: .98, label: 'Model of the station with the raised strip, the escalator and the platforms' });
if (s) {
  const wh = mat('#f3f4ff', .75), soft = mat('#c4caf8', .8), deep = mat('#0d1584', .7), dot = mat('#ffe873', .55), ink = mat('#05083a', .6), bl = mat('#4a5af0', .6), g = s.scene;
  mesh(box(30, .5, 17), wh, 0, -.25, 2.5, g); mesh(box(30, .5, 10), wh, 0, -3.25, -16.4, g); mesh(box(30, .3, 12.5), deep, 0, -4.1, -20.2, g); mesh(box(30, 2.6, .4), soft, 0, -1.8, -5.8, g);
  for (const z of [-10.6, -22.4]) for (const r of [-.6, .6]) mesh(box(30, .1, .14), soft, 0, -3.9, z + r, g);
  // Escalators: cut in the concourse shown as a dark well
  mesh(box(4.6, .06, 1.6), ink, 8, .02, -5.3, g, false); for (const x of [7, 9.2]) { for (let i = 0; i < 16; i++) mesh(box(1.5, .2, .52), i % 2 ? ink : deep, x, -.1 - i * .19, -5.9 - i * .42, g); for (const q of [-.86, .86]) { const r = mesh(box(.14, .5, 7.4), bl, x + q, -1.15, -9.1, g); r.rotation.x = -.424; } }
  // Raised strips
  const P = steps.map(q => new THREE.Vector3(...q.p)), o = new THREE.Object3D(), ridge = [], dt = [], pads = [1, 3, 4, 5, 6, 7]; const line = (a, b) => { const n = Math.floor(a.distanceTo(b) / .5), al = Math.abs(a.x - b.x) > Math.abs(a.z - b.z); for (let i = 2; i < n - 1; i++) for (const q of [-.36, -.12, .12, .36]) { o.position.lerpVectors(a, b, i / n); o.position.y += .05; if (al) o.position.z += q; else o.position.x += q; o.rotation.y = al ? Math.PI / 2 : 0; o.updateMatrix(); ridge.push(o.matrix.clone()); } };
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4], [5, 6], [6, 7]]) line(P[a], P[b]); line(P[5], new THREE.Vector3(-6, -3, -12.4)); o.rotation.set(0, 0, 0); for (const i of pads) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { o.position.set(P[i].x + a * .27, P[i].y + .05, P[i].z + b * .27); o.updateMatrix(); dt.push(o.matrix.clone()); }
  for (let x = -14.4; x < 14.6; x += .55) for (const z of [-11.8, -20.9]) { o.position.set(x, -2.96, z); o.updateMatrix(); dt.push(o.matrix.clone()); }
  const inst = (geo, l) => { const m = new THREE.InstancedMesh(geo, dot, l.length); l.forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); }; inst(box(.13, .09, .42), ridge); inst(cyl(.085, .105, .1, 14), dt);
  // Gates, walls, kiosk, columns, lift
  for (let z = -4; z <= 8; z += 1.55) mesh(box(1.7, 1.05, .34), z > .6 && z < 1 ? dot : bl, -3.4, .52, z + .2, g); mesh(box(.3, 3, 1.8), soft, -14.8, 1.5, 4, g); mesh(box(.3, 3, 6), soft, -14.8, 1.5, -2.8, g); mesh(box(9, 3, .3), soft, 4, 1.5, 10.8, g); mesh(box(4.2, 2.2, 2.4), bl, 1.6, 1.1, 8, g); mesh(box(4.7, .22, 3), wh, 1.6, 2.3, 7.8, g); mesh(box(3, 3.4, 2.6), soft, 13, 1.7, -4, g); mesh(box(1.4, 2.4, .1), ink, 13, 1.2, -2.66, g); for (const x of [-11, -2, 13]) mesh(cyl(.28, .28, 2.9), wh, x, -1.6, -16, g); for (const [x, z] of [[-8, -2.5], [-8, 7.6], [3, -2.5]]) mesh(cyl(.3, .3, 3), soft, x, 1.5, z, g);
  // Train at platform 2
  const tr = new THREE.Group(); tr.position.set(0, -3.6, -22.5); g.add(tr); for (const x of [-7.4, 7.4]) { mesh(box(14.2, 2.9, 2.4), dot, x, 1.75, 0, tr); mesh(box(14.3, .85, 2.46), ink, x, 2.2, 0, tr); mesh(box(13.8, .3, 2.1), wh, x, 3.3, 0, tr); for (const d of [-4.6, 0, 4.6]) mesh(box(1.3, 2.2, 2.5), wh, x + d, 1.65, 0, tr); }
  document.fonts.load('700 40px Unbounded').finally(() => { for (const [n, x, z] of [['4', -9, -12.9], ['2', 12, -19.9]]) { mesh(box(.14, 2.6, .14), ink, x, -1.7, z, g); mesh(new THREE.BoxGeometry(1.7, 1.7, .16), [deep, deep, deep, deep, new THREE.MeshStandardMaterial({ map: paint(256, 256, (c, w) => { c.fillStyle = '#0d1584'; c.fillRect(0, 0, w, w); c.fillStyle = '#fff0a0'; c.font = '700 170px Unbounded'; c.textAlign = 'center'; c.fillText(n, w / 2, 190); }) }), deep], x, 0, z, g); } s.draw(); });
  // Traveller with a cane
  const me = new THREE.Group(); g.add(me); mesh(new THREE.CapsuleGeometry(.36, .95, 6, 20), ink, 0, 1.0, 0, me); mesh(new THREE.SphereGeometry(.29, 24, 18), wh, 0, 1.98, 0, me); mesh(box(.5, .62, .26), bl, 0, 1.2, -.36, me); const cane = new THREE.Group(); cane.position.set(.34, 1.15, .2); me.add(cane); const ck = mesh(cyl(.035, .035, 1.75), wh, 0, -.5, .62, cane); ck.rotation.x = -.95; mesh(new THREE.SphereGeometry(.08, 12, 10), mat('#ff5d5d'), 0, -1.05, 1.36, cane);
  const halo = mesh(new THREE.RingGeometry(.72, .95, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1b2bd6', transparent: true, opacity: .9, depthWrite: false }), 0, .09, 0, me, false);
  // Sound rings
  const src = { hum: [8, .4, -6.4], beep: [-3.4, 1.2, 1], voice: [4, -1.2, -15], wind: [-14, -1.6, -18], street: [-13, 1, 9.6], chime: [2, -2, -21] }, rings = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .055, 10, 64).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0d1584', transparent: true, depthTest: false })); g.add(m); return m; });
  let pulse = 0; vib = p => pulse = p.reduce((a, b) => a + b, 0) / 1000 + .2;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anim = (dt, t) => { const q = still ? .5 : t * .45; rings.forEach((r, i) => { const k = (q + i / 4) % 1; r.scale.setScalar(.4 + k * 2.9); r.material.opacity = (1 - k) * .85; }); cane.rotation.y = still ? 0 : Math.sin(t * 2.6) * .42; if (pulse > 0) { pulse -= dt; halo.scale.setScalar(1 + Math.random() * .3); } else halo.scale.setScalar(1); if (still) return false; }; s.tick(anim);
  let cur = P[at].clone(), run = 0; me.position.copy(cur);
  const offset = new THREE.Vector3(-19, 25, 33), tgt = new THREE.Vector3(); const frame = p => { tgt.set(p.x * .16, p.y * .3 - .8, p.z * .16 - 4.6); s.controls.target.copy(tgt); s.camera.position.copy(tgt).add(offset); s.controls.update(); };
  go = i => { const id = ++run, a = me.position.clone(), b = P[i], n = P[i + 1] || new THREE.Vector3(-1, -3, -22), from = me.rotation.y; offset.copy(s.camera.position).sub(s.controls.target); rings.forEach(r => r.position.set(...src[steps[i].s])); const face = Math.atan2(n.x - b.x, n.z - b.z); let d = face - from; d = Math.atan2(Math.sin(d), Math.cos(d)); s.ease(a.distanceTo(b) > .1 ? 1100 : 10, k => { if (id !== run) return; me.position.lerpVectors(a, b, k); me.rotation.y = from + d * k; frame(me.position); if (still) anim(0, 0); }); };
  frame(P[at]);
}
draw(true); help(); staff(); views();
