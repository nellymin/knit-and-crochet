{
const $ = i => document.getElementById(i), KEY = 'sweater-rows-2'; // visitors' places are saved under this name, so it stays
const IMG = { yarn: '../photos/yarn.jpg', swatch: '../photos/swatch.jpg' };
const esc = t => String(t).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const ALT = { caston: 'Stitches cast on a needle', make1: 'How to make one left and right, and why the strand has to twist', lace: 'Lacing holes closed from the inside', thumb: 'How to make a thumb loop', marker: 'What to do at each marker', join: 'How new stitches close the front of the neck', split: 'The sleeves wait on scrap yarn, the body stays on the needle', neckrib: 'Where to pick up the loops', neck: 'Pick up loops all around the neck', rib: 'A knit stitch looks like a V, a purl stitch like a bump', magic: 'Magic loop: half of the stitches in front, half behind', magicneck: 'Magic loop at the neck', bindoff: 'Binding off closes the edge', balls: 'Which two balls to hold', measure: 'Where to measure', yarn: 'The beige and blue mohair', swatch: 'Nelly’s swatch, with the mixed rows in the middle', gap: 'Measure from the edge of the knitting to 2 cm below the armpit' };

// ---------- saved state, kept in this browser
const fresh = () => ({ v: 1, order: 3, at: 0, cur: 'p0', m: { ...NELLY }, ch: {}, notes: {}, t: [], last: null });
let st = fresh(), S = [], C = {}, view = null, drawn = null, sig = '', canStore = true;
const okState = o => o && typeof o === 'object' && o.v === 1 && typeof o.cur === 'string';
const clean = o => ({ ...fresh(), ...JSON.parse(JSON.stringify(o)) });
const local = () => { try { localStorage.setItem(KEY, JSON.stringify({ st })); canStore = true; } catch { canStore = false; } try { history.replaceState(null, '', '#' + placeCode()); } catch {} };
const LET = { rib6: 'r', plain: 'p', rib3: 's' }, TEL = { r: 'rib6', p: 'plain', s: 'rib3' };
const FITC = { close: 'c', loose: 'l', extra: 'x' }, sizeCode = m => [m.around, m.arm, m.loop, m.reach, m.length, m.wide || 0, m.st, m.rows, FITC[m.fit]].join('_');
const placeCode = () => [st.cur, C.top, C.mix, C.body, LET[C.hem], C.full ? 'f' : 'n', C.sleeve, C.neck === 'rib' ? 'r' : 'g', ...(C.extra ? [C.extra] : [])].join('-').replace(/^(s\d)-/, '$1+') + '~' + sizeCode(st.m);
function readSize(t) {
  const a = String(t).split('_'), fit = Object.keys(FITC).find(k => FITC[k] === a[8]), n = a.slice(0, 8).map(Number);
  if (a.length !== 9 || !fit || n.some(x => !isFinite(x))) return null;
  const m = { around: n[0], arm: n[1], loop: n[2], reach: n[3], length: n[4], wide: n[5], fit, st: n[6], rows: n[7] };
  return plan(m).err ? null : m;
}
function readCode(t) {
  const [p, z] = decodeURIComponent(String(t).trim().toLowerCase().replace(/^#/, '')).split('~'), m = z && readSize(z), q = p.match(/^([a-z0-9]+(?:\+[a-z0-9]+)?)-(\d+)-(\d)-(\d+)-([rps])-([fn])-(\d+)-([gr])(?:-([1-3]))?$/);
  if (!m || !q) return null;
  const cur = q[1].replace('+', '-'), ch = { top: +q[2], mix: +q[3], body: +q[4], hem: TEL[q[5]], full: q[6] === 'f', sleeve: +q[7], neck: q[8] === 'r' ? 'rib' : 'flat', ...(q[9] ? { extra: +q[9] } : {}) };
  return build({ m, ...ch }).some(s => s.id === cur) || cur === 'fin' ? { cur, m, ch } : null;
}

// ---------- steps
const idx = id => id === 'fin' ? S.length : S.findIndex(s => s.id === id);
function rebuild() {
  C = settle({ m: st.m, ...st.ch });
  S = build(C);
  if (idx(st.cur) < 0) { // the row no longer exists after a changed choice: go to the choice that follows it
    const m = st.cur.match(/^(y|b|s1-|s2-)(\d+)$/), late = m && m[1] === 'b' && +m[2] > C.top + 1 + C.mix;
    st.cur = m ? { y: 'b' + (C.top + 1), b: late ? ('extra' in st.ch ? 'hu' : 'c2') : 'b' + (C.top + 1), 's1-': 'c5', 's2-': 's2-p' }[m[1]] : /^h\d/.test(st.cur) ? 'h99' : /^k\d|^n2/.test(st.cur) ? 'n3' : S[0].id;
  }
  document.querySelectorAll('[data-f=mix]').forEach(e => { e.textContent = C.top + 2; });
}
const at = () => idx(st.cur), isDone = () => st.cur === 'fin';
function change(fn) { fn(); st.at = Date.now(); rebuild(); local(); }

// ---------- drawing
const ball = (x, k, n) => PIC.ball(x, 20, k, n, 18);
const word = ([k, n]) => (k === 's' ? 'beige' : 'blue') + (n ? ' ' + n : '');
function yarnRow(s) {
  if (!s.yarn && !s.needle) return '';
  let o = '<div class="yarn">';
  if (s.yarn) { const [a, b] = C.Z.named ? s.balls || YARN[s.yarn].balls : YARN[s.yarn].balls.map(x => [x[0], 0]); o += `<svg viewBox="0 0 80 40" width="76" height="38" aria-hidden="true">${ball(20, a[0], a[1])}${ball(60, b[0], b[1])}</svg><span>${s.sw ? '<span class="new">New: </span>' : 'Hold '}<b>${word(a)}</b> + <b>${word(b)}</b></span>`; }
  else return '';
  return o + `<span class="nn${s.needle === 9 ? ' nine' : ''}">${s.needle} mm</span></div>`;
}
function sweater(i) { // before a visitor's first row, Nelly's size shows Nelly's sweater
  const k = JSON.stringify([C.m, C.top, C.mix, C.body, C.extra, C.hem, C.full, C.sleeve, C.neck]);
  if (k !== sig) { sig = k; drawn = SW.draw(S, C); }
  const hers = wipAt() >= 0 && at() < idx('y0') && i < idx('y0'), t = hers ? `Nelly’s sweater, round ${WIP.round} (${WIP.day})` : '';
  SW.fill($('sw'), drawn, S, hers ? wipAt() + 1 : i);
  $('sw').setAttribute('aria-label', t || 'Your sweater so far'); $('cap').textContent = t; $('cap').hidden = !t;
}
// Nelly's own round, from ../progress.js. It shows only in Nelly's size, and never moves the bookmark
const WIP = typeof PROGRESS === 'undefined' ? null : PROGRESS, wipAt = () => WIP && isNelly(st.m) ? idx(WIP.step) : -1;
const list = (t, a) => a && a.length ? (t === 'ol' ? '<ol class="st">' : '<ul class="li">') + a.map(x => `<li>${x}</li>`).join('') + `</${t}>` : '';
const art = k => { const p = PIC.make(k, C); return p ? `<svg class="dr" viewBox="0 0 800 ${p.h}" role="img" aria-label="${ALT[k]}">${p.svg}</svg>` : `<img src="${IMG[k]}" width="1200" height="1500" alt="${ALT[k]}">`; };
const pic = k => `<figure${IMG[k] ? ' class="ph"' : ''}><button data-z="${k}" aria-label="Enlarge: ${ALT[k]}">${art(k)}</button></figure>`;

// ---------- measurements
const MS = [['around', 1, 'Around shoulders and arms', 'At the widest point, arms hanging down'], ['arm', 2, 'Around the upper arm', 'At the fullest part, muscle tight'], ['loop', 3, 'Shoulder loop', 'From the armpit, up over the shoulder and back to the armpit'], ['reach', 4, 'Neck to wrist', 'From the middle of the back neck, over the shoulder'], ['length', 5, 'Sweater length', 'From the shoulder by the neck, down to where it should end']];
const FITN = { close: 'A bit closer', loose: 'Loose', extra: 'Extra roomy' };
const field = (k, tag, name, hint, unit, off) => `<div class="mz">${tag}<label for="m-${k}">${name}<small>${hint}</small></label><span><input id="m-${k}" data-m="${k}" type="text" inputmode="decimal" autocomplete="off" value="${st.m[k] || ''}"${off}>${unit}</span></div>`;
function outcome(m) {
  const Z = plan(m); if (Z.err) return `<p class="err" role="status">${Z.err}</p>`;
  const f = n => Math.round(n / Z.g);
  return `<div class="out" role="status"><div>Around the body<b>${f(Z.body)} cm</b>${Z.body} stitches</div><div>Upper arm<b>${f(Z.arm)} cm</b>${Z.arm} stitches</div><div>Cast on<b>${Z.co} stitches</b>at the neck</div><div>Sleeves come off<b>after round ${Z.S}</b>when you reach the armpit</div><div>Finished length<b>${m.length} cm</b>after washing</div><div>Yarn, 160 m a ball<b>${Z.balls.s} beige, ${Z.balls.b} blue</b>${Z.named ? '' : 'keep the labels, so the shop can match them'}</div></div>`;
}
function sizeStep() {
  const lock = at() > idx('y0') || isDone(), off = lock ? ' disabled' : '', mine = !isNelly(st.m);
  let o = `<h2 class="q">${mine ? 'Your measurements' : 'Nelly’s measurements'}</h2>`;
  if (!lock) o += `<div class="who"><button data-w="nelly" aria-pressed="${!mine}">Nelly’s</button><button data-w="mine" aria-pressed="${mine}">Mine</button></div>`;
  if (wipAt() >= 0) o += `<p class="her">Nelly has finished round ${WIP.round} (${WIP.day}). <button data-her>Look at that round</button></p>`;
  o += `<p class="lead">${lock ? 'You are already knitting this size, so it is locked. To change it, start again from the beginning, under Help.' : mine ? 'The whole pattern now follows these numbers.' : 'This is the size Nelly is knitting. Type over any number, and the whole pattern changes to fit you.'}</p>` + pic('measure') + '<div class="ms">';
  for (const [k, n, name, hint] of MS) { o += field(k, `<i>${n}</i>`, name, hint, 'cm', off); if (k === 'loop') o += `<div class="mz tip"><b>Don’t skip number 3</b>Nelly’s first top part was planned without it. At round 21 it was tight and only just reached the armpit. If you have broad or muscular shoulders, this number matters most.</div>`; }
  o += `</div><p class="hd">How should it fit?</p><div class="fit">${Object.keys(FITN).map(k => `<button data-fit="${k}" aria-pressed="${st.m.fit === k}"${off}>${FITN[k]}</button>`).join('')}</div>`;
  const odd = st.m.wide || st.m.st !== NELLY.st || st.m.rows !== NELLY.rows;
  o += `<details${odd ? ' open' : ''}><summary>Your swatch, and wider hips or belly</summary><p>On 12 mm needles with two strands, Nelly gets 7 stitches and 9 rows in 10 cm. If your swatch is different, type yours. In the sweater the rounds came out lower than in the swatch, about 0.95 cm each. The lengths already allow for that.</p>${field('st', '<span></span>', 'Stitches in 10 cm', 'Count across, over 10 cm', '', off)}${field('rows', '<span></span>', 'Rows in 10 cm', 'Count down one column of V stitches', '', off)}${field('wide', '<span></span>', 'Widest part of your body', 'Only if your chest, belly or hips are wider than number 1', 'cm', off)}</details>`;
  return o + `<div id="res">${outcome(st.m)}</div><p class="after">The sizes are calculated. Nobody has finished a sweater with them yet, so you try it on before the sleeves come off. Your numbers stay in this browser.</p>` + (S[at() + 1] && !lock ? `<p class="nx">Next: <b>${nextOf(1)}</b></p>` : '');
}
const nextOf = i => { const s = S[i]; if (!s) return ''; return s.kind === 'row' ? `${esc(s.title)}${s.short ? ', ' + s.short : ''}` : esc(s.title); };

const act = t => `<span>${t.replace(/hang a marker/, '<span class="hang">$&</span>').replace(/hang the odd-coloured marker/, '<span class="hang odd">$&</span>').replace(/make one left|make one right|thumb loop/g, m => { const k = { left: 'l', right: 'r', loop: 'u' }[m.split(' ').pop()]; return `<b class="kf"><i class="g${k}">${{ l: 'L', r: 'R', u: 'T' }[k]}</i>${m}</b>`; }).replace(/(knit|purl) (\d+)/g, '$1&nbsp;$2')}</span>`; // new stitches have the same letter and colour as in the drawing
function body(i) {
  const s = S[i];
  if (!s) return `<h2>It’s finished</h2><p class="lead">Every row is knitted. Enjoy your sweater.</p><p class="after">You can still open “All steps” to look something up.</p>`;
  if (s.kind === 'size') return sizeStep();
  let o = `<div class="head"><h2 class="${s.kind !== 'row' ? 'q' : s.big.length > 9 ? 'long' : ''}">${s.kind === 'row' ? s.big : s.title}</h2>`;
  if (s.kind === 'row' && s.end) o += `<p class="cnt">stitches at the end<b>${s.end}</b></p>`;
  o += '</div>' + yarnRow(s);
  if (i === wipAt()) o += `<p class="her"><b>Nelly is here.</b> This round was finished on ${WIP.day}.</p>`;
  if (s.fix) o += '<p class="lead"><b>First, hide the colour step.</b></p>' + list('ol', s.fix.steps) + CH.hide(s.fix.lo, s.fix.hi);
  if (s.lead) o += `<p class="lead">${s.lead}</p>`;
  // the whole row on one needle; if its stitches get too small to count on this screen, each part follows once more, larger
  let near = null, dir = '';
  if (s.walk || s.draw) {
    const [hist, edge] = CH.history(S, i), m = $('main'), cs = getComputedStyle(m), W = Math.max(280, Math.round(m.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)));
    const mk = k => s.one ? (k === (s.walk || s.draw).length - 1 ? 2 : 0) : s.marks === undefined || k >= s.marks ? 0 : k === s.odd ? 2 : 1;
    const parts = (s.walk || s.draw).map(([n, t, , c], k) => ({ text: s.walk ? c || t : t, name: n.startsWith('Under') ? '' : n, mark: mk(k) }));
    const all = s.id === 'y6' ? [...parts, { text: 'cast on ' + s.cast, name: '', mark: 0 }] : parts;
    dir = `<p class="dir"><span>last</span><span>right needle, ${/^y[1-6]$/.test(s.id) ? 'row' : 'round'} done</span><span>first stitch</span></p>` + CH.draw(all, W, s.yarn, hist, edge, s.needle, true);
    const close = CH.room(all, W) < 7.5; near = k => close ? CH.draw([parts[k]], Math.min(W, 460), s.yarn, hist, edge, s.needle) : '';
  }
  if (s.walk) o += dir + `<div class="walk">${s.walk.map(([n, t, e], k) => `<div><p><b>${n}</b>${act(t)}<span class="hv">${e}<small> stitches</small></span></p>${near(k)}</div>`).join('')}</div>`;
  if (s.wsum) o += `<p class="say">${s.wsum}</p>`;
  if (s.table) o += '<table>' + s.table.map((r, k) => '<tr>' + r.map(c => k ? `<td>${c}</td>` : `<th>${c}</th>`).join('') + '</tr>').join('') + '</table>';
  o += list('ul', s.list) + list('ol', s.steps);
  if (s.draw) o += dir + (near(0) ? `<div class="walk">${s.draw.map(([n], k) => `<div><p><b>${n}</b></p>${near(k)}</div>`).join('')}</div>` : '');
  if (s.opts) o += '<div class="opt">' + s.opts.map(([v, t, d, no], k) => { return `<button data-o="${k}" aria-pressed="${C[s.key] === v}"${no ? ' disabled' : ''}><b>${t}</b><span>${no || d}</span></button>`; }).join('') + '</div>';
  if (s.num) { const [lo, hi, t] = s.num, v = C[s.key]; o += `<div class="num">${t}<div><button data-n="-1" aria-label="One round less"${v <= lo ? ' disabled' : ''}>−</button><strong>${v}</strong><button data-n="1" aria-label="One round more"${v >= hi ? ' disabled' : ''}>+</button></div><p class="say">${numSay(s, v)}</p></div>`; }
  if (s.after) o += `<p class="after">${s.after}</p>`;
  const same = run(i); if (same > 1 && i === at()) o += `<p class="after"><b>${same} rounds like this in a row.</b> Tap once after each one.</p>`;
  for (const [k, op] of s.pics || []) if (op) o += pic(k);
  for (const [k, op] of s.pics || []) if (!op) o += `<details><summary>Picture: ${ALT[k].charAt(0).toLowerCase() + ALT[k].slice(1)}</summary>${pic(k)}</details>`;
  if (s.vid && s.vid.length) o += `<p class="vid">${s.vid.map(k => `<a href="${V[k][0]}" target="_blank" rel="noopener">${V[k][1]}</a>`).join('<br>')}<br><small>Tutorials on other sites. They need internet.</small></p>`;
  const n = st.notes[s.id] || '';
  o += `<details${n || s.kind === 'try' ? ' open' : ''}><summary>${n ? 'Your note' : 'Add a note'}</summary><textarea id="note" aria-label="Your note" placeholder="${s.kind === 'try' ? 'How does it fit?' : 'Anything to remember'}">${esc(n)}</textarea></details>`;
  if (S[i + 1]) o += `<p class="nx">Next: <b>${nextOf(i + 1)}</b></p>`;
  return o;
}
const plainRow = s => s && s.kind === 'row' && s.lead === 'Knit every stitch.' && !s.sw && !s.steps;
const run = i => { let n = 0; while (plainRow(S[i + n]) && S[i + n].part === S[i].part) n++; return n; };
function numSay(s, v) {
  const n = k => `${k} round${k > 1 ? 's' : ''}`, d = v - (s.key === 'top' ? C.Z.try : s.key === 'body' ? C.Z.body0 : Math.max(C.Z.sleeve0 - 4, C.minSleeve));
  if (s.key === 'top') return d ? `${d} more plain round${d > 1 ? 's' : ''}, for about ${cm(d, C.Z)} cm.` : 'No more rounds. It is deep enough now.';
  const each = s.key === 'sleeve' ? ' on each sleeve' : '';
  return !d ? 'You are there now.' : d > 0 ? `${d} more round${d > 1 ? 's' : ''}${each}.` : `Undo ${n(-d)}, back to round ${v}.`;
}

let shown = null;
const RIB = '<svg class="rib" viewBox="0 0 14 20" aria-hidden="true"><path d="M1.500 1.500h11v16.500L7 13.500 1.500 18z"/></svg>';
const nameOf = i => S[i] ? S[i].title : 'the end';
const nav = (i, cur) => `<div id="nav"${i !== cur ? ' class="pk"' : ''}><button data-j="-1" aria-label="Jump to the section before"${i <= 0 ? ' disabled' : ''}>«</button><button data-g="-1" aria-label="Look at the step before"${i <= 0 ? ' disabled' : ''}>‹</button>${i === cur ? `<span>${RIB}Your bookmark</span>` : `<span class="off">${RIB}<em class="lg">Bookmark is on </em><em>${esc(nameOf(cur))}</em></span>`}<button data-g="1" aria-label="Look at the next step"${i >= S.length ? ' disabled' : ''}>›</button><button data-j="1" aria-label="Jump to the next section"${i >= S.length ? ' disabled' : ''}>»</button></div>`;
function jump(d) { // to the start of the next section, or of this one and then the one before
  const i = view === null ? at() : view, first = S.map((s, k) => k).filter(k => !k || S[k].part !== S[k - 1].part).concat(S.length);
  look((d > 0 ? first.find(k => k > i) : first.filter(k => k < i).pop()) - i);
}
function look(d) { // browse: the bookmark stays where it is
  const n = Math.max(0, Math.min(S.length, (view === null ? at() : view) + d)); view = n === at() ? null : n; render(true);
}
function render(top) {
  const cur = at(), i = view === null ? cur : view, s = S[i], pk = view !== null && view !== cur;
  sweater(i);
  $('main').innerHTML = nav(i, cur) + body(i);
  if (top || shown !== i) { $('main').scrollTop = 0; shown = i; }
  const cnt = PARTS.map(([p]) => { const a = S.filter(x => x.part === p), d = a.filter(x => idx(x.id) < cur).length; return [a.length, d]; });
  $('bar').innerHTML = cnt.map(([n, d]) => `<i style="flex-grow:${Math.max(n, 7)}"><b style="width:${100 * d / n}%"></b></i>`).join('');
  const rows = S.filter(x => x.kind === 'row'), rd = rows.filter(x => idx(x.id) < cur).length, ps = s && S.filter(x => x.part === s.part);
  $('wp').textContent = s ? `${PARTS.find(p => p[0] === s.part)[1]}, step ${ps.indexOf(s) + 1} of ${ps.length}` : 'All done';
  $('wn').textContent = `${rd} of ${rows.length} rows`;
  const tl = isDone() ? null : left(S, cur, st.t).map(span);
  $('tl').hidden = !tl; if (tl) { $('tc').textContent = tl[0] + ' left in chapter'; $('ts').textContent = tl[1] + ' in sweater'; }
  const b = $('done'); 
  b.firstChild.textContent = pk ? 'Back to ' + nameOf(cur) : !s ? 'Finished' : s.btn || (s.kind === 'row' ? s.big + ' done' : 'Go on');
  b.disabled = !pk && !s;
  const u = $('undo'); u.lastElementChild.textContent = pk ? 'Move bookmark here' : 'Undo'; u.setAttribute('aria-label', pk ? 'Move the bookmark to this step' : 'Undo the last tap'); u.className = pk ? 'pk' : ''; u.disabled = !pk && cur === 0;
  status();
}
const clock = t => { const d = new Date(t), n = new Date(), y = d.toDateString() === n.toDateString(); return (y ? '' : d.toLocaleDateString([], { day: 'numeric', month: 'short' }) + ', ') + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
function status() {
  $('last').textContent = st.last ? `Last: ${st.last[0]}, ${clock(st.last[1])}` : '';
  const e = $('sync'); e.className = canStore ? '' : 'bad'; e.textContent = canStore ? 'Saved in this browser' : 'Keep this page open, or note the row';
}
const toast = t => { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3500); };

// ---------- taps
let lastTap = 0;
function go() {
  if (bad) return;
  if (view !== null && view !== at()) { view = null; return render(true); }
  const now = Date.now(), i = at(), s = S[i]; if (!s || now - lastTap < 450) return; // a double tap counts once
  lastTap = now; view = null;
  change(() => { if (s.key && !(s.key in st.ch)) st.ch = { ...st.ch, [s.key]: C[s.key] }; if (st.last) st.t = learn(st.t, s, (now - st.last[1]) / 1000); st.last = [s.title, now]; const S2 = S; st.cur = i + 1 < S2.length ? S2[i + 1].id : 'fin'; });
  try { navigator.vibrate && navigator.vibrate(25); } catch {}
  render(true);
}
function back() {
  if (view !== null && view !== at()) { const s = S[view], was = nameOf(at()); view = null; change(() => { st.cur = s ? s.id : 'fin'; st.last = null; }); render(true); return toast(`Bookmark moved to ${s ? s.title : 'the end'}. It was on ${was}.`); }
  const i = at(); if (i <= 0) return;
  lastTap = 0; change(() => { st.cur = S[i - 1].id; st.t = (st.t || []).filter(x => x[0] !== st.cur); st.last = null; }); render(true); toast(`Back to ${S[at()].title}`);
}
$('done').onclick = go; $('undo').onclick = back;
addEventListener('keydown', e => { if (e.repeat || /INPUT|TEXTAREA|BUTTON|SUMMARY|A/.test(e.target.tagName) && e.target.id !== 'done' || document.querySelector('dialog[open]')) return; if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); go(); } if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { e.preventDefault(); look(e.code === 'ArrowLeft' ? -1 : 1); } if (e.code === 'Backspace') { e.preventDefault(); back(); } });
$('main').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('her' in b.dataset) { look(wipAt() - (view === null ? at() : view)); return; }
  if (b.dataset.j) { jump(+b.dataset.j); return; }
  if (b.dataset.g) { look(+b.dataset.g); return; }
  const i = view === null ? at() : view, s = S[i];
  if (b.dataset.z) { const z = $('zoom'); z.querySelector('.z').innerHTML = art(b.dataset.z); z.showModal(); return; }
  if (b.dataset.fit) { size({ fit: b.dataset.fit }); return; }
  if (b.dataset.w) { if (b.dataset.w === 'nelly') { size({ ...NELLY }); } else { const f = $('m-around'); f.focus(); f.select(); } return; }
  if (!s.key) return;
  const cid = S[i].id, keep = $('main').scrollTop;
  const val = b.dataset.o !== undefined ? s.opts[+b.dataset.o][0] : b.dataset.n ? C[s.key] + +b.dataset.n : undefined;
  if (val === undefined) return;
  change(() => { st.ch = { ...st.ch, [s.key]: val }; });
  if (view !== null) view = idx(cid);
  render(); $('main').scrollTop = keep;
});
// a changed measurement: the choices belong to the old size, so they go back to the plan
function size(m, keep) {
  const y = $('main').scrollTop, next = { ...st.m, ...m }; bad = !!plan(next).err;
  if (bad) st.m = next; else { view = null; change(() => { st.m = next; st.ch = {}; }); }
  if (!keep) { render(); $('main').scrollTop = y; }
  else { // someone is typing: change the words around the fields, never the fields
    const box = document.createElement('div'); box.innerHTML = sizeStep();
    { const a = $('main').querySelector('.her'); if (a) a.hidden = wipAt() < 0; }
    for (const q of ['h2', '.lead', '.who', '#res']) $('main').querySelector(q).innerHTML = box.querySelector(q).innerHTML;
    sweater(at()); $('done').firstChild.textContent = S[0].btn;
  }
  $('done').disabled = bad;
}
let bad = false;
$('main').addEventListener('input', e => {
  if (e.target.dataset.m) { const k = e.target.dataset.m, v = parseFloat(e.target.value.replace(',', '.')), x = isFinite(v) ? Math.round(v * 10) / 10 : 0; size({ [k]: x }, true); const [lo, hi] = LIMITS[k] || [0, 1e3]; e.target.setAttribute('aria-invalid', !(x >= lo && x <= hi)); return; }
  const s = S[view === null ? at() : view], el = e.target; if (!s) return;
  if (el.id === 'note') st.notes = { ...st.notes, [s.id]: el.value.slice(0, 2000) };
  else return;
  st.at = Date.now(); local(); status();
});

