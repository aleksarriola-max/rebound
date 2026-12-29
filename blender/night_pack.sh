#!/usr/bin/env bash
# Frames from night.py -> the clips, their last pictures and the four faces.  night_pack.sh FRAMES_DIR
set -e; F="$1"; O="$(cd "$(dirname "$0")/.." && pwd)/public/night"; mkdir -p "$O"
for c in sleep no wait tap calm worse wake stamp; do
  ls "$F"/${c}_*.jpg >/dev/null 2>&1 || continue
  [ $c = tap ] && rm -f "$F"/tap_04[6-9].jpg "$F"/tap_05*.jpg  # hold on the open eye
  n=$(ls "$F"/${c}_*.jpg | wc -l); r=12; [ $n -gt 50 ] && r=24; [ $c = tap ] && [ $n -gt 24 ] && r=24  # every frame drawn: 24 a second, else 12
  ffmpeg -nostdin -v error -y -framerate $r -pattern_type glob -i "$F/${c}_*.jpg" -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -r 24 -movflags +faststart -an "$O/$c.mp4"
  last=$(ls "$F"/${c}_*.jpg | tail -1); [ $c = sleep ] && last=$(ls "$F"/${c}_*.jpg | head -1)
  python3 -c "from PIL import Image;import sys;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=80,method=6)" "$last" "$O/$c.webp"
done
python3 - "$F" "$O" <<'P'
import sys, os; from PIL import Image; F, O = sys.argv[1:]
# clip, frame, centre x, centre y, half side (fractions of width)
for name, c, f, x, y, h in (("ren", "sleep", 0, .625, .56, .15), ("awake", "wake", 82, .625, .55, .15), ("maya", "calm", 0, .385, .33, .17), ("jar", "sleep", 0, .82, .675, .125)):
    p = f"{F}/{c}_{f:03d}.jpg"
    if not os.path.exists(p): print("missing", p); continue
    im = Image.open(p).convert("RGB"); W, H = im.size; r = h * W; im.crop((int(x * W - r), int(y * H - r), int(x * W + r), int(y * H + r))).resize((192, 192), Image.LANCZOS).save(f"{O}/face-{name}.webp", quality=82)
P
ls -la "$O" | awk '{print $5,$9}'
