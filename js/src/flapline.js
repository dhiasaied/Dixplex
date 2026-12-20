import { $, $$, on, esc, say, views, press, clamp, download } from './lib.js';
import { stage, THREE, mat, mesh, box } from './stage.js';

const LINES = [
  { who: 'Mara', en: 'I never said you could come back.', dur: 2.2, fr: ['Je n’ai jamais dit que tu pouvais revenir.', 'Personne ne t’a permis de revenir.', 'Tu n’as jamais eu ma permission.'], es: ['Nunca dije que podías volver.', 'Nadie te pidió que volvieras.', 'Yo nunca te di mi permiso.'], ar: ['لم أقل أبدًا إن بإمكانك العودة.', 'لم أسمح لك بالعودة.', 'لم أقل أبدًا إنك مرحب بك.'] },
  { who: 'Mara', en: 'The boat leaves at dawn.', dur: 1.5, fr: ['Le bateau partira demain matin à l’aube.', 'Le bateau part à l’aube.', 'On part à l’aube.'], es: ['El barco zarpa mañana al amanecer.', 'El barco sale al alba.', 'Zarpamos al alba.'], ar: ['سوف يغادر القارب غدًا مع أول الفجر.', 'يبحر المركب عند الفجر.', 'المركب يبحر فجرًا.'] },
  { who: 'Mara', en: 'Put the letter back, Marie.', dur: 1.9, fr: ['Repose cette lettre où tu l’as prise, Marie.', 'Remets la lettre, Marie.', 'Pose la lettre, Marie.'], es: ['Vuelve a poner la carta en su sitio, Marie.', 'Pon la carta en su lugar, Marie.', 'Deja la carta, Marie.'], ar: ['أرجعي الرسالة إلى مكانها الآن يا ماري.', 'ضعي الرسالة مكانها يا ماري.', 'أعيدي الرسالة يا ماري.'] }];
const LANG = { fr: 'Français', es: 'Español', ar: 'العربية' }, PACE = { en: .21, fr: .185, es: .18, ar: .2 };
const sel = { l: 0, lang: 'fr', pick: {}, own: {} }; let src = 'dub', pos = 0, playing = 0;
const key = (l = sel.l, g = sel.lang) => l + g;

// Reads a line as mouth shapes: lips closed, teeth on lip, open, wide, round
function read(text, g) {
  return text.replace(/[.,!?؟،]/g, '').split(/\s+/).filter(Boolean).map(w => {
    const s = []; let x = w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '');
    if (g === 'ar') { const c = x.replace(/^ال/, 'ل'); const n = Math.max(1, Math.round(c.length / 1.9)); for (let i = 0; i < n; i++) { const p = c.slice(Math.floor(i * c.length / n), Math.floor((i + 1) * c.length / n)); s.push({ c: /[مب]/.test(p) ? 'M' : /ف/.test(p) ? 'F' : '', v: /[وؤ]/.test(p) ? 'O' : /[يىئ]/.test(p) ? 'E' : 'A' }); } return { w, s }; }
    if (g === 'fr') x = x.replace(/(?<=[a-z]{2})(e|es|ent)$/, ''); if (g === 'en') x = x.replace(/(?<=[a-z]{2})e$/, '');
    const m = [...x.matchAll(/([^aeiouy]*)([aeiouy]+)([^aeiouy]*$)?/g)]; if (!m.length) return { w, s: [{ c: /[mbp]/.test(x) ? 'M' : /[fv]/.test(x) ? 'F' : '', v: 'E', mute: 1 }] };
    m.forEach(k => { s.push({ c: /[mbp]/.test(k[1]) ? 'M' : /[fv]/.test(k[1]) ? 'F' : '', v: /ou|^o|u|o/.test(k[2]) ? 'O' : /a/.test(k[2]) ? 'A' : 'E', e: /[mbp]/.test(k[3] || '') ? 'M' : '' }); }); return { w, s };
  });
}
function plan(text, g, dur) {
  const ws = read(text, g), n = ws.reduce((a, w) => a + w.s.length, 0) || 1, step = dur / n; let t = 0; const key = [{ t: 0, v: 'X' }], words = [];
  for (const w of ws) { const a = t; for (const s of w.s) { if (s.c) key.push({ t: t + step * .08, v: s.c }); key.push({ t: t + step * .5, v: s.v }); if (s.e) key.push({ t: t + step * .94, v: s.e }); t += step; } words.push({ w: w.w, a: a / dur, b: t / dur }); }
  key.push({ t: dur, v: 'X' }); return { words, key, n, speed: n * PACE[g] / dur };
}
function judge(text, g, l = LINES[sel.l]) {
  const p = plan(text, g, l.dur), e = plan(l.en, 'en', l.dur), want = e.key.filter(k => k.v === 'M').filter((k, i, a) => !i || k.t - a[i - 1].t > .15), have = p.key.filter(k => k.v === 'M'); const hit = want.filter(k => have.some(h => Math.abs(h.t - k.t) < .2)).length;
  const sp = Math.abs(p.speed - 1), score = Math.round(clamp(100 - Math.max(0, sp - .06) * 170, 0, 100) * .65 + (want.length ? hit / want.length : 1) * 35);
  return { ...p, hit, want: want.length, score, good: score >= 75 };
}
const text = (l = sel.l, g = sel.lang) => sel.own[key(l, g)] || LINES[l][g][sel.pick[key(l, g)] ?? best(l, g)];
const best = (l, g) => LINES[l][g].map((t, i) => [judge(t, g, LINES[l]).score, i]).sort((a, b) => b[0] - a[0])[0][1];

