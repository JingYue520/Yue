"""Bake face, expressions, bodice, and apron textures from the Tripo3D chibi maid reference image."""
import base64
import json
import shutil
import sys
from pathlib import Path

import numpy as np
from PIL import Image


def pack_rgb(rgb: np.ndarray) -> dict:
    """Quantize an RGB uint8/float array to a 256-color RLE payload (same format as face-art.js)."""
    img = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).quantize(256, method=Image.Quantize.MEDIANCUT)
    vals = np.asarray(img).ravel()
    ends = np.r_[0, np.flatnonzero(np.diff(vals)) + 1, vals.size]
    runs = bytearray()
    for start, end in zip(ends, ends[1:]):
        length = int(end - start)
        v = int(vals[start])
        while length > 0:
            chunk = min(255, length)
            runs.extend((chunk, v))
            length -= chunk
    palette_bytes = bytes(img.getpalette()[: 256 * 3])
    return {
        "width": img.width,
        "height": img.height,
        "palette": base64.b64encode(palette_bytes).decode("ascii"),
        "runs": base64.b64encode(bytes(runs)).decode("ascii"),
    }


def bilinear_sample(arr: np.ndarray, xs: np.ndarray, ys: np.ndarray) -> np.ndarray:
    """Vectorized bilinear sampling from an HxWx3 float array."""
    h, w, _ = arr.shape
    xs = np.clip(xs, 0, w - 1.001)
    ys = np.clip(ys, 0, h - 1.001)
    x0 = np.floor(xs).astype(np.int32)
    y0 = np.floor(ys).astype(np.int32)
    x1 = np.minimum(x0 + 1, w - 1)
    y1 = np.minimum(y0 + 1, h - 1)
    fx = (xs - x0)[..., None]
    fy = (ys - y0)[..., None]
    c00 = arr[y0, x0]
    c10 = arr[y0, x1]
    c01 = arr[y1, x0]
    c11 = arr[y1, x1]
    return (c00 * (1 - fx) + c10 * fx) * (1 - fy) + (c01 * (1 - fx) + c11 * fx) * fy


