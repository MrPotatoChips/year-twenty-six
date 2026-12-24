/* The 3D road: terrain, sky, weather and the twelve sceneries. */
const L = 130, MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const C3 = h => new THREE.Color(h);
/* One entry per month. Neighbouring months blend into each other as you walk. */
const LAND = [
  { place: 'Snowed-in pines at sunrise', top: '#3f6fb5', mid: '#9cb9dc', hor: '#f3d9cf', sun: '#ffd9a0', sunH: .1, stars: 0, aurora: 0, cloud: .5, ridge: .12, g1: '#ffffff', g2: '#d3e2f3', road: 'snow', hill: 1.6, amp: 7, dipL: 0, dipR: 0, key: '#ffe6cc', kI: 2.1, amb: '#a9c4ee', aI: 1.7, far: 150, wx: '#ffffff', ws: .17, wv: [.5, -1.7, .2], wn: .9, wl: 1, wb: 0 },
  { place: 'Lanterns over a frozen lake', top: '#1d1f52', mid: '#6b4a8c', hor: '#e58f8f', sun: '#ffb27a', sunH: .05, stars: .7, aurora: 0, cloud: .4, ridge: .1, g1: '#dfe4f7', g2: '#b5b8df', road: 'snow', hill: 0, amp: 1.6, dipL: -1.7, dipR: -1.7, key: '#ffc0a0', kI: 1.3, amb: '#8f86cc', aI: 1.6, far: 150, wx: '#ffe9f2', ws: .11, wv: [.3, -.7, .1], wn: .35, wl: 1, wb: 0 },
  { place: 'Under the cherry trees', top: '#5a9fdc', mid: '#b5d8ee', hor: '#fbdfe6', sun: '#fff1d0', sunH: .2, stars: 0, aurora: 0, cloud: .7, ridge: .08, g1: '#9ccc78', g2: '#e9b9c9', road: 'stone', hill: 1.2, amp: 4, dipL: 0, dipR: 0, key: '#fff3e2', kI: 2.3, amb: '#ffd9e6', aI: 1.6, far: 150, wx: '#ffb3cd', ws: .2, wv: [.9, -.8, .3], wn: .7, wl: 1.9, wb: 0 },
  { place: 'Tulip rows after the rain', top: '#5b7f9b', mid: '#a9c2cc', hor: '#dfe9e6', sun: '#fff6d8', sunH: .24, stars: 0, aurora: 0, cloud: 1, ridge: .04, g1: '#5d9a48', g2: '#79ad50', road: 'cobble', hill: .4, amp: 1.2, dipL: 0, dipR: 0, key: '#fff4dd', kI: 1.9, amb: '#cfe2ea', aI: 1.7, far: 145, wx: '#e8f6fb', ws: .75, wv: [.6, -17, 0], wn: .8, wl: 30, wb: 0 },
  { place: 'Wildflowers and open sky', top: '#2f86d8', mid: '#8fcbf0', hor: '#dff3ea', sun: '#fffbe0', sunH: .3, stars: 0, aurora: 0, cloud: 1, ridge: .14, g1: '#74bb4e', g2: '#a4cf5c', road: 'dirt', hill: 2, amp: 8, dipL: 0, dipR: 0, key: '#fff6df', kI: 2.5, amb: '#cdeaf0', aI: 1.5, far: 165, wx: '#fffbe0', ws: .09, wv: [.6, .15, .2], wn: .22, wl: 1, wb: 0 },
  { place: 'Lavender hills, balloons rising', top: '#4b5aa8', mid: '#c08fc0', hor: '#ffc79a', sun: '#ffe0a0', sunH: .1, stars: 0, aurora: 0, cloud: .7, ridge: .08, g1: '#8f9a58', g2: '#8a78a8', road: 'dirt', hill: 1.8, amp: 6, dipL: 0, dipR: 0, key: '#ffcf96', kI: 2.4, amb: '#c4a8dc', aI: 1.5, far: 160, wx: '#ffe6b0', ws: .09, wv: [.4, .2, .1], wn: .25, wl: 1, wb: 0 },
  { place: 'A boardwalk by the sea', top: '#1678c8', mid: '#66c3ea', hor: '#d6f4f0', sun: '#fffbe6', sunH: .34, stars: 0, aurora: 0, cloud: .7, ridge: 0, g1: '#f6e2b0', g2: '#ecd096', road: 'plank', hill: 0, amp: 1.8, dipL: -3, dipR: .3, key: '#fff6e0', kI: 2.6, amb: '#c4ecf4', aI: 1.6, far: 170, wx: '#ffffff', ws: .07, wv: [1, .1, 0], wn: .1, wl: 1, wb: 0 },
  { place: 'Camp, under shooting stars', top: '#070d2c', mid: '#18305f', hor: '#3f5d86', sun: '#a9c6ff', sunH: .32, stars: 1, aurora: 0, cloud: 0, ridge: .13, g1: '#33573f', g2: '#29483f', road: 'dirt', hill: 1.2, amp: 6, dipL: 0, dipR: 0, key: '#b4caff', kI: 2.2, amb: '#6f8fd0', aI: 2.5, far: 135, wx: '#e4ff70', ws: .2, wv: [.15, .12, .1], wn: .3, wl: 1, wb: 1 },
  { place: 'Wheat ready for harvest', top: '#6fa3c4', mid: '#e6d3a0', hor: '#ffdc94', sun: '#fff2b4', sunH: .13, stars: 0, aurora: 0, cloud: .6, ridge: .05, g1: '#d9ab48', g2: '#c4913a', road: 'dirt', hill: 1.6, amp: 5, dipL: 0, dipR: 0, key: '#ffdf9c', kI: 2.5, amb: '#ecd2a4', aI: 1.4, far: 150, wx: '#fff0b4', ws: .1, wv: [.8, .1, .2], wn: .35, wl: 1, wb: 0 },
  { place: 'Maples dropping their leaves', top: '#5f8db0', mid: '#d8c4a4', hor: '#f8cf9c', sun: '#ffe2a4', sunH: .12, stars: 0, aurora: 0, cloud: .7, ridge: .1, g1: '#b5672e', g2: '#8d6a35', road: 'leaf', hill: 1.8, amp: 6, dipL: 0, dipR: 0, key: '#ffd6a0', kI: 2.3, amb: '#e0bfa0', aI: 1.4, far: 130, wx: '#f07a22', ws: .3, wv: [1.2, -1.2, .4], wn: .5, wl: 1.8, wb: 0 },
  { place: 'Boards across the misty marsh', top: '#7f979c', mid: '#b3c2c0', hor: '#d3d9d2', sun: '#fff1d6', sunH: .1, stars: 0, aurora: 0, cloud: .6, ridge: .05, g1: '#8a8a52', g2: '#6c7a55', road: 'plank', hill: 0, amp: 2.8, dipL: -2, dipR: -2, key: '#fbeeda', kI: 1.3, amb: '#c3d0d0', aI: 1.9, far: 85, wx: '#ffffff', ws: .08, wv: [.5, 0, .1], wn: .2, wl: 1, wb: 0 },
  { place: 'The village, lit for the holidays', top: '#070b2a', mid: '#152a5c', hor: '#40588c', sun: '#ffd9a0', sunH: .04, stars: 1, aurora: 1, cloud: 0, ridge: .13, g1: '#dbe6fb', g2: '#a9bde4', road: 'snow', hill: 1.2, amp: 6, dipL: 0, dipR: 0, key: '#aac0ff', kI: 1.3, amb: '#6f86cc', aI: 1.6, far: 150, wx: '#ffffff', ws: .15, wv: [.4, -1.3, .2], wn: .8, wl: 1, wb: 0 }
];
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sst = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
LAND.forEach(p => { for (const k of ['top', 'mid', 'hor', 'sun', 'key', 'amb', 'wx']) p[k] = hex(p[k]); for (const k of ['g1', 'g2']) p[k] = C3(p[k]).toArray(); });
const at = z => { const t = clamp(-z / L - .5, 0, 10.9999), i = Math.floor(t); return [LAND[i], LAND[i + 1], sst(.37, .63, t - i)]; };
const val = ([a, b, w], k) => Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], w)) : lerp(a[k], b[k], w);

const h2 = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z) => { const X = Math.floor(x), Z = Math.floor(z), u = sst(0, 1, x - X), v = sst(0, 1, z - Z); return lerp(lerp(h2(X, Z), h2(X + 1, Z), u), lerp(h2(X, Z + 1), h2(X + 1, Z + 1), u), v); };
const px = z => 6 * Math.sin(z * .019) + 3 * Math.sin(z * .043);
const py = z => val(at(z), 'hill') * (.65 + .65 * Math.sin(z * .035));
function land(x, z) {
  const m = at(z), side = x - px(z), d = Math.abs(side), n = noise(x * .035 + 9, z * .035) * .75 + noise(x * .11, z * .11 + 5) * .25;
  const rise = val(m, 'amp') * (n - .22) * sst(5, 45, d) + val(m, side < 0 ? 'dipL' : 'dipR') * sst(3.4, 9, d);
  return val(m, 'hill') * (.65 + .65 * Math.sin(z * .035)) + rise + (noise(x * .5, z * .5) - .5) * .25 * sst(3, 5, d);
}

/* ---------- geometry helpers ---------- */
const part = (geo, color, p = [0, 0, 0], r = [0, 0, 0], s = 1) => {
  geo = geo.index ? geo.toNonIndexed() : geo;
  geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s)));
  const c = C3(color), n = geo.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 3) { const j = .9 + h2(i, n) * .2; for (let k = 0; k < 9; k += 3) a.set([c.r * j, c.g * j, c.b * j], i * 3 + k); }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo;
};
const merge = parts => {
  const n = parts.reduce((s, g) => s + g.attributes.position.count, 0), out = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'color']) { const a = new Float32Array(n * 3); let o = 0; for (const g of parts) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(a, 3)); }
  return out;
};
const cyl = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n), cone = (r, h, n = 7) => new THREE.ConeGeometry(r, h, n), ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d), cube = (a, b, c) => new THREE.BoxGeometry(a, b, c), sph = (r, a = 10, b = 8) => new THREE.SphereGeometry(r, a, b);
const lump = (r, seed, d = 1) => { const g = ball(r, d), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = .82 + .36 * h2(Math.round(p.getX(i) * 50) + seed, Math.round((p.getY(i) * 7 + p.getZ(i)) * 50)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); return g; };
const beam = (a, b, r1, r2, c) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = cyl(r2, r1, d.length(), 5), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); const m = A.add(B).multiplyScalar(.5); return part(g, c, m.toArray(), [e.x, e.y, e.z]); };

