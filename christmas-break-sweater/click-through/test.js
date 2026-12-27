// Run with: node test.js
// Knits every pattern on paper, stitch by stitch, for many bodies, and checks that the counts add up.
const assert = require('assert'), T = require('./steps.js'), { CH } = require('./chart.js'), SW = require('./sweater.js');
const { build, settle, left, learn, pace, work, span } = T, { plan, narrow, metres, blueAll, NELLY, NELLY_TOP, LIMITS } = require('./size.js');

function knit(c) {
  const S = build(c), Z = c.Z, by = id => S.find(s => s.id === id), J = JSON.stringify(c.m) + JSON.stringify({ ...c, Z: 0, m: 0 });
  assert(!/undefined|NaN|null \w|Infinity/.test(JSON.stringify(S.map(s => ({ ...s, yarn: 0 })))), 'text ' + J);
  assert.equal(new Set(S.map(s => s.id)).size, S.length, J);
  const list = (part, re) => S.filter(s => s.part === part && re.test(s.id)).map(s => +s.id.match(/(\d+)$/)[1]), range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  assert.deepEqual(list('top', /^y\d/), range(0, c.top), J); assert.deepEqual(list('body', /^b\d/), range(c.top + 1, c.body), J); assert.deepEqual(list('hem', /^b\d/), range(c.body + 1, c.body + c.extra), J);
  for (const k of ['s1', 's2']) assert.deepEqual(list(k, /^s\d-\d+$/), range(c.top + 1, c.sleeve), J);
  let on = {}; // stitches on the needle, for the top and body, the neck and each sleeve
  for (const s of S.filter(x => x.kind === 'row')) {
    const where = s.part === 'neck' ? 'neck' : /^s\d-/.test(s.id) ? s.id.slice(0, 2) : 'main', was = on[where], text = s.walk ? s.walk.map(w => w[3] || w[1]) : s.draw ? s.draw.map(w => w[1]) : null;
    if (text) {
      const o = text.flatMap(t => CH.ops(t)), used = o.reduce((a, x) => a + (CH.NEW.includes(x) ? 0 : x === 't' ? 2 : 1), 0);
      assert.equal(o.length + (s.cast || 0), s.end, s.id + J); if (s.walk) s.walk.forEach((w, k) => assert.equal(CH.ops(text[k]).length, w[2], s.id + J));
      if (s.split) assert.equal(was, used + 2 * Z.s, J); else assert.equal(used, was, s.id + J);
    } else if (s.pick) assert.equal(s.end, Z.s + Z.u + 2, J);
    else if (s.off) assert.equal(s.off, was, s.id + J); else assert(/^(y0|n1)$/.test(s.id), s.id);
    if (s.dec || /-g$/.test(s.id)) { const n = s.steps.filter(t => / times?<\/b>$/.test(t)).reduce((a, t) => { const [, k, x] = t.match(/^(?:Knit (\d+), k|K)nit 2 together: <b>(\d+) times?<\/b>$/); return a + x * (+(k || 0) + 2); }, 0); assert.equal(n, s.was, s.id + J); assert.equal(s.was, was); }
    if (/rib|purl 1/.test(s.hem + s.short)) assert.equal(s.end % 4, 0, s.id + J);
    on[where] = s.end;
  }
  // both fronts, both sleeves and the back stay in step, and the colours line up on body and sleeves
  assert.equal(Z.at(c.top).b, Z.b); assert.equal(Z.at(c.top).s, Z.s); assert.equal(Z.at(c.top).f, Z.b, J); assert.equal(Z.count(Z.try), Z.count(c.top), J);
  for (let r = c.top + 1; r <= Math.min(c.body, c.sleeve); r++) for (const p of ['b', 's1-', 's2-']) assert.equal(by(p + r).yarn, r === c.top + 1 ? 'bb' : r <= c.top + 1 + c.mix ? 'mx' : 'bl', J);
  assert.deepStrictEqual(S.filter(s => s.fix).map(s => s.id), ['b', 's1-', 's2-'].flatMap(p => [c.top + 3, c.top + 3 + c.mix].map(r => p + r)), J);
  assert(S.findIndex(s => s.id === 'k0') > S.findIndex(s => s.id === 's2-x'), 'the neck comes last'); assert(S.findIndex(s => s.id === 'hx') > S.findIndex(s => s.id === 's2-p'), 'all ribbing after the sleeves'); assert(S.every(s => !/rib/.test(s.hem) || /^(hem|q\d|neck)$/.test(s.part)));
  const y = metres(Z, c); if (Z.named) assert(Math.max(y.beige1 + 25, y.blue12, y.blue3) <= 160 && blueAll(y) <= 480, J + JSON.stringify(y));
  assert(2 * y.beige23 + y.beige1 <= 160 * Z.balls.s && blueAll(y) <= 160 * Z.balls.b, 'yarn ' + J + JSON.stringify([Z.balls, y]));
  // the finished size against the body
  const cm = n => n / Z.g; assert(cm(Z.body) >= c.m.around + 1 && cm(Z.body) <= Math.max(c.m.around, c.m.wide) + 32, 'body ' + J); assert(cm(Z.arm) >= c.m.arm + 11 && cm(Z.arm) <= c.m.arm + 28, 'arm ' + J);
  const loop = 2 * (Z.S / Z.q - 4 * c.m.loop / 47) + cm(Z.u); assert(loop >= c.m.loop + 3 && loop <= c.m.loop + 20, 'loop ' + loop + J);
  return S;
}
// 1 Nelly's size, as in the plan for the looser version
{ const c = settle({}), Z = c.Z, y = metres(Z, { ...c, top: 26, neck: 'rib' }); assert.deepEqual([Z.co, Z.S, Z.b, Z.s, Z.u, Z.body, Z.arm, c.body, c.sleeve, Z.cuff, Z.flat, Z.rib], [32, NELLY_TOP, 40, 30, 4, 88, 34, 50, 54, 20, 48, 44]);
  assert.deepEqual(Object.values(y).map(Math.round), [162, 49, 163, 142, 10]); assert(build(c).find(s => s.id === 's1-' + narrow(Z, c)[0]).dec); }
