{
const $ = i => document.getElementById(i), list = $('list'), p = $('prompt'), go = $('go'); let busy = false, stop = false, wake = null, sample = null, dl = null;
const claudeReady = Promise.all([window.claude?.use?.('sample'), window.claude?.use?.('downloads')].map(q => Promise.resolve(q).catch(() => null))).then(([s, d]) => { sample = s; dl = d });
const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e }, button = (cls, text, f) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = f; return b };
const mmss = s => { const q = Math.round(s); return Math.floor(q / 60) + ':' + String(q % 60).padStart(2, '0') }, mb = n => Math.round(n / 1e6);
const sync = () => { $('attach').disabled = $('look').disabled = $('len').disabled = busy; go.disabled = !busy && !p.value.trim(); go.textContent = busy ? 'Stop' : 'Create' };
const down = () => scrollTo({ top: document.body.scrollHeight }), halt = () => { if (stop) throw Error('Stopped.') };

// ---- checking a battle before it is drawn ----
function clean(s) {
  const str = (v, l) => String(v ?? '').slice(0, l), num = (v, a, b, d) => Number.isFinite(+v) ? clamp(+v, a, b) : d, one = (v, o) => o.includes(v) ? v : o[0], hexc = (c, d) => /^#[0-9a-f]{6}$/i.test(c) ? c : d;
  const pose = a => { if (!Array.isArray(a)) throw 0; return [num(a[0], -20, 120, 50), num(a[1], -20, 125, 50), num(a[2], 3, 160, 30), num(a[3], 1, 40, 8), num(a[4], -360, 360, 0), num(a[5], -330, 330, 0), num(a[6], 0, 1, 0)] };
  const o = { title: str(s.title, 22).toUpperCase(), date: str(s.date, 30).toUpperCase(), terrain: one(s.terrain, Object.keys(LAND)), river: one(s.river, ['none', 'left', 'right']), town: one(s.town, ['none', 'left', 'right']), townName: str(s.townName, 22).toUpperCase(), winner: s.winner === 0 ? 0 : 1, result: str(s.result, 26).toUpperCase(), ...(s.draw ? { draw: true } : {}), ...(s.still ? { still: true } : {}) };
  o.sides = [0, 1].map(i => ({ name: str(s.sides[i].name, 20).toUpperCase(), count: num(s.sides[i].count, 1, 2e6, 10000), note: str(s.sides[i].note, 34), color: hexc(s.sides[i].color, ['#c4342d', '#2f6fe0'][i]), ...(DRESSES[s.sides[i].dress] ? { dress: s.sides[i].dress } : {}), ...(s.sides[i].unknown ? { unknown: true } : {}), ...(s.sides[i].muskets ? { muskets: true } : {}), ...(s.sides[i].far ? { far: true } : {}) }));
  o.units = s.units.slice(0, 20).map(u => ({ id: str(u.id, 12), side: u.side === 1 ? 1 : 0, kind: one(u.kind, ['inf', 'cav', 'char', 'eleph', 'cart', 'gun']), at: pose(u.at), ...(u.bow ? { bow: true } : {}) }));
  if (![0, 1].every(k => o.units.some(u => u.side === k))) throw 0;
  let prev = o.sides.map(x => x.count);
  o.phases = s.phases.slice(0, 8).map(f => { const left = [0, 1].map(i => num(f.left?.[i], 0, prev[i], prev[i])); prev = left; return { title: str(f.title, 34).toUpperCase(), cap: str(f.cap, 64), left, ...(f.alive ? { alive: [0, 1].map(i => num(f.alive[i], 0, 1, 1)) } : {}), dusk: num(f.dusk, 0, 1, 0), ...(CAMERAS.includes(f.cam) ? { cam: f.cam } : {}), tags: (f.tags || []).slice(0, 2).map(t => [str(t[0], 12), str(t[1], 26).toUpperCase()]), fx: (f.fx || []).slice(0, 5).filter(e => e[0] === 'arrows' || e[0] === 'guns'), to: Object.fromEntries(Object.entries(f.to || {}).map(([k, v]) => [k, pose(v)])) } });
  if (o.phases.length < 3) throw 0; return o;
}
const readFileText = text => Object.assign(clean(isStory(text) ? stageStory(storyFromMd(text)) : fromMd(text)), { file: text }), readBuiltIn = b => b.md ? readFileText(b.md) : b;