// Mouth pictures for the timeline
const lip = { X: 'M8 30q22-7 44 0q-22 7-44 0Z', M: 'M8 30q22-9 44 0q-22 9-44 0Z', F: 'M10 26q20-10 40 0q-4 13-20 13t-20-13Z', A: 'M12 28q18-22 36 0q2 24-18 24t-18-24Z', E: 'M4 26q26-12 52 0q-6 18-26 18t-26-18Z', O: 'M20 30a10 13 0 0 1 20 0a10 13 0 0 1-20 0Z' }, holes = { X: '', M: '<path d="M10 30h40" stroke="#26071f" stroke-width="3"/>', F: '<path d="M18 29h24v5H18z" fill="#fff3e0"/>', A: '<ellipse cx="30" cy="35" rx="11" ry="11" fill="#26071f"/>', E: '<path d="M13 28q17-6 34 0q-5 9-17 9t-17-9Z" fill="#26071f"/><path d="M18 28h24v4H18z" fill="#fff3e0"/>', O: '<ellipse cx="30" cy="30" rx="5" ry="7.5" fill="#26071f"/>' };
const icon = v => `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="${lip[v]}" fill="#f2432b"/>${holes[v]}</svg>`;
const JOIN = /[بتثجحخسشصضطظعغفقكلمنهي](?=[\u0621-\u064a])/;
// Stretch each word to its time: width axis for Latin, a longer joining stroke (kashida) for Arabic
function stretch(root, g) {
  $$('.w', root).forEach(b => {
    const s = b.firstElementChild, W = b.clientWidth - 8; if (W < 4) return; s.style.transform = ''; s.style.fontStretch = '100%';
    if (g === 'ar') { const w = b.dataset.w; s.textContent = w; let n = 0; while (s.offsetWidth < W * .9 && n < 40 && JOIN.test(w)) { n++; s.textContent = w.replace(JOIN, m => m + 'ـ'.repeat(n)); } if (n && s.offsetWidth > W) s.textContent = w.replace(JOIN, m => m + 'ـ'.repeat(n - 1)); }
    else { let lo = 50, hi = 150; for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; s.style.fontStretch = m + '%'; s.offsetWidth > W ? hi = m : lo = m; } s.style.fontStretch = lo + '%'; }
    const r = W / s.offsetWidth; if (r < 1) s.style.transform = `scaleX(${r})`;
  });
}
const wordsHtml = (p, k = 100) => p.words.map(w => `<div class="w" data-w="${esc(w.w)}" style="inset-inline-start:calc(${w.a * k}% + 2px);width:calc(${(w.b - w.a) * k}% - 4px)"><span>${esc(w.w)}</span></div>`).join('');
let cur, orig;
function draw() {
  const l = LINES[sel.l], g = sel.lang, rtl = g === 'ar', t = text(); cur = judge(t, g); orig = plan(l.en, 'en', l.dur);
  $('#pickLine').innerHTML = LINES.map((_, i) => `<button data-line="${i}" aria-pressed="${i === sel.l}">Line ${14 + i}</button>`).join(''); $('#pickLang').innerHTML = Object.entries(LANG).map(([k, v]) => `<button data-lang="${k}" lang="${k}" aria-pressed="${k === g}">${v}</button>`).join('');
  $('#orig').textContent = l.en;
  $('#alts').innerHTML = l[g].map((a, i) => { const j = judge(a, g); return `<button data-alt="${i}" lang="${g}" dir="${rtl ? 'rtl' : 'ltr'}" class="${j.good ? 'good' : ''}" aria-pressed="${!sel.own[key()] && a === t}"><b>${a}</b><small lang="en" dir="ltr">${j.speed > 1.08 ? `${Math.round((j.speed - 1) * 100)} percent too fast` : j.speed < .85 ? `${Math.round((1 - j.speed) * 100)} percent slower than speech` : 'Comfortable speed'}, ${j.hit} of ${j.want} closed lips land</small><em>${j.score}</em></button>`; }).join('');
  if (document.activeElement !== $('#own')) $('#own').value = sel.own[key()] || ''; $('#own').dir = rtl ? 'rtl' : 'ltr'; $('#own').lang = g;
  $('#band').dir = rtl ? 'rtl' : 'ltr'; $('#rowEn').innerHTML = wordsHtml(orig); $('#rowDub').innerHTML = wordsHtml(cur); $('#rowDub').className = 'row dub' + (cur.good ? '' : ' off'); $('#rowDub').lang = g;
  $('#mouth').innerHTML = orig.key.filter(k => k.v !== 'X').map(k => `<span style="position:absolute;inset-inline-start:${k.t / l.dur * 100}%">${icon(k.v)}</span>`).join('');
  stretch($('#rowEn'), rtl ? 'en' : 'en'); stretch($('#rowDub'), g);
  $('#verdict').innerHTML = `<b>${cur.good ? 'This line fits' : cur.speed > 1.08 ? 'Too long for this mouth' : 'The lips give it away'}</b>${cur.good ? `${cur.n} syllables in ${l.dur} seconds, ready for the booth.` : cur.speed > 1.08 ? `${cur.n} syllables do not fit in ${l.dur} seconds. Cut a word before you book the studio.` : 'She closes her lips where this line has none. Look for a word with m, b or p.'}`;
  at(pos); other();
}
on('click', '[data-line]', b => { sel.l = +b.dataset.line; pos = 0; draw(); $(`[data-line="${sel.l}"]`).focus(); }); on('click', '[data-lang]', b => { sel.lang = b.dataset.lang; draw(); $(`[data-lang=${sel.lang}]`).focus(); });
on('click', '[data-alt]', b => { const i = +b.dataset.alt; sel.pick[key()] = i; delete sel.own[key()]; draw(); $(`[data-alt="${i}"]`).focus(); say(`Fit ${cur.score} of 100`); });
$('#own').oninput = e => { const v = e.target.value.trim(); if (v) sel.own[key()] = v; else delete sel.own[key()]; draw(); };
on('click', '[data-src]', b => { src = b.dataset.src; press(b, '[data-src]'); at(pos); });
$('#seek').oninput = e => { stop(); at(e.target.value / 1000); };
let face = () => {};
function at(p) {
  pos = p; const l = LINES[sel.l]; $('#head2').style.insetInlineStart = p * 100 + '%'; $('#seek').value = p * 1000; $('#seek').setAttribute('aria-valuetext', (p * l.dur).toFixed(1) + ' seconds');
  const d = src === 'dub' ? cur : orig; $('#sub').innerHTML = `<span dir="auto">${esc(src === 'dub' ? text() : l.en)}</span>`;
  const t = p * l.dur, i = Math.max(0, d.key.findIndex(k => k.t > t) - 1), a = d.key[p >= 1 ? d.key.length - 1 : i], b = d.key[Math.min(d.key.length - 1, i + 1)]; face(a.v, b.v, clamp((t - a.t) / (b.t - a.t || 1), 0, 1));
}
const stop = () => { cancelAnimationFrame(playing); playing = 0; $('#play').textContent = 'Play the mouth'; };
$('#play').onclick = () => { if (playing) return stop(); const t0 = performance.now() - (pos >= .99 ? 0 : pos) * LINES[sel.l].dur * 1400; $('#play').textContent = 'Stop'; const f = n => { const p = (n - t0) / (LINES[sel.l].dur * 1400); if (p >= 1) { at(1); return stop(); } at(p); playing = requestAnimationFrame(f); }; playing = requestAnimationFrame(f); };

