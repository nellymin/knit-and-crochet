{
const $ = i => document.getElementById(i), KEY = 'sweater-rows-1';
const esc = t => String(t).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const ALT = { caston: 'Stitches cast on a needle', make1: 'How to make one', thumb: 'How to make a thumb loop', marker: 'What to do at each marker', join: 'How 8 new stitches close the front of the neck', split: 'The sleeves wait on scrap yarn, the body stays on the needle', neckrib: 'Where to pick up the 44 loops', neck: 'Pick up loops all around the neck', rib: 'A knit stitch looks like a V, a purl stitch like a bump', magic: 'Magic loop with 14 stitches in front and 14 behind', magicneck: 'Magic loop with 24 stitches in front and 24 behind', bindoff: 'Binding off closes the edge', balls: 'Which two balls to hold' };

// ---------- saved state, kept in this browser
const fresh = () => ({ v: 1, at: 0, cur: 'p1', ch: {}, notes: {}, t: [], last: null });
let st = fresh(), S = [], C = {}, view = null, edge = {}, sig = '', canStore = true;
const okState = o => o && typeof o === 'object' && o.v === 1 && typeof o.cur === 'string';
const clean = o => ({ ...fresh(), ...JSON.parse(JSON.stringify(o)) });
const local = () => { try { localStorage.setItem(KEY, JSON.stringify({ st })); canStore = true; } catch { canStore = false; } try { location.replace('#' + placeCode()); } catch {} };
const LET = { rib6: 'r', plain: 'p', rib3: 's' }, TEL = { r: 'rib6', p: 'plain', s: 'rib3' };
const placeCode = () => [st.cur, C.mix, C.body, LET[C.hem], C.full ? 'f' : 'n', C.sleeve, 'g', ...(C.neck === 'rib' ? ['r'] : [])].join('.');
function readCode(t) {
  const m = String(t).trim().toLowerCase().replace(/^#/, '').match(/^([a-z0-9-]+)\.(\d)\.(\d\d)\.([rps])\.([fn])\.(\d\d)\.([gx])(\.r)?$/);
  if (!m) return null;
  const ch = { mix: +m[2], body: +m[3], hem: TEL[m[4]], full: m[5] === 'f', sleeve: +m[6], neck: m[8] ? 'rib' : 'flat' };
  if (ch.mix < M0 || ch.mix > M0 + 2 || ch.body < 42 || ch.body > 50 || ch.sleeve < 40 || ch.sleeve > 52) return null;
  return build(ch).some(s => s.id === m[1]) || m[1] === 'fin' ? { cur: m[1], ch } : null;
}

// ---------- steps
const idx = id => id === 'fin' ? S.length : S.findIndex(s => s.id === id);
function rebuild() {
  C = settle(st.ch);
  S = build(C);
  if (/^p[2-5]$/.test(st.cur)) st.cur = 'y0'; // steps that were on the page once
  if (/^w\d$/.test(st.cur)) st.cur = { w1: 'b22', w2: 'b25', w3: 'b' + (25 + C.mix), w4: 'c2', w5: 'c4' }[st.cur] || 's1-22';
  if (st.cur === 's2-w6') st.cur = 's2-22';
  if (idx(st.cur) < 0) { // the row no longer exists after a changed choice: go to the choice that follows it
    const m = st.cur.match(/^(b|s1-|s2-)(\d+)$/); st.cur = m ? (m[1] === 'b' ? (idx('b' + m[2]) < 0 && +m[2] > 44 ? 'c3' : 'c2') : m[1] === 's1-' ? 'c5' : 's2-g') : m === null && /^h\d/.test(st.cur) ? 'h99' : S[0].id;
  }
}
const at = () => idx(st.cur), isDone = () => st.cur === 'fin';
function change(fn) { fn(); st.at = Date.now(); rebuild(); local(); }

// ---------- drawing
const ball = (x, k, n) => { const c = k === 's' ? ['#BBAA97', '#6F6148'] : ['#6A7AB0', '#333F6B'], r = 18; let o = `<circle cx="${x}" cy="20" r="${r}" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.6"/>`; for (const a of [-.5, 0, .5]) o += `<path d="M${x - r * .8} ${20 + a * r}q${r * .8} ${-r * .45} ${r * 1.6} 0" fill="none" stroke="${c[1]}" stroke-width="1.1" opacity=".55"/>`; return o + `<circle cx="${x}" cy="20" r="9" fill="#fff" stroke="${c[1]}" stroke-width="1.2"/><text x="${x}" y="24.600" text-anchor="middle" font-size="13" font-weight="600" fill="#23284A" font-family="Rubik,sans-serif">${n}</text>`; };
const word = ([k, n]) => (k === 's' ? 'beige ' : 'blue ') + n;
function yarnRow(s) {
  if (!s.yarn && !s.needle) return '';
  let o = '<div class="yarn">';
  if (s.yarn) { const [a, b] = s.balls || YARN[s.yarn].balls; o += `<svg viewBox="0 0 80 40" width="76" height="38" aria-hidden="true">${ball(20, a[0], a[1])}${ball(60, b[0], b[1])}</svg><span>${s.sw ? '<span class="new">New: </span>' : 'Hold '}<b>${word(a)}</b> + <b>${word(b)}</b></span>`; }
  else return '';
  return o + `<span class="nn${s.needle === 9 ? ' nine' : ''}">${s.needle} mm</span></div>`;
}
function sweater(i) {
  const k = JSON.stringify([C.mix, C.body, C.hem, C.full, C.sleeve, C.neck]), el = $('sw');
  if (k !== sig) { sig = k; const D = SW.draw(S, C); edge = D.edge; el.setAttribute('viewBox', D.vb.join(' ')); el.innerHTML = D.svg; }
  const on = new Set(S.slice(0, i).map(s => s.id));
  el.querySelectorAll('.r').forEach(g => g.classList.toggle('on', on.has(g.dataset.r)));
  let L = null; for (let j = i - 1; j >= 0 && !L; j--) { const s = S[j]; if (s.part === 'neck') continue; if (/^y[1-5]$/.test(s.id)) break; if (/^s\d-x|^h99/.test(s.id)) break; L = edge[s.id]; }
  $('sw').querySelector('#ndl').innerHTML = (L || []).map(q => `<path class="nd" d="${SW.pathOf(q)}"/>`).join('');
}
const list = (t, a) => a && a.length ? (t === 'ol' ? '<ol class="st">' : '<ul class="li">') + a.map(x => `<li>${x}</li>`).join('') + `</${t}>` : '';
const pic = k => IMG[k] ? `<figure><button data-z="${k}" aria-label="Enlarge: ${ALT[k]}"><img src="${IMG[k]}" alt="${ALT[k]}"></button></figure>` : '';
const nextOf = i => { const s = S[i]; if (!s) return ''; return s.kind === 'row' ? `${esc(s.title)}${s.short ? ', ' + s.short : ''}` : esc(s.title); };

const act = t => `<span>${t.replace(/hang a marker/, '<span class="hang">$&</span>').replace(/hang the odd-coloured marker/, '<span class="hang odd">$&</span>').replace(/make one left|make one right|thumb loop/g, m => { const k = { left: 'l', right: 'r', loop: 'u' }[m.split(' ').pop()]; return `<b class="kf"><i class="g${k}">${{ l: 'L', r: 'R', u: 'T' }[k]}</i>${m}</b>`; }).replace(/(knit|purl) (\d+)/g, '$1&nbsp;$2')}</span>`; // new stitches have the same letter and colour as in the drawing
function body(i) {
  const s = S[i];
  if (!s) return `<h2>It’s finished</h2><p class="lead">Every row is knitted. Enjoy your sweater.</p><p class="after">You can still open “All steps” to look something up.</p>`;
  let o = `<div class="head"><h2 class="${s.kind !== 'row' ? 'q' : s.big.length > 9 ? 'long' : ''}">${s.kind === 'row' ? s.big : s.title}</h2>`;
  if (s.kind === 'row' && s.end) o += `<p class="cnt">stitches at the end<b>${s.end}</b></p>`;
  o += '</div>' + yarnRow(s);
  if (s.lead) o += `<p class="lead">${s.lead}</p>`;
  // the whole row on one needle; if its stitches get too small to count on this screen, each part follows once more, larger
  let near = null, dir = '';
  if (s.walk || s.draw) {
    const [hist, edge] = CH.history(S, i), m = $('main'), cs = getComputedStyle(m), W = Math.max(280, Math.round(m.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)));
    const mk = k => s.marks === undefined || k >= s.marks ? 0 : k === s.odd ? 2 : 1;
    const parts = (s.walk || s.draw).map(([n, t, , c], k) => ({ text: s.walk ? c || t : t, name: n.startsWith('Under') ? '' : n, mark: mk(k) }));
    const all = s.id === 'y6' ? [...parts, { text: 'cast on 8', name: '', mark: 0 }] : parts;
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
  if (s.vid && s.vid.length) o += `<p class="vid">${s.vid.map(k => `<a href="${V[k][0]}" target="_blank" rel="noopener">${V[k][1]}</a>`).join('<br>')}<br><span style="color:var(--soft)">Tutorials on other sites. They need internet.</span></p>`;
  const n = st.notes[s.id] || '';
  o += `<details${n || s.kind === 'try' ? ' open' : ''}><summary>${n ? 'Your note' : 'Add a note'}</summary><textarea id="note" aria-label="Your note" placeholder="${s.kind === 'try' ? 'How does it fit?' : 'Anything to remember'}">${esc(n)}</textarea></details>`;
  if (S[i + 1]) o += `<p class="nx">Next: <b>${nextOf(i + 1)}</b></p>`;
  return o;
}
const plainRow = s => s && s.kind === 'row' && s.lead === 'Knit every stitch.' && !s.sw && !s.steps;
const run = i => { let n = 0; while (plainRow(S[i + n]) && S[i + n].part === S[i].part) n++; return n; };
function numSay(s, v) {
  if (s.key === 'body') return v === 44 ? 'As planned. You are there now.' : v < 44 ? `Undo ${44 - v} round${v < 43 ? 's' : ''}, back to round ${v}.` : `${v - 44} more round${v > 45 ? 's' : ''}. You can still pick the plain hem or the fuller sleeves, but not both.`;
  return v === 46 ? 'As planned. You are there now.' : v > 46 ? `${v - 46} more round${v > 47 ? 's' : ''} on each sleeve.` : `Undo ${46 - v} round${v < 45 ? 's' : ''}, back to round ${v}.`;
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
  const b = $('done'); b.className = pk ? 'none' : (s && s.yarn) || 'none';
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
  if (b.dataset.j) { jump(+b.dataset.j); return; }
  if (b.dataset.g) { look(+b.dataset.g); return; }
  const i = view === null ? at() : view, s = S[i];
  if (b.dataset.z) { const z = $('zoom'); z.querySelector('img').src = IMG[b.dataset.z]; z.querySelector('img').alt = ALT[b.dataset.z]; z.showModal(); return; }
  if (!s.key) return;
  const cid = S[i].id, keep = $('main').scrollTop;
  const val = b.dataset.o !== undefined ? s.opts[+b.dataset.o][0] : b.dataset.n ? C[s.key] + +b.dataset.n : undefined;
  if (val === undefined) return;
  change(() => { st.ch = { ...st.ch, [s.key]: val }; });
  if (view !== null) view = idx(cid);
  render(); $('main').scrollTop = keep;
});
$('main').addEventListener('input', e => {
  const s = S[view === null ? at() : view], el = e.target; if (!s) return;
  if (el.id === 'note') st.notes = { ...st.notes, [s.id]: el.value.slice(0, 2000) };
  else return;
  st.at = Date.now(); local(); status();
});

// ---------- all steps
$('bl').onclick = () => {
  const cur = at(); let o = '';
  for (const [p, t] of PARTS) { o += `<h3 id="sec-${p}">${t}</h3>`; S.forEach((s, i) => { if (s.part === p) o += `<button data-i="${i}" class="${i < cur ? 'dn' : i === cur ? 'now' : ''} y-${s.yarn || ''}"><span class="dot"></span><span>${s.title}${i === cur ? RIB : ''}</span><span>${s.end ? s.end + ' stitches' : ''}</span></button>`; }); }
  $('secs').innerHTML = PARTS.map(([p, t]) => `<button data-s="${p}">${t}</button>`).join('');
  $('list').innerHTML = '<p style="margin-bottom:18px">Tap a step to look at it. Your bookmark stays where it is until you tap “Move bookmark here”.</p>' + o; $('dl').showModal();
  const n = $('list').querySelector('.now'); n ? n.scrollIntoView({ block: 'center' }) : 0;
};
$('secs').onclick = e => { const b = e.target.closest('button'); if (b) { const h = $('sec-' + b.dataset.s); $('dl').scrollTop += h.getBoundingClientRect().top - $('secs').getBoundingClientRect().bottom - 12; } };
$('list').onclick = e => { const b = e.target.closest('button'); if (!b) return; view = +b.dataset.i; if (view === at()) view = null; $('dl').close(); render(true); };
document.querySelectorAll('[data-x]').forEach(b => b.onclick = () => b.closest('dialog').close());

// ---------- help, place code
$('bh').onclick = () => { $('code').textContent = placeCode(); $('dh').showModal(); };
$('cgo').onclick = () => { const r = readCode($('ci').value); if (!r) { $('cm').textContent = 'That code doesn’t fit. It looks like ' + placeCode(); return; } view = null; change(() => { st.cur = r.cur; st.ch = r.ch; st.last = null; }); $('ci').value = ''; $('cm').textContent = ''; $('dh').close(); render(true); toast(`Your place is now ${S[at()] ? S[at()].title : 'the end'}`); };
function ask(h, p, bs) { const d = $('ask'); d.querySelector('h2').textContent = h; d.querySelector('p').textContent = p; const w = d.querySelector('div'); w.innerHTML = ''; bs.forEach(([t, f], k) => { const b = document.createElement('button'); b.className = 'b2' + (k ? '' : ' fill'); b.textContent = t; b.onclick = () => { d.close(); f(); }; w.append(b); }); d.oncancel = e => e.preventDefault(); if (!d.open) d.showModal(); }
$('rst').onclick = () => ask('Clear everything?', 'Your place, choices and notes will be gone.', [['Keep my place', () => {}], ['Clear everything', () => { view = null; change(() => { st = fresh(); }); $('dh').close(); render(true); }]]);

const typing = () => /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '') && $('main').contains(document.activeElement);
let rz, wide = innerWidth; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (innerWidth !== wide && !typing()) { wide = innerWidth; const y = $('main').scrollTop; render(); $('main').scrollTop = y; } }, 150); }); // the row is drawn to fit the width
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
let lock; async function wake() { try { lock = await navigator.wakeLock.request('screen'); } catch {} } // keeps the screen on where the browser allows it

// ---------- start
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && okState(o.st)) st = clean(o.st); } catch { canStore = false; }
if (!canStore || !st.at) { const h = readCode(location.hash); if (h) { st.cur = h.cur; st.ch = h.ch; } }
rebuild(); render(true); local(); wake();
}