const GEO = {
  pine(snow, c = '#2c5d57') { const a = [part(cyl(.14, .22, 1.4), '#5b4234', [0, .6, 0])]; for (let i = 0; i < 5; i++) { const r = 1.75 - i * .32, y = 1.6 + i * 1.05; a.push(part(cone(r, 1.75, 9), i % 2 ? c : '#' + C3(c).offsetHSL(0, 0, .03).getHexString(), [0, y, 0], [0, i, 0])); if (snow) a.push(part(cone(r * .8, 1.05, 9), '#f7fbff', [0, y + .42, 0], [0, i + .3, 0])); } return merge(a); },
  tree(cols, seed = 1, trunk = '#5a4030') { const r = rng(seed), a = [beam([0, 0, 0], [.15, 2.2, 0], .3, .2, trunk), beam([.15, 2.1, 0], [-1.1, 3.7, .3], .17, .09, trunk), beam([.15, 2.1, 0], [1.2, 3.8, -.3], .17, .09, trunk), beam([.1, 2, 0], [.1, 4, .9], .14, .08, trunk)]; for (let i = 0; i < 13; i++) { const an = i * 2.4, q = i < 9 ? 1.75 : .7; a.push(part(lump(.85 + r() * .55, i + seed), cols[i % cols.length], [Math.cos(an) * q * (.5 + r() * .7), 3.6 + r() * 1.3 + (i > 8 ? 1 : 0), Math.sin(an) * q * (.5 + r() * .7)])); } return merge(a); },
  bare(snow) { const r = rng(4), c = '#3d3140', a = [beam([0, 0, 0], [.1, 2.4, 0], .26, .17, c)]; const grow = (p, an, el, l, w, n) => { const q = [p[0] + Math.cos(an) * Math.cos(el) * l, p[1] + Math.sin(el) * l, p[2] + Math.sin(an) * Math.cos(el) * l]; a.push(beam(p, q, w, w * .6, n < 2 && snow ? '#cfd6ec' : c)); if (n) for (const d of [-.7, .6]) grow(q, an + d + r() * .4, el + (r() - .4) * .5, l * .72, w * .6, n - 1); }; for (let i = 0; i < 4; i++) grow([.1, 2 + i * .15, 0], i * 1.6, .7, 1.5, .13, 2); return merge(a); },
  palm() { const a = []; let p = [0, 0, 0]; for (let i = 0; i < 8; i++) { const q = [.05 * i * i * .55, (i + 1) * .85, 0]; a.push(beam(p, q, .24 - i * .014, .19 - i * .012, i % 2 ? '#a07a55' : '#8b6847')); p = q; } for (let i = 0; i < 9; i++) { const an = i * .7; let u = p; for (let k = 0; k < 4; k++) { const d = .8 * (k + 1), y = p[1] + .55 * (k + 1) * .6 - .2 * (k + 1) ** 2, v = [p[0] + Math.cos(an) * d, y, Math.sin(an) * d]; const g = cone(.36 - k * .05, 1, 4), A = new THREE.Vector3(...u), B = new THREE.Vector3(...v), D = B.clone().sub(A), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.clone().normalize())); a.push(part(g, ['#3fa05c', '#58b461', '#2f8a55'][i % 3], A.add(B).multiplyScalar(.5).toArray(), [e.x, e.y, e.z], [1, D.length() * 1.25, .8])); u = v; } } for (let i = 0; i < 3; i++) a.push(part(ball(.2), '#6b4a2c', [p[0] + Math.cos(i * 2) * .25, p[1] - .2, Math.sin(i * 2) * .25])); return merge(a); },
  rock: (c, snow) => merge([part(lump(1, 7), c, [0, .3, 0], [0, 0, 0], [1.2, .8, 1]), ...(snow ? [part(lump(.85, 9), '#f7fbff', [0, .62, 0], [0, 0, 0], [1.15, .62, .95])] : [])]),
  tuft: (c, c2 = c) => merge([0, 1, 2, 3, 4].map(i => part(cone(.045, .6 + h2(i, 3) * .4, 3), i % 2 ? c : c2, [Math.cos(i * 1.3) * .13, .32, Math.sin(i * 1.3) * .13], [Math.sin(i * 1.3) * .3, 0, -Math.cos(i * 1.3) * .3]))),
  tulip: c => merge([part(cyl(.022, .03, .6, 3), '#4c9440', [0, .3, 0]), part(cone(.06, .5, 3), '#5aa348', [.1, .24, 0], [0, 0, -.35]), part(new THREE.CylinderGeometry(.15, .07, .26, 6, 1), c, [0, .72, 0]), part(cone(.13, .16, 3), c, [0, .88, 0])]),
  flower: (c, mid = '#f4bc30') => merge([part(cyl(.018, .025, .55, 3), '#4c9440', [0, .27, 0]), ...[0, 1, 2, 3, 4].map(i => part(ball(.09, 0), c, [Math.cos(i * 1.257) * .12, .58, Math.sin(i * 1.257) * .12], [0, 0, 0], [1, .45, 1])), part(ball(.07, 0), mid, [0, .61, 0])]),
  lavender: () => merge([-1, 0, 1, 2].flatMap(i => { const x = i * .09 - .05, z = (i % 2) * .12; return [part(cyl(.012, .02, .5, 3), '#71904c', [x, .25, z]), part(cone(.075, .5, 5), i % 2 ? '#8a5fd0' : '#7046bb', [x, .7, z])]; })),
  wheat: () => merge([-1, 0, 1, 2].flatMap(i => { const x = i * .12, z = (i % 2) * .14; return [part(cyl(.014, .02, 1, 3), '#cda23c', [x, .5, z], [0, 0, -.06 * i]), part(cone(.065, .42, 4), i % 2 ? '#f3cb62' : '#e2ae42', [x + .06 * i * .8, 1.12, z], [0, 0, -.16 * i])]; })),
  reed: () => merge([-1, 0, 1].flatMap(i => { const h = 1.7 + i * .35, x = i * .18; return [part(cyl(.02, .03, h, 3), '#8d8c4d', [x, h / 2, i * .1], [0, 0, -i * .07]), part(cyl(.065, .065, .42, 5), '#6b4027', [x + i * .06, h, i * .1]), part(cone(.04, h * .85, 3), '#a3a259', [x + .16, h * .42, 0], [0, 0, -.2])]; })),
  pumpkin: () => merge([...[0, 1, 2, 3, 4, 5].map(i => part(sph(.32, 7, 6), i % 2 ? '#ee7d1d' : '#d96612', [Math.cos(i * 1.047) * .2, .28, Math.sin(i * 1.047) * .2], [0, 0, 0], [1, .95, 1])), part(cyl(.04, .07, .24, 5), '#5c7535', [0, .66, 0], [0, 0, .25])]),
  bale: () => merge([part(cyl(.95, .95, 1.4, 16), '#dfb65a', [0, .95, 0], [Math.PI / 2, 0, 0]), part(cyl(.72, .72, 1.43, 14), '#c99a42', [0, .95, 0], [Math.PI / 2, 0, 0]), part(cyl(.4, .4, 1.46, 12), '#e8c46e', [0, .95, 0], [Math.PI / 2, 0, 0])]),
  cabin(snow, wall = '#8b5638') { const roof = new THREE.CylinderGeometry(.01, 2.5, 1.7, 4, 1), a = [part(cube(3, 2, 2.6), wall, [0, 1, 0]), part(roof, '#5c3a33', [0, 2.8, 0], [0, Math.PI / 4, 0]), part(cube(.55, 1.2, .08), '#46291f', [.1, .6, 1.31]), part(cube(.45, 1.3, .45), '#8d6f66', [.9, 3, -.3])]; if (snow) a.push(part(new THREE.CylinderGeometry(.01, 2.62, 1.6, 4, 1), '#f5f9ff', [0, 3, 0], [0, Math.PI / 4, 0]), part(cube(.55, .15, .55), '#f5f9ff', [.9, 3.7, -.3])); for (let i = 0; i < 3; i++) a.push(part(cube(3.06, .05, 2.66), '#6f422b', [0, .45 + i * .55, 0])); return merge(a); },
  panes: () => merge([[-.8, 1.3], [.95, 1.3], [-.8, -1.3], [.8, -1.3]].map(([x, z]) => part(cube(.6, .6, .1), '#ffcf70', [x, 1.15, z])).concat([1.5, -1.5].map(x => part(cube(.1, .6, .7), '#ffcf70', [x, 1.15, 0])))),
  lantern: () => merge([part(sph(.34, 10, 7), '#ff4a2c', [0, 0, 0], [0, 0, 0], [1, .85, 1]), part(cyl(.15, .15, .1, 8), '#ffd27a', [0, .31, 0]), part(cyl(.15, .15, .1, 8), '#ffd27a', [0, -.31, 0]), part(cyl(.02, .05, .4, 4), '#ffd27a', [0, -.55, 0])]),
  tent: c => { const g = new THREE.CylinderGeometry(1.7, 1.7, 3, 3, 1); return merge([part(g, c, [0, .85, 0], [-Math.PI / 2, 0, 0]), part(new THREE.CylinderGeometry(1, 1, .06, 3, 1), '#6b3218', [0, .5, 1.5], [-Math.PI / 2, 0, 0]), part(cube(.05, 2.7, .05), '#e9dcc0', [0, 1.3, 1.56])]); },
  parasol: (a, b) => { const o = [part(cyl(.04, .05, 2.4, 5), '#f4ead6', [0, 1.2, 0])]; for (let i = 0; i < 8; i++) { const g = new THREE.ConeGeometry(1.5, .65, 2, 1, true, i * Math.PI / 4, Math.PI / 4); o.push(part(g, i % 2 ? a : b, [0, 2.45, 0])); } o.push(part(cube(.8, .12, 1.8), '#5ec0c8', [1.2, .3, .3]), part(cube(.8, .12, .8), '#5ec0c8', [1.2, .55, -.75], [.7, 0, 0])); return merge(o); },
  boat: (hull, sail) => { const g = sph(1, 10, 6); g.scale(1, .45, 2.1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .05) p.setY(i, .05); g.computeVertexNormals(); const a = [part(g, hull, [0, .2, 0]), part(cube(1.1, .08, .3), '#d9b98a', [0, .27, .3])]; if (sail) { const s = new THREE.BufferGeometry(); const tri = [0, .7, 1.5, 0, .7, -.2, 0, 4.4, -.1, 0, .7, -.4, 0, .7, -1.7, 0, 3.7, -.3]; s.setAttribute('position', new THREE.Float32BufferAttribute([...tri, ...tri.slice(3, 6), ...tri.slice(0, 3), ...tri.slice(6, 9), ...tri.slice(12, 15), ...tri.slice(9, 12), ...tri.slice(15, 18)], 3)); s.computeVertexNormals(); a.push(part(cyl(.04, .06, 4.4, 5), '#7a5238', [0, 2.3, -.25]), part(s, sail)); } return merge(a); },
  balloon: (c1, c2) => { const a = []; const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12, r = Math.sin(Math.PI * Math.pow(t, .72)) * 3 + (1 - t) * .55 * (t < .3 ? 1 : 0); pts.push(new THREE.Vector2(Math.max(.02, r), t * 7)); } for (let i = 0; i < 12; i++) a.push(part(new THREE.LatheGeometry(pts, 2, i * Math.PI / 6, Math.PI / 6), [c1, c2, '#fff3dc'][i % 3], [0, 2, 0])); a.push(part(cube(1, .8, 1), '#8f5f38', [0, 0, 0])); for (const [x, z] of [[.45, .45], [-.45, .45], [.45, -.45], [-.45, -.45]]) a.push(beam([x, .3, z], [x * 1.1, 2.1, z * 1.1], .025, .025, '#4a3526')); return merge(a); },
  snowman: () => merge([part(ball(.75, 2), '#ffffff', [0, .6, 0]), part(ball(.53, 2), '#ffffff', [0, 1.55, 0]), part(ball(.38, 2), '#ffffff', [0, 2.25, 0]), part(cone(.07, .5, 6), '#ee8a32', [0, 2.25, .55], [Math.PI / 2, 0, 0]), part(cyl(.42, .42, .16, 12), '#d8453b', [0, 1.95, 0]), part(cyl(.45, .45, .06, 12), '#2b2c3c', [0, 2.55, 0]), part(cyl(.28, .28, .5, 12), '#2b2c3c', [0, 2.8, 0]), beam([.4, 1.6, 0], [1.2, 2.1, .1], .04, .03, '#5b4234'), beam([-.4, 1.6, 0], [-1.2, 1.9, .1], .04, .03, '#5b4234'), part(ball(.05, 0), '#20222c', [.13, 2.35, .34]), part(ball(.05, 0), '#20222c', [-.13, 2.35, .34])]),
  fence: () => merge([part(cube(.12, 1.1, .12), '#a98a68', [0, .55, 0]), part(cube(.07, .1, 3), '#b89a76', [0, .85, 1.5]), part(cube(.07, .1, 3), '#b89a76', [0, .45, 1.5])]),
  post: (h = 2.6, c = '#4a3526') => merge([part(cyl(.05, .07, h, 5), c, [0, h / 2, 0]), part(cube(.6, .06, .06), c, [.25, h - .1, 0])])
};

