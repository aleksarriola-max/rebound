# Twin tile: a small block of skin layers the app can rotate and tint by today's curve value.
# Exports tile.glb (surface material named tile_surface) and tile.webp (transparent fallback).
import bpy, math, os, sys, random
sys.path.insert(0, os.path.dirname(__file__))
from common import *

random.seed(3)
sc = reset()
surf = mat("tile_surface", (0.2, 0.085, 0.05, 1), rough=0.42, emit=(1.0, 0.35, 0.2, 1), strength=0.0)
derm = mat("tile_dermis", (0.64, 0.28, 0.29, 1), rough=0.6)
fat = mat("tile_fat", (0.93, 0.80, 0.56, 1), rough=0.5)
glow = mat("glow_tile", PAL["tealLight"], rough=0.3, emit=PAL["tealLight"], strength=1.2)
root = empty("tile")
add("cube", "tile_fat", (0, 0, -0.55), (1, 1, 0.25), material=fat, parent=root, bevel=0.06)
for i in range(18):
    add("sphere", f"tile_fatcell{i}", (random.uniform(-0.85, 0.85), -1.0, random.uniform(-0.75, -0.38)), (0.12, 0.04, 0.1), material=fat, parent=root, segments=12, ring_count=6)
add("cube", "tile_dermis", (0, 0, -0.12), (1, 1, 0.18), material=derm, parent=root, bevel=0.03)
add("cube", "tile_surface", (0, 0, 0.1), (1, 1, 0.05), material=surf, parent=root, bevel=0.03)
for i in range(40):
    add("sphere", f"tile_pore{i}", (random.uniform(-0.92, 0.92), random.uniform(-0.92, 0.92), 0.155), (0.04, 0.04, 0.012), material=surf, parent=root, segments=10, ring_count=5)
add("torus", "tile_ring", (0, 0, -0.85), (1, 1, 0.3), material=glow, parent=root, major_radius=1.35, minor_radius=0.025)
export_glb(os.path.join(OUT, "tile.glb"))

gpu_cycles(sc, samples=64)
for name, loc, energy, size, col in (("key", (-3, -4, 4), 700, 3, (1, 0.93, 0.86)), ("rim", (3, 3, 3), 700, 2, (0.4, 0.85, 0.9))):
    l = bpy.data.lights.new(name, "AREA"); l.energy = energy; l.size = size; l.color = col
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc; look_at(o, (0, 0, 0))
cam = bpy.data.cameras.new("cam"); cam.lens = 60
co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co; co.location = (3.6, -4.6, 3.4); look_at(co, (0, 0, -0.25))
render_webp(sc, os.path.join(OUT, "tile.webp"), 600, 600, quality=80, transparent=True)
print("TILE_DONE")
