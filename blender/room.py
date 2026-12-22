# The Recovery Room diorama: REBOUND's crew as places. Exports room.glb (named stations) and room-poster.webp.
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import *

sc = reset()
M = {
    "floor": mat("floor", (0.72, 0.56, 0.42, 1), rough=0.32),
    "wall": mat("wall", (0.56, 0.74, 0.76, 1), rough=0.85),
    "wallB": mat("wallB", (0.92, 0.80, 0.70, 1), rough=0.85), "base": mat("base", PAL["ink2"], rough=0.5),
    "ink": mat("ink", PAL["ink"], rough=0.45), "wood": mat("wood", PAL["wood"], rough=0.55), "paper": mat("paper", PAL["paper"], rough=0.7),
    "teal": mat("teal", PAL["teal"], rough=0.35), "metal": mat("metal", (0.75, 0.76, 0.78, 1), rough=0.25, metal=1.0),
    "glass": mat("glass", PAL["glass"], rough=0.05, transmission=0.9),
    "rug": mat("rug", (0.12, 0.22, 0.30, 1), rough=0.9), "plant": mat("plant", (0.18, 0.45, 0.30, 1), rough=0.7), "pot": mat("pot", (0.80, 0.55, 0.42, 1), rough=0.6),
}
GLOW = {k: mat(f"glow_{k}", c, rough=0.3, emit=c, strength=1.5) for k, c in
        {"guard": PAL["tealLight"], "rules": PAL["amber"], "clinic": PAL["green"], "twin": PAL["violet"], "pharmacy": PAL["rose"], "path": PAL["tealLight"]}.items()}
BOOKS = [mat(f"book{i}", c, rough=0.6) for i, c in enumerate([PAL["teal"], PAL["rose"], PAL["amber"], PAL["violet"], PAL["ink2"], PAL["cream"], PAL["green"]])]

root = empty("room")
# Shell: floor slab and two walls, rounded like a product diorama
add("cube", "floor", (0, 0, -0.15), (4.6, 4.6, 0.15), material=M["floor"], parent=root, bevel=0.08)
add("cube", "wall_back", (0, 4.5, 1.6), (4.6, 0.12, 1.75), material=M["wall"], parent=root, bevel=0.04)
add("cube", "wall_left", (-4.5, 0, 1.6), (0.12, 4.6, 1.75), material=M["wallB"], parent=root, bevel=0.04)
add("cyl", "rug", (0, 0, 0.01), (2.0, 2.0, 0.01), material=M["rug"], parent=root, vertices=64)
add("torus", "rug_ring", (0, 0, 0.025), (1, 1, 0.2), material=GLOW["path"], parent=root, major_radius=1.75, minor_radius=0.03)
add("cube", "base_back", (0, 4.36, 0.08), (4.5, 0.03, 0.08), material=M["base"], parent=root)
add("cube", "base_left", (-4.36, 0, 0.08), (0.03, 4.5, 0.08), material=M["base"], parent=root)
for i, (x, col) in enumerate([(1.9, PAL["cream"]), (-1.9, PAL["paper"])]):
    add("cube", f"art{i}", (x, 4.36, 2.2), (0.55, 0.02, 0.4), material=mat(f"artm{i}", col, rough=0.7), parent=root, bevel=0.02)
    add("cube", f"art_line{i}", (x, 4.33, 2.2), (0.4, 0.01, 0.015), material=GLOW["path"], parent=root)

def station(key, loc):
    e = empty(f"st_{key}", loc, root)
    empty(f"cam_{key}", (loc[0], loc[1], 0.9), root)
    return e

# Guard: an arch at the entrance with a light ring
GX, GY = 3.55, -1.0
g = station("guard", (GX, GY, 0))
for sx in (-0.75, 0.75):
    add("cube", f"guard_pillar{'L' if sx < 0 else 'R'}", (GX, GY + sx, 0.95), (0.14, 0.14, 0.95), material=M["ink"], parent=g, bevel=0.03)