const TIME = { value: 0 };
const swayMat = k => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: k > .2 ? THREE.DoubleSide : THREE.FrontSide, flatShading: true }); m.onBeforeCompile = s => { s.uniforms.uT = TIME; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  #ifdef USE_INSTANCING
  float ph = instanceMatrix[3].x*.25 + instanceMatrix[3].z*.21; transformed.x += (sin(uT*1.4+ph)+.4*sin(uT*3.1+ph*2.)) * ${k.toFixed(3)} * transformed.y;
  #endif`); }; m.customProgramCacheKey = () => 's' + k; return m; };
const MAT = { rigid: new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), tree: swayMat(.012), grass: swayMat(.09), lit: new THREE.MeshBasicMaterial({ vertexColors: true }) };

/* ---------- road surfaces ---------- */
const TEX = {};
function roadTex(kind, marks) {
  const key = kind + !!marks; if (TEX[key]) return TEX[key];
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512; const g = cv.getContext('2d'), r = rng(kind.length * 7 + 3);
  const base = { snow: '#eef3fb', stone: '#cfc4be', cobble: '#8c9398', dirt: '#c9a77c', plank: '#b18a63', leaf: '#a8693a' }[kind]; g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  const spots = (n, cs, a, b) => { for (let i = 0; i < n; i++) { g.fillStyle = cs[i % cs.length]; g.beginPath(); g.ellipse(r() * 256, r() * 512, a + r() * b, (a + r() * b) * .6, r() * 3, 0, 7); g.fill(); } };
  if (kind === 'snow') { spots(260, ['#ffffff', '#dfe8f6', '#e8effa'], 3, 10); for (let i = 0; i < 8; i++) { g.fillStyle = '#c3d1e8'; g.beginPath(); g.ellipse(128 + (i % 2 ? 20 : -20), i * 64 + 30, 9, 19, 0, 0, 7); g.fill(); } }
  if (kind === 'dirt') spots(420, ['#b8946a', '#d8b98f', '#a98660', '#dcc3a0'], 2, 7);
  if (kind === 'stone' || kind === 'cobble') { const c = kind === 'stone' ? ['#ded5cf', '#c9beb8', '#e6dfd8', '#d2c2c0'] : ['#a3abb0', '#8d979d', '#b6bcbc', '#7d878e'], q = kind === 'stone' ? 64 : 32; g.fillStyle = kind === 'stone' ? '#a99a94' : '#59636a'; g.fillRect(0, 0, 256, 512); for (let y = 0; y < 512; y += q) for (let x = -q; x < 256; x += q) { g.fillStyle = c[Math.floor(r() * 4)]; g.beginPath(); g.roundRect(x + (y / q % 2) * q / 2 + 2, y + 2, q - 4, q - 4, q / 5); g.fill(); } if (kind === 'stone') spots(120, ['#ffb7d0', '#ffd6e4', '#ff9dc0'], 3, 4); }
  if (kind === 'plank') for (let y = 0; y < 512; y += 32) { g.fillStyle = ['#b98f66', '#a67f59', '#c49c74', '#ad8761'][Math.floor(r() * 4)]; g.fillRect(0, y, 256, 30); g.fillStyle = '#5a412c'; g.fillRect(0, y + 29, 256, 3); g.strokeStyle = 'rgba(80,50,25,.25)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(0, y + 6 + k * 8); g.bezierCurveTo(80, y + 2 + k * 8, 160, y + 12 + k * 8, 256, y + 6 + k * 8); g.stroke(); } }
  if (kind === 'leaf') spots(900, ['#d9581f', '#ef8b1f', '#f4c542', '#9a4a20', '#7a5530', '#c43f1f'], 4, 8);
  if (marks) { g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(12, 0, 9, 512); g.fillRect(235, 0, 9, 512); g.fillRect(123, 60, 10, 190); g.fillRect(123, 316, 10, 190); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return TEX[key] = t;
}

/* ---------- the world ---------- */
function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  let ratio = Math.min(devicePixelRatio, 1.75); renderer.setPixelRatio(ratio);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, 1, .1, 900); scene.fog = new THREE.Fog('#fff', 20, 150); scene.add(camera);
  const key = new THREE.DirectionalLight('#fff', 2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 5, far: 170 }); key.shadow.bias = -.0006; key.shadow.normalBias = .06; scene.add(key, key.target);
  const amb = new THREE.HemisphereLight('#fff', '#888', 1.5); scene.add(amb);
  const V3 = () => ({ value: new THREE.Vector3() }), F = (v = 0) => ({ value: v });
  const U = { top: V3(), mid: V3(), hor: V3(), sun: V3(), dir: V3(), stars: F(), aurora: F(), cloud: F(), ridge: F(), end: F(), uT: TIME, near: F(20), far: F(150) };
  const glslNoise = `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+7.)*.15+n(p*9.+1.)*.08;}`;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 32), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 top,mid,hor,sun,dir;uniform float stars,aurora,cloud,ridge,end,uT;${glslNoise}
    void main(){ vec3 v=normalize(d);float y=max(v.y,0.);
      vec3 c=mix(hor,mid,smoothstep(0.,.24,y));c=mix(c,top,smoothstep(.14,.72,y));
      float g=max(dot(v,normalize(dir)),0.);
      if(stars>0.){vec2 q=vec2(atan(v.x,-v.z)*60.,v.y*70.);vec2 i=floor(q);float s=h(i);vec2 o=fract(q)-.5-(vec2(h(i+3.),h(i+9.))-.5)*.6;float b=smoothstep(.16,.0,length(o))*step(.9,s);c+=b*stars*(.55+.45*sin(uT*2.+s*900.))*smoothstep(.02,.25,y);
        float mw=fb(vec2(atan(v.x,-v.z)*3.+v.y*2.,v.y*5.));c+=stars*vec3(.16,.17,.3)*smoothstep(.45,.75,mw)*smoothstep(.1,.5,y);
        float k=floor(uT/5.),f=fract(uT/5.);vec2 a=vec2(h(vec2(k,1.))*1.6-.8,.35+h(vec2(k,2.))*.3)+vec2(.55,-.2)*f*3.;vec2 w=vec2(atan(v.x,-v.z),v.y)-a;float al=dot(w,normalize(vec2(-.55,.2)));float ac=abs(dot(w,normalize(vec2(.2,.55))));c+=stars*smoothstep(.004,.0,ac)*step(0.,al)*smoothstep(.22,0.,al)*step(f,.33)*1.2;}
      if(aurora>0.){float az=atan(v.x,-v.z);for(int i=0;i<3;i++){float fi=float(i);float b=.26+fi*.13+.1*sin(az*2.3+fi*2.+uT*.12)+.05*sin(az*6.+uT*.2);float r=fb(vec2(az*9.+fi*4.+uT*.08,fi));float t=(v.y-b)/.3;float band=smoothstep(0.,.05,t)*exp(-t*3.2)*step(0.,t);c+=aurora*band*r*mix(vec3(.15,1.,.6),vec3(.55,.25,.95),smoothstep(0.,.7,t))*.95;}}
      if(cloud>0.){vec2 q=v.xz/(v.y+.12);float f=fb(q*.9+uT*.012);float m=smoothstep(.5,.78,f)*smoothstep(.03,.22,v.y)*cloud;c=mix(c,mix(hor,vec3(1.),.55),m*.8);}
      c+=sun*(pow(g,5.)*.16+pow(g,32.)*.19+pow(g,260.)*.45+pow(g,2600.)*1.2);
      if(ridge>0.){float az=atan(v.x,-v.z);float a=(.25+(.5+.24*sin(az*4.3+1.)+.13*sin(az*9.7+2.)+.07*sin(az*21.+.5)+.035*sin(az*47.)))*ridge*1.25*(.5+.5*smoothstep(.0,.5,abs(az)));float b=(.2+(.5+.22*sin(az*6.1+4.)+.12*sin(az*14.3+1.)+.06*sin(az*31.)+.03*sin(az*66.)))*ridge*.75*(.35+.65*smoothstep(.0,.35,abs(az)));
        c=mix(c,mix(hor,mid*.85,.55)+sun*pow(g,12.)*.12,smoothstep(.002,-.002,v.y-a));c=mix(c,mix(hor,mid*.75,.28)+sun*pow(g,12.)*.08,smoothstep(.002,-.002,v.y-b));}
      c=mix(c,vec3(1.,.98,.92),end*pow(g,4.));c+=(h(gl_FragCoord.xy)-.5)/200.;gl_FragColor=vec4(c,1.);}` }));
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

  const waterMat = new THREE.ShaderMaterial({ uniforms: { ...U, ice: F() }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;uniform vec3 top,mid,hor,sun,dir;uniform float uT,near,far,ice,end;${glslNoise}
    void main(){vec3 e=w-cameraPosition;float D=length(e);vec3 v=e/D;float t=uT*.6;vec2 p=w.xz;
      float a=n(p*.55+vec2(t,t*.6)),b=n(p*1.5-vec2(t*.7,t));vec3 N=normalize(vec3((a-.5)*.35+(b-.5)*.2,1.,(b-.5)*.35+(a-.5)*.2));N=normalize(mix(N,vec3(0.,1.,0.),ice*.93));
      vec3 r=reflect(v,N);float y=abs(r.y);vec3 s=mix(hor,mid,smoothstep(0.,.3,y));s=mix(s,top,smoothstep(.2,.8,y));float f=pow(1.-max(dot(-v,N),0.),3.);
      vec3 deep=mix(mix(top,vec3(.08,.62,.62),.55),vec3(.62,.72,.92)*(mid+.35),ice);vec3 c=mix(deep,s,clamp(.25+f,0.,1.));
      float g=max(dot(r,normalize(dir)),0.);c+=sun*(pow(g,40.)*.35+pow(g,400.)*1.1);
      if(ice>.5){float k=abs(fb(p*.16)-.5)*18.;float q=abs(fb(p*.3+30.)-.48)*26.;c+=vec3(.5)*(smoothstep(.35,0.,k)+.6*smoothstep(.3,0.,q));c=mix(c,vec3(.93,.94,1.)*(mid+.4),smoothstep(.55,.75,fb(p*.09+7.))*.5);}
      else c+=smoothstep(.83,.95,a*.5+b*.55)*.25;
      c=mix(c,hor,smoothstep(near,far,D));gl_FragColor=vec4(c,1.);}` });
  const iceMat = waterMat.clone(); iceMat.uniforms = { ...U, ice: F(1) };

  /* weather */
  const WN = 1500, wg = new THREE.BufferGeometry(), wr = rng(3); wg.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: WN * 3 }, wr), 3)); wg.setAttribute('id', new THREE.Float32BufferAttribute(Array.from({ length: WN }, (_, i) => i / WN), 1));
  const W = { off: V3(), cam: V3(), col: V3(), size: F(.1), amount: F(1), stretch: F(1), blink: F(), px: F(800), uT: TIME };
  const weather = new THREE.Points(wg, new THREE.ShaderMaterial({ uniforms: W, transparent: true, depthWrite: false,
    vertexShader: `attribute float id;uniform vec3 off,cam;uniform float size,amount,blink,px,uT,stretch;varying float a,s;void main(){vec3 B=vec3(56.,26.,56.);vec3 p=mod(position*B+off-cam+B*.5,B)-B*.5+cam;float k=step(stretch,10.);p.x+=k*sin(uT*.9+id*80.)*.6;p.z+=k*cos(uT*.7+id*50.)*.5;vec4 m=viewMatrix*vec4(p,1.);float i=fract(id*37.);s=id*40.;a=step(i,amount)*smoothstep(28.,16.,-m.z)*smoothstep(.6,2.2,-m.z);a*=mix(1.,smoothstep(.1,1.,sin(uT*1.6+id*200.)),blink);gl_PointSize=min(size*(.6+fract(id*91.)*.8)*px/max(.3,-m.z),90.);gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform vec3 col;uniform float stretch,uT,blink;varying float a,s;void main(){if(a<.01)discard;vec2 p=gl_PointCoord*2.-1.;float rain=step(10.,stretch);float an=s*7.+uT*(1.+fract(s)*2.);float c=cos(an),n=sin(an);if(rain<.5&&stretch>1.1)p=mat2(c,-n,n,c)*p;p.x*=stretch;float d=length(p);float f=mix(smoothstep(1.,stretch>1.1?.75:.1,d),exp(-d*d*6.),blink);vec3 k=col*(1.-(1.-blink)*.25*fract(s*3.)*step(1.1,stretch));gl_FragColor=vec4(k,f*a*mix(.92,.42,rain));}` }));
  weather.frustumCulled = false; weather.renderOrder = 5; scene.add(weather);
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();

  const months = [], frames = [], tickers = [], M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E3 = new THREE.Euler(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3();

  /* a looping side road: a slab following a curve, surfaced like the month */
  function ribbon(grp, pts, w, tex) {
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), N = 110, top = [], uv = [], ti = [], body = [], bi = [], len = curve.getLength(), sam = [];
    for (let i = 0; i <= N; i++) { const p = curve.getPointAt(i / N), t = curve.getTangentAt(i / N), s = new THREE.Vector3(-t.z, 0, t.x).normalize().multiplyScalar(w / 2), l = p.clone().sub(s), r = p.clone().add(s); sam.push([p, s]); top.push(l.x, l.y, l.z, r.x, r.y, r.z); uv.push(0, i / N * len / 7, 1, i / N * len / 7); body.push(l.x, l.y - .01, l.z, l.x, l.y - .55, l.z, r.x, r.y - .55, r.z, r.x, r.y - .01, r.z); if (i < N) { const a = i * 2, b = i * 4; ti.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); for (let k = 0; k < 3; k++) bi.push(b + k, b + k + 4, b + k + 1, b + k + 1, b + k + 4, b + k + 5); } }
    const mk = (p, ix, u) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); if (u) g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
    const a = new THREE.Mesh(mk(top, ti, uv), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide })), b = new THREE.Mesh(mk(body, bi), new THREE.MeshLambertMaterial({ color: tex.edge, side: THREE.DoubleSide }));
    a.castShadow = a.receiveShadow = b.castShadow = true; grp.add(a, b); return sam;
  }

  function buildMonth(m) {
    const D = LAND[m], z0 = -m * L, grp = new THREE.Group(), r = rng(m * 97 + 11), R = (a, b) => a + r() * (b - a), avoid = [], glows = []; months[m] = grp; grp.visible = false; scene.add(grp);
    const zA = m ? z0 : 60, zB = m === 11 ? z0 - L - 170 : z0 - L;
    { // ground
      const len = zA - zB, nx = 88, nz = Math.round(len / 2.2), g = new THREE.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position, c = new Float32Array(p.count * 3), nn = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, z = zA - (0.5 + p.getY(i)) * len, x = px(z) + Math.sign(u) * (Math.abs(u) * 34 + Math.abs(u) ** 3 * 116), y = land(x, z), k = at(z), t = clamp(noise(x * .09 + 3, z * .09) * 1.5 - .25, 0, 1), j = .92 + .14 * h2(x, z), a = val(k, 'g1'), b = val(k, 'g2'); p.setXYZ(i, x, y, z); for (let q = 0; q < 3; q++) c[i * 3 + q] = lerp(a[q], b[q], t) * j; P3.set(land(x - .8, z) - land(x + .8, z), 1.6, land(x, z - .8) - land(x, z + .8)).normalize(); P3.toArray(nn, i * 3); }
      g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); const o = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); o.receiveShadow = true; o.frustumCulled = false; grp.add(o);
    }
    if ([1, 6, 10].includes(m)) { const o = new THREE.Mesh(new THREE.PlaneGeometry(320, L + 24), m === 1 ? iceMat : waterMat); o.rotation.x = -Math.PI / 2; o.position.set(0, -.85, z0 - L / 2); o.frustumCulled = false; grp.add(o); }
    { // main road; its ends fade so one surface dissolves into the next
      const a = m ? z0 + 7 : 60, b = m === 11 ? zB : z0 - L - 7, n = Math.round((a - b) / 1.2), pos = [], uv = [], col = [], ix = [], hard = D.road === 'plank', ws = [-2.9, -2.35, 2.35, 2.9];
      for (let i = 0; i <= n; i++) { const z = lerp(a, b, i / n), x = px(z), y = py(z), fa = m ? 1 - sst(a - 14, a, z) : 1; ws.forEach((w, k) => { const wob = hard ? 0 : (noise(z * .8, k * 9) - .5) * .6; pos.push(x + w + (k % 3 ? 0 : wob), y + .06 + m * .0008 + (hard ? .05 : 0), z); uv.push((w + 2.9) / 5.8, -z / 11); col.push(1, 1, 1, (k % 3 || hard ? 1 : 0) * fa); }); if (i < n) for (let k = 0; k < 3; k++) { const q = i * 4 + k; ix.push(q, q + 1, q + 4, q + 1, q + 5, q + 4); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(ix); g.computeVertexNormals();
      const o = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: roadTex(D.road), vertexColors: true, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); o.receiveShadow = true; o.renderOrder = m * .01; o.frustumCulled = false; grp.add(o);
    }
    const put = (geo, mat, list, shadow = true, tint = .14) => { if (!list.length) return; const o = new THREE.InstancedMesh(geo, mat, list.length), c = new THREE.Color(); list.forEach((q, i) => { E3.set(q.rx || 0, q.ry ?? r() * 6.28, q.rz || 0); M4.compose(P3.set(q.x, q.y, q.z), Q.setFromEuler(E3), S3.set(q.s || 1, (q.s || 1) * (q.sy || 1), q.s || 1)); o.setMatrixAt(i, M4); const t = 1 - tint / 2 + r() * tint; o.setColorAt(i, c.setRGB(t, t, t)); }); o.castShadow = shadow; o.receiveShadow = shadow; grp.add(o); return o; };
    const spot = (z, side) => { const x = px(z) + side; return { x, z, y: land(x, z) }; };
    const scatter = (n, a, b, s0, s1, o = {}) => { const out = []; for (let t = 0; out.length < n && t < n * 6; t++) { const z = z0 - R(o.from || 0, o.to || L), sd = o.side || (r() < .5 ? -1 : 1), d = a + (b - a) * r() ** (o.pow || 1.4), q = spot(z, sd * d); if ([1, 6, 10].includes(m) && q.y < (o.low ?? -.7)) continue; if (o.big && avoid.some(v => Math.hypot(v.x - q.x, v.z - q.z) < o.big)) continue; q.s = R(s0, s1); q.sd = sd; out.push(q); } return out; };
    const glow = (x, y, z, c, s = 1) => glows.push([x, y, z, c, s]);

    /* side roads, looping up and over like the picture that inspired them */
    const T = roadTex(D.road, true); T.edge = { snow: '#9fb2d0', stone: '#8d7f7c', cobble: '#5d666c', dirt: '#8a6a49', plank: '#7a5b3e', leaf: '#6d4526' }[D.road];
    const edge = [];
    for (const [sd, o, k] of [[-1, 12, 1], [1, 62, 1.15], [-1, 88, .9], [1, 4, .85]]) {
      const pts = [[2.4, 0, .06], [7, 7, .4], [15, 15, 1.2], [27, 20, 4], [37, 12, 6.5], [36, -1, 8], [25, -5, 8.6], [17, 5, 9.4], [22, 20, 10], [38, 30, 9], [60, 34, 6], [84, 30, 4]].map(([d, f, h]) => { d = d < 3 ? d : d * k; const z = z0 - o - f * k, x = px(z) + sd * d; return new THREE.Vector3(x, Math.max(py(z), h > .5 ? land(x, z) * .6 : -9) + h + .02, z); });
      const sam = ribbon(grp, pts, 4.2, T), pil = [];
      sam.forEach(([p, s], i) => { avoid.push(p); const g = land(p.x, p.z); if (i % 9 === 4 && p.y - g > 1.8) pil.push({ x: p.x, y: g - 1, z: p.z, s: 1, sy: p.y - g + .5, ry: 0 }); if (i > 14 && i % 2 === 0) for (const e of [-1, 1]) edge.push({ x: p.x + s.x * e * .93, y: p.y, z: p.z + s.z * e * .93, s: R(.8, 1.25) }); });
      put(merge([part(cyl(.32, .4, 1, 8), T.edge, [0, .5, 0])]), MAT.rigid, pil);
    }

    /* diamond signs */
    const signs = [[-4.3, 6, 1.25, MONTHS[m], .22], [9.5, 40, .8, '', -.35], [-11, 79, .8, '', .4], [13, 108, .75, '', -.3]];
    signs.forEach(([d, o, s, text, ry], i) => { const q = spot(z0 - o, d), g = new THREE.Group(), cv = document.createElement('canvas'); cv.width = cv.height = 512; signArt(cv, text, (m * 3 + i) % 4); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      const f = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: .5, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: D.stars * .3 })); f.position.set(0, 3.3, .07); f.rotation.z = (r() - .5) * .16; const back = new THREE.Mesh(merge([part(cyl(.07, .07, 4.4, 8), '#8d9296', [0, 1.2, 0])]), MAT.rigid); f.castShadow = back.castShadow = true; g.add(f, back); g.scale.setScalar(s); g.position.set(q.x, Math.max(q.y, -1.2), q.z); g.rotation.y = ry; grp.add(g); if (text) grp.userData.sign = { cv, t }; });

    SCENES[m]({ grp, put, scatter, spot, glow, edge, R, r, z0, avoid, tick: f => tickers.push([m, f]) });

    /* picture frames */
    [[28, 1], [51, -1], [75, 1], [99, -1]].forEach(([o, sd], i) => {
      const z = z0 - o, q = spot(z, sd * 6.5), g = new THREE.Group(), hub = new THREE.Group(), y = py(z) + 2.75; g.position.set(q.x, y, z); g.rotation.y = Math.atan2(-sd * .72, .69);
      const wood = m === 1 || m === 11 ? '#7c4a36' : '#6d4c35', ph = y - q.y + 2.1;
      const posts = new THREE.Mesh(merge([part(cube(.16, ph, .16), wood, [-2.55, 2.1 - ph / 2, -.2]), part(cube(.16, ph, .16), wood, [2.55, 2.1 - ph / 2, -.2]), part(cube(5.6, .16, .2), wood, [0, 2.12, -.2])]), MAT.rigid); posts.castShadow = true; g.add(posts);
      const prints = [0, 1, 2].map(k => { const o = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 3.6), new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide, toneMapped: false })); o.position.set(0, 0, -.05 * k); o.rotation.z = [0, -.05, .06][k]; hub.add(o); return o; }); prints[0].castShadow = true;
      const clips = new THREE.Mesh(merge([part(cube(.05, .42, .05), '#30292a', [-1.5, 1.95, -.05]), part(cube(.05, .42, .05), '#30292a', [1.5, 1.95, -.05])]), MAT.rigid); hub.add(clips); g.add(hub); grp.add(g);
      const f = { m, i, z, sd, g, hub, prints, hover: 0, show: 0, lum: 1 - D.stars * .16, tex: null }; prints[1].material.color.setScalar(.88 * f.lum); prints[2].material.color.setScalar(.76 * f.lum); prints[0].material.color.setScalar(f.lum); prints.forEach(p => p.userData.f = f); frames.push(f);
    });
    if (glows.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(glows.flatMap(q => q.slice(0, 3)), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(glows.flatMap(q => C3(q[3]).multiplyScalar(q[4] > 2 ? .55 : .9).toArray()), 3)); for (const [lo, hi, sz] of [[0, 1.01, 1.5], [1.01, 99, 7]]) { const l = glows.filter(q => q[4] >= lo && q[4] < hi); if (!l.length) continue; const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(l.flatMap(q => q.slice(0, 3)), 3)); h.setAttribute('color', new THREE.Float32BufferAttribute(l.flatMap(q => C3(q[3]).toArray()), 3)); grp.add(new THREE.Points(h, new THREE.PointsMaterial({ map: glowTex, vertexColors: true, size: sz, transparent: true, opacity: sz > 2 ? .5 : .95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))); } }
  }

  function signArt(cv, text, kind) {
    const g = cv.getContext('2d'); g.clearRect(0, 0, 512, 512); g.save(); g.translate(256, 256); g.rotate(Math.PI / 4);
    for (const [s, c, q] of [[172, '#c57f0a', 26], [168, '#f8b21f', 24], [154, '#14130f', 18], [146, '#f8b21f', 14]]) { g.fillStyle = c; g.beginPath(); g.roundRect(-s, -s, s * 2, s * 2, q); g.fill(); } g.restore(); g.fillStyle = g.strokeStyle = '#14130f';
    if (text) { g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 100; do g.font = `800 ${s -= 2}px Overpass, "Segoe UI", sans-serif`; while (g.measureText(text).width > 300); g.fillText(text, 256, 236); g.font = '700 46px Overpass, "Segoe UI", sans-serif'; g.fillText(YEAR, 256, 312); }
    else { g.lineWidth = 36; g.lineCap = 'butt'; g.lineJoin = 'round'; const head = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -52); g.lineTo(52, 26); g.lineTo(-52, 26); g.fill(); g.restore(); };
      if (kind === 0) { g.beginPath(); g.moveTo(256, 390); g.lineTo(256, 190); g.stroke(); head(256, 165, 0); }
      if (kind === 1) { g.beginPath(); g.moveTo(215, 385); g.lineTo(215, 260); g.quadraticCurveTo(215, 215, 262, 215); g.lineTo(300, 215); g.stroke(); head(322, 215, Math.PI / 2); }
      if (kind === 2) { g.beginPath(); g.moveTo(205, 385); g.lineTo(205, 235); g.arc(257, 235, 52, Math.PI, 0); g.lineTo(309, 270); g.stroke(); head(309, 290, Math.PI); }
      if (kind === 3) { g.beginPath(); g.moveTo(256, 390); g.lineTo(256, 310); g.lineTo(196, 215); g.moveTo(256, 310); g.lineTo(316, 215); g.stroke(); head(184, 196, -.56); head(328, 196, .56); } }
  }

  const c = new THREE.Color(), sunDir = new THREE.Vector3();
  function atmosphere(z, wide, dt) {
    const k = at(z), v = q => val(k, q);
    for (const q of ['top', 'mid', 'hor', 'sun']) U[q].value.fromArray(v(q));
    for (const q of ['stars', 'aurora', 'cloud', 'ridge']) U[q].value = v(q);
    U.dir.value.set((px(z - 90) - px(z)) / 90, v('sunH'), -1).normalize(); U.end.value = sst(10.9, 12, -z / L);
    U.near.value = lerp(14, 60, wide); U.far.value = v('far') * lerp(1, 1.9, wide);
    const S = THREE.SRGBColorSpace; scene.fog.color.setRGB(...v('hor'), S); scene.fog.near = U.near.value; scene.fog.far = U.far.value;
    key.color.setRGB(...v('key'), S); key.intensity = v('kI'); amb.color.setRGB(...v('amb'), S); amb.groundColor.setRGB(...v('g1')).lerp(c.setRGB(...v('amb'), S), .4); amb.intensity = v('aI');
    const w = v('wv'); W.off.value.x += w[0] * dt; W.off.value.y += w[1] * dt; W.off.value.z += w[2] * dt; for (const [i, s] of [['x', 56], ['y', 26], ['z', 56]]) W.off.value[i] %= s;
    W.col.value.fromArray(v('wx')); W.size.value = v('ws'); W.amount.value = v('wn'); W.blink.value = v('wb'); W.stretch.value = v('wl'); if (W.stretch.value > 3 && W.stretch.value < 12) W.amount.value *= .15;
  }
  function light(x, y, z) { const q = 2; x = Math.round(x / q) * q; z = Math.round((z - 18) / q) * q; key.target.position.set(x, 0, z); key.position.set(x + 38, 62, z + 34); }
  function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 76 : 60; camera.updateProjectionMatrix(); W.px.value = h * ratio * .9; }
  addEventListener('resize', resize); resize();
  let slow = 0;
  return { renderer, scene, camera, months, frames, signArt, buildMonth, resize, sky,
    render(z, wide, dt, focus) {
      TIME.value += dt; const cur = clamp(-z / L, 0, 11.99); atmosphere(z, wide, dt); sky.position.copy(camera.position); W.cam.value.copy(camera.position); light(px(z), 0, z);
      months.forEach((g, i) => g.visible = i > cur - 1.3 - (wide > .01 ? 0 : 0) && i < cur + 1.25 + wide * 1.6);
      for (const [m, f] of tickers) if (months[m].visible) f(TIME.value, dt);
      renderer.render(scene, camera);
      slow = dt > .03 ? slow + 1 : Math.max(0, slow - .5); if (slow > 60 && ratio > .8) { ratio *= .8; slow = 0; renderer.setPixelRatio(ratio); resize(); }
    } };
}

