// LeoDO document scanner (Oficina Digital, phones): find the paper in the camera picture, straighten it,
// clean it up and put several pages into one PDF, all on the phone. Nothing is sent anywhere until the
// client uploads the finished PDF through the upload box it was opened from (public/js/app.js does the upload).
// No libraries: edge finding, perspective correction, shadow removal and the PDF writer are written here.
(() => {
  'use strict';
  const T = (es, en, de) => (window.ldT ? window.ldT(es, en, de) : es);
  const coarse = matchMedia('(pointer: coarse)').matches;
  const canDT = (() => { try { return !!new DataTransfer(); } catch (e) { return false; } })();
  // for checks in a desktop browser (the functions below are hoisted)
  window.LeoScan = { detect, warp, enhance, makePdf, homography };
  if (!coarse || !canDT || !window.HTMLCanvasElement) return;

  const MAX_PAGES = 20, LONG = 1700, Q = 0.82;
  const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* none */ } };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const btn = (cls, text, label) => { const b = el('button', cls, text); b.type = 'button'; if (label) b.setAttribute('aria-label', label); return b; };

  // ---------- finding the paper ----------
  // Paper is bright and has little colour; the table behind it usually is darker or more coloured.
  // Score each pixel, blur, split with Otsu's threshold, keep the bright region in the middle,
  // and take its four outermost points along the diagonals as the corners.
  function detect(img, w, h) {
    const n = w * h, s = new Float32Array(n);
    for (let i = 0, p = 0; i < n; i++, p += 4) {
      const r = img[p], g = img[p + 1], b = img[p + 2];
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      s[i] = 0.299 * r + 0.587 * g + 0.114 * b - 0.7 * (mx - mn);
    }
    const blur = (a) => { // two box passes, radius 2
      const t = new Float32Array(n);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0, c = 0; for (let k = -2; k <= 2; k++) { const xx = x + k; if (xx >= 0 && xx < w) { v += a[y * w + xx]; c++; } } t[y * w + x] = v / c; }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0, c = 0; for (let k = -2; k <= 2; k++) { const yy = y + k; if (yy >= 0 && yy < h) { v += t[yy * w + x]; c++; } } a[y * w + x] = v / c; }
    };
    blur(s);
    // Otsu
    const hist = new Uint32Array(256);
    for (let i = 0; i < n; i++) hist[Math.max(0, Math.min(255, s[i] | 0))]++;
    let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
    let sB = 0, wB = 0, best = 0, th = 128;
    for (let i = 0; i < 256; i++) {
      wB += hist[i]; if (!wB) continue; const wF = n - wB; if (!wF) break;
      sB += i * hist[i]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) * (mB - mF);
      if (v > best) { best = v; th = i; }
    }
    const mask = new Uint8Array(n); for (let i = 0; i < n; i++) mask[i] = s[i] > th ? 1 : 0;
    // connected bright regions; prefer the one under the middle of the picture, else the largest
    const lab = new Int32Array(n), stack = new Int32Array(n); let id = 0, pick = -1, pickArea = 0;
    const centre = ((h >> 1) * w) + (w >> 1);
    const areas = [0];
    for (let i = 0; i < n; i++) {
      if (!mask[i] || lab[i]) continue;
      id++; let sp = 0, area = 0; stack[sp++] = i; lab[i] = id;
      while (sp) {
        const j = stack[--sp]; area++;
        const x = j % w, y = (j / w) | 0;
        if (x > 0 && mask[j - 1] && !lab[j - 1]) { lab[j - 1] = id; stack[sp++] = j - 1; }
        if (x < w - 1 && mask[j + 1] && !lab[j + 1]) { lab[j + 1] = id; stack[sp++] = j + 1; }
        if (y > 0 && mask[j - w] && !lab[j - w]) { lab[j - w] = id; stack[sp++] = j - w; }
        if (y < h - 1 && mask[j + w] && !lab[j + w]) { lab[j + w] = id; stack[sp++] = j + w; }
      }
      areas.push(area);
      if (area > pickArea) { pickArea = area; pick = id; }
    }
    if (lab[centre] && areas[lab[centre]] > n * 0.12) { pick = lab[centre]; pickArea = areas[pick]; }
    if (pick < 0 || pickArea < n * 0.12 || pickArea > n * 0.93) return null;
    // corners: outermost points along the four diagonals
    let tl = [0, 0, Infinity], tr = [0, 0, -Infinity], br = [0, 0, -Infinity], bl = [0, 0, -Infinity];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (lab[y * w + x] !== pick) continue;
      if (x + y < tl[2]) tl = [x, y, x + y];
      if (x - y > tr[2]) tr = [x, y, x - y];
      if (x + y > br[2]) br = [x, y, x + y];
      if (y - x > bl[2]) bl = [x, y, y - x];
    }
    const q = [tl, tr, br, bl].map((p) => [(p[0] + 0.5) / w, (p[1] + 0.5) / h]);
    return sane(q) ? q : null;
  }
  const quadArea = (q) => { let a = 0; for (let i = 0; i < 4; i++) { const p = q[i], r = q[(i + 1) % 4]; a += p[0] * r[1] - r[0] * p[1]; } return Math.abs(a) / 2; };
  function sane(q) {
    if (quadArea(q) < 0.1) return false;
    for (let i = 0; i < 4; i++) { // convex, with no corner sharper than about 45°
      const a = q[(i + 3) % 4], b = q[i], c = q[(i + 1) % 4];
      const v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c[0] - b[0], c[1] - b[1]];
      const cos = (v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2) || 1);
      if (cos > 0.72 || cos < -0.72) return false;
    }
    return true;
  }
  const fullQuad = () => [[0.04, 0.04], [0.96, 0.04], [0.96, 0.96], [0.04, 0.96]];
  function detectCanvas(src) {
    const k = 220 / Math.max(src.width, src.height), w = Math.max(8, Math.round(src.width * k)), h = Math.max(8, Math.round(src.height * k));
    const c = el('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(src, 0, 0, w, h);
    return detect(x.getImageData(0, 0, w, h).data, w, h);
  }

  // ---------- straightening ----------
  // The homography that takes the output rectangle to the four corners in the photo.
  function homography(from, to) {
    const A = [], B = [];
    for (let i = 0; i < 4; i++) {
      const [x, y] = from[i], [u, v] = to[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); B.push(v);
    }
    for (let c = 0; c < 8; c++) { // Gaussian elimination
      let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]]; [B[c], B[p]] = [B[p], B[c]];
      for (let r = 0; r < 8; r++) { if (r === c) continue; const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; B[r] -= f * B[c]; }
    }
    return B.map((b, i) => b / A[i][i]).concat(1);
  }
  function warp(src, quadN) {
    const W = src.width, H = src.height, q = quadN.map((p) => [p[0] * W, p[1] * H]);
    const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    let ow = Math.max(d(q[0], q[1]), d(q[3], q[2])), oh = Math.max(d(q[0], q[3]), d(q[1], q[2]));
    // A photo cannot tell the paper's true shape exactly: close to A4 or Letter, take that shape
    const r = Math.max(ow, oh) / Math.min(ow, oh);
    for (const std of [Math.SQRT2, 11 / 8.5]) if (Math.abs(r - std) / std < 0.06) { if (oh >= ow) oh = ow * std; else ow = oh * std; break; }
    const k = Math.min(1, LONG / Math.max(ow, oh)); ow = Math.max(16, Math.round(ow * k)); oh = Math.max(16, Math.round(oh * k));
    // a hair inside the found edges, so no table shows along the border
    const e = Math.round(Math.max(ow, oh) * 0.007);
    const m = homography([[-e, -e], [ow + e, -e], [ow + e, oh + e], [-e, oh + e]], q);
    const sctx = src.getContext('2d', { willReadFrequently: true }), sd = sctx.getImageData(0, 0, W, H).data;
    const out = el('canvas'); out.width = ow; out.height = oh;
    const octx = out.getContext('2d'), od = octx.createImageData(ow, oh), o = od.data;
    for (let y = 0, p = 0; y < oh; y++) {
      for (let x = 0; x < ow; x++, p += 4) {
        const z = m[6] * x + m[7] * y + 1, sx = (m[0] * x + m[1] * y + m[2]) / z, sy = (m[3] * x + m[4] * y + m[5]) / z;
        const x0 = Math.max(0, Math.min(W - 2, sx | 0)), y0 = Math.max(0, Math.min(H - 2, sy | 0)), fx = Math.min(1, Math.max(0, sx - x0)), fy = Math.min(1, Math.max(0, sy - y0));
        const i00 = (y0 * W + x0) * 4, i10 = i00 + 4, i01 = i00 + W * 4, i11 = i01 + 4;
        for (let c = 0; c < 3; c++) {
          const top = sd[i00 + c] + (sd[i10 + c] - sd[i00 + c]) * fx, bot = sd[i01 + c] + (sd[i11 + c] - sd[i01 + c]) * fx;
          o[p + c] = top + (bot - top) * fy;
        }
        o[p + 3] = 255;
      }
    }
    octx.putImageData(od, 0, 0);
    return out;
  }

  // ---------- cleaning up ----------
  // "Documento": estimate the paper's own light (text removed by taking the brightest nearby pixels,
  // then smoothed), divide by it to lift shadows, and whiten the paper. "B/N": the same in grey, firmer.
  function enhance(src, mode) {
    const w = src.width, h = src.height, out = el('canvas'); out.width = w; out.height = h;
    const ctx = out.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(src, 0, 0);
    if (mode === 'orig') return out;
    const sw = Math.max(4, Math.round(w / 24)), sh = Math.max(4, Math.round(h / 24));
    const sm = el('canvas'); sm.width = sw; sm.height = sh; const sx = sm.getContext('2d', { willReadFrequently: true });
    sx.drawImage(src, 0, 0, sw, sh);
    const s = sx.getImageData(0, 0, sw, sh), a = s.data, t = new Uint8ClampedArray(a);
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { // brightest within 2 cells: the paper, not the ink
      for (let c = 0; c < 3; c++) {
        let m = 0;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < sw && yy < sh) m = Math.max(m, a[(yy * sw + xx) * 4 + c]); }
        t[(y * sw + x) * 4 + c] = m;
      }
    }
    s.data.set(t); sx.putImageData(s, 0, 0);
    const bg = el('canvas'); bg.width = w; bg.height = h; const bx = bg.getContext('2d', { willReadFrequently: true });
    bx.imageSmoothingEnabled = true; bx.imageSmoothingQuality = 'high'; bx.drawImage(sm, 0, 0, w, h);
    const B = bx.getImageData(0, 0, w, h).data, img = ctx.getImageData(0, 0, w, h), P = img.data;
    const bw = mode === 'bw';
    for (let i = 0; i < P.length; i += 4) {
      let r = Math.min(255, (P[i] / Math.max(40, B[i])) * 255), g = Math.min(255, (P[i + 1] / Math.max(40, B[i + 1])) * 255), b = Math.min(255, (P[i + 2] / Math.max(40, B[i + 2])) * 255);
      if (bw) { const l = 0.299 * r + 0.587 * g + 0.114 * b; const v = l > 200 ? 255 : Math.max(0, (l - 60) * 1.6); r = g = b = v; }
      else { // a gentle curve: paper to white, ink a little darker
        const f = (v) => (v > 235 ? 255 : Math.max(0, Math.pow(v / 255, 1.25) * 262));
        r = f(r); g = f(g); b = f(b);
      }
      P[i] = r; P[i + 1] = g; P[i + 2] = b;
    }
    ctx.putImageData(img, 0, 0);
    return out;
  }
  function rotate(src, turns) {
    turns = ((turns % 4) + 4) % 4; if (!turns) return src;
    const out = el('canvas'); out.width = turns % 2 ? src.height : src.width; out.height = turns % 2 ? src.width : src.height;
    const c = out.getContext('2d'); c.translate(out.width / 2, out.height / 2); c.rotate(turns * Math.PI / 2); c.drawImage(src, -src.width / 2, -src.height / 2);
    return out;
  }
  const toJpeg = (canvas) => new Promise((ok) => canvas.toBlob((b) => b.arrayBuffer().then((x) => ok(new Uint8Array(x))), 'image/jpeg', Q));
  function thumb(canvas) {
    const k = 160 / Math.max(canvas.width, canvas.height), t = el('canvas');
    t.width = Math.round(canvas.width * k); t.height = Math.round(canvas.height * k); t.getContext('2d').drawImage(canvas, 0, 0, t.width, t.height);
    return t.toDataURL('image/jpeg', 0.7);
  }

  // ---------- the PDF: one JPEG per page, each page A4 wide ----------
  function makePdf(pages) {
    const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
    const push = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
    const n = pages.length, total = 3 + 3 * n;
    push('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n');
    const obj = (i, body) => { offs[i] = len; push(`${i} 0 obj\n${body}\nendobj\n`); };
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, `<< /Type /Pages /Count ${n} /Kids [${pages.map((_, i) => `${3 + 3 * i} 0 R`).join(' ')}] >>`);
    pages.forEach((p, i) => {
      const pg = 3 + 3 * i, ct = pg + 1, im = pg + 2;
      const pw = 595.28, ph = +(pw * p.h / p.w).toFixed(2);
      obj(pg, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${ct} 0 R >>`);
      const cs = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
      obj(ct, `<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
      offs[im] = len;
      push(`${im} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>\nstream\n`);
      push(p.jpg); push('\nendstream\nendobj\n');
    });
    const xref = len;
    let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
    for (let i = 1; i < total; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
    push(x + `trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(parts, { type: 'application/pdf' });
  }

  // ---------- the scanner screen ----------
  function open(form) {
    const input = form.querySelector('input[type=file]'), max = Number(form.dataset.max || 15) * 1024 * 1024;
    const where = form.closest('.md-need, .req, .leo-now, li, .panel');
    const what = where && where.querySelector('h3, .md-t strong, strong');
    const baseName = ((what && what.textContent) || T('Documento', 'Document', 'Dokument')).replace(/[—–].*$/, '').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) || 'Documento';
    const pages = []; let camFailed = false, stream = null, timer = 0, smooth = null, still = 0, auto = true, busy = false, lastFocus = document.activeElement;

    const box = el('div', 'scan'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', T('Escanear documento', 'Scan document', 'Dokument scannen'));
    const say = el('p', 'scan-say'); say.setAttribute('aria-live', 'polite');
    const close = btn('scan-x', '✕', T('Cerrar el escáner', 'Close the scanner', 'Scanner schließen'));
    const top = el('div', 'scan-top'); top.append(close, say);
    const stage = el('div', 'scan-stage');
    const bar = el('div', 'scan-bar');
    box.append(top, stage, bar);
    document.body.append(box); document.documentElement.classList.add('scan-open');
    close.focus();

    const stop = () => { clearInterval(timer); timer = 0; if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; } };
    const quit = () => {
      if (pages.length && !window.confirm(T('¿Cerrar sin subir las páginas escaneadas?', 'Close without uploading the scanned pages?', 'Ohne Hochladen der gescannten Seiten schließen?'))) return;
      stop(); box.remove(); document.documentElement.classList.remove('scan-open'); if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    close.addEventListener('click', quit);
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape') quit(); });
    const strip = () => {
      const s = el('div', 'scan-strip');
      pages.forEach((p, i) => { const im = el('img'); im.src = p.thumb; im.alt = T('Página ', 'Page ', 'Seite ') + (i + 1); s.append(im); });
      return s;
    };

    // 1. camera
    async function camera() {
      stage.textContent = ''; bar.textContent = ''; smooth = null; still = 0;
      const video = el('video', 'scan-video'); video.playsInline = true; video.muted = true; video.setAttribute('playsinline', '');
      const over = el('canvas', 'scan-over');
      const ring = el('span', 'scan-ring'); ring.hidden = true;
      stage.append(video, over, ring);
      const shutter = btn('scan-shutter', '', T('Tomar la foto', 'Take the photo', 'Foto aufnehmen'));
      const autoB = btn('scan-chip' + (auto ? ' on' : ''), auto ? T('Auto ✓', 'Auto ✓', 'Auto ✓') : T('Auto', 'Auto', 'Auto'), T('Foto automática', 'Automatic photo', 'Automatisches Foto'));
      autoB.setAttribute('aria-pressed', String(auto));
      autoB.addEventListener('click', () => { auto = !auto; autoB.classList.toggle('on', auto); autoB.textContent = auto ? 'Auto ✓' : 'Auto'; autoB.setAttribute('aria-pressed', String(auto)); still = 0; });
      const done = btn('scan-chip scan-done', pages.length ? T('Listo', 'Done', 'Fertig') + ' (' + pages.length + ')' : T('Elegir foto', 'Pick a photo', 'Foto wählen'));
      const left = el('div', 'scan-left'); left.append(autoB);
      const right = el('div', 'scan-right'); if (pages.length) right.append(strip()); right.append(done);
      bar.append(left, shutter, right);
      done.addEventListener('click', () => { if (camFailed) picker(); else if (pages.length) { stop(); review(); } else picker(); });
      say.textContent = T('Ponga el papel sobre una mesa, con buena luz. Lo busco yo.', 'Lay the paper on a table, in good light. I will find it.', 'Legen Sie das Papier auf einen Tisch, bei gutem Licht. Ich finde es.');
      try {
        stream = stream || await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
      } catch (e) {
        stop(); say.textContent = T('No pude abrir la cámara. Tome la foto con la cámara del teléfono.', 'I could not open the camera. Take the photo with the phone camera.', 'Ich konnte die Kamera nicht öffnen. Machen Sie das Foto mit der Handykamera.');
        camFailed = true; shutter.remove(); autoB.remove(); done.textContent = T('Tomar foto', 'Take photo', 'Foto aufnehmen');
        if (pages.length) { const fin = btn('scan-chip', T('Listo', 'Done', 'Fertig') + ' (' + pages.length + ')'); fin.addEventListener('click', review); left.append(fin); }
        return;
      }
      video.srcObject = stream; await video.play().catch(() => {});
      const small = el('canvas'), sctx = small.getContext('2d', { willReadFrequently: true });
      const fit = () => { // where the picture sits inside the stage (object-fit: contain)
        const r = stage.getBoundingClientRect(), vw = video.videoWidth || 1, vh = video.videoHeight || 1, k = Math.min(r.width / vw, r.height / vh);
        return { x: (r.width - vw * k) / 2, y: (r.height - vh * k) / 2, w: vw * k, h: vh * k, sw: r.width, sh: r.height };
      };
      const draw = (q) => {
        const f = fit(), dpr = devicePixelRatio || 1; over.width = f.sw * dpr; over.height = f.sh * dpr;
        const c = over.getContext('2d'); c.scale(dpr, dpr); c.clearRect(0, 0, f.sw, f.sh);
        if (!q) return;
        c.beginPath(); q.forEach((p, i) => { const X = f.x + p[0] * f.w, Y = f.y + p[1] * f.h; if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }); c.closePath();
        c.fillStyle = 'rgba(29, 79, 143, 0.22)'; c.fill(); c.lineWidth = 3; c.strokeStyle = still > 4 ? '#f3c96a' : '#ffffff'; c.stroke();
      };
      const snap = async () => {
        if (busy || !video.videoWidth) return; busy = true; buzz(30);
        const full = el('canvas'); full.width = video.videoWidth; full.height = video.videoHeight; full.getContext('2d').drawImage(video, 0, 0);
        const q = detectCanvas(full) || smooth || fullQuad();
        clearInterval(timer); timer = 0; busy = false;
        adjust(full, q);
      };
      shutter.addEventListener('click', snap);
      timer = setInterval(() => {
        if (!video.videoWidth || busy) return;
        const k = 220 / Math.max(video.videoWidth, video.videoHeight); small.width = Math.round(video.videoWidth * k); small.height = Math.round(video.videoHeight * k);
        sctx.drawImage(video, 0, 0, small.width, small.height);
        const q = detect(sctx.getImageData(0, 0, small.width, small.height).data, small.width, small.height);
        if (!q) { smooth = null; still = 0; ring.hidden = true; draw(null); say.textContent = T('Buscando el papel…', 'Looking for the paper…', 'Ich suche das Papier…'); return; }
        const moved = smooth ? Math.max(...q.map((p, i) => Math.hypot(p[0] - smooth[i][0], p[1] - smooth[i][1]))) : 1;
        smooth = smooth ? smooth.map((p, i) => [p[0] * 0.6 + q[i][0] * 0.4, p[1] * 0.6 + q[i][1] * 0.4]) : q;
        still = moved < 0.02 ? still + 1 : 0;
        draw(smooth);
        if (auto && still >= 3) { ring.hidden = false; ring.classList.toggle('go', true); say.textContent = T('¡Quieto! Tomando la foto…', 'Hold still! Taking the photo…', 'Stillhalten! Foto wird aufgenommen…'); }
        else { ring.hidden = true; say.textContent = T('Lo veo. ', 'I see it. ', 'Ich sehe es. ') + (auto ? T('Mantenga el teléfono quieto.', 'Hold the phone still.', 'Halten Sie das Handy still.') : T('Toque el botón para tomar la foto.', 'Tap the button to take the photo.', 'Tippen Sie auf den Knopf für das Foto.')); }
        if (auto && still >= 9) snap();
      }, 130);
    }

    // fallback: the phone's own camera or gallery
    function picker() {
      const f = el('input'); f.type = 'file'; f.accept = 'image/*'; f.setAttribute('capture', 'environment');
      f.addEventListener('change', () => {
        const file = f.files[0]; if (!file) return;
        const rd = new FileReader();
        rd.onload = () => {
          const im = new Image();
          im.onload = () => {
            const k = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight)), c = el('canvas');
            c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
            stop(); adjust(c, detectCanvas(c) || fullQuad());
          };
          im.onerror = () => { say.textContent = T('No pude leer esa foto. Pruebe con otra.', 'I could not read that photo. Try another one.', 'Ich konnte das Foto nicht lesen. Versuchen Sie ein anderes.'); };
          im.src = rd.result;
        };
        rd.readAsDataURL(file);
      });
      f.click();
    }

    // 2. corners: drag them onto the paper's corners, with a magnifier under the finger
    function adjust(src, quad) {
      stop(); stage.textContent = ''; bar.textContent = '';
      say.textContent = T('Mueva los puntos a las esquinas del papel.', 'Move the dots onto the corners of the paper.', 'Ziehen Sie die Punkte auf die Ecken des Papiers.');
      const cv = el('canvas', 'scan-adjust'); stage.append(cv);
      let q = quad.map((p) => p.slice()), drag = -1, at = null;
      const geo = () => { const r = stage.getBoundingClientRect(), k = Math.min(r.width / src.width, r.height / src.height) * 0.94; return { k, x: (r.width - src.width * k) / 2, y: (r.height - src.height * k) / 2, w: r.width, h: r.height }; };
      const paint = () => {
        const g = geo(), dpr = devicePixelRatio || 1; cv.width = g.w * dpr; cv.height = g.h * dpr;
        const c = cv.getContext('2d'); c.scale(dpr, dpr); c.clearRect(0, 0, g.w, g.h);
        c.drawImage(src, g.x, g.y, src.width * g.k, src.height * g.k);
        const P = q.map((p) => [g.x + p[0] * src.width * g.k, g.y + p[1] * src.height * g.k]);
        c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath();
        c.fillStyle = 'rgba(29, 79, 143, 0.18)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#f3c96a'; c.stroke();
        P.forEach((p, i) => { c.beginPath(); c.arc(p[0], p[1], i === drag ? 15 : 12, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.9)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1d4f8f'; c.stroke(); });
        if (drag >= 0 && at) { // magnifier above the finger
          const R = 52, cx = Math.min(g.w - R - 4, Math.max(R + 4, at[0])), cy = Math.max(R + 4, at[1] - 95);
          const sx = q[drag][0] * src.width, sy = q[drag][1] * src.height;
          c.save(); c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.clip();
          c.fillStyle = '#000'; c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
          c.drawImage(src, sx - R / (g.k * 2.4), sy - R / (g.k * 2.4), (2 * R) / (g.k * 2.4), (2 * R) / (g.k * 2.4), cx - R, cy - R, 2 * R, 2 * R);
          c.restore(); c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
          c.beginPath(); c.moveTo(cx - 9, cy); c.lineTo(cx + 9, cy); c.moveTo(cx, cy - 9); c.lineTo(cx, cy + 9); c.strokeStyle = '#d21f3c'; c.lineWidth = 2; c.stroke();
        }
      };
      const local = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      cv.addEventListener('pointerdown', (e) => {
        const g = geo(), p = local(e); let best = 1e9;
        q.forEach((c, i) => { const d = Math.hypot(g.x + c[0] * src.width * g.k - p[0], g.y + c[1] * src.height * g.k - p[1]); if (d < best) { best = d; drag = i; } });
        if (best > 70) { drag = -1; return; }
        cv.setPointerCapture(e.pointerId); at = p; buzz(10); paint(); e.preventDefault();
      });
      cv.addEventListener('pointermove', (e) => {
        if (drag < 0) return; const g = geo(), p = local(e); at = p;
        q[drag] = [Math.min(1, Math.max(0, (p[0] - g.x) / (src.width * g.k))), Math.min(1, Math.max(0, (p[1] - g.y) / (src.height * g.k)))];
        paint(); e.preventDefault();
      });
      const up = () => { drag = -1; at = null; paint(); };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      addEventListener('resize', paint, { once: true });
      const again = btn('scan-chip', T('Repetir', 'Retake', 'Wiederholen'));
      const whole = btn('scan-chip', T('Toda la foto', 'Whole photo', 'Ganzes Foto'));
      const next = btn('btn scan-go', T('Recortar', 'Crop', 'Zuschneiden') + ' ✓');
      again.addEventListener('click', () => camera());
      whole.addEventListener('click', () => { q = [[0, 0], [1, 0], [1, 1], [0, 1]]; paint(); });
      next.addEventListener('click', () => {
        if (!sane(q)) { say.textContent = T('Las esquinas se cruzan. Póngalas en las 4 esquinas del papel.', 'The corners cross. Put them on the paper’s 4 corners.', 'Die Ecken überkreuzen sich. Setzen Sie sie auf die 4 Ecken des Papiers.'); return; }
        say.textContent = T('Enderezando…', 'Straightening…', 'Wird begradigt…');
        setTimeout(() => preview(warp(src, q), src, q), 30);
      });
      const l = el('div', 'scan-left'); l.append(again);
      const r = el('div', 'scan-right'); r.append(whole, next);
      bar.append(l, r);
      requestAnimationFrame(paint);
    }

    // 3. look: Documento / B y N / Original, and turn
    function preview(flat, src, q) {
      stage.textContent = ''; bar.textContent = '';
      let mode = 'doc', turns = 0, shown = null;
      const img = el('canvas', 'scan-result'); stage.append(img);
      const render = () => { shown = rotate(enhance(flat, mode), turns); img.width = shown.width; img.height = shown.height; img.getContext('2d').drawImage(shown, 0, 0); };
      const modes = el('div', 'scan-modes'); modes.setAttribute('role', 'group'); modes.setAttribute('aria-label', T('Aspecto', 'Look', 'Aussehen'));
      [['doc', T('Documento', 'Document', 'Dokument')], ['bw', T('Blanco y negro', 'Black & white', 'Schwarzweiß')], ['orig', T('Original', 'Original', 'Original')]].forEach(([m, label]) => {
        const b = btn('scan-chip' + (m === mode ? ' on' : ''), label); b.setAttribute('aria-pressed', String(m === mode));
        b.addEventListener('click', () => { mode = m; modes.querySelectorAll('button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); }); render(); });
        modes.append(b);
      });
      const turn = btn('scan-chip', '↻', T('Girar la página', 'Turn the page', 'Seite drehen'));
      turn.addEventListener('click', () => { turns++; render(); });
      modes.append(turn);
      stage.append(modes);
      const back = btn('scan-chip', T('Corregir esquinas', 'Fix corners', 'Ecken korrigieren'));
      back.addEventListener('click', () => adjust(src, q));
      const keep = btn('btn scan-go', T('Guardar página', 'Keep page', 'Seite behalten') + ' ✓');
      keep.addEventListener('click', async () => {
        keep.disabled = true; say.textContent = T('Guardando la página…', 'Saving the page…', 'Seite wird gespeichert…');
        const jpg = await toJpeg(shown);
        pages.push({ jpg, w: shown.width, h: shown.height, thumb: thumb(shown) });
        buzz([15, 40, 15]);
        if (pages.length >= MAX_PAGES) return review();
        more();
      });
      const l = el('div', 'scan-left'); l.append(back);
      const r = el('div', 'scan-right'); r.append(keep);
      bar.append(l, r);
      say.textContent = T('Así se verá. Elija el aspecto o gírela si hace falta.', 'This is how it will look. Choose the look or turn it if needed.', 'So wird es aussehen. Wählen Sie das Aussehen oder drehen Sie die Seite.');
      setTimeout(render, 20);
    }

    // after a page: another one, or finish
    function more() {
      stage.textContent = ''; bar.textContent = '';
      const card = el('div', 'scan-more');
      card.append(el('p', 'scan-more-t', pages.length === 1 ? T('1 página lista.', '1 page ready.', '1 Seite fertig.') : pages.length + T(' páginas listas.', ' pages ready.', ' Seiten fertig.')), strip());
      card.append(el('p', 'scan-more-q', T('¿El documento tiene otra página? Escanéela ahora: todas van juntas en un solo PDF.', 'Does the document have another page? Scan it now: they all go together in one PDF.', 'Hat das Dokument noch eine Seite? Scannen Sie sie jetzt: Alle kommen zusammen in ein PDF.')));
      const add = btn('btn scan-go', '➕ ' + T('Escanear otra página', 'Scan another page', 'Weitere Seite scannen'));
      const fin = btn('btn btn-ghost scan-fin', T('Terminar y revisar', 'Finish and review', 'Fertig und prüfen'));
      add.addEventListener('click', () => camera());
      fin.addEventListener('click', review);
      card.append(add, fin); stage.append(card); add.focus();
      say.textContent = '';
    }

    // 4. review: order, remove, upload as one PDF
    function review() {
      stop(); stage.textContent = ''; bar.textContent = '';
      say.textContent = T('Revise las páginas. Puede cambiar el orden o quitar una.', 'Check the pages. You can change the order or remove one.', 'Prüfen Sie die Seiten. Sie können die Reihenfolge ändern oder eine entfernen.');
      const list = el('ol', 'scan-pages');
      const draw = () => {
        list.textContent = '';
        pages.forEach((p, i) => {
          const li = el('li', 'scan-page'); const im = el('img'); im.src = p.thumb; im.alt = T('Página ', 'Page ', 'Seite ') + (i + 1);
          const n = el('span', 'scan-page-n', String(i + 1));
          const acts = el('span', 'scan-page-acts');
          const upB = btn('scan-mini', '↑', T('Subir de lugar la página ', 'Move up page ', 'Seite nach oben: ') + (i + 1)); upB.disabled = i === 0;
          const dnB = btn('scan-mini', '↓', T('Bajar de lugar la página ', 'Move down page ', 'Seite nach unten: ') + (i + 1)); dnB.disabled = i === pages.length - 1;
          const rmB = btn('scan-mini scan-rm', '🗑', T('Quitar la página ', 'Remove page ', 'Seite entfernen: ') + (i + 1));
          upB.addEventListener('click', () => { [pages[i - 1], pages[i]] = [pages[i], pages[i - 1]]; draw(); });
          dnB.addEventListener('click', () => { [pages[i + 1], pages[i]] = [pages[i], pages[i + 1]]; draw(); });
          rmB.addEventListener('click', () => { pages.splice(i, 1); if (!pages.length) return camera(); draw(); });
          acts.append(upB, dnB, rmB); li.append(n, im, acts); list.append(li);
        });
        send.textContent = '⬆ ' + T('Subir PDF', 'Upload PDF', 'PDF hochladen') + ' · ' + pages.length + ' ' + (pages.length === 1 ? T('página', 'page', 'Seite') : T('páginas', 'pages', 'Seiten'));
      };
      const add = btn('scan-chip', '➕ ' + T('Otra página', 'Another page', 'Weitere Seite'));
      add.disabled = pages.length >= MAX_PAGES;
      add.addEventListener('click', () => camera());
      const send = btn('btn scan-go', '');
      send.addEventListener('click', () => {
        const pdf = makePdf(pages);
        if (pdf.size > max) { say.textContent = T('El PDF pasa del tamaño permitido. Quite algunas páginas y súbalas en un segundo PDF.', 'The PDF is over the size limit. Remove some pages and upload them in a second PDF.', 'Das PDF ist zu groß. Entfernen Sie einige Seiten und laden Sie sie in einem zweiten PDF hoch.'); return; }
        const file = new File([pdf], baseName + ' - ' + T('escaneado', 'scanned', 'gescannt') + '.pdf', { type: 'application/pdf' });
        const dt = new DataTransfer(); dt.items.add(file); input.files = dt.files;
        pages.length = 0; stop(); box.remove(); document.documentElement.classList.remove('scan-open');
        const d = form.closest('details'); if (d) d.open = true;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
      stage.append(list);
      const l = el('div', 'scan-left'); l.append(add);
      const r = el('div', 'scan-right'); r.append(send);
      bar.append(l, r);
      draw(); send.focus();
    }

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) camera(); else picker();
  }

  // A "Scan" button under every upload box on a phone
  document.querySelectorAll('form[data-drop]').forEach((form) => {
    const input = form.querySelector('input[type=file]');
    if (!input || form.querySelector('.scan-open-btn') || !/(\.pdf|application\/pdf)/i.test(input.accept || '.pdf')) return;
    const wrap = el('p', 'scan-entry');
    const b = btn('btn btn-ghost scan-open-btn', '📄 ' + T('Escanear con la cámara', 'Scan with the camera', 'Mit der Kamera scannen'));
    const hint = el('small', 'scan-entry-hint', T('Encuentra el papel, lo endereza y junta varias páginas en un solo PDF.', 'Finds the paper, straightens it and puts several pages into one PDF.', 'Findet das Papier, begradigt es und fügt mehrere Seiten zu einem PDF zusammen.'));
    b.addEventListener('click', () => open(form));
    wrap.append(b, hint);
    const zone = form.querySelector('.drop-zone');
    (zone || input).after(wrap);
  });

})();
