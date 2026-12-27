// The land and what grows on it, for the 3D walk: every plant is one shape (scripts/camino/flora.py) with one picture of
// real leaves (hojas.py), drawn wherever a room says it stands; and round each room the country itself, made of numbers here:
// a valley, foothills with fields and woods, the mountains in their haze, trees and a few houses far off. No library.
(function () {
  'use strict';
  const sin = Math.sin, cos = Math.cos, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hash = (x, y) => { const q = sin(x * 127.1 + y * 311.7) * 43758.5453; return q - Math.floor(q); };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return mix(mix(hash(i, j), hash(i + 1, j), f), mix(hash(i, j + 1), hash(i + 1, j + 1), f), g); };
  const fbm = (x, y, n) => { let a = 0.5, s = 0; for (let i = 0; i < n; i++) { s += a * noise(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= 0.5; } return s; };
  // sharp ridges, as rain cuts them into a mountain
  const ridge = (x, y, n) => { let a = 0.5, s = 0, w = 1; for (let i = 0; i < n; i++) { let q = 1 - Math.abs(noise(x, y) * 2 - 1); q *= q * w; w = clamp(q * 1.6, 0, 1); s += a * q; x = x * 2.07 + 5; y = y * 2.07 + 11; a *= 0.5; } return s; };

  const PV = (HEAD) => HEAD + `
layout(location=0) in vec3 p; layout(location=1) in vec2 k; layout(location=2) in vec2 uv; layout(location=3) in vec3 n; layout(location=4) in float sw; layout(location=5) in vec3 c; layout(location=6) in vec4 at; layout(location=7) in vec4 li; layout(location=8) in vec3 tint;
uniform mat4 uVP; uniform float uP, uTime, uWind; out vec3 vP, vN, vC, vL; out vec2 vUV; flat out int vK;
void main() {
  float a = li.x, co = cos(a), si = sin(a); mat3 r = mat3(co, 0, -si, 0, 1, 0, si, 0, co); vec3 q = r * (p / uP) * at.w;
  if (sw > 0. && uWind > 0.) { float g = sin(uTime * .8 + at.x * .30 + at.z * .22) * .5 + .75, t = uTime * 1.6 + at.x * 1.7 + at.z, w = sw * uWind * g * min(1.4, .35 + q.y * .22 + length(q.xz) * .16); q += w * vec3(.050 * sin(t + q.y) + .016 * sin(t * 3.1 + q.x * 6. + q.z * 4.), .018 * sin(t * 2.3 + q.x * 3.), .034 * sin(t * .83 + q.x) + .014 * sin(t * 2.7 + q.y * 7.)); }
  vP = q + at.xyz; vN = r * n; vC = c * 1.6 * tint; vL = li.yzw; vL.xy *= k.y / 255.; vUV = uv; vK = int(k.x + .5); gl_Position = uVP * vec4(vP, 1); }`;
  const PF = (HEAD, LIGHT) => HEAD + 'precision mediump sampler2DArray;\n' + LIGHT + `
in vec3 vP, vN, vC, vL; in vec2 vUV; flat in int vK; out vec4 o; uniform sampler2D uLeaf; uniform sampler2DArray uPic; uniform vec3 uWarm, uDawnC, uDawnD, uHorizon; uniform float uAir;
void main() {
  vec3 n = normalize(vN), v = uEye - vP; float dv = length(v), a = 1.; v /= dv; vec3 c = vC;
  if (vK == 0) { vec2 s = vUV * vec2(1024, 1280), dx = dFdx(s), dy = dFdy(s); float lod = max(0., .5 * log2(max(dot(dx, dx), dot(dy, dy)))); vec4 t = texture(uLeaf, vUV); a = t.a * (1. + .20 * lod); a = (a - .45) / max(fwidth(a), .05) + .5; if (a < .35) discard; vec3 g = lin(t.rgb); float lu = dot(g, vec3(.3, .6, .1));
    // a real leaf is duller and darker than one thinks, and no two are alike: some dusty, some turning brown
    g = mix(vec3(lu), g, g.r > g.g ? .84 : .62) * mix(vec3(1.04, .96, .80), vec3(1), step(g.g, g.r)); float w1 = fract(sin(dot(floor(vUV * vec2(46., 58.)) + floor(vP.xz * 1.3), vec2(12.9898, 78.233))) * 43758.5453); g *= mix(.55, 1.25, smoothstep(.05, .75, sqrt(lu))) * (.72 + .5 * w1); g = mix(g, lu * vec3(1.55, 1.05, .45), .5 * smoothstep(.86, 1., w1) * step(g.r, g.g)); c *= g * .74; n = normalize(n + (w1 - .5) * vec3(.7, .2, -.6)); }
  else if (vK == 1) c *= lin(texture(uPic, vec3(vUV * 8., 6)).rgb) * .95;
  else { vec3 g = normalize(cross(dFdx(vP), dFdy(vP))); n = dot(g, v) < 0. ? -g : g; }
  float sun = max(0., (dot(n, uSunDir) + .12) / 1.12), back = pow(max(0., dot(-v, uSunDir)), 3.); vec3 dawn = uDawnC * max(0., dot(n, uDawnD) * .55 + .45), l = uLamp - vP; float dl = dot(l, l);
  vec3 lit = (mix(uGround, uSky, n.y * .5 + .5) + dawn) * vL.x + uSun * vL.y * sun + uWarm * vL.z * (.55 + .45 * abs(n.x)) + uLampC / (.25 + dl) * (.35 + .65 * max(0., dot(n, l * inversesqrt(max(dl, 1e-4))))) * .9 + spot(vP, n);
  vec3 col = c * lit * (1. - .2 * uRain);
  if (vK == 0) { col += c * vec3(1.30, 1.18, .32) * uSun * vL.y * (back * .8 + .12 * max(0., -dot(n, uSunDir))); float f = pow(1. - abs(dot(n, v)), 4.); col += (uSky * .05 + uSun * vL.y * .05 * pow(max(0., dot(reflect(-v, n), uSunDir)), 8.)) * vL.x * (.4 + f + uRain); }
  if (uAir > 0.) { if (vP.y < uClip) discard; col = mix(col, uHorizon, 1. - exp(-dv * uAir)); o = vec4(film(col), min(1., a)); } else o = vec4(film(fog(col, vP)), min(1., a));
}`;
  const LV = (HEAD) => HEAD + 'layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 k; uniform mat4 uVP; out vec3 vP, vN; out vec2 vK; void main() { vP = p; vN = n; vK = k; gl_Position = uVP * vec4(p, 1); }';
  const LF = (HEAD, LIGHT) => HEAD + LIGHT + `
in vec3 vP, vN; in vec2 vK; out vec4 o; uniform vec3 uHorizon, uGrass, uWood, uSoil, uDawnC, uDawnD; uniform float uAir, uTown, uFields, uNight;
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float no(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.), f.x), f.y); }
void main() {
  if (vP.y < uClip) discard; vec3 n = normalize(vN), v = uEye - vP; float d = length(v); v /= d; vec2 p = vP.xz; float near = 1. - smoothstep(60., 420., d), big = no(p * .011 + 3.) * .6 + no(p * .031) * .4;
  // woods: thick on the steep and high places, in patches lower down; the crowns stand out in small bumps
  float wood = smoothstep(.42, .60, big + vK.x * .55 + (1. - n.y) * .5), cr = no(p * .30) * .6 + no(p * .85) * .4; vec3 c = mix(vec3(dot(uGrass, vec3(.3, .6, .1))), uGrass, .70) * .86 * (.80 + .45 * no(p * .06)) * (.86 + .28 * no(p * 1.3) * near);
  // fields on the gentle slopes: each its own green, brown or yellow, in rows
  vec2 q = mat2(.88, .47, -.47, .88) * p / vec2(26., 17.), ce = floor(q), fr = fract(q); float id = h2(ce), edge = smoothstep(.0, .06, min(min(fr.x, 1. - fr.x), min(fr.y, 1. - fr.y))), row = .5 + .5 * sin((id < .5 ? q.x * 60. : q.y * 40.)); vec3 f = id < .30 ? uGrass * vec3(.72, .95, .60) : id < .55 ? mix(uGrass, uSoil, .75) : id < .78 ? uGrass * vec3(1.35, 1.25, .75) : uGrass * vec3(.9, 1.05, .9);
  float fk = uFields * step(.34, h2(ce + 9.)) * (1. - smoothstep(.10, .30, vK.x)) * smoothstep(.90, .97, n.y); c = mix(c, f * (.86 + .24 * row * near) * mix(.55, 1., edge), fk * .85); wood *= 1. - fk * .9;
  c = mix(c, mix(vec3(dot(uWood, vec3(.3, .6, .1))), uWood, .68) * (.55 + .85 * cr), wood); c = mix(c, uSoil * .9, smoothstep(.62, .50, n.y) * .5 * (1. - wood)); n = normalize(n + wood * vec3(no(p * .30 + 5.) - .5, 0, no(p * .30 + 11.) - .5) * 1.1 * (1. - smoothstep(150., 700., d) * .6));
  float cloud = .62 + .38 * smoothstep(.36, .62, no(p * .0042 + uTime * .006) * .65 + no(p * .011 + uTime * .009) * .35), s = max(0., dot(n, uSunDir));
  vec3 lit = mix(uGround, uSky, n.y * .5 + .5) * (1. - .35 * wood * (1. - cr)) + uSun * s * cloud + uDawnC * max(0., dot(n, uDawnD) * .55 + .45) * .7;
  vec3 col = c * lit; if (uTown > 0.) { vec2 g = p * .16, i = floor(g); float r = h2(i), w = length(fract(g) - .5 - (vec2(h2(i + 3.), h2(i + 7.)) - .5) * .7); col += vec3(1.5, .92, .42) * step(1. - .30 * uTown * (1. - smoothstep(.16, .42, vK.x)), r) * smoothstep(.10 + d * .0007, .0, w) * (.8 + .2 * sin(uTime * 2. + r * 90.)) * 1.6; }
  col = mix(col, uHorizon * (1. + .12 * max(0., dot(-v, uSunDir)) * (1. - uNight)), 1. - exp(-d * uAir * (1. - .35 * smoothstep(20., 160., vP.y)))); o = vec4(film(col), 1);
}`;

  // what the country looks like round each room: ground (its height), how high the land rises and how far off, what stands there
  const PLACES = {
    'ocupacion-haitiana': { seed: 3, y: -0.35, hill: 26, mount: 120, trees: 190, palms: 0.34, houses: ['bohio', 9], fields: 0.55 },
    republica: { seed: 8, y: -0.5, hill: 20, mount: 95, trees: 150, palms: 0.5, houses: ['bohio', 8], fields: 0.2, from: 74, town: 0.10 },
    codigos: { seed: 12, y: -0.5, hill: 18, mount: 80, trees: 150, palms: 0.7, houses: ['bohio', 6], fields: 0.5 },
    'ciudad-trujillo': { seed: 5, y: -0.6, hill: 16, mount: 90, trees: 60, palms: 0.4, houses: ['casa', 0], fields: 0, from: 70 },
    'tierra-y-palabra': { seed: 21, y: -0.6, hill: 34, mount: 150, trees: 210, palms: 0.38, houses: ['casa', 9], fields: 1 },
    'trabajo-y-escuela': { seed: 27, y: -0.4, hill: 22, mount: 110, trees: 150, palms: 0.4, houses: ['casa', 16], fields: 0.5, from: 74 },
    'todos-cuentan': { seed: 33, y: -0.4, hill: 30, mount: 135, trees: 200, palms: 0.36, houses: ['casa', 14], fields: 0.8 },
    'la-persona-primero': { seed: 41, y: -0.4, hill: 28, mount: 130, trees: 200, palms: 0.4, houses: ['casa', 8], fields: 0.6 },
    hoy: { seed: 52, y: -17.6, hill: 34, mount: 130, trees: 120, palms: 0.4, houses: ['casa', 0], fields: 0, from: 104, town: 1 },
    vestibulo: { seed: 60, y: -0.9, hill: 24, mount: 120, trees: 130, palms: 0.5, houses: ['casa', 4], fields: 0.7, from: 52 },
  };

  window.CaminoTierra = (E, ab, leaves) => {
    const gl = E.gl, h = E.open(ab), P = E.prog(PV(E.HEAD), PF(E.HEAD, E.LIGHT)), L = E.prog(LV(E.HEAD), LF(E.HEAD, E.LIGHT)), st = h.stride, vb = E.buf(h.bufs[0]), ib = E.buf(h.bufs[1], gl.ELEMENT_ARRAY_BUFFER);
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, leaves); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAX_LOD, 5]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    // list: [name, x, y, z, size, turn, r, g, b, sky, sun, lamps]
    const sow = (list) => { const by = {}; list.forEach((q) => { (by[q[0]] = by[q[0]] || []).push(q); }); return Object.entries(by).map(([n, a]) => {
      const many = /^(yerba|lejos|palejos)$/.test(n); if (many) a.sort((q, r) => hash(q[1], q[3]) - hash(r[1], r[3]));   // in no order: whoever draws only some still sees them everywhere
      const m = h.plants[n], va = gl.createVertexArray(), o = m.v * st, f = new Float32Array(a.length * 11); a.forEach((q, i) => f.set([q[1], q[2], q[3], q[4], q[5], q[9], q[10], q[11], q[6], q[7], q[8]], i * 11)); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      E.attr(0, 3, gl.SHORT, false, st, o); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.UNSIGNED_BYTE, false, st, o + 6); E.attr(2, 2, gl.UNSIGNED_SHORT, true, st, o + 8); E.attr(3, 3, gl.BYTE, true, st, o + 12); E.attr(4, 1, gl.UNSIGNED_BYTE, true, st, o + 15); E.attr(5, 3, gl.UNSIGNED_BYTE, true, st, o + 16);
      const b = E.buf(f); E.attr(6, 4, gl.FLOAT, false, 44, 0, 1); E.attr(7, 4, gl.FLOAT, false, 44, 16, 1); E.attr(8, 3, gl.FLOAT, false, 44, 32, 1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bindVertexArray(null); return { n, m, va, b, many, count: a.length, twigs: (m.n - m.wood) / 3 };
    }); };
    const wither = (g) => g.forEach((q) => { gl.deleteVertexArray(q.va); gl.deleteBuffer(q.b); });
    // part: how many of the twigs; a mirror or a small far picture does not need them all
    const draw = (g, view, part, air) => {
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, tex); gl.disable(gl.CULL_FACE); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); P.use(Object.assign({}, view, { uP: h.P, uLeaf: 3, uPic: 0, uAir: air || 0 }));
      g.forEach((q) => { const n = q.twigs * part < 60 || part === 1 ? q.m.n : q.m.wood + Math.floor(q.twigs * part) * 3; gl.bindVertexArray(q.va); gl.drawElementsInstanced(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, q.m.i * 2, q.many && part < 1 ? Math.ceil(q.count * Math.max(0.5, part)) : q.count); }); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.bindVertexArray(null);
    };

    const NA = 210, NR = 92, R0 = 1.5, R1 = 1150, MZ = -24;
    const country = (id, water) => {
      const c = PLACES[id], sd = c.seed * 7.3, wet = (x, z) => { if (!water) return 0; const [a, b, d, e] = water, m = Math.min(x - Math.min(a, d), Math.max(a, d) - x, z - Math.min(b, e), Math.max(b, e) - z); return Math.max(a, d) - Math.min(a, d) < 90 && Math.abs(e - b) < 90 ? 0 : step(-34, 4, m); };
      const at = (x, z) => { const r = Math.hypot(x, (z - MZ)), dry = 1 - wet(x, z), a = step(62, 300, r), b = step(230, 760, r), u = fbm(x * 0.011 + sd, z * 0.011, 4); const f0 = (c.from || 48) - 12; return c.y + (step(f0, f0 + 24, r) * (0.3 - c.y - (id === 'hoy' ? 17 : 0) + (noise(x * 0.05, z * 0.05 + sd) - 0.3) * 0.5) + step(56, 110, r) * Math.max(-0.2, u - 0.42) * 5 + a * c.hill * (0.18 + 1.5 * Math.pow(u, 1.6)) + b * c.mount * 0.62 * (0.10 + 1.75 * ridge(x * 0.0026 + sd, z * 0.0026, 5))) * dry - (1 - dry) * 9; };
      const v = new Float32Array((NA + 1) * (NR + 1) * 8), ix = []; let o = 0; for (let j = 0; j <= NR; j++) { const r = R0 * Math.pow(R1 / R0, j / NR); for (let i = 0; i <= NA; i++) { const t = i / NA * Math.PI * 2, x = sin(t) * r, z = MZ - cos(t) * r, y = at(x, z) - (j === NR ? 60 : 0), e = Math.max(1.2, r * 0.018), nx = at(x - e, z) - at(x + e, z), nz = at(x, z - e) - at(x, z + e), l = Math.hypot(nx, 2 * e, nz); v.set([x, y, z, nx / l, 2 * e / l, nz / l, clamp((y - c.y) / (c.hill + c.mount), 0, 1), 0], o); o += 8; if (i < NA && j < NR) { const k = j * (NA + 1) + i; ix.push(k, k + 1, k + NA + 2, k, k + NA + 2, k + NA + 1); } } }
      const va = gl.createVertexArray(); gl.bindVertexArray(va); const b0 = E.buf(v), s = 32; E.attr(0, 3, gl.FLOAT, false, s, 0); E.attr(1, 3, gl.FLOAT, false, s, 12); E.attr(2, 2, gl.FLOAT, false, s, 24); const b1 = E.buf(new Uint16Array(ix), gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null);
      // trees by the way things grow: in groves, thinner towards the walk; houses on the first slopes, each with its palm
      const list = [], from = c.from || 48; let k = 0; for (let i = 0; i < c.trees * 6 && k < c.trees; i++) { const t = hash(i, sd) * Math.PI * 2, r = from + (290 - from) * Math.pow(hash(i, sd + 3), 1.25), x = sin(t) * r, z = MZ - cos(t) * r; if (wet(x, z) > 0.02 || Math.abs(x) < 17 && z > MZ + 0 && r < 70 || noise(x * 0.035 + sd, z * 0.035) < 0.44) continue; const g = 0.8 + 0.4 * hash(i, 5), palm = hash(i, 7) < c.palms * step(230, 120, r), big = 0.85 + 0.65 * hash(i, 9); list.push([palm ? 'palejos' : 'lejos', x, at(x, z), z, big, hash(i, 11) * 6.28, g * (0.9 + 0.3 * hash(i, 13)), g, g * 0.9, 1, 1, 0]); k++; }
      for (let i = 0, m = 0; i < 200 && m < c.houses[1]; i++) { const t = hash(i, sd + 20) * Math.PI * 2, r = Math.max(from + 14, 84) + 110 * hash(i, sd + 21), x = sin(t) * r, z = MZ - cos(t) * r; if (wet(x, z) > 0.02) continue; const f = 0.8 + 0.35 * hash(i, 22), w = c.houses[0] === 'casa' ? [[1, 1, 1], [0.75, 1.05, 1.1], [1.15, 0.9, 0.7], [1.1, 1.05, 0.8]][i % 4] : [1, 1, 1]; list.push([c.houses[0], x, at(x, z), z, 1.05 + 0.35 * hash(i, 23), hash(i, 24) * 6.28, w[0] * f, w[1] * f, w[2] * f, 1, 1, 0], ['palejos', x + 5, at(x + 5, z), z + 2, 1, i, 1, 1, 1, 1, 1, 0]); m++; }
      return { c, va, n: ix.length, own: [b0, b1], g: sow(list) };
    };
    return {
      // what one room needs: its own plants, and the country round it
      room(id, head, water) {
        const K = head.plants ? head.plants.kinds : [], g = sow((head.plants ? head.plants.at : []).map((q) => [K[q[0]], q[1], q[2] - (/^(mata|cayena|trinitaria)$/.test(K[q[0]]) ? 0.13 * q[4] : 0), ...q.slice(3)])), c = PLACES[id] ? country(id, water) : null;
        return {
          draw(view, part) { draw(g, view, part || 1); },
          land(view, part) { if (!c) return; const air = 0.00105 * (1 + view.uFog * 3500), q = Object.assign({}, view, { uAir: air, uGrass: view.uGrass || [0.135, 0.165, 0.045], uWood: [0.030, 0.066, 0.018], uSoil: [0.20, 0.115, 0.055], uTown: (c.c.town || 0) * clamp(1.6 - view.uSky[1] * 2.2, 0, 1), uFields: c.c.fields }); if (c.g.length) draw(c.g, q, part || 1, air); L.use(q); gl.bindVertexArray(c.va); gl.drawElements(gl.TRIANGLES, c.n, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null); },
          drop() { wither(g); if (c) { wither(c.g); c.own.forEach((b) => gl.deleteBuffer(b)); gl.deleteVertexArray(c.va); } },
        };
      },
    };
  };
})();
