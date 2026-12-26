// The pattern as data. build(choices) returns every step in knitting order.
// Numbers come from the pattern document; test.js checks that they add up.
const DEF = { mix: 5, body: 44, hem: 'rib6', full: false, sleeve: 46, neck: 'flat' };
const NECK = { flat: 48, rib: 44, rounds: 3, cm: '3 to 4' };
const PARTS = [['prep', 'Get ready'], ['top', 'Top part'], ['neck', 'Finish the neck'], ['body', 'Body'], ['hem', 'Hem'], ['s1', 'First sleeve'], ['s2', 'Second sleeve'], ['end', 'Sew and wash']];
const YARN = {
  bb: { name: 'Beige + beige', balls: [['s', 2], ['s', 3]] },
  mx: { name: 'Blue + beige', balls: [['b', 3], ['s', 1]] },
  bl: { name: 'Blue + blue', balls: [['b', 1], ['b', 2]] } // the sleeves use blue 3 with 1, then with 2
};
const HEMS = { rib6: 6, rib3: 3, plain: 9 };
const ML = 'make one left', MR = 'make one right';
const SWITCH = (a) => [`Cut both strands, leaving tails as long as your hand.`, `Lay ${a} next to them, also with tails, and knit on with the new strands.`, `After 2 or 3 stitches, tie the old and new tails together once, loosely, on the inside.`];
const V = {
  thumb: ['https://www.knittinghelp.com/video/play/backward-loop-cast-on', 'Thumb loop (called backward loop there)'],
  mr: ['https://www.youtube.com/watch?v=wtofisZp7EA&t=2559s', 'Make one right, at 42:39'],
  ml: ['https://www.youtube.com/watch?v=wtofisZp7EA&t=2603s', 'Make one left, at 43:23'],
  join: ['https://www.youtube.com/watch?v=yemycb9abyQ', 'Joining in the round without twisting'],
  split: ['https://elizabethsmithknits.com/2010/06/06/the-great-underarm-divide/', 'Setting the sleeves aside'],
  neck: ['https://jimmybeanswool.com/blogs/tutorials/pick-up-stitches-for-the-neckband-on-your-top-down-sweater-knitting-tutorial', 'Picking up stitches for the neck'],
  jog: ['https://www.youtube.com/watch?v=IPx89DfxNAM', 'Softening the step at a colour change'],
  sleeve: ['https://blog.tincanknits.com/2023/04/12/beginning-a-top-down-sleeve/', 'Starting a sleeve'],
  magic: ['https://www.youtube.com/watch?v=6gtIaM6H7H4', 'Magic loop'],
  tog: ['https://www.garnstudio.com/video.php?id=14&lang=en', 'Knit 2 together'],
  bind: ['https://www.garnstudio.com/video.php?id=1893&lang=us', 'Binding off in rib']
};

