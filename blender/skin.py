# Cinematic healing sequence: a cross-section of skin (deep skin tone) that settles from day 0 to day 28.
# Renders 48 WebP frames to out/heal/ for scroll-scrubbing on the start screen.
import bpy, math, os, sys, random
sys.path.insert(0, os.path.dirname(__file__))
from common import *

random.seed(7)
sc = reset()
N = 48
sc.frame_start, sc.frame_end = 1, N

def keyed(m, inp, frames_vals):
    b = m.node_tree.nodes["Principled BSDF"].inputs[inp]
    for f, v in frames_vals:
        b.default_value = v; b.keyframe_insert("default_value", frame=f)

# Layers (a block, front face is the cut)
epi = mat("epidermis", (0.22, 0.09, 0.05, 1), rough=0.4)
bs = epi.node_tree.nodes["Principled BSDF"]
bs.inputs["Subsurface Weight"].default_value = 0.08
bs.inputs["Coat Weight"].default_value = 0.4
# Skin tone: medium-deep (default, Fitzpatrick IV-V), light (I-III) or deep (VI). Set REBOUND_TONE.
TONE = os.environ.get("REBOUND_TONE", "medium")
TONES = {
    "medium": ([(1, (0.32, 0.06, 0.04, 1)), (18, (0.22, 0.08, 0.05, 1)), (N, (0.15, 0.075, 0.045, 1))], [(1, 1.8), (12, 0.9), (26, 0.2), (N, 0.0)]),
    "light": ([(1, (0.80, 0.16, 0.12, 1)), (18, (0.74, 0.33, 0.25, 1)), (N, (0.70, 0.45, 0.36, 1))], [(1, 1.4), (12, 0.7), (26, 0.15), (N, 0.0)]),
    # On deep skin, irritation reads as darker and violet-brown more than red, so the glow is weaker.
    "deep": ([(1, (0.11, 0.025, 0.03, 1)), (18, (0.075, 0.032, 0.024, 1)), (N, (0.052, 0.028, 0.018, 1))], [(1, 1.0), (12, 0.5), (26, 0.12), (N, 0.0)]),
}
keyed(epi, "Base Color", TONES[TONE][0])
keyed(epi, "Emission Color", [(1, (1.0, 0.35, 0.2, 1)), (N, (1.0, 0.35, 0.2, 1))])
keyed(epi, "Emission Strength", TONES[TONE][1])
derm = mat("dermis", (0.66, 0.25, 0.27, 1), rough=0.6)
derm.node_tree.nodes["Principled BSDF"].inputs["Subsurface Weight"].default_value = 0.15
keyed(derm, "Base Color", [(1, (0.72, 0.18, 0.20, 1)), (N, (0.60, 0.30, 0.31, 1))])
hypo = mat("hypodermis", (0.93, 0.80, 0.55, 1), rough=0.5)
fiber = mat("collagen", (0.95, 0.86, 0.80, 1), rough=0.4)
repair = mat("repair", (0.1, 0.75, 0.82, 1), rough=0.2, emit=(0.15, 0.85, 0.95, 1), strength=6.0)
keyed(repair, "Emission Strength", [(1, 1.0), (10, 8.0), (28, 5.0), (N, 1.0)])

W, D = 4.0, 2.6
add("cube", "hypo", (0, 0, -1.05), (W / 2, D / 2, 0.45), material=hypo, bevel=0.05)
for i in range(70):
    add("sphere", f"fat{i}", (random.uniform(-1.9, 1.9), -D / 2 + 0.02, random.uniform(-1.4, -0.7)), (0.18, 0.06, 0.18), material=hypo, segments=16, ring_count=8)
