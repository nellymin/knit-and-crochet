// How far Nelly is. The front page, the project page and the instructions read this one file; the two README files have the round in words.
// at: what was finished last, in words. step: that round in the pattern: y25 for the top, b27 for the body, h3 for the hem, s1-30 or s2-30 for the sleeves.
// photo: a picture of the knitting, saved in photos/, such as 'now.jpg'. Leave it empty and no picture shows. next: one sentence for the project page.
const PROGRESS = {
  date: '2027-01-02',
  at: 'round 50 of the second sleeve',
  step: 's2-50',
  next: 'The first sleeve has 18 rounds of blue, the second 17. Next come the cuffs, the hem and the neck.',
  photo: 'sleeves-front.jpg',
  photoAlt: 'The sweater tried on with both sleeves, before the cuffs, the hem and the neck'
};
PROGRESS.day = new Date(PROGRESS.date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
