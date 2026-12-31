// Draws the ground once, before the video starts: soil, grass, trees, river and town.
const LAND = {
  steppe: { soil: [[112, 82, 45], [163, 125, 73], [205, 167, 106]], grass: ['#5f4523', '#86643a', '#cfab70', '#e6cb95'], tree: [[36, 42, 20], [112, 116, 56]] },
  plain: { soil: [[122, 96, 55], [178, 146, 91], [214, 184, 127]], grass: ['#655226', '#8b7a42', '#d3b87c', '#ecd6a2'], tree: [[34, 44, 20], [104, 120, 56]] },
  desert: { soil: [[156, 113, 67], [201, 156, 101], [231, 193, 137]], grass: ['#8a6336', '#a97e49', '#e7c893', '#f3dcb0'], tree: [[52, 56, 28], [126, 124, 66]] },
  green: { soil: [[70, 80, 38], [112, 124, 60], [158, 162, 92]], grass: ['#35431b', '#54662c', '#a5ad62', '#c3c67f'], tree: [[24, 38, 16], [84, 108, 46]] },
  snow: { soil: [[158, 168, 180], [208, 216, 226], [243, 246, 250]], grass: ['#8c98a6', '#aab5c2', '#ffffff', '#ffffff'], tree: [[44, 58, 52], [196, 208, 214]] }
};

function rng(seed) {
  return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, smooth = k => k * k * (3 - 2 * k);
function newCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }

// Adds one layer of smooth noise to "out". wave is the size of the bumps in pixels, turn rotates the pattern so no grid shows.
function addNoise(out, w, h, wave, amp, rand, turn) {
  const N = 256, g = Float32Array.from({ length: N * N }, () => rand() - .5), c = Math.cos(turn) / wave, s = Math.sin(turn) / wave, off = N * 8;
  for (let y = 0, i = 0; y < h; y++) {
    let px = -s * y + off, py = c * y + off;
    for (let x = 0; x < w; x++, i++, px += c, py += s) {
      const xi = px | 0, yi = py | 0, fx = px - xi, fy = py - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = (yi & 255) << 8, b = (yi + 1 & 255) << 8, l = xi & 255, r = xi + 1 & 255;
      const t = g[a | l] + (g[a | r] - g[a | l]) * u, q = g[b | l] + (g[b | r] - g[b | l]) * u;
      out[i] += (t + (q - t) * v) * amp;
    }
  }
}

function drawTree(x, px, py, R, [dark, light], rand) {
  x.fillStyle = 'rgba(24,15,6,.42)'; x.beginPath(); x.ellipse(px + R * .85, py + R * .8, R * 1.35, R * .82, .75, 0, 7); x.fill();
  for (let k = 0; k < 26; k++) {
    const q = k / 25, a = rand() * 7, d = Math.sqrt(rand()) * R * (.78 - q * .3), n = rand() * .16 - .08;
    x.fillStyle = `rgb(${dark.map((v, i) => clamp(lerp(v, light[i], q + n), 0, 255) | 0)})`;
    x.beginPath(); x.arc(px + Math.cos(a) * d - q * R * .26, py + Math.sin(a) * d - q * R * .26, R * (.42 - q * .22), 0, 7); x.fill();
  }
}

