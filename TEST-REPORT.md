# Test report

Run on 25 December 2026 against the production build, in Chromium driven by Playwright. **167 of 167 checks passed.** Script: `tests/site.mjs`. Raw results: `test-output/results.json`.

| Screen | Size | Checks | Initial load |
| --- | --- | --- | --- |
| desktop | 1920 x 1080 | 38 of 38 | ready in 3.1 s, 0.84 MB transferred |
| laptop | 1366 x 768 | 38 of 38 | ready in 2.8 s, 0.84 MB transferred |
| tablet | 820 x 1180, touch | 37 of 37 | ready in 2.7 s, 0.30 MB transferred |
| mobile | 390 x 844, touch | 37 of 37 | ready in 2.5 s, 0.30 MB transferred |
| laptop, reduced motion | 1366 x 768 | 17 of 17 | ready in 0.4 s, 1.06 MB transferred |

Load times are from a local server on a machine without a graphics card, so read the megabytes, not the seconds.

## What is checked

- Eight sections, each stopped at eight points going down and again going up. The visible styles and active labels must match exactly in both directions.
- The stone-to-room and room-to-room WebGL scenes must show the same picture after scrolling away and back.
- Mouse wheel scrolling down and back (desktop and laptop).
- Navigation to every section, through the menu button on tablet and mobile.
- All three closing buttons, their forms, refusal of an empty form, Escape to close, the Explore dialog, the finish switch and the stone index.
- No horizontal overflow, no missing image, no console error, no failed request.
- With reduced motion: no canvas scenes, and all stones, rooms and steps still present.

## Found and fixed along the way

- The hero slab covered the menu on laptops and the headline on phones. It now stands clear of both.
- The stone turned from warm to cool white at the cut between the first two scenes. The two now match.
- The descender of "Grigio" was cut off by its mask.
- The hero image preload was ignored by the browser, so it did nothing.
- With reduced motion, three of the four "Why" photos never appeared.
- The room panel hid half of the photo on phones.
- An early version of the reverse-scroll check reported 20 mismatches. They were off-screen elements that the scenes skip on purpose, plus a comparison that was too strict about resolution, so the check now looks at what is visible.

## Not tested

- Real phones and tablets, Safari and Firefox. Tablet and mobile runs are Chromium with a touch screen and a small window.
- Frame rate on a real graphics card. The test machine draws WebGL in software, which says nothing useful about smoothness.
- Slow networks.
- Screen readers. Labels, focus order and contrast were considered in the build but not audited.