function other() {
  const g = sel.lang, pr = $('#prompt'); pr.dir = g === 'ar' ? 'rtl' : 'ltr'; pr.lang = g; pr.innerHTML = `<div id="roll">${wordsHtml(cur, 260)}</div>`; if (pr.clientWidth) { stretch(pr, g); roll(-.08); }
  $('#takeList').innerHTML = takes.map((k, i) => { let v = ''; for (let x = 0; x < 120; x++) { const h = 6 + Math.abs(Math.sin(x * .9 + i * 3) * Math.sin(x * .13 + i)) * 60; v += `<rect x="${x * 5}" y="${35 - h / 2}" width="3.4" height="${h}" fill="currentColor"/>`; } return `<div class="tk ${i === take ? 'on' : ''}"><h2>${i + 1}</h2><svg viewBox="0 0 600 70" preserveAspectRatio="none" aria-hidden="true">${v}</svg><p><b>${k[0]}</b><br>${k[1]}</p><button data-take="${i}" aria-pressed="${i === take}">${i === take ? 'Chosen' : 'Choose'}</button></div>`; }).join('');
  const all = LINES.flatMap((l, i) => Object.keys(LANG).map(k => ({ i, k, t: text(i, k), j: judge(text(i, k), k, l) }))), bad = all.filter(a => !a.j.good).length; $('#ckH').textContent = bad ? `${bad} of ${all.length} lines still show` : 'Nobody will notice the dub'; $('#ck').innerHTML = all.map(a => `<button class="ck" data-open="${a.i},${a.k}"><b>${14 + a.i}</b><span>${LINES[a.i].en}</span><span lang="${a.k}" dir="auto">${esc(a.t)}</span><em class="${a.j.good ? 'good' : ''}">${a.j.good ? 'Fits, ' : 'Look again, '}${a.j.score}</em></button>`).join('');
}
let take = 1; const takes = [['Starts well, ends early', 'Last word is gone before her lips close.'], ['Quiet, and right on the mouth', 'A small breath before the second word. Keep it.'], ['The angriest one', 'Good anger, but the picture shows her calm.']];
on('click', '[data-take]', b => { take = +b.dataset.take; other(); $(`[data-take="${take}"]`).focus(); });
on('click', '[data-open]', b => { const [i, k] = b.dataset.open.split(','); sel.l = +i; sel.lang = k; pos = 0; location.hash = 'fit'; setTimeout(draw, 30); });
$('#srt').onclick = () => { let t = 0; const f = s => `00:00:${String(s | 0).padStart(2, '0')},${String(Math.round(s % 1 * 1000)).padStart(3, '0')}`; download(`flapline-${sel.lang}.srt`, LINES.map((l, i) => { const a = t; t += l.dur + 1; return `${i + 1}\n${f(a)} --> ${f(a + l.dur)}\n${text(i, sel.lang)}`; }).join('\n\n')); };
$('#nm').innerHTML = [['Mara', 'Mara', 'Mara', 'مارا', 'Short first a, never Maura.'], ['Marie', 'Marie', 'Marie', 'ماري', 'She is from Brest, so the French form stays.'], ['Old Harbour', 'Vieux-Port', 'Puerto Viejo', 'المرسى القديم', 'A real place in the story, so it is translated.'], ['The Heron', 'Le Héron', 'La Garza', 'مالك الحزين', 'A boat. It needs an article in every language.']].map(r => `<tr><th scope="row">${r[0]}</th>${['fr', 'es', 'ar'].map((g, i) => `<td><button data-hear="${g}" lang="${g}" aria-label="Hear ${r[i + 1]}">${r[i + 1]}</button></td>`).join('')}<td>${r[4]}</td></tr>`).join('');
on('click', '[data-hear]', b => { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(b.textContent); u.lang = { fr: 'fr-FR', es: 'es-ES', ar: 'ar-SA' }[b.dataset.hear]; speechSynthesis.speak(u); });
// Booth: words travel to a fixed bar
const roll = p => { const r = $('#roll'); if (!r) return; const W = r.clientWidth; r.style.transform = `translateX(${(sel.lang === 'ar' ? -1 : 1) * (W * .26 - p * W * 2.6)}px)`; }; let bt = 0;
$('#go').onclick = () => { if (bt) { cancelAnimationFrame(bt); bt = 0; roll(-.08); $('#lamp').textContent = 'Ready'; $('#lamp').className = 'lamp'; $('#go').textContent = 'Start'; return; } $('#go').textContent = 'Stop'; const t0 = performance.now(), D = LINES[sel.l].dur; const f = n => { const t = (n - t0) / 1000 - 3; $('#lamp').textContent = t < 0 ? Math.ceil(-t) : t < D ? 'Speak' : 'Done'; $('#lamp').className = 'lamp' + (t >= 0 && t < D ? ' rec' : ''); roll(Math.max(t / D, t < 0 ? t * .12 : 0)); if (t > D + .7) { bt = 0; $('#go').textContent = 'Again'; return; } bt = requestAnimationFrame(f); }; bt = requestAnimationFrame(f); };

