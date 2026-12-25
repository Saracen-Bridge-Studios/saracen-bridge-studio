/* 2.4.5 (Tim, 25 Dec 2026: "put some christmas lights around as well make it feel like christmas maybe a tree and some snow"): the lot dressed for
   the holidays. Only made while SB_HOLIDAY says so (ui/theme.js), and nothing here is needed for the lot or the bridge to work. */
import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, AdditiveBlending, Object3D, Points, ShaderMaterial, Shape, SphereGeometry, TorusGeometry, Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const PI = Math.PI, TONES = ["#ff1d12", "#12d63c", "#ffa51f", "#2a6bff", "#ffe2b0"].map(c => new Color(c));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* falling snow: the flakes keep their own places in the world and are only drawn near the camera, so it snows wherever the ride goes */
export function snowfall({ n = 2600, box = [80, 46, 80], floor = 0, size = 1.2 } = {}) {
  const r = dice(77), p = new Float32Array(n * 3), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p.set([r(), r(), r()], i * 3); a.set([1.5 + r() * 1.7, r(), (.07 + r() * r() * .15) * size], i * 3); }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(p, 3)); g.setAttribute("a", new BufferAttribute(a, 3));
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: { value: 0 }, scale: { value: 900 }, box: { value: new Vector3(...box) }, ground: { value: floor } },
    vertexShader: `attribute vec3 a; uniform float time, scale, ground; uniform vec3 box; varying float k; void main(){ vec3 fwd = -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]), mid = cameraPosition + fwd * box.z * .42, p = position * box;
      p.y -= time * a.x; p.x += time * .45 + sin(time * (.4 + a.y * .5) + a.y * 40.) * .9; p.z += cos(time * .37 + a.y * 60.) * .7; vec3 q = mod(p - mid + box * .5, box) - box * .5, e = 1. - abs(q) / (box * .5); q += mid;
      vec4 v = viewMatrix * vec4(q, 1.); float d = -v.z; gl_Position = projectionMatrix * v; k = q.y < ground ? 0. : smoothstep(0., .16, min(e.x, min(e.y, e.z))) * smoothstep(1.5, 7., d); float s = a.z * scale / max(1., d); k *= min(1., s / 1.6); gl_PointSize = k > .01 ? clamp(s, 1.6, 15.) : 0.; }`,
    fragmentShader: "varying float k; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(.78, .84, .92), smoothstep(1., .25, d) * k * .85); }" });
  const s = new Points(g, m); s.frustumCulled = false; s.renderOrder = 6; return s;
}

/* coloured bulbs: [x, y, z, size, when it comes on, which colour] */
export function strand(list) {
  const g = new BufferGeometry(), put = (name, n, f) => g.setAttribute(name, new BufferAttribute(new Float32Array(list.flatMap(f)), n));
  put("position", 3, b => b.slice(0, 3)); put("a", 3, (b, i) => [b[3], b[4], (i * .618) % 1]); put("tone", 3, (b, i) => TONES[(b[5] ?? i) % TONES.length].toArray());
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { on: { value: 0 }, time: { value: 0 }, scale: { value: 900 } },
    vertexShader: `attribute vec3 a, tone; uniform float on, time, scale; varying vec3 c; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; float s = a.x * scale / max(1., -p.z);
      float k = clamp((on * 1.1 - a.y) * 22., 0., 1.) * (.62 + .38 * sin(time * (1.1 + a.z * 1.7) + a.z * 40.)) * min(1., s / 2.4); c = tone * k; gl_PointSize = k > .004 ? clamp(s, 2.4, 90.) : 0.; }`,
    fragmentShader: "varying vec3 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; float g = smoothstep(.44, .14, d) * 2.1 + pow(max(0., 1. - d), 2.4) * .6; gl_FragColor = vec4(c * g + c * smoothstep(.22, 0., d) * 1.2, 1.); }" });
  const s = new Points(g, m); s.frustumCulled = false; s.renderOrder = 3; return s;
}

