// Draws the sweater stitch by stitch, in cm. Every row is one group that appears when it is knitted.
const SW = (() => {
  let w, h, T0, U, SWD, SO, TOP, Z;
  const f = n => n.toFixed(2), lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const d = [.643, .766], q = [.766, -.643]; // along the sleeve and across it
  function measure(c) { // the size: stitch width and row height, neck corner, underarm, width of the sleeve lying flat
    Z = c.Z; TOP = c.top; w = 1 / Z.g; h = 1 / Z.k; T0 = [Z.b0 / 2 * w - 2.1, -2.6]; U = [Z.body / 4 * w, TOP * h + .27]; SWD = Z.arm / 2 * w; SO = [U[0] + q[0] * SWD, U[1] + q[1] * SWD];
  }
  const bez = t => { const u = 1 - t, C = [SO[0] * .745, -2.2]; return [u * u * T0[0] + 2 * u * t * C[0] + t * t * SO[0], u * u * T0[1] + 2 * u * t * C[1] + t * t * SO[1]]; };
  const line = (a, b) => t => lerp(a, b, t);
  const leaf = (L0, L1, a, b, t0, t1, t2) => { // one leg of a V, warped into its cell
    const P = (u, v) => lerp(L0(a + (b - a) * u), L1(a + (b - a) * u), v), p = [P(t0, .02), P(t0 + (t1 - t0) * .25, .62), P(t1, 1.18), P(t2, .92), P(t0 + (t2 - t0) * 1.0, .42), P(t0 + .3 * Math.sign(t2 - t0) + 0, -.12)];
    return `M${f(p[0][0])} ${f(p[0][1])}Q${f(p[1][0])} ${f(p[1][1])} ${f(p[2][0])} ${f(p[2][1])}Q${f(p[3][0])} ${f(p[3][1])} ${f(p[4][0])} ${f(p[4][1])}L${f(p[5][0])} ${f(p[5][1])}Z`;
  };
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  // returns svg for one row between two lines; n stitches; col = yarn; bump(i) = purl
  function row(L0, L1, n, col, bump) {
    const P = { s: '', b: '' }, two = col === 'mx';
    let base = 'M', N = 8;
    for (let i = 0; i <= N; i++) { const p = L0(i / N); base += f(p[0]) + ' ' + f(p[1]) + 'L'; }
    for (let i = N; i >= 0; i--) { const a = L0(i / N), p = lerp(a, L1(i / N), 1.12); base += f(p[0]) + ' ' + f(p[1]) + (i ? 'L' : 'Z'); }
    for (let i = 0; i < n; i++) {
      const a = i / n, b = (i + 1) / n, k = col === 'bb' ? 's' : 'b', x = two ? (rnd() < .5 ? 's' : 'b') : k, y = two ? (x === 's' ? 'b' : 's') : k;
      if (bump && bump(i)) { const m = (u, v) => { const t = lerp(L0(a + (b - a) * u), L1(a + (b - a) * u), v); return f(t[0]) + ' ' + f(t[1]); }; P[x] += `M${m(.08, .75)}Q${m(.5, .0)} ${m(.92, .75)}L${m(.8, .95)}Q${m(.5, .45)} ${m(.2, .95)}Z`; }
      else { P[x] += leaf(L0, L1, a, b, .06, .47, .5); P[y] += leaf(L0, L1, a, b, .94, .53, .5); }
    }
    return `<path class="d${two ? 'm' : col === 'bb' ? 's' : 'b'}" d="${base}"/>` + (P.s ? `<path class="ys" d="${P.s}"/>` : '') + (P.b ? `<path class="yb" d="${P.b}"/>` : '');
  }
  // half width of the sleeve: slim or full, easing in before the cuff
  const WD = (r, c) => { const x = c.sleeve - r, wide = SWD / 2 * (c.full ? 1 + .12 * Math.min(1, Math.max(0, r - TOP - 8) / 8) : 1), slim = c.full ? 0 : Math.min(1, Math.max(0, r - TOP - 6) / Math.max(1, c.sleeve - TOP - 10)) * Z.nar * w, b = wide - slim; return x < 4 ? b - (b - CUFF()) * [.62, .34, .15, .05][Math.max(0, x)] : b; };
  const CUFF = () => Z.cuff * w * .186;
  const mir = L => t => { const p = L(t); return [-p[0], p[1]]; };
  function draw(steps, c) {
    seed = 7; measure(c); const cw = CUFF();
    const G = [], edge = {}; let neck = '';
    const put = (id, svg, L) => { G.push(`<g class="r" data-r="${id}">${svg}</g>`); edge[id] = L; };
    const fx = r => { return Z.at(Math.min(r, TOP)).b / 2 * w; };
    const sag = (L, k) => t => { const p = L(t); return [p[0], p[1] + k * (1 - (2 * t - 1) ** 2)]; };
    const FL = r => sag(line([-fx(r), r * h], [fx(r), r * h]), r / TOP * 1.1);
    const R = r => [fx(r), r * h], sl = r => { const t = r / TOP; return line(R(r), bez(Math.pow(t, .9))); };
    const by = r => r * h, BL = r => r <= TOP ? FL(TOP) : sag(line([-U[0], by(r)], [U[0], by(r)]), 1.1);
    for (const s of steps) {
      if (s.kind !== 'row') continue;
      const m = s.id.match(/^y(\d+)$/), b = s.id.match(/^b(\d+)$/), hm = s.id.match(/^h(\d+)$/), sv = s.id.match(/^s([12])-(.+)$/);
      if (m && +m[1]) { const r = +m[1], n = Z.at(r).b, sn = Z.at(r).s / 2, A = sl(r - 1), B = sl(r); put(s.id, row(FL(r - 1), FL(r), n, 'bb') + row(A, B, sn, 'bb') + row(mir(A), mir(B), sn, 'bb'), [FL(r), B, mir(B)]); }
      if (b) { const r = +b[1]; put(s.id, row(BL(r - 1), BL(r), Z.body / 2, s.yarn), [BL(r)]); }
      if (hm && +hm[1] < 99) { const r = c.body + c.extra + +hm[1]; put(s.id, row(BL(r - 1), BL(r), Z.body / 2, 'bl', s.hem === 'rib' ? i => i % 2 : null), [BL(r)]); }
      if (sv) {
        const side = sv[1] === '1' ? L => L : mir, mid = SWD / 2, at = (len, half) => line([U[0] + d[0] * len + q[0] * (mid - half), U[1] + d[1] * len + q[1] * (mid - half)], [U[0] + d[0] * len + q[0] * (mid + half), U[1] + d[1] * len + q[1] * (mid + half)]);
        const wd = r => WD(r, c), len = r => (r - TOP) * h, e = len(c.sleeve), x = sv[2];
        let A, B, n = (s.end || 0) / 2, bump = null, col = s.yarn;
        if (/^\d+$/.test(x)) { const r = +x; A = r === TOP + 1 ? sl(TOP) : at(len(r - 1), wd(r - 1)); B = at(len(r), wd(r)); }
        else if (x === 'g') { A = at(e, wd(c.sleeve)); B = at(e + 1.6, cw); }
        else if (x[0] === 'c') { const i = +x.slice(1); A = at(e + 1.6 + (i - 1), cw - (i - 1) * .06); B = at(e + 1.6 + i, cw - i * .06); bump = j => j % 2; }
        else continue;
        put(s.id, row(side(A), side(B), n, col, bump), [side(B)]);
      }
    }
    // outline of the finished sweater
    const pts = []; for (let i = 0; i <= 14; i++) pts.push(bez(i / 14));
    const e = (c.sleeve - TOP) * h, a2 = (l, x) => [U[0] + d[0] * l + q[0] * x, U[1] + d[1] * l + q[1] * x], arm = [];
    for (let r = TOP + 1; r <= c.sleeve; r++) arm.push([(r - TOP) * h, WD(r, c)]);
    arm.push([e + 1.6, cw], [e + 9.6, cw - .5]);
    for (const [l, k] of arm) pts.push(a2(l, SWD / 2 + k));
    for (const [l, k] of arm.slice().reverse()) pts.push(a2(l, SWD / 2 - k));
    pts.push([U[0], U[1] + .3]); const by2 = by(c.body + c.extra + HEMS[c.hem]); pts.push([U[0], by2]);
    const all = pts.concat(pts.slice().reverse().map(p => [-p[0], p[1]])), out = 'M' + all.map(p => f(p[0]) + ' ' + f(p[1])).join('L').replace(`L${f(-U[0])} ` + f(by2), `Q0 ${f(by2 + 2.2)} ${f(-U[0])} ` + f(by2)) + 'Q0 -1 ' + f(T0[0]) + ' ' + T0[1] + 'Z';
    const wideX = Math.max(...pts.map(p => p[0])) + 3, y2 = Math.max(by2, a2(e + 9.6, 5)[1]);
    const hole = 'M-9.5 -2.6A10 6.6 0 1 0 9.5 -2.6Q0 -1 -9.5 -2.6Z';
    let raglan = ''; for (let r = 2; r <= TOP; r++) raglan += `<path class="rl r" data-r="y${r}" d="M${f(fx(r - 1))} ${f((r - 1) * h)}L${f(fx(r))} ${f(r * h)}M${f(-fx(r - 1))} ${f((r - 1) * h)}L${f(-fx(r))} ${f(r * h)}"/>`;
    const E = (rx, ry, t) => [Math.cos(t) * rx, -.4 + Math.sin(t) * ry];
    const a0 = -.36, a1 = Math.PI + .36, NL = (rx, ry) => t => E(rx, ry, a0 + (a1 - a0) * t);
    neck = c.neck === 'rib' ? row(NL(10.3, 6.9), NL(8.1, 4.6), 26, 'bb', i => i % 2) : row(NL(10.3, 6.9), NL(8.9, 5.5), 26, 'bb');
    return { edge, vb: [-wideX, -5, 2 * wideX, y2 + 8], svg: `<defs><clipPath id="nk"><path clip-rule="evenodd" d="M-90 -20H90V90H-90Z${hole}"/></clipPath></defs><path class="ghost" d="${out}"/><path class="hole r" data-r="y6" d="${hole}"/><g clip-path="url(#nk)"><path class="ds r" data-r="y1" d="M${T0}L${f(fx(0))} .2L8 .2ZM${-T0[0]} ${T0[1]}L${f(-fx(0))} .2L-8 .2Z"/>${G.join('')}</g>${raglan}<g class="r" data-r="n3">${neck}</g><g id="ndl"></g>` };
  }
  const pathOf = L => { let o = ''; for (let i = 0; i <= 10; i++) { const p = L(i / 10); o += (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]); } return o; };
  // puts the drawing into an svg element and fills in the first i steps; D is what draw() returned
  function fill(el, D, S, i) {
    if (el.D !== D) { el.D = D; el.setAttribute('viewBox', D.vb.join(' ')); el.innerHTML = D.svg; }
    const on = new Set(S.slice(0, i).map(s => s.id));
    el.querySelectorAll('.r').forEach(g => g.classList.toggle('on', on.has(g.dataset.r)));
    let L = null; for (let j = i - 1; j >= 0 && !L; j--) { const s = S[j]; if (s.part === 'neck') continue; if (/^y[1-5]$/.test(s.id)) break; if (/^s\d-[xp]$|^h99|^bp/.test(s.id)) break; L = D.edge[s.id]; }
    el.querySelector('#ndl').innerHTML = (L || []).map(q => `<path class="nd" d="${pathOf(q)}"/>`).join('');
  }
  return { draw, fill };
})();
if (typeof module !== 'undefined') module.exports = SW;
