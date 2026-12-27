// The finer picture of the 3D walk, for devices that can carry it: the room is drawn off screen in its full light, then finished
// like a photograph (glow, sunbeams, a camera's focus, film tones). Also here: the shadow map of whatever moves, the mirror of a
// smooth floor or of the water, and a small picture of the whole room for everything that shines. No library.
// public/js/camino.js decides the level: 1 glow and film, 2 shadows, reflections and focus too, 3 mirrors and deep stones as well.
(function () {
  'use strict';
  window.CaminoLuz = (E) => {
    const gl = E.gl, M = E.M, HALF = [gl.RGB10_A2, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV], nov = gl.createVertexArray();
    const VS = E.HEAD + 'out vec2 g; void main() { vec2 q = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); g = q * .5 + .5; gl_Position = vec4(q, 0, 1); }';
    const FOLD = 'in vec2 g; out vec4 o; vec3 fold(vec3 x) { return sqrt(x / (1. + max(x.r, max(x.g, x.b)))); } vec3 unfold(vec3 c) { c *= c; return c / max(.02, 1. - max(c.r, max(c.g, c.b))); }\n';
    // half the size and only what is brighter than the paper white of the room, with a soft knee
    const bright = E.prog(VS, E.HEAD + FOLD + `uniform sampler2D uTex; uniform vec2 uPx; uniform float uKnee;
void main() { vec3 s = vec3(0); float w = 0.; for (int i = 0; i < 4; i++) { vec3 c = unfold(texture(uTex, g + (vec2(i & 1, i >> 1) * 2. - 1.) * uPx).rgb); float m = max(c.r, max(c.g, c.b)), k = 1. / (1. + m); s += c * k * smoothstep(uKnee * .55, uKnee * 1.6, m); w += k; } o = vec4(fold(s / w), 1); }`);
    const down = E.prog(VS, E.HEAD + FOLD + `uniform sampler2D uTex; uniform vec2 uPx;
void main() { vec3 s = unfold(texture(uTex, g).rgb) * 4.; for (int i = 0; i < 4; i++) s += unfold(texture(uTex, g + (vec2(i & 1, i >> 1) * 2. - 1.) * uPx).rgb); o = vec4(fold(s / 8.), 1); }`);
    const up = E.prog(VS, E.HEAD + FOLD + `uniform sampler2D uTex, uOver; uniform vec2 uPx; uniform float uMixK;
void main() { vec3 s = vec3(0); for (int i = 0; i < 4; i++) { vec2 d = (vec2(i & 1, i >> 1) * 2. - 1.) * uPx; s += unfold(texture(uTex, g + d).rgb) * 2. + unfold(texture(uTex, g + vec2(d.x * 2., 0) * float(i & 1) + vec2(0, d.y * 2.) * float(1 - (i & 1))).rgb); } o = vec4(fold(unfold(texture(uOver, g).rgb) + s / 12. * uMixK), 1); }`);
    // sunbeams: the open sky around the sun, drawn out away from it; whatever stands before it cuts them
    const rays = E.prog(VS, E.HEAD + FOLD + `uniform sampler2D uTex, uDep; uniform vec2 uSunAt; uniform float uSeed;
void main() { vec2 d = (uSunAt - g) / 28., p = g + d * fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); vec3 s = vec3(0); float w = 1.; for (int i = 0; i < 28; i++) { if (texture(uDep, p).r > .99998) s += min(unfold(texture(uTex, p).rgb), vec3(6.)) * w * smoothstep(.55, .0, distance(p, uSunAt)); w *= .955; p += d; } o = vec4(fold(s / 16.), 1); }`);
    const last = E.prog(VS, E.HEAD + FOLD + `uniform sampler2D uTex, uDep, uGlow, uRays; uniform vec2 uPx; uniform float uGlowK, uRayK, uFocus, uOpen, uSeed, uShade2, uGrain; uniform vec2 uNF;
float far(vec2 p) { float z = texture(uDep, p).r * 2. - 1.; return 2. * uNF.x * uNF.y / (uNF.y + uNF.x - z * (uNF.y - uNF.x)); }
float ring(float z) { return clamp((z - uFocus) / z * uOpen - .10 * uOpen, 0., 1.); }                  // only what lies behind the piece leaves the focus
void main() {
  vec3 c = unfold(texture(uTex, g).rgb);
  if (uOpen > .01) { float me = ring(far(g)); vec3 s = c; float w = 1.; if (me > .02) for (int i = 0; i < 30; i++) { float r = sqrt((float(i) + .5) / 30.), a = float(i) * 2.39996; vec2 p = g + vec2(cos(a), sin(a)) * r * me * 15. * uPx; float k = ring(far(p)); k = smoothstep(.0, .5, k / max(me, .001)); vec3 q = unfold(texture(uTex, p).rgb); k *= 1. + min(2., max(q.r, max(q.g, q.b)) * .6); s += q * k; w += k; } c = s / w; }
  c += unfold(texture(uGlow, g).rgb) * uGlowK + unfold(texture(uRays, g).rgb) * uRayK;
  vec2 v = g - .5; c *= 1. - uShade2 * smoothstep(.25, .95, dot(v, v) * 2.);
  // film: a little more depth in the shadows, a soft shoulder in the light, colours that hold
  float l = dot(c, vec3(.2126, .7152, .0722)); c = max(vec3(0), mix(vec3(l), c, .97 - .42 * smoothstep(.9, 5., l))); c *= mix(1., smoothstep(-.02, .22, l), .24);
  c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); c += vec3(-.004, -.001, .006) * (1. - l) * smoothstep(0., .1, l);
  float n = fract(sin(dot(gl_FragCoord.xy + uSeed, vec2(12.9898, 78.233))) * 43758.5453) + fract(sin(dot(gl_FragCoord.xy + uSeed * 1.7, vec2(39.346, 11.135))) * 24634.6345) - 1.; o = vec4(c + n * uGrain, 1);
}`);

    let W = 0, H = 0, level = 0, ms = null, full = null, chain = [], beam = null, mir = null, sun = null, room = null, seed = 0;
    const tex = (w, h, f, filter, mips) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, mips || 1, f, w, h); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filter); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
    const buffer = (w, h, f, n) => { const b = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, b); if (n) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, w, h); else gl.renderbufferStorage(gl.RENDERBUFFER, f, w, h); return b; };
    const plate = (color, depth, stencil) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); const put = (at, x) => { if (!x) return; if (x instanceof WebGLTexture) gl.framebufferTexture2D(gl.FRAMEBUFFER, at, gl.TEXTURE_2D, x, 0); else gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, x); }; put(gl.COLOR_ATTACHMENT0, color); put(stencil ? gl.DEPTH_STENCIL_ATTACHMENT : gl.DEPTH_ATTACHMENT, depth); return { f, color, depth }; };
    const drop = (q) => { if (!q) return; gl.deleteFramebuffer(q.f); for (const x of [q.color, q.depth]) if (x) { if (x instanceof WebGLTexture) gl.deleteTexture(x); else gl.deleteRenderbuffer(x); } };
    const on = (q, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, q ? q.f : null); gl.viewport(0, 0, w, h); };
    const bind = (u, t, kind) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(kind || gl.TEXTURE_2D, t); };
    const pass = (p, vals) => { p.use(vals); gl.bindVertexArray(nov); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    // stand-ins, so every sampler always has something of its own kind
    const none = tex(1, 1, gl.RGBA8, gl.LINEAR), noSun = (() => { const t = tex(1, 1, gl.DEPTH_COMPONENT24, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); return t; })();
    const cube = (n) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_CUBE_MAP, t); gl.texStorage2D(gl.TEXTURE_CUBE_MAP, Math.log2(n) + 1, HALF[0], n, n); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; };
    const noRoom = cube(1); const base = E.base; const rest = () => { bind(5, sun ? sun.depth : noSun); bind(6, room && room.ready ? room.a : noRoom, gl.TEXTURE_CUBE_MAP); bind(7, mir ? mir.color : none); gl.activeTexture(gl.TEXTURE0); };

    const L = {
      get level() { return level; },
      size(w, h, lv) {
        if (w === W && h === H && lv === level) return; [ms, full, beam, mir, ...chain].forEach(drop); W = w; H = h; level = lv; chain = []; mir = null;
        const n = Math.min(4, (gl.getInternalformatParameter(gl.RENDERBUFFER, HALF[0], gl.SAMPLES) || [0])[0]); ms = plate(buffer(W, H, HALF[0], n), buffer(W, H, gl.DEPTH24_STENCIL8, n), true); full = plate(tex(W, H, HALF[0], gl.LINEAR), tex(W, H, gl.DEPTH24_STENCIL8, gl.NEAREST), true);
        for (let i = 0, a = W >> 1, b = H >> 1; i < 6 && Math.min(a, b) > 4; i++, a >>= 1, b >>= 1) chain.push(Object.assign(plate(tex(a, b, HALF[0], gl.LINEAR)), { w: a, h: b }));
        beam = Object.assign(plate(tex(Math.max(2, W >> 2), Math.max(2, H >> 2), HALF[0], gl.LINEAR)), { w: Math.max(2, W >> 2), h: Math.max(2, H >> 2) });
        if (lv > 2) { const a = Math.max(2, W >> 1), b = Math.max(2, H >> 1); mir = Object.assign(plate(tex(a, b, HALF[0], gl.LINEAR), buffer(a, b, gl.DEPTH24_STENCIL8), true), { w: a, h: b }); }
        if (lv > 1 && !sun) { const N = lv > 2 ? 2048 : 1024, t = tex(N, N, gl.DEPTH_COMPONENT24, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); sun = Object.assign(plate(null, t), { n: N }); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
        if (lv > 1 && !room) { const N = 128; room = { n: N, a: cube(N), b: cube(N), z: buffer(N, N, gl.DEPTH_COMPONENT24), f: gl.createFramebuffer(), i: 0, ready: false }; }
        if (lv < 2) { base.uShK = base.uEnvK = 0; } base.uMirK = 0; base.uFine = lv > 2 ? 2 : lv > 1 ? 1 : 0.6; base.uRes = [W, H]; base.uPost = 1; gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      },
      // another room: what the old one looked like must not show in the new
      fresh() { if (room) { room.ready = false; room.i = 0; } base.uEnvK = 0; },
      // the light's own eye: a box round what the visitor sees, moving in whole points so that edges stay still
      shadows(dir, eye, heading, k, draw) {
        if (!sun || level < 2 || k < 0.02 || dir[1] < 0.15) { base.uShK = 0; rest(); return false; } const R = 9.5, c = [eye[0] + Math.sin(heading) * 6.5, eye[1] - 0.7, eye[2] - Math.cos(heading) * 6.5], hl = Math.hypot(dir[0], dir[2]) || 1, x = [dir[2] / hl, 0, -dir[0] / hl], y = [dir[1] * x[2], dir[2] * x[0] - dir[0] * x[2], -dir[1] * x[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cell = 2 * R / sun.n, cx = Math.round(dot(c, x) / cell) * cell, cy = Math.round(dot(c, y) / cell) * cell, cz = dot(c, dir), Z = 26;
        const V = new Float32Array([x[0] / R, y[0] / R, -dir[0] / Z, 0, x[1] / R, y[1] / R, -dir[1] / Z, 0, x[2] / R, y[2] / R, -dir[2] / Z, 0, -cx / R, -cy / R, cz / Z, 1]);
        base.uShK = 0; on(sun, sun.n, sun.n); bind(5, noSun); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.colorMask(false, false, false, false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); E.over = { uVP: V }; try { draw(); } finally { E.over = null; } gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true); base.uShV = V; base.uShK = k; rest(); return true;
      },
      // the floor as a mirror: everything above it once more, seen from under it
      mirror(view, y, k, draw) {
        if (!mir || k < 0.02) { base.uMirK = 0; return; } const F = M.id(); F[5] = -1; F[13] = 2 * y; const VP = M.mul(view.uVP, F);
        base.uMirK = 0; bind(7, none); on(mir, mir.w, mir.h); gl.enable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.frontFace(gl.CW); E.over = { uVP: VP, uInv: M.inv(VP), uEye: [view.uEye[0], 2 * y - view.uEye[1], view.uEye[2]], uClip: y + 0.012 }; const fine = base.uFine; base.uFine = 0.6; try { draw(); } finally { E.over = null; gl.frontFace(gl.CCW); base.uFine = fine; }
        base.uMirK = k; base.uMirY = y; rest();
      },
      // one side of the room's small picture each time; when all six are there it takes the place of the one before
      look(view, at, draw) {
        if (!room || level < 2) return; const D = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], U = [[0, -1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, -1, 0]], i = room.i; if (!i) room.at = at.slice(); const p = room.at, f = D[i], u = U[i], r = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]], dot = (a) => a[0] * p[0] + a[1] * p[1] + a[2] * p[2];
        const V = new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r), -dot(u), dot(f), 1]), VP = M.mul(M.lens(Math.PI / 2, 1, 0.12, 1400), V);
        gl.bindFramebuffer(gl.FRAMEBUFFER, room.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, room.b, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, room.z); gl.viewport(0, 0, room.n, room.n); gl.enable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const k = [base.uEnvK, base.uMirK, base.uFine]; base.uEnvK = base.uMirK = 0; base.uFine = 0.6; bind(6, noRoom, gl.TEXTURE_CUBE_MAP); E.over = { uVP: VP, uInv: M.inv(VP), uEye: p }; try { draw(); } finally { E.over = null; [base.uEnvK, base.uMirK, base.uFine] = k; }
        room.i = (i + 1) % 6; if (!room.i) { bind(6, room.b, gl.TEXTURE_CUBE_MAP); gl.generateMipmap(gl.TEXTURE_CUBE_MAP); [room.a, room.b] = [room.b, room.a]; room.ready = true; base.uEnvK = 1; } rest();
      },
      get full() { return !room || room.ready; },
      begin() { rest(); on(ms, W, H); },
      // q: glow, rays (0..1), sun (where it stands in the picture, 0..1), focus (metres), open (0..1), near, far
      end(q) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, full.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); if (q.open > 0.01 || q.rays > 0.01) gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f); gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_STENCIL_ATTACHMENT]); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
        bind(3, full.color); on(chain[0], chain[0].w, chain[0].h); pass(bright, { uTex: 3, uPx: [0.5 / W, 0.5 / H], uKnee: q.knee || 1.1 });
        for (let i = 1; i < chain.length; i++) { const a = chain[i - 1], b = chain[i]; bind(3, a.color); on(b, b.w, b.h); pass(down, { uTex: 3, uPx: [0.5 / a.w, 0.5 / a.h] }); }
        // back up: each size takes in the wider glow of the next smaller one, on a plate of its own
        if (!L.back || L.back[0].w !== chain[0].w || L.back[0].h !== chain[0].h) { (L.back || []).forEach(drop); L.back = chain.slice(0, -1).map((c) => Object.assign(plate(tex(c.w, c.h, HALF[0], gl.LINEAR)), { w: c.w, h: c.h })); }
        let from = chain[chain.length - 1]; for (let i = chain.length - 2; i >= 0; i--) { const b = L.back[i]; bind(3, from.color); bind(4, chain[i].color); on(b, b.w, b.h); pass(up, { uTex: 3, uOver: 4, uPx: [0.75 / from.w, 0.75 / from.h], uMixK: 0.85 }); from = b; }
        const ray = q.rays > 0.01; if (ray) { bind(3, full.color); bind(4, full.depth); on(beam, beam.w, beam.h); pass(rays, { uTex: 3, uDep: 4, uSunAt: q.sun }); }
        seed = (seed + 0.137) % 7; on(null, W, H); bind(3, full.color); bind(4, full.depth); bind(0, from.color); bind(1, ray ? beam.color : none); if (!ray) { /* the stand-in is black */ }
        pass(last, { uTex: 3, uDep: 4, uGlow: 0, uRays: 1, uPx: [1 / 900 * H / W * 1.0, 1 / 900], uGlowK: q.glow, uRayK: ray ? q.rays : 0, uFocus: q.focus || 1, uOpen: q.open || 0, uNF: [q.near, q.far], uSeed: q.still ? 0 : seed, uShade2: 0.16, uGrain: 0.006 });
        gl.bindVertexArray(null); gl.enable(gl.DEPTH_TEST); gl.activeTexture(gl.TEXTURE0);
      },
    };
    return L;
  };
})();
