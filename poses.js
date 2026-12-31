// Skeleton movement. Every clip is worked out once and stored as a table of bone positions that the graphics card reads.
const TAU = Math.PI * 2, wave = (p, o = 0) => Math.sin((p + o) * TAU), ease = k => k * k * (3 - 2 * k), mixn = (a, b, k) => a + (b - a) * k;

// One leg over a stride: on the ground it moves back, then it folds and swings forward. Returns [swing, fold].
function stride(p, ground, front, back) {
  p = ((p % 1) + 1) % 1; if (p < ground) return [mixn(front, back, p / ground), 0];
  const q = (p - ground) / (1 - ground); return [mixn(back, front, ease(q)), Math.sin(Math.PI * Math.pow(q, .8))];
}

const RIDER = {
  rest: { RA1: [0, 0, 0], RA2: [0, 0, 0], weapon: [0, 0, 1.42] },
  hold: { RA1: [0, 0, .12], RA2: [0, 0, .05], weapon: [0, 0, 0] },
  lance: { RA1: [0, 0, -.1], RA2: [0, 0, .12], weapon: [0, .05, .16] },
  sword: (p) => { const s = Math.sin(p * TAU), d = Math.max(0, Math.sin(p * TAU + .7)); return { torso: [.10 * s, -.18 * s, 0], RA1: [-.5, 0, 1.2 + .75 * d], RA2: [0, 0, .75 - .5 * d], weapon: [0, 0, .25 - .95 * (1 - d)] } },
  bow: (p) => { const d = p < .55 ? ease(p / .55) : p < .62 ? 1 - (p - .55) / .07 : 0; return { torso: [0, .35, 0], rhead: [0, .15, .05], LA1: [.0, .28, 1.28], LA2: [0, -.62, .15], RA1: [-.35, .55 + .5 * d, 1.15], RA2: [0, 1.35 + .75 * d, .25], weapon: [0, 0, 1.4] } }
};
function horsePose(kind, p, arm) {
  const o = { root: [0, 0, 0], body: [0, 0, 0] }, legs = (g, ph, F, B, hf, hb, foldF, foldB) => {
    for (const [n, f] of [['FR', ph[0]], ['FL', ph[1]]]) { const [s, k] = stride(p + f, g, F, B); o[n + '1'] = [0, 0, s + k * .18]; o[n + '2'] = [0, 0, -k * foldF]; o[n + '3'] = [0, 0, -k * .7 + (k ? 0 : .12)] }
    for (const [n, f] of [['HR', ph[2]], ['HL', ph[3]]]) { const [s, k] = stride(p + f, g, hf, hb); o[n + '1'] = [0, 0, s + k * .22]; o[n + '2'] = [0, 0, -k * foldB]; o[n + '3'] = [0, 0, k * foldB * .85]; o[n + '4'] = [0, 0, -k * .8] }
  };
  const w1 = wave(p), w2 = wave(p, .25);
  if (kind === 'gallop') {
    legs(.30, [.50, .62, .98, .12], .78, -.72, .62, -.80, 1.55, 1.05); o.root[1] = .055 + .075 * wave(p, .30); o.body = [0, 0, .075 * wave(p, .02)];
    o.neck = [0, 0, -.34 - .13 * wave(p, .10)]; o.head = [0, 0, .20 + .10 * wave(p, .18)]; o.tail1 = [0, .12 * w1, -.95 - .12 * w2]; o.tail2 = [0, .22 * w1, -.25]; o.torso = [0, 0, -.30 - .07 * wave(p, .02)]; o.rhead = [0, 0, .20]; o.LA1 = [0, 0, .30 + .15 * w1]; o.LA2 = [0, 0, -.10];
  } else if (kind === 'walk') {
    legs(.62, [.25, .75, 0, .5], .36, -.34, .34, -.36, .75, .55); o.root[1] = .008 * wave(p * 2); o.neck = [0, 0, -.10 - .06 * wave(p * 2, .1)]; o.head = [0, 0, .06 * wave(p * 2)]; o.tail1 = [0, .10 * w1, -.12]; o.tail2 = [0, .16 * w2, 0]; o.torso = [0, .03 * w1, -.03]; 
  } else if (kind === 'fight') {
    legs(.80, [.25, .75, 0, .5], .16, -.14, .14, -.16, .9, .4); o.neck = [0, .10 * w1, .10 + .10 * w2]; o.head = [0, .10 * w2, -.18]; o.tail1 = [0, .30 * w1, -.35]; o.tail2 = [0, .30 * w2, -.1]; o.body = [0, 0, .03 * w1]; o.torso = [0, 0, -.10];
  } else { // idle
    o.neck = [0, .05 * w1, .03 * w2 - .02]; o.head = [0, .04 * w2, .06 * w1]; o.tail1 = [0, .10 * w1, 0]; o.tail2 = [0, .16 * w2, 0]; o.FR1 = [0, 0, .03]; o.HL1 = [0, 0, -.06]; o.HL2 = [0, 0, .10]; o.torso = [.02 * w1, .05 * w2, 0]; o.rhead = [0, .18 * w2, 0];
  }
  const a = typeof RIDER[arm] === 'function' ? RIDER[arm](p) : RIDER[arm]; for (const k in a) o[k] = o[k] ? o[k].map((v, i) => v + a[k][i]) : a[k]; return o;
}
function horseFall(p) { // rolls on to its side, the rider thrown forward
  const k = ease(Math.min(1, p * 1.15)), o = horsePose('gallop', .35 + p * .3, 'rest'), r = 1 - k; for (const n in o) if (n !== 'root') o[n] = o[n].map(v => v * (r * .8 + .2));
  o.body = [-1.45 * k, 0, -.25 * Math.sin(k * Math.PI)]; o.root = [k * 1.2, -.80 * k + .10 * Math.sin(k * Math.PI), 0]; o.neck = [0, -.25 * k, -.55 * k]; o.head = [0, 0, .25 * k]; o.tail1 = [0, 0, -.5 * k]; o.tail2 = [0, .2 * k, 0]; o.FR1 = [0, 0, .5 * k]; o.FR2 = [0, 0, -.7 * k]; o.FL1 = [0, 0, .15 * k]; o.HR1 = [0, 0, -.25 * k]; o.HL1 = [0, 0, .2 * k]; o.torso = [-.45 * k, 0, -1.15 * k]; o.rhead = [.3 * k, 0, 0]; o.weapon = [0, .6 * k, .4 * k]; return o;
}

