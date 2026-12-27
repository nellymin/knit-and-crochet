// From measurements to stitch counts. plan(measurements) returns every number the pattern needs, or { err } when the shape is outside what was tested.
// To update Nelly's example, change NELLY. FITS holds the extra room in cm: [shoulder loop, upper arm, body].
const NELLY = { around: 114, arm: 30, loop: 47, reach: 72.5, length: 59, wide: 0, fit: 'loose', st: 7, rows: 9 };
// The last beige round before Nelly's sleeves come off, found by trying on; the numbers alone say 26. Another round after a try-on: change only this.
const NELLY_TOP = 27;
// Rounds sit a little lower in the sweater than in the swatch: 0.95 cm instead of 1.1, measured on Nelly's body part. Lengths use this; the depth of the top part was settled by trying on.
const LOWER = 1.17;
const FITS = { close: [5, 14, 4], loose: [8, 19, 12], extra: [12, 24, 22] };
const LIMITS = { around: [80, 170], arm: [20, 52], loop: [34, 72], reach: [58, 95], length: [42, 80], st: [6, 9], rows: [7.5, 11.5] };
const FIELD = { around: 'Around shoulders and arms', arm: 'Upper arm', loop: 'Shoulder loop', reach: 'Neck to wrist', length: 'Sweater length', st: 'Stitches in 10 cm', rows: 'Rows in 10 cm' };
const HEMS = { rib6: 6, rib3: 3, plain: 9 }, M0 = 5; // hem rounds; planned mixed rounds
const even = x => 2 * Math.round(x / 2), four = x => 4 * Math.round(x / 4);