add("cube", "derm", (0, 0, -0.25), (W / 2, D / 2, 0.36), material=derm, bevel=0.03)
# Collagen fibres on the cut face
for i in range(16):
    z = random.uniform(-0.5, -0.02); x0 = random.uniform(-1.0, 1.0)
    bpy.ops.curve.primitive_bezier_curve_add(location=(x0, -D / 2 - 0.005, z))
    cu = bpy.context.active_object; cu.name = f"fiber{i}"
    cu.data.bevel_depth = 0.018; cu.data.materials.append(fiber); cu.scale = (random.uniform(0.5, 0.9), 1, random.uniform(0.15, 0.35))
    cu.rotation_euler = (math.radians(90), 0, 0)
epi_o = add("cube", "epi", (0, 0, 0.17), (W / 2, D / 2, 0.06), material=epi, bevel=0.02)
# Surface texture via displacement-free subdivided bumps (small spheres)
for i in range(120):
    add("sphere", f"bump{i}", (random.uniform(-1.95, 1.95), random.uniform(-1.25, 1.25), 0.23), (0.07, 0.07, 0.015), material=epi, segments=12, ring_count=6)
# Micro-channels from the procedure: close over the days
chans = []
for i in range(14):
    x, y = -1.7 + i * 0.26, random.uniform(-0.9, 0.9)
    o = add("cyl", f"chan{i}", (x, y, 0.12), (0.035, 0.035, 0.22), material=mat("chan", (0.08, 0.02, 0.02, 1), rough=0.6), vertices=16)
    chans.append(o)
    for f, s in ((1, 1.0), (10, 0.75), (22, 0.3), (32, 0.02), (N, 0.0)):
        o.scale = (0.035 * max(s, 0.001), 0.035 * max(s, 0.001), 0.22 * max(s, 0.001)); o.keyframe_insert("scale", frame=f)
# Repair particles rising into the channels
for i in range(40):
    x, y = random.uniform(-1.8, 1.8), -D / 2 - 0.05
    o = add("sphere", f"cell{i}", (x, y, -0.5), (0.03, 0.03, 0.03), material=repair, segments=10, ring_count=6)
    start = random.randint(1, 20)
    o.location.z = -0.55; o.keyframe_insert("location", index=2, frame=start)
    o.location.z = random.uniform(0.0, 0.18); o.keyframe_insert("location", index=2, frame=start + random.randint(10, 22))

# Studio: dark backdrop, warm key, teal rim
gpu_cycles(sc, samples=48)
sc.world = bpy.data.worlds.new("w"); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes["Background"]; bg.inputs[0].default_value = (0.02, 0.035, 0.06, 1); bg.inputs[1].default_value = 0.5
add("plane", "floor", (0, 0, -1.55), (20, 20, 1), material=mat("backdrop", (0.03, 0.05, 0.08, 1), rough=0.6))
for name, loc, energy, size, col in (("key", (-4, -6, 5), 1400, 5, (1, 0.92, 0.85)), ("rim", (5, 4, 4), 1600, 3, (0.4, 0.85, 0.9)), ("fill", (6, -5, 1), 300, 6, (0.8, 0.85, 1))):
    l = bpy.data.lights.new(name, "AREA"); l.energy = energy; l.size = size; l.color = col
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc; look_at(o, (0, 0, 0))
cam = bpy.data.cameras.new("cam"); cam.lens = 55
co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
pivot = empty("pivot", (0, 0, -0.2)); co.parent = pivot; co.location = (0, -8.2, 3.4); look_at(co, (0, 0, -0.35))
pivot.rotation_euler = (0, 0, math.radians(-18)); pivot.keyframe_insert("rotation_euler", frame=1)
pivot.rotation_euler = (0, 0, math.radians(14)); pivot.keyframe_insert("rotation_euler", frame=N)

outdir = os.path.join(OUT, "heal" if TONE == "medium" else "heal-" + TONE); os.makedirs(outdir, exist_ok=True)
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 960, 540, 100
sc.render.image_settings.file_format = "WEBP"; sc.render.image_settings.quality = 74; sc.render.image_settings.color_mode = "RGB"
sc.render.filepath = os.path.join(outdir, "f")
bpy.ops.render.render(animation=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "skin-" + TONE + ".blend"))
print("SKIN_DONE")
