// The pattern as data. build(choices) returns every step in knitting order.
// The numbers come from size.js; test.js checks that they add up for many sizes.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./size.js'));
const PARTS = [['prep', 'Get ready'], ['top', 'Top part'], ['body', 'Body'], ['s1', 'First sleeve'], ['s2', 'Second sleeve'], ['hem', 'Hem'], ['q1', 'First cuff'], ['q2', 'Second cuff'], ['neck', 'Finish the neck'], ['end', 'Sew and wash']];
const YARN = {
  bb: { name: 'Beige + beige', balls: [['s', 2], ['s', 3]] },
  mx: { name: 'Blue + beige', balls: [['b', 3], ['s', 1]] },
  bl: { name: 'Blue + blue', balls: [['b', 1], ['b', 2]] } // the sleeves use blue 3 with 1, then with 2
};
const ML = 'make one left', MR = 'make one right', HOLE = 'A hole under a new stitch? Undo that one stitch and knit the other half of the loop.';
const SWITCH = (a) => [`Cut both strands, leaving tails as long as your hand.`, `Lay ${a} next to them, also with tails, and knit on with the new strands.`, `After 2 or 3 stitches, tie the old and new tails together once, loosely, on the inside.`];
const V = {
  thumb: ['https://www.knittinghelp.com/video/play/backward-loop-cast-on', 'Thumb loop (called backward loop there)'],
  mr: ['https://www.youtube.com/watch?v=wtofisZp7EA&t=2559s', 'Make one right, at 42:39'],
  ml: ['https://www.youtube.com/watch?v=wtofisZp7EA&t=2603s', 'Make one left, at 43:23'],
  join: ['https://www.youtube.com/watch?v=yemycb9abyQ', 'Joining in the round without twisting'],
  split: ['https://elizabethsmithknits.com/2010/06/06/the-great-underarm-divide/', 'Setting the sleeves aside'],
  neck: ['https://jimmybeanswool.com/blogs/tutorials/pick-up-stitches-for-the-neckband-on-your-top-down-sweater-knitting-tutorial', 'Picking up stitches for the neck'],
  hide: ['https://www.youtube.com/watch?v=6qaRo-d9FrQ', 'Hiding the colour step'],
  sleeve: ['https://blog.tincanknits.com/2023/04/12/beginning-a-top-down-sleeve/', 'Starting a sleeve'],
  magic: ['https://www.youtube.com/watch?v=6gtIaM6H7H4', 'Magic loop'],
  tog: ['https://www.garnstudio.com/video.php?id=14&lang=en', 'Knit 2 together'],
  bind: ['https://www.garnstudio.com/video.php?id=1893&lang=us', 'Binding off in rib']
};

