// Draws the surface textures of the client's desk in the Oficina Digital (/portal): the grain of the navy leather
// blotter and the grain of the walnut frame and skirting board. Both are transparent overlays (light and shade only),
// laid over the colour tokens in style.css (OFFICE:DESK block), so the colours stay in the CSS and the text never sits
// on a busy pattern. Our own SVG filters, no photos. Run: node scripts/desk-art.js
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'public', 'img');

// Leather: a fine pebble of light and shade, the way a desk blotter catches the lamp.
const leather = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
<filter id="p" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="11" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.1 .62"/><feComponentTransfer><feFuncA type="discrete" tableValues="0 .03 .06 .1"/></feComponentTransfer></filter>
<filter id="s" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 .02  0 0 0 .9 -.3"/><feComponentTransfer><feFuncA type="linear" slope=".35"/></feComponentTransfer></filter>
<rect width="240" height="240" filter="url(#s)"/><rect width="240" height="240" filter="url(#p)"/>
</svg>
`;

// Walnut: long streaks of grain (the noise is stretched along the board) with a few darker figure lines.
const walnut = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="120" viewBox="0 0 600 120">
<filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".004 .16" numOctaves="3" seed="23" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .01  0 0 0 1.6 -.62"/><feComponentTransfer><feFuncA type="linear" slope=".55"/></feComponentTransfer></filter>
<filter id="h" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .3" numOctaves="2" seed="5" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .9  0 0 0 0 .75  0 0 0 1.4 -.78"/><feComponentTransfer><feFuncA type="linear" slope=".3"/></feComponentTransfer></filter>
<rect width="600" height="120" filter="url(#g)"/><rect width="600" height="120" filter="url(#h)"/>
</svg>
`;

fs.writeFileSync(path.join(OUT, 'desk-leather.svg'), leather);
fs.writeFileSync(path.join(OUT, 'desk-walnut.svg'), walnut);
console.log('Wrote public/img/desk-leather.svg and public/img/desk-walnut.svg');