const o = new Object3D(), UP = new Vector3(0, 1, 0), dir = new Vector3();
const copies = (geo, mat, list, to) => { const m = new InstancedMesh(geo, mat, list.length); list.forEach((f, i) => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); const c = f(o); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (c) m.setColorAt(i, c); }); m.computeBoundingSphere(); to.add(m); return m; };
const put = (geo, mat, x, y, z, to) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); to.add(m); return m; };

function tree(white) {
  const g = new Group(), r = dice(5), H = 15.5, R = 4.7, needle = new MeshStandardMaterial({ roughness: .75, envMapIntensity: 1.5 }), bough = new ConeGeometry(.3, 1, 5), tiers = 9;
  const wide = t => { const f = (t * tiers) % 1; return R * (1 - t) ** .92 * (1.08 - .34 * f) + .12; };      /* skirts: each one flares out over the one below */
  put(new CylinderGeometry(.42, .55, 1.6, 10), new MeshStandardMaterial({ color: 0x2a1a10, roughness: .9 }), 0, .8, 0, g); put(new ConeGeometry(R * .62, H * .96, 20), new MeshStandardMaterial({ color: 0x03100a, roughness: 1, envMapIntensity: .4 }), 0, 1.1 + H * .48, 0, g);
  const green = [], snow = []; for (let i = 0; i < 1500; i++) { const t = 1 - Math.sqrt(1 - r() * .995), a = i * 2.39996, w = wide(t), len = Math.max(.5, w * .5), y = 1.2 + t * H, tip = w - len * .5; dir.set(Math.cos(a), -.42, Math.sin(a)).normalize(); const d = dir.clone(), shade = new Color().setHSL(.385 + r() * .03, .55, .055 + r() * .07);
    green.push(q => { q.position.set(d.x * tip, y - .42 * len * .5, d.z * tip); q.quaternion.setFromUnitVectors(UP, d); q.scale.set(1 - t * .5, len, 1 - t * .5); return shade; }); if (r() < .3) snow.push(q => { q.position.set(d.x * (tip + .02), y - .42 * len * .5 + .17, d.z * (tip + .02)); q.quaternion.setFromUnitVectors(UP, d); q.scale.set(.62 - t * .3, len * .72, .62 - t * .3); }); }
  copies(bough, needle, green, g); copies(bough, white, snow, g);
  const lights = []; for (let i = 0; i < 260; i++) { const t = i / 262, a = t * PI * 2 * 10; const w = wide(t) * .9 + .06; lights.push([Math.cos(a) * w, 1 + t * H, Math.sin(a) * w, .52 - t * .12, .7 + t * .22]); } lights.push([0, H + 1.9, .3, 2.6, .95, 4]);
  const balls = [new Color("#c4121a"), new Color("#e0a83e"), new Color("#d9e2ea")], shiny = new MeshStandardMaterial({ metalness: .95, roughness: .16, envMapIntensity: 1.7 });
  copies(new SphereGeometry(.27, 16, 12), shiny, Array.from({ length: 64 }, (_, i) => q => { const t = .03 + .86 * i / 64, a = i * 2.39996 + 1, w = wide(t) * .84; q.position.set(Math.cos(a) * w, .9 + t * H, Math.sin(a) * w); return balls[i % 3]; }), g);
  const s = new Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, d = i % 2 ? .38 : 1; s[i ? "lineTo" : "moveTo"](Math.cos(a) * d, Math.sin(a) * d); } const star = new MeshBasicMaterial(); put(new ExtrudeGeometry(s, { depth: .18, bevelSize: .06, bevelThickness: .08, bevelSegments: 2 }), star, 0, H + 1.9, -.09, g);
  const paper = new MeshStandardMaterial({ roughness: .5, envMapIntensity: 1.3 }), gifts = [[-3.6, 3.6, 1.5, 1.2, 0, 1], [-1.6, 4.7, 1.1, 1.7, 1, 2], [.5, 4.6, 1.8, 1, 2, 0], [2.7, 4, 1.3, 1.4, 0, 1], [4.2, 2.6, 1.2, .9, 1, 2]], ink = [new Color("#a80f18"), new Color("#0f5a30"), new Color("#c9d3dc")], one = new BoxGeometry(1, 1, 1);
  copies(one, paper, gifts.flatMap(([x, z, w, h, c, b], i) => [[1, 1, 1, c], [1.02, 1.02, .16, b], [.16, 1.02, 1.02, b]].map(([sx, sy, sz, k]) => q => { q.position.set(x, .25 + h / 2, z); q.rotation.y = i * .7 - 1; q.scale.set(w * sx, h * sy, w * sz); return ink[k]; })), g);
  put(new SphereGeometry(1, 28, 12), white, 0, 0, 0, g).scale.set(6.6, .5, 6.6);
  const lit = strand(lights); g.add(lit); return { g, lit, star };
}