/* ---------- what grows, stands and floats in each month ---------- */
const flock = (k, n, x, y, zo, c = '#2c3440') => { const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.25, 1, 0, .1, 0, 0, .25], 3)); tri.computeVertexNormals(); const g = new THREE.Group(), mt = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }), bs = []; for (let i = 0; i < n; i++) { const b = new THREE.Group(), a = new THREE.Mesh(tri, mt), d = new THREE.Mesh(tri, mt); d.scale.x = -1; b.add(a, d); const q = Math.ceil(i / 2); b.position.set((i % 2 ? 1 : -1) * q * 1.7, k.R(-.4, .4), q * 1.5); g.add(b); bs.push([a, d, i]); } k.grp.add(g); k.tick(t => { g.position.set(x + Math.sin(t * .05) * 24, y + Math.sin(t * .3), k.z0 - zo - Math.cos(t * .05) * 20); g.rotation.y = Math.sin(t * .05) * .7; for (const [a, d, i] of bs) { const f = Math.sin(t * 6 + i) * .55; a.rotation.z = f; d.rotation.z = -f; } }); };
const village = (k, list, snow, wall) => { k.put(GEO.cabin(snow, wall), MAT.rigid, list, true); k.put(GEO.panes(), MAT.lit, list, false, 0); list.forEach(q => k.glow(q.x, q.y + 1.5 * q.s, q.z, '#ff9d3c', 3)); };
const fix = (list, f) => (list.forEach(q => q.ry = f ? f(q) : 0), list);
const SCENES = [
  k => { // January
    k.put(GEO.pine(true), MAT.tree, k.scatter(150, 10, 75, .7, 1.9, { big: 3.5 })); k.put(GEO.pine(true, '#3a6f68'), MAT.tree, k.edge.filter((_, i) => i % 5 === 0).map(q => ({ ...q, s: q.s * .28 })));
    k.put(GEO.rock('#7f8da3', true), MAT.rigid, k.scatter(40, 5, 40, .3, 1.1)); k.put(GEO.snowman(), MAT.rigid, [k.spot(k.z0 - 17, 5.4), k.spot(k.z0 - 64, -6.4)].map((q, i) => ({ ...q, s: .85, ry: i ? .7 : -.6 })));
    village(k, [k.spot(k.z0 - 40, -17), k.spot(k.z0 - 90, 18)].map((q, i) => ({ ...q, s: 1.5, ry: i ? -.9 : .9 })), true);
  },
  k => { // February
    const bare = k.scatter(46, 7.5, 60, .8, 1.7, { big: 3, low: -2 }).map(q => ({ ...q, y: Math.max(q.y, -.85) })); k.put(GEO.bare(true), MAT.tree, bare); const l = [];
    bare.forEach(q => { for (let i = 0; i < 4; i++) { const a = k.R(0, 6.28), p = { x: q.x + Math.cos(a) * 1.7 * q.s, y: q.y + k.R(2.3, 3.7) * q.s, z: q.z + Math.sin(a) * 1.7 * q.s, s: k.R(.7, 1.1) }; l.push(p); k.glow(p.x, p.y, p.z, '#ff5a2a', 1); if (!i) k.glow(p.x, p.y, p.z, '#ff4a20', 3); } });
    const posts = []; for (let o = 11; o < L; o += 11) for (const s of [-1, 1]) { const z = k.z0 - o, x = px(z) + s * 3.5; posts.push({ x, z, y: py(z) - .6, ry: s > 0 ? Math.PI : 0, s: 1.15 }); const p = { x: x - s * .55, y: 1.95, z, s: .85 }; l.push(p); k.glow(p.x, p.y, z, '#ff6a30', 1); k.glow(p.x, p.y, z, '#ff4a20', 3); }
    k.put(GEO.post(2.8), MAT.rigid, posts); k.edge.filter((_, i) => i % 6 === 0).forEach(q => { l.push({ ...q, y: q.y + .4, s: .8 }); k.glow(q.x, q.y + .4, q.z, '#ff7a3a', 1); }); k.put(GEO.lantern(), MAT.lit, l, false);
    k.put(GEO.rock('#8f92b5', true), MAT.rigid, k.scatter(30, 8, 50, .5, 1.6, { low: -2 }));
    const f = [], fg = GEO.lantern(); for (let i = 0; i < 26; i++) { const o = new THREE.Mesh(fg, MAT.lit); const b = [k.R(-45, 45), k.R(7, 26), k.z0 - k.R(5, L)]; k.grp.add(o); f.push([o, b, k.R(0, 6)]); o.scale.setScalar(1.3); } k.tick(t => f.forEach(([o, b, p]) => o.position.set(b[0] + Math.sin(t * .3 + p) * 1.5, b[1] + Math.sin(t * .4 + p) * .9, b[2])));
  },
  k => { // March
    const pk = ['#ffc2d6', '#ffd9e5', '#f99fc0', '#ffb0cc', '#fff0f5'], a = [], b = []; for (let o = 6; o < L; o += 11.5) for (const s of [-1, 1]) { const q = k.spot(k.z0 - o - k.R(0, 3), s * k.R(9.6, 11)); q.s = k.R(1.2, 1.65); (k.r() < .5 ? a : b).push(q); }
    a.push(...k.scatter(40, 14, 70, .9, 1.7, { big: 3.5 })); b.push(...k.scatter(40, 14, 70, .9, 1.7, { big: 3.5 })); k.put(GEO.tree(pk, 2, '#4e3630'), MAT.tree, a); k.put(GEO.tree(pk.slice().reverse(), 5, '#4e3630'), MAT.tree, b);
    k.put(GEO.tuft('#7fbf5c', '#97cf6c'), MAT.grass, k.scatter(900, 3.4, 34, .6, 1.3), false); k.put(GEO.flower('#ffffff'), MAT.grass, k.scatter(260, 3.3, 24, .5, .9), false);
    k.put(GEO.tree(pk, 2), MAT.tree, k.edge.filter((_, i) => i % 7 === 0).map(q => ({ ...q, s: q.s * .3 }))); const pet = k.scatter(700, 2.9, 20, .5, 1); k.put(merge([part(new THREE.CircleGeometry(.11, 5), '#ffc4d8', [0, .03, 0], [-Math.PI / 2, 0, 0])]), MAT.rigid, pet, false);
  },
  k => { // April
    const cs = ['#ef3f3f', '#ffcb2e', '#f77fb4', '#fff3e6', '#8d4bb8', '#ff8426'], rows = cs.map(() => []); for (let s of [-1, 1]) for (let j = 0; j < 14; j++) { const d = 4 + j * 1.35 + (j > 6 ? 2 : 0); for (let o = 0; o < L; o += .72 + j * .05) { if (k.r() < .06) continue; const q = k.spot(k.z0 - o + k.R(-.15, .15), s * (d + k.R(-.22, .22))); q.s = k.R(.85, 1.15); rows[(j + (s > 0 ? 2 : 0)) % 6].push(q); } }
    rows.forEach((l, i) => k.put(GEO.tulip(cs[i]), MAT.grass, l, false)); k.put(GEO.tulip('#ff5a4a'), MAT.grass, k.edge, false); k.put(GEO.tree(['#5fa04a', '#78b556', '#4d8c42'], 3), MAT.tree, k.scatter(46, 26, 80, .9, 1.7, { big: 4 }));
    for (const [d, o] of [[-24, 36], [27, 92], [-46, 100]]) { const q = k.spot(k.z0 - o, d), g = new THREE.Group(), tower = new THREE.Mesh(merge([part(cyl(1.1, 1.9, 7, 8), '#f2ead8', [0, 3.5, 0]), part(cyl(2.05, 2.05, .3, 8), '#8a5a3a', [0, 1.6, 0]), part(cone(1.35, 1.5, 8), '#8a4030', [0, 7.7, 0]), part(cube(.8, 1.5, .2), '#5b3a28', [0, .75, 1.75])]), MAT.rigid); const sails = new THREE.Mesh(merge([0, 1, 2, 3].flatMap(i => { const a = i * Math.PI / 2; return [part(cube(.14, 4.6, .1), '#6b4630', [Math.sin(a) * 2.3, Math.cos(a) * 2.3, 0], [0, 0, -a]), part(cube(.95, 3.4, .05), '#fffaf0', [Math.sin(a) * 2.7 + Math.cos(a) * .5, Math.cos(a) * 2.7 - Math.sin(a) * .5, 0], [0, 0, -a])]; })), MAT.rigid); sails.position.set(0, 7, 1.7); tower.castShadow = sails.castShadow = true; g.add(tower, sails); g.scale.setScalar(1.35); g.position.set(q.x, q.y, q.z); g.rotation.y = d < 0 ? .6 : -.6; k.grp.add(g); k.tick((t, dt) => sails.rotation.z -= dt * .55); }
  },
  k => { // May
    for (const [c, n] of [['#ffffff', 380], ['#ff6f59', 320], ['#ffd84f', 380], ['#7f8fe6', 280], ['#f58ac0', 240]]) k.put(GEO.flower(c), MAT.grass, k.scatter(n, 3.2, 38, .7, 1.4), false); k.put(GEO.tuft('#5fae44', '#86c654'), MAT.grass, k.scatter(1500, 3.1, 42, .7, 1.7), false);
    k.put(GEO.tree(['#4f9e45', '#6bb552', '#3f8c40', '#83c45e'], 4), MAT.tree, k.scatter(52, 13, 80, 1, 2.1, { big: 4 })); k.put(GEO.flower('#ff8a6a'), MAT.grass, k.edge, false); k.put(GEO.rock('#a5a89c'), MAT.rigid, k.scatter(26, 5, 45, .3, 1));
    const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .06, .26, 0, .2, .2, 0, -.12, 0, 0, .02, .2, 0, -.12, 0, 0, -.08], 3)); wing.computeVertexNormals(); const bf = []; for (let i = 0; i < 26; i++) { const g = new THREE.Group(), mt = new THREE.MeshBasicMaterial({ color: ['#ffb02e', '#ffffff', '#5aa8ff', '#ff7aa8'][i % 4], side: THREE.DoubleSide }), a = new THREE.Mesh(wing, mt), b = new THREE.Mesh(wing, mt); b.scale.x = -1; g.add(a, b); const q = k.spot(k.z0 - k.R(3, L), k.R(-7, 7)); k.grp.add(g); bf.push([g, a, b, q, k.R(0, 6)]); }
    k.tick(t => bf.forEach(([g, a, b, q, p]) => { g.position.set(q.x + Math.sin(t * .7 + p) * 1.6, q.y + 1.3 + Math.sin(t * 1.3 + p) * .5, q.z + Math.cos(t * .5 + p) * 1.6); g.rotation.y = t * .5 + p; const f = Math.sin(t * 13 + p) * .95; a.rotation.z = f; b.rotation.z = -f; })); flock(k, 7, 8, 21, 80);
  },
  k => { // June
    const l = []; for (const s of [-1, 1]) for (let j = 0; j < 15; j++) { const d = 3.9 + j * 1.75; for (let o = 0; o < L; o += .62 + j * .06) { const q = k.spot(k.z0 - o, s * (d + k.R(-.2, .2))); q.s = k.R(.9, 1.35); l.push(q); } } k.put(GEO.lavender(), MAT.grass, l, false); k.put(GEO.lavender(), MAT.grass, k.edge, false);
    const cyp = merge([part(cyl(.12, .16, .8), '#5b4234', [0, .3, 0]), part(sph(.8, 8, 9), '#3f6b45', [0, 3.2, 0], [0, 0, 0], [1, 3.5, 1])]); k.put(cyp, MAT.tree, k.scatter(40, 14, 70, .8, 1.5, { big: 3.5 })); k.put(GEO.tree(['#7d9a4c', '#93ad58', '#6b8a44'], 6), MAT.tree, k.scatter(22, 22, 75, .9, 1.6, { big: 4 }));
    village(k, [{ ...k.spot(k.z0 - 70, -31), s: 1.7, ry: .8 }], false, '#d9b48a'); const bs = [['#e8503f', '#ffc24a'], ['#3f7fc4', '#ffd34f'], ['#8a5cc9', '#ff9a5c'], ['#e5588a', '#7fc4d8']].map(c => GEO.balloon(...c)); const o = []; for (let i = 0; i < 11; i++) { const e = new THREE.Mesh(bs[i % 4], MAT.rigid), z = k.z0 - 8 - i * 14; const p = [px(z) + (i % 2 ? 1 : -1) * k.R(13, 48), k.R(11, 34), z, k.R(0, 6)]; e.scale.setScalar(k.R(.75, 1.15)); k.grp.add(e); o.push([e, p]); } k.tick(t => o.forEach(([e, p]) => { e.position.set(p[0] + Math.sin(t * .12 + p[3]) * 3, p[1] + Math.sin(t * .22 + p[3]) * 1.6, p[2]); e.rotation.y = t * .06 + p[3]; }));
  },
  k => { // July
    k.put(GEO.palm(), MAT.tree, [...k.scatter(46, 8.5, 48, .8, 1.35, { side: 1, big: 3 }), ...k.scatter(6, 4.4, 5.4, .8, 1, { side: -1, low: -2 })]); k.put(GEO.parasol('#ff5f4a', '#fff7e8'), MAT.rigid, k.scatter(9, 9, 20, .95, 1.15, { side: 1, pow: 1, big: 3 })); k.put(GEO.parasol('#ffc93c', '#fff7e8'), MAT.rigid, k.scatter(7, 9, 24, .95, 1.15, { side: 1, pow: 1, big: 3 }));
    k.put(GEO.rock('#a89a88'), MAT.rigid, k.scatter(26, 6, 60, .5, 2, { side: -1, low: -5 }).map(q => ({ ...q, y: Math.max(q.y, -1.5) }))); k.put(GEO.tuft('#8fae56', '#b5c468'), MAT.grass, k.scatter(340, 4, 40, .8, 1.6, { side: 1 }), false); k.put(GEO.flower('#ff5f7a'), MAT.grass, k.edge, false);
    const ps = []; for (let o = 3; o < L; o += 4) { const z = k.z0 - o; ps.push({ x: px(z) - 3, y: py(z) - 1.6, z, ry: 0 }); } k.put(merge([part(cyl(.11, .13, 2.9, 7), '#8a6847', [0, 1.45, 0]), part(cyl(.13, .13, .12, 7), '#f4ead6', [0, 2.6, 0])]), MAT.rigid, ps); { const pts = ps.map((q, i) => new THREE.Vector3(q.x, q.y + 2.55, q.z)), full = []; pts.forEach((p, i) => { full.push(p); if (pts[i + 1]) full.push(p.clone().lerp(pts[i + 1], .5).add(new THREE.Vector3(0, -.35, 0))); }); k.grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(full), 260, .035, 4), new THREE.MeshLambertMaterial({ color: '#efe2c4' }))); }
    const bg = [GEO.boat('#ffffff', '#ff6a4a'), GEO.boat('#2f7fb0', '#fff8ea'), GEO.boat('#d8453b', '#ffe08a')], bs = []; for (let i = 0; i < 9; i++) { const o = new THREE.Mesh(bg[i % 3], MAT.rigid); o.position.set(-k.R(18, 70), -.8, k.z0 - 6 - i * 14); o.scale.setScalar(k.R(1, 1.7)); k.grp.add(o); bs.push([o, k.R(0, 6), k.R(0, 6)]); } k.tick(t => bs.forEach(([o, p, a]) => { o.rotation.set(Math.sin(t + p) * .05, a + Math.sin(t * .1 + p) * .3, Math.sin(t * .8 + p) * .07); o.position.y = -.85 + Math.sin(t * .9 + p) * .1; })); flock(k, 9, -20, 15, 55, '#ffffff');
  },
  k => { // August
    k.put(GEO.pine(false, '#2b5a4c'), MAT.tree, k.scatter(150, 11, 75, .8, 2, { big: 3.5 })); k.put(GEO.tuft('#4a7d4d', '#5f9258'), MAT.grass, k.scatter(1100, 3.1, 34, .7, 1.4), false); k.put(GEO.rock('#5f6b80'), MAT.rigid, k.scatter(30, 5, 40, .3, 1.1));
    const fires = [], tents = [[], [], []]; for (const [o, s] of [[15, -1], [40, 1], [64, -1], [88, 1], [113, -1], [118, 1]]) { const f = k.spot(k.z0 - o, s * 9); fires.push(f); [[4.2, .6], [2.6, 3.6]].forEach(([d, e], i) => { const q = k.spot(k.z0 - o - e, s * (9 + d)); q.ry = s * (i ? -.5 : -1.3); q.s = 1.05; tents[(o + i) % 3].push(q); k.glow(q.x, q.y + 1, q.z, '#ffa24a', 3); }); k.glow(f.x, f.y + .7, f.z, '#ff7a24', 3); k.glow(f.x, f.y + .6, f.z, '#ffb24a', 3); for (const w of [-1.3, 1.2]) k.put(merge([part(cyl(.22, .22, 1.5, 7), '#5d4030', [0, .22, 0], [0, 0, Math.PI / 2])]), MAT.rigid, [{ ...f, x: f.x + w, z: f.z + .8, ry: w }]); }
    tents.forEach((l, i) => k.put(GEO.tent(['#ff8f3d', '#f2c14a', '#e5654a'][i]), MAT.lit, l, false, 0)); const fl = new THREE.Mesh(merge([part(cone(.42, 1.3, 6), '#ff6a1f', [0, .7, 0]), part(cone(.26, .95, 6), '#ffb63a', [.05, .62, .08]), part(cone(.13, .5, 5), '#fff0a8', [0, .45, .2])]), MAT.lit); const fs = fires.map(f => { const o = fl.clone(); o.position.set(f.x, f.y, f.z); k.grp.add(o); return o; }); k.put(merge([part(cyl(.09, .09, 1.2, 5), '#4a2d1f', [0, .12, 0], [0, .4, Math.PI / 2]), part(cyl(.09, .09, 1.2, 5), '#4a2d1f', [0, .16, 0], [0, -.7, Math.PI / 2])]), MAT.rigid, fires); k.tick(t => fs.forEach((o, i) => { o.scale.set(1 + Math.sin(t * 9 + i) * .1, 1 + Math.sin(t * 12 + i * 2) * .18, 1); o.rotation.y = t * 1.5; }));
    k.edge.filter((_, i) => i % 4 === 0).forEach(q => k.glow(q.x, q.y + .35, q.z, '#ffd27a', 1));
  },
  k => { // September
    k.put(GEO.wheat(), MAT.grass, k.scatter(4200, 3.5, 34, .8, 1.25, { pow: 1.15 }), false); k.put(GEO.wheat(), MAT.grass, k.edge.map(q => ({ ...q, s: q.s * .7 })), false); k.put(GEO.bale(), MAT.rigid, k.scatter(34, 10, 60, .9, 1.35, { big: 3.6 }));
    k.put(GEO.tree(['#a3a03f', '#c0ae48', '#8a8f3a', '#d3b44c'], 7), MAT.tree, k.scatter(34, 17, 80, 1, 1.9, { big: 4 })); const f = []; for (const s of [-1, 1]) for (let o = 0; o < L; o += 3) { const z = k.z0 - o, q = { x: px(z) + s * 3.25, z, y: py(z) - .1 }; q.ry = Math.atan2(px(z - 3) - px(z), -3); if ((o / 3) % 14 < 10) f.push(q); } k.put(GEO.fence(), MAT.rigid, f);
    village(k, [{ ...k.spot(k.z0 - 62, 27), s: 2.1, ry: -.8 }], false, '#a8402f'); flock(k, 15, -6, 22, 60); flock(k, 11, 22, 27, 95);
  },
  k => { // October
    const s = [['#d9471c', '#ef7a1e', '#c43517', '#f59a2c'], ['#f2b52e', '#f7cf4e', '#e8951f', '#f5a93a'], ['#a9301b', '#cc4420', '#e06628', '#8f2a1c']]; s.forEach((c, i) => k.put(GEO.tree(c, 8 + i, '#4a3428'), MAT.tree, k.scatter(48, 9.6, 70, 1.1, 2, { big: 3.6 })));
    k.put(GEO.pumpkin(), MAT.rigid, k.scatter(120, 3.7, 22, .7, 1.6)); const lf = new THREE.CircleGeometry(.14, 4); for (const c of ['#e8651f', '#f4bd3a', '#b83a1c']) k.put(merge([part(lf.clone(), c, [0, .04, 0], [-Math.PI / 2, 0, 0])]), MAT.rigid, k.scatter(620, 2.7, 24, .7, 1.4), false);
    k.put(GEO.tuft('#a88a42', '#c9a04c'), MAT.grass, k.scatter(500, 3.6, 30, .6, 1.2), false); k.put(GEO.pumpkin(), MAT.rigid, k.edge.filter((_, i) => i % 5 === 0).map(q => ({ ...q, s: .7 }))); village(k, [{ ...k.spot(k.z0 - 44, 18), s: 1.5, ry: -.9 }], false);
  },
  k => { // November
    const w = k.scatter(1500, 3.5, 36, .8, 1.6, { low: -1.7, pow: 1.1 }); k.put(GEO.reed(), MAT.grass, w, false); k.put(GEO.bare(false), MAT.tree, k.scatter(34, 9, 55, 1.1, 2.2, { low: -1.8, big: 3 })); k.put(GEO.tree(['#a8703a', '#8f6a3c', '#b8863f'], 11), MAT.tree, k.scatter(22, 12, 60, 1, 1.7, { big: 3.5 })); k.put(GEO.tuft('#8d8c4d', '#a8a060'), MAT.grass, k.edge, false);
    const ps = [], l = []; for (let o = 2; o < L; o += 4) for (const s of [-1, 1]) { const z = k.z0 - o, x = px(z) + s * 3; ps.push({ x, y: py(z) - 1.9, z, ry: 0 }); if ((o - 2) % 12 === 0) { l.push({ x, y: py(z) + 1.35, z, ry: 0 }); k.glow(x, py(z) + 1.4, z, '#ffc06a', 1); k.glow(x, py(z) + 1.4, z, '#ff9d3c', 3); } } k.put(merge([part(cyl(.1, .12, 3, 6), '#6d5644', [0, 1.5, 0])]), MAT.rigid, ps); k.put(merge([part(cube(.24, .36, .24), '#ffd58a'), part(cone(.24, .18, 4), '#3f3530', [0, .27, 0], [0, .78, 0])]), MAT.lit, l, false, 0);
    const bs = [[-8, 38], [11, 66], [-13, 90]].map(([d, o], i) => { const b = new THREE.Mesh(GEO.boat('#7a4f38'), MAT.rigid); b.position.set(px(k.z0 - o) + d, -.8, k.z0 - o); b.rotation.y = i * 1.3 + .5; k.grp.add(b); return b; }); k.tick(t => bs.forEach((b, i) => { b.position.y = -.82 + Math.sin(t * .8 + i) * .05; b.rotation.z = Math.sin(t * .7 + i) * .04; })); flock(k, 7, 0, 13, 50, '#5d6a6c');
  },
  k => { // December
    k.put(GEO.pine(true, '#23504f'), MAT.tree, k.scatter(120, 13, 80, .9, 2.1, { big: 4.4, to: L + 60 })); const v = []; for (const [o, s, d] of [[16, 1, 13], [22, -1, 15], [40, -1, 14], [41, 1, 19], [62, 1, 14], [66, -1, 17], [88, -1, 14], [86, 1, 17], [108, 1, 13], [112, -1, 16]]) { const q = k.spot(k.z0 - o, s * d); q.s = k.R(1.3, 1.75); q.ry = -s * k.R(.8, 1.3); v.push(q); } village(k, v.filter((_, i) => i % 2), true); village(k, v.filter((_, i) => i % 2 === 0), true, '#9c4436');
    const ps = [], bulbs = [[], [], [], []], cs = ['#ffd257', '#ff5d4a', '#63b6ff', '#7be08a']; for (const s of [-1, 1]) for (let o = 4; o < L; o += 9) { const z = k.z0 - o, x = px(z) + s * 3.7, y = py(z) + 3.3; ps.push({ x, y: py(z) - .4, z, ry: 0 }); if (o + 9 < L) for (let i = 0; i < 9; i++) { const t = i / 9, zz = z - 9 * t, p = { x: px(zz) + s * 3.7, y: lerp(y, py(z - 9) + 3.3, t) - Math.sin(t * Math.PI) * .75, z: zz, s: 1 }; const c = (i + o) % 4; bulbs[c].push(p); k.glow(p.x, p.y, p.z, cs[c], 1); } } k.put(merge([part(cyl(.05, .07, 3.8, 6), '#4a3526', [0, 1.9, 0])]), MAT.rigid, ps);
    const big = [k.spot(k.z0 - 30, 9.5), k.spot(k.z0 - 77, -10), k.spot(k.z0 - 101, 11), k.spot(k.z0 - 52, 9.5)]; big.forEach((q, j) => { q.s = 1.15; for (let i = 0; i < 70; i++) { const h = k.r(), a = i * 2.4, rr = (1.75 * (1 - h) + .12) * q.s, p = { x: q.x + Math.cos(a) * rr, y: q.y + (1.1 + h * 5.4) * q.s, z: q.z + Math.sin(a) * rr, s: 1.1 }; bulbs[i % 4].push(p); k.glow(p.x, p.y, p.z, cs[i % 4], 1); } k.glow(q.x, q.y + 6.9 * q.s, q.z, '#ffe08a', 3); bulbs[0].push({ x: q.x, y: q.y + 6.8 * q.s, z: q.z, s: 3.4 }); }); k.put(GEO.pine(false, '#1f5a47'), MAT.rigid, big);
    k.edge.filter((_, i) => i % 3 === 0).forEach((q, i) => { bulbs[i % 4].push({ ...q, y: q.y + .15, s: 1.3 }); k.glow(q.x, q.y + .15, q.z, cs[i % 4], 1); }); bulbs.forEach((l, i) => k.put(merge([part(ball(.075, 0), cs[i])]), MAT.lit, l, false, 0)); k.put(GEO.snowman(), MAT.rigid, [{ ...k.spot(k.z0 - 13, 5.6), s: .85, ry: -.6 }, { ...k.spot(k.z0 - 82, -5.8), s: .85, ry: .6 }]);
  }
];