def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def main():
    root = Path(__file__).resolve().parents[2]
    ref_path = root / "whale-house" / "assets" / "references" / "tripo-chibi-source.jpg"
    if len(sys.argv) > 1 and not sys.argv[1].startswith("--"):
        src = Path(sys.argv[1])
        if src.resolve() != ref_path.resolve():
            ref_path.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, ref_path)
    if not ref_path.exists():
        raise FileNotFoundError(f"Missing reference screenshot: {ref_path}")

    img = Image.open(ref_path).convert("RGB")
    arr = np.asarray(img, dtype=np.float64)

    # Exact calibrated landmarks from the 1024x731 Tripo viewport screenshot
    cx = 535.0
    head_top = 249.0
    head_bottom = 405.0
    head_h = head_bottom - head_top  # 156 px

    # Smooth plump chibi head half-width profile (y from 249 to 405)
    # Fuller round cheeks & soft rounded chin (never pointy in 3/4 view)
    v_samples = np.linspace(0.0, 1.0, 65)
    base_dome = np.sin(np.pi * v_samples) ** 0.56
    cheek_full = 0.085 * np.exp(-((v_samples - 0.75) / 0.16) ** 2)
    chin_soft = 1.0 - 0.04 * smoothstep(0.88, 1.0, v_samples)
    half_widths = np.maximum(14.0, 77.5 * (base_dome + cheek_full) * chin_soft)

    # Sample cylindrical face map (512 x 320)
    H, W = 320, 512
    v_grid, u_grid = np.mgrid[0:H, 0:W]
    v = v_grid / (H - 1.0)
    angle = (u_grid / (W - 1.0) - 0.5) * 2.0 * np.pi  # -pi .. +pi, 0 is front center

    y_px = head_top + v * head_h
    hw = np.interp(v, v_samples, half_widths)
    # Map front hemisphere [-pi/2, pi/2] smoothly across the chibi face & side bangs
    x_px = cx + hw * np.sin(np.clip(angle, -np.pi * 0.495, np.pi * 0.495))
    face_rgb = bilinear_sample(arr, x_px, y_px)

    # Smooth wrap into rich royal-blue hair color around the sides and back of the head
    hair_base_top = np.array([32.0, 74.0, 198.0])
    hair_base_bot = np.array([21.0, 52.0, 152.0])
    hair_bg = hair_base_top * (1.0 - v[..., None]) + hair_base_bot * v[..., None]
    strand = 0.5 + 0.5 * np.cos(angle * 24.0 + 1.4 * np.sin(v * 5.0))
    hair_bg = hair_bg + (strand[..., None] - 0.5) * np.array([8.0, 14.0, 20.0])

    # Wrap cleanly around the sides/back without touching the eyes or rosy cheeks
    wrap_start = 1.06 - 0.14 * smoothstep(0.65, 0.98, v)
    wrap = smoothstep(wrap_start, wrap_start + 0.28, np.abs(angle))[..., None]
    # Also blend the very top crown (v < 0.08) smoothly into royal-blue hair so white headband never bleeds
    top_crown = smoothstep(0.08, 0.01, v)[..., None]
    # Only check dark-gray viewport background outside the central face/eye region
    bg_dist = np.linalg.norm(face_rgb - np.array([34.0, 35.0, 38.0]), axis=-1)
    outside_face = np.maximum(smoothstep(0.88, 1.05, np.abs(angle)), smoothstep(0.14, 0.04, v))
    is_bg = (smoothstep(34.0, 16.0, bg_dist) * outside_face)[..., None]
    # Under the chin (v > 0.92) keep warm skin shadow instead of blue hair
    chin_shadow = np.array([232.0, 188.0, 172.0])
    is_chin_area = (smoothstep(0.89, 0.97, v) * (1.0 - smoothstep(0.65, 0.98, np.abs(angle))))[..., None]
    fill_color = hair_bg * (1.0 - is_chin_area) + chin_shadow * is_chin_area

    blend_mask = np.maximum(np.maximum(wrap, is_bg), top_crown)
    face_rgb = face_rgb * (1.0 - blend_mask) + fill_color * blend_mask

    # Slight clarity & vibrancy lift so the chibi face shines warmly in Three.js
    face_rgb = np.clip(face_rgb * 1.03 + 3.0, 0, 255)

    # Build blinking & happy eye expressions cleanly in UV/pixel space
    # Eyes in screenshot: left (498, 358), right (571, 358), radius ~21x20 px
    eye_centers = [(498.5, 359.0), (571.5, 359.0)]
    skin_tone = np.array([252.0, 217.0, 198.0])
    lash_color = np.array([62.0, 36.0, 34.0])
    cheek_blush = np.array([245.0, 148.0, 138.0])

    def make_expression(closure: float, happy: bool = False) -> dict:
        out = face_rgb.copy()
        front_mask = (np.abs(angle) < 1.15).astype(np.float64)
        for ex, ey in eye_centers:
            dx = x_px - ex
            dy = y_px - ey
            # Generous elliptical eye socket mask so lower lashes never leave a faint ghost ring
            ell = np.hypot(dx / 23.5, (dy - 1.5) / 23.0)
            region = smoothstep(1.12, 0.70, ell) * front_mask
            if closure < 0.99:
                # Squash eye vertically toward eye center for half-blink
                sy = ey + dy / max(0.25, 1.0 - closure)
                eye_sample = bilinear_sample(arr, x_px, np.clip(sy, ey - 21.0, ey + 21.0)) * 1.03 + 3.0
                # Cover upper eyelid with warm skin + dark lash line
                lid_y = ey - 18.0 * (1.0 - closure) + 0.018 * dx * dx
                above_lid = smoothstep(lid_y + 1.5, lid_y - 2.0, y_px)
                lash = np.exp(-((y_px - lid_y) / 2.2) ** 2) * smoothstep(21.0, 15.0, np.abs(dx))
                blended = eye_sample * (1.0 - above_lid[..., None]) + skin_tone * above_lid[..., None]
                blended = blended * (1.0 - lash[..., None] * 0.92) + lash_color * (lash[..., None] * 0.92)
                out = out * (1.0 - region[..., None]) + blended * region[..., None]
            else:
                # Fully closed or happy smiling arch
                # Fill eye socket with smooth skin gradient + soft blush below
                bg_skin = skin_tone - np.clip((y_px - ey) / 30.0, -0.3, 0.5)[..., None] * np.array([8.0, 18.0, 18.0])
                if happy:
                    curve_y = ey + 2.5 - 7.5 * np.cos(np.clip(dx / 17.0, -1.0, 1.0) * np.pi * 0.5)
                    line = np.exp(-((y_px - curve_y) / 2.6) ** 2) * smoothstep(18.5, 12.0, np.abs(dx))
                    # Extra blush under happy eyes
                    blush = np.exp(-((dx / 15.0) ** 2 + ((y_px - (ey + 18.0)) / 8.0) ** 2)) * 0.28
                    bg_skin = bg_skin * (1.0 - blush[..., None]) + cheek_blush * blush[..., None]
                else:
                    curve_y = ey + 4.5 + 3.5 * (dx / 17.0) ** 2
                    line = np.exp(-((y_px - curve_y) / 2.2) ** 2) * smoothstep(18.5, 12.0, np.abs(dx))
                painted = bg_skin * (1.0 - line[..., None] * 0.92) + lash_color * (line[..., None] * 0.92)
                out = out * (1.0 - region[..., None]) + painted * region[..., None]

        # Crop only the facial patch (u: 148..364, v: 155..305) to keep JS compact
        return pack_rgb(out[155:305, 148:364])

    # Bodice texture (front white collar + navy bow + yellow X-lace, back deep navy)
    bH, bW = 220, 320
    bv_g, bu_g = np.mgrid[0:bH, 0:bW]
    bv = bv_g / (bH - 1.0)
    ba = (bu_g / (bW - 1.0) - 0.5) * 2.0 * np.pi
    bx = cx + 47.0 * np.sin(np.clip(ba, -np.pi * 0.49, np.pi * 0.49))
    by = 404.0 + bv * 62.0
    bodice_rgb = bilinear_sample(arr, bx, by)
    navy_back = np.array([28.0, 41.0, 92.0])
    b_wrap = smoothstep(1.05, 1.38, np.abs(ba))[..., None]
    bodice_rgb = bodice_rgb * (1.0 - b_wrap) + navy_back * b_wrap

    # Apron texture (planar U-shaped white ruffled apron)
    aH, aW = 220, 256
    av_g, au_g = np.mgrid[0:aH, 0:aW]
    av = av_g / (aH - 1.0)
    as_ = au_g / (aW - 1.0) * 2.0 - 1.0
    apron_hw = 40.0 + 13.0 * np.sin(av * 1.9)
    ax = cx + as_ * apron_hw
    ay = 463.0 + av * 78.0
    apron_rgb = bilinear_sample(arr, ax, ay)
    # Brighten white apron subtly while preserving crisp lace folds
    apron_rgb = np.clip(apron_rgb * 1.05 + 6.0, 0, 255)

    art = pack_rgb(face_rgb)
    art["profile"] = [round(float(w), 3) for w in half_widths]
    art["lidOrigin"] = [148, 155]
    art["lids"] = [make_expression(0.50, False), make_expression(1.0, False)]
    art["happy"] = make_expression(1.0, True)
    art["bodice"] = pack_rgb(bodice_rgb)
    art["apron"] = pack_rgb(apron_rgb)

    out_js = root / "whale-house" / "src" / "chibi-tripo-art.js"
    out_js.write_text(
        "// Auto-generated from Tripo3D chibi maid reference by tools/tripo-tools/bake-chibi-tripo.py\n"
        "window.TripoChibiArt=" + json.dumps(art, separators=(",", ":")) + ";\n",
        encoding="ascii",
    )
    print(f"Wrote {out_js} ({out_js.stat().st_size / 1024:.1f} KB)")

    # Save debug preview strip if requested
    if "--preview" in sys.argv:
        idx = sys.argv.index("--preview")
        preview_path = Path(sys.argv[idx + 1])
        Image.fromarray(np.clip(face_rgb, 0, 255).astype(np.uint8)).save(preview_path)
        print(f"Saved preview -> {preview_path}")


if __name__ == "__main__":
    main()