// ---- on claude.ai, Claude writes the battle file; that page is not allowed to open Wikipedia ----
const ASK_CLAUDE = `You write the plan for a short animated film about a historical battle on land. Answer with JSON only, in this shape:
{"title":"HASTINGS","battle":"Battle of Hastings","date":"14 October 1066","place":"near Hastings, England","terrain":"green","river":"none","winner":"Normans","result":"NORMAN VICTORY","sides":[{"name":"Normans","leader":"William of Normandy","troops":9000,"lost":2000,"units":["infantry","cavalry","archers"],"dress":"helmet","far":false},{"name":"English","leader":"Harold Godwinson","troops":7000,"lost":4000,"units":["infantry"],"dress":"helmet","far":false}],"steps":[{"army":"both","part":"army","action":"advance","title":"THE ARMIES MEET","caption":"The Normans march up to the English line","label":""},{"army":"Normans","part":"archers","action":"shoot","title":"A RAIN OF ARROWS","caption":"Norman archers shoot uphill at the shield wall","label":""},{"army":"English","part":"center","action":"leader falls","title":"HAROLD FALLS","caption":"King Harold is killed near the end of the day","label":"HAROLD GODWINSON"},{"army":"English","part":"army","action":"flee","title":"THE ENGLISH FLEE","caption":"The English army breaks up and runs","label":""}]}
Rules: 5 to 7 steps in the order they happened. The first step is always "both" with "advance". The last step shows how it ended: flee, fall back, surround or lose for one army, or "both" with "fall back" if nobody won (then winner is "none"). The first side is the one that attacks first.
terrain: steppe, plain, desert, green or snow. river: none, left or right. part: army, left wing, right wing, center, wings, cavalry, archers, muskets, cannons, elephants, chariots or reserve. action: shoot, attack, hold, fall back, feint, flank, break through, surround, arrive, leader falls or flee. units: infantry, cavalry, archers, muskets, cannons, elephants, chariots. dress: turban, helmet, crested (Greeks, Romans, Carthage), cap (Persians, Huns, Egyptians) or coat (armies in Europe and America after 1600).
Limits: title of the film 22 characters, result 26, title of a step 27, caption 56, label 26, army name 18. A caption is one plain sentence. Write everything in English.
Use only well-known facts and mainstream modern estimates. Use null for troops or lost if historians do not know them. Use "leader falls" only if that leader was really killed, captured or wounded, with his name as label.
For battles of early Islam write (PBUH) or (RA) after honoured names, never use the name of the Prophet as a label, and set "far" to true for the Muslim army. No blood or gore.
If the request is not about a battle on land before about 1900, or you do not know the battle, answer {"error":"one short sentence saying why"}.`;
async function askClaude(text) {
  let wrong = ''; for (let turn = 0; turn < 2; turn++) {
    let a; try { a = await sample.json(ASK_CLAUDE + '\n\nRequest: ' + text + (wrong ? '\n\nYour last answer had this mistake, please correct it: ' + wrong : '')) } catch (e) { throw Error(e?.code === 'rate_limited' ? 'Claude has reached its usage limit. Try again later, or attach a battle file (.md).' : 'The battle file could not be written. Try again, or attach a battle file (.md).') } halt(); if (a?.error) throw Error(String(a.error).slice(0, 240));
    try {
      const S = a.sides.map((s, i) => ({ name: String(s.name).slice(0, 20), leader: String(s.leader || ''), count: s.troops > 0 ? +s.troops : null, lost: s.troops > 0 && s.lost != null ? clamp(s.lost / s.troops, 0, 1) : null, arms: (s.units || []).filter(u => STORY_UNITS.includes(u)), color: TINT[s.name] || ['#c4342d', '#2f6fe0'][i], dress: s.dress, far: !!s.far })); if (S[0].color === S[1].color) S[1].color = S[0].color === '#2f6fe0' ? '#c4342d' : '#2f6fe0'; S.forEach(s => { if (!s.arms.length) s.arms = ['infantry'] }); const who = n => S.findIndex(s => s.name.toLowerCase() === String(n).toLowerCase());
      const md = storyToMd({ title: String(a.title).toUpperCase().slice(0, 22), battle: a.battle || a.title, date: String(a.date || '').slice(0, 30), place: a.place || '', terrain: LAND[a.terrain] ? a.terrain : 'steppe', river: /^(left|right)$/.test(a.river) ? a.river : 'none', town: 'none', winner: who(a.winner), result: String(a.result || '').toUpperCase().slice(0, 26), source: '', by: 'Claude', sides: S, steps: a.steps.map(s => ({ army: who(s.army), both: s.action === 'shoot' && who(s.army) < 0, part: STORY_PARTS[s.part] || 'army', act: s.action, title: String(s.title).toUpperCase().slice(0, 34), cap: String(s.caption).slice(0, 64), label: String(s.label || '').toUpperCase().slice(0, 26) })) }); readFileText(md); return md;
    } catch (e) { wrong = e?.message || 'the JSON did not have the right shape' }
  } throw Error('The battle file came back incomplete. Try again, or attach a battle file (.md).');
}

