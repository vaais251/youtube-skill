#!/usr/bin/env python3
"""
zem-english-doc v2.0 — Real High-Resolution Satellite Map Stitcher & Mercator Projector.
Replaces crude flat polygons forever with real Esri World Imagery / Carto Dark / Shaded Relief
high-res basemaps + exact lat/lon-to-pixel metadata JSON so zem_motion_studio.js can draw
pixel-accurate glowing neon borders, routes, coastlines, and pins!

Usage:
  python fetch_satellite_map.py --out "<project>/maps/arabia.png" --lat 23.5 --lon 46.5 --zoom 6 --width 2560 --height 1440 --style dark_satellite
  python fetch_satellite_map.py --out "<project>/maps/gibraltar.png" --lat 36.14 --lon -5.35 --zoom 14 --style dark_satellite
"""
import argparse
import concurrent.futures
import io
import json
import math
import os
import urllib.request
from PIL import Image, ImageEnhance, ImageFilter

TILE_PROVIDERS = {
    "satellite": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    "dark_satellite": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    "ocean_satellite": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    "dark_carto": "https://a.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}@2x.png",
    "terrain": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}",
}


def latlon_to_world_px(lat: float, lon: float, zoom: int, tile_size: int = 256):
    lat = max(-85.05112878, min(85.05112878, lat))
    siny = math.sin(math.radians(lat))
    siny = max(-0.9999, min(0.9999, siny))
    n = (2 ** zoom) * tile_size
    x = (lon + 180.0) / 360.0 * n
    y = (0.5 - math.log((1.0 + siny) / (1.0 - siny)) / (4.0 * math.pi)) * n
    return x, y


def fetch_tile(url_tmpl: str, z: int, x: int, y: int):
    n = 2 ** z
    wx = x % n
    if y < 0 or y >= n:
        return x, y, None
    url = url_tmpl.format(z=z, x=wx, y=y)
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 DocumentaryMapBuilder/2.0"})
    for _ in range(3):
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                im = Image.open(io.BytesIO(resp.read())).convert("RGB")
                return x, y, im
        except Exception:
            pass
    return x, y, None


def grade_satellite(im: Image.Image, style: str) -> Image.Image:
    if style == "dark_satellite":
        # ZemTV / Vox signature cold desaturated slate-navy documentary map grade
        im = ImageEnhance.Color(im).enhance(0.18)
        im = ImageEnhance.Brightness(im).enhance(0.56)
        im = ImageEnhance.Contrast(im).enhance(1.24)
        # Subtle deep navy tint
        r, g, b = im.split()
        r = r.point(lambda v: int(v * 0.84))
        g = g.point(lambda v: int(v * 0.94))
        b = b.point(lambda v: min(255, int(v * 1.12)))
        im = Image.merge("RGB", (r, g, b))
    elif style == "ocean_satellite":
        # Ref 1 Maldives rich deep teal-emerald ocean + natural land
        im = ImageEnhance.Color(im).enhance(0.82)
        im = ImageEnhance.Brightness(im).enhance(0.84)
        im = ImageEnhance.Contrast(im).enhance(1.12)
    elif style == "satellite":
        im = ImageEnhance.Contrast(im).enhance(1.06)
    return im


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True, help="Output PNG path")
    ap.add_argument("--lat", type=float, required=True, help="Center latitude")
    ap.add_argument("--lon", type=float, required=True, help="Center longitude")
    ap.add_argument("--zoom", type=int, default=6, help="Web Mercator zoom level (2..17)")
    ap.add_argument("--width", type=int, default=2560, help="Output canvas width (use 2560+ for smooth Ken Burns zoom)")
    ap.add_argument("--height", type=int, default=1440, help="Output canvas height")
    ap.add_argument("--style", default="dark_satellite", choices=list(TILE_PROVIDERS.keys()))
    ap.add_argument("--workers", type=int, default=10)
    args = ap.parse_args()

    out_png = os.path.abspath(args.out)
    os.makedirs(os.path.dirname(out_png), exist_ok=True)
    tile_size = 256
    url_tmpl = TILE_PROVIDERS[args.style]

    cx, cy = latlon_to_world_px(args.lat, args.lon, args.zoom, tile_size)
    x0, y0 = cx - args.width / 2.0, cy - args.height / 2.0
    x1, y1 = cx + args.width / 2.0, cy + args.height / 2.0

    tx0, tx1 = int(math.floor(x0 / tile_size)), int(math.floor(x1 / tile_size))
    ty0, ty1 = int(math.floor(y0 / tile_size)), int(math.floor(y1 / tile_size))

    jobs = [(tx, ty) for ty in range(ty0, ty1 + 1) for tx in range(tx0, tx1 + 1)]
    print(f"Fetching {len(jobs)} tiles (z={args.zoom}, style={args.style})...", flush=True)

    stitched_w = (tx1 - tx0 + 1) * tile_size
    stitched_h = (ty1 - ty0 + 1) * tile_size
    mosaic = Image.new("RGB", (stitched_w, stitched_h), (8, 16, 24))

    ok = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as ex:
        futs = [ex.submit(fetch_tile, url_tmpl, args.zoom, tx, ty) for tx, ty in jobs]
        for fut in concurrent.futures.as_completed(futs):
            tx, ty, im = fut.result()
            if im is not None:
                if im.size != (tile_size, tile_size):
                    im = im.resize((tile_size, tile_size), Image.LANCZOS)
                mosaic.paste(im, ((tx - tx0) * tile_size, (ty - ty0) * tile_size))
                ok += 1

    if ok == 0:
        raise RuntimeError("Failed to download any satellite tiles — check internet connectivity.")

    crop_x = int(round(x0 - tx0 * tile_size))
    crop_y = int(round(y0 - ty0 * tile_size))
    cropped = mosaic.crop((crop_x, crop_y, crop_x + args.width, crop_y + args.height))
    graded = grade_satellite(cropped, args.style)
    graded.save(out_png, optimize=True)

    meta = {
        "image": os.path.basename(out_png),
        "style": args.style,
        "center_lat": args.lat,
        "center_lon": args.lon,
        "zoom": args.zoom,
        "tile_size": tile_size,
        "width": args.width,
        "height": args.height,
        "origin_world_x": x0,
        "origin_world_y": y0,
        "tiles_ok": ok,
        "tiles_total": len(jobs),
    }
    meta_path = os.path.splitext(out_png)[0] + ".json"
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
    print(f"[MAP OK] {out_png} ({args.width}x{args.height}, {ok}/{len(jobs)} tiles) + {meta_path}", flush=True)


if __name__ == "__main__":
    main()
