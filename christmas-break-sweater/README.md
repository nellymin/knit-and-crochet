# Christmas Break Sweater

**[Knit it row by row](https://nellymin.github.io/knit-and-crochet/christmas-break-sweater/click-through/)** · [See it on the website](https://nellymin.github.io/knit-and-crochet/christmas-break-sweater/)

<img src="photos/yarn.jpg" width="380" alt="A beige and a blue ball of fluffy mohair yarn"> <img src="photos/swatch.jpg" width="380" alt="The swatch, from beige through a mix to blue">

A roomy raglan with a round neck, knitted in one piece from the neck down. It is beige at the top and blends into blue just under the arms.

- **[Written pattern](pattern.md)**: the first version, in one size, with the swatch. The click-through pattern has the newer, looser numbers.
- **[Click-through pattern](https://nellymin.github.io/knit-and-crochet/christmas-break-sweater/click-through/)**: one row at a time, in your own size. It starts with Nelly’s measurements; type yours over them and every stitch count changes. It remembers your row, and your numbers stay in your browser. To knit without internet, download [the file](click-through/index.html) and open it in a browser.
- **[The sweater in 3D](https://nellymin.github.io/knit-and-crochet/christmas-break-sweater/sweater-3d/)**: turn it and try different stripes and sleeves.
- **[Moodboard](https://nellymin.github.io/knit-and-crochet/christmas-break-sweater/moodboard/)**: the sweaters, videos and yarn behind it, with their makers.
- **[Designs](designs/)**: the 14 stripe ideas this one was chosen from, with [their rows](designs/rows.md).

**Status:** on the needles. The first version came out tight. The click-through pattern has a looser one, which has not been tried on yet.

## How it came about

### 1. The yarn

Three beige and three blue balls of Bellissima by Permin: 50 g and about 160 m each, 85% kid mohair, with a thin silver thread. Held double, that is 240 m of each colour. There was no way to buy more, so every plan had to fit in that.

### 2. Fourteen stripes

![Designs E to H](designs/designs-e-to-h.jpg)

The first idea was 15 mm needles and thick stripes. All 14 designs were drawn with the yarn they need. **E, soft ombré,** won. Its middle part holds one strand of each colour, so beige turns into blue without a hard line.

See also [designs 1 to 6](designs/designs-1-to-6.jpg) and [A to D](designs/designs-a-to-d.jpg).

### 3. The swatch

<img src="photos/swatch.jpg" width="420" alt="The swatch with a measuring tape">

15 mm looked as if it would be too see-through, so the swatch was knitted on 12 mm. It came out at about 7 stitches and 9 rows in 10 cm, looser than the 8.5 and 11 the plan had assumed. All the numbers were worked out again from there.

The beige end is narrower because the strands carried across the back were too short. The pattern now says how long to leave them.

### 4. The shape

![The parts of the sweater](pattern-pictures/sweater-parts.png)

The first shape had straight shoulders and a wide, flat neck. It became a raglan with a round neck, which slopes over the shoulders and has no seams there. Knitting from the neck down means you can try it on as you go, and make it longer or shorter at the end.

The colours change at the same round numbers on the body and the sleeves, so the bands line up when your arms hang down.

### 5. The blend

![Close-up drawing of the blend from beige to blue](designs/close-up-12mm-glitter.jpg)

The swatch had 6 mixed rows. The sweater has 5, because a taller mixed part started to look like a stripe of its own.

### 6. Will the yarn last?

One swatch row was undone and measured: 75 cm of doubled yarn for 14 stitches. From that, two small scripts do the sums. The first works out the shape and the stitch counts. The second is the final yarn plan, where blue 3 helps with the sleeves so that no ball runs out:

```
python3 calculations/raglan_calc.py
python3 calculations/ball_plan.py
```

About a third of the beige and a fifth of the blue should be left over.

### 7. The armpit

![Measure from the edge of the knitting down to 2 cm below the armpit](armpit-gap.png)

At round 21 the top was tight and only just reached the armpit. It had been planned without the loop from the armpit, up over the shoulder and back, which is about 47 cm. A deeper, looser version is on the needles now. If you have broad or muscular shoulders, measure that loop before you cast on, and try the top on before you set the sleeves aside.

## Running things yourself

Both pages are [live](https://nellymin.github.io/knit-and-crochet/christmas-break-sweater/click-through/) and need nothing installed. To run your own copy: the 3D sweater loads its files from the folder, so it needs a small web server:

```
cd sweater-3d
python3 -m http.server
```

Then open http://localhost:8000.

The click-through page is built from [`click-through/source`](click-through/source/). `python3 build.py` puts it together (it needs Pillow), and `node test.js` checks that the stitch counts add up for many sizes and every combination of choices. The size is worked out in `size.js`.

The photos show the real yarn and swatch. The other pictures are computer drawings.
