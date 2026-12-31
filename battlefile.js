// Reads and writes battle files (.md). The format is explained in BATTLE_TEMPLATE.md.
const POSE = ['X', 'Y', 'Width', 'Depth', 'Turn', 'Curve', 'Scatter'], KINDS = { infantry: 'inf', cavalry: 'cav', chariots: 'char', elephants: 'eleph', carts: 'cart', cannons: 'gun' };
const DRESSES = { turban: 1, helmet: 1, crested: 1, cap: 1, coat: 1 }, CAMERAS = ['high', 'close', 'fight'];
const kindName = k => Object.keys(KINDS).find(n => KINDS[n] === k);

function toMd(sc) {
  const row = a => '| ' + a.join(' | ') + ' |', rule = n => '|' + ' --- |'.repeat(n), num = n => Number(n).toLocaleString('en-US'), o = [];
  o.push('# ' + sc.title, '', '- Date: ' + sc.date, '- Terrain: ' + sc.terrain, '- River: ' + sc.river, '- Town: ' + sc.town, ...(sc.townName ? ['- Town name: ' + sc.townName] : []), '- Winner: ' + sc.sides[sc.winner].name, '- Result: ' + sc.result, '');
  o.push('## Armies', '', row(['Side', 'Name', 'Troops', 'Note', 'Color', 'Dress']), rule(6)); sc.sides.forEach((s, i) => o.push(row([i ? 'top' : 'bottom', s.name, num(s.count), s.note, s.color, DRESSES[s.dress] ? s.dress : 'auto'])));
  o.push('', '## Units', '', row(['ID', 'Army', 'Type', ...POSE]), rule(10)); sc.units.forEach(u => o.push(row([u.id, u.side ? 'top' : 'bottom', kindName(u.kind), ...u.at])));
  sc.phases.forEach((p, i) => {
    o.push('', `## Phase ${i + 1}: ${p.title}`, '', ...(p.cap ? ['- Caption: ' + p.cap] : []), '- Troops left: ' + p.left.map(num).join(' / ')); if (p.alive) o.push('- Soldiers shown: ' + p.alive.map(a => Math.round(a * 100) + '%').join(' / ')); if (p.dusk) o.push('- Dusk: ' + p.dusk); if (p.cam) o.push('- Camera: ' + p.cam);
    (p.tags || []).forEach(t => o.push(`- Label: ${t[0]} = ${t[1]}`)); (p.fx || []).forEach(f => o.push(`- Effect: ${f[0] === 'guns' ? 'cannons' : 'arrows'} from ${f[1]} to ${f[2]}`));
    const m = Object.entries(p.to || {}); if (m.length) { o.push('', row(['Unit', ...POSE]), rule(8)); m.forEach(([id, a]) => o.push(row([id, ...a]))) }
  });
  return o.join('\n') + '\n';
}

const isStory = t => /^#\s+\S/m.test(t) && /^##\s+story\b/im.test(t), isBattleFile = t => /^#\s+\S/m.test(t) && (/^##\s+(units|story)\b/im.test(t) || /^[-*]\s*tactic\s*:/im.test(t));

