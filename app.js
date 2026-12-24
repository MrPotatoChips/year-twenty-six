/* Walking, opening pictures, and the visitor's own photos. */
{
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms));
const END = L * 12 - 6, view = $('view');
let world; try { world = createWorld(view); } catch (e) { $('start').textContent = 'Open the pictures'; document.body.style.background = '#2b4a7c'; }
const { camera, frames } = world || { frames: [] };

/* ---------- pictures: own photos first, samples otherwise ---------- */
const own = {}; const slot = (m, i) => m + '-' + i; let db = null; let names = {}; try { names = JSON.parse(localStorage.getItem('walk-names') || '{}'); } catch {}
const nameOf = (m, i) => names[slot(m, i)] || MEMORIES[m][i].title;
const openDb = () => new Promise(r => { try { const q = indexedDB.open('year-walk', 1); q.onupgradeneeded = () => q.result.createObjectStore('photos', { keyPath: 'id' }); q.onsuccess = () => r(q.result); q.onerror = q.onblocked = () => r(null); setTimeout(() => r(null), 2500); } catch { r(null); } });
const store = f => new Promise(r => { if (!db) return r(false); try { const t = db.transaction('photos', 'readwrite'); f(t.objectStore('photos')); t.oncomplete = () => r(true); t.onerror = t.onabort = () => r(false); } catch { r(false); } });
const remember = p => { p.url = URL.createObjectURL(p.blob); (own[slot(p.m, p.i)] ||= []).push(p); own[slot(p.m, p.i)].sort((a, b) => a.t - b.t); };
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const samples = (m, i) => MEMORIES[m][i].art.map((art, k) => ({ art, seed: m * 100 + i * 10 + k + 1 }));
const pictures = (m, i) => { const o = own[slot(m, i)]; if (o?.length) return o.map(p => ({ src: p.url, p })); const list = [].concat(MEMORIES[m][i].images || []).filter(Boolean); return list.length ? list.map(src => ({ src })) : samples(m, i); };
async function picture(q, m, w = 1200) { const c = document.createElement('canvas'); c.width = w; c.height = w / 1.5; if (q.art) return paint(c, q.art, m, q.seed); const im = await loadImg(q.src), s = Math.max(c.width / im.width, c.height / im.height), g = c.getContext('2d'); g.drawImage(im, (c.width - im.width * s) / 2, (c.height - im.height * s) / 2, im.width * s, im.height * s); return c; }

/* the prints on the frames: white border, handwriting-sized title */
async function print(f) {
  f.tex = 'busy'; const list = pictures(f.m, f.i), c = document.createElement('canvas'); c.width = 860; c.height = 720; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 860, 720);
  let pic; try { pic = await picture(list[0], f.m, 804); pic.getContext('2d').getImageData(0, 0, 1, 1); } catch { pic = await picture(samples(f.m, f.i)[0], f.m, 804); } g.drawImage(pic, 28, 28, 804, 562);
  g.fillStyle = '#14130f'; let s = 46; do g.font = `800 ${s -= 1}px Overpass, "Segoe UI", sans-serif`; while (g.measureText(nameOf(f.m, f.i)).width > 640); g.fillText(nameOf(f.m, f.i), 30, 664); g.font = '600 26px Overpass, "Segoe UI", sans-serif'; g.textAlign = 'right'; g.globalAlpha = .65; g.fillText(list.length + (list.length === 1 ? ' picture' : ' pictures'), 830, 662);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const mt = f.prints[0].material; mt.map?.dispose(); mt.map = t; mt.needsUpdate = true; f.tex = t;
}
const refresh = (m, i) => { const f = frames.find(f => f.m === m && f.i === i); if (f?.tex) print(f); };