add("torus", "guard_arch", (GX, GY, 1.9), (1, 1, 1), (math.radians(90), 0, math.radians(90)), material=M["ink"], parent=g, major_radius=0.75, minor_radius=0.12)
add("torus", "guard_glow", (GX - 0.02, GY, 1.9), (1, 1, 1), (math.radians(90), 0, math.radians(90)), material=GLOW["guard"], parent=g, major_radius=0.75, minor_radius=0.035)

# Rules: a library in the corner
r = station("rules", (-3.4, 2.9, 0))
add("cube", "rules_case", (-3.4, 3.9, 1.3), (0.95, 0.35, 1.3), material=M["wood"], parent=r, bevel=0.03)
for i, z in enumerate((0.55, 1.25, 1.95)):
    add("cube", f"rules_shelf{i}", (-3.4, 3.62, z), (0.85, 0.05, 0.02), material=M["ink"], parent=r)
    x = -4.2
    for j in range(7):
        w = 0.08 + (j * 37 % 5) * 0.015; h = 0.22 + (j * 13 % 4) * 0.03
        add("cube", f"rules_book{i}{j}", (x + w, 3.7, z + 0.02 + h), (w, 0.16, h), material=BOOKS[(i * 3 + j) % len(BOOKS)], parent=r)
        x += 2 * w + 0.03
add("cube", "rules_glow", (-3.4, 3.53, 2.62), (0.9, 0.02, 0.03), material=GLOW["rules"], parent=r)

# Twin: a tall mirror with a ring halo, centre back
t = station("twin", (0, 3.4, 0))
add("cyl", "twin_base", (0, 4.05, 0.08), (0.45, 0.45, 0.08), material=M["ink"], parent=t, vertices=48)
add("torus", "twin_frame", (0, 4.05, 1.6), (0.72, 1, 1.05), (math.radians(90), 0, 0), material=M["ink"], parent=t, major_radius=1.0, minor_radius=0.07)
add("cyl", "twin_glass", (0, 4.06, 1.6), (0.7, 1.03, 0.02), (math.radians(90), 0, 0), material=M["glass"], parent=t, vertices=64)
add("torus", "twin_glow", (0, 4.0, 1.6), (0.78, 1, 1.12), (math.radians(90), 0, 0), material=GLOW["twin"], parent=t, major_radius=1.0, minor_radius=0.025)

# Clinic: a desk, a lamp and the seal
c = station("clinic", (3.1, 2.6, 0))
add("cube", "clinic_desk", (3.1, 3.3, 0.75), (1.0, 0.5, 0.05), material=M["wood"], parent=c, bevel=0.02)
for dx in (-0.9, 0.9):
    add("cube", f"clinic_leg{dx}", (3.1 + dx, 3.3, 0.37), (0.04, 0.42, 0.37), material=M["ink"], parent=c)
add("cube", "clinic_paper", (2.9, 3.2, 0.81), (0.28, 0.2, 0.005), (0, 0, 0.15), material=M["paper"], parent=c)
add("cyl", "clinic_seal", (3.45, 3.15, 0.9), (0.12, 0.12, 0.1), material=GLOW["clinic"], parent=c, vertices=32)
add("cyl", "clinic_seal_handle", (3.45, 3.15, 1.08), (0.04, 0.04, 0.12), material=M["ink"], parent=c)
add("cyl", "clinic_lamp_pole", (3.9, 3.55, 1.15), (0.02, 0.02, 0.4), material=M["metal"], parent=c)
add("cone", "clinic_lamp_shade", (3.8, 3.45, 1.55), (0.22, 0.22, 0.16), (math.radians(30), 0, 0), material=GLOW["clinic"], parent=c, vertices=32)