// ---------- all steps
$('bl').onclick = () => {
  const cur = at(); let o = '';
  for (const [p, t] of PARTS) { o += `<h3 id="sec-${p}">${t}</h3>`; S.forEach((s, i) => { if (s.part === p) o += `<button data-i="${i}" class="${i < cur ? 'dn' : i === cur ? 'now' : ''} y-${s.yarn || ''}"><span class="dot"></span><span>${s.title}${i === cur ? RIB : ''}${i === wipAt() ? '<span class="her">Nelly is here</span>' : ''}</span><span>${s.end ? s.end + ' stitches' : ''}</span></button>`; }); }
  $('secs').innerHTML = PARTS.map(([p, t]) => `<button data-s="${p}">${t}</button>`).join('');
  $('list').innerHTML = '<p style="margin-bottom:18px">Tap a step to look at it. Your bookmark stays where it is until you tap “Move bookmark here”.</p>' + o; $('dl').showModal();
  const n = $('list').querySelector('.now'); n ? n.scrollIntoView({ block: 'center' }) : 0;
};
$('secs').onclick = e => { const b = e.target.closest('button'); if (b) { const h = $('sec-' + b.dataset.s); $('dl').scrollTop += h.getBoundingClientRect().top - $('secs').getBoundingClientRect().bottom - 12; } };
$('list').onclick = e => { const b = e.target.closest('button'); if (!b) return; view = +b.dataset.i; if (view === at()) view = null; $('dl').close(); render(true); };
document.querySelectorAll('[data-x]').forEach(b => b.onclick = () => b.closest('dialog').close());