const m4 = { // small helpers for 3x4 matrices stored as [r00 r01 r02 tx, r10 ... , r20 ...]
  mul(a, b) { const o = new Array(12); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0); return o },
  turn([rx, ry, rz], [px, py, pz], t = [0, 0, 0]) { const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz), R = [c * e, -c * f, d, a * f + b * d * e, a * e - b * d * f, -b * c, b * f - a * d * e, b * e + a * d * f, a * c]; const o = []; for (let r = 0; r < 3; r++) o.push(R[r * 3], R[r * 3 + 1], R[r * 3 + 2], [px, py, pz][r] + t[r] - (R[r * 3] * px + R[r * 3 + 1] * py + R[r * 3 + 2] * pz)); return o }
};
// clips: { name: [frames, p => pose] }. Returns the table and where each clip starts.
function bakePoses(bones, clips) {
  const rows = Object.values(clips).reduce((a, c) => a + c[0], 0), W = bones.length * 3, data = new Float32Array(W * rows * 4), start = {}; let row = 0;
  for (const name in clips) { const [n, f, once] = clips[name]; start[name] = { row, n, once: !!once }; for (let i = 0; i < n; i++, row++) { const pose = f(once ? i / (n - 1) : i / n), M = []; bones.forEach(([b, parent, pivot], k) => { const L = m4.turn(pose[b] || [0, 0, 0], pivot, parent < 0 ? pose.root : undefined); M[k] = parent < 0 ? L : m4.mul(M[parent], L); for (let r = 0; r < 12; r++) data[(row * W + k * 3) * 4 + r] = M[k][r] }) } }
  return { data, width: W, rows, start };
}
const HORSE_CLIPS = {}; for (const k of ['idle', 'walk', 'gallop', 'fight']) for (const a of ['rest', 'hold', 'lance', 'sword', 'bow']) HORSE_CLIPS[k + '-' + a] = [24, p => horsePose(k, p, a)]; HORSE_CLIPS.fall = [20, horseFall, true];