// The face. Lips are one tube bent through the mouth shapes.
const s = stage($('#head'), { pos: [2.2, .5, 9.4], target: [0, -.05, 0], fov: 27, shadow: 4, sun: [-4, 5, 7], sunI: 2.3, env: .45, minPolar: 1.1, maxPolar: 1.75, minAz: -.9, maxAz: .9, narrow: 1.05, label: 'A face that speaks the chosen line' });
if (s) {
  const skin = mat('#e9a27c', .62), hair = mat('#26071f', .55), red = mat('#d92c1f', .34), dark = new THREE.MeshBasicMaterial({ color: '#3a0712' }), cre = mat('#fff3e0', .4), g = new THREE.Group(); s.scene.add(g);
  const hg = new THREE.SphereGeometry(1.45, 96, 72), P = hg.attributes.position, v = new THREE.Vector3(), base = [];
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const y = v.y / 1.45; v.x *= y < 0 ? 1 - .3 * y * y * 1.25 : 1 - .06 * y; v.y *= y < 0 ? 1.22 : 1.12; v.z *= .95; const fr = Math.max(0, v.z / 1.4); v.z += .17 * Math.exp(-((v.x / .62) ** 2) - (((v.y + .62) / .42) ** 2)) * fr; for (const q of [-1, 1]) { v.z -= .2 * Math.exp(-(((v.x - q * .5) / .28) ** 2) - (((v.y - .3) / .2) ** 2)) * fr; v.z += .1 * Math.exp(-(((v.x - q * .72) / .3) ** 2) - (((v.y + .2) / .26) ** 2)) * fr; } v.z += .16 * Math.exp(-((v.x / .24) ** 2) - (((v.y + 1.36) / .2) ** 2)); base.push(v.x, v.y, v.z); P.setXYZ(i, v.x, v.y, v.z); } hg.computeVertexNormals(); mesh(hg, skin, 0, 0, 0, g);
  const nose = new THREE.Group(); nose.position.set(0, -.1, 1.36); g.add(nose); const br = mesh(new THREE.CapsuleGeometry(.1, .5, 8, 20), skin, 0, .18, .05, nose); br.rotation.x = -.22; mesh(new THREE.SphereGeometry(.165, 28, 20), skin, 0, -.12, .17, nose); for (const q of [-1, 1]) mesh(new THREE.SphereGeometry(.105, 20, 16), skin, q * .135, -.15, .08, nose);
  const lids = []; for (const q of [-1, 1]) { const e = new THREE.Group(); e.position.set(q * .5, .3, 1.02); e.rotation.y = q * .24; g.add(e); mesh(new THREE.SphereGeometry(.22, 32, 24).scale(1.18, .78, .8), cre, 0, 0, 0, e); mesh(new THREE.SphereGeometry(.115, 28, 20).scale(1, 1, .5), mat('#6a2a86', .25), -q * .02, 0, .145, e); mesh(new THREE.SphereGeometry(.058, 20, 16).scale(1, 1, .5), hair, -q * .02, 0, .19, e); const li = mesh(new THREE.SphereGeometry(.235, 32, 20, 0, 6.3, 0, .98).scale(1.2, .82, .88), mat('#cf7f62', .6), 0, .01, 0, e); li.rotation.x = .22; lids.push(li); const b = mesh(new THREE.CapsuleGeometry(.042, .4, 6, 12), hair, 0, .36, .06, e); b.rotation.z = Math.PI / 2 + q * -.12; mesh(new THREE.SphereGeometry(.26, 24, 16).scale(.5, 1, .7), skin, q * .93, -.32, -.95, e); mesh(new THREE.SphereGeometry(.1, 20, 16), red, q * .97, -.72, -.88, e); }
  const cap = new THREE.SphereGeometry(1.53, 72, 40, 0, Math.PI * 2, 0, 1.1), cp = cap.attributes.position; for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i); const f = Math.max(0, z) / 1.6; cp.setXYZ(i, x * 1.02, y * 1.1 + f * f * .28 + .1, z * .99 - .06); } cap.computeVertexNormals(); hair.side = 2; mesh(cap, hair, 0, 0, 0, g); mesh(new THREE.SphereGeometry(1.5, 48, 32).scale(1.04, 1.12, .72), hair, 0, -.02, -.5, g); mesh(new THREE.SphereGeometry(.62, 40, 28), hair, .1, 1.95, -.35, g);
  mesh(new THREE.CylinderGeometry(.58, .68, 1.2, 40), skin, 0, -2, -.25, g); mesh(new THREE.SphereGeometry(1.9, 56, 32).scale(1.15, .62, .62), mat('#f2432b', .75), 0, -3.35, -.3, g);
  // open, half width, lip roundness, teeth, forward
  const S = { X: [.03, .42, 0, 0, 0], M: [0, .4, 0, 0, .02], F: [.13, .4, 0, 1, 0], A: [.5, .4, .1, .4, 0], E: [.22, .54, 0, 1, 0], O: [.3, .22, 1, 0, .1] };
  const m = new THREE.Group(); m.position.set(0, -.74, 1.47); g.add(m); let lips, hole, teeth = mesh(box(.5, .09, .05), cre, 0, 0, -.04, m, false), tongue = mesh(new THREE.SphereGeometry(.17, 24, 16).scale(1.2, .5, .6), mat('#c2404a', .4), 0, 0, -.1, m, false); let st = [...S.X];
  const shape = q => { const [o, w, r, t, f] = q, N = 40, c = [], z = x => f - x * x * .55; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, x = Math.cos(a) * w, sy = Math.sin(a), up = sy > 0, pw = Math.abs(sy) ** (r > .5 ? 1 : .8); let y = (up ? .34 : -.66) * o * pw + (up ? .035 : -.045) * pw; if (up) y -= .03 * Math.exp(-((x / .07) ** 2)) * (1 - r); c.push(new THREE.Vector3(x, y, z(x))); }
    lips?.geometry.dispose(); const cv = new THREE.CatmullRomCurve3(c, true), geo = new THREE.TubeGeometry(cv, 96, .078, 14, true), gp = geo.attributes.position; for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, k = .5 + .62 * Math.abs(Math.sin(a)) ** .7, ctr = cv.getPointAt(i / 96 % 1); for (let j = 0; j <= 14; j++) { const n = i * 15 + j; gp.setXYZ(n, ctr.x + (gp.getX(n) - ctr.x) * k, ctr.y + (gp.getY(n) - ctr.y) * k * (Math.sin(a) < 0 ? 1.15 : .95), ctr.z + (gp.getZ(n) - ctr.z) * k); } } geo.computeVertexNormals(); if (lips) lips.geometry = geo; else lips = mesh(geo, red, 0, 0, 0, m);
    const sh = new THREE.ShapeGeometry(new THREE.Shape(c.map(p => new THREE.Vector2(p.x, p.y)))), sp = sh.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, z(sp.getX(i)) + .004); hole?.geometry.dispose(); if (hole) hole.geometry = sh; else hole = mesh(sh, dark, 0, 0, 0, m, false);
    teeth.visible = t > .2 && o > .08; teeth.scale.x = w * 1.45; teeth.position.set(0, .34 * o - .035, .035 + f); tongue.visible = o > .25; tongue.position.set(0, -.58 * o + .04, .0 + f); tongue.scale.setScalar(Math.min(1, w * 2));
    const j = o * .3; for (let i = 0; i < P.count; i++) { const y = base[i * 3 + 1], k = clamp((-y - .75) / .8, 0, 1) * Math.max(0, base[i * 3 + 2] + .4) / 1.6; P.setY(i, y - j * k); } P.needsUpdate = true; hg.computeVertexNormals(); s.draw(); };
  shape(st); let goal = st, run = 0; face = (a, b, k) => { const q = k * k * (3 - 2 * k); goal = S[a].map((x, i) => x + (S[b][i] - x) * q); if (!run) { run = 1; s.tick(() => { let d = 0; st = st.map((x, i) => { const n = x + (goal[i] - x) * .55; d += Math.abs(goal[i] - n); return n; }); shape(st); if (d < .003) { run = 0; return false; } }); } };
}
pos = .3; draw(); document.fonts.ready.then(draw); addEventListener('resize', draw); views({ booth: other, fit: draw });