// ---------- help, place code
$('bh').onclick = () => { $('code').textContent = placeCode(); $('dh').showModal(); };
$('cgo').onclick = () => { const r = readCode($('ci').value); if (!r) { $('cm').textContent = 'That code doesn’t fit. It looks like ' + placeCode(); return; } view = null; change(() => { st.cur = r.cur; st.m = r.m; st.ch = r.ch; st.last = null; }); $('ci').value = ''; $('cm').textContent = ''; $('dh').close(); render(true); toast(`Your place is now ${S[at()] ? S[at()].title : 'the end'}`); };
function ask(h, p, bs) { const d = $('ask'); d.querySelector('h2').textContent = h; d.querySelector('p').textContent = p; const w = d.querySelector('div'); w.innerHTML = ''; bs.forEach(([t, f], k) => { const b = document.createElement('button'); b.className = 'b2' + (k ? '' : ' fill'); b.textContent = t; b.onclick = () => { d.close(); f(); }; w.append(b); }); d.oncancel = e => e.preventDefault(); if (!d.open) d.showModal(); }
$('rst').onclick = () => ask('Clear everything?', 'Your place, choices and notes will be gone.', [['Keep my place', () => {}], ['Clear everything', () => { view = null; change(() => { st = fresh(); }); $('dh').close(); render(true); }]]);