/* PX: how far out the gate's towers stand; arch: the curve over the gate */
export function dressLot({ scene, PX, arch, stages, shore }) {
  const white = new MeshStandardMaterial({ color: 0xd3dfec, roughness: .95, metalness: 0, envMapIntensity: .55, emissive: 0x0a0e15 }), r = dice(21), caps = [], bulbs = [], cap = (geo, x, y, z, sy = 1) => { geo.scale(1, sy, 1); geo.translate(x, y, z); caps.push(geo.toNonIndexed()); };
  for (const s of [-1, 1]) {
    const w = new CylinderGeometry(.95, .95, 62, 14); w.rotateZ(PI / 2); cap(w, s * (PX + 33.6), 5.86, 0, .34);
    for (const [d, y] of [[5.6, 13.56], [4.6, 15.53], [3.3, 17.14]]) cap(new BoxGeometry(d, .26, d), s * PX, y, 0);
    /* swags of coloured bulbs along the wall, and round the towers */
    for (let i = 0; i < 88; i++) { const x = i * .7, u = (x % 7.7) / 7.7; bulbs.push([s * (PX + 3 + x), 5.35 - 1.15 * (1 - (2 * u - 1) ** 2), 1, .42, .74]); }
    for (const y of [4.6, 12.4]) for (let i = 0; i < 9; i++) { const u = i / 8; bulbs.push([s * PX - 2.4 + 4.8 * u, y - .8 * (1 - (2 * u - 1) ** 2), 2.75, .4, .8]); }
  }
  cap(new BoxGeometry(20.3, .2, 1.9), 0, 12.97, 0); cap(new SphereGeometry(1.6, 28, 10, 0, PI * 2, 0, 1.15), -8.6, 3.24, 7.2, .58); { const c = new CylinderGeometry(.25, 5.65, 2.95, 40); cap(c, 31, 30.6, -34); }
  for (let i = 0; i <= 46; i++) { const u = i / 46; bulbs.push([-(PX - 1.2) + 2 * (PX - 1.2) * u, arch(u) - .75, 1.05, .46, .86]); } for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2; bulbs.push([-8.6 + Math.cos(a) * 1.92, 2.92, 7.2 + Math.sin(a) * 1.92, .3, .95]); }
  for (let i = 0; i < stages; i++) { const s = i % 2 ? 1 : -1, z = -14 - (i >> 1) * 58, cx = s * 28.5, at = .66 - (i >> 1) * .17; for (let k = 0; k <= 30; k++) { const u = k / 30; bulbs.push([cx + 13 - 26 * u, 11 + 5 * (1 - (2 * u - 1) ** 2), z + .35, .46, at]); } for (let k = 0; k < 34; k++) { const u = (k % 8) / 8; bulbs.push([s * 15.3, 10.9 - 1.1 * (1 - (2 * u - 1) ** 2), z - 1 - k * 1.44, .42, at - .02]); } }
  for (let j = 0; j < 9; j++) for (let i = 0; i <= 26; i++) { const u = i / 26; bulbs.push([-15.2 + 30.4 * u, 12 - 3.4 * (1 - (2 * u - 1) ** 2), -27 - j * 18, .42, .6 - j * .055]); }
  scene.add(new Mesh(mergeGeometries(caps), white));
  /* drifts: against the walls, and down both sides of the road */
  const drift = []; for (const s of [-1, 1]) { for (let i = 0; i < 26; i++) { const x = s * (PX + 4 + i * 2.5), w = 2.2 + r() * 2.4, h = .5 + r() * .9, z = 1.4 + r() * 2.2; drift.push(q => { q.position.set(x, 0, z); q.scale.set(w, h, 1.6 + w * .4); }); } for (let i = 0; i < 40; i++) { const z = -8 - i * 4.4, h = .4 + r() * .7, w = 1.5 + r(); if (z > shore) drift.push(q => { q.position.set(s * 12.2, 0, z); q.scale.set(w, h, 3.6 + w); }); } }
  copies(new SphereGeometry(1, 18, 10), white, drift, scene);
  /* a wreath on each tower */
  const fir = new MeshStandardMaterial({ color: 0x0d3a1f, roughness: .8, envMapIntensity: 1.4 }), red = new MeshStandardMaterial({ color: 0xb00f18, roughness: .45, envMapIntensity: 1.4, side: DoubleSide }), sprig = new ConeGeometry(.12, .62, 4), sprigs = [], bows = [];
  for (const s of [-1, 1]) { for (let i = 0; i < 150; i++) { const a = i / 150 * PI * 2, e = r() * PI * 2; sprigs.push(q => { q.position.set(s * PX + Math.cos(a) * (1.35 + Math.cos(e) * .26), 8.7 + Math.sin(a) * (1.35 + Math.cos(e) * .26), 2.95 + Math.sin(e) * .2); q.rotation.set(r() * 1.2 - .3, r(), a + (Math.cos(e) > 0 ? -.7 : 2.4)); }); } const t = put(new TorusGeometry(1.35, .27, 10, 40), fir, s * PX, 8.7, 2.9, scene); t.name = "wreath";
    for (const e of [-1, 1]) { bows.push(q => { q.position.set(s * PX + e * .42, 7.42, 3.25); q.rotation.z = e * .25; q.scale.set(.46, .28, .16); }); bows.push(q => { q.position.set(s * PX + e * .26, 6.85, 3.2); q.rotation.z = e * .35; q.scale.set(.13, .55, .06); }); } bows.push(q => { q.position.set(s * PX, 7.42, 3.32); q.scale.setScalar(.2); });
    for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2 + .2; bulbs.push([s * PX + Math.cos(a) * 1.35, 8.7 + Math.sin(a) * 1.35, 3.3, .32, .84]); } }
  copies(sprig, fir, sprigs, scene); copies(new SphereGeometry(1, 16, 12), red, bows, scene);
  const strands = strand(bulbs), fir1 = tree(white), snow = snowfall(); scene.add(strands, fir1.g, snow);
  const all = [strands.material, fir1.lit.material, snow.material], GOLD = new Color(2.9, 1.8, .55);
  return {
    size(scale, asp) { all.forEach(m => { m.uniforms.scale.value = scale; }); if (asp < .95) { fir1.g.position.set(11.6, 0, 12); fir1.g.scale.setScalar(.74); } else { fir1.g.position.set(12.6, 0, 9); fir1.g.scale.setScalar(.84);   /* beside the gate, clear of the sign-in card */ } },
    tick(T, on, sick) { all.forEach(m => { m.uniforms.time.value = T; }); for (const m of all.slice(0, 2)) m.uniforms.on.value = on; fir1.star.color.copy(GOLD).multiplyScalar(Math.max(.05, Math.min(1, (on * 1.1 - .92) * 8)) * (.9 + .1 * Math.sin(T * 1.7))); },
  };
}