// Returns { canvas, margin, scale }. The canvas covers the frame plus a margin on every side.
function makeLand(sc, W, H) {
  const margin = 130, scale = 1.35, w = Math.round((W + 2 * margin) * scale), h = Math.round((H + 2 * margin) * scale);
  const L = LAND[sc.terrain] || LAND.steppe, seed = [...sc.title].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7), rand = rng(seed);
  // soil colour: large soft patches, worked out small and stretched
  const D = 6, lw = Math.ceil(w / D) + 2, lh = Math.ceil(h / D) + 2, patch = new Float32Array(lw * lh);
  [[88, 1], [41, .62], [19, .4], [8, .26]].forEach(([wave, amp], i) => addNoise(patch, lw, lh, wave, amp, rand, .5 + i * .9));
  // bumps: fine relief lit from the top left, which is what makes the ground look sharp
  const bump = new Float32Array(w * h);
  [[46, .9], [21, .75], [9.5, .72], [4.6, .7], [2.4, .55]].forEach(([wave, amp], i) => addNoise(bump, w, h, wave, amp, rand, .3 + i * 1.1));
  const canvas = newCanvas(w, h), x = canvas.getContext('2d'), im = x.createImageData(w, h), px = im.data, [A, B, C] = L.soil;
  for (let y = 0, i = 0; y < h; y++) {
    const gy = y / D, yi = gy | 0, fy = gy - yi;
    for (let q = 0; q < w; q++, i++) {
      const gx = q / D, xi = gx | 0, fx = gx - xi, o = yi * lw + xi, a = patch[o] + (patch[o + 1] - patch[o]) * fx, b = patch[o + lw] + (patch[o + lw + 1] - patch[o + lw]) * fx;
      const k = clamp(.56 + (a + (b - a) * fy) * .85 + bump[i] * .06, 0, 1), up = y && q ? bump[i] - bump[i - w - 1] : 0, light = 1 + clamp(up * .3, -.28, .28), j = i * 4;
      for (let c = 0; c < 3; c++) px[j + c] = (k < .5 ? lerp(A[c], B[c], k * 2) : lerp(B[c], C[c], k * 2 - 1)) * light;
      px[j + 3] = 255;
    }
  }
  x.putImageData(im, 0, 0);
  // grass: short strokes, thicker where the soil is darker
  x.lineCap = 'round';
  L.grass.forEach((color, tone) => {
    x.strokeStyle = color; x.globalAlpha = tone < 2 ? .5 : .42; x.lineWidth = tone < 2 ? 1.5 : 1.15; x.beginPath();
    for (let k = 0; k < 7500; k++) {
      const gx = rand() * w, gy = rand() * h, v = patch[(gy / D | 0) * lw + (gx / D | 0)]; if (tone < 2 ? v > rand() * .7 - .1 : v < rand() * .6 - .45) continue;
      for (let b = 0; b < 3; b++) { const ox = gx + rand() * 6 - 3, oy = gy + rand() * 5 - 2.5; x.moveTo(ox, oy); x.lineTo(ox + rand() * 3 - .6, oy - 2.4 - rand() * 3.2) }
    }
    x.stroke();
  });
  x.globalAlpha = 1; x.setTransform(scale, 0, 0, scale, 0, 0);
  const M = margin, fw = W + 2 * M, fh = H + 2 * M;
  for (let k = 0; k < 170; k++) { const sx = rand() * fw, sy = rand() * fh, r = .8 + rand() * 1.5; x.fillStyle = 'rgba(30,18,8,.5)'; x.beginPath(); x.ellipse(sx + r * .8, sy + r * .8, r * 1.2, r, 0, 0, 7); x.fill(); x.fillStyle = `rgba(${L.soil[2].map(v => Math.min(255, v + 26))},.95)`; x.beginPath(); x.ellipse(sx, sy, r * 1.15, r, .4, 0, 7); x.fill() }

  let riverX = null;
  if (sc.river && sc.river !== 'none') {
    riverX = y => (sc.river === 'left' ? M + 22 : fw - M - 22) + Math.sin(y / 215 + 1) * 30 + Math.sin(y / 88) * 10;
    const line = (width, color, shift = 0) => { x.beginPath(); for (let y = -20; y < fh + 20; y += 10) x.lineTo(riverX(y) + shift, y); x.lineWidth = width; x.strokeStyle = color; x.stroke() };
    x.lineJoin = 'round'; line(116, 'rgba(60,40,18,.28)'); line(96, 'rgba(214,190,146,.9)'); line(80, '#4b5a4c'); line(72, '#2c5663'); line(48, '#35697a', -4); line(20, '#4b8495', -10);
    x.lineWidth = 1.3; x.strokeStyle = 'rgba(215,236,238,.5)'; x.beginPath(); for (let k = 0; k < 330; k++) { const y = rand() * fh, o = rand() * 54 - 27; x.moveTo(riverX(y) + o, y); x.lineTo(riverX(y + 9) + o, y + 7 + rand() * 9) } x.stroke();
  }
  if (sc.town && sc.town !== 'none') {
    const ox = sc.town === 'left' ? M - 78 : fw - M - 116, oy = M + 600, tw = 194, th = 372;
    x.fillStyle = 'rgba(26,16,6,.45)'; x.fillRect(ox - 2, oy, tw + 16, th + 18); x.fillStyle = '#8f7350'; x.fillRect(ox - 12, oy - 12, tw + 12, th + 12);
    for (let r = 0; r < 12; r++) for (let c = 0; c < 6; c++) {
      if (rand() < .1) { drawTree(x, ox + c * 30 + 14, oy + r * 30 + 14, 9, L.tree, rand); continue }
      const bw = 20 + rand() * 7, bh = 20 + rand() * 7, bx = ox + c * 30 + rand() * 3, by = oy + r * 30 + rand() * 3, q = rand() * 26 | 0;
      x.fillStyle = 'rgba(24,14,6,.62)'; x.fillRect(bx + 5, by + 6, bw, bh); x.fillStyle = `rgb(${196 + q},${160 + q},${116 + q})`; x.fillRect(bx, by, bw, bh);
      x.fillStyle = 'rgba(80,50,24,.34)'; x.fillRect(bx + 3, by + 3, bw - 6, bh - 6); x.fillStyle = 'rgba(255,238,206,.5)'; x.fillRect(bx, by, bw, 1.8); x.fillRect(bx, by, 1.8, bh);
    }
    x.strokeStyle = 'rgba(24,14,6,.6)'; x.lineWidth = 10; x.strokeRect(ox - 8, oy - 7, tw + 4, th + 4); x.strokeStyle = '#c9a677'; x.lineWidth = 6; x.strokeRect(ox - 12, oy - 12, tw + 4, th + 4);
  }
  // trees stay near the edges, so nothing on the battlefield can be mistaken for troops
  for (let k = 0; k < 120; k++) {
    const tx = rand() * fw, ty = rand() * fh, side = Math.min(tx - M, fw - M - tx), mid = ty > M + 470 && ty < M + 1500; if (mid && side > 26) continue;
    if (sc.town !== 'none' && mid && (sc.town === 'left' ? tx < M + 140 : tx > fw - M - 140) && ty < M + 1000) continue;
    drawTree(x, tx, ty, 9 + rand() * 15, L.tree, rand);
  }
  if (riverX) for (let k = 0; k < 34; k++) { const y = rand() * fh; drawTree(x, riverX(y) + (rand() < .5 ? -1 : 1) * (56 + rand() * 26), y, 9 + rand() * 12, L.tree, rand) }
  return { canvas, margin, scale };
}