function fromMd(text) {
  const sc = { sides: [], units: [], phases: [], terrain: 'steppe', river: 'none', town: 'none' }; let sec = '', ph = null, winner = ''; const head = {}, short = !/^##\s+units\b/im.test(text);
  const fail = (n, m) => { throw Error(`Line ${n}: ${m}`) }, n0 = s => +String(s).replace(/[,\s]/g, '');
  const pose = (c, n) => { if (c.length !== 7) fail(n, `this row needs 7 position values (${POSE.join(', ')}), found ${c.length}.`); return c.map((v, i) => { const k = v === '' ? NaN : +v; if (!Number.isFinite(k)) fail(n, `"${v}" is not a number (${POSE[i]}).`); return k }) };
  const side = (v, n) => { v = v.toLowerCase(); if (v !== 'top' && v !== 'bottom') fail(n, `army must be "bottom" or "top", not "${v}".`); return v === 'top' ? 1 : 0 };
  const pick = (v, list, n, what) => { v = v.toLowerCase(); if (!list.includes(v)) fail(n, `${what} must be one of: ${list.join(', ')}.`); return v };
  const pair = (v, n) => { const a = v.split('/').map(s => n0(s.replace('%', ''))); if (a.length !== 2 || a.some(k => !Number.isFinite(k))) fail(n, 'write two numbers, bottom army / top army, like 48,000 / 11,900.'); return a };
  text.replace(/^\uFEFF/, '').split(/\r?\n/).forEach((raw, i) => {
    const l = raw.trim(), n = i + 1; let m; if (!l) return;
    if (m = /^#\s+(.+)/.exec(l)) { if (!sc.title) sc.title = m[1]; return }
    if (m = /^##\s+(.+)/.exec(l)) { sec = m[1].toLowerCase(); ph = null; if (m = /^phase\s*\d*\s*[:.\-]\s*(.+)/i.exec(m[1])) { sec = 'phase'; ph = { title: m[1], tags: [], fx: [], to: {} }; sc.phases.push(ph) } return }
    if (l[0] === '|') {
      const c = l.replace(/^\||\|$/g, '').split('|').map(s => s.trim()); if (c.every(s => /^:?-+:?$/.test(s)) || /^(side|id|unit)$/i.test(c[0])) return;
      if (sec === 'armies') { if (c.length < 3) fail(n, 'an army row needs Side, Name and Troops.'); const k = n0(c[2]); if (!(k > 0)) fail(n, `"${c[2]}" is not a troop number.`); const wear = c[5] ? pick(c[5], ['auto', ...Object.keys(DRESSES)], n, 'dress') : 'auto'; sc.sides[side(c[0], n)] = { name: c[1], count: k, note: c[3] || '', color: c[4] || '', ...(DRESSES[wear] ? { dress: wear } : {}) } }
      else if (sec === 'units') { if (sc.units.some(u => u.id === c[0])) fail(n, `unit ID "${c[0]}" is used twice.`); sc.units.push({ id: c[0], side: side(c[1] || '', n), kind: KINDS[pick(c[2] || '', Object.keys(KINDS), n, 'type')], at: pose(c.slice(3), n) }) }
      else if (ph) { if (!sc.units.some(u => u.id === c[0])) fail(n, `unit "${c[0]}" is not in the Units table.`); ph.to[c[0]] = pose(c.slice(1), n) }
      return;
    }
    if (!(m = /^[-*]\s*([^:]+):\s*(.+)/.exec(l))) return; const k = m[1].toLowerCase().trim(), v = m[2].trim(), known = id => { if (!/^-?[\d.]+,-?[\d.]+$/.test(id) && !sc.units.some(u => u.id === id)) fail(n, `unit "${id}" is not in the Units table.`); return id };
    if (sec === '') head[k] = v; if (sec === '' && !short) { if (k === 'date' || k === 'result') sc[k] = v; else if (k === 'winner') winner = v; else if (k === 'town name') sc.townName = v; else if (k === 'terrain') sc.terrain = pick(v, Object.keys(LAND), n, 'terrain'); else if (k === 'river' || k === 'town') sc[k] = pick(v, ['none', 'left', 'right'], n, k) }
    else if (ph) {
      if (k === 'caption') ph.cap = v; else if (k === 'troops left') ph.left = pair(v, n); else if (k === 'soldiers shown') ph.alive = pair(v, n).map(a => clamp(a / 100, 0, 1)); else if (k === 'dusk') ph.dusk = clamp(+v || 0, 0, 1); else if (k === 'camera') ph.cam = pick(v, CAMERAS, n, 'camera');
      else if (k === 'label') { const q = /^(\S+)\s*=\s*(.+)/.exec(v); if (!q) fail(n, 'write a label like: A1 = KING.'); ph.tags.push([known(q[1]), q[2]]) }
      else if (k === 'effect') { const q = /^(arrows|cannons)\s+from\s+(\S+)\s+to\s+(\S+)$/i.exec(v); if (!q) fail(n, 'write an effect like: arrows from A1 to B1.'); ph.fx.push([q[1].toLowerCase() === 'cannons' ? 'guns' : 'arrows', known(q[2]), known(q[3])]) }
    }
  });
  if (!sc.title) throw Error('The battle file needs a title line, like "# Panipat".'); if (short) return fromTactic(head, sc.title); if (!sc.sides[0] || !sc.sides[1]) throw Error('The Armies table needs one "bottom" row and one "top" row.');
  if (![0, 1].every(s => sc.units.some(u => u.side === s))) throw Error('The Units table needs at least one unit for each army.'); if (sc.phases.length < 3) throw Error('The battle file needs at least 3 phases.');
  sc.winner = sc.sides[0].name.toLowerCase() === winner.toLowerCase() ? 0 : sc.sides[1].name.toLowerCase() === winner.toLowerCase() ? 1 : -1; if (sc.winner < 0) throw Error('Winner must match one of the army names exactly.');
  return sc;
}

// ---- story files: what the AI writer makes. They say what happened, step by step; moves.js works out the positions ----
const STORY_PARTS = { army: 'army', 'left wing': 'left', 'right wing': 'right', center: 'center', wings: 'wings', cavalry: 'cavalry', archers: 'archers', muskets: 'muskets', cannons: 'guns', elephants: 'elephants', chariots: 'chariots', reserve: 'reserve' }, STORY_ACTS = ['advance', 'shoot', 'attack', 'hold', 'fall back', 'feint', 'flank', 'break through', 'surround', 'arrive', 'leader falls', 'flee', 'lose'], STORY_UNITS = ['infantry', 'cavalry', 'archers', 'muskets', 'cannons', 'elephants', 'chariots'];
const cell = s => String(s ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
function storyToMd(st) {
  const row = a => '| ' + a.map(cell).join(' | ') + ' |', rule = n => '|' + ' --- |'.repeat(n), num = n => n == null ? 'unknown' : Math.round(n).toLocaleString('en-US'), who = i => i < 0 ? 'both' : st.sides[i].name, part = p => Object.keys(STORY_PARTS).find(k => STORY_PARTS[k] === p) || 'army', o = [];
  o.push('# ' + st.title, '', '- Battle: ' + st.battle, '- Date: ' + st.date, ...(st.place ? ['- Place: ' + st.place] : []), '- Terrain: ' + st.terrain, '- River: ' + st.river, '- Town: ' + st.town, '- Winner: ' + (st.winner < 0 ? 'none' : who(st.winner)), '- Result: ' + st.result, ...(st.source ? ['- Source: ' + st.source] : []), '- Written by: ' + st.by, '');
  o.push('## Armies', '', row(['Side', 'Name', 'Leader', 'Troops', 'Troops lost', 'Units', 'Color', 'Dress', 'View']), rule(9)); st.sides.forEach((s, i) => o.push(row([i ? 'top' : 'bottom', s.name, s.leader || 'unknown', num(s.count), num(s.count && s.lost != null ? s.count * s.lost : null), s.arms.join(', '), s.color, s.dress || 'auto', s.far ? 'far' : 'normal'])));
  o.push('', '## Story', '', row(['Step', 'Army', 'Part', 'Action', 'Title', 'Caption', 'Label']), rule(7)); st.steps.forEach((s, i) => o.push(row([i + 1, s.both ? 'both' : who(s.army), part(s.part), s.act + (s.on ? ' the ' + s.on : ''), s.title, s.cap, s.label || (s.act === 'leader falls' && s.who && !st.sides[s.army].far ? s.who.toUpperCase().slice(0, 26) : '')])));
  if (st.box || st.steps.some(s => s.text)) { o.push('', '## What the source says', '', 'This part is only for checking. The film does not use it.', ''); for (const b of st.box || []) o.push(`- ${b.name}, leaders: ${b.leaders || 'not given'}`, `- ${b.name}, strength: ${b.strength || 'not given'}`, `- ${b.name}, losses: ${b.losses || 'not given'}`); if (st.won) o.push('- Result: ' + st.won); st.steps.forEach((s, i) => { if (s.text) o.push(`- Step ${i + 1}: ${s.text}`) }); if (/wikipedia/.test(st.source || '')) o.push('', 'Text from Wikipedia, licence CC BY-SA 4.0.') }
  return o.join('\n') + '\n';
}
function storyFromMd(text) {
  const st = { sides: [], steps: [] }, head = {}, fail = (n, m) => { throw Error(`Line ${n}: ${m}`) }, pick = (v, list, n, what) => { v = v.toLowerCase(); if (!list.includes(v)) fail(n, `${what} must be one of: ${list.join(', ')}.`); return v }, count = (v, n, what) => { if (/^(unknown|not known|\?|-|)$/i.test(v)) return null; const k = +v.replace(/[,\s]/g, ''); if (!(k >= 0)) fail(n, `"${v}" is not a number (${what}). Write a number or "unknown".`); return k }; let sec = '';
  text.replace(/^\uFEFF/, '').split(/\r?\n/).forEach((raw, i) => {
    const l = raw.trim(), n = i + 1; let m; if (!l) return; if (m = /^#\s+(.+)/.exec(l)) { st.title ||= m[1].trim(); return } if (m = /^##\s+(.+)/.exec(l)) { sec = m[1].toLowerCase().trim(); return }
    if (!sec && (m = /^[-*]\s*([^:]+):\s*(.+)/.exec(l))) { head[m[1].toLowerCase().trim()] = [m[2].trim(), n]; return } if (l[0] !== '|') return; const c = l.replace(/^\||\|$/g, '').split('|').map(s => s.trim()); if (c.every(s => /^:?-+:?$/.test(s)) || /^(side|step)$/i.test(c[0])) return;
    if (sec === 'armies') { if (c.length < 6) fail(n, 'an army row needs Side, Name, Leader, Troops, Troops lost and Units.'); const side = pick(c[0], ['bottom', 'top'], n, 'side') === 'top' ? 1 : 0, all = count(c[3], n, 'Troops'), lost = count(c[4], n, 'Troops lost'); if (all != null && lost > all) fail(n, 'an army cannot lose more troops than it had.'); if (all === 0) fail(n, 'Troops must be more than 0, or "unknown".'); const arms = c[5].split(',').map(s => s.trim()).filter(Boolean).map(s => pick(s, STORY_UNITS, n, 'Units')), dress = c[7] ? pick(c[7], ['auto', ...Object.keys(DRESSES)], n, 'dress') : 'auto'; st.sides[side] = { name: c[1], leader: /^unknown$/i.test(c[2]) ? '' : c[2], count: all, lost: all && lost != null ? lost / all : null, arms: arms.length ? arms : ['infantry'], color: /^#[0-9a-f]{6}$/i.test(c[6] || '') ? c[6] : ['#c4342d', '#2f6fe0'][side], ...(DRESSES[dress] ? { dress } : {}), far: /^far$/i.test(c[8] || '') } }
    else if (sec === 'story') { if (c.length < 6) fail(n, 'a story row needs Step, Army, Part, Action, Title and Caption.'); st.steps.push({ n, who: c[1], part: c[2], act: c[3], title: c[4], cap: c[5], label: c[6] || '' }) }
  });
  if (!st.title) throw Error('The battle file needs a title line, like "# Hastings".'); if (!st.sides[0] || !st.sides[1]) throw Error('The Armies table needs one "bottom" row and one "top" row.'); if (st.steps.length < 3) throw Error('The Story table needs at least 3 steps.'); if (st.steps.length > 8) throw Error('The Story table can have at most 8 steps.');
  const name = (v, n) => { const k = v.toLowerCase(), i = st.sides.findIndex(s => s.name.toLowerCase() === k); if (i >= 0) return i; if (k === 'both' || k === 'none') return -1; if (k === 'bottom') return 0; if (k === 'top') return 1; fail(n, `"${v}" is not one of the armies (${st.sides.map(s => s.name).join(', ')}).`) }, get = (k, d) => head[k] ? head[k][0] : d, one = (k, list) => head[k] ? pick(head[k][0], list, head[k][1], k) : list[0];
  st.steps = st.steps.map((s, i, all) => { const m = /^(.*?)(?:\s+the\s+(left|right|center))?$/i.exec(s.act), act = pick(m[1].replace(/^last stand$/i, 'lose'), STORY_ACTS, s.n, 'Action'), army = name(s.who, s.n), part = STORY_PARTS[pick(s.part || 'army', Object.keys(STORY_PARTS), s.n, 'Part')]; if (s.title.length > 34) fail(s.n, `the title has ${s.title.length} characters. Use at most 34.`); if (s.cap.length > 64) fail(s.n, `the caption has ${s.cap.length} characters. Use at most 64.`); if (army < 0 && !/^(advance|shoot|fall back)$/.test(act)) fail(s.n, 'this action needs the name of one army, not "both".'); return { army: act === 'shoot' && army < 0 ? 0 : act === 'advance' ? -1 : army, both: act === 'shoot' && army < 0, part, act, on: (m[2] || '').toLowerCase(), title: s.title, cap: s.cap, label: s.label, text: s.cap, ...(act === 'leader falls' ? { who: s.label } : {}), some: act === 'flee' && part === 'army' && i < all.length - 1 } });
  return Object.assign(st, { battle: get('battle', st.title), date: get('date', ''), place: get('place', ''), terrain: one('terrain', Object.keys(LAND)), river: one('river', ['none', 'left', 'right']), town: one('town', ['none', 'left', 'right']), townName: get('town name', ''), winner: head.winner ? name(...head.winner) : -1, result: get('result', ''), source: get('source', ''), by: get('written by', '') });
}