const M0 = 5, TRY = 24 + M0; // planned mixed rounds, and the round after which the stripe is tried on
const cm = n => Math.round(n * 10 / 9);
// Limits from the pattern's ball plan: at most 2 extra rounds on body and sleeves, and of "longer", "plain hem"
// and "fuller sleeves" any two, not all three. A later choice gives way to an earlier one.
const MAXB = 46;
function settle(choices) {
  const c = { ...DEF, ...choices };
  c.body = Math.min(c.body, MAXB);
  if (c.full && c.body > 44 && c.hem === 'plain') c.full = false;
  c.sleeve = Math.min(c.sleeve, maxSleeve(c));
  return c;
}
const maxSleeve = c => c.full && c.hem === 'plain' ? 46 : 48;
function build(choices) {
  const c = settle(choices), S = [], blue = 25 + c.mix;
  const add = (part, id, kind, title, o) => S.push({ part, id, kind, title, needle: 12, ...o });
  const col = r => r < 25 ? 'bb' : r < blue ? 'mx' : 'bl';

  // ---------- get ready
  add('prep', 'p1', 'task', 'Put everything together', { needle: 0, btn: 'I have it all', pics: [['balls', 1]], after: 'This first version came out tight at the armpits. A looser one is on the needles now, so the steps from round 22 on will change.', lead: 'Already knitting? Tap “All steps” above and pick the row you are on.', list: ['All 6 balls. Number them blue 1, 2, 3 and beige 1, 2, 3, for example with a bit of tape. That is all the yarn preparation there is', 'The 12 mm circular needle, 80 cm', 'The 9 mm tips, on a cable that makes about 80 cm', '4 stitch markers, one of them in a different colour, and 1 or 2 spares', 'A little smooth scrap yarn in another colour', 'A blunt tapestry needle, small scissors and a measuring tape', '4 rubber bands or corks, so no stitches slide off the tips', 'The long-sleeved top you will wear underneath, for trying on'] });

  // ---------- top part
  add('top', 'y0', 'row', 'Cast on', { big: 'Cast on', yarn: 'bb', n: 0, end: 32, btn: 'Cast-on done', lead: 'Make <b>32 stitches</b> on the needle, with a little space between them.', after: 'Each loop just hugs the needle and still slides easily. The slack goes <b>between</b> the loops: leave about half a finger, so all 32 spread to roughly 45 cm. If you are unsure, leave a little more. The neck edge pulls it in later.', pics: [['caston', 1]] });
  const ST = r => { const k = r >> 1; return { s: 6 + 2 * k, b: 16 + 2 * k, f: k < 3 ? 2 + 2 * k : 16 + 2 * k }; };
  const both = n => `knit 1, ${ML}, knit ${n - 2}, ${MR}, knit 1`;
  // the 2-stitch fronts of row 2 have room for only one lifted strand, so the other new stitch is a thumb loop
  const FR = n => n === 2 ? `knit 1, thumb loop, ${MR}, knit 1` : both(n), FL = n => n === 2 ? `knit 1, ${ML}, thumb loop, knit 1` : both(n);
  for (let r = 1; r <= 21; r++) {
    const o = { big: (r < 7 ? 'Row ' : 'Round ') + r, yarn: 'bb', n: r }, w = r < 7 ? 'row' : 'round', p = ST(r - 1), q = ST(r);
    o.end = r < 6 ? q.s * 2 + q.b + q.f * 2 : q.s * 2 + q.b + q.f;
    if (r === 1) Object.assign(o, { short: 'purl, and hang 4 markers', lead: 'Purl this row and hang a marker between the parts as you go. The marker in the different colour goes <b>last</b>.', walk: [['Front', 'purl 2, hang a marker', 2], ['Sleeve', 'purl 6, hang a marker', 6], ['Back', 'purl 16, hang a marker', 16], ['Sleeve', 'purl 6, hang the odd-coloured marker', 6], ['Front', 'purl 2', 2]], after: 'The odd-coloured marker shows where each round starts, from row 6 on. A marker is not a stitch. Later, when you reach one, just slide it across to the other tip.' });
    else if (r === 3 || r === 5) Object.assign(o, { short: 'purl', lead: 'Purl every stitch. Slide each marker across when you reach it.', after: r === 5 ? 'This is the last full purl row.' : '' });
    else if (r === 2 || r === 4) Object.assign(o, { short: 'knit, add 10 stitches', inc: 1, lead: 'Knit, and make 2 new stitches in each part. Each kind has its own letter and colour.', walk: [['Front', FR(p.f), p.f + 2], ['Sleeve', both(p.s), p.s + 2], ['Back', both(p.b), p.b + 2], ['Sleeve', both(p.s), p.s + 2], ['Front', FL(p.f), p.f + 2]], ...(r === 2 ? { after: 'Only in this row, each front also gets one <b>thumb loop</b>: wrap the yarn once all the way round your left thumb, slide the right tip up into that loop, take your thumb out and pull gently. When you make one, always lift both strands of the yarn together.' } : {}), pics: [...(r === 2 ? [['thumb', 1]] : []), ['make1', 1], ['marker', 1]], vid: [...(r === 2 ? ['thumb'] : []), 'mr', 'ml'] });
    else if (r === 6) Object.assign(o, { short: 'knit, add 8, then close the front', inc: 1, lead: 'Knit. Add stitches only next to the markers, <b>not</b> at the two outer edges.', walk: [['Front', `knit 5, ${MR}, knit 1`, 7], ['Sleeve', both(10), 12], ['Back', both(20), 22], ['Sleeve', both(10), 12], ['Front', `knit 1, ${ML}, knit 5`, 7]], wsum: 'You have 60 stitches now. Do not turn.', steps: ['Cast on <b>8 stitches</b> onto the right tip: make a thumb loop, as in row 2, 8 times. Check: <b>68 stitches</b>.', 'Lay the work in a ring and check that <b>nothing is twisted</b>. A twist cannot be fixed later.', 'Bring the two ends together and knit the first 7 stitches, up to the first marker. Pull the yarn snug.', 'That marker should be the one in the <b>different colour</b>. If it isn’t, swap it in now. Every round starts here from now on.'], pics: [['join', 1], ['thumb', 0], ['make1', 0]], vid: ['thumb', 'join'], btn: 'Row 6 done, ring closed' });
    else if (r % 2) Object.assign(o, { short: 'knit every stitch', lead: 'Knit every stitch. Slide each marker across when you reach it.', after: r === 7 ? 'You knit in a ring now, so there is no turning and no purling.' : r === 21 ? 'The needle is very full. If the stitches do not fit, let the 36 back stitches rest on the 9 mm needle between rounds. Always knit with the 12 mm tips.' : '' });
    else Object.assign(o, { short: 'knit, add 8 stitches', inc: 1, lead: 'Knit, and make 2 new stitches in each part. Each kind has its own letter and colour.', walk: [['Sleeve', p.s], ['Back', p.b], ['Sleeve', p.s], ['Front', p.f]].map(([n, a]) => [n, both(a), a + 2]), pics: [['make1', 0], ['marker', 0]], vid: ['mr', 'ml'] });
    add('top', 'y' + r, 'row', `${r < 7 ? 'Row' : 'Round'} ${r}`, o);
  }
  add('top', 't1', 'try', 'Try it on', { yarn: null, btn: 'It fits', steps: ['Pull scrap yarn through all 124 stitches, so nothing can slip, and take the needle out.', 'Put it on. The front and back should reach your underarms. The sleeves should fit over your upper arms with room to spare.', 'Look at the neck too. Is it loose, or does your top show? Then pick the ribbed neck when you get to “Finish the neck”.', 'Put the stitches back on the 12 mm needle.'], after: 'Clearly too big or too small? <b>Stop here.</b> This is the easiest moment to change the size.' });

  // ---------- split and body
  add('body', 'b22', 'row', 'Round 22', { n: 22, big: 'Round 22', yarn: 'bb', end: 76, short: 'set the sleeves aside', btn: 'Round 22 done', lead: 'The sleeves go on scrap yarn and wait. The front and back stay on the needle.', steps: ['Start at the round marker. Take it off.', 'With the tapestry needle, thread scrap yarn, a bit longer than your arm, through the <b>26 sleeve stitches</b> and slide them off the needle. Tie the ends loosely.', 'Put the round marker on the right tip and cast on <b>2 stitches</b> with thumb loops.', 'Knit the <b>36 back</b> stitches.', 'Set the other <b>26 sleeve stitches</b> aside the same way, and cast on <b>2 stitches</b>.', 'Knit the <b>36 front</b> stitches. Take off the other markers. The round now starts under one arm.'], pics: [['split', 1]], vid: ['split'] });
  const plain = (r, st) => ({ n: r, big: 'Round ' + r, yarn: col(r), end: st, short: 'knit every stitch', lead: 'Knit every stitch.' });
  const swap = (r, o) => {
    if (r === 25) Object.assign(o, { sw: 1, short: 'switch to blue + beige', lead: 'New yarn at the marker, then knit every stitch.', steps: SWITCH('blue 3 and beige 1'), after: 'Count at the end of the round. The tails are not stitches.', vid: ['jog'] });
    if (r === blue) Object.assign(o, { sw: 1, short: 'switch to blue + blue', lead: 'New yarn at the marker, then knit every stitch.', steps: SWITCH('blue 1 and blue 2'), after: 'Count at the end of the round. The tails are not stitches.', vid: ['jog'] });
    if (r === 26 || r === blue + 1) Object.assign(o, { after: 'To soften the small step at the colour change, move the first stitch over to the right needle without knitting it. Then knit on as usual.' });
    return o;
  };
  add('body', 'b23', 'row', 'Round 23', plain(23, 76));
  add('body', 'b24', 'row', 'Round 24', plain(24, 76));

  // ---------- neck edge
  const nr = c.neck === 'rib', N = nr ? NECK.rib : NECK.flat;
  add('neck', 'k0', 'choice', 'Which neck do you want?', { yarn: null, key: 'neck', lead: 'Finish the neck now, so it cannot stretch while you knit on. Think of how the neck sat when you tried it on.', opts: [['flat', 'Flat edge', 'One thin ridge. The neck stays about as wide and low as it is now.'], ['rib', 'Ribbed neck', `${NECK.rounds} rounds of knit 1, purl 1, about ${NECK.cm} cm. It pulls the neck in and stands about 2 cm higher. In front it should stay below your throat, but at the back it can touch your neck.`]], after: 'Pick the ribbed neck if the neck feels loose or your top shows. If it itches later, undo it and knit only 2 rounds, or make the flat edge.' });
  add('neck', 'n1', 'row', 'Pick up the neck edge', { big: 'Pick up ' + N, yarn: 'bb', needle: 9, end: N, btn: N + ' loops picked up', short: `pick up ${N} loops`, lead: nr ? 'These loops are the start of the ribbed neck.' : 'These loops are the start of the flat edge.', steps: ['Cut both beige strands. Leave the body on the 12 mm needle, with a rubber band or cork on each tip.', 'Take the <b>9 mm needle</b> and beige 2 + 3. Start at the back of the neck, with the outside facing you.', `Put the needle through the edge, wrap the yarn and pull a loop through. Do that <b>${N} times</b>, all the way round. ${nr ? 'It must be an <b>even number</b>, so if you end up with an odd one, pick up 1 more.' : 'One or two more or fewer does not matter.'}`], pics: [[nr ? 'neckrib' : 'neck', 1]], vid: ['neck'] });
  const magic = `The neck is smaller than your needle, so use magic loop: ${N / 2} stitches in front, ${N / 2} resting on the cable.`;
  if (!nr) add('neck', 'n2', 'row', 'Purl one round', { big: 'Purl round', yarn: 'bb', needle: 9, end: N, btn: 'Purl round done', short: 'purl once around', lead: 'Purl every stitch, once around. It makes one flat ridge, so the edge does not roll.', after: magic, pics: [['magicneck', 1]], vid: ['magic'] });
  else for (let r = 1; r <= NECK.rounds; r++) add('neck', 'k' + r, 'row', `Neck round ${r}`, { big: `Neck round ${r}`, yarn: 'bb', needle: 9, end: N, hem: 'rib', short: 'knit 1, purl 1', lead: r === 1 ? 'Knit 1, purl 1, all the way round. Start with a knit stitch. The round ends with a purl stitch.' : 'Knit 1, purl 1, all the way round. Knit the V stitches and purl the bumps.', ...(r === 1 ? { steps: ['Before a purl stitch, bring the yarn to the front between the needles.', 'Before a knit stitch, bring it to the back.'], after: magic + ' Hang a marker where the round starts.', pics: [['rib', 1]], vid: ['magic'] } : { pics: [['rib', 0]] }) });
  add('neck', 'n3', 'row', 'Bind off the neck', { big: 'Bind off', yarn: 'bb', needle: 9, end: 0, btn: 'Neck is closed', short: 'bind off very loosely', lead: 'Bind off <b>very loosely</b>, with big, easy loops.', steps: nr ? ['Knit 1, purl 1.', 'Lift the first one over the second and off the needle.', 'Work 1 more and lift again, all the way round. Knit the V stitches and purl the bumps.'] : ['Knit 2 stitches.', 'Lift the first one over the second and off the needle.', 'Knit 1 more and lift again, all the way round.'], vid: nr ? ['bind'] : [], after: 'Check that your head goes through. If not, undo the bind-off and do it more loosely.', pics: [['bindoff', 1]] });
  add('neck', 't2', 'try', 'Try on the neck', { yarn: null, btn: 'The neck is good', lead: 'Put it on over the long-sleeved top you wear most.', after: nr ? 'If the neck is still too wide, undo the ribbed neck and pick up 4 loops fewer. If it itches, undo it and knit only 2 rounds.' : 'If the neck is too wide and the top shows, undo the neck edge and make the ribbed neck instead. That pulls it in.' });

  // ---------- stripe and blue
  for (let r = 25; r < blue; r++) {
    const o = swap(r, plain(r, 76));
    if (r === TRY) o.after = 'Do not cut the yarn yet. After this round you try it on.';
    add('body', 'b' + r, 'row', 'Round ' + r, o);
    if (r === TRY) add('body', 'c1', 'choice', 'How does the blend look?', { yarn: null, key: 'mix', lead: 'Slide half of the stitches onto the 9 mm needle, put a rubber band or cork on all 4 tips, and put the sweater on. Check the fit, and look at the change from beige to blue. The mixed part is about ' + cm(M0) + ' cm high now.', opts: [[M0, `Good, go on to blue`, `${M0} mixed rounds, as planned.`], [M0 + 1, 'Too sudden: one more round', `${M0 + 1} mixed rounds, about ${cm(M0 + 1)} cm.`], [M0 + 2, 'Too sudden: two more rounds', `${M0 + 2} mixed rounds, about ${cm(M0 + 2)} cm.`]], after: 'Both sleeves will get the same number by themselves. Then slide all stitches back to the 12 mm needle.' });
  }
  for (let r = blue; r <= Math.min(44, c.body); r++) add('body', 'b' + r, 'row', 'Round ' + r, swap(r, plain(r, 76)));
  add('body', 'c2', 'choice', 'Is the body long enough?', { yarn: null, key: 'body', num: [42, MAXB, 'Knit the body up to round'], lead: 'Try it on the same way as you did for the blend. About 7 cm of hem is still missing.', after: 'It is about 2 cm short on purpose, because the yarn may grow when you wash it. One round is about 1 cm.' });
  for (let r = 45; r <= c.body; r++) add('body', 'b' + r, 'row', 'Round ' + r, plain(r, 76));

  // ---------- hem
  add('hem', 'c3', 'choice', 'Which hem do you want?', { yarn: null, key: 'hem', lead: 'You keep knitting with the same two blue balls. Both hems stay on the 12 mm needle, so the edge hangs loose.', opts: [['rib6', 'Soft rib, 6 rounds', 'Knit 1, purl 1. About 7 cm, lies fairly flat.'], ['plain', 'Plain, 9 rounds', 'No rib. The edge curls up by itself.'], ['rib3', 'Short rib, 3 rounds', 'Only if the blue looks short.']], after: 'If you happen to have a scale, you can weigh blue 1 + 2 together here. You need about 45 g for the rib or 53 g for the plain hem, and 4 g more for fuller sleeves. No scale? Skip this.' });
  const hr = HEMS[c.hem], rib = c.hem !== 'plain';
  for (let i = 1; i <= hr; i++) {
    const o = { big: `Hem round ${i}`, yarn: 'bl', end: 76, n: c.body + i, hem: rib ? 'rib' : 'plain', short: rib ? 'knit 1, purl 1' : 'knit every stitch', lead: rib ? (i === 1 ? 'Knit 1, purl 1, all the way round. Start with a knit stitch. The round ends with a purl stitch.' : 'Knit 1, purl 1, all the way round. Knit the V stitches and purl the bumps.') : 'Knit every stitch.' };
    if (i === 1) Object.assign(o, rib ? { steps: ['Before a purl stitch, bring the yarn to the front between the needles.', 'Before a knit stitch, bring it to the back.'], pics: [['rib', 1]] } : {});
    else if (rib) o.pics = [['rib', 0]];
    add('hem', 'h' + i, 'row', `Hem round ${i}`, o);
  }
  add('hem', 'h99', 'row', 'Bind off the hem', { big: 'Bind off', yarn: 'bl', end: 0, btn: 'The body is finished', short: 'bind off very loosely', lead: `Bind off <b>very loosely</b> with the 12 mm needle, so the edge does not pull in. ${rib ? 'Knit the V stitches and purl the bumps as you go.' : 'Knit every stitch as you go.'}`, pics: [['bindoff', 1]], vid: rib ? ['bind'] : [] });

  // ---------- sleeves
  for (const k of [1, 2]) {
    const P = 's' + k, id = x => P + '-' + x;
    if (k === 1) add(P, 'c4', 'choice', 'Normal or fuller sleeves?', { yarn: null, key: 'full', lead: 'The upper arm is the same in both. The fuller sleeve gets wider from the middle of the arm down, then gathers into the same cuff.', opts: [[false, 'Normal', '40 cm around.'], [true, 'Fuller', 'About 51 cm around from the middle of the arm.', c.body > 44 && c.hem === 'plain' && 'Not possible now: the longer body and the plain hem used the blue yarn this needs.']] });
    const arm = o => o.yarn === 'bl' ? Object.assign(o, { balls: [['b', 3], ['b', k]] }) : o; // blue 3 with 1, then with 2
    const same = k === 2 ? ' Exactly like the first sleeve.' : '';
    add(P, id(22), 'row', 'Round 22', { n: 22, big: 'Round 22', yarn: 'bb', end: 28, btn: 'Round 22 done', short: 'put the sleeve on the needle', lead: `The 26 waiting stitches go back on the needle, plus 2 new ones under the arm.${same}`, steps: ['Slide the 12 mm tip through the <b>26 waiting stitches</b>, along the scrap yarn, with the outside facing you. Start at the underarm. Count them, then pull the scrap yarn out.', 'Join beige 2 + 3 at the underarm, in the middle of the 2 stitches you cast on for the body. Pick up <b>1 loop</b> there.', 'Knit the 26 stitches.', 'Pick up <b>1 more loop</b> next to the first one, and hang the marker between the two. The round starts there.'], after: 'If a stitch sits twisted, with its left leg in front, knit it through the back and it is straight again.', vid: ['sleeve'] });
    for (let r = 23; r <= c.sleeve; r++) {
      const wide = c.full && r >= 36, o = arm(swap(r, plain(r, wide ? 36 : 28)));
      if (r === blue) o.steps = ['Keep blue 3 going. Cut only beige 1, leaving a tail as long as your hand.', `Lay blue ${k} next to blue 3, also with a tail, and knit on with both.`, 'After 2 or 3 stitches, tie the two loose tails together once, loosely, on the inside.'];
      if (r === 23) Object.assign(o, { lead: 'Knit every stitch, with magic loop.', steps: ['Halfway through the stitches, pull a loop of cable out between two of them: 14 stitches in front, 14 behind.', 'Slide the front 14 onto the left tip. The back 14 rest on the cable. Pull the right tip out and knit the front 14 with it.', 'Turn the whole tube around, slide the needle the same way, and knit the other 14. That is one round.'], pics: [['magic', 1]], vid: ['magic'] });
      if (c.full && r === 36) Object.assign(o, { inc: 1, short: 'add 8 stitches', lead: 'Do this <b>4 times</b> in total:', steps: ['Knit 3', 'Make one left', 'Knit 4', 'Make one left'], pics: [['make1', 0]], vid: ['ml'] });
      if (r === 46 && k === 1) continue;
      if (r > 46 && k === 1) continue;
      add(P, id(r), 'row', 'Round ' + r, o);
    }
    if (k === 1) {
      const last = Math.min(46, c.sleeve), o = arm(plain(last, c.full ? 36 : 28));
      if (c.sleeve >= 46) add(P, id(46), 'row', 'Round 46', o);
      add(P, 'c5', 'choice', 'Is the sleeve long enough?', { yarn: null, key: 'sleeve', num: [40, maxSleeve(c), 'Knit both sleeves up to round'], lead: 'Try it on with your arm hanging down. The edge should end about 10 cm above your wrist bone: 8 cm for the cuff, and 2 cm for growing in the wash.', after: 'One round is about 1 cm. The second sleeve will get the same number by itself.' });
      for (let r = 47; r <= c.sleeve; r++) add(P, id(r), 'row', 'Round ' + r, arm(plain(r, c.full ? 36 : 28)));
    }
    add(P, id('g'), 'row', 'Gather', { n: c.sleeve + 1, big: 'Gather', yarn: 'bl', balls: [['b', 3], ['b', k]], end: 20, btn: 'Gather round done', short: 'narrow to 20 stitches', full: c.full, lead: 'One round that makes the sleeve narrow. Do this <b>4 times</b> in total:', steps: c.full ? ['Knit 2 together, 4 times', 'Knit 1'] : ['Knit 2 together', 'Knit 2 together', 'Knit 3'], after: 'Knit 2 together means: put the tip through 2 stitches at once and knit them as if they were one.', vid: ['tog'] });
    for (let i = 1; i <= 8; i++) add(P, id('c' + i), 'row', `Cuff round ${i}`, { n: c.sleeve + 1 + i, big: `Cuff round ${i}`, yarn: 'bl', balls: [['b', 3], ['b', k]], needle: 9, end: 20, short: 'knit 1, purl 1', lead: i === 1 ? '<b>Change to the 9 mm needle.</b> Knit 1, purl 1, all the way round.' : 'Knit 1, purl 1, all the way round. Knit the V stitches and purl the bumps.', pics: [['rib', i === 1 ? 1 : 0]] });
    add(P, id('x'), 'row', 'Bind off the cuff', { big: 'Bind off', yarn: 'bl', balls: [['b', 3], ['b', k]], needle: 9, end: 0, btn: k === 1 ? 'First sleeve finished' : 'Second sleeve finished', short: 'bind off loosely', lead: 'Bind off loosely. Knit the V stitches and purl the bumps as you go.', after: 'Check that your hand slides through.', pics: [['bindoff', 0]], vid: ['bind'] });
  }

  // ---------- finish
  add('end', 'f1', 'task', 'Close the underarms', { needle: 0, btn: 'Closed', lead: 'If there is a small hole under an arm, close it with a tail of yarn and the tapestry needle.' });
  add('end', 'f2', 'task', 'Hide the ends', { needle: 0, btn: 'All ends hidden', steps: ['Undo the knots on the inside.', 'Thread each end through the backs of stitches of its own colour, for about 6 cm.', 'Trim the rest.'] });
  add('end', 'f3', 'task', 'Wash it and dry it flat', { needle: 0, btn: 'My sweater is finished', steps: ['Soak it in cool water with a little wool wash for about 15 minutes, without rubbing.', 'Press the water out in a towel.', 'Lay it flat and pat it to size: about <b>54 cm across the chest, 59 cm long, sleeves 20 cm across</b>.', 'Shape the neck into a smooth round. Push the rib together instead of stretching it.', 'Leave it until it is completely dry. <b>Never hang it up</b>, and do not iron it.'], after: 'If your top shows at the neck after all, undo only the neck edge and ' + (nr ? `pick up ${N - 4} loops instead of ${N}.` : 'make the ribbed neck instead.') });
  chart(S);
  return S;
}
// Splits every plain round into the parts it is drawn in, and says which side faces you.
function chart(S) {
  let top = null;
  for (const s of S) {
    if (s.kind !== 'row') continue;
    const y = s.id.match(/^y(\d+)$/), sl = /^s\d-/.test(s.id), half = n => [['First half', n], ['Second half', n]];
    const plain = (a, rib) => a.map(([n, k]) => [n, rib ? 'knit 1, purl 1' : (s.inside ? 'purl ' : 'knit ') + k, k, rib ? 'rib ' + k : '']);
    if (y && +y[1]) {
      const r = +y[1]; if (r === 1 || r === 3 || r === 5) s.inside = true;
      if (!s.walk) s.walk = plain(top);
      top = s.walk.map(w => [w[0], w[2]]);
      if (r === 6) top = top.slice(1, 4).concat([['Front', 22]]);
      s.marks = r < 6 ? top.length - 1 : top.length;
      s.odd = r === 2 || r === 4 || r === 6 ? 0 : 3; // the odd-coloured marker; turning the work moves it to the other end
    } else if (/^b\d+$/.test(s.id) && s.id !== 'b22') s.walk = plain([['Back', 38], ['Front', 38]]);
    else if (/^h\d$/.test(s.id)) s.walk = plain([['Back', 38], ['Front', 38]], s.hem === 'rib');
    else if (s.id === 'b22') s.draw = [['Under the arm', 'cast on 2'], ['Back', 'knit 36'], ['Under the other arm', 'cast on 2'], ['Front', 'knit 36']];
    else if (s.id === 'n2') s.draw = half('purl ' + NECK.flat / 2);
    else if (/^k\d$/.test(s.id)) s.walk = plain(half(s.end / 2), true);
    else if (sl && /-c\d$/.test(s.id)) s.walk = plain(half(10), true);
    else if (sl && s.inc) s.draw = [0, 1].map(k => [k ? 'Second half' : 'First half', Array(2).fill('knit 3, make one left, knit 4, make one left').join(', ')]);
    else if (sl && /-\d+$/.test(s.id)) s.walk = plain(half(s.end / 2));
    else if (sl && /-g$/.test(s.id)) s.draw = half(0).map(([n]) => [n, s.full ? 'knit 2 together, knit 2 together, knit 2 together, knit 2 together, knit 1, '.repeat(2).slice(0, -2) : 'knit 2 together, knit 2 together, knit 3, '.repeat(2).slice(0, -2)]);
  }
}
// ---------- time left. work = seconds a step takes a calm beginner; pace = how this knitter compares, learned from the row taps
function work(s) {
  const id = s.id, st = 5;
  if (s.kind !== 'row') return 60 * ({ p1: 5, f1: 20, f2: 20, f3: 10 }[id] || (s.kind === 'try' ? 5 : 2));
  if (id === 'n1') return s.end * 12;
  if (id === 'n3') return 48 * 12;
  if (id === 'h99') return 76 * 12;
  if (/-x$/.test(id)) return 20 * 12;
  const n = s.end || 76, add = +((s.short || '').match(/add (\d+)/) || [0, 0])[1];
  const each = /^knit 1, purl 1/.test(s.short || '') ? 1.4 : /^purl/.test(s.short || '') ? 1.2 : 1;
  return n * st * each + add * 10 + 15 + (/^s\d-|^k|^n/.test(id) ? 25 : 0) + ({ y1: 40, y6: 90, b22: 480 }[id] || (/-22$/.test(id) ? 300 : 0));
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
if (typeof module !== 'undefined') module.exports = { work, pace, learn, left, span, build, DEF, YARN, PARTS, HEMS, V, settle, NECK };
