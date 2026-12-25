"""Downloads, grades and optimises every asset listed in assets.json into public/assets.

    python3 scripts/make_register.py && python3 scripts/build_assets.py [asset-id ...]

Needs Pillow (with AVIF), numpy and ffmpeg. Originals are cached in .media-cache.
"""
import json
import pathlib
import subprocess
import sys
import tempfile
import urllib.request
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / ".media-cache"
OUT = ROOT / "public" / "assets"
CHARCOAL = np.array([0x17, 0x15, 0x12]) / 255
IVORY = np.array([0xF4, 0xF0, 0xE9]) / 255


def grade_lut(size=33, saturation=0.84, warmth=1.0, contrast=0.22):
    """One house grade for every photograph: warm charcoal shadows, ivory
    highlights, calmer colour (blues and greens most of all), soft contrast."""
    axis = np.linspace(0, 1, size)
    b, g, r = np.meshgrid(axis, axis, axis, indexing="ij")
    rgb = np.stack([r, g, b], -1)
    luma = (rgb @ np.array([0.2126, 0.7152, 0.0722]))[..., None]
    cool = np.clip(np.maximum(rgb[..., 2:3], rgb[..., 1:2]) - rgb[..., 0:1], 0, 1)
    rgb = luma + (rgb - luma) * (saturation - 0.45 * cool)
    curve = rgb * rgb * (3 - 2 * rgb)
    rgb = rgb + (curve - rgb) * contrast
    shadow, light = (1 - luma) ** 3, luma**3
    rgb = rgb + warmth * (shadow * (CHARCOAL - CHARCOAL.mean()) * 1.2 + light * (IVORY - IVORY.max()) * 0.8)
    return ImageFilter.Color3DLUT(size, np.clip(rgb, 0, 1).reshape(-1).tolist())


GRADE = grade_lut()
# Hazy daylight footage needs more depth than the photographs.
FILM_GRADE = grade_lut(contrast=0.75, saturation=0.92)

# Crops as fractions. The showroom photo carries another maker's product label
# on its right-hand panel, which is cut away.
CROPS = {"40080974": (0, 0.12, 0.64, 1)}


def original(asset):
    suffix = ".mp4" if asset["kind"] == "seq" else ".jpg"
    path = CACHE / f"{asset['id']}{suffix}"
    if not path.exists():
        CACHE.mkdir(exist_ok=True)
        url = asset["src"] + ("" if suffix == ".mp4" else "?cs=srgb&fm=jpg&w=3200")
        request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        path.write_bytes(urllib.request.urlopen(request, timeout=120).read())
    return path


def load(asset):
    return ImageOps.exif_transpose(Image.open(original(asset))).convert("RGB")


def fit(image, width):
    if image.width <= width:
        return image
    return image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)