// ---- foot soldiers ----
const FOOT_ARMS = {
  rest: () => ({ RA1: [0, 0, 0], RA2: [0, 0, 0], weapon: [0, 0, 1.45], LA1: [0, 0, -.05] }),
  sword: (p) => { const d = Math.max(0, Math.sin(p * TAU)), s = Math.sin(p * TAU); return { torso: [0, -.35 * s, -.08], RA1: [-.4, 0, .9 + 1.0 * d], RA2: [0, 0, .7 - .6 * d], weapon: [0, 0, .2 - 1.0 * (1 - d)], LA1: [0, .2, .45], LA2: [0, -.2, .35] } },
  spear: (p) => { const d = Math.pow(Math.max(0, Math.sin(p * TAU)), .7); return { torso: [0, .28 - .5 * d, -.12], RA1: [-.25, 0, -.55 + 1.25 * d], RA2: [0, 0, .85 - .75 * d], weapon: [0, .02, -.24 - .42 * d], LA1: [0, .1, .4], LA2: [0, -.1, .3] } },
  hold: () => ({ RA1: [0, 0, .10], RA2: [0, 0, .05], weapon: [0, 0, 0], LA1: [0, 0, -.05] }),
  level: () => ({ RA1: [0, 0, -.12], RA2: [0, 0, .15], weapon: [0, .02, .02], LA1: [0, .25, .18], LA2: [0, -.1, .05], torso: [0, 0, -.08] }),
  bow: RIDER.bow,
  aim: (p) => { const up = p < .12 ? ease(p / .12) : p < .55 ? 1 : p < .7 ? 1 - ease((p - .55) / .15) : 0, k = p > .30 && p < .36 ? .12 : 0; return { torso: [0, -.30 * up, k], RA1: [-.25 * up, .25 * up, .55 * up + k], RA2: [0, .45 * up, .75 * up], weapon: [0, .05 - .30 * up, 1.35 - 2.62 * up + k], LA1: [0, .35 * up, 1.0 * up], LA2: [0, -.35 * up, .2 * up], rhead: [0, .1 * up, -.08 * up] } },
  work: (p) => { const s = wave(p); return { torso: [0, .25 * s, -.55 + .16 * s], RA1: [0, 0, .75 + .30 * s], RA2: [0, 0, .25], LA1: [0, 0, .75 - .25 * s], LA2: [0, 0, .2], weapon: [0, 0, .6] } }
};
function footPose(kind, p, arm) {
  const o = { root: [0, 0, 0], pelvis: [0, 0, 0] }, step = (g, F, B, fold) => { for (const [n, f] of [['R', 0], ['L', .5]]) { const [s, k] = stride(p + f, g, F, B); o[n + 'L1'] = [0, 0, s + k * .25]; o[n + 'L2'] = [0, 0, -k * fold - .05] } }, w = wave(p);
  if (kind === 'march') { step(.58, .46, -.42, .95); o.root[1] = -.012 + .018 * Math.cos(p * TAU * 2); o.pelvis = [0, .06 * w, 0]; o.torso = [0, -.10 * w, -.05]; o.LA1 = [0, 0, .28 * w]; o.RA1 = [0, 0, -.10 * w] }
  else if (kind === 'run') { step(.36, .82, -.80, 1.75); o.root[1] = .03 + .045 * Math.cos(p * TAU * 2 + 1.2); o.pelvis = [0, .12 * w, -.08]; o.torso = [0, -.22 * w, -.24]; o.rhead = [0, .1 * w, .16]; o.LA1 = [0, 0, .55 * w + .1]; o.LA2 = [0, 0, .5]; o.RA1 = [0, 0, -.35 * w]; o.RA2 = [0, 0, .35] }
  else if (kind === 'fight') { o.RL1 = [0, 0, -.38 + .06 * w]; o.RL2 = [0, 0, -.18]; o.LL1 = [0, 0, .46 + .06 * w]; o.LL2 = [0, 0, -.42]; o.root[1] = -.065 + .012 * w; o.root[0] = .07 * w }
  else if (kind === 'stand') { o.RL1 = [.05, 0, -.10]; o.LL1 = [-.05, 0, .12]; o.LL2 = [0, 0, -.12]; o.torso = [.015 * w, .05 * wave(p, .3), -.01]; o.rhead = [0, .22 * wave(p, .1), 0] }
  const a = FOOT_ARMS[arm](p); for (const k in a) o[k] = o[k] ? o[k].map((v, i) => v + a[k][i]) : a[k]; return o;
}
function footFall(back) { return p => { const k = ease(Math.min(1, p * 1.12)), h = Math.sin(Math.min(1, p * 1.6) * Math.PI), s = back ? 1 : -1; return { root: [-s * .30 * k, -.80 * k, 0], pelvis: [.10 * k, .5 * k, s * 1.50 * k], RL1: [.08 * k, 0, .75 * h + .22 * k], RL2: [0, 0, -1.2 * h - .45 * k], LL1: [-.14 * k, 0, .5 * h - .08 * k], LL2: [0, 0, -1.3 * h - .18 * k], torso: [.1 * k, .15 * k, s * .08 * k], rhead: [.25 * k, .5 * k, 0], RA1: [-.95 * k, 0, .8 * k], RA2: [0, .3 * k, -.2 * k], LA1: [.8 * k, 0, .3 * k], LA2: [0, 0, -.2 * k], weapon: [1.2 * k, .5 * k, 1.45 - 1.3 * k] } } }
const FOOT_CLIPS = { 'march-rest': [24, p => footPose('march', p, 'rest')], 'march-level': [24, p => footPose('march', p, 'level')], 'run-rest': [24, p => footPose('run', p, 'rest')], 'run-level': [24, p => footPose('run', p, 'level')], 'fight-sword': [24, p => footPose('fight', p, 'sword')], 'fight-spear': [24, p => footPose('fight', p, 'spear')], 'fight-level': [24, p => footPose('fight', p, 'level')], 'stand-rest': [24, p => footPose('stand', p, 'rest')], 'stand-hold': [24, p => footPose('stand', p, 'hold')], 'march-hold': [24, p => footPose('march', p, 'hold')], 'run-hold': [24, p => footPose('run', p, 'hold')], 'stand-bow': [32, p => footPose('stand', p, 'bow')], 'stand-aim': [40, p => footPose('stand', p, 'aim')], 'stand-level': [24, p => footPose('stand', p, 'level')], 'stand-work': [24, p => footPose('stand', p, 'work')], fall: [16, footFall(true), true], fall2: [16, footFall(false), true] };

