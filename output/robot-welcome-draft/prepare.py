"""Local-only preparation. Never edits dark/ or the source MP4.
Requires Pillow, numpy, imageio-ffmpeg and opencv-python-headless.
"""
from pathlib import Path
import json, math, subprocess, sys
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tmp/robot-video-tools'))
import cv2
import numpy as np
from PIL import Image, ImageDraw
import imageio_ffmpeg

OUT = Path(__file__).resolve().parent
ASSETS = OUT / 'assets'
ASSETS.mkdir(exist_ok=True)
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(r'C:\Users\User\Pictures\Gostore product photo\Video staff\hf_20261205_100739_3ccd6ebd-f548-4eb0-aae5-58466ef79acc.mp4')
FF = imageio_ffmpeg.get_ffmpeg_exe()
W, H, FPS = 768, 648, 25

def cut_background(rgb):
    # Only remove BLUE REGIONS CONNECTED TO THE OUTSIDE. Interior blue badge
    # is deliberately excluded; a global blue chromakey would destroy it.
    r, g, b = [rgb[:, :, i].astype(np.float32) for i in range(3)]
    candidate = ((b > r * 1.18 + 3) & (b > g * 1.10 + 2)).astype(np.uint8)
    _, labels = cv2.connectedComponents(candidate, connectivity=8)
    border = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    border = border[border != 0]
    bg = np.isin(labels, border)
    # The source floor reflection becomes a hard little island after keying.
    # Retain the connected character, replace that reflection with a CSS shadow.
    count, pieces, stats, _ = cv2.connectedComponentsWithStats((~bg).astype(np.uint8), connectivity=8)
    foreground = pieces == (1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])) if count > 1 else ~bg
    alpha = cv2.GaussianBlur(foreground.astype(np.float32), (5, 5), .65)
    alpha[alpha < .015] = 0
    alpha[alpha > .985] = 1
    color = rgb.copy().astype(np.float32)
    edge = (alpha > 0) & (alpha < .98)
    # Remove blue spill only on the matte edge, never in the opaque badge.
    neutral = np.maximum(color[:, :, 0], color[:, :, 1])
    color[:, :, 2][edge] = np.minimum(color[:, :, 2][edge], neutral[edge] + 10)
    return np.dstack([np.clip(color, 0, 255).astype(np.uint8), np.rint(alpha * 255).astype(np.uint8)])

def encode(path, frames):
    proc = subprocess.Popen([FF, '-hide_banner', '-loglevel', 'error', '-y',
        '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', str(FPS),
        '-i', '-', '-an', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p',
        '-b:v', '0', '-crf', '25', '-auto-alt-ref', '0', '-row-mt', '1',
        '-deadline', 'good', '-cpu-used', '3', str(path)], stdin=subprocess.PIPE)
    try:
        for frame in frames:
            proc.stdin.write(frame.tobytes())
    finally:
        proc.stdin.close()
    if proc.wait() != 0:
        raise RuntimeError(f'Video encoding failed: {path}')

decoder = subprocess.Popen([FF, '-hide_banner', '-loglevel', 'error', '-i', str(SOURCE),
    '-vf', f'crop=1280:1080:320:0,scale={W}:{H}:flags=lanczos', '-an',
    '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
frames = []
while True:
    raw = decoder.stdout.read(W * H * 3)
    if not raw:
        break
    if len(raw) != W * H * 3:
        raise RuntimeError('Incomplete decoded frame')
    frames.append(cut_background(np.frombuffer(raw, dtype=np.uint8).reshape(H, W, 3)))
decoder.stdout.close()
if decoder.wait() or not frames:
    raise RuntimeError('Video decoding failed')

encode(ASSETS / 'welcome-alpha.webm', frames)
# The intro ends at the LAST frame. Start the idle there as well. A cosine
# time-map moves gently back through the last second and returns, with zero
# velocity at each turn; avoids restarting the powered-down introduction.
start = max(0, len(frames) - 26)
idle = []
for i in range(100):
    q = (1 + math.cos(2 * math.pi * i / 100)) / 2
    index = start + q * (len(frames) - 1 - start)
    a = int(index)
    b = min(a + 1, len(frames) - 1)
    f = index - a
    idle.append(np.rint(frames[a].astype(np.float32) * (1 - f) + frames[b].astype(np.float32) * f).astype(np.uint8))
encode(ASSETS / 'idle-alpha.webm', idle)
Image.fromarray(frames[-1]).save(ASSETS / 'poster.png')
Image.fromarray(frames[0]).save(ASSETS / 'start.png')

# Review the matte on both themes, not merely on the original blue backdrop.
sw, sh = 256, 216
sheet = Image.new('RGB', (sw * 4, (sh + 24) * 4), '#121e35')
draw = ImageDraw.Draw(sheet)
for theme, bg in enumerate(['#111b30', '#dce9f7']):
    for sample in range(8):
        n = min(sample * FPS, len(frames) - 1)
        image = Image.fromarray(frames[n]).resize((sw, sh), Image.Resampling.LANCZOS)
        tile = Image.new('RGBA', (sw, sh), bg)
        tile.alpha_composite(image)
        x = sample % 4 * sw
        y = (theme * 2 + sample // 4) * (sh + 24)
        sheet.paste(tile.convert('RGB'), (x, y))
        draw.text((x + 8, y + sh + 4), f'{sample}s / {"dark" if theme == 0 else "light"}', fill='white')
sheet.save(OUT / 'matte-review.jpg', quality=94)
report = {'source': str(SOURCE), 'size': [W, H], 'fps': FPS,
          'introFrames': len(frames), 'introSeconds': len(frames) / FPS,
          'idleSeconds': len(idle) / FPS,
          'introEndMatchesIdleStart': bool(np.array_equal(frames[-1], idle[0])),
          'idleBoundaryMaxPixelDifference': int(np.abs(idle[-1].astype(int) - idle[0].astype(int)).max()),
          'themeReview': 'matte-review.jpg', 'status': 'draft - browser review required'}
(OUT / 'report.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
print(json.dumps(report))