# Pharmacy: a counter with bottles
p = station("pharmacy", (-2.6, -2.7, 0))
add("cube", "pharmacy_counter", (-3.3, -2.7, 0.55), (0.55, 1.2, 0.55), material=M["paper"], parent=p, bevel=0.05)
add("cube", "pharmacy_top", (-3.3, -2.7, 1.12), (0.62, 1.27, 0.03), material=M["teal"], parent=p, bevel=0.02)
for i, (y, col) in enumerate([(-3.5, PAL["rose"]), (-3.1, PAL["teal"]), (-2.7, PAL["cream"]), (-2.3, PAL["amber"]), (-1.9, PAL["violet"])]):
    b = mat(f"bottle{i}", col, rough=0.25)
    add("cyl", f"pharmacy_bottle{i}", (-3.3, y, 1.3), (0.09, 0.09, 0.15 + 0.03 * (i % 3)), material=b, parent=p, vertices=24)
    add("cyl", f"pharmacy_cap{i}", (-3.3, y, 1.5 + 0.03 * (i % 3)), (0.05, 0.05, 0.04), material=M["ink"], parent=p, vertices=16)
add("cube", "pharmacy_glow", (-2.72, -2.7, 0.3), (0.02, 1.15, 0.03), material=GLOW["pharmacy"], parent=p)

# Guide: REBOUND's droplet at the centre of the rug
gd = empty("guide", (0, 0, 0), root)
add("sphere", "guide_body", (0, 0, 0.75), (0.42, 0.42, 0.55), material=M["teal"], parent=gd, segments=48, ring_count=24)
add("torus", "guide_ring", (0, 0, 1.55), (1, 1, 1), material=GLOW["path"], parent=gd, major_radius=0.32, minor_radius=0.03)
for sx in (-0.13, 0.13):
    add("sphere", f"guide_eye{sx}", (sx, -0.38, 0.85), (0.05, 0.04, 0.06), material=M["ink"], parent=gd, segments=16, ring_count=8)

# Paths of light from the gate through the centre to each station
def path(name, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy)
    add("cube", name, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.014), (L / 2, 0.06, 0.008), (0, 0, math.atan2(dy, dx)), material=GLOW["path"], parent=root)
for k, loc in {"guard": (GX, GY), "rules": (-3.4, 2.9), "clinic": (3.1, 2.6), "twin": (0, 3.4), "pharmacy": (-2.6, -2.7)}.items():
    path(f"path_{k}", (0, 0), loc)

# Plant for life
add("cyl", "plant_pot", (2.2, -3.4, 0.25), (0.25, 0.25, 0.25), material=M["pot"], parent=root, vertices=32)
for i in range(6):
    a = i * math.pi / 3
    add("sphere", f"plant_leaf{i}", (2.2 + 0.12 * math.cos(a), -3.4 + 0.12 * math.sin(a), 0.75 + 0.08 * (i % 2)), (0.12, 0.12, 0.32), (0.4 * math.cos(a), 0.4 * math.sin(a), 0), material=M["plant"], parent=root, segments=16, ring_count=8)

export_glb(os.path.join(OUT, "room.glb"))

# Poster render: soft studio light, isometric camera
gpu_cycles(sc, samples=128)
sc.world = bpy.data.worlds.new("w"); sc.world.use_nodes = True
sc.world.node_tree.nodes["Background"].inputs[0].default_value = (0.035, 0.06, 0.1, 1)
sc.world.node_tree.nodes["Background"].inputs[1].default_value = 0.6
for name, loc, energy, size in (("key", (6, -6, 9), 2200, 6), ("fill", (-6, -3, 6), 700, 5), ("rim", (2, 7, 7), 900, 4)):
    l = bpy.data.lights.new(name, "AREA"); l.energy = energy; l.size = size
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc; look_at(o, (0, 0, 0))
cam = bpy.data.cameras.new("cam"); cam.type = "ORTHO"; cam.ortho_scale = 15.5
co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); co.location = (11, -11, 10.5); look_at(co, (-0.3, 0.6, 0.6)); sc.camera = co
render_webp(sc, os.path.join(OUT, "room-poster.webp"), 1600, 1100, quality=80)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "room.blend"))
print("ROOM_DONE")