// ---- war elephants ----
function beastPose(kind, p) {
  const o = { root: [0, 0, 0], body: [0, 0, 0] }, w = wave(p), v = wave(p, .25), go = kind === 'walk' ? 1 : kind === 'charge' ? 1.35 : 0;
  if (go) { for (const [n, f] of [['FR', .25], ['FL', .75], ['HR', 0], ['HL', .5]]) { const [s, k] = stride(p + f, .60, .33 * go, -.33 * go); o[n + '1'] = [0, 0, s + k * (n[0] === 'F' ? .16 : .10)]; o[n + '2'] = [0, 0, -k * (n[0] === 'F' ? .72 : .50)] } o.root[1] = .022 * wave(p * 2, .1); o.body = [.022 * w, .015 * v, .008 * wave(p * 2)] }
  else { o.FL1 = [0, 0, .08]; o.HR1 = [0, 0, -.05]; o.body = [.008 * w, 0, 0] }
  const up = kind === 'charge' ? 1 : 0; o.head = [.03 * v, .05 * w, .03 * v + .10 * up]; o.trunk1 = [0, .10 * w, .10 * v + .55 * up]; o.trunk2 = [0, .12 * wave(p, -.1), .18 + .14 * wave(p, .1) + .75 * up]; o.trunk3 = [0, .12 * w, .25 + .2 * v + .55 * up]; o.earR = [0, .32 + .26 * w, 0]; o.earL = [0, -.32 - .26 * w, 0]; o.tail = [.18 * w, 0, -.08 - .06 * v];
  const add = (t, a) => { for (const k in a) o[t + k] = a[k] }; add('m', { torso: [0, 0, -.06 + .04 * v], RA1: [0, 0, .35], LA1: [0, 0, .1] }); add('a', { torso: [0, .15 * w, -.05], RA1: [-.25, 0, -.35 + .45 * v], RA2: [0, 0, .75 - .3 * v], weapon: [0, .1, -.42] }); const b = RIDER.bow((p + .3) % 1); add('b', b); return o;
}
const BEAST_CLIPS = { idle: [28, p => beastPose('idle', p)], walk: [28, p => beastPose('walk', p)], charge: [28, p => beastPose('charge', p)] };
