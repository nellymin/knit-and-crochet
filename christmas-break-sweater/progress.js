// How far Nelly is. The front page, the project page and the instructions read this one file; the two README files have the round in words.
// round: the last one that is finished. step: that round in the pattern: y25 for the top, b27 for the body, h3 for the hem, s1-30 or s2-30 for the sleeves.
// photo: a picture of the knitting, saved in photos/, such as 'now.jpg'. Leave it empty and no picture shows. next: one sentence for the project page.
const PROGRESS = {
  date: '2026-12-27',
  round: 50,
  step: 'b50',
  next: 'The body is long enough to wait on yarn. Next come both sleeves, then all the ribbing and the neck.',
  photo: 'round-50-front.jpg',
  photoAlt: 'The sweater tried on after round 50, from the front, beige at the top and blue at the bottom'
};
PROGRESS.day = new Date(PROGRESS.date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