function plan(m) {
  m = { ...NELLY, ...m };
  for (const k in LIMITS) if (!(m[k] >= LIMITS[k][0] && m[k] <= LIMITS[k][1])) return { err: `${FIELD[k]}: this pattern works from ${LIMITS[k][0]} to ${LIMITS[k][1]}${k === 'st' || k === 'rows' ? '' : ' cm'}.` };
  if (m.wide && !(m.wide >= 60 && m.wide <= 180)) return { err: 'Widest part of your body: this pattern works from 60 to 180 cm.' };
  if (m.loop < m.arm + 6) return { err: 'The shoulder loop should be clearly longer than the upper arm. Measure it again from the armpit, up over the shoulder and back.' };
  const g = m.st / 10, q = m.rows / 10, [eLoop, eArm, eBody] = FITS[m.fit];
  const s0 = even(8.6 * g), b0 = even(23 * g), gap = b0 - 8; // cast on 2 + s0 + b0 + s0 + 2; the gap closes the front in row 6
  const around = Math.max(m.around + eBody, m.wide ? m.wide + eBody - 2 : 0) * g;
  const u = 2 * Math.min(4, Math.max(1, Math.round(around * .0225))); // new stitches under each arm
  const b = even((around - 2 * u) / 2), s = even((m.arm + eArm) * g - u);
  const kb = (b - b0) / 2, ks = (s - s0) / 2, inc = Math.max(kb, ks) - 3;
  // the loop runs over the shoulder tip, about 4 cm below the neck on a 47 cm loop
  let S = Math.round(((m.loop + eLoop - u / g) / 2 + 4 * m.loop / 47) * q); const want = S;
  S = Math.max(S, inc + 8);
  const odd = 'These measurements make a shape this pattern was not tested for, so it would be wrong to show you one. Check the numbers, or try another fit.';
  if (gap < 2 || kb < 4 || ks < 4 || S < 16 || S - want > 2) return { err: odd };
  const calc = S; if (Object.keys(NELLY).every(k => m[k] === NELLY[k])) S = NELLY_TOP;
  // rows 2, 4 and 6 add stitches in every part; after that every second round, or more often if the top is short for its width
  const rounds = []; for (let r = 8; r <= S - 2; r += 2) rounds.push(r);
  for (let r = 7; rounds.length < inc && r <= S - 2; r += 2) rounds.push(r);
  rounds.sort((x, y) => x - y); if (rounds.length > inc) rounds.length = inc;
  const spread = k => new Set(Array.from({ length: k - 3 }, (_, i) => rounds[Math.floor(i * inc / (k - 3))]).concat(2, 4, 6));
  const k = q * LOWER, topMax = Math.min(S + 4, Math.round((m.length - 3.5) * k) - 15); // k = rounds in 1 cm of sweater
  const Z = { m, topMax, g, q, k, s0, b0, gap, co: 4 + 2 * s0 + b0, u, b, s, S, incB: spread(kb), incS: spread(ks), body: 2 * b + 2 * u, arm: s + u, try: S - 2 };
  Z.at = r => { const n = X => [...X].filter(x => x <= r).length, B = n(Z.incB), A = n(Z.incS); return { s: s0 + 2 * A, b: b0 + 2 * B, f: r < 6 ? 2 + 2 * B : b0 + 2 * B }; };
  Z.count = r => { const a = Z.at(r); return 2 * a.s + a.b + (r < 6 ? 2 : 1) * a.f; };
  Z.body0 = Math.round((m.length - 5.5) * k) - 6; // 3.5 cm of neck edge and slope, and 2 cm that it may grow in the wash
  Z.sleeve0 = Math.round((m.reach - 2 - b0 / 2 / g - 7.9) * k);
  Z.cuff = Math.max(four(28 * g), four((20 + (m.arm - 30) * .35) * g / .7));
  const side = even(8.6 * g); Z.neck = [b0, s0, side, gap]; Z.flat = b0 + 2 * s0 + 2 * side + gap; Z.rib = Z.flat - 4;
  let n = 0; while (Z.arm - 4 * n > 2 * Z.cuff || n < 1) n++; Z.nar = n; Z.fullOk = Z.arm <= 2 * Z.cuff; if (Z.arm - 4 * n <= Z.cuff) return { err: odd };
  if (Z.body0 < S + 9 || Z.sleeve0 < S + 4 + M0 + 3 * n) return { err: 'The top part alone would be nearly as long as the sweater or the sleeve. Check the shoulder loop, the length and the neck to wrist measurement.' };
  Z.L = .0563 * (.7 / g + .9 / q) / 2; // metres of each strand in one stitch, on the safe side
  const base = { top: S, mix: M0, body: Z.body0, hem: 'rib6', full: false, sleeve: Z.sleeve0, neck: 'rib' };
  const y = metres(Z, base), y0 = metres(Z, { ...base, top: calc }); Z.named = Math.max(y0.beige23 - (Z.body + Z.arm) * Z.L - .6, y.blue12, y.blue3) <= 158 && blueAll(y) <= 476; // six balls, each with its own job. The neck comes last, so when beige 2 or 3 gets short there, beige 1 takes over. In the cuffs, blue 3 helps out when blue 1 or 2 ends
  // more than six: enough for a deeper top, a longer body, the plain hem and fuller sleeves as well
  const deep = metres(Z, { ...base, top: topMax, mix: M0 + 2 }), long = metres(Z, { ...base, hem: 'plain', full: Z.fullOk, mix: M0 + 2, body: Z.body0 + 2, sleeve: Z.sleeve0 + 2 });
  Z.balls = Z.named ? { s: 3, b: 3 } : { s: Math.max(3, Math.ceil(beigeAll(deep) / 156)), b: Math.max(3, Math.ceil(blueAll(long) / 156)) };
  return Z;
}
// rounds in which a normal sleeve gets 4 stitches narrower; never in the round where the blue starts
// They depend on the shortest sleeve you can choose, so a later choice of length never moves a round that is already knitted
const shortest = (Z, c) => Math.max(Z.sleeve0 - 8, c.top + c.mix + 3 * Z.nar + 4);
const narrow = (Z, c) => { const blue = c.top + 2 + c.mix, n = Z.nar, d = shortest(Z, c) - blue; return c.full ? [] : Array.from({ length: n }, (_, i) => blue + 2 + Math.max(i, Math.round(d * .6 * i / n))); };
const armAt = (Z, c, r) => Z.arm - 4 * narrow(Z, c).filter(x => x <= r).length;
const NECK = { rib: 12.4, flat: 7.8 };
// metres used from each ball (160 m), on the safe side. The first cuff is counted apart (cuff, for one strand), because it takes what is left of blue 1 and 2, or of blue 3. Extra body rounds are chosen by weight and not counted
function metres(Z, c) {
  const L = Z.L, sum = (a, z, f) => { let t = 0; for (let r = a; r <= z; r++) t += f(r); return t; }, S = c.top, blue = S + 2 + c.mix, arm = r => armAt(Z, c, r);
  const beige23 = (Z.co * 1.22 + sum(1, S, r => Z.count(r)) + 2 * Z.u + 2 + Z.body + Z.arm) * L + 2.6 + NECK[c.neck]; // round S + 1 is beige too: the join on the body, and one sleeve start each
  const mb = c.mix * Z.body * L + .3, ms = sum(S + 2, blue - 1, arm) * 2 * L + .6;
  const one = sum(blue, c.sleeve, arm) * L + .5, cuff = (arm(c.sleeve) + 9 * Z.cuff * .8) * L + .5;
  return { beige23, beige1: mb + ms + 2 * Z.arm * L + .6, blue12: ((c.body - blue + 1) * Z.body + Z.body * (HEMS[c.hem] + 1)) * L + .6 + one, blue3: mb + ms + 2 * (one + cuff), cuff };
}
const beigeAll = y => 2 * y.beige23 + y.beige1, blueAll = y => 2 * (y.blue12 + y.cuff) + y.blue3;
// grams of blue still needed (50 g = 160 m): for the hem and both cuffs, and for one body round
const ribGrams = (Z, c) => Math.ceil((2 * Z.body * (HEMS[c.hem] + 1) * Z.L + 4 * metres(Z, c).cuff) / 3.2) + 3, roundGrams = Z => Math.ceil(2 * Z.body * Z.L / 3.2 - .2);
const sleeveGrams = (Z, c) => { let n = 0; for (let r = c.top + 2 + c.mix; r <= c.sleeve; r++) n += armAt(Z, c, r); for (let r = c.top + 2; r < c.top + 2 + c.mix; r++) n += armAt(Z, c, r) / 2; return Math.ceil(4 * n * Z.L / 3.2); };
// d stitches knitted together, spread over n: [[how many times, plain stitches before], ...]
function together(n, d) { const a = Math.floor(n / d), more = n - a * d; return [[more, a - 1], [d - more, a - 2]].filter(x => x[0]); }
if (typeof module !== 'undefined') module.exports = { NELLY, NELLY_TOP, FITS, LIMITS, HEMS, M0, plan, narrow, shortest, armAt, metres, blueAll, ribGrams, roundGrams, sleeveGrams, together };
