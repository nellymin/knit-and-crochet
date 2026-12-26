// Draws a row the way it hangs on the needle. You knit from right to left, so every drawing starts at the right.
const CH = (() => {
  const f = n => n.toFixed(1), C = { s: ['#C0AF9B', '#6F6148'], b: ['#6F80B8', '#333F6B'], r: ['#E0664C', '#8E2612'], l: ['#F0B429', '#8A5A00'], u: ['#25B3C4', '#0B5560'] }, TAG = { l: 'L', r: 'R', u: 'T' }, NEW = 'mlru';
  // the words of a part become single stitches: k knit, p purl, l and r make one left and right, u thumb loop, m cast on, t two knitted together
  function ops(text) {
    const o = [];
    for (const p of text.split(', ')) {
      let m;
      if ((m = p.match(/^(knit|purl) (\d+)$/))) for (let i = 0; i < +m[2]; i++) o.push(m[1][0]);
      else if (p === 'make one left') o.push('l');
      else if (p === 'make one right') o.push('r');
      else if (p === 'thumb loop') o.push('u');
      else if ((m = p.match(/^cast on (\d+)$/))) for (let i = 0; i < +m[1]; i++) o.push('m');
      else if (p === 'knit 2 together') o.push('t');
      else if ((m = p.match(/^rib (\d+)$/))) for (let i = 0; i < +m[1]; i++) o.push(i % 2 ? 'p' : 'k');
      else if (!/^hang (a|the odd-coloured) marker$/.test(p)) throw Error('chart: ' + p);
    }
    return o;
  }
  // Draws parts = [{ text, name, mark }] on one needle, W wide. mark: a ring after the part, 1 between parts, 2 where the round starts.
  // hist: the rows below, newest first, as [yarn, inside facing you, rib]
  const room = (parts, W) => { const n = parts.reduce((a, p) => a + ops(p.text).length, 0), gaps = parts.reduce((a, p, k) => a + (k < parts.length - 1 ? p.mark ? 13 : 0 : 0), 0); return Math.min(26, (W - 46 - gaps) / n); };
  function draw(parts, W, yarn, hist, edge, mm, whole) {
    const w = room(parts, W), sw = Math.max(Math.min(1.6, w * .4), w * .3), line = w < 5 ? w * .22 : Math.min(2, w * .14) + (w < 9 ? .3 : 0), H = Math.max(Math.min(9, w * 1.5), w * .8), tall = Math.max(9, w * .62), tags = parts.some(p => /make one|thumb/.test(p.text)), high = tags && w < 11 && parts.some(p => /thumb/.test(p.text)), y0 = (whole ? 26 : 24) + (tags ? 12 : 0) + (high ? 13 : 0), top = y0 - tall, under = y0 + tall + 1;
    const cols = y => y === 'bb' ? ['s', 's'] : y === 'mx' ? ['b', 's'] : ['b', 'b'], rows = Math.min(3, hist.length), bottom = under + H * (rows + .25);
    const paint = P => ['s', 'b', 'r', 'l', 'u'].map(k => P[k] ? `<path d="${P[k]}" stroke="${C[k][1]}" stroke-width="${f(sw + line)}"/><path d="${P[k]}" stroke="${C[k][0]}" stroke-width="${f(sw)}"/>` : '').join('');
    const none = () => ({ s: '', b: '', r: '', l: '', u: '' }), layers = [none(), none(), none()], live = none();
    let cord = '', rings = '', ar = '', labels = '', x0 = W - 16;
    parts.forEach((p, k) => {
      const o = ops(p.text), n = o.length, X = i => x0 - (i + .5) * w, L = x0 - n * w;
      const old = o.map((q, i) => [q, i]).filter(q => !NEW.includes(q[0])).flatMap(q => q[0] === 't' ? [[q[0], q[1] - .24], [q[0], q[1] + .24]] : [q]), N = old.length;
      // the fabric: right under the needle each stitch hangs below its loop, further down they spread evenly
      for (let d = Math.min(rows, o.includes('t') ? 1 : 3) - 1; d >= 0; d--) {
        const [y, inside, rib] = hist[d], [a, b] = cols(y), yy = under + H * .35 + d * H, P = layers[d];
        old.forEach(([q, i], j) => {
          const t = Math.min(1, d), x = X(i) * (1 - t) + (x0 - (j + .5) * (n * w / N)) * t, u = (q === 't' ? w * .5 : w) * (1 - t) + n * w / N * t, [l, r] = (j + d) % 2 ? [a, b] : [b, a];
          if (d === 0 ? q === 'p' : rib ? j % 2 : inside) P[l] += `M${f(x - u * .4)} ${f(yy + H * .3)}Q${f(x)} ${f(yy - H * .42)} ${f(x + u * .4)} ${f(yy + H * .3)}`;
          else { P[l] += `M${f(x - u * .36)} ${f(yy - H * .35)}Q${f(x - u * .3)} ${f(yy + H * .3)} ${f(x - u * .04)} ${f(yy + H * .62)}`; P[r] += `M${f(x + u * .36)} ${f(yy - H * .35)}Q${f(x + u * .3)} ${f(yy + H * .3)} ${f(x + u * .04)} ${f(yy + H * .62)}`; }
        });
      }
      if (edge && N) cord += `M${f(L)} ${f(bottom)}H${f(x0)}`;
      const [a, b] = cols(yarn);
      o.forEach((q, i) => { const x = X(i), h = q === 't' ? .4 : .3; live[TAG[q] ? q : q === 'm' ? 'u' : q === 't' ? 'r' : i % 2 ? a : b] += `M${f(x - w * .2)} ${f(under)}C${f(x - w * .5)} ${f(y0)} ${f(x - w * h)} ${f(top)} ${f(x)} ${f(top)}S${f(x + w * .5)} ${f(y0)} ${f(x + w * .2)} ${f(under)}`; if (TAG[q]) { const z = w < 11 ? 11 : 14, up = q === 'u' && high ? 13 : 0; ar += (up ? `<path d="M${f(x)} ${f(top - 3)}v-${up}" stroke="${C.u[1]}" stroke-width="1.2"/>` : '') + `<text x="${f(x)}" y="${f(top - 6 - up)}" text-anchor="middle" font-size="${z}" font-weight="700" font-family="Rubik,sans-serif" class="t${q}">${TAG[q]}</text>`; } });
      if (p.mark) { const c = p.mark === 2 ? ['#5A1E6B', '#B565CC'] : ['#0E4A2C', '#33A56B'], e = `<ellipse cx="${f(L - 6.5)}" cy="${y0 + 3}" rx="4.500" ry="12"`; rings += `${e} stroke="${c[0]}" stroke-width="4.600"/>${e} stroke="${c[1]}" stroke-width="2.400"/>`; }
      const txt = (x, y, t, z, b) => `<text x="${f(x)}" y="${f(y)}" text-anchor="middle" font-size="${z}" font-weight="${b}" font-family="Rubik,sans-serif" fill="currentColor">${t}</text>`;
      if (whole) { const c = Math.min((x0 + L) / 2, W - 17); labels += (n * w > 24 ? `<path d="M${f(L + 2)} ${f(bottom + 5)}v4H${f(x0 - 2)}v-4" stroke="currentColor" stroke-width="1.2"/>` : '') + txt(c, bottom + 25, n, 15, 600) + (p.name ? txt(c, bottom + 40, p.name, 12, 400) : ''); }
      else if (n > 13) for (let k = 10; k <= n; k += 10) labels += `<path d="M${f(X(k - 1))} ${f(bottom + 1)}v4" stroke="currentColor" stroke-width="1.4"/>` + txt(X(k - 1), bottom + 17, k, 12, 400); // a number under every 10th stitch
      x0 = L - (p.mark && k < parts.length - 1 ? 13 : 0);
    });
    const E = x0, last = parts[parts.length - 1].mark ? 12 : 4, y1 = Math.min(0, top - 19), y2 = whole ? bottom + 45 : bottom + (labels ? 22 : 5), nd = mm === 9 ? ['#A9B0BC', '#5B6270'] : ['#B98A58', '#7A5330'];
    const g = (cord ? `<path d="${cord}" stroke="${C.s[1]}" stroke-width="${f(sw + line)}"/><path d="${cord}" stroke="${C.s[0]}" stroke-width="${f(sw)}"/>` : '') + layers.reverse().map(paint).join('')
      + `<path d="M${W} ${y0 - 4.5}H${f(E - last)}L${f(E - last - 15)} ${y0}L${f(E - last)} ${y0 + 4.5}H${W}Z" fill="${nd[0]}" stroke="${nd[1]}"/>` + paint(live) + rings + ar + labels;
    return `<svg class="ch${whole ? ' whole' : ''}" viewBox="0 ${f(y1)} ${f(W)} ${f(y2 - y1)}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${g}</svg>`;
  }
  // the rows below step i in the same piece of knitting
  function history(S, i) {
    const h = [], me = S[i].id.match(/^(s\d-|[a-z])/)[1]; let edge = false;
    for (let j = i - 1; j >= 0 && h.length < 3; j--) {
      const s = S[j], p = (s.id.match(/^(s\d-|[a-z])/) || [])[1];
      if (s.kind !== 'row' || !/\d$|-g$/.test(s.id)) continue;
      if (!(p === me || p === 'y' || me === 'h' && p === 'b')) continue;
      if (s.id === 'y0') { edge = true; break; }
      h.push([s.yarn, S[i].inside, s.hem === 'rib' || /-c\d$/.test(s.id)]);
    }
    if (S[i].id === 'y1') { h.push(['bb', true]); edge = true; }
    return [h, edge];
  }
  return { NEW, draw, room, history, ops };
})();
if (typeof module !== 'undefined') module.exports = { CH };
