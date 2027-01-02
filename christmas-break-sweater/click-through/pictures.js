// The how-to drawings. All of them use the same few pieces: yarn with an ink outline, a white needle, one size of heading, one size of note.
const PIC = (() => {
  const INK = '#242424', SOFT = '#5C5C5C', BLUE = '#56669E', BEIGE = '#BCAB98', RED = '#A8402B', W = 60;
  const f = n => +n.toFixed(1);
  const line = (d, c = INK, w = 2.5, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${x}/>`;
  const shape = (d, c = '#fff') => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;
  const yarn = (d, c, w = 17, cap = '') => line(d, INK, w + 5, cap) + line(d, c, w, cap);
  const text = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.small ? 28 : 32}" font-weight="${o.small ? 400 : 600}" fill="${o.c || (o.small ? SOFT : INK)}" text-anchor="${o.a || 'middle'}">${s}</text>`;
  const badge = (x, y, n) => `<circle cx="${x}" cy="${y}" r="24" fill="${BLUE}" stroke="#fff" stroke-width="4"/><text x="${x}" y="${y + 10}" font-size="28" font-weight="600" fill="#fff" text-anchor="middle">${n}</text>`;
  const step = (y, n, head, note) => badge(34, y, n) + text(76, y + 11, head, { a: 'start' }) + text(76, y + 50, note, { a: 'start', small: 1 });
  const arrow = (x, y, up, len = 40) => { const s = up ? 1 : -1; return line(`M${x} ${y + s * len}V${y + s * 4}M${x - 11} ${y + s * 16}L${x} ${y + s * 3}L${x + 11} ${y + s * 16}`, BLUE, 4); };
  const needle = (a, b, y) => { const s = Math.sign(b - a); return shape(`M${a} ${y - 11}H${b - s * 42}L${b} ${y}L${b - s * 42} ${y + 11}H${a}Z`); }; // from a to its tip at b
  const loop = (x, y, c) => yarn(`M${x - 12} ${y + 40}C${x - 30} ${y} ${x - 18} ${y - 34} ${x} ${y - 34}S${x + 30} ${y} ${x + 12} ${y + 40}`, c);
  const vee = (x, y, c) => yarn(`M${f(x - 21)} ${y - 18}Q${f(x - 18)} ${y + 15} ${f(x - 3)} ${y + 32}`, c) + yarn(`M${f(x + 21)} ${y - 18}Q${f(x + 18)} ${y + 15} ${f(x + 3)} ${y + 32}`, c);
  const bump = (x, y, c) => yarn(`M${f(x - 24)} ${y + 15}Q${x} ${y - 21} ${f(x + 24)} ${y + 15}`, c);
  const held = (xs, y, c) => xs.map(x => vee(x, y + 62, c)).join('') + xs.map(x => loop(x, y, c)).join('');
  const ring = (x, y) => `<ellipse cx="${x}" cy="${y + 6}" rx="9" ry="42" fill="none" stroke="${INK}" stroke-width="11"/><ellipse cx="${x}" cy="${y + 6}" rx="9" ry="42" fill="none" stroke="#fff" stroke-width="6"/>`;
  const run = (x, n) => Array.from({ length: n }, (_, i) => x + i * W);
  const BODY = 'M467 272Q467 272 472 278Q476 284 483 289Q489 293 496 296Q502 300 508 303Q515 306 522 309Q528 312 534 314Q541 317 548 319Q554 322 560 324Q567 326 574 328Q580 330 587 332Q593 334 600 337Q606 340 612 344Q619 349 625 354Q632 360 638 367Q644 373 648 380Q653 386 655 393Q658 399 659 406Q661 412 661 418Q662 425 663 432Q663 438 664 444Q665 451 665 458Q666 464 667 470Q668 477 669 484Q671 490 672 496Q673 503 674 510Q675 516 676 522Q676 529 677 536Q677 542 677 548Q677 555 678 562Q678 568 678 574Q678 581 679 588Q679 594 680 600Q681 607 683 614Q685 620 687 627Q689 633 691 640Q693 646 695 652Q697 659 699 666Q701 672 702 678Q704 685 705 692Q706 698 706 704Q707 711 707 718Q707 724 708 730Q708 737 708 744Q708 750 708 756Q708 763 709 770Q709 776 710 782Q711 789 712 796Q713 802 715 808Q717 815 720 822Q722 828 724 834Q725 841 726 848Q726 854 725 860Q724 867 722 873Q719 880 715 885Q710 889 704 886Q699 882 696 875Q692 869 690 862Q688 856 687 850Q686 843 686 836Q686 830 686 824Q686 817 686 810Q686 804 685 798Q684 791 682 785Q681 778 679 772Q677 765 674 758Q672 752 670 746Q668 739 666 732Q664 726 661 720Q659 713 657 706Q655 700 653 694Q651 687 649 680Q647 674 645 668Q643 661 641 655Q640 648 637 642Q635 635 633 628Q631 622 628 616Q626 609 624 603Q622 596 620 590Q618 583 615 576Q613 570 610 564Q608 557 605 550Q603 544 600 538Q598 531 596 524Q593 518 591 512Q589 505 586 500Q583 495 580 499Q578 503 577 510Q576 516 575 522Q574 529 572 536Q571 542 569 548Q567 555 566 562Q564 568 562 574Q560 581 559 588Q557 594 555 600Q554 607 552 614Q551 620 550 627Q548 633 547 640Q546 646 546 652Q545 659 545 666Q544 672 545 678Q545 685 546 692Q546 698 547 704Q548 711 549 718Q550 724 552 730Q553 737 554 744Q556 750 557 756Q558 763 560 770Q561 776 562 782Q564 789 565 796Q566 802 567 808Q568 815 569 822Q569 828 570 834Q570 841 571 848Q571 854 571 860Q572 867 572 874Q572 880 572 886Q572 893 572 900Q572 906 572 912Q571 919 571 926Q571 932 570 938M438 947Q438 947 437 940Q436 934 436 928Q435 921 433 916Q431 911 428 915Q426 919 425 926Q424 932 423 938M290 947Q290 947 290 940Q289 934 289 928Q289 921 289 915Q288 908 288 902Q288 895 288 889Q288 882 288 876Q288 869 289 862Q289 856 289 850Q290 843 290 836Q291 830 291 824Q292 817 293 810Q294 804 295 798Q296 791 297 785Q298 778 300 772Q301 765 303 758Q304 752 305 746Q307 739 308 732Q309 726 311 720Q312 713 313 706Q314 700 314 694Q315 687 315 680Q316 674 315 668Q315 661 315 655Q314 648 313 642Q312 635 311 628Q310 622 308 616Q307 609 305 603Q304 596 302 590Q300 583 298 576Q297 570 295 564Q293 557 291 550Q290 544 288 538Q287 531 286 524Q285 518 284 512Q283 505 281 500Q279 494 276 498Q273 501 270 508Q268 514 266 520Q264 527 261 534Q259 540 257 546Q254 553 252 560Q249 566 246 572Q244 579 242 586Q239 592 237 598Q235 605 233 612Q231 618 229 624Q227 631 224 638Q222 644 220 650Q218 657 217 664Q215 670 213 676Q211 683 209 690Q207 696 204 703Q202 709 200 716Q198 722 196 728Q193 735 191 742Q189 748 187 754Q185 761 183 768Q181 774 179 780Q177 787 176 794Q175 800 174 807Q174 813 174 820Q174 826 174 833Q174 839 173 846Q173 852 171 859Q169 865 166 871Q163 878 159 883Q154 889 148 886Q143 884 140 877Q137 871 136 864Q134 858 134 852Q134 845 136 838Q137 832 139 826Q141 819 143 813Q146 806 147 800Q149 793 150 786Q151 780 151 774Q151 767 152 760Q152 754 152 748Q152 741 152 734Q153 728 153 722Q153 715 154 708Q154 702 155 696Q156 689 157 683Q158 676 160 670Q162 663 164 656Q166 650 168 644Q170 637 172 630Q175 624 176 618Q178 611 179 604Q180 598 181 592Q182 585 182 578Q182 572 182 566Q183 559 183 552Q184 546 184 540Q183 533 184 527Q185 520 186 514Q187 507 188 500Q189 494 190 488Q191 481 192 475Q193 468 194 462Q195 455 196 449Q196 442 197 436Q197 429 198 422Q199 416 200 410Q201 403 203 396Q205 390 209 384Q213 377 219 371Q224 364 231 358Q237 352 244 347Q250 343 256 339Q263 336 270 333Q276 331 282 329Q289 327 296 325Q302 323 308 321Q315 319 322 316Q328 314 335 311Q341 308 348 305Q354 302 360 298Q367 295 373 292Q380 288 385 282';

  const draw = {
    caston: () => [170, line('M112 118H688', INK, 22) + line('M112 118H688', BEIGE, 17) + needle(40, 760, 70) + run(130, 10).map(x => loop(x, 70, BEIGE)).join('')],
    bindoff: () => {
      const xs = run(130, 10), shut = xs.slice(0, 6), open = xs.slice(6);
      let o = [2, 1, 0].map(r => xs.map(x => vee(x, 172 + r * 48, BEIGE)).join('')).join('') + needle(800, 440, 110) + open.map(x => loop(x, 110, BEIGE)).join('');
      o += shut.map(x => yarn(`M${x - 28} 150Q${x} 108 ${x + 30} 150`, BLUE)).join('');
      return [320, o + text(280, 60, 'closed edge', { c: BLUE }) + arrow(280, 112, false, 34) + text(580, 40, 'still open')];
    },
    make1: () => {
      const L = [40, 100, 160], R = [640, 700, 760], N = y => needle(0, 400, y), M = y => needle(800, 560, y);
      const front = y => `M325 ${y - 34}C385 ${y - 34} 372 ${y + 64} 450 ${y + 68}S570 ${y + 66} 622 ${y + 64}`, rear = y => `M178 ${y + 64}C262 ${y + 74} 262 ${y - 34} 327 ${y - 34}`, B = 'stroke-linecap="butt"';
      const top = (x, y, c) => line(`M${x - 4} ${y}h8`, c, 17, B); // covers the seam where the two halves meet
      const up = (y, c, behind) => (behind ? yarn(rear(y), c, 17, B) : yarn(front(y), c, 17, B)) + N(y) + M(y) + (behind ? yarn(front(y), c, 17, B) : yarn(rear(y), c, 17, B)) + top(326, y - 34, c) + held(L, y, BEIGE) + held(R, y, BEIGE);
      const half = y => arrow(262, y + 38, true, 66) + text(262, y + 142, 'knit this half', { c: BLUE });
      let o = text(0, 34, 'Find the strand between the needles', { a: 'start' }) + text(0, 74, 'It runs from the last stitch to the next one.', { a: 'start', small: 1 });
      o += yarn('M178 224Q400 246 622 224', BEIGE) + needle(0, 240, 160) + needle(800, 560, 160) + held(L, 160, BEIGE) + held(R, 160, BEIGE) + arrow(400, 212, false, 70);
      o += text(0, 344, 'L: make one left', { a: 'start' }) + text(0, 384, 'Lift it from front to back. Knit the half behind the needle.', { a: 'start', small: 1 }) + up(470, BLUE, true) + half(470);
      o += text(0, 694, 'R: make one right', { a: 'start' }) + text(0, 734, 'Lift it from back to front. Knit the half in front.', { a: 'start', small: 1 }) + up(820, RED, false) + half(820);
      // the loop that is left after knitting each half: crossed at the bottom, or open
      const y = 1236, C = 'stroke-linecap="butt"', X = [190, 610], end = x => needle(x - 150, x + 150, y);
      const tip = x => yarn(`M${x} ${y + 112}h.1`, BEIGE), legs = (x, d1, d2) => tip(x - 170) + tip(x + 170) + yarn(d1, BEIGE, 17, C) + end(x) + yarn(d2, BEIGE, 17, C) + top(x, y - 62, BEIGE), [a, b] = X;
      o += text(0, 1044, 'The strand has to twist', { a: 'start' }) + text(0, 1084, 'It is always the left half, and it feels tight.', { a: 'start', small: 1 });
      o += legs(a, `M${a - 170} ${y + 112}C${a - 60} ${y + 112} ${a + 50} ${y + 70} ${a + 50} ${y}C${a + 50} ${y - 36} ${a + 28} ${y - 62} ${a - 1} ${y - 62}`, `M${a + 1} ${y - 62}C${a - 28} ${y - 62} ${a - 50} ${y - 36} ${a - 50} ${y}C${a - 50} ${y + 70} ${a + 60} ${y + 112} ${a + 170} ${y + 112}`);
      o += legs(b, `M${b + 170} ${y + 112}H${b + 66}C${b + 16} ${y + 112} ${b + 50} ${y + 40} ${b + 50} ${y}C${b + 50} ${y - 36} ${b + 28} ${y - 62} ${b - 1} ${y - 62}`, `M${b + 1} ${y - 62}C${b - 28} ${y - 62} ${b - 50} ${y - 36} ${b - 50} ${y}C${b - 50} ${y + 40} ${b - 16} ${y + 112} ${b - 66} ${y + 112}H${b - 170}`);
      o += text(a, y + 172, 'Twisted') + text(a, y + 210, 'crossed, so it closes', { small: 1 }) + text(b, y + 172, 'Not twisted') + text(b, y + 210, 'open, so it leaves a hole', { small: 1 });
      return [1460, o];
    },
    lace: () => {
      const L = [70, 130, 190, 250], R = [550, 610, 670, 730], rows = [0, 1, 2, 3, 4, 5, 6];
      const part = (y, near, hole) => { // near = how far the two sides moved together, hole = half the width of a hole
        const l = near, r = -near, at = k => y + k * 48; let o = rows.map(k => L.map(x => bump(x + l, at(k), BEIGE)).join('') + R.map(x => bump(x + r, at(k), BEIGE)).join('')).join('');
        for (const k of [1, 3, 5]) o += `<ellipse cx="400" cy="${at(k) + 18}" rx="${hole}" ry="${hole * 1.05}" fill="${INK}"/>`;
        const P = [5, 3, 1].flatMap(k => [[250 + l, at(k + 1) + 2], [550 + r, at(k) + 2]]);
        o += yarn(`M${160 + l} ${y + 350}Q${200 + l} ${at(6) + 14} ${P.map(p => p.join(' ')).join('L')}Q${610 + r} ${y + 20} ${640 + r} ${y - 34}`, BLUE, 8, 'stroke-linejoin="round"');
        return o + [5, 3, 1].map(k => bump(250 + l, at(k + 1), BEIGE) + bump(550 + r, at(k), BEIGE)).join('');
      };
      let o = step(28, 1, 'Under a left bump, then a right bump', 'Start at the lowest hole. This is the inside.') + part(136, 60, 26);
      o += step(560, 2, 'Pull gently, every 2 or 3 holes', 'Until they look like the stitches around them.') + part(668, 104, 7);
      return [1030, o];
    },
    thumb: () => {
      const back = y => yarn(`M128 ${y + 92}C130 ${y + 128} 222 ${y + 132} 262 ${y + 112}C300 ${y + 92} 308 ${y + 40} 326 ${y - 4}`, BEIGE);
      const thumb = y => shape(`M150 ${y + 230}V${y + 40}C150 ${y - 16} 232 ${y - 16} 232 ${y + 40}V${y + 230}`) + line(`M170 ${y + 44}V${y + 30}C170 ${y + 4} 212 ${y + 4} 212 ${y + 30}V${y + 44}Q191 ${y + 54} 170 ${y + 44}`);
      const S = [590, 650, 710, 770], small = { small: 1 };
      let o = step(28, 1, 'Wrap the yarn once round your thumb', 'Across the front, round behind, and back.'), y = 130;
      o += back(y) + thumb(y) + yarn(`M574 ${y + 124}C440 ${y + 128} 320 ${y + 72} 180 ${y + 68}C142 ${y + 66} 124 ${y + 74} 128 ${y + 94}`, BEIGE) + needle(800, 500, y + 60) + held(S, y + 60, BEIGE) + text(350, y + 16, 'to the ball', { small: 1, a: 'start' });
      o += step(430, 2, 'Slide the needle into the loop', 'From below, up along the front of your thumb.'); y = 530;
      o += back(y) + thumb(y) + `<g transform="translate(186 ${y + 6}) rotate(58)">${needle(330, 0, 0)}</g>` + yarn(`M800 ${y + 176}C600 ${y + 172} 330 ${y + 72} 180 ${y + 68}C142 ${y + 66} 124 ${y + 74} 128 ${y + 94}`, BEIGE) + text(350, y + 16, 'to the ball', { small: 1, a: 'start' });
      o += step(880, 3, 'Take your thumb out, pull gently', 'One new loop, crossed at the bottom.'); y = 1000;
      o += needle(800, 400, y + 20) + held(S, y + 20, BEIGE) + yarn(`M572 ${y + 88}C516 ${y + 92} 470 ${y + 62} 474 ${y + 12}C480 ${y - 26} 548 ${y - 26} 546 ${y + 14}C540 ${y + 78} 420 ${y + 98} 210 ${y + 98}`, BEIGE);
      return [1170, o + text(500, y + 150, 'T: new stitch') + text(200, y + 150, 'to the ball', small)];
    },
    marker: () => {
      const bar = (a, b, y) => yarn(`M${a} ${y + 66}Q${(a + b) / 2} ${y + 78} ${b} ${y + 66}`, BEIGE, 10);
      let y = 170, o = step(28, 1, '1 stitch before the marker', 'Stop there and make one right.');
      o += bar(206, 520, y) + needle(0, 320, y) + needle(800, 440, y) + held([40, 100, 190], y, BEIGE) + ring(145, y) + held([580, 640, 700, 760], y, BEIGE) + loop(520, y, RED) + text(145, y + 142, 'marker', { small: 1 }) + text(520, y + 142, 'make one right', { c: RED });
      o += step(400, 2, 'Knit 1, slide the marker, knit 1', 'The marker is not a stitch.'); y = 542;
      o += bar(56, 306, y) + needle(0, 150, y) + needle(800, 250, y) + held([40], y, BEIGE) + held([330, 420, 540, 600, 660, 720, 780], y, BEIGE) + ring(375, y) + loop(480, y, RED) + text(375, y + 142, 'marker', { small: 1 });
      o += step(772, 3, 'Make one left', 'Then knit on to the next marker.'); y = 914;
      o += bar(56, 270, y) + needle(0, 150, y) + needle(800, 190, y) + held([40], y, BEIGE) + held([330, 420, 540, 600, 660, 720, 780], y, BEIGE) + ring(375, y) + loop(270, y, BLUE) + loop(480, y, RED);
      o += line(`M304 ${y + 112}v10H446v-10`) + text(200, y + 156, 'make one left', { c: BLUE }) + text(400, y + 206, '2 plain stitches: the raglan line');
      return [1130, o];
    },
    join: Z => {
      const part = (y, shut) => shape(`M110 ${y}H690L606 ${y + 116}H194Z`, BEIGE) + ['', 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 800 0)"' : ''}>` + shape(`M110 ${y}L194 ${y + 116}V${y + 280}L110 ${y + 400}Z`, BEIGE) + shape(`M110 ${y + 400}L194 ${y + 280}Q262 ${y + 290} 294 ${y + 400}Z`, BEIGE) + '</g>').join('') + text(400, y + 68, 'back') + text(400, y + 205, 'neck', { small: 1 }) + text(210, y + 368, 'front') + text(590, y + 368, 'front');
      let o = part(4) + text(400, 452, 'After row 5: the front is open') + arrow(400, 518, false, 40) + part(536);
      const n = 8; for (let i = 0; i < n; i++) o += yarn(`M${302 + i * 25} 936q12 -38 24 0`, BLUE, 9);
      return [1078, o + text(400, 986, `Row 6: ${Z.gap} new stitches close it`, { c: BLUE }) + text(400, 1028, 'Seen from above. The sleeves are at the sides.', { small: 1 }) + text(400, 1066, 'The ring becomes the neck.', { small: 1 })];
    },
    split: Z => {
      let o = shape('M312 96C250 128 120 150 46 224L170 330H630L754 224C680 150 550 128 488 96C470 196 330 196 312 96Z', BEIGE) + shape('M312 96Q400 70 488 96Q400 126 312 96Z') + line('M312 96C290 180 220 270 170 330M488 96C510 180 580 270 630 330');
      o += yarn('M46 224L160 322', '#fff', 10) + yarn('M754 224L640 322', '#fff', 10) + needle(190, 640, 338);
      for (const x of [170, 630]) o += `<circle cx="${x}" cy="336" r="20" fill="none" stroke="${BLUE}" stroke-width="5"/>`;
      for (const x of [110, 690]) o += text(x, 32, Z.s + ' stitches') + text(x, 70, 'on scrap yarn', { small: 1 }) + text(x, 406, Z.u + ' new', { c: BLUE }) + text(x, 444, 'stitches', { small: 1 });
      return [456, o + text(400, 406, `${Z.b} back + ${Z.b} front`) + text(400, 444, `${Z.b} + ${Z.u} + ${Z.b} + ${Z.u} = ${Z.body}`, { small: 1 })];
    },
    neck: Z => {
      let o = shape('M80 470V210C80 40 720 40 720 210V470Z', BEIGE), n = 40;
      for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, x = 400 + 212 * Math.cos(a), y = 268 + 128 * Math.sin(a); o += `<circle cx="${f(x)}" cy="${f(y)}" r="7" fill="${BLUE}" stroke="#fff" stroke-width="2.5"/>`; }
      return [476, `${o}<ellipse cx="400" cy="268" rx="192" ry="108" fill="#fff" stroke="${INK}" stroke-width="2.5"/>` + text(400, 120, 'back') + text(400, 442, 'front') + text(400, 264, Z.flat + ' loops', { c: BLUE }) + text(400, 304, 'all the way round', { small: 1 })];
    },
    neckrib: Z => {
      let o = shape('M80 490V210C80 30 720 30 720 210V490Z', BEIGE) + `<ellipse cx="400" cy="274" rx="222" ry="136" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`, n = 44;
      for (let i = 0; i < n; i += 2) { const a = i / n * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); o += yarn(`M${f(400 + 218 * c)} ${f(274 + 132 * s)}L${f(400 + 176 * c)} ${f(274 + 96 * s)}`, BEIGE, 11); }
      return [496, o + text(400, 116, 'back') + text(400, 464, 'front') + text(400, 270, Z.rib + ' loops', { c: BLUE }) + text(400, 310, '3 rounds of rib', { small: 1 })];
    },
    rib: () => {
      let o = ''; const a = [90, 150, 210, 270], b = [530, 590, 650, 710];
      for (let r = 2; r >= 0; r--) o += a.map(x => vee(x, 38 + r * 48, BEIGE)).join('');
      for (let r = 0; r < 3; r++) o += b.map(x => bump(x, 46 + r * 48, BEIGE)).join('');
      o += text(180, 218, 'Knit stitch') + text(180, 256, 'looks like a V', { small: 1 }) + text(620, 218, 'Purl stitch') + text(620, 256, 'looks like a bump', { small: 1 });
      const c = run(220, 7);
      for (let r = 3; r >= 0; r--) o += c.map((x, i) => i % 2 ? bump(x, 328 + r * 48, BLUE) : '').join('') + c.map((x, i) => i % 2 ? '' : vee(x, 318 + r * 48, BLUE)).join('');
      return [610, o + text(400, 560, 'Rib: knit 1, purl 1') + text(400, 598, 'The columns stay in line.', { small: 1 })];
    },
    magic: (Z, n, c = BLUE) => {
      const xs = run(190, 8), cable = d => line(d, INK, 13) + line(d, '#fff', 8);
      let o = cable('M170 130C40 130 20 330 150 330') + cable('M620 130C800 110 810 340 770 424');
      o += [1, 0].map(r => xs.map(x => bump(x, 196 + r * 44, c)).join('')).join('') + cable('M168 130H640') + xs.map(x => loop(x, 130, c)).join('');
      o += `<path d="M150 262H650V300H150Z" fill="#fff"/>` + needle(130, 690, 330) + [1, 0].map(r => xs.map(x => vee(x, 392 + r * 48, c)).join('')).join('') + xs.map(x => loop(x, 330, c)).join('');
      o += `<g transform="translate(742 436) rotate(-14)">${needle(34, -72, 0)}</g>`;
      return [610, text(400, 36, 'Back stitches rest on the cable') + o + text(400, 560, 'Front stitches: knit these now', { c: BLUE }) + text(400, 598, 'Knit them with the free tip on the right.', { small: 1 })];
    },
    balls: () => {
      const pair = (x, y, head, note, a, b) => text(x, y, head) + text(x, y + 38, note, { small: 1 }) + ball(x - 58, y + 100, ...a) + ball(x + 58, y + 100, ...b) + text(x, y + 111, '+');
      return [590, pair(210, 34, 'Beige', 'top, sleeve starts, neck', ['s', 2], ['s', 3]) + pair(590, 34, 'Mixed', 'body and sleeves', ['b', 3], ['s', 1]) + pair(400, 234, 'Blue', 'body and hem', ['b', 1], ['b', 2]) + pair(210, 434, 'Blue', 'first sleeve', ['b', 3], ['b', 1]) + pair(590, 434, 'Blue', 'second sleeve', ['b', 3], ['b', 2])];
    },
    measure: () => {
      const w = 9, tape = (d, k = w) => line(d, '#fff', k + 7) + line(d, BLUE, k), behind = d => line(d, BLUE, 5, 'stroke-dasharray="3 13"'), end = (x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="${BLUE}" stroke="#fff" stroke-width="4"/>`;
      let o = `<clipPath id="cut"><path d="M0 0H800V456H0Z"/></clipPath><g clip-path="url(#cut)"><g transform="translate(-52 -178) scale(.72)">${line(BODY, INK, 3.5)}`;
      o += behind('M197 420C230 388 632 388 665 420') + behind('M180 540C200 528 245 528 263 540') + behind('M262 343C240 372 238 440 280 484');
      o += tape('M195 425C230 465 632 465 667 425') + tape('M179 545C195 562 250 562 265 545') + tape('M262 343C306 360 312 440 280 484') + tape('M430 293C470 310 520 322 570 345C625 370 636 400 642 470C648 560 645 590 665 650C680 700 690 745 696 790') + end(430, 293) + end(696, 790) + tape('M382 300V850') + end(382, 300) + end(382, 850) + '</g></g>';
      const at = (x, y, n) => badge(f(x * .72 - 52), f(y * .72 - 178), n);
      o += at(500, 455, 1) + at(136, 552, 2) + at(258, 330, 3) + at(645, 600, 4) + at(382, 700, 5);
      const tor = 'M172 0C176 50 172 78 140 104C96 138 70 180 66 250C62 330 92 420 98 500C100 540 96 570 90 600M314 600C310 575 317 550 318 530C322 470 366 400 360 326C354 250 312 190 290 140C274 104 272 60 280 0', arm = 'M190 600C178 560 150 500 138 410C126 340 112 290 114 226C116 164 150 118 206 118C262 118 296 164 298 226C300 300 286 360 280 420C278 480 284 540 290 600';
      o += `<g transform="translate(528 44) scale(.6)">${line(tor, INK, 4.2)}${line(arm, INK, 4.2)}${behind('M124 300C150 342 262 342 292 300')}${tape('M124 300C92 220 124 108 206 104C290 108 322 220 292 300', 11)}</g>` + badge(652, 106, 3) + text(652, 448, 'from the side', { small: 1 });
      return [460, o];
    },
    gap: () => {
      const s = 1.43, X = x => (x - 150) * s, edge = t => [(1 - t) ** 3 * 186 + 3 * t * (1 - t) ** 2 * 290 + 3 * t * t * (1 - t) * 570 + t ** 3 * 674, (1 - t) ** 3 * 436 + 3 * t * (1 - t) ** 2 * 468 + 3 * t * t * (1 - t) * 468 + t ** 3 * 436];
      let l = ''; for (let i = 0; i < 40; i++) { const [x, y] = edge((i + .5) / 40); l += `M${f(x - 4)} ${f(y - 1)}c-1 12 9 12 8 0`; }
      let o = `<svg x="0" y="0" width="800" height="430" viewBox="150 252 560 301"><g>${line(BODY, INK, 1.8)}${line(l, INK, 1.8)}` + `<path d="M381 284C300 330 262 322 226 352C196 378 188 408 186 436C290 468 570 468 674 436C672 408 664 378 634 352C598 322 560 330 479 284C470 312 390 312 381 284Z" fill="${BEIGE}" stroke="${INK}" stroke-width="1.8"/>` + line('M388 300C340 350 300 400 283 456M472 300C520 350 560 400 577 456', INK, 1.8) + '</g></svg>';
      o += line('M190 339H290', SOFT, 2.5, 'stroke-dasharray="3 9"') + text(180, 348, 'armpit', { small: 1, a: 'end' }) + line('M258 296V362', '#fff', 15) + line('M258 296V362M236 362H280', BLUE, 8) + `<circle cx="258" cy="294" r="10" fill="${BLUE}" stroke="#fff" stroke-width="4"/>`;
      return [500, `<g>${o}</g><path d="M0 400H800V500H0Z" fill="#fff"/>` + text(400, 446, 'From the edge of the knitting') + text(400, 486, 'to 2 cm below the armpit')];
    }
  };
  draw.magicneck = (Z, n) => draw.magic(Z, n, BEIGE);
  const ball = (x, y, k, n, r = 40) => { const c = k === 's' ? BEIGE : BLUE; let o = `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="${f(r * .0625)}"/>`; for (const a of [-.5, 0, .5]) o += line(`M${f(x - r * .82)} ${f(y + a * r)}q${f(r * .82)} ${f(-r * .45)} ${f(r * 1.64)} 0`, INK, f(r * .05)); return o + (n ? `<circle cx="${x}" cy="${y}" r="${r * .5}" fill="#fff" stroke="${INK}" stroke-width="${f(r * .0625)}"/><text x="${x}" y="${f(y + r * .25)}" text-anchor="middle" font-size="${r * .7}" font-weight="600" fill="${INK}">${n}</text>` : ''); };
  // k = which drawing, C = the size and choices
  function make(k, C) {
    if (!draw[k]) return null;
    const Z = C.Z, n = k === 'magic' ? Z.arm / 2 : (C.neck === 'rib' ? Z.rib : Z.flat) / 2, [h, o] = draw[k](Z, n);
    return { h, svg: o };
  }
  return { make, ball, names: Object.keys(draw), INK, BLUE, BEIGE, RED };
})();
if (typeof module !== 'undefined') module.exports = { PIC };
