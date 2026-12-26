// A postcard of what the visitor sees in the museum (camino.js asks for this file when the camera is tapped): the
// picture with Leo and the piece whole in it, the year, and a postmark. It is drawn here and stays on this device.
window.CaminoPostal = function (shot, keep, words) {
  'use strict';
  const sw = shot.width, sh = shot.height, SF = '"Libre Caslon Text", Georgia, serif', SS = '"Public Sans", Arial, sans-serif', clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // the cut: between upright 4:5 and lying 3:2, around what must stay whole
  const want = clamp(sw / sh, 0.8, 1.5); let cw = Math.min(sw, sh * want), ch = Math.min(sh, sw / want); if (keep[2] - keep[0] > cw * 0.94) { cw = Math.min(sw, (keep[2] - keep[0]) / 0.94); ch = Math.min(sh, ch, cw / 0.8); }
  const cx = clamp((keep[0] + keep[2]) / 2 - cw / 2, 0, sw - cw), cy = clamp((keep[1] + keep[3]) / 2 - ch / 2, 0, sh - ch);
  const pw = cw >= ch ? 1400 : 1080, B = 44, ph = Math.round(pw * ch / cw), foot = 210, c = document.createElement('canvas'); c.width = pw + B * 2; c.height = ph + B + foot; const x = c.getContext('2d');
  x.fillStyle = '#fdf6e6'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(shot, cx, cy, cw, ch, B, B, pw, ph);
  const fit = (t, size, font, w) => { do { x.font = '700 ' + size + 'px ' + font; size -= 2; } while (x.measureText(t).width > w && size > 20); }, y = ph + B;
  const mark = 230, room = pw - mark - 30;
  x.fillStyle = '#8a5a10'; fit(words.year, 84, SF, 330); x.fillText(words.year, B, y + 96); const yw = x.measureText(words.year).width + 30;
  x.fillStyle = '#14284b'; fit(words.title, 44, SF, room - yw); x.fillText(words.title, B + yw, y + 88);
  x.fillStyle = '#4a4336'; x.font = '600 32px ' + SS; { let t = words.foot, z = 32; while (x.measureText(t).width > room && z > 18) { z -= 1; x.font = '600 ' + z + 'px ' + SS; } x.fillText(t, B, y + 160); }
  // the postmark, half over the picture's edge, a little turned, as they come
  x.save(); x.translate(B + pw - mark / 2 + 6, y + 62); x.rotate(-0.16); x.strokeStyle = x.fillStyle = '#b3121f'; x.globalAlpha = 0.92;
  x.save(); x.globalAlpha = 0.9; x.fillStyle = '#fdf6e6'; x.beginPath(); x.arc(0, 0, 100, 0, 7); x.fill(); x.restore();
  x.lineWidth = 6; x.beginPath(); x.arc(0, 0, 94, 0, 7); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 62, 0, 7); x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 24px ' + SS; const ring = words.ring; for (let i = 0; i < ring.length; i++) { x.save(); x.rotate((i - (ring.length - 1) / 2) * 0.215); x.fillText(ring[i], 0, -78); x.restore(); }
  x.font = '700 24px ' + SS; for (const [i, q] of [...'★★★'].entries()) { x.save(); x.rotate(Math.PI + (i - 1) * 0.35); x.fillText(q, 0, -78); x.restore(); }
  fit(words.year, 46, SF, 108); x.fillText(words.year, 0, 3); x.restore();
  return c;
};
