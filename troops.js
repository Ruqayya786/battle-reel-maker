// Small pictures of each kind of troop, drawn once in 32 directions. The light always comes from the top left.
const DIRS = 32, SPRITE_SCALE = 2, SPRITE_SIZE = { inf: 14, cav: 24, char: 52, eleph: 50, cart: 30, gun: 50 };

function toHsl(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, l = (hi + lo) / 2;
  const h = !d ? 0 : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
}
// The army's colour at a chosen lightness (0 to 1), so red stays red and blue stays blue in light and shade.
function tone(hex, light, alpha = 1, sat = 1) { const [h, s] = toHsl(hex); return `hsla(${h.toFixed(1)},${(clamp(s * sat, 0, 1) * 100).toFixed(1)}%,${(light * 100).toFixed(1)}%,${alpha})` }

function drawFigure(x, kind, color, variant, angle) {
  const v = [-.03, 0, .035][variant], lx = Math.cos(-angle - 2.356), ly = Math.sin(-angle - 2.356); // light direction seen by the figure
  const oval = (px, py, rx, ry, fill) => { x.fillStyle = fill; x.beginPath(); x.ellipse(px, py, rx, ry, 0, 0, 7); x.fill() }, box = (px, py, w, h, fill) => { x.fillStyle = fill; x.fillRect(px, py, w, h) };
  if (kind === 'inf') {
    box(-1, 2.3, 8.2, .55, 'rgba(34,21,9,.85)'); oval(0, 0, 2.15, 3.3, tone(color, .15)); oval(lx * .25, ly * .25, 1.7, 2.85, tone(color, .47 + v, 1, 1.12));
    x.fillStyle = tone(color, .2); x.fillRect(1.5, -2.7, 1.25, 4); x.fillStyle = tone(color, .58 + v, 1, 1.05); x.fillRect(1.75, -2.4, .75, 3.4);
    oval(-.2, 0, 1.25, 1.25, tone(color, .19)); oval(-.2 + lx * .28, ly * .28, .88, .88, tone(color, .38, 1, .8)); oval(-.2 + lx * .55, ly * .55, .36, .36, tone(color, .82, 1, .6));
  } else if (kind === 'cav') {
    const horse = ['#2b1a0f', '#40281a', '#5d3d24'][variant]; box(-10, -.45, 4, .9, '#1d120a'); oval(-.4, 0, 7, 2.6, '#1a1009'); oval(-.4, 0, 6.5, 2.2, horse);
    x.fillStyle = horse; x.beginPath(); x.moveTo(3.6, -1.7); x.lineTo(8, -.8); x.lineTo(8, .8); x.lineTo(3.6, 1.7); x.fill(); oval(8.7, 0, 2.1, 1, horse); box(3.8, -.25, 4.6, .5, '#150c06');
    x.fillStyle = tone(color, .2); x.beginPath(); x.roundRect(-5.9, -2.9, 9.4, 5.8, 1.6); x.fill(); x.fillStyle = tone(color, .37 + v, 1, 1.1); x.beginPath(); x.roundRect(-5.4 + lx * .25, -2.4 + ly * .25, 8.4, 4.8, 1.3); x.fill();
    box(-2.6, 2.5, 13, .6, 'rgba(34,21,9,.9)'); oval(-.8, 0, 1.75, 2.75, tone(color, .17)); oval(-.8 + lx * .25, ly * .25, 1.4, 2.35, tone(color, .5 + v, 1, 1.05)); oval(-.7, 0, 1.3, 1.3, tone(color, .24)); oval(-.7 + lx * .3, ly * .3, 1, 1, tone(color, .66, 1, .8));
  } else if (kind === 'char') {
    for (const side of [-4.3, 4.3]) { oval(9.4, side, 7.2, 2.5, '#1a1009'); oval(9.4, side, 6.6, 2, ['#40281a', '#5d3d24', '#33200f'][variant]); oval(18, side, 2.3, 1.1, '#40281a'); box(5, side - 2.5, 5, 5, tone(color, .36 + v)) }
    box(-6, -.7, 18, 1.4, '#2a1a0b'); box(-13, -13.5, 2, 27, '#cfd3d8'); box(-15.6, -9.6, 7.4, 2.4, '#1c1209'); box(-15.6, 7.2, 7.4, 2.4, '#1c1209'); box(-17, -6.4, 12.4, 12.8, tone(color, .14)); box(-16, -5.4, 10.4, 10.8, tone(color, .36, 1, 1.1)); oval(-11, 0, 2, 3.1, tone(color, .55)); oval(-11, 0, 1.4, 1.4, tone(color, .7, 1, .7));
  } else if (kind === 'eleph') {
    oval(-1, 0, 14.5, 9.6, '#3a3632'); oval(-1.4 + lx, ly, 13, 8.2, '#7a736b'); oval(11, -5.8, 3.4, 5.2, '#4b4641'); oval(11, 5.8, 3.4, 5.2, '#4b4641'); oval(12.4, 0, 5.4, 4.5, '#6c665f');
    box(15.6, -1.3, 7.2, 2.6, '#5a544e'); box(15, -4.2, 6, 1.2, '#fff3d6'); box(15, 3, 6, 1.2, '#fff3d6'); box(-9.6, -6.6, 13.6, 13.2, tone(color, .16)); box(-8.8, -5.8, 12, 11.6, tone(color, .4, 1, 1.1)); box(-6.8, -3.9, 8, 7.8, tone(color, .55));
    oval(-4.8, -1.4, 1.9, 1.9, '#2b1d12'); oval(-.8, 1.5, 1.9, 1.9, '#2b1d12');
  } else if (kind === 'cart') {
    box(-10.6, -8, 2.6, 6.4, '#241707'); box(8, -8, 2.6, 6.4, '#241707'); box(-10.6, 2.4, 2.6, 6.4, '#241707'); box(8, 2.4, 2.6, 6.4, '#241707'); box(-8.4, -10.6, 16.8, 21.2, '#3a2610');
    for (let i = 0; i < 5; i++) box(-7.4, -9.6 + i * 3.9, 14.8, 3.2, ['#a87b45', '#97693a', '#b98a51'][(i + variant) % 3]);
  } else {
    box(-14, -6, 15, 12, '#3a2610'); box(-13, -5, 13, 10, '#8a6236'); box(-10, -10, 8, 3.2, '#241707'); box(-10, 6.8, 8, 3.2, '#241707'); box(-8, -3.3, 27, 6.6, '#19191b'); box(-8, -2.4, 26, 2, '#8f939b'); box(17, -4, 4, 8, '#2a2a2e');
  }
}

function makeSprites(kind, color) {
  const size = SPRITE_SIZE[kind], cell = size * SPRITE_SCALE, canvas = newCanvas(cell * DIRS, cell * 3), x = canvas.getContext('2d');
  for (let v = 0; v < 3; v++) for (let d = 0; d < DIRS; d++) { const a = d / DIRS * Math.PI * 2; x.setTransform(SPRITE_SCALE, 0, 0, SPRITE_SCALE, (d + .5) * cell, (v + .5) * cell); x.rotate(a); drawFigure(x, kind, color, v, a) }
  return { canvas, size, cell };
}