def white_balance(image, white=247):
    """Evens the exposure of the hero slab: divides out the soft light fall-off
    of the studio, then sets the pale ground to white. The veins keep their
    own warm colour. No pattern is painted or added."""
    small = image.resize((image.width // 16, image.height // 16), Image.BOX).filter(ImageFilter.GaussianBlur(26))
    light = np.asarray(small).astype("float32") * 1.13
    gain = np.clip(white / light, 1, 2.2)
    gain = Image.merge("RGB", [Image.fromarray(np.clip(gain[..., c] * 100, 0, 255).astype("uint8")) for c in range(3)])
    image = image.filter(ImageFilter.MedianFilter(3))
    gain = gain.resize(image.size, Image.BICUBIC)
    out = np.empty((image.height, image.width, 3), "uint8")
    for y in range(0, image.height, 400):
        box = (0, y, image.width, min(y + 400, image.height))
        x = np.asarray(image.crop(box)).astype("float32") * np.asarray(gain.crop(box)) / 100 / 255
        x = np.where(x > 0.86, 0.86 + 0.14 * (1 - np.exp(-(x - 0.86) / 0.14)), x) ** 1.12
        out[y : box[3]] = np.clip(x * 255, 0, 255)
    return Image.fromarray(out)


def photo(asset):
    image = load(asset).filter(GRADE)
    if asset["id"] in CROPS:
        left, top, right, bottom = CROPS[asset["id"]]
        image = image.crop((round(left * image.width), round(top * image.height), round(right * image.width), round(bottom * image.height)))
    small = asset["use"].startswith("Texture")
    landscape = image.width > image.height
    widths = [900] if small else [2400, 1200] if landscape else [1600, 800]
    target = OUT / asset["out"]
    for i, width in enumerate(widths):
        name = f"{target}-{'sm' if i else 'lg'}"
        sized = fit(image, width)
        sized.save(name + ".webp", quality=80, method=5)
        sized.save(name + ".avif", quality=62, speed=6)
    return image.size


def stone(asset):
    image = load(asset)
    if asset["use"] == "Hero slab":
        image = white_balance(image)
    for name, long_side in (("lg", 2400), ("sm", 1200)):
        scale = long_side / max(image.size)
        sized = image.resize((round(image.width * scale), round(image.height * scale)), Image.LANCZOS)
        sized.save(f"{OUT / asset['out']}-{name}.webp", quality=84, method=5)
    return image.size


def sequence(asset):
    folder = OUT / asset["out"]
    folder.mkdir(parents=True, exist_ok=True)
    for old in folder.glob("*.webp"):
        old.unlink()
    rate = asset["frames"] / (asset["end"] - asset["start"])
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(
            ["ffmpeg", "-v", "error", "-ss", str(asset["start"]), "-to", str(asset["end"]), "-i", str(original(asset)),
             "-vf", f"fps={rate},scale={asset['width']}:-2:flags=lanczos", "-q:v", "2", f"{tmp}/%03d.jpg"], check=True)
        frames = sorted(pathlib.Path(tmp).glob("*.jpg"))[: asset["frames"]]
        for i, frame in enumerate(frames):
            Image.open(frame).convert("RGB").filter(FILM_GRADE).save(folder / f"{i:03d}.webp", quality=58, method=5)
    return len(frames)


def room_zones():
    """Hand-drawn light zones for the living-room photograph, used by the
    stone-to-room shader. Top half: R floor, G stone walls, B daylight.
    Bottom half: R furniture. Coordinates are on a 1200 x 1441 copy."""
    size = (1200, 1441)

    def layer(polygons, holes=(), blur=2.5):
        m = Image.new("L", size, 0)
        d = ImageDraw.Draw(m)
        for p in polygons:
            d.polygon(p, fill=255)
        for p in holes:
            d.polygon(p, fill=0)
        return m.filter(ImageFilter.GaussianBlur(blur))

    blue = [(0, 1000), (60, 960), (150, 932), (250, 926), (305, 935), (335, 975), (345, 1030), (338, 1100), (312, 1165),
            (275, 1210), (235, 1238), (250, 1310), (261, 1375), (240, 1391), (170, 1390), (150, 1370), (163, 1288),
            (100, 1290), (40, 1283), (0, 1262)]
    cream = [(0, 895), (50, 862), (110, 838), (170, 831), (225, 845), (258, 875), (268, 926), (150, 932), (60, 960), (0, 1000)]
    sofa = [(670, 850), (690, 822), (730, 810), (800, 806), (838, 825), (858, 860), (862, 815), (905, 795), (1005, 795),
            (1047, 808), (1047, 1025), (1015, 1010), (1015, 980), (940, 978), (930, 998), (830, 1003), (740, 996),
            (700, 975), (680, 925)]
    rugs = [[(700, 975), (740, 996), (830, 1003), (930, 998), (1015, 980), (1047, 990), (1047, 1066), (960, 1050), (840, 1030), (760, 1005)],
            [(0, 1262), (40, 1283), (100, 1290), (163, 1288), (100, 1330), (0, 1362)]]
    floor = [(268, 934), (570, 934), (602, 944), (682, 944), (700, 975), (1047, 1066), (1046, 1160), (1200, 1229), (1200, 1441), (0, 1441), (0, 1262), (340, 1000)]
    column = [(568, 398), (602, 392), (734, 392), (734, 812), (690, 822), (670, 850), (682, 944), (602, 944), (570, 930)]
    right_wall = [(1088, 22), (1135, 0), (1200, 0), (1200, 1229), (1085, 1172)]
    lintel = [(230, 412), (570, 412), (570, 437), (230, 437)]
    doors = [(229, 436), (570, 436), (570, 932), (268, 932), (258, 875), (229, 850)]
    window = [(762, 414), (1048, 414), (1048, 808), (1005, 795), (905, 795), (862, 815), (838, 825), (800, 806), (762, 806)]
    furniture = [blue, cream, sofa, *rugs]
    r = layer([floor], furniture)
    g = layer([column, right_wall, lintel], [sofa])
    b = layer([doors, window], [sofa, cream], 4)
    f = layer(furniture)
    atlas = Image.new("RGB", (size[0], size[1] * 2))
    atlas.paste(Image.merge("RGB", (r, g, b)), (0, 0))
    atlas.paste(Image.merge("RGB", (f, f, f)), (0, size[1]))
    atlas.resize((600, 1440), Image.LANCZOS).save(OUT / "interiors" / "marble-floor-living-room-zones.webp", quality=90, method=5)


def run(asset):
    (OUT / asset["out"]).parent.mkdir(parents=True, exist_ok=True)
    return asset["out"], {"photo": photo, "stone": stone, "seq": sequence}[asset["kind"]](asset)


if __name__ == "__main__":
    assets = json.loads((ROOT / "scripts" / "assets.json").read_text())
    wanted = set(sys.argv[1:])
    with ProcessPoolExecutor() as pool:
        for name, info in pool.map(run, [a for a in assets if not wanted or a["id"] in wanted]):
            print(name, info)
    if not wanted or "33685850" in wanted:
        room_zones()
