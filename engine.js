// Turns a battle into moving pictures. render(ctx, time) draws one frame. Everything is worked out from the time,
// so the preview and the exported video are always identical.
const W = 1080, H = 1920, FPS = 30, END = 2.6;            // END: seconds the result stays on screen
const FONT = '"Barlow Condensed","Arial Narrow",sans-serif';
const FIELD = { x: 540, y: 968, w: 1010, h: 880 };         // the part of the frame that is free for the battlefield
const X = x => 90 + x * 9, Y = y => 540 + y * 9;           // battle file units to pixels

// Where a soldier stands: p is the unit's pose, u and v are the soldier's place in the unit (-0.5 to 0.5).
function place(p, u, v, sx, sy, out) {
  const bend = p[5] * Math.PI / 180, turn = p[4] * Math.PI / 180, c = Math.cos(turn), s = Math.sin(turn); let lx, ly;
  if (Math.abs(bend) < .01) { lx = u * p[2]; ly = v * p[3] } else { const R = p[2] / bend, q = R - v * p[3], a = u * bend; lx = q * Math.sin(a); ly = R - q * Math.cos(a) }
  out[0] = X(p[0] + lx * c - ly * s + sx * p[6]); out[1] = Y(p[1] + lx * s + ly * c + sy * p[6]);
}

// Lines "count" soldiers up in a unit of w x d pixels: ranks and files in blocks, with narrow lanes between the blocks.
const BLOCK = { inf: { file: 5, rank: 5.7, w: 96, d: 54, lane: 8 }, cav: { file: 8.4, rank: 15.6, w: 124, d: 70, lane: 11 } };
function headCount(unit, spread) {
  const w = unit.at[2] * 9, d = unit.at[3] * 9, B = BLOCK[unit.kind];
  if (B) return Math.max(6, Math.round(w * d * .86 / (B.file * B.rank * spread * spread)));
  if (unit.kind === 'char') return Math.max(5, Math.round(w / 27)); return unit.kind === 'cart' ? Math.max(3, Math.round(w / 21)) : unit.kind === 'gun' ? Math.max(2, Math.round(w / 46)) : Math.max(2, Math.round(w / 50)) * Math.max(1, Math.round(d / 26));
}
function lineUp(kind, w, d, count, phase) {
  const spots = [], B = BLOCK[kind];
  if (!B) { const rows = kind === 'eleph' ? Math.max(1, Math.round(d / 26)) : 1, each = Math.ceil(count / rows); for (let i = 0; i < count; i++) { const r = i / each | 0, c = i % each; spots.push([(c + .5 + (rows > 1 ? (r % 2 ? .22 : -.22) : 0)) / each - .5, (r + .5) / rows - .5]) } return spots }
  const files = clamp(Math.round(Math.sqrt(count * (w / d) * (B.rank / B.file))), 1, count), ranks = Math.ceil(count / files), cols = clamp(Math.round(w / B.w), 1, files), rows = clamp(Math.round(d / B.d), 1, ranks);
  const fp = (w - (cols - 1) * B.lane) / files, rp = (d - (rows - 1) * B.lane) / ranks;
  for (let i = 0; i < count; i++) {
    const k = i / files | 0, j = i % files, short = k === ranks - 1 ? (files - (count - k * files)) / 2 : 0, f = j + short, x = (f + .5) * fp + Math.min(cols - 1, Math.floor(f / files * cols)) * B.lane, y = (k + .5) * rp + Math.min(rows - 1, Math.floor(k / ranks * rows)) * B.lane;
    // a slight wave, so lines look like people and not like a printed grid
    spots.push([(x + Math.sin(y * .05 + phase) * 2.2 + Math.sin(x * .021 + phase * 2) * 1.4) / w - .5, (y + Math.sin(x * .035 + phase * 3) * 2.4 + Math.sin(x * .011 + phase) * 2.2) / d - .5]);
  }
  return spots;
}