/* ---------- walking ---------- */
let s = 0, v = 0, wheel = 0, yaw = 0, pitch = 0, ty = 0, tp = 0, mx = 0, my = 0, wide = 1, state = 'intro', fly = 0, flyTo = null, held = false, month = -1, bob = 0, nearF = null, hot = null, finished = false; const keys = new Set();
const tween = (ms, f, ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2) => new Promise(r => { if (calm) { f(1); return r(); } const a = performance.now(), go = n => { const t = Math.min(1, Math.max(0, (n - a) / ms)); f(ease(t)); t < 1 ? requestAnimationFrame(go) : r(); }; requestAnimationFrame(go); });
const go = s0 => { s = clamp(s0, 0, END); v = wheel = 0; yaw = pitch = ty = tp = 0; };
$('road').innerHTML = MONTHS.map((m, i) => `<button data-m="${i}" aria-label="${m}">${m.slice(0, 3)}<b>${m[0]}</b></button>`).join('') + '<i id="me"></i>';
let jumping = false;
async function travel(to) { // through the light at the end of the road
  if (jumping) return; jumping = true; const li = $('light'); await li.animate([{ opacity: 0, clipPath: 'circle(0% at 50% 44%)' }, { opacity: 1, clipPath: 'circle(120% at 50% 44%)' }], { duration: calm ? 1 : 620, easing: 'cubic-bezier(.6,0,.8,.4)', fill: 'forwards' }).finished;
  go(to); finished = false; await wait(180); li.animate([{ opacity: 1, clipPath: 'circle(120% at 50% 44%)' }, { opacity: 0, clipPath: 'circle(120% at 50% 44%)' }], { duration: calm ? 1 : 1100, easing: 'ease-out', fill: 'forwards' }); jumping = false;
}
$('road').onclick = e => { const b = e.target.closest('button'); if (b) travel(b.dataset.m * L + 1); };
const WALK = ['w', 'W', 'ArrowUp'], BACK = ['s', 'S', 'ArrowDown'];
addEventListener('keydown', e => { if (state === 'album') { if (e.key === 'Escape') closeAlbum(); else if (e.target !== $('title') && /Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); } else trap(e, $('album')); return; } if ($('year').classList.contains('open')) { if (e.key === 'Escape') hideYear(); else trap(e, $('year')); return; } if (state !== 'walk') return; keys.add(e.key); if (/^(Arrow|w|s)/.test(e.key)) e.preventDefault(); if (e.key === 'e' && nearF) openAlbum(nearF); });
addEventListener('keyup', e => keys.delete(e.key)); addEventListener('blur', () => { keys.clear(); held = false; });
const trap = (e, box) => { if (e.key !== 'Tab') return; const l = [...box.querySelectorAll('button,input,[tabindex="0"]')].filter(x => x.offsetParent); const a = l[0], b = l.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); } };
view.addEventListener('wheel', e => { e.preventDefault(); if (state === 'walk') wheel = clamp(wheel - e.deltaY * (e.deltaMode ? 30 : 1) * -.035, -26, 26); }, { passive: false });
const wk = $('walk'); wk.onpointerdown = e => { wk.setPointerCapture(e.pointerId); held = true; }; wk.onpointerup = wk.onpointercancel = wk.onlostpointercapture = () => held = false; wk.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') held = true; }; wk.onkeyup = () => held = false; wk.oncontextmenu = e => e.preventDefault();
let drag = null; const ray = world && new THREE.Raycaster(), ndc = world && new THREE.Vector2();
const pick = e => { ndc.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(ndc, camera); ray.far = 48; const h = ray.intersectObjects(frames.filter(f => Math.abs(f.z + s) < 60 && f.show > .4).map(f => f.prints[0]))[0]; return h ? h.object.userData.f : null; };
view.onpointerdown = e => { if (state !== 'walk') return; view.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, d: 0 }; view.classList.add('grab'); };
view.onpointermove = e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; if (!drag) { hot = state === 'walk' ? pick(e) : null; view.classList.toggle('hit', !!hot); return; } const dx = e.clientX - drag.lx, dy = e.clientY - drag.ly; drag.lx = e.clientX; drag.ly = e.clientY; drag.d += Math.abs(dx) + Math.abs(dy); ty = clamp(ty + dx * .0034, -2.4, 2.4); if (e.pointerType === 'touch') wheel = clamp(wheel - dy * .09, -20, 20); else tp = clamp(tp + dy * .0026, -.5, .7); };
view.onpointerup = view.onpointercancel = e => { view.classList.remove('grab'); if (drag && drag.d < 7 && e.type === 'pointerup') { const f = pick(e); if (f) openAlbum(f); } drag = null; }; view.onpointerleave = () => hot = null;

