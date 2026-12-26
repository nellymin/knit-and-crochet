// How far Nelly is. The front page, the sweater page and the pattern all read this one file; the two README files have the round in words.
// round: the last one that is finished. step: that round in the pattern: y25 for the top, b27 for the body, h3 for the hem, s1-30 or s2-30 for the sleeves.
// photo: a picture of the knitting lying flat, saved in photos/, such as 'now.jpg'. Leave it empty and no picture shows.
const PROGRESS = {
  date: '2026-12-26',
  round: 25,
  step: 'y25',
  stitches: 140,
  soFar: 'The top, all in beige.',
  next: 'Trying it on, to see how many more rounds it needs before the sleeves come off.',
  photo: '',
  photoAlt: 'The sweater so far, lying flat'
};
PROGRESS.day = new Date(PROGRESS.date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
