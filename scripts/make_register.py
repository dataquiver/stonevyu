"""Writes scripts/assets.json, the single source of truth for every photograph and clip.

Each row: id | page slug | photographer | camera (from the Pexels page) | output path | kind | where used
kind: photo  = graded, exported at several widths as AVIF + WebP
      stone  = close-up of a surface, colour left close to the original, WebP for WebGL
      seq    = video exported as a numbered WebP frame sequence
"""
import json
import pathlib

P = "https://www.pexels.com/photo/"
V = "https://www.pexels.com/video/"
ROWS = """
6769736|gray-and-white-marble|kaboompics (Karola G)|Canon EOS 5D Mark IV|hero/white-marble-gold-veins|stone|Hero slab
205342|brown-rectangular-table|Justin Hamilton|Canon EOS REBEL T3i|hero/dark-stone-lobby|photo|Hero backdrop
33685850|modern-luxury-interior-with-marble-accents|Essentia Media|Nikon D850|interiors/marble-floor-living-room|photo|From Stone to Masterpiece
7166637|marble-wall-bathroom-with-bathtub-and-sink|Max Vakhtbovych|Nikon D800|bathrooms/veined-marble-bath|photo|Collections: Natural Marble
18246434|luxury-hotel-foyer-with-marble-floor|edithub pro|Sony ILCE-7M3|interiors/gloss-tiled-hall|photo|Collections: Vitrified Tiles
39147393|abstract-pattern-of-blue-and-white-tiles|Jan van der Wolf|Nikon D750|tiles/glazed-ceramic-facade|photo|Collections: Ceramic Tiles
39259829|aerial-view-of-granite-quarry-with-stone-blocks|Sumant Sagar|not listed|quarries/granite-quarry-face|photo|Collections: Granite
7722168|narrow-modern-design-apartment|Max Vakhtbovych|Nikon D800|interiors/backlit-onyx-wall|photo|Collections: Onyx
8146211|modern-bathroom-with-double-vanity|Max Vakhtbovych|Nikon D810|bathrooms/large-format-slab-bathroom|photo|Collections: Porcelain Slabs
1819667|black-and-white-polka-dot-textile|Guilherme Rossi|Canon EOS 6D Mark II|tiles/hexagon-wall-lamplight|photo|Collections: Luxury Wall Tiles
3847496|white-surface|ready made|Fujifilm X100F|marble/white-marble-grey-veins|photo|Texture: Natural Marble
4705833|texture-of-light-marble-granite-tile|kaboompics (Karola G)|Canon EOS 5D Mark IV|tiles/warm-beige-stone-tile|photo|Texture: Vitrified Tiles
14579397|pattern-out-of-tiles|Chandler Vaughan|Canon EOS RP|tiles/ceramic-mosaic-pattern|photo|Texture: Ceramic Tiles
33962544|granite-texture-close-up-in-black-and-white|Patrick|Canon EOS R6 Mark II|marble/speckled-granite|photo|Texture: Granite
7718458|close-up-photo-of-marble-surface|Marina Leonova|Sony ILCE-7M3|marble/honey-banded-stone|photo|Texture: Onyx
4705933|white-and-black-abstract-painting|kaboompics (Karola G)|Canon EOS 5D Mark IV|marble/fine-veined-white|photo|Texture: Porcelain Slabs
37264178|illuminated-marble-panel-wall-design|Ariel Sebasthian|iPhone 11 Pro Max|tiles/lit-stone-wall-panels|photo|Texture: Luxury Wall Tiles
5623224|white-and-black-marble|Piyapong Sayduang|Panasonic DMC-GH4|marble/bold-grey-vein-white|stone|Marble experience: Bianco
9990273|gray-concrete-floor|Krakograff Textures|not listed|marble/violet-breccia|stone|Marble experience: Viola
6788338|close-up-shot-of-a-marble|Polina|Panasonic DMC-GX80|marble/black-white-gold-vein|stone|Marble experience: Nero
4709030|close-up-of-marble-texture|kaboompics (Karola G)|Canon EOS 5D Mark IV|marble/honey-onyx|stone|Marble experience: Miele
6634153|marble-in-close-up|kaboompics (Karola G)|Canon EOS 5D Mark IV|marble/grey-gold-fracture|stone|Marble experience: Grigio
4709013|close-up-of-a-marble-slab|kaboompics (Karola G)|Canon EOS 5D Mark IV|marble/white-black-river|stone|Marble experience: Fiume
6283968|spacious-living-room-with-minimalist-design-and-green-plants-in-contemporary-mansion|Max Vakhtbovych|Nikon D810|interiors/polished-floor-living-room|photo|Spaces: Living Room
36777559|modern-kitchen-with-marble-countertop-and-wooden-cabinets|Curtis Adams|Canon EOS R6|kitchens/walnut-marble-island|photo|Spaces: Kitchen
6315803|contemporary-bathroom-with-mirror-and-big-tub|Max Vakhtbovych|Nikon D810|bathrooms/bookmatched-stone-bathroom|photo|Spaces: Bathroom
16253098|ornamented-floor-in-hotel|Hongyue Stone-Jon Lee|Canon EOS 5DS R|projects/hotel-lobby-inlaid-floor|photo|Spaces: Commercial
4604566|gray-and-white-abstract-painting|cottonbro studio|Fujifilm X100F|marble/dark-slab-edges|photo|Why: Exceptional Quality
6568682|white-and-black-marble-tiles-in-hands|cottonbro studio|Fujifilm X-T4|tiles/two-samples-in-hand|photo|Why: Exclusive Collections
7490893|a-person-presenting-product-samples|RDNE Stock project|Canon EOS 5D Mark IV|tiles/stone-sample-board|photo|Why: Expert Consultation
5827062|interior-of-warehouse|Squarefeet Marble|Nikon D810|manufacturing/slab-warehouse|photo|Why: Trusted Delivery
34404964|natural-marble-wall-with-textured-patterns|Sergei Gussev|iPhone XS|quarries/striated-marble-wall|photo|Journey: Formation
30112375|industrial-granite-cutting-machine-in-factory|Deane Bayas|Fujifilm X-H2S|manufacturing/bridge-saw|photo|Journey: Cutting
29181494|construction-worker-laying-tile-in-renovation-project|Sergei Starostin|Canon EOS R3|manufacturing/tiler-setting-floor|photo|Journey: Installation
33685863|elegant-modern-interior-with-marble-facade|Essentia Media|Canon EOS R6 Mark II|projects/residence-stone-stair-hall|photo|Projects: Residence
13752348|exterior-of-a-modern-villa|Gustavo Galeano Maz|not listed|projects/villa-at-dusk|photo|Projects: Villa
19689235|hall-in-a-luxury-hotel|Anthony Rahayel|not listed|projects/hotel-geometric-floor|photo|Projects: Hotel
37969730|luxurious-hotel-lobby-with-marble-flooring|Suhasini Kakad|iPhone 13|projects/lobby-star-inlay|photo|Projects: Commercial
20451394|interior-design-of-living-room|Ansar Muhammad|Sony ILCE-7M3|projects/designer-living-room|photo|Projects: Designer interior
20326399|modern-design-of-kitchen|Jennifer Perez Flores|not listed|kitchens/black-marble-floor-kitchen|photo|Projects: Private kitchen
40080974|elegant-marble-wall-panels-in-showroom|Kosart Studio|Panasonic DMC-GX80|projects/showroom-tall-panels|photo|Closing call to action
"""