const typing = () => /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '') && $('main').contains(document.activeElement);
let rz, wide = innerWidth; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (innerWidth !== wide && !typing()) { wide = innerWidth; const y = $('main').scrollTop; render(); $('main').scrollTop = y; } }, 150); }); // the row is drawn to fit the width
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
let lock; async function wake() { try { lock = await navigator.wakeLock.request('screen'); } catch {} } // keeps the screen on where the browser allows it

// ---------- start
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && okState(o.st)) st = clean(o.st); } catch { canStore = false; }
if (!canStore || !st.at) { const h = readCode(location.hash); if (h) { st.cur = h.cur; st.m = h.m; st.ch = h.ch; } }
// the neck used to come before the body. Whoever stopped there goes on with the round after it
if (st.v === 1 && st.at && !st.order && /^(k\d|n\d|t2)$/.test(st.cur)) st.cur = 'b' + (settle({ m: st.m, ...st.ch }).top + 1);
// the hem and cuffs used to come before the second sleeve; now both sleeves come first, and all ribbing after them
if (st.v === 1 && st.at && !(st.order >= 3)) { if (/^(c3|h\d+)$/.test(st.cur)) st.cur = 'bp'; else if (/^s1-(g|x|c\d)$/.test(st.cur)) st.cur = 's1-p'; }
st.order = 3;
if (!st.m || plan(st.m).err) st.m = { ...NELLY };
rebuild(); if (location.hash === '#nelly' && wipAt() >= 0 && wipAt() !== at()) view = wipAt(); // the link to Nelly's own round
render(true); local(); wake();
}
