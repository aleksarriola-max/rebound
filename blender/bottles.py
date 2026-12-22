# Original, unbranded product thumbnails per kind: cleanser, serum, cream, sun, active, mask.
# Renders out/kind-<kind>.webp (transparent, 320x320).
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import *

sc = reset()
gpu_cycles(sc, samples=64)
white = mat("white", (0.95, 0.94, 0.92, 1), rough=0.25)
cream = mat("creamy", (0.93, 0.88, 0.80, 1), rough=0.3)
ink = mat("inkcap", PAL["ink"], rough=0.35)
teal = mat("band_teal", PAL["teal"], rough=0.4)
amber_glass = mat("amber_glass", (0.55, 0.28, 0.06, 1), rough=0.05, transmission=0.85)
frost = mat("frost", (0.85, 0.93, 0.95, 1), rough=0.35, transmission=0.6)
sunc = mat("sun_tube", (0.98, 0.80, 0.30, 1), rough=0.35)
clay = mat("clay", (0.55, 0.60, 0.58, 1), rough=0.6)

def kind_cleanser():
    o = [add("cyl", "b", (0, 0, 0.9), (0.42, 0.42, 0.9), material=white, vertices=48, bevel=0.06),
         add("cyl", "band", (0, 0, 0.8), (0.425, 0.425, 0.18), material=teal, vertices=48),
         add("cyl", "neck", (0, 0, 1.9), (0.14, 0.14, 0.12), material=ink, vertices=24),
         add("cube", "pump", (0.12, 0, 2.12), (0.28, 0.08, 0.06), material=ink, bevel=0.02)]
    return o
def kind_serum():
    return [add("cyl", "b", (0, 0, 0.6), (0.36, 0.36, 0.6), material=frost, vertices=48, bevel=0.05),
            add("cyl", "cap", (0, 0, 1.35), (0.2, 0.2, 0.16), material=ink, vertices=32),
            add("sphere", "bulb", (0, 0, 1.68), (0.17, 0.17, 0.24), material=ink, segments=24, ring_count=12),
            add("cyl", "band", (0, 0, 0.55), (0.365, 0.365, 0.12), material=teal, vertices=48)]
def kind_cream():
    return [add("cyl", "jar", (0, 0, 0.38), (0.72, 0.72, 0.38), material=white, vertices=64, bevel=0.05),
            add("cyl", "lid", (0, 0, 0.88), (0.74, 0.74, 0.14), material=teal, vertices=64, bevel=0.03)]
def kind_sun():
    t = add("cyl", "tube", (0, 0, 0.95), (0.36, 0.36, 0.85), material=sunc, vertices=48, bevel=0.05)
    t.scale = (0.42, 0.3, 0.85)
    return [t, add("cyl", "cap", (0, 0, 0.12), (0.3, 0.3, 0.14), material=ink, vertices=32),
            add("cube", "crimp", (0, 0, 1.82), (0.42, 0.1, 0.05), material=sunc, bevel=0.02)]
def kind_active():
    return [add("cyl", "b", (0, 0, 0.5), (0.3, 0.3, 0.5), material=amber_glass, vertices=48, bevel=0.04),
            add("cyl", "cap", (0, 0, 1.12), (0.17, 0.17, 0.13), material=ink, vertices=32),
            add("sphere", "bulb", (0, 0, 1.42), (0.14, 0.14, 0.22), material=ink, segments=24, ring_count=12)]
def kind_mask():
    return [add("cyl", "tub", (0, 0, 0.32), (0.8, 0.8, 0.32), material=clay, vertices=64, bevel=0.05),
            add("cyl", "lid", (0, 0, 0.72), (0.82, 0.82, 0.1), material=ink, vertices=64, bevel=0.03)]

for name, loc, energy, size, col in (("key", (-3, -4, 5), 600, 3, (1, 0.95, 0.9)), ("rim", (3, 3, 4), 500, 2, (0.5, 0.85, 0.9)), ("fill", (4, -3, 1), 150, 3, (1, 1, 1))):
    l = bpy.data.lights.new(name, "AREA"); l.energy = energy; l.size = size; l.color = col
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc; look_at(o, (0, 0, 0.8))
cam = bpy.data.cameras.new("cam"); cam.lens = 70
co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co

for kind, make in (("cleanser", kind_cleanser), ("serum", kind_serum), ("cream", kind_cream), ("sun", kind_sun), ("active", kind_active), ("mask", kind_mask)):
    objs = make()
    top = max((o.location.z + o.scale.z) for o in objs)
    co.location = (3.2, -5.2, 1.8 + top * 0.35); look_at(co, (0, 0, top * 0.48))
    cam.lens = 70 if top > 1.2 else 85
    render_webp(sc, os.path.join(OUT, f"kind-{kind}.webp"), 320, 320, quality=82, transparent=True)
    for o in objs:
        bpy.data.objects.remove(o, do_unlink=True)
print("BOTTLES_DONE")