VIDEOS = [
    dict(id="38039551", page=V + "aerial-view-of-marble-quarry-with-stone-blocks-38039551/", by="K (@kelly)", camera="not listed",
         out="videos/quarry-aerial", kind="seq", use="Journey: Quarrying",
         src="https://videos.pexels.com/video-files/38039551/16144934_2560_1440_24fps.mp4", start=0.3, end=15.0, frames=60, width=1600),
    dict(id="36307944", page=V + "marble-quarry-worker-polishing-stone-slab-36307944/", by="ELLUJE", camera="not listed",
         out="videos/slab-washing", kind="seq", use="Journey: Finishing",
         src="https://videos.pexels.com/video-files/36307944/15397780_1080_1920_30fps.mp4", start=0.0, end=11.5, frames=48, width=900),
    dict(id="35761695", page=V + "bulldozer-moving-marble-blocks-in-quarry-35761695/", by="ELLUJE", camera="not listed",
         out="videos/block-to-truck", kind="seq", use="Journey: Transport",
         src="https://videos.pexels.com/video-files/35761695/15160802_1440_2560_60fps.mp4", start=15.2, end=21.0, frames=40, width=900),
]

assets = []
for row in ROWS.strip().splitlines():
    cells = row.split("|")
    id_, slug, by, camera, out, kind, use = cells
    assets.append(dict(id=id_, page=f"{P}{slug}-{id_}/", by=by, camera=camera, out=out, kind=kind, use=use,
                       src=f"https://images.pexels.com/photos/{id_}/pexels-photo-{id_}.jpeg"))
assets += VIDEOS
assert len({a["id"] for a in assets}) == len(assets), "an asset is used twice"
pathlib.Path(__file__).with_name("assets.json").write_text(json.dumps(assets, indent=1))
print(len(assets), "assets")

# The human-readable register that ships with the project.
lines = [
    "# Asset register",
    "",
    f"{len(assets)} assets: {sum(a['kind'] != 'seq' for a in assets)} photographs and {sum(a['kind'] == 'seq' for a in assets)} video clips. "
    "All are real photography or footage from Pexels; none is AI-generated by us.",
    "",
    "**License for every row:** [Pexels License](https://www.pexels.com/license/): free to use, including commercially, "
    "modification allowed, attribution not required. Each asset's own page was read on 25 December 2026, some of them as stored copies from the preceding weeks, and showed the label \"Free\".",
    "",
    "**Limits that still apply:** no implied endorsement by people or brands shown, no resale of unaltered copies, no use as a trademark, "
    "nobody shown in a bad light. The camera column is what the Pexels page lists.",
    "",
    "**Edits:** one shared colour grade, resizing and format conversion. The hero slab was also evened in exposure and denoised. "
    "The showroom photo was cropped to remove another maker's product label. No pattern, object or person was added.",
    "",
    "| File in `public/assets/` | Used in | Photographer | Camera | Source page | Original file |",
    "| --- | --- | --- | --- | --- | --- |",
]
lines += [f"| `{a['out']}` | {a['use']} | {a['by']} | {a['camera']} | [{a['id']}]({a['page']}) | [original]({a['src']}) |" for a in assets]
pathlib.Path(__file__).resolve().parent.parent.joinpath("ASSETS.md").write_text("\n".join(lines) + "\n")
