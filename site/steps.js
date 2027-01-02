// The step-by-step pattern for any pattern: one step or row at a time, and the place is kept in this browser.
// The pattern itself is the PATTERN object in the project's own click-through/pattern.js:
//   { id, name, parts: [{ name, steps: [step, ...] }], pics: { key: { svg or src, alt } } }
// step: { id, title, say, text, list: [], ol: [], pic, check, warn, note, videos: [[address, words]], button }
//   check says how to tell it's right, warn names the common mistake and how to fix it. With a cycle they can be lists, one for each row
//   rows: 12          tap once per row, 12 times. first: 5 starts at Row 5. word: 'Round' instead of 'Row'
//   until: '120 cm'   as many rows as it takes, with a second button to go on
//   cycle: [a, b]     what each row says in turn, instead of one say; with as many pictures in pic, each row shows its own. A function (row number) => words also works
// Ids are what a saved place refers to, so don't rename them.
(() => {
  const P = PATTERN, $ = i => document.getElementById(i), KEY = 'steps-' + P.id;
  const S = P.parts.flatMap((p, k) => p.steps.map(s => ({ ...s, part: k }))), LAST = S.length;
  const counted = s => s && (s.rows || s.until), first = s => s.first || 1, word = s => s.word || 'Row';
  let st = { step: S[0].id, row: 0 }, view = null, canStore = true, lastTap = 0;
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && (o.step === 'end' || S.some(s => s.id === o.step))) st = { step: o.step, row: Math.max(0, +o.row || 0), was: o.was }; } catch { canStore = false; }
  const at = () => st.step === 'end' ? LAST : S.findIndex(s => s.id === st.step);
  if (S[at()] && S[at()].rows && st.row >= S[at()].rows) st.row = S[at()].rows - 1;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); canStore = true; } catch { canStore = false; } };
  const says = (s, n) => typeof s.cycle === 'function' ? s.cycle(n) : s.cycle ? s.cycle[(n - first(s)) % s.cycle.length] : s.say;
  const list = (t, a) => a ? `<${t}>${a.map(x => `<li>${x}</li>`).join('')}</${t}>` : '';
  const pic = k => { const p = P.pics && P.pics[k]; return p ? `<figure>${p.svg || `<img src="${p.src}" alt="${p.alt}">`}</figure>` : ''; };

  // one picture for each row of the cycle: show only the one for the row you are on
  const pics = (s, here, n) => { const a = [].concat(s.pic || []); return here && counted(s) && Array.isArray(s.cycle) && a.length === s.cycle.length ? [a[(n - first(s)) % a.length]] : a; };

  function body(i) {
    const s = S[i]; if (!s) return `<h2>It’s finished</h2><p class="text">${P.end || 'Every row is done. Enjoy it.'}</p>`;
    const here = i === at(), n = first(s) + (here ? st.row : 0);
    let o = `<h2>${counted(s) && here ? `${word(s)} ${n}` : s.title}</h2>`;
    if (counted(s)) o += `<p class="left">${here ? s.title + ', ' : ''}${s.until ? 'until it measures ' + s.until : here ? `${s.rows - st.row} to go` : `${s.rows} ${word(s).toLowerCase()}s`}</p>`;
    if (counted(s) && !here && Array.isArray(s.cycle)) o += list('ol', s.cycle); else { const t = says(s, n); if (t) o += `<p class="say">${t}</p>`; }
    if (s.text) o += `<p class="text">${s.text}</p>`;
    o += list('ul', s.list) + list('ol', s.ol) + pics(s, here, n).map(pic).join('');
    const own = a => Array.isArray(a) ? a[here ? (n - first(s)) % a.length : 0] : a, ok = own(s.check), no = own(s.warn);
    if (ok) o += `<p class="check"><b>Check:</b> ${ok}</p>`;
    if (no) o += `<p class="warn"><b>Watch out:</b> ${no}</p>`;
    if (s.note) o += `<p class="note">${s.note}</p>`;
    if (s.videos) o += `<p class="vid">${s.videos.map(([u, t]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('<br>')}</p>`;
    return o + (S[i + 1] ? `<p class="next">Next: <b>${S[i + 1].title}</b></p>` : '');
  }
  function render(top) {
    const cur = at(), i = view === null ? cur : view, s = S[i], c = S[cur], peek = i !== cur;
    $('body').innerHTML = body(i); if (top) $('main').scrollTop = 0;
    $('parts').innerHTML = P.parts.map((p, k) => { const a = S.filter(x => x.part === k), done = a.filter(x => S.indexOf(x) < cur).length + (c && c.part === k && c.rows ? st.row / c.rows : 0); return `<i style="flex:${Math.max(3, a.length)}"><b style="width:${100 * done / a.length}%"></b></i>`; }).join('');
    $('part').textContent = s ? P.parts[s.part].name : 'All done';
    $('kept').textContent = canStore ? 'Saved in this browser' : 'Keep this page open';
    $('peek').hidden = !peek; if (peek) $('peek').firstElementChild.textContent = `Just looking. Your place is ${c ? c.title : 'the end'}.`;
    $('done').textContent = peek ? 'Back to my place' : !s ? 'Finished' : counted(s) ? `${word(s)} ${first(s) + st.row} done` : s.button || 'Done';
    $('done').disabled = !peek && !s;
    $('undo').textContent = peek ? 'Move my place here' : 'Undo'; $('undo').disabled = !peek && cur === 0 && !st.row;
    $('enough').hidden = peek || !s || !s.until || !st.row; if (s && s.until) $('enough').textContent = `It measures ${s.until}, go on`;
  }
  function next() { const i = at(), s = S[i]; st = { step: S[i + 1] ? S[i + 1].id : 'end', row: 0, was: { ...(st.was || {}), [s.id]: st.row } }; }
  function done() {
    if (view !== null && view !== at()) { view = null; return render(true); }
    const s = S[at()], now = Date.now(); if (!s || now - lastTap < 350) return; // a double tap counts once
    lastTap = now; view = null;
    if (s.until) st.row++; else if (s.rows && st.row < s.rows - 1) st.row++; else next();
    save(); render(st.row === 0);
  }
  function undo() {
    if (view !== null && view !== at()) { st = { ...st, step: S[view] ? S[view].id : 'end', row: 0 }; view = null; }
    else if (st.row) st.row--;
    else { const i = at(); if (!i) return; const p = S[i - 1]; st = { ...st, step: p.id, row: p.rows ? p.rows - 1 : p.until ? (st.was || {})[p.id] || 0 : 0 }; }
    lastTap = 0; save(); render(true);
  }
  $('done').onclick = done; $('undo').onclick = undo;
  $('enough').onclick = () => { next(); save(); render(true); };
  $('all').onclick = () => {
    const cur = at(); let i = 0;
    $('list').innerHTML = P.parts.map(p => `<h3>${p.name}</h3>` + p.steps.map(s => { const k = i++; return `<button data-i="${k}" class="${k < cur ? 'past' : k === cur ? 'now' : ''}"><span>${s.title}</span><small>${k === cur ? 'You are here' : k < cur ? 'Done' : ''}</small></button>`; }).join('')).join('') + '<button class="again" data-again>Start again from the beginning</button>';
    $('sheet').showModal(); const n = $('list').querySelector('.now'); if (n) n.scrollIntoView({ block: 'center' });
  };
  $('list').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if ('again' in b.dataset) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to clear your place'; return; } st = { step: S[0].id, row: 0 }; view = null; save(); }
    else view = +b.dataset.i === at() ? null : +b.dataset.i;
    $('sheet').close(); render(true);
  };
  $('close').onclick = () => $('sheet').close();
  addEventListener('keydown', e => { if (e.repeat || $('sheet').open || /BUTTON|A/.test(e.target.tagName)) return; if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); done(); } if (e.code === 'Backspace') undo(); });
  const wake = async () => { try { await navigator.wakeLock.request('screen'); } catch {} }; // keeps the screen on where the browser allows it
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  render(true); wake();
})();