const setWhere = m => { month = m; const h = $('where').firstChild; h.setAttribute('aria-label', MONTHS[m]); h.innerHTML = [...MONTHS[m]].map(c => `<span aria-hidden="true">${c}</span>`).join(''); $('where').lastChild.textContent = LAND[m].place; if (!calm) { [...h.children].forEach((c, i) => c.animate([{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 800, delay: i * 38, easing: 'cubic-bezier(.16,.9,.24,1)', fill: 'backwards' })); $('where').lastChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 450, fill: 'backwards' }); } document.querySelectorAll('#road button').forEach((b, i) => i === m ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); const c = LAND[m].top.map((x, i) => Math.round((x * .55 + LAND[m].mid[i] * .1) * 190)); document.documentElement.style.setProperty('--deep', c.join()); };

const A = world && { p: new THREE.Vector3(), q: new THREE.Quaternion(), m: new THREE.Matrix4(), e: new THREE.Euler(0, 0, 0, 'YXZ'), t: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), hp: new THREE.Vector3(), hq: new THREE.Quaternion(), fp: new THREE.Vector3(), fq: new THREE.Quaternion() };
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; if ($('year').classList.contains('full')) return;
  if (state === 'walk' && !jumping) { const run = keys.has('Shift') ? 1.8 : 1, want = (held || WALK.some(k => keys.has(k)) ? 8.5 * run : 0) - (BACK.some(k => keys.has(k)) ? 6 : 0) + wheel; if (keys.has('ArrowLeft') || keys.has('a')) ty += dt * 1.5; if (keys.has('ArrowRight') || keys.has('d')) ty -= dt * 1.5; ty = clamp(ty, -2.4, 2.4); v += (want - v) * (1 - Math.exp(-dt * 5)); wheel *= Math.exp(-dt * 2.6); s = clamp(s + v * dt, 0, END); if (Math.abs(v) > 3 && !drag) { ty *= Math.exp(-dt * .9); tp *= Math.exp(-dt * .9); } } else v *= Math.exp(-dt * 6);
  yaw += (ty - yaw) * (1 - Math.exp(-dt * 9)); pitch += (tp - pitch) * (1 - Math.exp(-dt * 9)); bob += v * dt;
  const z = -s, b = calm ? 0 : Math.sin(bob * 1.9) * .045 * clamp(Math.abs(v) / 6, 0, 1);
  A.p.set(px(z) + (calm ? 0 : Math.sin(bob * .95) * .03), py(z) + 2.35 + b, z); A.t.set(px(z - 16), py(z - 16) + 2.55, z - 16);
  A.m.lookAt(A.p, A.t, A.up); A.q.setFromRotationMatrix(A.m); A.e.setFromQuaternion(A.q); A.e.y += yaw - (calm ? 0 : mx * .07); A.e.x = clamp(A.e.x + pitch - (calm ? 0 : my * .035), -1.2, 1.2); A.e.z = 0; A.q.setFromEuler(A.e);
  if (wide > .001) { A.hp.set(px(z - 20) * .4, 19 + Math.sin(now * .0004) * .5, z + 34); A.t.set(px(z - 60) * .5, 6.5, z - 60); A.m.lookAt(A.hp, A.t, A.up); A.hq.setFromRotationMatrix(A.m); A.p.lerp(A.hp, wide); A.q.slerp(A.hq, wide); }
  if (flyTo) { const o = flyTo.g, k = Math.max(5.1, 4.9 / camera.aspect / Math.tan(camera.fov * Math.PI / 360) * .56); A.fp.set(0, 0, k).applyAxisAngle(A.up, o.rotation.y).add(o.position); A.t.copy(o.position); A.m.lookAt(A.fp, A.t, A.up); A.fq.setFromRotationMatrix(A.m); A.p.lerp(A.fp, fly); A.q.slerp(A.fq, fly); }
  camera.position.copy(A.p); camera.quaternion.copy(A.q);
  nearF = null; let best = 99;
  for (const f of frames) { const ahead = -f.z - s; if (ahead < 95 && ahead > -40 && !f.tex) print(f); if (ahead > 3 && ahead < 21 && ahead < best) { best = ahead; nearF = f; } const on = ahead < 62 || wide > .01; f.show += ((on ? 1 : 0) - f.show) * (1 - Math.exp(-dt * 2.6)); const h = f === hot || f === flyTo ? 1 : f === nearF ? .4 : 0; f.hover += (h - f.hover) * (1 - Math.exp(-dt * 8)); const w = f.hover, sw = calm ? 0 : Math.sin(now * .0011 + f.z) * .018; f.hub.scale.setScalar(Math.max(.001, f.show) * (1 + w * .05)); f.hub.position.y = (1 - f.show) * 3 - .12; f.hub.rotation.z = sw * (1 - fly) + (1 - f.show) * .5; f.hub.position.z = w * .12; f.prints[1].rotation.z = -.05 - w * .11; f.prints[2].rotation.z = .06 + w * .13; f.prints[1].position.x = w * .26; f.prints[2].position.x = -w * .28; }
  const n = $('near'); if (state === 'walk') { n.classList.toggle('off', !nearF); if (nearF && n.f !== nearF) { n.f = nearF; n.textContent = 'Open “' + nameOf(nearF.m, nearF.i) + '”'; } }
  const m = Math.min(11, Math.floor(s / L)); if (m !== month) setWhere(m); $('me').style.left = s / (L * 12) * 100 + '%';
  if (!jumping && state === 'walk') { $('light').style.opacity = sst(END - 26, END, s); if (s > END - 1.5 && !finished) { finished = true; showYear(true); } }
  world.render(z, wide, dt);
}
$('near').onclick = () => nearF && openAlbum(nearF);