// 2 ordinary bodies, XS to 5X, with every choice
const BODY = { XXS: [86, 22, 36, 66, 50], XS: [94, 24, 38, 67, 52], S: [102, 27, 41, 70, 55], M: [110, 30, 44, 73, 57], L: [120, 34, 48, 75, 62], XL: [130, 38, 52, 77, 64], '2X': [139, 42, 55, 78, 65], '3X': [148, 45, 58, 79, 66], '4X': [157, 48, 61, 80, 67], '5X': [166, 51, 64, 81, 68], 'broad shoulders': [130, 38, 54, 84, 66], 'long arms': [104, 26, 41, 80, 58], 'full arms': [112, 42, 50, 72, 58], 'narrow shoulders, wide hips': [102, 30, 42, 70, 58, 118], tall: [118, 32, 47, 86, 72], 'small and cropped': [94, 26, 38, 64, 48] };
let n = 0; const out = [];
for (const [name, [around, arm, loop, reach, length, wide = 0]] of Object.entries(BODY)) for (const fit of ['close', 'loose', 'extra']) {
  const m = { around, arm, loop, reach, length, wide, fit }, Z = plan(m); if (Z.err) { out.push(name + ' ' + fit); continue; }
  for (const mix of [5, 6, 7]) for (const hem of ['rib6', 'rib3', 'plain']) for (const full of [false, true]) for (const neck of ['flat', 'rib']) for (const d of [-9, 0, 9]) { knit(settle({ m, mix, hem, full, neck, top: Z.S + d, body: Z.body0 + d, sleeve: Z.sleeve0 + d, extra: d && 3 })); n++; }
}
// 3 random bodies and swatches; whatever is not turned away must work
let ok = 0, no = 0, seed = 5; const rnd = (a, b) => (seed = seed * 48271 % 2147483647, Math.round((a + (b - a) * seed / 2147483647) * 10) / 10);
for (let i = 0; i < 12000; i++) {
  const around = rnd(78, 172), m = { around, arm: rnd(18, 54), loop: rnd(32, 74), reach: rnd(56, 97), length: rnd(40, 82), wide: i % 4 ? 0 : rnd(60, 180), fit: ['close', 'loose', 'extra'][i % 3], st: i % 2 ? 7 : rnd(6, 9), rows: i % 2 ? 9 : rnd(7.5, 11.5) }, Z = plan(m);
  if (Z.err) { assert(Z.err.length > 20); no++; continue; }
  ok++; knit(settle({ m, neck: i % 2 ? 'rib' : 'flat', full: i % 5 === 0, hem: i % 7 ? 'rib6' : 'plain' }));
}
for (const bad of [{ around: 0 }, { arm: NaN }, { loop: undefined }, { around: 300 }, { loop: 34 }, { st: 14 }, { length: 42, loop: 70 }]) assert(plan(bad).err, JSON.stringify(bad));
// 4 drawings: as many loops on the needle as stitches, and a sweater picture for every size
for (const m of [{}, { around: 94, arm: 24, loop: 38, reach: 67, length: 52 }, { around: 157, arm: 48, loop: 61, reach: 80, length: 67 }]) { const c = settle({ m, full: true, neck: 'rib' }), S = build(c), D = SW.draw(S, c); assert(!/NaN|undefined|Infinity/.test(D.svg));
  S.forEach((s, i) => { if (s.kind !== 'row' || !(s.walk || s.draw)) return; const t = s.walk ? s.walk.map(w => w[3] || w[1]) : s.draw.map(w => w[1]), [h] = CH.history(S, i); assert(h.length || s.part === 'neck', s.id); for (const W of [328, 840]) assert.equal((CH.draw(t.map(x => ({ text: x, name: 'a', mark: 1 })), W, s.yarn, h, 0, s.needle, true).match(/S/g) || []).length, 2 * t.flatMap(x => CH.ops(x)).length); }); }
// 5 time left
{ const S = build({}); let p = 1 / 0; S.forEach((s, i) => { const [a, b] = left(S, i, []); assert(a > 0 && a <= b && b < p, s.id); p = b; }); const y = S.find(s => s.id === 'y3'), w = work(y); assert(!learn([], y, w * .05).length && !learn([], y, w * 9).length); let t = []; for (const s of S.filter(q => q.kind === 'row')) t = learn(t, s, work(s) * 2); assert(t.length === 12 && pace(t) > 1.6); console.log('Nelly’s sweater:', S.filter(s => s.kind === 'row').length, 'rows,', span(left(S, 0, [])[1])); }
console.log(`ok, ${n} combinations for ${Object.keys(BODY).length} bodies, ${ok} random ones, ${no} turned away`); if (out.length) console.log('turned away:', out.join(', '));
