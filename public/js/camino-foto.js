// The film-quality pictures of a room (made by scripts/camino/foto.py): from each place where one stops, a picture all
// round, laid back over the room's own shapes. Two are at hand at a time, the one behind and the one ahead, and one passes
// into the other as one walks. A small cube of distances per picture, drawn here once from the same shapes, says what that
// picture could see; the rest keeps the room's own light. Only for devices that carry the finer light; it comes after entering.
(function () {
  'use strict';
  window.CaminoFoto = function (E, size) {
    const { gl, M } = E, bind = (u, t, k) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(k, t); }, N = size > 1600 ? 1024 : 512, NEAR = 0.05, REACH = 160;
    const Z = E.prog(E.HEAD + 'layout(location=0) in vec3 p; uniform mat4 uVP; uniform float uP; void main() { gl_Position = uVP * vec4(p / uP, 1); }', E.HEAD + 'void main() {}');
    const none = gl.createTexture(), box = gl.createFramebuffer(), blank = gl.createTexture();
    const cube = (t, n) => { gl.bindTexture(gl.TEXTURE_CUBE_MAP, t); gl.texStorage2D(gl.TEXTURE_CUBE_MAP, 1, gl.DEPTH_COMPONENT24, n, n); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_CUBE_MAP, k, v)); return t; };
    cube(none, 1); gl.bindTexture(gl.TEXTURE_2D, blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    // the six ways to look, as the card counts them
    const SIDES = [[[1, 0, 0], [0, -1, 0]], [[-1, 0, 0], [0, -1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, -1]], [[0, 0, 1], [0, -1, 0]], [[0, 0, -1], [0, -1, 0]]];
    const look = (c, [f, u]) => { const r = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]], d = (a) => -(a[0] * c[0] + a[1] * c[1] + a[2] * c[2]); return new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, d(r), d(u), -d(f), 1]); };
    return (room, at, urls, pic) => {
      const slot = [null, null], own = new Map(); let gone = false; const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
      const far = (c, t) => {
        cube(t, N); gl.bindFramebuffer(gl.FRAMEBUFFER, box); gl.viewport(0, 0, N, N); gl.enable(gl.DEPTH_TEST); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
        const L = M.lens(Math.PI / 2, 1, NEAR, REACH); SIDES.forEach((q, i) => { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, t, 0); gl.clear(gl.DEPTH_BUFFER_BIT); room.shape(Z, M.mul(L, look(c, q))); });
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      };
      const hang = (i, im) => {
        if (gone || slot[i % 2] && slot[i % 2].i === i) return; const s = slot[i % 2]; if (s) { gl.deleteTexture(s.t); gl.deleteTexture(s.z); } const t = gl.createTexture(), z = gl.createTexture(), c = [at[i][1], at[i][2], -at[i][0]];
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
        far(c, z); slot[i % 2] = { i, t, z, c, w: im.width, k: 0 };
      };
      const need = (i) => { if (i < 0 || i >= urls.length || own.has(i)) return; own.set(i, 1); pic(urls[i]).then((im) => { own.set(i, im); }, () => own.set(i, null)); };
      return {
        // which two pictures count here, and how much of each; the next one is sent for in good time
        step(s, dt) {
          let i = 0; while (i < at.length - 2 && s >= at[i + 1][0]) i++; const t = at.length > 1 ? step(at[i][0], at[i + 1][0], s) : 0; need(i); if (own.get(i) !== 1) need(i + 1); if (t > 0.6 && own.get(i + 1) !== 1) need(i + 2); if (t < 0.4) need(i - 1);
          let put = 0; for (const j of [i, i + 1]) { const im = own.get(j); if (im && im !== 1 && !(slot[j % 2] && slot[j % 2].i === j) && !put) { hang(j, im); put = 1; } } for (const j of own.keys()) if (Math.abs(j - i) > 2 && own.get(j) !== 1) own.delete(j);
          const w = [0, 0]; for (const q of slot) if (q) { q.k = Math.min(1, q.k + dt * 1.8); w[q.i % 2] = q.i === i ? Math.max(0.03, 1 - t) : q.i === i + 1 ? Math.max(0.03, t) : 0; }
          const A = slot[0], B = slot[1]; return { uFoW: [A ? w[0] : 0, B ? w[1] : 0], uFoK: [A ? A.k : 0, B ? B.k : 0], uFoA: A ? A.c : [0, 0, 0], uFoB: B ? B.c : [0, 0, 0], uFoN: [A ? A.w : 1, B ? B.w : 1, N, NEAR], slots: slot, any: w[0] + w[1] > 0 };
        },
        ready: (s) => { let i = 0; while (i < at.length - 2 && s >= at[i + 1][0]) i++; return [i, i + 1].filter((j) => j < at.length).every((j) => slot[j % 2] && slot[j % 2].i === j && slot[j % 2].k === 1); },
        bind(f) { [0, 1].forEach((j) => { const q = f.slots[j]; bind(8 + j, q ? q.t : blank, gl.TEXTURE_2D); bind(10 + j, q ? q.z : none, gl.TEXTURE_CUBE_MAP); }); gl.activeTexture(gl.TEXTURE0); },
        drop() { gone = true; slot.forEach((q) => { if (q) { gl.deleteTexture(q.t); gl.deleteTexture(q.z); } }); slot[0] = slot[1] = null; own.clear(); },
      };
    };
  };
})();