/* ---------- album ---------- */
const track = $('track'); let cur = null, idx = 0, back = null;
const cards = () => [...track.children];
const screenRect = f => { const c = [[-2.15, 1.8], [2.15, -1.8]].map(([x, y]) => new THREE.Vector3(x, y, 0).applyMatrix4(f.hub.matrixWorld).project(camera)); const [a, b] = c.map(p => [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]); return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, w: b[0] - a[0] }; };
const deal = (r, open) => Promise.all(cards().map((c, k) => { const q = c.getBoundingClientRect(), t = `translate(${r.x - q.x - q.width / 2}px,${r.y - q.y - q.height / 2}px) scale(${r.w / q.width}) rotate(${[0, -4, 5, -7][k % 4]}deg)`, away = Math.abs(k - idx) > 3; if (calm || away) return; const fr = [{ transform: t, opacity: 1, zIndex: 9 - k }, { transform: 'none', zIndex: 9 - k }]; c.style.zIndex = 20 - Math.abs(k - idx); return c.animate(open ? fr : fr.reverse(), { duration: open ? 850 : 520, delay: open ? 90 * k : 30 * k, easing: open ? 'cubic-bezier(.2,.9,.22,1)' : 'cubic-bezier(.6,0,.4,1)', fill: 'both' }).finished.then(a => { if (open) a.cancel(); }); }));
async function fill(f) {
  let list = pictures(f.m, f.i); const missing = []; track.textContent = ''; idx = 0;
  for (const [k, q] of list.entries()) { const c = document.createElement('figure'); c.className = 'card'; let el; if (q.art) el = await picture(q, f.m); else { try { el = await loadImg(q.src); } catch { missing.push(q.src); continue; } el.alt = `${nameOf(f.m, f.i)}, picture ${k + 1}`; } if (q.art) { el.setAttribute('role', 'img'); el.setAttribute('aria-label', `Sample painting: ${q.art.replace(/:\S+/g, '')}`); } c.append(el); if (q.p) { const x = document.createElement('button'); x.className = 'pill x'; x.textContent = 'Remove'; x.onclick = () => removePhoto(q.p); c.append(x); } track.append(c); if (q.art) await wait(0); }
  if (!track.children.length) { list = samples(f.m, f.i); for (const q of list) { const c = document.createElement('figure'); c.className = 'card'; c.append(await picture(q, f.m)); track.append(c); } }
  $('albumWhen').textContent = `${MONTHS[f.m]} ${YEAR}`; $('title').value = nameOf(f.m, f.i); $('note').textContent = list[0].p ? '' : MEMORIES[f.m][f.i].note; $('sample').textContent = missing.length ? `Could not find ${missing.join(', ')}. Check the file name in memories.js.` : list[0].art ? 'These are sample pictures. Your photos will replace them.' : ''; mark();
}
const mark = () => { const l = cards(); l.forEach((c, k) => c.classList.toggle('mid', k === idx)); $('count').textContent = `${idx + 1} of ${l.length}`; $('prev').disabled = idx === 0; $('next').disabled = idx >= l.length - 1; $('prev').style.opacity = idx ? 1 : .4; $('next').style.opacity = idx < l.length - 1 ? 1 : .4; };
const step = d => cards()[clamp(idx + d, 0, cards().length - 1)]?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
$('prev').onclick = () => step(-1); $('next').onclick = () => step(1);
track.onscroll = () => { const c = innerWidth / 2; let b = 1e9, k0 = 0; cards().forEach((x, k) => { const r = x.getBoundingClientRect(), d = Math.abs(r.x + r.width / 2 - c); if (d < b) { b = d; k0 = k; } }); if (k0 !== idx) { idx = k0; mark(); } };
track.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && !track.busy) { track.busy = true; step(Math.sign(e.deltaY)); setTimeout(() => track.busy = false, 420); } }, { passive: true });
track.onclick = e => { const c = e.target.closest('.card'); if (!c) closeAlbum(); else if (!e.target.closest('button')) step(cards().indexOf(c) - idx); };
async function openAlbum(f) {
  if (state !== 'walk' || jumping) return; state = 'opening'; cur = f; back = document.activeElement; hot = null; held = false; keys.clear(); wheel = 0; document.body.classList.add('away'); flyTo = f; view.classList.remove('hit');
  const filled = fill(f); await tween(1050, t => fly = t); await filled; if (!f.tex?.isTexture) await wait(60);
  const r = screenRect(f); track.scrollLeft = 0; $('album').classList.add('open'); f.hub.visible = false; state = 'album'; $('close').focus({ preventScroll: true }); await deal(r, true); cards().forEach(c => c.style.zIndex = '');
}
async function closeAlbum() {
  if (state !== 'album') return; state = 'closing'; const f = cur; saveName(); $('album').classList.remove('open'); await deal(screenRect(f), false); f.hub.visible = true; track.textContent = ''; document.body.classList.remove('away'); await tween(900, t => fly = 1 - t); flyTo = null; fly = 0; state = 'walk'; if (back?.isConnected && back !== document.body) back.focus({ preventScroll: true });
}
$('close').onclick = closeAlbum;
const saveName = () => { if (!cur) return; const k = slot(cur.m, cur.i), n = $('title').value.trim(); if (n === nameOf(cur.m, cur.i)) return; if (n && n !== MEMORIES[cur.m][cur.i].title) names[k] = n; else delete names[k]; try { localStorage.setItem('walk-names', JSON.stringify(names)); } catch {} $('title').value = nameOf(cur.m, cur.i); $('near').f = null; refresh(cur.m, cur.i); };
$('title').onchange = saveName; $('title').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };

