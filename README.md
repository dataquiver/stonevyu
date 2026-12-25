# StoneVyu

A scroll-driven website for StoneVyu, a concept brand for luxury tiles, natural marble, granite and surface solutions. Every picture is a real photograph or real footage; [ASSETS.md](ASSETS.md) lists each source and its license.

## Run it

Needs Node.js 22 or newer.

```sh
npm install
npm run dev        # development server, http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serves dist/ at http://localhost:4173
```

`dist/` is a static site with relative paths. Upload it to any static host. It cannot be opened by double-clicking `index.html`, because browsers block modules and textures on `file://`.

Every push to `main` builds the site and puts it on GitHub Pages (`.github/workflows/pages.yml`).

## Test it

```sh
npx playwright install chromium
npm run build
npm test             # all screen sizes, a few minutes without a graphics card
npm test -- laptop   # one of: desktop, laptop, tablet, mobile, reduced
```

Results go to `test-output/`. Set `CHROMIUM_PATH` to use a browser you already have. The last run is described in [TEST-REPORT.md](TEST-REPORT.md).

## Change it

| To change | Edit |
| --- | --- |
| Copy, stones, colours per stone, which photo goes where | `src/content.ts` |
| Where enquiries go | `enquiryEmail` in `src/content.ts` (empty: the form writes the message out but sends nothing) |
| Brand colours, type sizes | `:root` in `src/styles/base.css` |
| Photos | Add a row in `scripts/make_register.py`, then `npm run assets` (Python 3 with Pillow and numpy, plus ffmpeg) |

`npm run assets` downloads the originals, applies the shared colour grade, writes AVIF and WebP in two sizes, cuts the film clips into frames, and rewrites `ASSETS.md`.

## How it is built

React 19, TypeScript and Vite; GSAP ScrollTrigger for scroll progress; Lenis for smooth wheel scrolling; Three.js for the three WebGL scenes; Lucide for interface icons; plain CSS.

```
src/
  content.ts        all copy and image choices
  sections/         one file per section, in page order
    Prologue            hero slab, then From Stone to Masterpiece (one shared canvas)
    Collections         horizontal gallery of seven collections
    MarbleExperience    six 3D slabs, draggable, polished or honed
    Spaces              four rooms, exchanged tile by tile in a shader
    WhyUs               four reasons with drawn icons and counters
    Journey             six steps from quarry to home, three of them scrubbed film
    Projects, FinalCta
  three/            WebGL: Stage (sizing, draw loop, quality), stone material, shaders
  components/       navigation, dialogs, pictures, frame sequences, footer
  lib/              scroll, device checks, asset paths, maths
scripts/            asset register and image pipeline
tests/site.mjs      browser test
```

Three ideas hold it together:

- **Scenes are pure functions of scroll progress.** `useScrollProgress` hands a section a number from 0 to 1 and the section sets its state from that number alone, so scrolling back retraces every step. Only the idle sway of the slabs, the hero dust and its passing glint use a clock.
- **Pinning is CSS `position: sticky`** in a tall section, with no layout changes from JavaScript while scrolling.
- **WebGL draws only when needed:** on screen, and moving or changed. Resolution steps down by itself when frames run slow.

Visitors who prefer reduced motion, or whose browser has no WebGL, get a still layout with the same content. Phones get smaller textures, fewer dust particles and half the film frames.

## Tools used for the build

See [TOOLS.md](TOOLS.md).