function makePuff(light, dark) {
  const c = newCanvas(160, 160), x = c.getContext('2d'), rand = rng(5);
  for (let i = 0; i < 34; i++) { const k = i / 33, a = rand() * 7, d = Math.sqrt(rand()) * 42, r = 20 + rand() * 20, px = 80 + Math.cos(a) * d - k * 7, py = 80 + Math.sin(a) * d - k * 7, g = x.createRadialGradient(px, py, 0, px, py, r), col = light.map((v, j) => lerp(dark[j], v, k) | 0); g.addColorStop(0, `rgba(${col},.24)`); g.addColorStop(.6, `rgba(${col},.1)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, 160, 160) }
  return c;
}

function buildReel(sc, total) {
  const n = sc.phases.length, dur = (total - END) / n, T = n * dur, rand = rng(11), land = makeLand(sc, W, H), out = [0, 0], pose = new Array(7);

  // ---- units and soldiers ----
  const order = ['inf', 'cav', 'char', 'eleph', 'cart', 'gun'], units = sc.units.map(u => ({ ...u, keys: [u.at], men: [] })).sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind)), byId = Object.fromEntries(units.map(u => [u.id, u]));
  for (const p of sc.phases) for (const u of units) u.keys.push(p.to && p.to[u.id] || u.keys[u.keys.length - 1]);
  const size = units.reduce((a, u) => a + headCount(u, 1), 0), spread = Math.max(1, Math.sqrt(size / 10000)), sprites = {}, men = [];
  const share = [[1, 1], ...sc.phases.map(p => p.alive || p.left.map((l, i) => clamp(l / sc.sides[i].count, 0, 1)))];
  for (const u of units) {
    const fixed = u.fixed = u.kind === 'cart' || u.kind === 'gun', count = headCount(u, spread), far = () => (rand() + rand() + rand() - 1.5) * 24, wave = rand() * 6; u.sprite = sprites[u.kind + u.side] ||= makeSprites(u.kind, sc.sides[u.side].color);
    for (let i = 0; i < count; i++) { const m = { u, at: [], sx: far(), sy: far(), jx: (rand() - .5) * 2.3, jy: (rand() - .5) * 2.3, lag: 0, fate: rand(), v: rand() * 3 | 0, ph: rand() * 7, x: 0, y: 0, d: 0, on: true, dead: null }; men.push(m); u.men.push(m) }
    // when each soldier falls: the unit loses exactly the share the battle file asks for
    if (!fixed) u.men.slice().sort((a, b) => a.fate - b.fate).forEach((m, i) => { const k = (i + .5) / count; for (let p = 0; p < n; p++) { const a = share[p][u.side], b = share[p + 1][u.side]; if (k > b && k <= a) { m.dead = { t: (p + (a - k) / (a - b)) * dur, x: 0, y: 0, d: rand() * 16 | 0 }; break } } });
    // places in the formation for every phase; ranks close up when the shape changes or many have fallen
    let shape = 0, strong = 0;
    u.keys.forEach((k, i) => {
      const w = k[2] * 9, d = k[3] * 9, up = u.men.filter(m => !m.dead || m.dead.t > i * dur), ratio = w / d / (shape || 1);
      if (i && (fixed || !up.length || ratio < 1.4 && ratio > .7 && up.length > strong * .88)) { for (const m of u.men) m.at.push(m.at[i - 1]); return }
      const byPlace = (a, b) => a[0] - b[0] || a[1] - b[1], files = i ? Math.sqrt(strong * shape * 1.4) : 1, spots = lineUp(u.kind, w, d, up.length, wave).map(p => [Math.round(p[0] * Math.sqrt(up.length * w / d * 1.4)), p[1], p]).sort(byPlace);
      const team = i ? up.map(m => [Math.round(m.at[i - 1][0] * files), m.at[i - 1][1], m]).sort(byPlace).map(q => q[2]) : up; team.forEach((m, j) => { m.at[i] = spots[j][2] }); for (const m of u.men) m.at[i] ||= m.at[i - 1] || [0, 0]; shape = w / d; strong = up.length;
    });
    for (const m of u.men) m.lag = rand() * .1 + (m.at[0][1] + .5) * .08;
  }
  const moveTo = (m, t) => {
    const f = clamp(t / dur, 0, n - 1e-6), i = f | 0, a = m.u.keys[i], b = m.u.keys[i + 1], P = m.at[i], Q = m.at[i + 1]; let p = a, u = P[0], v = P[1];
    if (a !== b || P !== Q) { const q = clamp((f - i) * 1.2 - m.lag, 0, 1), e = q * .4 + smooth(q) * .6; for (let j = 0; j < 7; j++) pose[j] = a[j] + (b[j] - a[j]) * e; p = pose; u += (Q[0] - u) * e; v += (Q[1] - v) * e }
    place(p, u, v, m.sx, m.sy, out); if (!m.u.fixed) { out[0] += m.jx; out[1] += m.jy }
  };
  for (const m of men) if (m.dead) { moveTo(m, m.dead.t); m.dead.x = out[0]; m.dead.y = out[1] }
  const along = (list, t) => { const f = clamp(t / dur, 0, n), i = Math.min(n - 1, f | 0); return lerp(list[i], list[i + 1], f - i) };
  const centre = (u, t) => { const f = clamp(t / dur, 0, n - 1e-6), i = f | 0, e = smooth(f - i), a = u.keys[i], b = u.keys[i + 1]; return [X(lerp(a[0], b[0], e)), Y(lerp(a[1], b[1], e)), lerp(a[6], b[6], e)] };

  // ---- arrows, cannon fire and dust ----
  const fx = [], pick = (u, t) => { for (let k = 0; k < 8; k++) { const m = u.men[rand() * u.men.length | 0]; if (!m.dead || m.dead.t > t) return m } return u.men[0] };
  sc.phases.forEach((p, i) => (p.fx || []).forEach(([type, a, b], k) => {
    const from = byId[a], to = byId[b]; if (!from || !to) return; const t0 = i * dur, guns = type === 'guns';
    if (guns) for (let v = 0; v < 3; v++) from.men.forEach((m, j) => { const t = t0 + dur * (.1 + v * .29) + (j % 4) * .11 + rand() * .09; moveTo(m, t); const x0 = out[0], y0 = out[1]; moveTo(pick(to, t), t + .4); fx.push({ guns, t, x0, y0, x1: out[0], y1: out[1], z: rand() }) });
    else for (let t = t0 + dur * .1 + k * .22; t < t0 + dur * .9; t += .92) for (let j = 0; j < 20; j++) { const ts = t + rand() * .16; moveTo(pick(from, ts), ts); const x0 = out[0], y0 = out[1]; moveTo(pick(to, ts), ts + .8); fx.push({ guns, t: ts, x0, y0, x1: out[0] + rand() * 16 - 8, y1: out[1] + rand() * 16 - 8, z: rand() }) }
  }));
  const dust = [], movers = units.filter(u => !u.fixed);
  for (let t = 0; t < T; t += .016) { const u = movers[rand() * movers.length | 0], m = pick(u, t); moveTo(m, t); const x0 = out[0], y0 = out[1]; moveTo(m, t - .4); const speed = Math.hypot(x0 - out[0], y0 - out[1]); if (speed > 5) dust.push({ t, x: x0, y: y0, s: (u.kind === 'inf' ? .55 : .8) + rand() * .5, a: clamp(speed / 46, .12, .7), d: rand() }) }
  const snow = sc.terrain === 'snow', dustPuff = snow ? makePuff([255, 255, 255], [206, 216, 228]) : makePuff([240, 214, 168], [176, 140, 92]), smokePuff = makePuff([255, 255, 253], [170, 168, 166]);
  const fallen = sc.sides.map(s => { const c = newCanvas(16 * 16, 16), x = c.getContext('2d'); for (let d = 0; d < 16; d++) { x.setTransform(1, 0, 0, 1, d * 16 + 8, 8); x.rotate(d / 16 * Math.PI); x.fillStyle = 'rgba(28,17,7,.6)'; x.fillRect(-4, -1.2, 8.5, 3.4); x.fillStyle = tone(s.color, .24); x.fillRect(-3.4, -1.3, 5.6, 2.4) } return c });

  // ---- camera: at the end of each phase it frames the troops that are still in the fight ----
  const shots = Array.from({ length: n + 1 }, (_, i) => {
    const xs = [], ys = [], t = i * dur; for (const m of men) { const k = m.u.keys[i]; if (k[6] >= .4 || m.dead && m.dead.t <= t) continue; place(k, m.at[i][0], m.at[i][1], 0, 0, out); if (out[0] < X(-6) || out[0] > X(106) || out[1] < Y(-5) || out[1] > Y(106)) continue; xs.push(out[0]); ys.push(out[1]) }
    if (!xs.length) return [1, FIELD.x, FIELD.y];  xs.sort((a, b) => a - b); ys.sort((a, b) => a - b); const lo = xs.length * .004 | 0, hi = xs.length - 1 - lo, seeTown = i < 3 ? sc.town : ''; let x0 = xs[lo], x1 = xs[hi]; if (seeTown === 'left') x0 = Math.min(x0, 18); if (seeTown === 'right') x1 = Math.max(x1, W - 18); const bw = x1 - x0 + 56, bh = ys[hi] - ys[lo] + 96;
    const mid = (x0 + x1) / 2; return [clamp(Math.min(FIELD.w / bw, FIELD.h / bh), 1, 1.62), sc.town === 'left' ? Math.min(mid, 540) : sc.town === 'right' ? Math.max(mid, 540) : mid, (ys[hi] + ys[lo]) / 2];
  });
  const hold = (s) => { const M = land.margin - 6, z = s[0]; return [z, clamp(s[1], FIELD.x / z - M, W + M - (W - FIELD.x) / z), clamp(s[2], FIELD.y / z - M, H + M - (H - FIELD.y) / z)] };
  for (let i = 0; i < shots.length; i++) shots[i] = hold(shots[i]);
  const camera = t => { const f = clamp(t / dur, 0, n), i = Math.min(n - 1, f | 0), e = smooth(clamp(f - i, 0, 1)), a = shots[i], b = shots[i + 1], end = clamp((t - T) / END, 0, 1) * .03; return hold([lerp(a[0], b[0], e) + end, lerp(a[1], b[1], e), lerp(a[2], b[2], e)]) };

  // ---- movement arrows for the named units that travel far in a phase ----
  const spot = id => { const m = /^(-?[\d.]+),(-?[\d.]+)$/.exec(id); return m ? { point: [X(+m[1]), Y(+m[2])], men: [], fixed: true } : byId[id] }, named = sc.phases.map(p => (p.tags || []).map(([id, text]) => [spot(id), text]).filter(g => g[0]).slice(0, 2));
  const reach = (k, dx, dy) => { const a = k[4] * Math.PI / 180; return Math.abs(k[5]) > 100 ? k[3] * 9 : (Math.abs(dx * Math.cos(a) + dy * Math.sin(a)) * k[2] + Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) * k[3]) * 4.5 };
  const paths = named.map((list, i) => list.map(g => g[0]).filter(u => !u.fixed).map(u => {
    const a = u.keys[i], b = u.keys[i + 1], x0 = X(a[0]), y0 = Y(a[1]), len = Math.hypot(X(b[0]) - x0, Y(b[1]) - y0); if (len < 90 || b[6] > .45) return null;
    const dx = (X(b[0]) - x0) / len, dy = (Y(b[1]) - y0) / len, s = reach(a, dx, dy) + 10, cam = camera((i + .5) * dur), low = (1405 - FIELD.y) / cam[0] + cam[2], high = (540 - FIELD.y) / cam[0] + cam[2];
    let e = len + reach(b, dx, dy) + 34, friends = 0; if (dy > .05) e = Math.min(e, (low - y0) / dy); if (dy < -.05) e = Math.min(e, (high - y0) / dy); if (e - s < 120) return null;
    for (const m of men) { if (m.u === u || m.u.side !== u.side) continue; moveTo(m, (i + .5) * dur); const px = out[0] - x0, py = out[1] - y0, f = px * dx + py * dy; if (f > s && f < e && Math.abs(py * dx - px * dy) < 34) friends++ }
    return friends > 1 ? null : { x: x0 + dx * s, y: y0 + dy * s, dx, dy, a: Math.atan2(dy, dx), len: e - s, color: sc.sides[u.side].color };
  }).filter(Boolean));

  // ---- name tags: placed above or below, where they hide the fewest troops, arrows and other tags ----
  const extent = (u, t) => { if (u.point) { const [px, py] = u.point; return { l: px, r: px, t: py, b: py } } const xs = [], ys = []; for (const m of u.men) { if (m.dead && m.dead.t <= t) continue; moveTo(m, t); xs.push(out[0]); ys.push(out[1]) } if (!xs.length) return null; xs.sort((a, b) => a - b); ys.sort((a, b) => a - b); const q = xs.length * .04 | 0, e = xs.length - 1 - q; return { l: xs[q], r: xs[e], t: ys[q], b: ys[e] } };
  const TAG = 40, measure = newCanvas(4, 4).getContext('2d'), tags = named.map((list, i) => {
    const t = (i + .7) * dur, cam = camera(t), sx = v => (v - cam[1]) * cam[0] + FIELD.x, sy = v => (v - cam[2]) * cam[0] + FIELD.y, spots = []; for (const m of men) { if (m.dead && m.dead.t <= t) continue; moveTo(m, t); spots.push(sx(out[0]), sy(out[1]), m.u.fixed ? 8 : 1) }
    for (const p of paths[i]) for (let k = 0; k <= p.len; k += 12) spots.push(sx(p.x + p.dx * k), sy(p.y + p.dy * k), 7);
    const choices = list.map(([u, text]) => { const box = extent(u, t); if (!box) return []; measure.font = `700 ${TAG}px ${FONT}`; const w = measure.measureText(text).width + 40, mid = clamp(sx((box.l + box.r) / 2), 60, W - 60), x = clamp(mid - w / 2, 26, W - 26 - w), all = [];
      for (const side of [-1, 1]) for (const gap of [62, 100, 140, 185, 230]) { const edge = side < 0 ? sy(box.t) : sy(box.b), y = edge + side * gap; let c = gap * .16 + (y < 526 || y > 1408 ? 1e5 : 0); for (let k = 0; k < spots.length; k += 3) if (spots[k] > x - 6 && spots[k] < x + w + 6 && Math.abs(spots[k + 1] - y) < 36) c += spots[k + 2]; all.push({ u, text, w, side, gap, x, y, edge, mid, c }) } return all }).filter(l => l.length);
    if (!choices.length) return []; const best = l => l.reduce((a, b) => b.c < a.c ? b : a); if (choices.length < 2) return [best(choices[0])];
    const cuts = (g, h) => g.mid > h.x - 14 && g.mid < h.x + h.w + 14 && Math.min(g.edge, g.y) < h.y + 32 && Math.max(g.edge, g.y) > h.y - 32, clash = (g, h) => (Math.abs(g.y - h.y) < 76 && g.x < h.x + h.w + 14 && h.x < g.x + g.w + 14 ? 1e4 : 0) + (cuts(g, h) ? 500 : 0) + (cuts(h, g) ? 500 : 0);
    let pair = null; for (const g of choices[0]) for (const h of choices[1]) { const c = g.c + h.c + clash(g, h); if (!pair || c < pair.c) pair = { c, g, h } } return [pair.g, pair.h];
  });

  const left = [0, 1].map(s => [sc.sides[s].count, ...sc.phases.map(p => p.left[s])]), dusk = [0, ...sc.phases.map(p => p.dusk || 0)], foe = [1, 0].map(s => units.filter(u => u.side === s && u.men.length).sort((a, b) => b.men.length - a.men.length)[0]);
  const hud = sc.sides.map(s => tone(s.color, .61, 1, .88)), number = v => Math.round(v).toLocaleString('en-US'), mass = newCanvas(W / 4, H / 4), mx = mass.getContext('2d'), fat = { inf: 6.4, cav: 9, char: 15, eleph: 24, cart: 17, gun: 13 };
  const nightTint = k => (k < .5 ? [0, 1, 2].map(i => lerp(255, [246, 208, 170][i], k * 2)) : [0, 1, 2].map(i => lerp([246, 208, 170][i], [104, 120, 178][i], k * 2 - 1)));

  function render(x, time) {
    const t = Math.min(time, T), pi = Math.min(n - 1, t / dur | 0), pt = time - pi * dur, phase = sc.phases[pi], [z, cx, cy] = camera(time), ox = FIELD.x - cx * z, oy = FIELD.y - cy * z, night = along(dusk, t);
    const plain = () => x.setTransform(1, 0, 0, 1, 0, 0), world = () => x.setTransform(z, 0, 0, z, ox, oy), tint = k => { if (night <= 0) return; const c = nightTint(night).map(v => lerp(255, v, k) | 0); plain(); x.globalAlpha = 1; x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${c})`; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over' };
    x.globalAlpha = 1; x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'medium'; world(); x.drawImage(land.canvas, -land.margin, -land.margin, land.canvas.width / land.scale, land.canvas.height / land.scale);
    tint(1); world();

    // dust that hangs behind moving troops, drawn under them so it never hides them
    for (const d of dust) { const g = (time - d.t) / 1.9; if (g < 0 || g > 1) continue; const r = (22 + g * 58) * d.s; x.globalAlpha = d.a * .62 * Math.sin(Math.PI * Math.sqrt(g)); x.drawImage(dustPuff, d.x - r + g * 12 * (d.d - .3), d.y - r - g * 12, 2 * r, 2 * r) }

    // movement arrows on the ground
    const show = time < T ? clamp(pt / .3, 0, 1) * clamp((dur - pt) / .45, 0, 1) : 0;
    for (const p of paths[pi]) { const L = p.len * smooth(clamp(pt / (dur * .5), 0, 1)); if (L < 46 || !show) continue; const head = Math.min(50, L * .5), b = L - head; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = show * .82; x.beginPath(); x.moveTo(0, -9); x.lineTo(b, -15); x.lineTo(b - 7, -36); x.lineTo(L, 0); x.lineTo(b - 7, 36); x.lineTo(b, 15); x.lineTo(0, 9); x.closePath(); x.fillStyle = tone(p.color, .42, 1, 1.1); x.fill(); x.lineWidth = 3.4; x.lineJoin = 'round'; x.strokeStyle = 'rgba(255,248,232,.92)'; x.stroke(); x.restore() }

    // where everyone is now
    const goal = [centre(foe[0], t), centre(foe[1], t)];
    for (const u of units) { const F = goal[u.side]; for (const m of u.men) {
      if (m.on = !(m.dead && time > m.dead.t)) { moveTo(m, t); let px = out[0], py = out[1], a; if (py > Y(125) || py < Y(-34) || px < -160 || px > W + 160) { m.on = false; continue }
        if (u.kind === 'cart') a = 0; else { const ex = (F[0] - px) * .42, ey = F[1] - py, el = Math.hypot(ex, ey) || 1; if (u.fixed) a = Math.atan2(ey, ex); else { moveTo(m, t + .3); const vx = out[0] - px, vy = out[1] - py; a = Math.atan2(vy + ey / el * 9, vx + ex / el * 9) + Math.sin(time * 2.2 + m.ph) * .1; px += Math.sin(time * 3 + m.ph) * .55; py += Math.cos(time * 2.6 + m.ph * 1.7) * .55 } }
        m.x = px * z + ox; m.y = py * z + oy; m.d = (Math.round(a / (2 * Math.PI) * DIRS) % DIRS + DIRS) % DIRS }
    } }

    // the fallen, fading so they do not look like units
    plain(); for (const m of men) if (m.dead && time > m.dead.t) { const s = 15 * z; x.globalAlpha = lerp(.75, .13, clamp((time - m.dead.t) / 2.4, 0, 1)); x.drawImage(fallen[m.u.side], m.dead.d * 16, 0, 16, 16, m.dead.x * z + ox - s / 2, m.dead.y * z + oy - s / 2, s, s) }

    // a dark, solid mass under every unit: first its shadow, then its own colour
    const thin = u => { const s = centre(u, t)[2]; return s > .8 ? clamp((1 - s) * 2.3, 0, 1) : clamp(1.3 - s * 1.05, .46, 1) };
    for (const pass of [0, 1]) {
      mx.clearRect(0, 0, mass.width, mass.height); for (const u of units) { const s = fat[u.kind] * z / 4, o = pass ? 0 : (u.kind === 'inf' ? 4.5 : 6.5) * z / 4; mx.globalAlpha = thin(u); mx.fillStyle = pass ? (u.kind === 'cart' || u.kind === 'gun' ? 'rgb(36,23,9)' : tone(sc.sides[u.side].color, .17)) : 'rgb(22,13,5)'; for (const m of u.men) if (m.on) mx.fillRect(m.x / 4 - s / 2 + o, m.y / 4 - s / 2 + o, s, s) }
      x.globalAlpha = pass ? .84 : .56; x.drawImage(mass, 0, 0, W, H);
    }
    x.imageSmoothingQuality = 'low'; for (const u of units) { const { canvas, size, cell } = u.sprite, s = size * z; x.globalAlpha = thin(u); for (const m of u.men) if (m.on) x.drawImage(canvas, m.d * cell, m.v * cell, cell, cell, m.x - s / 2, m.y - s / 2, s, s) }
    world(); for (const d of dust) { const g = (time - d.t) / 1.9; if (g < 0 || g > 1 || d.d > .4) continue; const r = (26 + g * 60) * d.s; x.globalAlpha = d.a * .1 * Math.sin(Math.PI * Math.sqrt(g)); x.drawImage(dustPuff, d.x - r, d.y - r - g * 18, 2 * r, 2 * r) }

    // arrows and cannon fire
    x.lineCap = 'round';
    for (const f of fx) { const g = time - f.t; if (g < 0 || g > 2.4) continue;
      if (!f.guns) { if (g > .8) continue; const k = g / .8, at = q => [lerp(f.x0, f.x1, q), lerp(f.y0, f.y1, q) - Math.sin(q * Math.PI) * 54], a = at(k), b = at(Math.max(0, k - .05)), L = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, ux = (a[0] - b[0]) / L * 14, uy = (a[1] - b[1]) / L * 14, gx = lerp(f.x0, f.x1, k), gy = lerp(f.y0, f.y1, k);
        x.globalAlpha = .3; x.strokeStyle = '#1c1005'; x.lineWidth = 2; x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx - ux * .8, gy - uy * .8); x.stroke(); x.globalAlpha = 1; x.strokeStyle = '#2a1a0b'; x.lineWidth = 3; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(a[0] - ux, a[1] - uy); x.stroke(); x.strokeStyle = '#fff4d8'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(a[0] - ux, a[1] - uy); x.stroke(); continue }
      const a = Math.atan2(f.y1 - f.y0, (f.x1 - f.x0) * .42), c = Math.cos(a), s = Math.sin(a), k = g / 2.4, r = 15 + Math.sqrt(k) * 52, o = 34 + Math.sqrt(k) * 44; x.globalAlpha = .95 * (1 - k) ** 1.3; x.drawImage(smokePuff, f.x0 + c * o - r + k * 16, f.y0 + s * o - r - k * 14, 2 * r, 2 * r);
      if (g < .12) { const gx = f.x0 + c * 30, gy = f.y0 + s * 30, fl = x.createRadialGradient(gx, gy, 0, gx, gy, 40); fl.addColorStop(0, '#fffbe6'); fl.addColorStop(.3, 'rgba(255,196,84,.95)'); fl.addColorStop(1, 'rgba(255,120,20,0)'); x.globalAlpha = 1; x.fillStyle = fl; x.fillRect(gx - 40, gy - 40, 80, 80) }
      if (g < .34) { const q = g / .34, bx = lerp(f.x0, f.x1, q), by = lerp(f.y0, f.y1, q); x.globalAlpha = .9; x.fillStyle = '#17110b'; x.beginPath(); x.arc(bx, by, 4, 0, 7); x.fill() } else if (g < 1.3) { const q = (g - .34) / .96, d = 8 + Math.sqrt(q) * 32; x.globalAlpha = .9 * (1 - q); x.drawImage(dustPuff, f.x1 - d, f.y1 - d - q * 8, 2 * d, 2 * d) }
    }
    tint(.3); plain(); x.globalAlpha = 1;
    for (const side of [0, W]) { const e = x.createLinearGradient(side, 0, side ? W - 150 : 150, 0); e.addColorStop(0, 'rgba(16,9,3,.3)'); e.addColorStop(1, 'rgba(16,9,3,0)'); x.fillStyle = e; x.fillRect(side ? W - 150 : 0, 0, 150, H) }

    x.textBaseline = 'middle';
    if (sc.townName && time < dur * 2.2) { const right = sc.town === 'right', y = 1010 * z + oy; x.globalAlpha = clamp((dur * 2.2 - time) / .5, 0, 1); x.font = `700 36px ${FONT}`; x.textAlign = right ? 'right' : 'left'; x.lineWidth = 7; x.lineJoin = 'round'; x.strokeStyle = 'rgba(28,17,6,.8)'; x.strokeText(sc.townName, right ? W - 22 : 22, y); x.fillStyle = '#fff'; x.fillText(sc.townName, right ? W - 22 : 22, y) }
    // text at the top and bottom
    let g = x.createLinearGradient(0, 0, 0, 570); g.addColorStop(0, 'rgba(17,11,6,.96)'); g.addColorStop(.74, 'rgba(17,11,6,.82)'); g.addColorStop(1, 'rgba(17,11,6,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 570);
    g = x.createLinearGradient(0, 1380, 0, H); g.addColorStop(0, 'rgba(17,11,6,0)'); g.addColorStop(.17, 'rgba(17,11,6,.8)'); g.addColorStop(1, 'rgba(17,11,6,.96)'); x.fillStyle = g; x.fillRect(0, 1380, W, 540);
    x.textBaseline = 'middle';
    // name tags
 const seen = time < T ? clamp((pt - .2) / .3, 0, 1) * clamp((dur - pt) / .25, 0, 1) : 1, used = [];
    for (const g of tags[pi]) { const b = extent(g.u, t); if (!b || !seen) continue; const sx = v => v * z + ox, sy = v => v * z + oy, mid = clamp(sx((b.l + b.r) / 2), 60, W - 60), edge = g.side < 0 ? sy(b.t) : sy(b.b), bx = clamp(mid - g.w / 2, 26, W - 26 - g.w); let y = clamp(edge + g.side * g.gap, 526, 1408); for (const q of used) if (Math.abs(q.y - y) < 66 && bx < q.x + q.w + 10 && q.x < bx + g.w + 10) y = clamp(q.y + (g.side < 0 ? -68 : 68), 526, 1408); used.push({ x: bx, y, w: g.w }); if (edge < 470 || edge > 1480) continue;
      const py = edge - g.side * 9, px = clamp(mid, bx + 22, bx + g.w - 22); x.globalAlpha = seen; x.strokeStyle = 'rgba(20,12,5,.55)'; x.lineWidth = 8; x.beginPath(); x.moveTo(px, py); x.lineTo(px, y); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(px, py, 9, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.fillRect(bx - 3, y - 32, g.w + 6, 64); x.fillStyle = g.u.point ? '#2b2015' : tone(sc.sides[g.u.side].color, .29, 1, 1.1); x.fillRect(bx, y - 29, g.w, 58); x.fillStyle = '#fff'; x.textAlign = 'left'; x.font = `700 ${TAG}px ${FONT}`; x.fillText(g.text, bx + 20, y + 3) }
    x.globalAlpha = 1;

    x.textBaseline = 'alphabetic'; const write = (text, px, py, font, color, align, max) => { x.font = `${font}px ${FONT}`; x.fillStyle = color; x.textAlign = align; x.fillText(text, px, py, max) };
    write(sc.title, 540, 180, '700 132', '#fff', 'center', 960); write(sc.date, 540, 236, '500 46', '#f1e5cd', 'center', 900);
    const now = [along(left[0], t), along(left[1], t)], k = sc.sides.some(q => q.unknown) ? .5 : clamp(now[0] / (now[0] + now[1] || 1), .035, .965), split = 60 + 960 * k;
    write(sc.sides[0].name, 60, 312, '700 46', hud[0], 'left', 465); write(sc.sides[1].name, 1020, 312, '700 46', hud[1], 'right', 465); [0, 1].forEach(i => sc.sides[i].unknown ? write('Size not known', i ? 1020 : 60, 390, '700 60', '#fff', i ? 'right' : 'left', 460) : write(number(now[i]), i ? 1020 : 60, 398, '700 96', '#fff', i ? 'right' : 'left', 460));
    x.fillStyle = hud[0]; x.fillRect(60, 420, split - 64, 16); x.fillStyle = hud[1]; x.fillRect(split + 4, 420, 1016 - split, 16); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(split, 412); x.lineTo(split + 14, 428); x.lineTo(split, 444); x.lineTo(split - 14, 428); x.fill();
    if (sc.sides[0].note) write(sc.sides[0].note, 60, 482, '500 37', '#f1e5cd', 'left', 465); if (sc.sides[1].note) write(sc.sides[1].note, 1020, 482, '500 37', '#f1e5cd', 'right', 465);
    const done = time >= T, a = clamp((done ? time - T : pt) / .3, 0, 1), dy = (1 - smooth(a)) * 24; x.globalAlpha = a;
    if (done) { x.font = `700 108px ${FONT}`; const w = Math.min(980, x.measureText(sc.result).width + 90); x.fillStyle = '#fff'; x.fillRect(536 - w / 2, 1482 + dy, w + 8, 148); x.fillStyle = sc.draw ? '#4a3c2c' : tone(sc.sides[sc.winner].color, .36, 1, 1.1); x.fillRect(540 - w / 2, 1486 + dy, w, 140); write(sc.result, 540, 1593 + dy, '700 108', '#fff', 'center', 920) }
    else { write(phase.title, 540, 1562 + dy, '700 96', '#fff', 'center', 970); if (phase.cap) write(phase.cap, 540, 1624 + dy, '500 46', '#f6ead3', 'center', 980) }
    x.globalAlpha = 1; for (let i = 0; i < n; i++) { const w = 760 / n, px = 160 + i * w; x.fillStyle = 'rgba(255,255,255,.26)'; x.fillRect(px + 4, 1662, w - 8, 8); x.fillStyle = '#fff'; x.fillRect(px + 4, 1662, (w - 8) * clamp((time - i * dur) / dur, 0, 1), 8) }
    write(sc.sides.every(q => q.unknown) ? 'Movement is simulated.' : sc.still ? 'Army sizes are estimates. Movement is simulated.' : 'Troops still fighting, estimated. Movement is simulated.', 540, 1718, '500 31', '#d3c7b0', 'center', 900);
  }
  return { render, camera, troops: men, total, dur, T, men: men.length, guns: fx.filter(f => f.guns).map(f => f.t).sort((a, b) => a - b), hits: sc.phases.map((_, i) => i * dur) };
}
