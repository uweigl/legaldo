// The 3D walk's own small drawing engine (WebGL 2, no libraries): Leo, feather by feather, and the baked street.
// Leo comes from scripts/camino/leo_gen.py, the street from scripts/camino/calle.py (public/camino/*.bin and pictures).
// public/js/camino.js decides where the visitor stands and what Leo does; this file only draws it.
(function () {
  'use strict';
  // ---------- small maths: 4 × 4 matrices, column by column ----------
  const M = {
    id: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
    mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
    move(x, y, z) { const m = M.id(); m[12] = x; m[13] = y; m[14] = z; return m; },
    size(s) { const m = M.id(); m[0] = m[5] = m[10] = s; return m; },
    rx(a) { const m = M.id(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; },
    ry(a) { const m = M.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; },
    rz(a) { const m = M.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; },
    all(...m) { return m.reduce(M.mul); },
    lens(fov, ratio, near, far) { const f = 1 / Math.tan(fov / 2), m = new Float32Array(16); m[0] = f / ratio; m[5] = f; m[10] = (far + near) / (near - far); m[11] = -1; m[14] = 2 * far * near / (near - far); return m; },
    // the way the eye looks: yaw to the right, pitch up
    look(p, yaw, pitch) { return M.all(M.rx(-pitch), M.ry(yaw), M.move(-p[0], -p[1], -p[2])); },
    inv(m) {   // general inverse, for the sky
      const a = Array.from(m), n = 4, r = Array.from(M.id()), A = (i, j) => j * 4 + i;
      for (let c = 0; c < n; c++) { let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(a[A(i, c)]) > Math.abs(a[A(p, c)])) p = i; for (let j = 0; j < n; j++) { [a[A(c, j)], a[A(p, j)]] = [a[A(p, j)], a[A(c, j)]]; [r[A(c, j)], r[A(p, j)]] = [r[A(p, j)], r[A(c, j)]]; } const d = a[A(c, c)]; for (let j = 0; j < n; j++) { a[A(c, j)] /= d; r[A(c, j)] /= d; } for (let i = 0; i < n; i++) if (i !== c) { const f = a[A(i, c)]; for (let j = 0; j < n; j++) { a[A(i, j)] -= f * a[A(c, j)]; r[A(i, j)] -= f * r[A(c, j)]; } } }
      return new Float32Array(r);
    },
    at(m, p) { const o = [0, 0, 0, 0]; for (let r = 0; r < 4; r++) o[r] = m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]; return o; },
  };

  // ---------- light shared by everything ----------
  // uPost … uFine belong to the finer picture (camino-luz.js); all at rest, the older drawing stays exactly as it was.
  const LIGHT = `
uniform vec3 uEye, uSky, uGround, uSunDir, uSun, uLamp, uLampC, uFogC, uSpot, uSpotC; uniform float uFog, uTime, uRain;
uniform float uPost, uClip, uShK, uEnvK, uFine, uHaze; uniform mat4 uShV; uniform mediump sampler2DShadow uShM; uniform mediump samplerCube uEnv;
// the warm light on the piece the guide speaks of
vec3 spot(vec3 p, vec3 n) { vec3 d = uSpot + vec3(0, .9, 0) - p, e = p - uSpot; return uSpotC * exp(-dot(e, e) * 1.5) * (.35 + .65 * max(0., dot(n, normalize(d)))); }
// distance, and the haze that lies low over the ground and glows towards the sun
vec3 fog(vec3 c, vec3 p) { if (p.y < uClip) discard; vec3 w = p - uEye; float d = length(w); c = mix(c, uFogC, 1. - exp(-d * d * uFog));
  if (uHaze > 0.) { float h = uHaze * (1. - exp(-d * .030)) * exp(-max(0., p.y) * .16), t = pow(max(0., dot(w / max(d, .01), uSunDir)), 6.); c = mix(c, uFogC * 1.05 + uSun * (.05 + .30 * t), h); }
  return c; }
vec3 lampAt(vec3 p) { vec3 d = uLamp - p; return uLampC / (.25 + dot(d, d)); }
// light as it is, folded into 0..1 for the finishing step; or straight to the screen
vec3 fold(vec3 x) { return sqrt(x / (1. + max(x.r, max(x.g, x.b)))); }
vec3 unfold(vec3 c) { c *= c; return c / max(.02, 1. - max(c.r, max(c.g, c.b))); }
vec3 film(vec3 x) { x = max(vec3(0), x); if (uPost > .5) return fold(x); x = (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); return pow(clamp(x, 0., 1.), vec3(1. / 2.2)); }
// what moves stands between this place and the sun: 0 in its shadow, 1 outside, soft at the edge
float shade(vec3 p, vec3 n) { if (uShK < .01) return 1.; vec3 q = (uShV * vec4(p + n * .025, 1)).xyz; if (abs(q.x) > .98 || abs(q.y) > .98 || q.z > .99) return 1.; q = q * .5 + .5; float a = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.283, s = 0.; q.z -= .0012;
  for (int i = 0; i < 10; i++) { float r = sqrt((float(i) + .5) / 10.) * .0014, t = a + float(i) * 2.39996; s += texture(uShM, vec3(q.xy + r * vec2(cos(t), sin(t)), q.z)); } return mix(1., s / 10., uShK * smoothstep(.98, .80, max(abs(q.x * 2. - 1.), abs(q.y * 2. - 1.)))); }
// what a smooth surface sees of the room: rough 0 a mirror .. 1 only its colour
vec3 seen(vec3 r, float rough) { return unfold(textureLod(uEnv, r, rough * 5.).rgb); }
// relief out of a number that changes over the surface
vec3 bump(vec3 n, vec3 p, float h, float k) { vec3 px = dFdx(p), py = dFdy(p), a = cross(py, n), b = cross(n, px); float det = dot(px, a); return normalize(abs(det) * n - k * sign(det) * (dFdx(h) * a + dFdy(h) * b)); }
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }`;
  const HEAD = '#version 300 es\nprecision highp float; precision highp int;\n';
  // ---------- Leo ----------
  const POSE = `
uniform mat4 uVP, uRoot, uHead; uniform float uOpen, uFlap, uBend, uFeet, uPuff; uniform vec3 uEyeA, uEyeB, uSho; uniform vec2 uLid;
mat3 rx(float a) { float c = cos(a), s = sin(a); return mat3(1, 0, 0, 0, c, s, 0, -s, c); }
mat3 rz(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0, -s, c, 0, 0, 0, 1); }
// each part's own movement: 1 head, 2/3 wings, 5/6 eyes, 7/8 eyelids, 9 feet
void pose(int part, inout vec3 p, inout vec3 n) {
  if (part == 7 || part == 8) { vec3 e = part == 7 ? uEyeA : uEyeB; mat3 r = rx(part == 7 ? uLid.x : uLid.y); p = e + r * (p - e); n = r * n; }
  if (part == 1 || part >= 5 && part <= 8) { p = (uHead * vec4(p, 1)).xyz; n = mat3(uHead) * n; }
  if (part == 2 || part == 3) { float s = part == 2 ? -1. : 1.; vec3 o = vec3(uSho.x * s, uSho.yz); float d = clamp(((p.x - o.x) * s) / 2.2, 0., 1.4); mat3 r = rz(s * uOpen * (uFlap + uBend * d * d)); p = o + r * (p - o); n = r * n; }
  if (part == 9) { vec3 o = vec3(0, .42, .05); mat3 r = rx(uFeet); p = o + r * (p - o); n = r * n; }
}`;
  const SHADE = `
in vec3 vP, vN; uniform vec3 uCheek;
vec3 lit(vec3 base, vec3 n, float ao, float wrap, float gloss, float shine) {
  vec3 v = normalize(uEye - vP), l = uLamp - vP; float dl = length(l); l /= dl; vec3 lc = uLampC / (.25 + dl * dl);
  float h = n.y * .5 + .5; vec3 amb = mix(uGround, uSky, h) * ao;
  float ds = max(0., (dot(n, uSunDir) + wrap) / (1. + wrap)), dp = max(0., (dot(n, l) + wrap) / (1. + wrap));
  float so = mix(ao, 1., .35), sh = shade(vP, n);
  vec3 c = base * (amb + uSun * ds * so * sh + lc * dp * so + spot(vP, n));
  float fr = pow(1. - max(0., dot(n, v)), 4.), e = exp2(9. * gloss + 1.);
  vec3 hs = normalize(uSunDir + v), hl = normalize(l + v);
  c += shine * (e * .010 + .06) * (uSun * sh * pow(max(0., dot(n, hs)), e) * step(0., dot(n, uSunDir)) + lc * pow(max(0., dot(n, hl)), e) * step(0., dot(n, l))) * so;
  vec3 r = reflect(-v, n), w = mix(uGround, uSky, clamp(r.y * .5 + .5, 0., 1.)); if (uEnvK > 0.) w = mix(w, seen(r, 1. - gloss) * 1.4, uEnvK);
  c += shine * w * (.02 + .30 * fr) * ao;
  return c;
}`;
  const FEATHER_V = HEAD + POSE + `
layout(location=0) in vec2 g; layout(location=1) in vec3 a; layout(location=2) in vec3 b; layout(location=3) in vec4 qa; layout(location=4) in vec4 qb; layout(location=5) in vec3 s;
layout(location=6) in vec4 c0; layout(location=7) in vec4 c1; layout(location=8) in vec3 x; uniform float uP, uTime, uWind;
out vec3 vP, vN, vT, vA, vB; out vec2 vG; flat out vec3 vX; flat out int vK;
vec3 turn(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  int part = int(c0.a + .5), kind = int(c1.a + .5); vec3 sz = s / 20000.; bool wing = part == 2 || part == 3; float o = wing ? smoothstep(0., 1., uOpen) : 0.;
  float L = mix(sz.x, sz.z, o), W = sz.y, u = g.x, v = g.y;
  float w = kind == 2 ? W * .5 * smoothstep(-.12, .22, v) * (1. - pow(v, 6.) * .72) : kind == 1 ? W * .5 * pow(sin(3.1416 * clamp(v * .86 + .13, 0., 1.)), .55) : W * .5 * pow(sin(3.1416 * clamp(v * .80 + .16, 0., 1.)), .7);
  float gust = sin(uTime * 2.1 + a.x * .0009 + a.y * .0013) * .5 + sin(uTime * 5.3 + a.z * .003 + x.z) * .25, cu = x.y / 255.;
  float lift = (uPuff + uWind * gust * (kind == 2 ? .02 : .05)) * v;
  vec3 q = vec3(u * w, L * v, L * (lift - cu * v * v) - abs(u) * u * u * sign(u) * w * .35);
  vec3 nl = normalize(vec3(u * .55, (2. * cu * v - lift) * 1., 1.));
  vec4 r = normalize(mix(qa, qb, o)); vec3 p = mix(a, b, o) / uP + turn(r, q); vec3 n = turn(r, nl), t = turn(r, vec3(0, 1, 0));
  vec3 p2 = p; pose(part, p, n); pose(part, p2, t);
  vec4 wp = uRoot * vec4(p, 1); vP = wp.xyz; vN = mat3(uRoot) * n; vT = mat3(uRoot) * t; vA = c0.rgb / 255.; vB = c1.rgb / 255.; vG = g; vX = x; vK = kind; gl_Position = uVP * wp;
}`;
  const FEATHER_F = HEAD + LIGHT + SHADE + `
in vec3 vT, vA, vB; in vec2 vG; flat in vec3 vX; flat in int vK; out vec4 o;
float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
void main() {
  float u = vG.x, v = vG.y, au = abs(u), id = vX.z + vX.x * 3.;
  // barbs run out and forward from the shaft; between some of them the vane splits
  float k = vK == 2 ? 46. : vK == 1 ? 26. : 20., bv = (v - au * (vK == 2 ? .10 : .20)) * k, cell = floor(bv), f = fract(bv), px = fwidth(bv);
  float barb = mix(abs(f - .5) * 2., .5, clamp(px * 1.3, 0., 1.)), len = hash(cell + id * 7. + (u > 0. ? 31. : 0.));
  float edge = vK == 2 ? 1. - .10 * len : vK == 1 ? 1. - .26 * len : 1. - .46 * len, tip = 1. - (vK == 2 ? .03 : .16) * hash(floor(u * 9.) + id) * (vK == 0 ? 1.7 : 1.);
  float aa = max(fwidth(au), .02), al = smoothstep(edge + aa, edge - aa, au) * smoothstep(tip + .03, tip - .03, v);
  if (vK != 2) al *= 1. - .55 * smoothstep(.55, 1., au + v * .35) * smoothstep(.35, .0, abs(f - .5) * 2.) * (1. - clamp(px, 0., 1.));
  if (al < .30) discard;
  vec3 c = mix(vA, vB, smoothstep(.45, .95, v + (vK == 1 ? -.12 * au : 0.)));
  float bar = floor(vX.z / 60.);                                          // markings: a bar near the tip, or bands along a flight feather
  if (bar > .5 && bar < 1.5) c = mix(c, vA * .55, .75 * smoothstep(.10, .03, abs(v - .80 + .18 * au * au)));
  if (bar > 1.5) c = mix(c, vec3(.74, .60, .39), .55 * smoothstep(.25, .55, sin(v * 21. + au * 1.4)) * (1. - .5 * smoothstep(.75, 1., v)));
  c *= .84 + .26 * barb; c *= mix(1., .82, smoothstep(.10, .0, au) * (vK == 2 ? 1. : .35));
  c = lin(c); vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec3 sd = normalize(cross(vT, n)); n = normalize(n + sd * (f - .5) * .5 * (1. - clamp(px, 0., 1.)) + vT * (f - .5) * .12);
  float root = mix(.38, 1., smoothstep(.05, .62, v)), ao = vX.x / 255. * root;
  vec3 e = normalize(uEye - vP); float rim = pow(1. - abs(dot(n, e)), 3.);
  vec3 col = lit(c, n, ao, vK == 0 ? .5 : .35, .35, .12) + c * rim * (uSky * .6 + uSun * .5) * ao;
  o = vec4(film(fog(col, vP)), al);
}`;
  const SOLID_V = HEAD + POSE + `
layout(location=0) in vec3 p; layout(location=1) in vec2 pm; layout(location=2) in vec3 n; layout(location=3) in float ao; layout(location=4) in vec4 c; uniform float uP;
out vec3 vP, vN, vC, vL; out float vAO; flat out int vM, vPart;
void main() { vec3 q = p / uP, m = n; int part = int(pm.x + .5); vPart = part; vM = int(pm.y + .5); vL = q; pose(part, q, m); vec4 w = uRoot * vec4(q, 1); vP = w.xyz; vN = mat3(uRoot) * m; vC = c.rgb; vAO = ao; gl_Position = uVP * w; }`;
  const SOLID_F = HEAD + LIGHT + SHADE + `
in vec3 vC, vL; in float vAO; flat in int vM, vPart; uniform vec3 uEyeA, uEyeB, uGaze; uniform float uER, uPupil; out vec4 o;
void main() {
  vec3 n = normalize(vN), c = lin(vC), v = normalize(uEye - vP); if (!gl_FrontFacing) n = -n; float a = 1.;
  vec3 col;
  if (vM == 4) {                                                            // the eye: white, amber iris with its rays, dark rim, wet
    vec3 d = normalize(vL - (vPart == 5 ? uEyeA : uEyeB)), g = normalize(uGaze + vec3(vPart == 5 ? .05 : -.05, 0, 0)); float r = acos(clamp(dot(d, g), -1., 1.));
    vec3 x = normalize(cross(vec3(0, 1, 0), g)), y = cross(g, x); float an = atan(dot(d, y), dot(d, x)), aa = fwidth(r) + .004, IR = .56, PR = uPupil;
    float ray = .5 + .5 * sin(an * 23. + sin(an * 7.) * 1.5), k = clamp((r - PR) / (IR - PR), 0., 1.);
    vec3 iris = mix(vec3(.88, .44, .055), vec3(.50, .19, .022), smoothstep(.25, 1., k)) * (.78 + .30 * ray * (1. - k * .5)); iris = mix(iris, vec3(1., .66, .20), .5 * smoothstep(.30, .05, abs(k - .30)));
    iris = mix(iris, vec3(.22, .10, .02), smoothstep(.80, 1., k) * .85);
    vec3 w = mix(vec3(.86, .86, .83), vec3(.62, .48, .38), smoothstep(.75, 1.25, r));
    c = mix(iris, w, smoothstep(IR - aa, IR + aa, r)); c = mix(vec3(.012, .010, .012), c, smoothstep(PR - aa, PR + aa, r));
    float up = smoothstep(.02, .30, vL.y - uEyeA.y); c *= 1. - .30 * up;
    col = lit(c, n, .95, .30, .92, .15);
    vec2 h = vec2(dot(d, x), dot(d, y)); float s1 = smoothstep(.115, .085, length(h - vec2(.15, .20))), s2 = smoothstep(.055, .035, length(h - vec2(-.16, -.15)));
    col += (s1 * .95 + s2 * .35) * (uSky * 1.1 + uSun * .4 + min(lampAt(vP), vec3(1.4)) * .7 + .05);
  } else if (vM == 5) {                                                     // silk tie with its stripes
    float s = sin((vL.y * 1. + vL.x * .75) * 42.), aa = fwidth((vL.y + vL.x * .75) * 42.); c = mix(c, c * vec3(.42, .30, .32), smoothstep(.45 - aa, .45 + aa, s)); col = lit(c, n, vAO, .2, .55, .35);
  } else if (vM == 6) {                                                     // the lenses: almost nothing but what they reflect
    vec3 r = reflect(-v, n); float fr = .03 + .5 * pow(1. - abs(dot(n, v)), 4.), st = smoothstep(.10, .0, abs(vL.x * sign(vL.x) - .30 - (vL.y - 2.40) * .5)) * .05; col = mix(uGround, uSky, r.y * .5 + .5) * 2.; if (uEnvK > 0.) { col = mix(col, seen(r, .05) * 1.6, uEnvK); fr *= 1.5; } a = clamp(fr * .5 + st, 0., .35);
  } else if (vM == 1) col = lit(c, n, vAO, 0., .93, 1.);
  else if (vM == 2) { float w = sin(vL.x * 260.) * sin((vL.y + vL.z) * 260.) * (1. - clamp(fwidth(vL.x) * 160., 0., 1.)); col = lit(c * (1. + .14 * w), n, vAO, .3, .2, .10); }
  else if (vM == 3) { float w = sin(vL.y * 90. + vL.x * 30.) * .04; col = lit(c * (1. + w), n, vAO, .30, .72, .45) + c * .05 * uSky; }
  else if (vM == 7) { float w = sin(vL.x * 120.) * sin(vL.y * 90.) * .10; col = lit(c * (1. + w), n, vAO, .4, .3, .12); }
  else col = lit(c, n, vAO * .55, .3, .2, .05);
  o = vec4(film(fog(col, vP)), a);
}`;

  // ---------- the street: pictures laid by position, light from the baked map, and Leo's own lantern on top ----------
  // The map holds three lights one above the other (open sky, moon, lamps); the hour decides how much of each there is.
  const STREET_V = HEAD + `
layout(location=0) in vec3 p; layout(location=1) in float lay; layout(location=2) in vec3 n; layout(location=3) in vec2 uv; layout(location=4) in vec2 lm; layout(location=5) in vec4 c; layout(location=6) in vec4 vl;
uniform mat4 uVP, uAt; uniform float uP, uUV, uTime, uWind; out vec3 vP, vN, vC, vL; out vec2 vUV, vLM; out float vG, vS; flat out int vLay;
void main() { vP = (uAt * vec4(p / uP, 1)).xyz;
  // leaves and grass (small green faces of the plain layer) move with the wind, more the higher they stand
  float leaf = lay > 6.5 && lay < 7.5 && abs(c.a * 255. - 30.) < 11. && c.g > c.r * 1.12 && c.g > c.b * 1.25 && vl.a > .5 ? uWind : 0.;
  if (leaf > 0.) { float gust = sin(uTime * .9 + vP.x * .35 + vP.z * .28) * .6 + .7, hi = clamp(vP.y * .9, 0., 2.2); vP += leaf * hi * gust * vec3(.022 * sin(uTime * 1.7 + vP.x + vP.z * 1.3) + .009 * sin(uTime * 5.1 + vP.x * 9. + vP.y * 7.), .006 * sin(uTime * 4.3 + vP.z * 8.), .014 * sin(uTime * 2.1 + vP.z * 1.7)); }
  vN = mat3(uAt) * n; vUV = uv / uUV; vLM = lm; vC = c.rgb; vG = c.a; vL = vl.rgb; vS = vl.a; vLay = int(lay + .5); gl_Position = uVP * vec4(vP, 1); }`;
  // with the pictures of the room at hand (camino-foto.js): what each saw of this place, sharpened with the grain of the surface
  const FOTO = `
uniform sampler2D uFo0, uFo1; uniform highp samplerCubeShadow uFoZ0, uFoZ1; uniform vec3 uFoA, uFoB, uNowSky, uNowGround, uNowSun, uNowWarm; uniform vec2 uFoW, uFoK; uniform vec4 uFoN; uniform float uPix;
float met(highp samplerCubeShadow z, vec3 d, float slope) { vec3 a = abs(d); float m = max(a.x, max(a.y, a.z)); m -= .008 + m * (2. / uFoN.z) * (1. + 2.2 * slope); float n = uFoN.w, f = 160.; return texture(z, vec4(d, ((f + n) / (f - n) - 2. * f * n / ((f - n) * m)) * .5 + .5)); }
// a spot no picture could see takes its light from the nearest one on the same surface that a picture did see
bool lent(sampler2D t, highp samplerCubeShadow z, vec3 q, vec3 at, float wide, vec3 n, out vec3 c) {
  vec3 d = q - at; float r = length(d); if (dot(n, -d) < .08 * r || met(z, d, 2.) < .9 || met(z, d * (1. + .14 / r), 2.) > .1) return false;
  c = unfold(textureLod(t, vec2(.5 + atan(d.x, -d.z) / 6.2831853, acos(clamp(d.y / r, -1., 1.)) / 3.1415927), log2(max(1., .07 * wide / (r * 6.2831853)))).rgb); return true; }
vec4 seenBy(sampler2D t, highp samplerCubeShadow z, vec3 at, float w, float k, float wide, vec3 n, float dv, out float grain) {
  grain = 0.; vec3 d = vP - at; float r = length(d), c = dot(n, -d) / r; if (w <= 0. || c < .02) return vec4(0); float sl = min(6., sqrt(1. - c * c) / max(c, .1)), v = met(z, d, sl); if (v < .02) return vec4(0);
  if (uFine > .5) { vec3 q = normalize(cross(d, abs(d.y) > .8 * r ? vec3(1, 0, 0) : vec3(0, 1, 0))) * r * 3.6 / uFoN.z, u = cross(q, d) / r; sl += 2.; v = min(v, min(min(met(z, d + q + u, sl), met(z, d - q - u, sl)), min(met(z, d + q - u, sl), met(z, d - q + u, sl)))); if (v < .02) return vec4(0); }   // thin bars: what stands beside the line of sight counts too
  vec2 uv = vec2(.5 + atan(d.x, -d.z) / 6.2831853, acos(clamp(d.y / r, -1., 1.)) / 3.1415927); grain = r * 6.2831853 / wide; float lod = log2(max(1., dv * uPix / grain));
  return vec4(unfold(textureLod(t, uv, lod).rgb), w * k * v * smoothstep(.02, .16, c)); }`;
  const STREET_F = (foto) => HEAD + (foto ? '#define FOTO\n' : '') + 'precision mediump sampler2DArray;\n' + LIGHT + `
in vec3 vP, vN, vC, vL; in vec2 vUV, vLM; in float vG, vS; flat in int vLay; out vec4 o;
uniform sampler2DArray uPic, uHigh; uniform sampler2D uLM; uniform vec3 uWarm, uDawnC, uDawnD; uniform vec3 uOutAt, uSelf; uniform float uOut, uRel[7], uWet[7]; uniform mediump sampler2D uMir; uniform float uMirK, uMirY; uniform vec2 uRes;` + (foto ? FOTO : '') + `
void main() {
  vec3 n = normalize(vN), c = lin(vC), v = uEye - vP; float dv = length(v); v /= dv;
  if (vLay < 9) c = mix(vec3(dot(c, vec3(.3, .6, .1))), c, .84);      // colours as calm as in a photograph
  if (vLay == 9) { o = vec4(film(fog(c * uWarm * (1.6 + .5 * sin(vP.y * 3.)), vP)), 1); return; }
  if (vLay == 10) { o = vec4(film(fog(c * uSelf, vP)), 1); return; }
  float h = .5, near = 1. - smoothstep(7., 16., dv), fine = uFine * (1. - smoothstep(2.5, 6., dv)); vec3 m = n; vec2 uv = vUV; bool leaf = vLay == 7 && abs(vG * 255. - 30.) < 11. && vC.g > vC.r * 1.12 && vC.g > vC.b * 1.25;
  if (vLay < 7) {
    vec3 px = dFdx(vP), py = dFdy(vP); vec2 tx = dFdx(vUV), ty = dFdy(vUV); vec3 a = cross(py, n), b = cross(n, px), T = a * tx.x + b * ty.x, B = a * tx.y + b * ty.y; float det = dot(px, a);
    if (uFine > 1.5 && fine > .02 && uRel[vLay] > 1.5 && abs(det) > 1e-9) {     // stones one can look between: the eye goes down until it meets them
      float vn = max(.22, dot(v, n)), deep = .0055 * uRel[vLay] * fine * .5; vec3 w = -(v - n * dot(v, n)) / vn * deep; vec2 go = vec2(dot(w, T), dot(w, B)) / det, q = uv; float d = 0., was = 0., hh = 1. - textureGrad(uHigh, vec3(q, vLay), tx, ty).r;
      for (int i = 0; i < 10 && d < hh; i++) { was = hh - d; d += .1; q = uv + go * d; hh = 1. - textureGrad(uHigh, vec3(q, vLay), tx, ty).r; }
      float over = d - hh; uv = q - go * .1 * clamp(over / max(1e-4, over + was), 0., 1.) * step(1e-4, d);
    }
    c *= lin(textureGrad(uPic, vec3(uv, vLay), tx, ty).rgb) * 1.9; h = textureGrad(uHigh, vec3(uv, vLay), tx, ty).r;
    if (near > .01) {                                                       // relief from the height picture, and up close the fine grain in it
      float k = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12)), e = 1.6 / 1024.;
      float hx = textureGrad(uHigh, vec3(uv + vec2(e, 0), vLay), tx, ty).r - textureGrad(uHigh, vec3(uv - vec2(e, 0), vLay), tx, ty).r, hy = textureGrad(uHigh, vec3(uv + vec2(0, e), vLay), tx, ty).r - textureGrad(uHigh, vec3(uv - vec2(0, e), vLay), tx, ty).r; vec2 g2 = vec2(hx, hy) * uRel[vLay];
      if (fine > .02) { vec2 u2 = uv * 5.3 + .37, x2 = tx * 5.3, y2 = ty * 5.3; float d0 = textureGrad(uHigh, vec3(u2, vLay), x2, y2).r, dx = textureGrad(uHigh, vec3(u2 + vec2(e, 0), vLay), x2, y2).r - d0, dy = textureGrad(uHigh, vec3(u2 + vec2(0, e), vLay), x2, y2).r - d0; g2 += vec2(dx, dy) * (.5 + .5 * uRel[vLay]) * min(fine, 1.); c *= 1. + (d0 - .5) * .22 * min(fine, 1.); }
      m = normalize(n - (T * g2.x + B * g2.y) * k * near);
    }
  }
  vec3 L = vS > .5 ? vL : vec3(texture(uLM, vec2(vLM.x, vLM.y / 3.)).r, texture(uLM, vec2(vLM.x, (vLM.y + 1.) / 3.)).r, texture(uLM, vec2(vLM.x, (vLM.y + 2.) / 3.)).r);
  L = L * L * vec3(1., 1.1, 9.);
  float dark = 1. - uOut * (1. - smoothstep(3., 7., distance(vP.xz, uOutAt.xz))), cav = vLay < 7 ? mix(.62, 1.12, h) : 1.;
  float bend = mix(1., clamp((dot(m, uSunDir) + .15) / max(.15, dot(n, uSunDir) + .15), .3, 1.8), near);
  vec3 l = uLamp - vP; float dl = length(l); l /= dl; vec3 lc = uLampC / (.25 + dl * dl);
  vec3 up = normalize(n + (m - n) * 1.4); float side = clamp(dot(m - n, vec3(0, .6, 0)) + 1., .4, 1.6);
  vec3 dawn = uDawnC * max(0., dot(m, uDawnD) * .55 + .45);
  float sh = L.y > .004 ? shade(vP, n) : 1.;
  vec3 lit = (mix(uGround, uSky, up.y * .5 + .5) + dawn) * L.x * cav * side + uSun * L.y * bend * sh + uWarm * L.z * dark * side * cav + lc * max(0., dot(m, l)) * .9 + spot(vP, m) * cav;
  vec3 col = c * lit * (1. - .28 * uRain * smoothstep(.2, .9, n.y) * L.x);
  // a leaf against the sun lets it through, yellower than it is
  if (leaf && uFine > .5) col += c * vec3(1.35, 1.25, .35) * uSun * (.12 + L.y) * sh * (.75 * pow(max(0., dot(-v, uSunDir)), 3.) + .45 * max(0., -dot(m, uSunDir))) + uSky * L.x * .05 * pow(1. - abs(dot(n, v)), 3.);
  // damp stone: it catches the sky, the moon and the lantern at a low angle
  float g = vG * (vLay < 7 && uWet[vLay] > .5 ? smoothstep(.95, .25, h) * .8 + .35 : 1.); g = max(g, (vLay == 5 ? .12 : 1.) * uRain * smoothstep(.55, .95, n.y) * L.x * (vLay < 7 ? .45 + .5 * smoothstep(.75, .3, h) : .5)); float f = .04 + .96 * pow(1. - max(0., dot(m, v)), 5.); vec3 r = reflect(-v, m), room = mix(uGround, uSky + dawn * .8, smoothstep(-.1, .6, r.y)) * 1.6 * L.x + uWarm * L.z * dark * .8;
  if (uEnvK > 0.) room = mix(room, seen(r, 1. - g * .8) * 1.5, uEnvK * smoothstep(.15, .5, g));
  float mir = uMirK * step(abs(vP.y - uMirY), .035) * smoothstep(.9, .97, n.y); if (mir > .01) { vec2 at = gl_FragCoord.xy / uRes + (m.xz - n.xz) * vec2(.05, .09); vec3 s = vec3(0); for (int i = 0; i < 4; i++) s += unfold(texture(uMir, at + vec2(i & 1, i >> 1) * .003 - .0015).rgb); room = mix(room, s * .30, mir); f = mix(f, .06 + .94 * pow(1. - max(0., dot(m, v)), 4.), mir); }
  float e = exp2(4. + 5. * g); col += g * f * room;
  col += g * (.05 + f) * e * .03 * (uSun * L.y * sh * pow(max(0., dot(r, uSunDir)), e) + lc * pow(max(0., dot(r, l)), e));

#ifdef FOTO
  float ga, gb; vec4 pa = seenBy(uFo0, uFoZ0, uFoA, uFoW.x, uFoK.x, uFoN.x, n, dv, ga), pb = seenBy(uFo1, uFoZ1, uFoB, uFoW.y, uFoK.y, uFoN.y, n, dv, gb); float all = pa.a + pb.a;
  float fk = all > .0005 ? smoothstep(.0, .35, max(pa.a / max(uFoW.x, .02), pb.a / max(uFoW.y, .02))) : 0.;
  if (fk < .97 && max(uFoK.x * step(.01, uFoW.x), uFoK.y * step(.01, uFoW.y)) > .01) {
    bool up = abs(n.y) > .7, cut = vLay < 7; vec3 t1 = normalize(cross(n, up ? vec3(1, 0, 0) : vec3(0, 1, 0))), t2 = cross(n, t1) * (up ? 1. : .16), got = vec3(0), one, px = dFdx(vP), py = dFdy(vP), a = cross(py, n), b = cross(n, px); vec2 tx = dFdx(vUV), ty = dFdy(vUV); vec3 T = a * tx.x + b * ty.x, B = a * tx.y + b * ty.y; float det = dot(px, a), sum = 0.; det = abs(det) < 1e-12 ? 1e-12 : det;
    // every point looks round from a slightly other side: no stripes. Only the light is lent, never the colour of the other spot
    float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), R = .10 * (1. + .17 * turn), fl = cut ? log2(max(1., .07 * 1024. * max(length(T), length(B)) / abs(det))) : 0.; vec3 mean = cut ? lin(textureLod(uPic, vec3(vUV, vLay), 9.).rgb) : vec3(1);   // dust and wear have made the colours of the picture meet halfway
    int many = uFine > 1.5 ? 20 : 12; for (int i = 0; i < many; i++) {
      float an = float(i) * 2.4 + turn * .9; vec3 go = (t1 * cos(an) + t2 * sin(an)) * R, q = vP + go; float w = 1. / R; R *= many > 12 ? 1.17 : 1.3; vec3 was = cut ? max(mix(mean, lin(textureLod(uPic, vec3(vUV + vec2(dot(go, T), dot(go, B)) / det, vLay), fl).rgb), .7), .02) : vec3(1);
      if (uFoW.x > 0. && lent(uFo0, uFoZ0, q, uFoA, uFoN.x, n, one)) { got += one / was * w * uFoW.x; sum += w * uFoW.x; } if (uFoW.y > 0. && lent(uFo1, uFoZ1, q, uFoB, uFoN.y, n, one)) { got += one / was * w * uFoW.y; sum += w * uFoW.y; } }
    bool ok = sum > 0.; got /= max(sum, 1e-5);
    if (ok) { if (cut) got *= mix(mean, lin(textureGrad(uPic, vec3(vUV, vLay), tx, ty).rgb), .7); col = mix(col, got * mix(.72, 1., clamp(L.x * 1.6, 0., 1.)), max(uFoK.x, uFoK.y)); }
  }
  if (all > .0005) {
    vec3 pic = (pa.rgb * pa.a + pb.rgb * pb.a) / all; float grain = (ga * pa.a + gb * pb.a) / all, k = smoothstep(.0, .35, max(pa.a / max(uFoW.x, .02), pb.a / max(uFoW.y, .02))) * max(uFoK.x * step(.01, pa.a), uFoK.y * step(.01, pb.a));
    if (vLay < 7) { vec2 tx = dFdx(vUV), ty = dFdy(vUV); float per = max(length(tx), length(ty)) / max(1e-5, max(length(dFdx(vP)), length(dFdy(vP)))), rough = log2(max(1., grain * per * 1024.)) + .6; vec3 a = textureGrad(uPic, vec3(vUV, vLay), tx, ty).rgb, b = textureLod(uPic, vec3(vUV, vLay), rough).rgb; float here = log2(max(1e-3, max(length(tx), length(ty)) * 1024.)); pic *= mix(vec3(1), clamp(lin(a) / max(lin(b), .004), .35, 2.4), smoothstep(0., 1., rough - here) * .85); }
    // what has changed since the picture was made: a flame that flickers, a cloud, somebody's shadow, Leo's lantern
    vec3 was = (mix(uNowGround, uNowSky, n.y * .5 + .5)) * L.x + uNowSun * L.y + uNowWarm * L.z * dark + .002, is = (mix(uGround, uSky, n.y * .5 + .5)) * L.x + uSun * L.y * sh + uWarm * L.z * dark + .002;
    pic *= clamp(is / was, .1, 3.) * (1. - .28 * uRain * smoothstep(.2, .9, n.y) * L.x); pic += c * (lc * max(0., dot(m, l)) * .9 + spot(vP, m)) + g * (.05 + f) * e * .03 * lc * pow(max(0., dot(r, l)), e); if (uRain > .01) pic += g * f * room * uRain; col = mix(col, pic, k);
  }
#endif
  o = vec4(film(fog(col, vP)), 1);
}`;
  // the sky: night with stars and a moon behind the visitor's shoulder, daybreak ahead, the mountains in one dark line
  const SKY_V = HEAD + 'out vec2 g; void main() { g = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(g, .99999, 1); }';
  const SKY_F = HEAD + LIGHT + `
in vec2 g; out vec4 o; uniform sampler2D uSk0, uSk1; uniform vec4 uSkT; uniform vec3 uSkC; uniform mat4 uInv; uniform float uDawn, uNight, uCloud, uDisc, uGlowAz, uHillH, uHillK; uniform vec3 uZenith, uHorizon, uCloudC, uHillC;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 17.; a *= .5; } return s; }
void main() {
  vec4 w = uInv * vec4(g, 1, 1); vec3 d = normalize(w.xyz / w.w - uEye); float az = atan(d.x, -d.z), y = d.y;
  if (uSkT.w > .5) {   // a photographed sky, in the colour and strength of the hour; between two hours one passes into the other
    float v = acos(clamp(y, -1., 1.)) / 3.1415927 / (98. / 180.), u = az / 6.2831853; vec3 c = unfold(textureLod(uSk0, vec2(u + uSkT.x, v), 0.).rgb); if (uSkT.z > .003) c = mix(c, unfold(textureLod(uSk1, vec2(u + uSkT.y, v), 0.).rgb), uSkT.z);
    c *= uSkC; if (uNight > .01) { c *= mix(1., .55, uNight);      // the stars are drawn: in a picture this size they would be smears
      for (int i = 0; i < 2; i++) { float q = i > 0 ? 150. : 70.; vec2 sp = vec2(az * q * cos(y), y * q * 1.1), ci = floor(sp); float st = hash(ci + float(i) * 17.); vec2 so = fract(sp) - .5 - (vec2(hash(ci + 3.), hash(ci + 7.)) - .5) * .7; c += step(i > 0 ? .90 : .965, st) * smoothstep(i > 0 ? .13 : .09, .0, length(so)) * (.10 + .9 * pow(fract(st * 91.), 4.)) * (.8 + .2 * sin(uTime * (1. + 3. * fract(st * 37.)) + st * 90.)) * uNight * smoothstep(.02, .35, y) * mix(vec3(1., .86, .7), vec3(.8, .9, 1.15), fract(st * 53.)); } }
    if (uRain > .01) c = mix(c, vec3(dot(c, vec3(.33))) * .8, uRain * .8); o = vec4(film(c + (hash(gl_FragCoord.xy + uTime) - .5) * .004), 1); return;
  }
  vec3 c = mix(uHorizon, uZenith, pow(clamp(y * 1.25 + .02, 0., 1.), .55));
  float da = atan(sin(az - uGlowAz), cos(az - uGlowAz)), east = exp(-da * da * 1.6); c += vec3(1.25, .50, .16) * uDawn * uDawn * east * exp(-max(0., y) * 5.) * 1.5 + vec3(.55, .20, .22) * uDawn * exp(-max(0., y) * 3.5) * (.25 + .75 * east);
  float cl = smoothstep(.48, .80, fbm(vec2(az * 2.2 + uTime * .004, y * 9.))) * smoothstep(.02, .16, y) * smoothstep(.85, .3, y); c = mix(c, uHorizon * .75 + vec3(1.1, .42, .24) * uDawn * uDawn * (.2 + .8 * east) * exp(-y * 3.) + vec3(.012, .016, .026) + uCloudC, cl * (.35 + .30 * uDawn + uCloud));
  vec2 sp = vec2(az * 60., y * 75.), ci = floor(sp); float st = hash(ci); vec2 so = fract(sp) - .5 - (vec2(hash(ci + 3.), hash(ci + 7.)) - .5) * .6; c += step(.955, st) * smoothstep(.16, .0, length(so)) * (.35 + 1.3 * fract(st * 91.)) * (.75 + .25 * sin(uTime * (1. + 3. * fract(st * 37.)) + st * 90.)) * uNight * smoothstep(.03, .25, y) * (1. - cl) * vec3(.9, .95, 1.1);
  float md = acos(clamp(dot(d, normalize(uSunDir)), -1., 1.)); c += (smoothstep(.032, .029, md) * vec3(1.5, 1.45, 1.25) * (.8 + .2 * noise(d.xy * 90.)) + vec3(.16, .19, .26) * exp(-md * 7.)) * uNight + vec3(1., .82, .55) * uDisc * (smoothstep(.045, .030, md) * 6. + exp(-md * 9.) * .9);
  for (int i = 0; i < 3; i++) { float k = float(i), r = uHillH * (.150 - .042 * k) * (.55 + .75 * fbm(vec2(az * (1.7 + k * 1.3) + k * 9.3, k * 3.1))); float f = smoothstep(r + .0025, r - .0015, y); vec3 hill = mix(uHorizon * (.62 - .20 * k) + vec3(.004, .007, .012), vec3(.20, .16, .22) * (.8 - .24 * k), uDawn * .75); hill = mix(hill, mix(uHillC, uHorizon, .55 - .22 * k), uHillK); c = mix(c, hill, f); }
  o = vec4(film(c + (hash(gl_FragCoord.xy + uTime) - .5) * .006), 1);
}`;
  // the sea: small waves that carry the sky and the sun, darker where one looks down into it
  const SEA_V = HEAD + 'layout(location=0) in vec2 g; uniform mat4 uVP; uniform vec4 uBox; uniform float uY; out vec3 vP; void main() { vec2 q = mix(uBox.xy, uBox.zw, g * g * (3. - 2. * g)); vP = vec3(q.x, uY, q.y); gl_Position = uVP * vec4(vP, 1); }';
  const SEA_F = HEAD + LIGHT + `
in vec3 vP; out vec4 o; uniform vec3 uZenith, uHorizon, uDawnC, uDeep; uniform float uDisc, uDawn, uGlowAz, uMirK, uMirY; uniform mediump sampler2D uMir; uniform vec2 uRes;
vec2 wave(vec2 p, vec2 d, float f, float s, float a) { return d * cos(dot(p, d) * f + uTime * s) * a * f; }
void main() {
  vec3 v = uEye - vP; float dv = length(v); v /= dv; vec2 p = vP.xz, g = wave(p, vec2(.8, .6), 1.1, 1.1, .035) + wave(p, vec2(-.5, .87), 1.9, 1.5, .020); float k = 1. - smoothstep(12., 60., dv);
  g += k * (wave(p, vec2(.95, -.3), 4.3, 2.4, .008) + wave(p + g, vec2(.2, .98), 7.1, 3.3, .0045) + wave(p - g * 2., vec2(-.8, .6), 12.7, 4.6, .0022));
  vec3 n = normalize(vec3(-g.x, 1, -g.y)), r = reflect(-v, n); r.y = abs(r.y); float f = .03 + .97 * pow(1. - max(0., dot(n, v)), 5.);
  float az = atan(r.x, -r.z) - uGlowAz; vec3 sky = mix(uHorizon, uZenith, pow(clamp(r.y * 1.25, 0., 1.), .55)) + vec3(1.1, .45, .16) * uDawn * uDawn * exp(-az * az * 1.6) * exp(-r.y * 5.);
  if (uMirK > .01 && abs(vP.y - uMirY) < .05) sky = mix(sky, unfold(texture(uMir, clamp(gl_FragCoord.xy / uRes + n.xz * vec2(.10, .22), .002, .998)).rgb), uMirK);
  vec3 c = mix(uDeep * (uSky + uSun * .5), sky, f) + (pow(max(0., dot(r, uSunDir)), 260.) * 9. + pow(max(0., dot(r, uSunDir)), 26.) * .22) * (uSun + uDisc * vec3(.9, .7, .45)) * f * 3. + lampAt(vP) * f * .4;
  o = vec4(film(fog(c, vP)), 1);
}`;
  // flat pieces: 0 a sheet with writing, 1 the flag, 2 a halo of light, 3 a soft shadow
  const FLAT_V = HEAD + `
layout(location=0) in vec2 g; uniform mat4 uVP, uAt; uniform int uKind; uniform float uTime, uSize, uCurl; uniform vec3 uMid, uRight, uUp; out vec2 vG; out vec3 vP, vN;
void main() { vG = g; vec3 q = vec3(g - .5, 0); vN = vec3(0, 0, 1);
  if (uKind == 0) { q.z = uCurl * .035 * pow(abs(g.x * 2. - 1.), 3.) * (.4 + g.y); vN = normalize(vec3(-.10 * uCurl * (g.x * 2. - 1.), 0, 1)); }
  if (uKind == 1) { float a = g.x * 6.2 - uTime * 3.4 + g.y * 1.1, k = .055 * sqrt(g.x + .001) * (1. + g.x); q = vec3(g.x, g.y - 1. - .10 * g.x * g.x + .02 * sin(a * .7) * g.x, sin(a) * k + .05 * sin(uTime * 1.3) * g.x); q.x *= .97; vN = normalize(vec3(-cos(a) * k * 6.2, .15, 1)); }
  vec4 w = uKind == 2 ? vec4(uMid + (uRight * (g.x - .5) + uUp * (g.y - .5)) * uSize, 1) : uKind == 4 ? vec4(uMid + uRight * (g.x - .5) * uSize * (1. + g.y * .25) + uUp * g.y, 1) : uAt * vec4(q, 1); if (uKind != 2 && uKind != 4) vN = mat3(uAt) * vN; vP = w.xyz; gl_Position = uVP * w; }`;
  const FLAT_F = HEAD + LIGHT + SHADE.replace('in vec3 vP, vN;', 'in vec3 vP, vN;') + `
in vec2 vG; uniform int uKind; uniform sampler2D uTex; uniform float uOwn, uAlpha; uniform vec3 uTint, uDawnC; uniform vec4 uInk; uniform vec3 uPaper; out vec4 o;
void main() {
  if (uKind == 2) { float r = length(vG - .5) * 2.; o = vec4(uTint * (pow(max(0., 1. - r), 3.) * .55 + smoothstep(.16, .02, length((vG - .5) * vec2(2.6, 1.5) + vec2(0, -.02)) * 2.) * 1.5) * uAlpha, 1); return; }
  if (uKind == 3) { float r = length(vG - .5) * 2.; o = vec4(0, 0, 0, uAlpha * smoothstep(1., .1, r)); return; }
  if (uKind == 4) { float x = abs(vG.x - .5) * 2., st = .72 + .28 * sin(vG.x * 23. + uTime * .13) * sin(vG.x * 9.1 - uTime * .07 + vG.y * 1.5); o = vec4(uTint * uAlpha * st * pow(1. - x * x, 2.) * smoothstep(0., .12, vG.y) * smoothstep(1., .35, vG.y) * smoothstep(.5, 2.4, distance(vP, uEye)), 1); return; }
  vec3 n = normalize(vN); if (dot(n, uEye - vP) < 0.) n = -n; vec3 c;
  if (uKind == 0) { c = lin(texture(uTex, vec2(vG.x, 1. - vG.y)).rgb);
    // uInk: from which height down the words are still being written, in how many lines, how far the hand has come
    if (uInk.z > 0.) { float y = (1. - vG.y - uInk.x) / uInk.y; if (y > 0. && y < 1.) { float k = y * uInk.z, at = (floor(k) + clamp((vG.x - .1) / .8, 0., 1.)) / uInk.z; c = mix(c, uPaper, step(uInk.w, at)); } } o = vec4(film(fog(lit(c, n, .9, .2, .1, .02) + c * uTint * uOwn, vP)), 1); return; }
  // the Dominican flag, without the arms: a white cross, blue and red in alternating quarters
  vec2 q = vG; bool cross_ = abs(q.x - .5) < .075 || abs(q.y - .5) < .11, blue = (q.x < .5) == (q.y > .5); c = cross_ ? vec3(.88, .88, .86) : blue ? vec3(.0, .028, .165) : vec3(.62, .008, .022); float w = sin(q.x * 900.) * sin(q.y * 600.);
  vec3 e = normalize(uEye - vP); o = vec4(film(fog(lit(c, n, 1., .5, .3, .12) + c * uDawnC * (.55 + .45 * abs(n.z)), vP)), 1);
}`;
  // Leo's little lantern
  const TIN_V = HEAD + 'layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; uniform mat4 uVP, uAt; uniform vec4 uTone; out vec3 vP, vN, vC; void main() { vec4 w = uAt * vec4(p, 1); vP = w.xyz; vN = mat3(uAt) * n; vC = uTone.a > 0. ? uTone.rgb : c; gl_Position = uVP * w; }';
  const TIN_F = HEAD + LIGHT + SHADE + 'in vec3 vC; out vec4 o; uniform float uAlpha; uniform vec2 uMat; void main() { vec3 n = normalize(vN); if (vC.r > .9) { o = vec4(film(vec3(3.2, 1.7, .55) * uAlpha), 1); return; } o = vec4(film(fog(lit(vC, n, 1., .1, uMat.x, uMat.y), vP)), 1); }';

  function Engine(canvas, fine) {   // fine: the picture is finished off screen, so the screen itself needs no smoothing
    const gl = canvas.getContext('webgl2', { antialias: !fine, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false, stencil: true });
    if (!gl) return null;
    const prog = (v, f) => {
      const p = gl.createProgram();
      for (const [t, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
      const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; i < n; i++) { const a = gl.getActiveUniform(p, i), nm = a.name.replace('[0]', ''); u[nm] = { at: gl.getUniformLocation(p, a.name), t: a.type }; }
      const set = (k, v) => { const x = u[k]; if (!x) return; switch (x.t) { case gl.FLOAT: if (v.length) gl.uniform1fv(x.at, v); else gl.uniform1f(x.at, v); break; case gl.FLOAT_VEC2: gl.uniform2fv(x.at, v); break; case gl.FLOAT_VEC3: gl.uniform3fv(x.at, v); break; case gl.FLOAT_VEC4: gl.uniform4fv(x.at, v); break; case gl.FLOAT_MAT4: gl.uniformMatrix4fv(x.at, false, v); break; default: gl.uniform1i(x.at, v); } };
      // the finer picture's own settings (base) go along with every use; while a shadow or a mirror is drawn, its eye counts (over)
      gl.useProgram(p); set('uShM', 5); set('uEnv', 6); set('uMir', 7); set('uClip', -999);
      return { p, set, use(vals) { gl.useProgram(p); for (const k in E.base) set(k, E.base[k]); for (const k in vals) set(k, vals[k]); if (E.over) for (const k in E.over) set(k, E.over[k]); } };
    };
    const buf = (data, target) => { const b = gl.createBuffer(); gl.bindBuffer(target || gl.ARRAY_BUFFER, b); gl.bufferData(target || gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
    const attr = (i, n, type, norm, stride, off, div) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, stride, off); if (div) gl.vertexAttribDivisor(i, div); };
    // a file of ours: its length, a JSON header, then the buffers one after the other
    // a shape file keeps each byte as its difference from the point before, column by column (scripts/camino/apretar.py)
    const unpack = (b, st) => { const r = new Uint8Array(b.length), n = Math.floor(b.length / st); for (let j = 0, k = 0; j < st; j++) for (let i = 0, v = 0, q = j; i < n; i++, q += st) r[q] = v = v + b[k++] & 255; for (let i = n * st; i < b.length; i++) r[i] = b[i]; return r; };
    const open = (ab) => { const n = new DataView(ab).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))); let o = 4 + n; h.bufs = h.sizes.map((s, i) => { const b = new Uint8Array(ab, o, s); o += s + (-s & 3); return h.pack && h.pack[i] ? unpack(b, h.pack[i]) : b; }); return h; };
    const E = { gl, M, prog, buf, attr, open, HEAD, LIGHT, SHADE, base: { uClip: -999 }, over: null };

    E.leo = (ab) => {
      const h = open(ab), F = prog(FEATHER_V, FEATHER_F), D = prog(SOLID_V, SOLID_F), NU = 2, NV = 5, g = [], ix = [];
      for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) g.push(i / NU * 2 - 1, j / NV);
      for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i; ix.push(a, a + 1, a + NU + 2, a, a + NU + 2, a + NU + 1); }
      const fv = gl.createVertexArray(); gl.bindVertexArray(fv); buf(new Float32Array(g)); attr(0, 2, gl.FLOAT, false, 0, 0); buf(new Uint16Array(ix), gl.ELEMENT_ARRAY_BUFFER); buf(h.bufs[0]); const s = h.stride;
      attr(1, 3, gl.SHORT, false, s, 0, 1); attr(2, 3, gl.SHORT, false, s, 6, 1); attr(3, 4, gl.SHORT, true, s, 12, 1); attr(4, 4, gl.SHORT, true, s, 20, 1); attr(5, 3, gl.UNSIGNED_SHORT, false, s, 28, 1);
      // colours are 0..1, the byte beside each is a plain number (part, kind)
      attr(6, 4, gl.UNSIGNED_BYTE, false, s, 34, 1); attr(7, 4, gl.UNSIGNED_BYTE, false, s, 38, 1); attr(8, 3, gl.UNSIGNED_BYTE, false, s, 42, 1);
      const sv = gl.createVertexArray(); gl.bindVertexArray(sv); buf(h.bufs[1]); const t = h.vstride; attr(0, 3, gl.SHORT, false, t, 0); attr(1, 2, gl.UNSIGNED_BYTE, false, t, 6); attr(2, 3, gl.BYTE, true, t, 8); attr(3, 1, gl.UNSIGNED_BYTE, true, t, 11); attr(4, 4, gl.UNSIGNED_BYTE, true, t, 12); buf(h.bufs[2], gl.ELEMENT_ARRAY_BUFFER);
      const gv = gl.createVertexArray(); gl.bindVertexArray(gv); buf(h.bufs[1]); attr(0, 3, gl.SHORT, false, t, 0); attr(1, 2, gl.UNSIGNED_BYTE, false, t, 6); attr(2, 3, gl.BYTE, true, t, 8); attr(3, 1, gl.UNSIGNED_BYTE, true, t, 11); attr(4, 4, gl.UNSIGNED_BYTE, true, t, 12); buf(h.bufs[3], gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null);
      const nk = h.head;
      return {
        // q: root (matrix), yaw/pitch/roll of the head, open 0..1, flap, bend, feet, lid 0 open..1 shut, gaze [x, y], pupil, puff, wind
        draw(view, q) {
          const head = M.all(M.move(nk[0], nk[1], nk[2]), M.ry(q.yaw || 0), M.rx(-(q.pitch || 0)), M.rz(q.roll || 0), M.move(-nk[0], -nk[1], -nk[2])), lid = -1.35 + 2.55 * (q.lid || 0), gz = q.gaze || [0, 0];
          const v = Object.assign({}, view, { uRoot: q.root, uHead: head, uOpen: q.open || 0, uFlap: q.flap || 0, uBend: q.bend || 0, uFeet: q.feet || 0, uPuff: q.puff || 0, uWind: q.wind === undefined ? 1 : q.wind, uEyeA: h.eyes[0], uEyeB: h.eyes[1], uSho: h.sho[1], uLid: [lid, lid + (q.wink || 0) * 2.5], uER: h.er, uGaze: [gz[0], gz[1], 1], uPupil: q.pupil || .30, uP: h.P });
          gl.disable(gl.CULL_FACE); D.use(v); gl.bindVertexArray(sv); gl.drawElements(gl.TRIANGLES, h.idx, gl.UNSIGNED_SHORT, 0);
          gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); F.use(v); gl.bindVertexArray(fv); gl.drawElementsInstanced(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0, h.feathers); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
          gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.depthMask(false); D.use(v); gl.bindVertexArray(gv); gl.drawElements(gl.TRIANGLES, h.glass, gl.UNSIGNED_SHORT, 0); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null);
        },
      };
    };
    const texture = (kind, make, wrap, aniso) => { const t = gl.createTexture(); gl.bindTexture(kind, t); make(); gl.generateMipmap(kind); gl.texParameteri(kind, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(kind, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(kind, gl.TEXTURE_WRAP_T, wrap); const x = aniso && gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(kind, x.TEXTURE_MAX_ANISOTROPY_EXT, 6); return t; };
    const bind = (unit, kind, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(kind, t); };
    // pictures of different sizes go into one stack of equal layers
    const stack = (pics, size, inner, outer) => texture(gl.TEXTURE_2D_ARRAY, () => {
      const lv = Math.floor(Math.log2(size)) + 1; gl.texStorage3D(gl.TEXTURE_2D_ARRAY, lv, inner, size, size, pics.length); const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d', { willReadFrequently: false });
      pics.forEach((p, i) => { x.drawImage(p, 0, 0, size, size); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, size, size, 1, outer, gl.UNSIGNED_BYTE, c); });
    }, gl.REPEAT, true);

    // The programs are made once; each era brings its shapes, its light and the pictures it is made of, and gives them back.
    E.world = () => {
      const Q = prog(STREET_V, STREET_F()), Y = prog(SKY_V, SKY_F), SW = prog(SEA_V, SEA_F), nov = gl.createVertexArray(), ONE = M.id(); let QF = null;
      const g = [], gi = [], NG = 40; for (let j = 0; j <= NG; j++) for (let i = 0; i <= NG; i++) g.push(i / NG, j / NG); for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) { const a = j * (NG + 1) + i; gi.push(a, a + 1, a + NG + 2, a, a + NG + 2, a + NG + 1); }
      const wv = gl.createVertexArray(); gl.bindVertexArray(wv); buf(new Float32Array(g)); attr(0, 2, gl.FLOAT, false, 0, 0); buf(new Uint16Array(gi), gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null);
      const head = (b) => open(b);
      const scene = (h, pics, highs, light, size) => {
        const va = gl.createVertexArray(), s = h.stride, own = []; const keep = (x) => { own.push(x); return x; }; gl.bindVertexArray(va); keep(buf(h.bufs[0]));
        attr(0, 3, gl.SHORT, false, s, 0); attr(1, 1, gl.UNSIGNED_SHORT, false, s, 6); attr(2, 3, gl.BYTE, true, s, 8); attr(3, 2, gl.SHORT, false, s, 12); attr(4, 2, gl.UNSIGNED_SHORT, true, s, 16); attr(5, 4, gl.UNSIGNED_BYTE, true, s, 20); attr(6, 4, gl.UNSIGNED_BYTE, true, s, 24); keep(buf(h.bufs[1], gl.ELEMENT_ARRAY_BUFFER));
        gl.bindVertexArray(null);
        const A = stack(pics, size, gl.RGBA8, gl.RGBA), B = stack(highs, size, gl.R8, gl.RED); let LT = light && texture(gl.TEXTURE_2D, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, light), gl.CLAMP_TO_EDGE); if (LT) { gl.bindTexture(gl.TEXTURE_2D, LT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); }
        return {
          h, glows: h.glows,
          // the pieces of a file, all or a part of them, standing or moved
          draw(view, at, part, open2) {
            bind(0, gl.TEXTURE_2D_ARRAY, A); bind(1, gl.TEXTURE_2D_ARRAY, B); if (LT) bind(2, gl.TEXTURE_2D, LT); if (!at || !open2) gl.enable(gl.CULL_FACE);
            const fo = !at && !E.over && view.foto && view.foto.any ? view.foto : null; if (fo) { if (!QF) QF = prog(STREET_V, STREET_F(true)); view.fotos.bind(fo); }
            (fo ? QF : Q).use(Object.assign({}, view, fo || {}, fo ? { uFo0: 8, uFo1: 9, uFoZ0: 10, uFoZ1: 11 } : {}, { uP: h.P, uUV: h.UV, uPic: 0, uHigh: 1, uLM: 2, uAt: at || ONE, uRel: h.rel, uWet: h.wet })); gl.bindVertexArray(va); const [from, n] = part || [0, h.idx]; gl.drawElements(gl.TRIANGLES, n, h.wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, from * (h.wide ? 4 : 2)); gl.disable(gl.CULL_FACE);
          },
          // only where it stands, for the distances of a picture
          shape(Z, VP) { Z.use({ uVP: VP, uP: h.P }); gl.bindVertexArray(va); gl.drawElements(gl.TRIANGLES, h.idx, h.wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0); },
          // the same light, finer, when it has come
          light(pic) { if (Math.max(pic.width, pic.height) > gl.getParameter(gl.MAX_TEXTURE_SIZE)) return; const t = texture(gl.TEXTURE_2D, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, pic), gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.deleteTexture(LT); LT = t; },
          drop() { own.forEach((b) => gl.deleteBuffer(b)); gl.deleteVertexArray(va); [A, B, LT].forEach((t) => t && gl.deleteTexture(t)); },
        };
      };
      return {
        head, scene,
        sky(view) { gl.depthFunc(gl.LEQUAL); if (view.skies) { bind(12, gl.TEXTURE_2D, view.skies[0]); bind(13, gl.TEXTURE_2D, view.skies[1]); gl.activeTexture(gl.TEXTURE0); } Y.use(Object.assign({ uSk0: 12, uSk1: 13, uSkT: [0, 0, 0, 0] }, view)); gl.bindVertexArray(nov); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthFunc(gl.LESS); },
        sea(view, w) { SW.use(Object.assign({}, view, { uBox: w.slice(0, 4), uY: w[4] })); gl.bindVertexArray(wv); gl.drawElements(gl.TRIANGLES, gi.length, gl.UNSIGNED_SHORT, 0); },
      };
    };

    // sheets, flag, halos and shadows, on one small grid; and Leo's lantern
    E.flat = () => {
      const Q = prog(FLAT_V, FLAT_F), T = prog(TIN_V, TIN_F), NX = 24, NY = 12, g = [], ix = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) g.push(i / NX, j / NY); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i; ix.push(a, a + 1, a + NX + 2, a, a + NX + 2, a + NX + 1); }
      const va = gl.createVertexArray(); gl.bindVertexArray(va); buf(new Float32Array(g)); attr(0, 2, gl.FLOAT, false, 0, 0); buf(new Uint16Array(ix), gl.ELEMENT_ARRAY_BUFFER);
      const v = [], box = (x0, y0, z0, x1, y1, z1, c) => { const P = [x0, y0, z0, x1, y1, z1]; for (let a = 0; a < 3; a++) for (const s of [0, 1]) { const b = (a + 1) % 3, d = (a + 2) % 3, n = [0, 0, 0]; n[a] = s ? 1 : -1; const q = (i, j) => { const p = [0, 0, 0]; p[a] = P[a + 3 * s]; p[b] = P[b + 3 * i]; p[d] = P[d + 3 * j]; v.push(...p, ...n, ...c); }; q(0, 0); q(1, 0); q(1, 1); q(0, 0); q(1, 1); q(0, 1); } };
      const iron = [.055, .045, .04], w = .05, H = .15; for (const x of [-1, 1]) for (const z of [-1, 1]) box(x * w - .005, 0, z * w - .005, x * w + .005, H, z * w + .005, iron); box(-.06, -.015, -.06, .06, 0, .06, iron); box(-.065, H, -.065, .065, H + .012, .065, iron); box(-.04, H + .012, -.04, .04, H + .04, .04, iron); box(-.004, H + .04, -.03, .004, H + .10, -.024, iron); box(-.004, H + .04, .024, .004, H + .10, .03, iron); box(-.004, H + .095, -.03, .004, H + .103, .03, iron); box(-.012, 0, -.012, .012, .045, .012, [.6, .5, .36]); box(-.008, .05, -.008, .008, .085, .008, [1, 1, 1]);
      const tv = gl.createVertexArray(); gl.bindVertexArray(tv); buf(new Float32Array(v)); attr(0, 3, gl.FLOAT, false, 36, 0); attr(1, 3, gl.FLOAT, false, 36, 12); attr(2, 3, gl.FLOAT, false, 36, 24); gl.bindVertexArray(null);
      const form = {}, shape = (name, fill) => { v.length = 0; fill(); const va = gl.createVertexArray(); gl.bindVertexArray(va); buf(new Float32Array(v)); [0, 1, 2].forEach((i) => attr(i, 3, gl.FLOAT, false, 36, i * 12)); gl.bindVertexArray(null); form[name] = { va, n: v.length / 9 }; };
      const tin = v.length / 9; shape('box', () => box(-.5, -.5, -.5, .5, .5, .5, [1, 1, 1]));
      shape('cyl', () => { const N = 28, at = (i) => [Math.cos(i / N * 6.28319), Math.sin(i / N * 6.28319)], c = [1, 1, 1]; for (let i = 0; i < N; i++) { const [a, b] = at(i), [d, e] = at(i + 1), p = (x, y, z, n) => v.push(x / 2, y, z / 2, ...n, ...c); p(a, -.5, b, [a, 0, b]); p(a, .5, b, [a, 0, b]); p(d, .5, e, [d, 0, e]); p(a, -.5, b, [a, 0, b]); p(d, .5, e, [d, 0, e]); p(d, -.5, e, [d, 0, e]); for (const y of [-.5, .5]) { const n = [0, y * 2, 0]; p(0, y, 0, n); p(a, y, b, n); p(d, y, e, n); } } });
      shape('ring', () => { const N = 28, K = 10, r2 = .13, c = [1, 1, 1], P = (i, j) => { const a = i / N * 6.28319, b = j / K * 6.28319, q = .5 - r2 + r2 * Math.cos(b); return [Math.cos(a) * q, r2 * Math.sin(b), Math.sin(a) * q, Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b), ...c]; }; for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) v.push(...P(i, j), ...P(i + 1, j), ...P(i + 1, j + 1), ...P(i, j), ...P(i + 1, j + 1), ...P(i, j + 1)); });
      const go = (view, more) => { Q.use(Object.assign({}, view, more)); gl.bindVertexArray(va); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); };
      return {
        picture: (canvas2d) => texture(gl.TEXTURE_2D, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas2d); }, gl.CLAMP_TO_EDGE, true),
        // curl: 1 a paper, 0 a sign or a screen; drawn a hair before what it lies on
        sheet(view, at, tex, own, tint, curl, ink, paper) { bind(3, gl.TEXTURE_2D, tex); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -4); go(view, { uKind: 0, uAt: at, uTex: 3, uOwn: own, uTint: tint, uCurl: curl === undefined ? 1 : curl, uInk: ink || [0, 1, 0, 1], uPaper: paper || [0, 0, 0] }); gl.disable(gl.POLYGON_OFFSET_FILL); },
        // the small things that move: one shape (box, cyl: both 1 across, centred), one colour, how smooth and how shiny
        solid(view, at, shape, tone, mat, glow) { T.use(Object.assign({}, view, { uAt: at, uAlpha: glow || 1, uTone: [...tone, 1], uMat: mat || [.3, .2] })); const m = form[shape]; gl.bindVertexArray(m.va); gl.drawArrays(gl.TRIANGLES, 0, m.n); },
        flag(view, at) { go(view, { uKind: 1, uAt: at, uTex: 3 }); },
        lantern(view, at, on) { T.use(Object.assign({}, view, { uAt: at, uAlpha: on, uTone: [0, 0, 0, 0], uMat: [.7, .8] })); gl.bindVertexArray(tv); gl.drawArrays(gl.TRIANGLES, 0, tin); },
        halos(view, list) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); list.forEach((q) => go(view, { uKind: 2, uMid: q.p, uSize: q.s, uTint: q.c, uAlpha: q.a, uTex: 3 })); gl.depthMask(true); gl.disable(gl.BLEND); },
        // beams of sun: from where they enter (p), along the light, w wide
        beams(view, list, dir, c) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); list.forEach((q) => { const e = view.uEye, d = [q[0] - e[0], q[1] - e[1], q[2] - e[2]], r = [d[1] * dir[2] - d[2] * dir[1], d[2] * dir[0] - d[0] * dir[2], d[0] * dir[1] - d[1] * dir[0]], l = Math.hypot(...r) || 1; go(view, { uKind: 4, uMid: q.slice(0, 3), uUp: dir.map((x) => x * -q[4]), uRight: r.map((x) => x / l), uSize: q[3], uTint: c, uAlpha: q[5] || 1, uTex: 3 }); }); gl.depthMask(true); gl.disable(gl.BLEND); },
        shadow(view, at, a) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); go(view, { uKind: 3, uAt: at, uAlpha: a, uTex: 3 }); gl.depthMask(true); gl.disable(gl.BLEND); },
      };
    };
    return E;
  }
  window.CaminoGL = Engine; Engine.M = M;
})();