// ---- one answer in the chat ----
const say = text => list.append(el('div', 'me', text));
async function work(label, f) {
  if (busy) return; busy = true; stop = false; sync(); document.body.classList.remove('empty'); say(label); const box = el('div', 'ans'), st = el('div', 'st', 'Getting started'); box.append(st); list.append(box); down();
  try { await f(box, st) } catch (e) { console.warn(e); box.replaceChildren(el('div', 'err', e?.message || 'Something went wrong. Try again.')) } busy = false; wake = null; sync(); down();
}
const choice = (box, nodes, options) => new Promise(yes => { const row = el('div', 'row'); options.forEach(([text, value], i) => row.append(button(i ? 'md' : '', text, () => yes(value)))); box.replaceChildren(...nodes, row); wake = () => yes(null); down() });
async function save(filename, data, msg) { if (window.claude?.use) { await claudeReady; if (!dl) { msg.textContent = 'Downloads are not available here. Open this page signed in to claude.ai.'; return } try { await dl.save({ filename, data }); msg.textContent = 'Saved' } catch { msg.textContent = 'Not saved. Press the button again.' } } else { const a = el('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click() } }
const fileName = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'battle';

async function film(box, st, sc) {
  st.textContent = 'Preparing the battlefield'; await Promise.all(['500', '600', '700'].map(w => document.fonts.load(`${w} 40px "Barlow Condensed"`))).catch(() => {}); await new Promise(r => setTimeout(r, 40));
  let reel, flat = $('look').value === 'map'; const total = +$('len').value; if (!flat) try { reel = buildFilm(sc, total) } catch (e) { console.warn(e); flat = 'auto' } reel ||= buildReel(sc, total);
  const c = el('canvas'), bar = el('div', 'bar'), i = el('i'), side = el('div', 'side'); c.width = W; c.height = H; c.setAttribute('aria-label', 'Video preview'); bar.append(i); side.append(st, bar); if (reel.slow) side.append(el('span', '', 'Chrome is not using the graphics card, so 3D is slow. Turn on "Use graphics acceleration when available" in Chrome Settings, System, or choose the Map style.')); box.replaceChildren(c, side); down();
  const t0 = performance.now(), blob = await exportReel(reel, c, (k, left) => { i.style.width = k * 100 + '%'; st.textContent = left == null ? 'Creating the video' : 'Creating the video, about ' + mmss(left) + ' left' }, () => stop);
  const v = el('video'); v.controls = v.playsInline = v.loop = true; v.src = URL.createObjectURL(blob); const name = fileName(sc.title), msg = el('span', '', 'Created in ' + mmss((performance.now() - t0) / 1000) + ', ' + (blob.size / 1e6).toFixed(1) + ' MB' + (flat === 'auto' ? '. This browser cannot draw 3D, so the map style was used.' : ''));
  const full = () => { const f = v.requestFullscreen || v.webkitRequestFullscreen || v.webkitEnterFullscreen; Promise.resolve(f?.call(v)).catch(() => { msg.textContent = 'Full screen is not available here.' }) };
  side.replaceChildren(button('dl', 'Download video', () => save(name + '-reel.mp4', blob, msg)), button('md', 'Full screen', full), button('md', 'Battle file (.md)', () => save(name + '.md', new Blob([sc.file || toMd(sc)], { type: 'text/markdown' }), msg)), msg); box.replaceChildren(v, side); v.play().catch(() => {});
}

// the finished battle file, ready to be checked and changed
function review(box, md, { notes = [], link, others = [] } = {}) {
  const t = el('textarea', 'file'), err = el('div', 'err'), msg = el('span'), card = el('div', 'card'), row = el('div', 'row'), info = el('p'); t.value = md; t.spellcheck = false; t.rows = 18; t.setAttribute('aria-label', 'Battle file'); const title = () => /^#\s+(.+)/m.exec(t.value)?.[1] || 'battle';
  const make = () => { if (busy) return; let sc; err.textContent = ''; try { sc = readFileText(t.value) } catch (e) { err.textContent = e?.message || 'This battle file is not complete.'; return } work('Make video: ' + sc.title, (b, st) => film(b, st, sc)) };
  info.append('The battle file is ready. Check the facts, change what you like, then make the video.'); if (link) { const a = el('a', '', link.title + ' on Wikipedia'); a.href = link.url; a.target = '_blank'; a.rel = 'noopener'; info.append(' Source: ', a, '.') }
  row.append(button('', 'Make video', make), button('md', 'Save .md', () => save(fileName(title()) + '.md', new Blob([t.value], { type: 'text/markdown' }), msg)), msg); card.append(info, ...notes.map(n => el('p', 'note', n)), t, err, row);
  if (others.length) { const more = el('div', 'row more'); more.append(el('span', '', 'Not this battle?'), ...others.map(o => button('md', o.title + (o.year && !/\d{3}/.test(o.title) ? ` (${o.year < 0 ? -o.year + ' BC' : o.year})` : ''), () => work(o.title, (b, st) => fromWikipedia(b, st, o, []))))); card.append(more) } box.replaceChildren(card);
}

// ---- from a name to a battle file ----
async function captionsByAI(box, st, story, f) {
  const plain = why => ({ by: 'fixed rules, without the AI writer', note: why }); if (!story.steps.some(s => s.text)) return plain('');
  if (!await writerReady()) {
    const have = [...await savedPieces()].length * MODEL.piece, q = el('div', 'st', 'The AI writer has to be downloaded once'), text = el('p', '', `It is a free language model (${MODEL.name}, ${mb(MODEL.bytes)} MB) that runs on this computer. After this download it stays in the browser and nothing is sent anywhere.` + (have ? ` ${Math.min(99, Math.round(have / MODEL.bytes * 100))}% is already here.` : ''));
    const want = await choice(box, [q, text], [['Download and write', 'yes'], ['Write without AI', 'no']]); wake = null; halt(); if (want !== 'yes') return plain('');
    const bar = el('div', 'bar'), i = el('i'); bar.append(i); box.replaceChildren(el('div', 'side')); box.firstChild.append(st, bar); await downloadWriter((n, all, left) => { i.style.width = n / all * 100 + '%'; st.textContent = `Downloading the AI writer, ${mb(n)} of ${mb(all)} MB` + (left == null ? '' : ', about ' + mmss(left) + ' left') }, () => stop); st.textContent = 'Checking the download'; await checkModel(await modelFile()); halt()
  }
  const bar = el('div', 'bar'), i = el('i'); bar.append(i); box.replaceChildren(el('div', 'side')); box.firstChild.append(st, bar); st.textContent = 'Starting the AI writer'; let writer; try { writer = await startWriter(await modelFile()) } catch (e) { return plain(e.message + ' The captions were written by fixed rules instead.') }
  try { const n = await writeCaptions(story, f, writer, (k, all) => { i.style.width = k / all * 100 + '%'; st.textContent = `The AI is writing, step ${Math.min(k + 1, all)} of ${all}` }, () => stop); return { by: `AI writer (${MODEL.name})`, note: '', used: n } } catch (e) { if (stop) throw e; const n = story.steps.filter(s => s.ai).length; return { by: n ? `AI writer (${MODEL.name})` : 'fixed rules, without the AI writer', note: 'The AI writer stopped early. The other captions were written by fixed rules instead.', used: n } } finally { writer.close() }
}
async function fromWikipedia(box, st, hit, others) {
  const own = [...PRESETS, ...MORE_BATTLES].find(b => b.page === hit.title); if (own) return film(box, st, readBuiltIn(own)); st.textContent = 'Reading "' + hit.title + '" on Wikipedia'; const f = await readBattle(hit.title); halt();
  if (f.year >= 1900) throw Error(`"${f.title}" was fought with modern weapons. This tool shows battles up to about 1900.`); const story = tellStory(planStory(f)); if (story.steps.length < 3) throw Error(`The Wikipedia page "${f.title}" does not describe the fighting. Attach a battle file (.md) instead.`);
  const w = await captionsByAI(box, st, story, f); halt(); story.by = w.by; const notes = []; if (w.note) notes.push(w.note); if (story.siege) notes.push('This was a siege. The film shows the armies, but no walls.'); if (story.sides.some(s => !s.count)) notes.push('Wikipedia gives no army size for at least one side. You can write a number in the Troops column.'); if (story.sides.some(s => s.doubt)) notes.push('At least one army size comes from an old source and is probably too high.'); if (story.unsure) notes.push('The fact box does not say clearly who won. Write the winner in the "Winner" line and correct the last step.'); else if (story.winner < 0) notes.push('Wikipedia names no clear winner.'); if (story.early) notes.push('This is a sensitive subject. Let someone who knows it check every line, the names and the honorifics.'); if (story.steps.length < 5) notes.push('The page says little about the fighting, so the story is short.');
  review(box, storyToMd(story), { notes, link: f, others });
}
async function create(box, st, text) {
  const known = builtIn(text); if (known?.exact) return film(box, st, readBuiltIn(known.battle));
  if (window.claude?.use) { st.textContent = 'Claude is writing the battle file'; await Promise.race([claudeReady, new Promise(r => setTimeout(r, 8000))]); if (sample) return review(box, await askClaude(text), { notes: ['Claude wrote this from memory, not from a source page.'] }); if (known) return film(box, st, readBuiltIn(known.battle)); throw Error('This battle is not built in. Open this page signed in to claude.ai so Claude can write the battle file, or attach a battle file (.md).') }
  st.textContent = 'Looking for the battle on Wikipedia'; let hits; try { hits = await findBattle(text) } catch (e) { if (known && /could not be reached/.test(e.message)) return film(box, st, readBuiltIn(known.battle)); throw e } halt(); return fromWikipedia(box, st, hits[0], hits.slice(1, 4).filter(h => !(h.year >= 1900)));
}
const run = (text, label) => work(label || (isBattleFile(text) ? 'Battle file: ' + /^#\s+(.+)/m.exec(text)[1] : text), (box, st) => { if (isBattleFile(text)) return film(box, st, readFileText(text)); if (label) throw Error('This is not a battle file. It needs a "# Title" line and a "## Story" table, as in BATTLE.md.'); return create(box, st, text) });

$('f').onsubmit = e => { e.preventDefault(); if (busy) { stop = true; wake?.(); return } const t = p.value.trim(); if (!t) return; p.value = ''; p.style.height = ''; run(t) };
const readFile = async f => { if (!f || busy) return; if (f.size > 200000) return run('', 'Battle file: ' + f.name); run(await f.text(), 'Battle file: ' + f.name) };
$('file').onchange = e => { readFile(e.target.files[0]); e.target.value = '' }; $('attach').onclick = () => $('file').click();
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); readFile(e.dataTransfer.files[0]) });
p.oninput = () => { p.style.height = 'auto'; p.style.height = Math.min(p.scrollHeight, 180) + 'px'; sync() };
p.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!busy) $('f').requestSubmit() } };
document.querySelectorAll('.sug button').forEach(b => b.onclick = () => { if (!busy) run(b.textContent) }); sync();
}
