// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');
// a closer camera: the drawing scaled by z about (cx, cy)
const zoom = (z, cx, cy, svg) => `<g transform="translate(${cx} ${cy}) scale(${z}) translate(${-cx} ${-cy})">${svg}</g>`;

module.exports = {
  // Ley de Alquileres: a two-storey apartment house in the barrio with a SE ALQUILA sign on the balcony
  'ley-85-25-alquileres': ['morning', () => k.sky() + k.cloud(110, 60, 110, 30) + k.cloud(300, 40, 70, 20) + k.cordillera(176) + k.ground(226, 'concrete')
    + k.building({ x: 40, y: 236, w: 90, h: 70, paint: '#e8a0a8', roof: 'zinc', wood: true, win: 'persiana', winCol: '#3a8a8a' })
    + k.building({ x: 200, y: 240, w: 150, h: 118, paint: '#f2d27a', floors: 2, win: 'glass', balcony: true, door: 'glass', tank: true })
    + k.signBoard(254, 150, 46, 14, 'SE ALQUILA', { posts: false, size: 6.4 })
    + k.palma(410, 244, 1.05) + k.road(250, 50) + k.car(120, 286, 1, '#2a5a8a') + k.owl(370, 244, 0.46, true)],
  // Ley de Seguro Agropecuario: a banana farm after a storm, leaves torn, dark sky going
  'ley-157-09-seguro-agropecuario': ['storm', () => k.sky() + zoom(1.35, 240, 262, k.cloudDeck(130) + k.cordillera(176, '#3e5a32') + k.ground(214, 'soil')
    + [40, 100, 160, 230, 300, 370, 440].map((x, i) => k.plantain(x, 226 + (i % 2) * 8, 0.8 + (i % 3) * 0.1, i % 2 === 0)).join('')
    + k.f(`<path d="M0 262 Q120 250 240 262 T480 258 V300 H0z" fill="#6a7a80" opacity=".75"/>`, 'water') + k.blades(250, 300, 120)) + k.owl(84, 292, 0.46)],
  // Código de Trabajo: a workshop with tools on the wall, the time clock and the coffee
  'ley-16-92-codigo-de-trabajo': ['indoor', () => zoom(1.25, 330, 180, k.room({ wall: '#d9cdb4', floor: 'tile', floorCol: '#9a948a' })
    + k.wallWindow(320, 50, 110, 80, k.sky() + k.palma(395, 160, 0.32), '#e6e0d0', '#3a6a8a')
    + k.f('<rect x="40" y="50" width="200" height="110" fill="#c9b08a"/>', 'grit') + Array.from({ length: 120 }, (_, i) => `<circle cx="${48 + (i % 15) * 13}" cy="${58 + Math.floor(i / 15) * 13}" r="1.2" fill="#3a2a1a" opacity=".5"/>`).join('')
    + [62, 96, 130, 166, 200].map((x, i) => `${k.shadow(x - 4, 116 + (i % 2) * 8, 6, 30, 0.25)}<path d="M${x} 66v${46 + (i % 2) * 8}" stroke="#7a4a22" stroke-width="5" stroke-linecap="round"/><rect x="${x - (i % 2 ? 5 : 10)}" y="60" width="${i % 2 ? 10 : 20}" height="${i % 2 ? 14 : 8}" rx="1.5" fill="${k.cyl('#8a9298', 0.45)}"/>`).join('')
    + k.clock(278, 70, 18, [7, 5]) + k.table(250, 200, 200) + k.greca(300, 200, 0.9) + k.cup(340, 200) + k.envelope(370, 170, 50, 30, -6) + k.hardhat(430, 200, 0.9)) + k.owl(252, 201, 0.46)],
};
