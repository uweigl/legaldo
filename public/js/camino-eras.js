// The nine eras of the 3D walk: the hours of each (light along the street, in metres walked) and the papers one can read
// in it, written with the page's own type (flat = signs, screens and covers, which do not curl; lit = shines by itself). Where things stand comes with each era's shapes (scripts/camino/<id>.py).
(function () {
  'use strict';
  const F = '"Libre Caslon Text", Georgia, serif', S = '"Public Sans", Arial, sans-serif', T = '"Courier New", Courier, monospace';
  // ---------- hours ----------
  const NIGHT = { pic: 'noche', sky: [0.040, 0.057, 0.100], ground: [0.018, 0.020, 0.028], sun: [0.24, 0.31, 0.46], lamp: 1, warm: 1, lampC: [1.75, 0.98, 0.42], fogC: [0.012, 0.018, 0.036], fog: 0.00022, dawn: 0, zenith: [0.004, 0.008, 0.024], horizon: [0.020, 0.034, 0.070], night: 1, cloud: 0, cloudC: [0, 0, 0], disc: 0, hillH: 1, hillK: 0, hillC: [0, 0, 0], deep: [0.01, 0.04, 0.05], self: 1, glow: 0, leo: [0.30, 0.25, 0.22], leoK: 0.22 };
  const DAWN = { ...NIGHT, pic: 'alba', sky: [0.50, 0.44, 0.52], ground: [0.22, 0.17, 0.16], sun: [0.10, 0.10, 0.14], lamp: 0.15, warm: 0.25, fogC: [0.42, 0.27, 0.24], fog: 0.00030, dawn: 1, zenith: [0.075, 0.125, 0.29], horizon: [0.52, 0.36, 0.36], night: 0, leoK: 0 };
  const DAY = { ...NIGHT, pic: 'dia', sky: [0.62, 0.78, 1.0], ground: [0.30, 0.26, 0.20], sun: [2.1, 1.88, 1.58], lamp: 0, warm: 0.35, fogC: [0.52, 0.66, 0.80], fog: 0.00004, dawn: 0, zenith: [0.10, 0.27, 0.62], horizon: [0.52, 0.68, 0.82], night: 0, cloud: 0.55, cloudC: [0.55, 0.42, 0.34], disc: 0.8, hillK: 1, hillC: [0.05, 0.12, 0.13], deep: [0.012, 0.13, 0.16], leoK: 0 };
  const GREY = { ...DAY, pic: 'gris', sky: [0.60, 0.68, 0.80], ground: [0.26, 0.24, 0.22], sun: [0.95, 0.90, 0.85], fogC: [0.52, 0.56, 0.60], fog: 0.00016, zenith: [0.24, 0.31, 0.42], horizon: [0.56, 0.60, 0.65], cloud: 0.9, cloudC: [0.34, 0.33, 0.34], disc: 0 };
  const MORNING = { ...DAY, pic: 'manana', sky: [0.52, 0.58, 0.74], ground: [0.27, 0.21, 0.16], sun: [2.15, 1.60, 1.08], fogC: [0.66, 0.56, 0.48], fog: 0.00010, dawn: 0.30, zenith: [0.13, 0.27, 0.52], horizon: [0.74, 0.62, 0.52], cloudC: [0.55, 0.36, 0.24], disc: 1 };
  const DUSK = { ...NIGHT, pic: 'tarde', sky: [0.24, 0.23, 0.40], ground: [0.10, 0.075, 0.08], sun: [0.05, 0.05, 0.08], lamp: 0.7, warm: 0.9, fogC: [0.20, 0.13, 0.17], fog: 0.00012, dawn: 0.62, zenith: [0.030, 0.055, 0.17], horizon: [0.26, 0.17, 0.25], night: 0.25, leoK: 0.1 };
  const INSIDE = { ...DAY, lampC: [1.75, 1.2, 0.66], sky: [1.25, 1.2, 1.08], ground: [0.16, 0.13, 0.10], sun: [3.0, 2.5, 1.8], warm: 1.0, fogC: [0.16, 0.13, 0.10], fog: 0.00006, leo: [0.30, 0.27, 0.23], leoK: 0.65 };

  // the photographed skies (scripts/camino/cielo.py): where the sun stands in each, its colour low over the land and high up
  window.CaminoCielos = {
    noche: { at: 0.599, low: [2.60, 2.43, 2.13], high: [0.61, 0.63, 0.66] },
    alba: { at: 0.602, low: [3.85, 2.57, 1.16], high: [0.80, 0.87, 0.96] },
    dia: { at: 0.594, low: [1.16, 1.08, 0.91], high: [1.33, 1.26, 1.14] },
    claro: { at: 0.601, low: [1.58, 1.13, 0.79], high: [0.53, 0.59, 0.68] },
    gris: { at: 0.589, low: [0.60, 0.59, 0.57], high: [0.90, 0.93, 0.97] },
    manana: { at: 0.637, low: [2.66, 2.80, 2.32], high: [0.59, 0.59, 0.63] },
    tarde: { at: 0.590, low: [1.22, 0.81, 0.62], high: [0.61, 0.73, 0.83] },
  };
  // ---------- papers ----------
  const page = (w, h, bg, seed, stains) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, w, h); let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < (stains === undefined ? 34 : stains); i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1), a = 0.05 * rnd(); g.addColorStop(0, 'rgba(120,80,30,' + a + ')'); g.addColorStop(1, 'rgba(120,80,30,0)'); x.save(); x.translate(rnd() * w, rnd() * h); x.scale(60 + rnd() * 200, 40 + rnd() * 160); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); }
    x.fillStyle = '#33200f'; x.textAlign = 'center';
    const o = { c, x, rnd, w, h,
      text(t, y, px, font, col, at) { x.fillStyle = col || '#33200f'; x.font = font.replace('#', px + 'px'); x.fillText(t, at === undefined ? w / 2 : at, y, w * 0.9); return o; },
      // lines of handwriting (or of print, when even)
      lines(x0, x1, y0, y1, gap, even, col) { x.strokeStyle = col || 'rgba(58,38,18,.72)'; x.lineWidth = even ? gap * 0.26 : 3; for (let y = y0; y < y1; y += gap) { x.beginPath(); let a = x0; const e = x1 - (rnd() < 0.2 ? (x1 - x0) * 0.4 * rnd() : 0); x.moveTo(a, y); while (a < e) { a += even ? 14 + rnd() * 30 : 9; x.lineTo(Math.min(a, e), y + (even ? 0 : (rnd() - 0.5) * 7)); if (even || rnd() < 0.16) { a += even ? 8 : 13; x.moveTo(a, y); } } x.stroke(); } return o; },
      rule(y, half, k) { x.fillStyle = '#33200f'; x.fillRect(w / 2 - half, y, half * 2, k || 3); return o; },
      seal(cx, cy, r2, col) { x.strokeStyle = col; x.lineWidth = r2 * 0.09; x.beginPath(); x.arc(cx, cy, r2, 0, 7); x.stroke(); x.beginPath(); x.arc(cx, cy, r2 * 0.72, 0, 7); x.stroke(); x.fillStyle = col; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = r2 * (i % 2 ? 0.2 : 0.46); x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.fill(); return o; } };
    return o;
  };
  const B = '700 # ' + F, I = 'italic # ' + F, R = '# ' + F, SB = '700 # ' + S, SN = '# ' + S, TY = '700 # ' + T;
  const book = (a, b, sub, bg) => { const o = page(420, 600, bg || '#efe2c2', 23); o.text(a, 210, 56, B); if (b) o.text(b, 276, 56, B); if (sub) o.text(sub, 340, 32, I); return o.rule(372, 50).c; };
  const print = (seed, bg) => page(420, 600, bg || '#efe2c2', seed).lines(40, 380, 70, 560, 24, true).c;
  // a ballot, wherever one votes
  const voto = () => { const o = page(300, 410, '#f2e7cb', 41, 8).text('VOTO', 90, 58, B).rule(112, 40); o.x.strokeStyle = '#33200f'; o.x.lineWidth = 5; [180, 260, 340].forEach((y, i) => { o.x.strokeRect(50, y - 28, 40, 40); if (i === 1) { o.x.beginPath(); o.x.moveTo(54, y - 24); o.x.lineTo(86, y + 8); o.x.moveTo(86, y - 24); o.x.lineTo(54, y + 8); o.x.stroke(); } o.x.fillRect(112, y - 14, 130, 9); }); return o.c; };

  window.CaminoEras = {
    // the entrance hall: the doors and what is seen through them come from camino.js
    vestibulo: { mirror: 0.9, haze: 0.03, beams: [[0.35, 5, -1.5, 1.5, 5.8], [-0.35, 5, -5.7, 1.5, 5.8], [0.35, 5, -9.9, 1.5, 5.8], [-0.35, 5, -14.1, 1.5, 5.8], [0.35, 5, -18.3, 1.5, 5.8], [-0.35, 5, -22.5, 1.5, 5.8], [0.35, 5, -26.7, 1.5, 5.8], [-0.35, 5, -30.9, 1.5, 5.8], [0.35, 5, -35.1, 1.5, 5.8]], ground: 'loza', flat: ['museo'], door: 0.8, light: [[0, { ...DAY, sky: [1.14, 1.10, 1.02], ground: [0.42, 0.36, 0.28], sun: [2.5, 2.1, 1.55], warm: 0.9, lampC: [1.5, 0.95, 0.45], fogC: [0.80, 0.74, 0.62], fog: 0.00002, leo: [0.30, 0.27, 0.23], leoK: 0.6 }]], sound: [['vestibulo', 0]], papers: {
      museo: () => page(1500, 137, '#efe4cb', 5, 0).text('MUSEO DE LAS LEYES DOMINICANAS', 96, 78, B, '#6d2a20').c,
      libro: () => { const o = page(780, 540, '#f4ecd6', 91, 12); o.text('LIBRO', 84, 44, B, null, 200).text('de visitas', 134, 38, I, null, 200); o.lines(50, 350, 190, 500, 44); o.lines(430, 730, 80, 400, 44); o.x.strokeStyle = 'rgba(80,55,25,.45)'; o.x.lineWidth = 6; o.x.beginPath(); o.x.moveTo(390, 0); o.x.lineTo(390, 540); o.x.stroke(); return o.c; },
      plano: () => { const o = page(450, 600, '#f7f0dc', 92, 6).text('PLANO', 74, 50, B), x = o.x; x.strokeStyle = '#5f7f6e'; x.lineWidth = 7; x.strokeRect(190, 110, 70, 440); for (let i = 0; i < 4; i++) for (const s of [60, 260]) { x.fillStyle = ['#e2c48c', '#b9b49a', '#a9b98c', '#d8b98a'][i]; x.fillRect(s, 118 + i * 108, 130, 98); x.strokeRect(s, 118 + i * 108, 130, 98); } return o.c; },
    } },
    'ocupacion-haitiana': { ground: 'piedra', light: [[0, GREY], [18, GREY], [23.5, DAY], [30, { ...DAY, sun: [2.05, 1.6, 1.1] }], [36.2, { ...DUSK, lamp: 1, warm: 1 }]], sound: [['ocupacion-haitiana', 0]], papers: {
      acciones: () => { const o = page(620, 480, '#ead9b0', 81, 16).text('TERRENO', 96, 60, B).text('COMUNERO', 160, 60, B).rule(184, 70).text('1824', 236, 40, I).lines(70, 550, 290, 440, 34); return o.c; },
      acte: () => page(520, 700, '#efe2c2', 82, 16).text('ACTE', 100, 62, B).text('de vente', 156, 40, I).rule(182, 50).lines(50, 470, 240, 600, 34).c,
      acta: () => page(520, 700, '#ecdcb6', 83, 22).text('ACTO', 100, 62, B).text('de venta', 156, 40, I).rule(182, 50).lines(50, 470, 240, 640, 34).c,
      juramento: () => page(480, 610, '#efe0ba', 84, 14).text('LA TRINITARIA', 110, 52, B).text('16 de julio de 1838', 172, 36, I).rule(200, 60).lines(60, 420, 270, 540, 36).c,
    } },
    republica: { ground: 'piedra',
      light: [[28.6, NIGHT], [36.6, DAWN]], out: [26.6, 28.6, 4], sound: [['republica', 0], ['camino', 34]],
      papers: {
        constitucion: () => { const o = page(640, 900, '#eddcb2', 11).text('CONSTITUCIÓN', 120, 62, B).text('San Cristóbal', 190, 40, I).text('6 de noviembre de 1844', 244, 40, I).rule(276, 70).lines(70, 570, 330, 850, 30); [[44, 36], [596, 36]].forEach((p) => { o.x.fillStyle = '#2a2622'; o.x.beginPath(); o.x.arc(p[0], p[1], 9, 0, 7); o.x.fill(); }); return o.c; },
        code1: () => book('CODE', 'CIVIL', 'des Français'), code2: () => print(24),
      },
      more(c) { if (c.s > 24) { const up = c.step(31.5, 37, c.s); c.flat.flag(c.view, c.M.all(c.M.move(0.05, 2.7 + 3.75 * up, -47.2), c.M.ry(-0.12), c.scale(2.7, 1.72, 1.9))); } },
    },
    codigos: { ground: 'piedra', light: [[0, MORNING], [40, { ...DAY, sun: [2.05, 1.7, 1.25] }]], sound: [['codigos', 0]], papers: {
      plano: () => { const o = page(900, 640, '#ead9b0', 31), x = o.x; x.strokeStyle = '#4a3216'; x.lineWidth = 3; x.strokeRect(24, 24, 852, 592); x.strokeStyle = '#2f6a7c'; x.lineWidth = 12; x.beginPath(); x.moveTo(24, 470); x.bezierCurveTo(260, 380, 380, 560, 876, 430); x.stroke(); x.strokeStyle = '#4a3216'; x.lineWidth = 4;
        [[90, 90, 330, 120, 300, 350, 80, 390], [330, 120, 600, 80, 620, 390, 300, 350], [600, 80, 820, 130, 800, 380, 620, 390]].forEach((q, i) => { x.beginPath(); for (let k = 0; k < 8; k += 2) x.lineTo(q[k], q[k + 1]); x.closePath(); x.fillStyle = ['rgba(150,170,90,.30)', 'rgba(200,120,60,.34)', 'rgba(150,170,90,.20)'][i]; x.fill(); x.stroke(); o.text(String(i + 1), 250, 64, B, null, [200, 460, 712][i]); });
        o.text('PLANO', 575, 44, B, null, 150).text('1920', 575, 40, I, null, 780); return o.c; },
      civil: () => book('CÓDIGO', 'CIVIL', '1884', '#d9c39a'), voto: () => voto(),
    } },
    'ciudad-trujillo': { mirror: 0.75, haze: 0.04, beams: [[4.05, 2.5, 0.2, 1.15, 5.2], [4.05, 2.5, -3.4, 1.15, 5.2], [4.05, 2.5, -7, 1.15, 5.2], [4.05, 2.5, -10.6, 1.15, 5.2], [4.05, 2.5, -14.2, 1.15, 5.2], [4.05, 2.5, -17.8, 1.15, 5.2], [4.05, 2.5, -21.4, 1.15, 5.2], [4.05, 2.5, -25, 1.15, 5.2], [4.05, 2.5, -28.6, 1.15, 5.2], [4.05, 2.5, -32.2, 1.15, 5.2], [4.05, 2.5, -35.8, 1.15, 5.2], [4.05, 2.5, -39.4, 1.15, 5.2]], ground: 'loza', flat: ['rotulo', 'reloj', 'codigo'], door: 0.5, light: [[0, INSIDE]], sound: [['ciudad-trujillo', 0]], papers: {
      voto: () => voto(), hoja: () => { const o = page(600, 760, '#f3ead2', 51, 10); o.text('LEY 387', 110, 50, TY).text('Casas de empeño', 170, 36, TY); o.x.textAlign = 'left'; o.x.font = '700 30px ' + T; o.x.fillStyle = '#2b2118'; ['A toda mujer', 'desconocida se le', 'exigirá un hombre', 'que responda'].forEach((q, i) => o.x.fillText(q, 90, 260 + i * 56)); o.x.fillRect(90 + 12 * 18 + 6, 260 + 168 + 4, 20, 5); return o.c; },
      libro: () => { const o = page(420, 600, '#efe4c6', 52, 12).text('NACIMIENTOS', 66, 36, B); o.x.strokeStyle = 'rgba(140,40,30,.6)'; o.x.lineWidth = 3; [150, 300].forEach((x) => { o.x.beginPath(); o.x.moveTo(x, 96); o.x.lineTo(x, 570); o.x.stroke(); }); return o.lines(34, 390, 130, 570, 34).c; },
      libro2: () => page(420, 600, '#efe4c6', 53, 12).text('MATRIMONIOS', 66, 36, B).lines(34, 390, 130, 570, 34).c,
      rotulo: () => { const o = page(900, 150, '#1f2a26', 5, 0); o.text('REGISTRO CIVIL', 104, 84, B, '#d9b45c'); return o.c; },
      codigo: () => book('CÓDIGO', 'DE TRABAJO', '1951', '#6d2a20'), reloj: () => { const o = page(256, 256, '#efe4c6', 5, 0), x = o.x; ['12', '3', '6', '9'].forEach((q, i) => o.text(q, [50, 142, 234, 142][i], 40, B, null, [128, 226, 128, 30][i])); x.strokeStyle = '#2a1c0c'; x.lineWidth = 9; x.beginPath(); x.moveTo(128, 128); x.lineTo(80, 92); x.stroke(); x.lineWidth = 6; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 34); x.stroke(); return o.c; }, horas: () => { const o = page(420, 600, '#efe4c6', 55, 6).text('ENTRADA · SALIDA', 60, 34, B); for (let i = 0; i < 9; i++) { o.x.fillStyle = '#4a3216'; o.x.fillRect(30, 100 + i * 54, 360, 2); o.text('7:58', 142 + i * 54, 30, TY, '#5a2a7a', 130); if (i % 4 !== 2) o.text('5:01', 142 + i * 54, 30, TY, '#5a2a7a', 300); } return o.c; },
    } },
    'tierra-y-palabra': { ground: 'tierra', light: [[0, { ...MORNING, dawn: 0.55 }], [12, MORNING], [24, DAY], [26.5, DAY], [32, DUSK]], sound: [['tierra-y-palabra', 0]], papers: {
      titulo: () => { const o = page(700, 520, '#f1e6c8', 61, 14).text('TIERRA', 120, 78, B).text('27 de abril de 1962', 176, 36, I).rule(200, 80).lines(80, 620, 250, 400, 34, true); o.seal(560, 440, 44, '#8f2d22'); return o.c; },
      diario: () => { const o = page(620, 860, '#e9e2cf', 62, 16).text('LA PALABRA', 96, 88, B); o.rule(118, 280, 5).text('15 de diciembre de 1962', 156, 28, I).text('SIN CENSURA', 250, 84, B).text('Una ley prohíbe revisar', 306, 38, R).text('lo que se va a publicar', 350, 38, R); o.lines(36, 200, 400, 840, 22, true).lines(228, 392, 640, 840, 22, true).lines(420, 584, 400, 840, 22, true); o.x.fillStyle = '#8d8571'; o.x.fillRect(228, 392, 164, 220); o.x.fillStyle = '#4b4638'; o.x.fillRect(262, 470, 96, 142); o.x.beginPath(); o.x.moveTo(246, 474); o.x.lineTo(310, 420); o.x.lineTo(374, 474); o.x.fill(); return o.c; },
      hojita: () => { const o = page(160, 200, '#f4ecd6', 64, 2); o.x.fillStyle = '#a3261f'; o.x.fillRect(0, 0, 160, 34); for (let d = 0; d < 20; d++) { o.x.fillStyle = 'rgba(51,32,15,.55)'; o.x.fillRect(20 + (d % 5) * 26, 56 + Math.floor(d / 5) * 34, 14, 18); } return o.c; },
      almanaque: () => { const o = page(620, 860, '#f4ecd6', 63, 8), x = o.x; x.fillStyle = '#a3261f'; x.fillRect(0, 0, 620, 130); o.text('1963', 98, 96, B, '#fff3dc'); const M2 = ['ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP']; M2.forEach((m, i) => { const cx = 110 + (i % 3) * 200, cy = 200 + Math.floor(i / 3) * 320; o.text(m, cy, 50, B, '#33200f', cx); for (let d = 0; d < 30; d++) { x.fillStyle = 'rgba(51,32,15,.55)'; x.fillRect(cx - 76 + (d % 6) * 27, cy + 34 + Math.floor(d / 6) * 40, 14, 20); } });
        x.strokeStyle = '#a3261f'; x.lineWidth = 9; x.beginPath(); x.arc(110 - 76 + 4 * 27 + 7, 200 + 34 + 4 * 40 + 10, 26, 0, 7); x.stroke(); const ex = 510 - 76 + 7, ey = 520 + 34 + 160 + 10; x.beginPath(); x.moveTo(ex - 26, ey - 26); x.lineTo(ex + 26, ey + 26); x.moveTo(ex + 26, ey - 26); x.lineTo(ex - 26, ey + 26); x.stroke(); return o.c; },
    } },
    'trabajo-y-escuela': { ground: 'tierra', flat: ['pizarra', 'codigo', 'viejos', 'carne', 'nueva'], light: [[0, DAY]], sound: [['trabajo-y-escuela', 0]], papers: {
      plano: () => { const o = page(900, 640, '#24507c', 5, 0), x = o.x; x.strokeStyle = 'rgba(225,238,250,.9)'; x.lineWidth = 5; x.strokeRect(30, 30, 840, 580); x.strokeRect(120, 110, 520, 380); x.beginPath(); x.moveTo(330, 110); x.lineTo(330, 300); x.moveTo(330, 370); x.lineTo(330, 490); x.moveTo(330, 260); x.lineTo(640, 260); x.moveTo(120, 330); x.lineTo(240, 330); x.arc(240, 400, 70, -Math.PI / 2, 0); x.stroke(); x.lineWidth = 2; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(690, 130 + i * 40); x.lineTo(820, 130 + i * 40); x.stroke(); } o.text('PLANTA 1', 565, 44, SB, '#e6f0fa', 230); return o.c; },
      codigo: () => book('CÓDIGO', 'DE TRABAJO', 'Ley 16-92', '#d8c08a'),
      viejos: () => { const o = page(560, 360, '#e7dcc0', 71, 6).text('CÉDULA', 74, 46, B); o.x.fillStyle = '#a79c80'; o.x.fillRect(36, 110, 140, 180); return o.lines(210, 520, 140, 300, 36, true).c; }, carne: () => { const o = page(560, 360, '#cfdccb', 72, 6).text('CARNÉ ELECTORAL', 74, 44, B); o.x.fillStyle = '#92a28e'; o.x.fillRect(36, 110, 140, 180); return o.lines(210, 520, 140, 300, 36, true).c; },
      nueva: () => { const o = page(560, 360, '#f3efe2', 73, 0); o.x.fillStyle = '#1c3f73'; o.x.fillRect(0, 0, 560, 84); o.text('CÉDULA', 60, 50, SB, '#fff').text('DE IDENTIDAD Y ELECTORAL', 116, 28, SB, '#1c3f73'); o.x.fillStyle = '#b9c4d2'; o.x.fillRect(30, 140, 150, 190); o.x.fillStyle = '#8796a8'; o.x.beginPath(); o.x.arc(105, 212, 34, 0, 7); o.x.fill(); o.x.beginPath(); o.x.ellipse(105, 322, 62, 58, 0, Math.PI, 0); o.x.fill(); return o.lines(214, 520, 170, 320, 38, true).c; },
      pizarra: () => { const o = page(900, 600, '#1f3b31', 5, 0), x = o.x; x.globalAlpha = 0.10; x.fillStyle = '#fff'; for (let i = 0; i < 26; i++) x.fillRect(o.rnd() * 800, o.rnd() * 560, 60 + o.rnd() * 220, 8 + o.rnd() * 22); x.globalAlpha = 0.95; o.text('4 %', 330, 250, B, '#f4f1e4').text('para la educación', 430, 60, I, '#f4e9b4').text('1997', 530, 54, I, '#cfe3d4'); return o.c; },
    } },
    'todos-cuentan': { ground: 'tierra', flat: ['letras', 'colmado', 'escuela', 'precios'], light: [[0, DAY]], sound: [['todos-cuentan', 0]], papers: {
      letras: () => { const o = page(1200, 150, '#f7f0dc', 5, 0); 'ABCDEFGHIJKLM'.split('').forEach((q, i) => o.text(q, 112, 96, SB, ['#b3261e', '#1c5f8c', '#1f7a4a', '#c07812'][i % 4], 60 + i * 90)); return o.c; },
      acta: () => { const o = page(640, 860, '#f6efdb', 82, 6).text('ACTA DE', 110, 56, B).text('NACIMIENTO', 176, 66, B).rule(206, 90).text('Nombre:', 300, 40, SB, null, 140).text('María', 304, 74, I, '#1c3f73', 390).lines(70, 570, 370, 620, 44, true); o.seal(500, 730, 62, '#1f5a86'); return o.c; },
      precios: () => { const o = page(700, 520, '#2a2622', 5, 0).text('PRECIOS', 84, 60, SB, '#ffe3a1'); [['Arroz', 'lb'], ['Habichuela', 'lb'], ['Plátano', 'c/u'], ['Café', 'lb']].forEach((q, i) => { o.x.textAlign = 'left'; o.x.fillStyle = '#f6efe0'; o.x.font = '48px ' + S; o.x.fillText(q[0], 70, 180 + i * 84); o.x.textAlign = 'right'; o.x.fillText(q[1], 630, 180 + i * 84); }); o.x.textAlign = 'center'; return o.c; },
      colmado: () => { const o = page(1200, 200, '#c0301f', 5, 0); o.text('COLMADO', 146, 140, SB, '#ffe27a'); return o.c; }, escuela: () => { const o = page(1200, 180, '#f7f0dc', 5, 0); o.text('ESCUELA', 134, 120, B, '#1c4f7c'); return o.c; },
    } },
    'la-persona-primero': { mirror: 0.9, haze: 0.04, ground: 'loza', flat: ['tribunal'], light: [[0, DAY]], sound: [['la-persona-primero', 0]], papers: {
      const1: () => { const o = page(420, 600, '#f8f1dc', 91, 4).text('CONSTITUCIÓN', 100, 46, B).text('26 de enero de 2010', 150, 30, I).rule(174, 60); return o.lines(40, 380, 220, 560, 26, true).c; }, const2: () => page(420, 600, '#f8f1dc', 92, 4).text('Estado Social', 100, 44, B).text('y Democrático', 152, 44, B).text('de Derecho', 204, 44, B).lines(40, 380, 250, 560, 26, true).c,
      tribunal: () => { const o = page(1500, 170, '#cdbb98', 5, 0); o.text('TRIBUNAL CONSTITUCIONAL', 122, 100, B, '#4a3a22'); return o.c; },
      ficha: () => { const o = page(560, 260, '#f3ead2', 94, 0).text('SUS DATOS', 110, 84, SB, '#1c3f73'); return o.lines(60, 500, 170, 240, 34, true).c; }, silla: () => { const o = page(500, 240, '#f8f1dc', 95, 0).text('USTED', 150, 120, B, '#1c3f73'); return o.c; },
    } },
    hoy: { ground: 'loza', flat: ['telefono', 'papel', 'plastico', 'organico'], lit: ['telefono'], light: [[0, DUSK]], sound: [['hoy', 0]], papers: {
      const1: () => { const o = page(420, 600, '#fbf5e4', 101, 0).text('CONSTITUCIÓN', 110, 46, B).text('27 de octubre', 170, 36, I).text('de 2024', 216, 36, I).rule(244, 60); return o.lines(40, 380, 290, 560, 26, true).c; }, const2: () => page(420, 600, '#fbf5e4', 102, 0).lines(40, 380, 70, 560, 26, true).c,
      contrato: () => page(560, 760, '#fbf5e4', 103, 0).text('CONTRATO', 90, 60, B).text('DE ALQUILER', 150, 50, B).text('Depósito · Aumento · Juez', 220, 34, I).lines(50, 510, 280, 600, 30, true).lines(60, 240, 690, 700, 30).lines(320, 500, 690, 700, 30).c,
      papel: () => { const o = page(500, 200, '#2468a8', 5, 0); return o.text('PAPEL', 136, 110, SB, '#fff').c; }, plastico: () => { const o = page(500, 200, '#d9a21b', 5, 0); return o.text('PLÁSTICO', 130, 94, SB, '#2b2208').c; }, organico: () => { const o = page(500, 200, '#2f7d46', 5, 0); return o.text('ORGÁNICO', 130, 88, SB, '#fff').c; },
      telefono: () => { const o = page(400, 840, '#101a33', 5, 0), x = o.x; o.text('Juris', 130, 92, B, '#f0c65a'); [['Mis derechos', '#1c5f8c'], ['Las leyes', '#1f7a4a'], ['Mi caso', '#b3261e']].forEach((q, i) => { x.fillStyle = q[1]; x.fillRect(36, 210 + i * 180, 328, 140); o.text(q[0], 298 + i * 180, 48, SB, '#fff'); }); return o.c; },
    } },
  };
  window.CaminoPaper = { page, book, print, F, S, T, B, I, R, SB, SN, TY, NIGHT, DAWN, DAY, MORNING, DUSK, INSIDE };
  window.CaminoHour = (keys, s) => {
    let i = 0; while (i < keys.length - 1 && s >= keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1]; if (!b || s <= a[0]) return a[1];
    let t = (s - a[0]) / (b[0] - a[0]); t = t * t * (3 - 2 * t); const o = {}; for (const k in a[1]) { const p = a[1][k], q = b[1][k]; if (k === 'pic') { o.pic = p; o.next = q === p ? '' : q; o.turn = t; } else o[k] = Array.isArray(p) ? p.map((v, j) => v + (q[j] - v) * t) : p + (q - p) * t; } return o;
  };
})();