/* ---------- whole year ---------- */
let thumbs = 0;
async function showYear(end) {
  const y = $('year'), me = ++thumbs; if (state === 'intro' || y.classList.contains('open')) return; back = document.activeElement; $('yearTitle').textContent = end ? `That was ${YEAR}` : 'The whole year'; $('again').hidden = !end; y.scrollTop = 0; document.body.classList.add('away'); state = 'year'; held = false; keys.clear(); wheel = 0;
  $('months').innerHTML = MONTHS.map((n, m) => `<section><div><h3>${n}</h3><p>${LAND[m].place}</p></div><div class="four">${MEMORIES[m].map((_, i) => `<button data-m="${m}" data-i="${i}"><canvas width="420" height="280"></canvas><span></span></button>`).join('')}</div></section>`).join('');
  const bs = [...$('months').querySelectorAll('button')]; bs.forEach(b => b.lastChild.textContent = nameOf(+b.dataset.m, +b.dataset.i)); y.classList.add('open'); $('yearClose').focus({ preventScroll: true });
  if (!calm) bs.slice(0, 12).forEach((b, k) => b.animate([{ transform: 'translateY(60px) rotate(4deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, delay: 120 + k * 45, easing: 'cubic-bezier(.16,.9,.24,1)', fill: 'backwards' }));
  for (const b of bs) { if (me !== thumbs) return; const m = +b.dataset.m; try { b.firstChild.getContext('2d').drawImage(await picture(pictures(m, +b.dataset.i)[0], m, 420), 0, 0, 420, 280); } catch {} await wait(0); }
}
function hideYear() { thumbs++; $('year').classList.remove('open'); document.body.classList.remove('away'); state = world ? 'walk' : 'year'; if (finished) { s = END - 30; $('light').style.opacity = 0; finished = false; } back?.focus?.({ preventScroll: true }); }
$('allBtn').onclick = () => showYear(false); $('yearClose').onclick = hideYear; $('again').onclick = async () => { finished = false; $('light').style.opacity = 0; const t = travel(0); await wait(640); hideYear(); await t; };
$('months').onclick = async e => { const b = e.target.closest('button'); if (!b || !world) return; const f = frames.find(f => f.m === +b.dataset.m && f.i === +b.dataset.i); finished = false; $('light').style.opacity = 0; const t = travel(-f.z - 9); await wait(640); hideYear(); await t; await wait(700); openAlbum(f); };

/* ---------- adding photos ---------- */
let toastT; const toast = t => { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 5200); };
async function takenAt(file) { // the camera's own date if the JPEG carries one, else the file date
  try { const d = new DataView(await file.slice(0, 131072).arrayBuffer()); if (d.getUint16(0) === 0xFFD8) for (let o = 2; o < d.byteLength - 10;) { const k = d.getUint16(o), n = d.getUint16(o + 2); if (k === 0xFFE1 && d.getUint32(o + 4) === 0x45786966) { const T = o + 10, le = d.getUint16(T) === 0x4949, u16 = p => d.getUint16(T + p, le), u32 = p => d.getUint32(T + p, le); const find = (p, tag) => { for (let i = 0, c = u16(p); i < c; i++) if (u16(p + 2 + i * 12) === tag) return u32(p + 10 + i * 12); }; const ex = find(u32(4), 0x8769), at0 = (ex && find(ex, 0x9003)) || find(u32(4), 0x0132); if (at0) { let t = ''; for (let i = 0; i < 19; i++) t += String.fromCharCode(d.getUint8(T + at0 + i)); const q = t.match(/\d+/g).map(Number); if (q[0] > 1970) return new Date(q[0], q[1] - 1, q[2], q[3], q[4], q[5]); } break; } if ((k & 0xFF00) !== 0xFF00) break; o += 2 + n; } } catch {}
  return new Date(file.lastModified);
}
async function shrink(file) { const url = URL.createObjectURL(file); try { const im = await loadImg(url), k = Math.min(1, 1800 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return await new Promise((r, no) => c.toBlob(b => b ? r(b) : no(), 'image/jpeg', .88)); } finally { URL.revokeObjectURL(url); } }
async function addPhotos(files, here) {
  files = [...files].filter(f => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name)); if (!files.length) return; toast(`Adding ${files.length} photo${files.length > 1 ? 's' : ''}…`);
  const done = []; let bad = 0; for (const f of files) try { const d = await takenAt(f); done.push({ id: crypto.randomUUID(), t: +d, m: here ? here.m : d.getMonth(), i: here ? here.i : 0, blob: await shrink(f) }); } catch { bad++; }
  if (!here) for (let m = 0; m < 12; m++) { const l = done.filter(p => p.m === m).sort((a, b) => a.t - b.t); l.forEach((p, k) => p.i = l.length < 4 ? k : Math.floor(k * 4 / l.length)); }
  done.forEach(remember); const kept = await store(o => done.forEach(({ url, ...p }) => o.put(p))); new Set(done.map(p => slot(p.m, p.i))).forEach(k => refresh(...k.split('-').map(Number)));
  if (here && state === 'album') { await fill(here); track.scrollLeft = 0; } const ms = [...new Set(done.map(p => p.m))].sort((a, b) => a - b);
  toast([done.length ? `Added ${done.length} photo${done.length > 1 ? 's' : ''} to ${ms.length > 3 ? ms.length + ' months' : ms.map(m => MONTHS[m]).join(', ')}.` : '', bad ? `${bad} could not be read. Save ${bad > 1 ? 'them' : 'it'} as JPEG or PNG and try again.` : '', done.length && !kept ? 'This browser will not keep them after you close the page.' : ''].filter(Boolean).join(' '));
  if (done.length && !here && state === 'walk') travel(-frames.find(f => f.m === ms[0]).z - 20);
}
async function removePhoto(p) { const k = slot(p.m, p.i); own[k] = own[k].filter(q => q !== p); URL.revokeObjectURL(p.url); await store(o => o.delete(p.id)); await fill(cur); refresh(p.m, p.i); }
let target = null; const ask = t => { target = t; $('files').value = ''; $('files').click(); };
document.querySelectorAll('.addAny').forEach(b => b.onclick = () => ask(null)); $('addHere').onclick = () => ask(cur); $('files').onchange = e => addPhotos(e.target.files, target);
let over = 0; addEventListener('dragenter', e => { if (e.dataTransfer?.types.includes('Files')) { over++; $('drop').hidden = false; $('drop').textContent = state === 'album' ? 'Drop your photos into this memory' : 'Drop your photos and each one goes to its month'; } }); addEventListener('dragleave', () => { if (over && !--over) $('drop').hidden = true; }); addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); over = 0; $('drop').hidden = true; addPhotos(e.dataTransfer.files, state === 'album' ? cur : null); });

/* ---------- start ---------- */
$('start').onclick = async () => { if (!world) { state = 'none'; $('intro').classList.add('gone'); return showYear(false); } if (state !== 'intro') return; state = 'landing'; $('intro').classList.add('gone'); await tween(3000, t => wide = 1 - t); wide = 0; state = 'walk'; document.body.classList.remove('away'); setWhere(Math.min(11, Math.floor(s / L))); };
(async () => {
  try { await Promise.race([Promise.all(['800 40px Overpass', '600 20px Overpass'].map(f => document.fonts.load(f))), wait(2500)]); } catch {}
  db = await openDb(); if (db) await new Promise(r => { const q = db.transaction('photos').objectStore('photos').getAll(); q.onsuccess = () => { q.result.forEach(remember); r(); }; q.onerror = r; });
  if (!world) { $('start').disabled = false; return; }
  for (let m = 0; m < 12; m++) { world.buildMonth(m); if (m === 2) requestAnimationFrame(frame); $('start').textContent = `Laying the road… ${MONTHS[m]}`; await wait(0); }
  $('start').disabled = false; $('start').textContent = 'Start walking'; window.walkReady = true;
})();
window.walkTo = go;
}