const cm = (n, Z) => Math.round(n / Z.k);
const CHOICES = ['top', 'mix', 'body', 'hem', 'full', 'sleeve', 'extra', 'neck'];
// Fills in the choices that were not made yet. With six numbered balls, a later choice gives way when an earlier one used up the yarn.
function settle(st) {
  const p = plan(st && st.m), Z = p.err ? plan() : p, ch = st || {}, c = { m: Z.m, Z, top: Z.S, mix: M0, body: Z.body0, hem: 'rib6', full: false, sleeve: Z.sleeve0, extra: 0, neck: 'flat' };
  const fits = o => { const y = metres(Z, { ...c, ...o }); return Z.named ? Math.max(y.blue12, y.blue3) <= 160 && blueAll(y) <= 480 : blueAll(y) <= 156 * Z.balls.b; }, lim = (v, a, b) => Math.max(a, Math.min(b, v));
  if (ch.neck === 'rib') c.neck = 'rib';
  if (ch.top) c.top = lim(ch.top, Z.try, Z.topMax);
  if (ch.mix) c.mix = lim(ch.mix, M0, M0 + 2);
  c.minBody = Math.max(Z.body0 - 6, c.top + c.mix + 4); while (c.body > c.minBody && !fits({})) c.body--; // a shorter top leaves more rounds for the blue
  const most = (key, from) => { let v = from + (Z.named ? 2 : 6); while (v > from && !fits({ [key]: v })) v--; return v; };
  c.maxBody = most('body', c.body);
  if (ch.body) c.body = lim(ch.body, c.minBody, c.maxBody);
  c.noPlain = !fits({ hem: 'plain' });
  if (ch.hem && !(ch.hem === 'plain' && c.noPlain)) c.hem = ch.hem;
  c.noFull = !Z.fullOk || !fits({ full: true });
  if (ch.full && !c.noFull) c.full = true;
  c.maxSleeve = most('sleeve', Z.sleeve0); c.minSleeve = shortest(Z, c);
  if (ch.sleeve) c.sleeve = lim(ch.sleeve, c.minSleeve, c.maxSleeve);
  if (ch.extra) c.extra = lim(ch.extra | 0, 0, 3);
  return c;
}
function build(choices) {
  const c = choices && choices.Z ? choices : settle(choices), Z = c.Z, S = [], P = c.top, split = P + 1, blue = split + 1 + c.mix, TRY = split + M0, lastPlan = Z.body0, nelly = isNelly(Z.m);
  const add = (part, id, kind, title, o) => S.push({ part, id, kind, title, needle: 12, ...o });
  const col = r => r <= split ? 'bb' : r < blue ? 'mx' : 'bl', nm = Z.named, B = nm ? 'beige 2 + 3' : 'two strands of beige', Q = x => 10 * Math.round(x / 10);

  // ---------- get ready
  add('prep', 'p0', 'size', nelly ? 'Nelly’s measurements' : 'Your measurements', { needle: 0, btn: nelly ? 'Knit this size' : 'Knit my size' });
  add('prep', 'p1', 'task', 'Put everything together', { needle: 0, btn: 'I have it all', pics: [['yarn', 1], ...(nm ? [['balls', 1]] : [])], list: [nm ? 'All 6 balls. Number them blue 1, 2, 3 and beige 1, 2, 3, for example with a bit of tape. That is all the yarn preparation there is' : `${Z.balls.s} beige and ${Z.balls.b} blue balls of about 160 m. When one ends, join the next at the start of a round`, 'The 12 mm circular needle, 80 cm', 'The 9 mm tips, on a cable that makes about 80 cm', '4 stitch markers, one of them in a different colour, and 1 or 2 spares', 'About 6 m of smooth, thicker scrap yarn in another colour, to park stitches on', 'A blunt tapestry needle, small scissors and a measuring tape', '4 rubber bands or corks, so no stitches slide off the tips', 'The long-sleeved top you will wear underneath, for trying on'] });

  // ---------- top part
  const spreadCm = 5 * Math.round(Z.co / Z.g / 5);
  add('top', 'y0', 'row', 'Cast on', { big: 'Cast on', yarn: 'bb', n: 0, end: Z.co, btn: 'Cast-on done', lead: `Make <b>${Z.co} stitches</b> on the needle, with a little space between them.`, after: `Each loop just hugs the needle and still slides easily. The slack goes <b>between</b> the loops: leave about half a finger, so all ${Z.co} spread to roughly ${spreadCm} cm. If you are unsure, leave a little more. The neck edge pulls it in later.`, pics: [['caston', 1]] });
  const both = n => `knit 1, ${ML}, knit ${n - 2}, ${MR}, knit 1`;
  // the 2-stitch fronts of row 2 have room for only one lifted strand, so the other new stitch is a thumb loop
  const FR = n => n === 2 ? `knit 1, thumb loop, ${MR}, knit 1` : both(n), FL = n => n === 2 ? `knit 1, ${ML}, thumb loop, knit 1` : both(n);
  let full = false;
  const topRow = r => {
    const o = { big: (r < 7 ? 'Row ' : 'Round ') + r, yarn: 'bb', n: r }, p = Z.at(r - 1), q = Z.at(r); o.end = Z.count(r);
    if (r === 1) Object.assign(o, { short: 'purl, and hang 4 markers', lead: 'Purl this row and hang a marker between the parts as you go. The marker in the different colour goes <b>last</b>.', walk: [['Front', 'purl 2, hang a marker', 2], ['Sleeve', `purl ${Z.s0}, hang a marker`, Z.s0], ['Back', `purl ${Z.b0}, hang a marker`, Z.b0], ['Sleeve', `purl ${Z.s0}, hang the odd-coloured marker`, Z.s0], ['Front', 'purl 2', 2]], after: 'The odd-coloured marker shows where each round starts, from row 6 on. A marker is not a stitch. Later, when you reach one, just slide it across to the other tip.' });
    else if (r === 3 || r === 5) Object.assign(o, { short: 'purl', lead: 'Purl every stitch. Slide each marker across when you reach it.', after: r === 5 ? 'This is the last full purl row.' : '' });
    else if (r === 2 || r === 4) Object.assign(o, { short: 'knit, add 10 stitches', inc: 1, lead: 'Knit, and make 2 new stitches in each part. Each kind has its own letter and colour. <b>The lifted strand has to twist, or it leaves a hole.</b>', walk: [['Front', FR(p.f), p.f + 2], ['Sleeve', both(p.s), p.s + 2], ['Back', both(p.b), p.b + 2], ['Sleeve', both(p.s), p.s + 2], ['Front', FL(p.f), p.f + 2]], ...(r === 2 ? { wsum: 'Check each new stitch right away. A round hole under it means the strand isn’t twisted. Undo that one stitch and knit the other half of the loop.', after: 'Only in this row, each front also gets one <b>thumb loop</b>: wrap the yarn once all the way round your left thumb, slide the right tip up into that loop, take your thumb out and pull gently. When you make one, always lift both strands of the yarn together.' } : { after: HOLE }), pics: [['make1', 1], ...(r === 2 ? [['thumb', 1]] : []), ['marker', 1]], vid: [...(r === 2 ? ['thumb'] : []), 'mr', 'ml'] });
    else if (r === 6) Object.assign(o, { cast: Z.gap, short: `knit, add 8, then close the front`, inc: 1, lead: 'Knit. Add stitches only next to the markers, <b>not</b> at the two outer edges.', walk: [['Front', `knit 5, ${MR}, knit 1`, 7], ['Sleeve', both(p.s), p.s + 2], ['Back', both(p.b), p.b + 2], ['Sleeve', both(p.s), p.s + 2], ['Front', `knit 1, ${ML}, knit 5`, 7]], wsum: `You have ${o.end - Z.gap} stitches now. Do not turn.`, steps: [`Cast on <b>${Z.gap} stitches</b> onto the right tip: make a thumb loop, as in row 2, ${Z.gap} times. Check: <b>${o.end} stitches</b>.`, 'Lay the work in a ring and check that <b>nothing is twisted</b>. A twist cannot be fixed later.', 'Bring the two ends together and knit the first 7 stitches, up to the first marker. Pull the yarn snug.', 'That marker should be the one in the <b>different colour</b>. If it isn’t, swap it in now. Every round starts here from now on.'], after: HOLE, pics: [['join', 1], ['thumb', 0], ['make1', 0]], vid: ['thumb', 'join'], btn: 'Row 6 done, ring closed' });
    else if (q.s === p.s && q.b === p.b) {
      Object.assign(o, { short: 'knit every stitch', lead: 'Knit every stitch. Slide each marker across when you reach it.', after: r === 7 ? 'You knit in a ring now, so there is no turning and no purling.' : '' });
      if (!full && o.end > 115) { full = true; o.after = 'The needle is very full from now on. If the stitches do not fit, let the back stitches rest on the 9 mm needle between rounds. Always knit with the 12 mm tips.'; }
    } else {
      const n = o.end - Z.count(r - 1), part = (a, z) => z > a ? both(a) : `knit ${a}`;
      Object.assign(o, { short: `knit, add ${n} stitches`, inc: 1, lead: n === 8 ? 'Knit, and make 2 new stitches in each part. Each kind has its own letter and colour.' : `Knit, and make 2 new stitches in ${q.b > p.b ? 'the back and the front' : 'each sleeve'} only. The other parts are plain this time.`, walk: [['Sleeve', p.s, q.s], ['Back', p.b, q.b], ['Sleeve', p.s, q.s], ['Front', p.f, q.f]].map(([w, a, z]) => [w, part(a, z), z]), after: HOLE, pics: [['make1', 0], ['marker', 0]], vid: ['mr', 'ml'] });
    }
    add('top', 'y' + r, 'row', `${r < 7 ? 'Row' : 'Round'} ${r}`, o);
  };
  for (let r = 1; r <= Z.try; r++) topRow(r);
  add('top', 't1', 'try', 'Try it on', { yarn: null, btn: 'Tried on', steps: ['Slide <b>half of the stitches</b> onto the 9 mm needle, without knitting them, so it can open wide. Put a rubber band or cork on all 4 tips.', 'Put it on over the top you will wear, and let the edge hang loosely around your shoulders and arms.', 'At one armpit, measure straight down from the edge of the knitting to 2 cm below the armpit. Do it at the back and at the front, and keep the larger number.', 'Look at the neck too. Is it loose, or does your top show? Then pick the ribbed neck when you get to “Finish the neck”.', 'Slide all the stitches back to the 12 mm needle.'], after: 'The needles hold the stitches close together, so it feels a bit tighter than it will be. Does it not go over your shoulders, or is it far too big? <b>Stop here.</b> This is the easiest moment to change the size.', pics: [['gap', 1]] });
  add('top', 'c0', 'choice', 'How far to the armpit?', { yarn: null, key: 'top', num: [Z.try, Z.topMax, 'Knit the top part up to round'], lead: `You are at round ${Z.try}. Add one plain round for each centimetre you measured.`, after: `The plan was ${Z.S - Z.try} more. If you are between two numbers, knit one more: a deep armhole is comfortable, a short one is not.${nm && metres(Z, c).beige23 > 150 ? ' If beige 2 or 3 runs out, knit on with beige 1.' : ''}` });
  for (let r = Z.try + 1; r <= P; r++) topRow(r);

  // ---------- split and body
  const plain = (r, st) => ({ n: r, big: 'Round ' + r, yarn: col(r), end: st, short: 'knit every stitch', lead: 'Knit every stitch.' });
  const MIX = nm ? 'blue 3 and beige 1' : 'one blue and one beige strand', two = Z.u;
  add('body', 'b' + split, 'row', 'Round ' + split, { n: split, split: 1, big: 'Round ' + split, yarn: 'bb', end: Z.body, short: 'set the sleeves aside', btn: `Round ${split} done`, lead: 'The sleeves go on scrap yarn and wait. The front and back stay on the needle. This round is still <b>all beige</b>, so the join hardly shows.', steps: [`Start at the round marker. Take it off.`, `With the tapestry needle, thread scrap yarn, a bit longer than your arm, through the <b>${Z.s} sleeve stitches</b> and slide them off the needle. Tie the ends loosely.`, `Hang the round marker on the right tip. <b>Don’t cut the yarn.</b> Cast on <b>${two} stitches</b> with thumb loops, with the same two beige strands.`, `Knit the <b>${Z.b} back</b> stitches.`, `Set the other <b>${Z.s} sleeve stitches</b> aside the same way, and cast on <b>${two} stitches</b>.`, `Knit the <b>${Z.b} front</b> stitches. Take off the other three markers. From now on you need only the round marker, under this arm.`], after: `Count at the end of the round: <b>${Z.body} stitches</b>.`, pics: [['split', 1], ['thumb', 0]], vid: ['split', 'thumb'] });
  const swap = (r, o) => {
    if (r === split + 1) Object.assign(o, { sw: 1, short: 'switch to blue + beige', lead: 'New yarn at the marker, then knit every stitch. The blend starts here.', steps: SWITCH(MIX), after: `Count at the end of the round. The tails are not stitches.${nm ? ' <b>Keep what is left of beige 2 and 3</b>: they start the sleeves and knit the neck.' : ''}` });
    if (r === blue) Object.assign(o, { sw: 1, short: 'switch to blue + blue', lead: 'New yarn at the marker, then knit every stitch.', steps: SWITCH(nm ? 'blue 1 and blue 2' : 'two strands of blue'), after: 'Count at the end of the round. The tails are not stitches.' });
    if (r === split + 2 || r === blue + 1) { // once per colour change, in the round after it
      const first = r === split + 2;
      Object.assign(o, { short: 'hide the colour step, then knit', fix: { lo: first ? 'bb' : 'mx', hi: first ? 'mx' : 'bl', steps: [`With the right tip, lift the <b>right leg</b> of the ${first ? 'beige' : 'blue and beige'} stitch <b>below the first stitch</b>, both strands, onto the left needle.`, 'Knit it <b>together</b> with the first stitch.'] }, lead: `Then knit the other ${o.end - 1} stitches as usual. The count stays <b>${o.end}</b>.`, after: 'Hide the step only once, in this round.', vid: ['hide'] });
    }
    return o;
  };
  for (let r = split + 1; r < blue; r++) {
    const o = swap(r, plain(r, Z.body));
    if (r === TRY) o.after = 'Do not cut the yarn yet. After this round you try it on.';
    add('body', 'b' + r, 'row', 'Round ' + r, o);
    if (r === split + 1) add('body', 't3', 'try', 'Try it on again', { yarn: null, btn: 'It fits', lead: 'The sleeves are split off, so now you see how it really fits. The round you just knitted holds the new stitches under the arms, so they don’t stretch out.', steps: ['Slide <b>half of the stitches</b> onto the 9 mm needle, without knitting them. The body then hangs on two cables, so it can open wide. Put a rubber band or cork on all 4 tips.', 'Put it on over the top you will wear, and let your arms hang down.', `Look under both arms. The ${two} new stitches should sit about 2 cm below your armpit, without pulling.`, 'Slide all the stitches back to the 12 mm needle.'], after: `<b>Too high under the arms?</b> Undo rounds ${split + 1} and ${split}, stitch by stitch, and put the sleeve stitches back on the needle. Then open “How far to the armpit?” in All steps, add one round for each centimetre that is missing, and move your bookmark there. The neck is still open, so it may sit a bit wide. You finish it at the end.` });
    if (r === TRY) add('body', 'c1', 'choice', 'How does the blend look?', { yarn: null, key: 'mix', pics: [['swatch', 1]], lead: `Slide half of the stitches onto the 9 mm needle, put a rubber band or cork on all 4 tips, and put the sweater on. Look at the change from beige to blue. The neck is still open, so it may sit a bit wide and low. The mixed part is about ${cm(M0, Z)} cm high now.`, opts: [[M0, `Good, go on to blue`, `${M0} mixed rounds, as planned.`], [M0 + 1, 'Too sudden: one more round', `${M0 + 1} mixed rounds, about ${cm(M0 + 1, Z)} cm.`], [M0 + 2, 'Too sudden: two more rounds', `${M0 + 2} mixed rounds, about ${cm(M0 + 2, Z)} cm.`]], after: 'Both sleeves will get the same number by themselves. Then slide all stitches back to the 12 mm needle.' });
  }
  for (let r = blue; r <= Math.min(lastPlan, c.body); r++) add('body', 'b' + r, 'row', 'Round ' + r, swap(r, plain(r, Z.body)));
  add('body', 'c2', 'choice', nm ? 'Weigh the blue: how long?' : 'How long should the body be?', { yarn: null, key: 'body', num: [c.minBody, c.maxBody, 'Knit the body up to round'], lead: `The body is about ${cm(Math.min(lastPlan, c.body), Z)} cm long now, and about ${cm(HEMS[c.hem], Z)} cm of hem is still missing. The sleeves come first, and all the ribbing after them.`, ...(nm ? { steps: [`Put <b>all three blue balls</b> on the scale, also the two that hang on the sweater. Let the knitting rest beside the scale.`, `Both sleeves, the hem and the cuffs need about <b>${sleeveGrams(Z, c) + ribGrams(Z, c)} g</b> together. One body round takes about ${roundGrams(Z)} g, so for every ${roundGrams(Z)} g that is missing, the body gets one round fewer.`] } : {}), after: 'If you are not sure, stop here. You can add up to 3 rounds after the sleeves, when you see how much yarn is left. The body is about 2 cm short on purpose, because the yarn may grow when you wash it. One round is about 1 cm.' });
  for (let r = lastPlan + 1; r <= c.body; r++) add('body', 'b' + r, 'row', 'Round ' + r, swap(r, plain(r, Z.body)));
  add('body', 'bp', 'task', 'Park the body on yarn', { needle: 0, btn: 'The body is parked', lead: 'The sleeves need the 12 mm needle, so the body waits on yarn. The hem comes later.', steps: [`With the tapestry needle, thread <b>smooth, thicker yarn, about ${Math.ceil((Z.body / Z.g * 1.15 + 50) / 50) / 2} m</b>, through all <b>${Z.body} stitches</b>. Slide them off the needle. Leave the round marker hanging on the yarn where the round starts.`, `Tie the ends with enough slack that the body can open to <b>at least ${5 * Math.ceil((Z.body / Z.g + 3) / 5)} cm</b> around.`, 'Try it on for the length, <b>before you cut the blue</b>. Pull it on slowly, hold it by the knitting, and don’t pull at the underarms.', `Cut ${nm ? 'blue 1 and blue 2' : 'both blue strands'}, leaving tails as long as your hand.`], after: `About ${cm(HEMS[c.hem], Z)} cm of hem still comes, and up to 3 more rounds if you want them and have the yarn.` });

  const used = 'Not possible now: there is not enough blue left.';
  // ---------- sleeves
  const nar = narrow(Z, c), cmOf = n => Math.round(n / Z.g), decs = (n, d) => together(n, d).map(([k, a]) => `${a ? `Knit ${a}, knit 2 together` : 'Knit 2 together'}: <b>${k} ${k === 1 ? 'time' : 'times'}</b>`);
  const flat = (n, d) => { const t = together(n, d).flatMap(([k, a]) => Array(k).fill((a ? `knit ${a}, ` : '') + 'knit 2 together')), h = Math.ceil(t.length / 2); return [['First half', t.slice(0, h).join(', ')], ['Second half', t.slice(h).join(', ')]]; };
  const last = armAt(Z, c, c.sleeve);
  for (const k of [1, 2]) {
    const P1 = 's' + k, id = x => P1 + '-' + x, same = k === 2 ? ' Exactly like the first sleeve.' : '';
    if (k === 1) add(P1, 'c4', 'choice', 'Normal or fuller sleeves?', { yarn: null, key: 'full', lead: `The upper arm is the same in both, about ${cmOf(Z.arm)} cm around.`, opts: [[false, 'Normal', `Gets a little slimmer below the elbow, about ${cmOf(Z.arm - 4 * Z.nar)} cm around.`], [true, 'Fuller', 'Stays wide all the way down, then gathers into the same cuff.', c.noFull && (Z.fullOk ? 'Not possible now: there is not enough blue left for it.' : 'Not for this size: the cuff could not gather that many stitches.')]] });
    const arm = o => o.yarn === 'bl' && nm ? Object.assign(o, { balls: [['b', 3], ['b', k]] }) : o; // blue 3 with 1, then with 2
    const u2 = Z.u / 2, tryAt = Math.max(Z.sleeve0 - 4, c.minSleeve);
    add(P1, id(split), 'row', 'Round ' + split, { n: split, pick: 1, sw: 1, big: 'Round ' + split, yarn: 'bb', ...(nm ? { balls: [['s', 1], ['s', k + 1]] } : {}), end: Z.arm + 2, btn: `Round ${split} done`, short: 'put the sleeve on the needle', lead: `The ${Z.s} waiting stitches go back on the needle, plus ${Z.u} new ones under the arm and 1 extra in each corner. This round is all beige, like on the body.${same}`, steps: [`Slide the 12 mm tip through the <b>${Z.s} waiting stitches</b>, along the scrap yarn, with the outside facing you. Start at the underarm. Count them, then pull the scrap yarn out.`, `Join ${nm ? `beige 1 and ${k + 1}` : B} at the underarm, in the middle of the ${Z.u} stitches you cast on for the body. Pick up <b>${u2} loop${u2 > 1 ? 's' : ''}</b> there.`, 'Pick up <b>1 extra loop</b> in the gap at the corner, where the new stitches meet the sleeve. That closes the hole.', `Knit the ${Z.s} stitches.`, `Pick up <b>1 extra loop</b> in the gap at the other corner, then <b>${u2} more loop${u2 > 1 ? 's' : ''}</b>, up to where you began, and hang the marker there. The round starts there. It is the only marker on the sleeve.`], after: 'If a stitch sits twisted, with its left leg in front, knit it through the back and it is straight again.', vid: ['sleeve'] });
    const round = r => {
      const now = armAt(Z, c, r), o = arm(swap(r, plain(r, now))), h = now / 2;
      if (r === blue) o.steps = nm ? ['Keep blue 3 going. Cut only beige 1, leaving a tail as long as your hand.', `Lay blue ${k} next to blue 3, also with a tail, and knit on with both.`, 'After 2 or 3 stitches, tie the two loose tails together once, loosely, on the inside.'] : ['Keep the blue strand going. Cut only the beige one, leaving a tail as long as your hand.', 'Lay a second blue strand next to it, also with a tail, and knit on with both.', 'After 2 or 3 stitches, tie the two loose tails together once, loosely, on the inside.'];
      if (r === split + 1) Object.assign(o, { lead: 'Change one strand first. Then knit with magic loop, and close the two corner gaps on the way.', steps: [nm ? `Keep beige 1 going. Cut only <b>beige ${k + 1}</b>, leaving a tail as long as your hand.` : 'Keep one beige strand going. Cut only the other one, leaving a tail as long as your hand.', `Lay ${nm ? '<b>blue 3</b> next to beige 1' : 'a blue strand next to it'}, also with a tail, and knit on with both. After 2 or 3 stitches, tie the two loose tails together once, loosely, on the inside.`, `Halfway through the stitches, pull a loop of cable out between two of them: ${h + 1} stitches in front, ${h + 1} behind.`, `Slide the front ${h + 1} onto the left tip. The back ${h + 1} rest on the cable. Pull the right tip out. Knit ${u2}, then knit the <b>extra loop together</b> with the next stitch, and knit to the end of the front.`, `Turn the whole tube around and slide the needle the same way. Knit until ${u2 + 2} stitches are left, knit the next one <b>together with the extra loop</b>, and knit the last ${u2 > 1 ? u2 : 'one'}. That is one round.`], after: `Count at the end of the round: <b>${2 * h} stitches</b>.`, draw: [['First half', `knit ${u2}, knit 2 together, knit ${h - u2 - 1}`], ['Second half', `knit ${h - u2 - 1}, knit 2 together, knit ${u2}`]], pics: [['magic', 1]], vid: ['magic'] });
      if (nar.includes(r)) Object.assign(o, { dec: 1, was: now + 4, short: 'narrow by 4 stitches', lead: 'The sleeve gets a little slimmer. Once around:', steps: decs(now + 4, 4), draw: flat(now + 4, 4), after: 'Knit 2 together means: put the tip through 2 stitches at once and knit them as if they were one.', vid: ['tog'] });
      add(P1, id(r), 'row', 'Round ' + r, o);
    };
    for (let r = split + 1; r <= (k === 1 ? Math.min(tryAt, c.sleeve) : c.sleeve); r++) round(r);
    if (k === 1) {
      add(P1, 'c5', 'choice', 'How long should the sleeve be?', { yarn: null, key: 'sleeve', num: [c.minSleeve, c.maxSleeve, 'Knit both sleeves up to round'], lead: 'Try it on, with the stitches spread out on the cable, a rubber band or cork on both tips and your arm hanging down. Pull it on slowly.', steps: ['Measure from the edge of the knitting down to your wrist bone.', 'Take off 9 cm: 7 cm for the cuff, and 2 cm because it may grow in the wash.', 'What is left is about the number of rounds you still need. One round is about 1 cm.'], after: `The plan for this size is round ${Z.sleeve0}. The second sleeve will get the same number by itself.` });
      for (let r = tryAt + 1; r <= c.sleeve; r++) round(r);
    }
    add(P1, id('p'), 'task', `Park the ${k === 1 ? 'first' : 'second'} sleeve`, { needle: 0, btn: 'The sleeve is parked', lead: k === 1 ? 'The second sleeve needs the needle now. The cuff comes later.' : 'That is all the plain knitting. Now come the hem, the cuffs and the neck.', steps: [`With the tapestry needle, thread smooth yarn, about as long as your arm, through all <b>${last} stitches</b>. Slide them off the needle, and leave the marker hanging on the yarn where the round starts.`, 'Tie the ends loosely, so the stitches are not pulled together.', `Cut ${nm ? `blue 3 and blue ${k}` : 'both strands'}, leaving tails as long as your hand.`] });
  }

  // ---------- hem, after the sleeves, so the blue that is left decides whether the body gets longer
  const both3 = { balls: [['b', 3], ['b', 3]] }, ribs = ribGrams(Z, c), per = roundGrams(Z), TIE = 'After 2 or 3 stitches, tie old and new together once, loosely, on the inside.';
  add('hem', 'hx', 'choice', 'Longer body?', { yarn: null, key: 'extra', lead: 'Try it on, with both sleeves on. If the body is too short, knit up to 3 more plain blue rounds before the hem. Each one adds about 1 cm.', steps: ['Put <b>all the blue you have left</b> on the scale, together.', `The hem and both cuffs need about ${ribs} g of it. Pick what the rest allows, or less if it is long enough.`], opts: [0, 1, 2, 3].map(n => [n, n ? `${n} more round${n > 1 ? 's' : ''}` : 'No extra rounds', n ? `You need ${ribs + n * per} g or more.` : `It is long enough, or there is less than ${ribs + per} g.`]), after: `About ${cm(HEMS[c.hem], Z)} cm of hem still comes. Less than ${ribs} g? Then pick the short rib when you choose the hem.` });
  add('hem', 'hu', 'task', 'Put the body back on the needle', { btn: 'Back on the needle', lead: 'The 12 mm needle is free again.', steps: [`Slide the <b>${Z.body} stitches</b> from the yarn onto the 12 mm needle. Start at the marker, with the outside facing you.`, 'Count them, then pull the yarn out.', 'Hang the marker where the round starts, under the arm.'], after: 'If a stitch sits twisted, with its left leg in front, knit it through the back and it is straight again.' });
  for (let r = c.body + 1; r <= c.body + c.extra; r++) add('hem', 'b' + r, 'row', 'Round ' + r, { ...plain(r, Z.body), ...(nm ? both3 : {}), ...(r === c.body + 1 ? { sw: 1, short: nm ? 'join both ends of blue 3' : 'join the blue again', lead: 'Join the yarn at the marker, then knit every stitch.', steps: [nm ? 'Take <b>both ends of blue 3</b>, one from the outside and one from the middle of the ball. Blue 1 and 2 are kept for the hem.' : 'Take two strands of blue.', `Leave tails as long as your hand and knit with both. ${TIE}`] } : {}) });
  add('hem', 'c3', 'choice', 'Which hem do you want?', { yarn: null, key: 'hem', lead: `${nm ? 'You knit the hem with blue 1 and blue 2. ' : ''}Both hems stay on the 12 mm needle, so the edge hangs loose.`, opts: [['rib6', 'Soft rib, 6 rounds', `Knit 1, purl 1. About ${cm(6, Z)} cm, lies fairly flat.`], ['plain', 'Plain, 9 rounds', 'No rib. The edge curls up by itself.', c.noPlain && used], ['rib3', 'Short rib, 3 rounds', 'Only if the blue looks short.']] });
  const hr = HEMS[c.hem], rib = c.hem !== 'plain';
  for (let i = 1; i <= hr; i++) {
    const o = { big: `Hem round ${i}`, yarn: 'bl', end: Z.body, n: c.body + c.extra + i, hem: rib ? 'rib' : 'plain', short: rib ? 'knit 1, purl 1' : 'knit every stitch', lead: rib ? (i === 1 ? 'Knit 1, purl 1, all the way round. Start with a knit stitch. The round ends with a purl stitch.' : 'Knit 1, purl 1, all the way round. Knit the V stitches and purl the bumps.') : 'Knit every stitch.' };
    const join = nm ? [...(c.extra ? ['Cut both ends of blue 3, leaving tails as long as your hand.'] : []), `Lay <b>blue 1 + blue 2</b> next to the old tails, also with tails as long as your hand, and knit with both. ${TIE}`] : c.extra ? [] : [`Join two strands of blue, leaving tails as long as your hand. ${TIE}`];
    if (i === 1) Object.assign(o, join.length ? { sw: 1 } : {}, rib ? { steps: [...join, 'Before a purl stitch, bring the yarn to the front between the needles.', 'Before a knit stitch, bring it to the back.'], pics: [['rib', 1]] } : { steps: join });
    else if (rib) o.pics = [['rib', 0]];
    add('hem', 'h' + i, 'row', `Hem round ${i}`, o);
  }
  add('hem', 'h99', 'row', 'Bind off the hem', { big: 'Bind off', yarn: 'bl', end: 0, off: Z.body, btn: 'The body is finished', short: 'bind off very loosely', lead: `Bind off <b>very loosely</b> with the 12 mm needle, so the edge does not pull in. ${rib ? 'Knit the V stitches and purl the bumps as you go.' : 'Knit every stitch as you go.'}`, pics: [['bindoff', 1]], vid: rib ? ['bind'] : [] });

  // ---------- cuffs, with the blue that is left
  for (const k of [1, 2]) {
    const id = x => 's' + k + '-' + x, add2 = (x, title, o) => add('q' + k, id(x), 'row', title, { yarn: 'bl', needle: 9, ...(!nm ? {} : k === 1 ? { balls: [['b', 1], ['b', 2]] } : both3), ...o }), gone = last - Z.cuff;
    const out = nm ? { after: `<b>If ${k === 1 ? 'blue 1 or 2' : 'blue 3'} runs out:</b> go on with any blue that is left, also from the other end of a ball. Leave tails as long as your hand and tie them together once, loosely, on the inside.` } : {};
    add2('g', 'Gather', { n: c.sleeve + 1, big: 'Gather', sw: 1, end: Z.cuff, was: last, btn: 'Gather round done', short: `narrow to ${Z.cuff} stitches`, lead: 'One round that makes the sleeve narrow, on the 9 mm needle.', steps: [`Slide the <b>${last} stitches</b> from the yarn onto the <b>9 mm needle</b>, with the round starting under the arm. Then pull the yarn out.`, `Join ${!nm ? 'two strands of blue' : k === 1 ? '<b>blue 1 + blue 2</b>' : '<b>both ends of blue 3</b>, one from the outside and one from the middle of the ball'}. Leave tails as long as your hand.`, ...decs(last, gone)], draw: flat(last, gone), after: 'Knit 2 together means: put the tip through 2 stitches at once and knit them as if they were one.', vid: ['tog'] });
    for (let i = 1; i <= 8; i++) add2('c' + i, `Cuff round ${i}`, { n: c.sleeve + 1 + i, big: `Cuff round ${i}`, end: Z.cuff, short: 'knit 1, purl 1', lead: i === 1 ? 'Knit 1, purl 1, all the way round.' : 'Knit 1, purl 1, all the way round. Knit the V stitches and purl the bumps.', ...out, pics: [['rib', i === 1 ? 1 : 0]] });
    add2('x', 'Bind off the cuff', { big: 'Bind off', end: 0, off: Z.cuff, btn: k === 1 ? 'First sleeve finished' : 'Second sleeve finished', short: 'bind off loosely', lead: 'Bind off loosely. Knit the V stitches and purl the bumps as you go.', after: 'Check that your hand slides through.', pics: [['bindoff', 0]], vid: ['bind'] });
  }

  // ---------- neck edge, last of all: only then does the whole sweater show how the neck sits
  const nr = c.neck === 'rib', N = nr ? Z.rib : Z.flat, D = nr ? 1 : 0;
  add('neck', 'k0', 'choice', 'Which neck do you want?', { yarn: null, key: 'neck', lead: 'Only the neck is left. Put the sweater on over the top you will wear, and look at how the open neck sits.', opts: [['flat', 'Flat edge', 'One thin ridge. The neck stays about as wide and low as it is now.'], ['rib', 'Ribbed neck', '3 rounds of knit 1, purl 1, about 3 to 4 cm. It pulls the neck in and stands about 2 cm higher. In front it should stay below your throat, but at the back it can touch your neck.']], after: 'Pick the ribbed neck if the neck feels loose or your top shows. If it itches later, undo it and knit only 2 rounds, or make the flat edge.' });
  add('neck', 'n1', 'row', 'Pick up the neck edge', { big: 'Pick up ' + N, yarn: 'bb', needle: 9, end: N, btn: N + ' loops picked up', short: `pick up ${N} loops`, lead: nr ? 'These loops are the start of the ribbed neck.' : 'These loops are the start of the flat edge.', steps: [`Take the <b>9 mm needle</b> and ${B}. Start at the back of the neck, with the outside facing you.`, `Put the needle through the edge, wrap the yarn and pull a loop through. Do that <b>${N} times</b>, all the way round. ${nr ? 'It must be an <b>even number</b>, so if you end up with an odd one, pick up 1 more.' : 'One or two more or fewer does not matter.'}`], ...(nm ? { after: 'If beige 2 or 3 runs out before the neck is done, go on with beige 1. There is enough of it.' } : {}), table: [['Where', 'Loops'], [nr ? 'Back, skip 2 stitches' : 'Back', Z.neck[0] - 2 * D], ['Each sleeve top', Z.neck[1]], ['Each side of the front', Z.neck[2] - D], ['Front, middle', Z.neck[3]]], pics: [[nr ? 'neckrib' : 'neck', 1]], vid: ['neck'] });
  const magic = `The neck is smaller than your needle, so use magic loop: ${N / 2} stitches in front, ${N / 2} resting on the cable.`;
  if (!nr) add('neck', 'n2', 'row', 'Purl one round', { big: 'Purl round', yarn: 'bb', needle: 9, end: N, btn: 'Purl round done', short: 'purl once around', lead: 'Purl every stitch, once around. It makes one flat ridge, so the edge does not roll.', after: magic, pics: [['magicneck', 1]], vid: ['magic'] });
  else for (let r = 1; r <= 3; r++) add('neck', 'k' + r, 'row', `Neck round ${r}`, { big: `Neck round ${r}`, yarn: 'bb', needle: 9, end: N, hem: 'rib', short: 'knit 1, purl 1', lead: r === 1 ? 'Knit 1, purl 1, all the way round. Start with a knit stitch. The round ends with a purl stitch.' : 'Knit 1, purl 1, all the way round. Knit the V stitches and purl the bumps.', ...(r === 1 ? { steps: ['Before a purl stitch, bring the yarn to the front between the needles.', 'Before a knit stitch, bring it to the back.'], after: magic + ' Hang a marker where the round starts.', pics: [['rib', 1]], vid: ['magic'] } : { pics: [['rib', 0]] }) });
  add('neck', 'n3', 'row', 'Bind off the neck', { big: 'Bind off', yarn: 'bb', needle: 9, end: 0, off: N, btn: 'Neck is closed', short: 'bind off very loosely', lead: 'Bind off <b>very loosely</b>, with big, easy loops.', steps: nr ? ['Knit 1, purl 1.', 'Lift the first one over the second and off the needle.', 'Work 1 more and lift again, all the way round. Knit the V stitches and purl the bumps.'] : ['Knit 2 stitches.', 'Lift the first one over the second and off the needle.', 'Knit 1 more and lift again, all the way round.'], vid: nr ? ['bind'] : [], after: 'Check that your head goes through. If not, undo the bind-off and do it more loosely.', pics: [['bindoff', 1]] });
  add('neck', 't2', 'try', 'Try on the neck', { yarn: null, btn: 'The neck is good', lead: 'Put it on over the long-sleeved top you wear most.', after: nr ? 'If the neck is still too wide, undo the ribbed neck and pick up 4 loops fewer. If it itches, undo it and knit only 2 rounds.' : 'If the neck is too wide and the top shows, undo the neck edge and make the ribbed neck instead. That pulls it in.' });

  // ---------- finish
  add('end', 'f1', 'task', 'Close the underarms', { needle: 0, btn: 'Closed', lead: 'Look at both underarms from the outside. Close any small hole that is left with a beige yarn tail and the tapestry needle: go once around the hole through the firm stitches, and pull gently.' });
  add('end', 'f4', 'task', 'Lace raglan holes closed', { needle: 0, btn: 'Closed, or no holes', lead: 'Only if there are holes along the four diagonal lines. They come from new stitches that weren’t twisted. If there are none, go on.', steps: ['Turn the sweater inside out. For each line, thread <b>one strand of beige, about 50 cm</b>, on the tapestry needle.', 'Start at the lowest hole and leave a tail of about 10 cm. Go under one small bump on the left of the hole, then under one on the right. Then move up to the next hole.', 'After every 2 or 3 holes, pull gently until they look like the stitches around them. Don’t pull them fully shut.', 'Stretch the line lengthwise. It should still give, because it runs over your shoulder. If it puckers, loosen the yarn a little.'], after: 'The tails get hidden in the next step.', pics: [['lace', 1]] });
  add('end', 'f2', 'task', 'Hide the ends', { needle: 0, btn: 'All ends hidden', steps: ['Undo the knots on the inside.', 'Thread each end through the backs of stitches of its own colour, for about 6 cm.', 'Trim the rest.'] });
  add('end', 'f3', 'task', 'Wash it and dry it flat', { needle: 0, btn: 'My sweater is finished', steps: ['Soak it in cool water with a little wool wash for about 15 minutes, without rubbing.', 'Press the water out in a towel.', `Lay it flat and pat it to size: about <b>${cmOf(Z.body / 2)} cm across the chest, ${Math.round(Z.m.length + (c.body + c.extra - Z.body0) / Z.k)} cm long, sleeves ${cmOf(Z.arm / 2)} cm across at the top</b>.`, 'Shape the neck into a smooth round. Push the rib together instead of stretching it.', 'Leave it until it is completely dry. <b>Never hang it up</b>, and do not iron it.'], after: 'If your top shows at the neck after all, undo only the neck edge and ' + (nr ? `pick up ${N - 4} loops instead of ${N}.` : 'make the ribbed neck instead.') });
  chart(S, Z);
  return S;
}
const isNelly = m => Object.keys(NELLY).every(k => m[k] === NELLY[k]);
// Splits every plain round into the parts it is drawn in, and says which side faces you.
function chart(S, Z) {
  let top = null;
  for (const s of S) {
    if (s.kind !== 'row') continue;
    if (/^b\d|^h\d$|^s\d-(\d|g|c)|^k\d/.test(s.id)) s.one = 1; // one marker only, where the round starts
    const y = s.id.match(/^y(\d+)$/), sl = /^s\d-/.test(s.id), half = n => [['First half', n], ['Second half', n]];
    const plain = (a, rib) => a.map(([n, k]) => [n, rib ? 'knit 1, purl 1' : (s.inside ? 'purl ' : 'knit ') + k, k, rib ? 'rib ' + k : '']);
    if (y && +y[1]) {
      const r = +y[1]; if (r === 1 || r === 3 || r === 5) s.inside = true;
      if (!s.walk) s.walk = plain(top);
      top = s.walk.map(w => [w[0], w[2]]);
      if (r === 6) top = top.slice(1, 4).concat([['Front', 14 + Z.gap]]);
      s.marks = r < 6 ? top.length - 1 : top.length;
      s.odd = r === 2 || r === 4 || r === 6 ? 0 : 3; // the odd-coloured marker; turning the work moves it to the other end
    } else if (s.split) s.draw = [['Under the arm', 'cast on ' + Z.u], ['Back', 'knit ' + Z.b], ['Under the other arm', 'cast on ' + Z.u], ['Front', 'knit ' + Z.b]];
    else if (/^b\d+$/.test(s.id)) s.walk = plain([['Back', Z.body / 2], ['Front', Z.body / 2]]);
    else if (/^h\d$/.test(s.id)) s.walk = plain([['Back', Z.body / 2], ['Front', Z.body / 2]], s.hem === 'rib');
    else if (s.id === 'n2') s.draw = half('purl ' + Z.flat / 2);
    else if (/^k\d$/.test(s.id)) s.walk = plain(half(s.end / 2), true);
    else if (sl && /-c\d$/.test(s.id)) s.walk = plain(half(s.end / 2), true);
    else if (sl && /-\d+$/.test(s.id) && !s.pick && !s.draw) s.walk = plain(half(s.end / 2));
  }
}
// ---------- time left. work = seconds a step takes a calm beginner; pace = how this knitter compares, learned from the row taps
function work(s) {
  const id = s.id, st = 5;
  if (s.kind !== 'row') return 60 * ({ p0: 5, p1: 5, f1: 20, f4: 20, f2: 20, f3: 10 }[id] || (s.kind === 'try' ? 5 : 2));
  if (id === 'n1') return s.end * 12;
  if (s.off) return s.off * 12;
  const n = s.end, add = +((s.short || '').match(/add (\d+)/) || [0, 0])[1];
  const each = /^knit 1, purl 1/.test(s.short || '') ? 1.4 : /^purl/.test(s.short || '') ? 1.2 : 1;
  return n * st * each + add * 10 + 15 + (/^s\d-|^k|^n/.test(id) ? 25 : 0) + ({ y1: 40, y6: 90 }[id] || (s.split ? 480 : s.pick ? 300 : 0));
}
const mid = a => { const b = a.slice().sort((x, y) => x - y), k = b.length >> 1; return b.length % 2 ? b[k] : (b[k - 1] + b[k]) / 2; };
// t = the last rows as [step id, seconds / work]. One imagined row at 1.7, a calm start, keeps the first guesses calm. An average, not the middle value: short stops are part of the time a row takes.
const pace = t => (1.7 + (t || []).reduce((a, x) => a + x[1], 0)) / (1 + (t || []).length);
function learn(t, s, sec) { // a quick tap is catching up and a long gap is a break: neither says anything about speed
  t = t || []; if (s.kind !== 'row') return t;
  const r = sec / work(s); if (!(r >= .25 && r <= (t.length < 3 ? 5 : Math.max(2, 2.5 * mid(t.map(x => x[1])))))) return t;
  return [...t.filter(x => x[0] !== s.id), [s.id, +r.toFixed(2)]].slice(-12);
}
function left(S, i, t) { // [seconds left in this part, in the whole sweater]
  const k = pace(t); let a = 0, b = 0;
  for (let j = i; j < S.length; j++) { const w = work(S[j]) * k; b += w; if (S[j].part === S[i].part) a += w; }
  return [a, b];
}
const span = q => { const m = q / 60; if (m < 5) return 'a few min'; if (m < 57.5) return Math.round(m / 5) * 5 + ' min'; const r = Math.round(m / 10) * 10, h = Math.floor(r / 60); return h >= 10 ? Math.round(m / 60) + ' h' : h + ' h' + (r % 60 ? ' ' + r % 60 + ' min' : ''); };
if (typeof module !== 'undefined') module.exports = { isNelly, work, pace, learn, left, span, build, YARN, PARTS, V, settle };
