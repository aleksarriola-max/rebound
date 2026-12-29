"""One small character per kind of product, awake and asleep. python faces.py OUT   Uses the shapes of night.py."""
import sys, os
sys.argv = [sys.argv[0], "--clip", "none", "--out", sys.argv[1]]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "night.py")).read().rsplit("\nmain()", 1)[0]; exec(src)
from PIL import Image
OUT = O["out"]; os.makedirs(OUT, exist_ok=True)
def cap(z, r, c, h=.3): lathe(smoothp([(0, z), (r, z), (r + .02, z + .04), (r + .02, z + h - .05), (r - .04, z + h), (0, z + h)], 5), mat("cap" + c, c, .35, coat=.5))
def label(R, z0, z1, a=1.9):
    n = 40; v = [(R * cos(-pi / 2 + (i / n - .5) * a), R * sin(-pi / 2 + (i / n - .5) * a), z0 + j / 6 * (z1 - z0)) for i in range(n + 1) for j in range(7)]
    o = mesh("lab", v, [(i * 7 + j, i * 7 + j + 7, i * 7 + j + 8, i * 7 + j + 1) for i in range(n) for j in range(6)], mat("label", "#fff3e0", .55)); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = .02; s.offset = 1
def nightcap(z, k=1.0):
    e = empty((0, 0, z)); e.scale = (k,) * 3; a1, a2 = mat("hat1", "#3d56b8", .8, bump=.2), mat("hat2", "#fff3e0", .8, bump=.2); P = [Vector((0, 0, .1)), Vector((-.10, 0, .45)), Vector((-.42, -.04, .70)), Vector((-.78, -.1, .42))]
    B = lambda t: P[0] * (1 - t) ** 3 + P[1] * 3 * (1 - t) ** 2 * t + P[2] * 3 * (1 - t) * t * t + P[3] * t ** 3; N, S = 36, 40; v = []
    for i in range(N + 1):
        t = i / N; c = B(t); d = (B(min(1, t + .01)) - B(max(0, t - .01))).normalized(); sx = Vector((0, 1, 0)).cross(d).normalized(); sy = d.cross(sx); r = .36 * (1 - t) ** .75 + .035; v += [tuple(c + sx * r * cos(2 * pi * j / S) + sy * r * sin(2 * pi * j / S)) for j in range(S)]
    h = mesh("hat", v, [(i * S + j, i * S + (j + 1) % S, (i + 1) * S + (j + 1) % S, (i + 1) * S + j) for i in range(N) for j in range(S)], a1, e); h.data.materials.append(a2)
    for q in h.data.polygons: q.material_index = (q.index // S // 4) % 2
    ball(P[3] + Vector((-.04, 0, -.05)), .13, a2, e, 24); lathe(smoothp([(.33, 0), (.41, .02), (.42, .12), (.36, .17), (.30, .12)], 5), a2, e)
def bottle(c, H=1.3, R=.6, top="drop", capc="#34202e", lab=True):
    lathe(smoothp([(0, 0), (R - .1, 0), (R, .07), (R + .02, .3), (R + .02, H - .35), (R - .06, H - .1), (.28, H + .06), (.24, H + .14)], 7), mat("b" + c, c, .18, coat=1, sss=.2))
    if lab: label(R + .035, .2, H - .38)
    f = Face(None, .2, .09, H * .52, -R - .055, True, "#2a1626", -.19, .1); [ball((k * .35, -R * .93 - .03, H * .52 - .15), (.07, .02, .045), mat("blushR", "#f29a7e", .8)) for k in (-1, 1)]
    cap(H + .1, .3, capc, .3)
    if top == "drop": lathe(smoothp([(.13, H + .38), (.15, H + .5), (.2, H + .66), (.17, H + .84), (0, H + .92)], 6), mat("rub", "#4a2d40", .5)); return f, H + .38
    if top == "pump": lathe([(.07, H + .38), (.07, H + .66)], mat("cap" + capc, capc)); box(-.34, .16, -.09, .09, H + .62, H + .78, mat("cap" + capc, capc, .35, coat=.5), .06); return f, H + .38
    return f, H + .38
def jar(c, lid):
    lathe(smoothp([(0, 0), (.62, 0), (.74, .08), (.76, .35), (.71, .66), (.62, .72)], 7), mat("b" + c, c, .2, coat=1, sss=.2)); lathe(smoothp([(0, .70), (.72, .70), (.78, .75), (.78, .95), (.70, 1.03), (0, 1.05)], 6), mat("cap" + lid, lid, .3, coat=.8))
    f = Face(None, .21, .088, .42, -.745, False, "#2a1626", -.16, .095); [ball((k * .37, -.67, .29), (.07, .025, .045), mat("blushR", "#f29a7e", .8)) for k in (-1, 1)]; return f, .98
def tube_(c, capc="#fff3e0"):
    n = 44; v = []
    for i in range(15):
        t = i / 14; w = .42 + .12 * t; d = .36 * (1 - t) ** .6 + .035; v += [(w * math.copysign(abs(cos(2 * pi * j / n)) ** .8, cos(2 * pi * j / n)), d * sin(2 * pi * j / n), .3 + t * 1.3) for j in range(n)]
    m = mat("b" + c, c, .24, coat=.9, sss=.15); mesh("tube", v, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(14) for j in range(n)], m); box(-.55, .55, -.055, .055, 1.58, 1.7, m, .03); lathe(smoothp([(0, 0), (.36, 0), (.39, .05), (.39, .32), (0, .34)], 5), mat("cap" + capc, capc, .35, coat=.5))
    f = Face(None, .18, .082, .92, -.285, False, "#2a1626", -.15, .085); [ball((k * .31, -.255, .79), (.06, .03, .04), mat("blushR", "#f29a7e", .8)) for k in (-1, 1)]; return f, 1.62
KIND = {"cleanser": lambda: bottle("#8FC7E8", 1.45, .56, "pump", "#ffffff"), "moist": lambda: jar("#F4A6B7", "#fff3e0"), "calm": lambda: jar("#BFE3DC", "#2f8f8a"), "spf": lambda: tube_("#F6B93B"), "ha": lambda: bottle("#7FA8F0", 1.15, .56, "drop", "#fff3e0"), "vc": lambda: bottle("#F9A54A", 1.05, .6, "drop", "#7c2f3e"),
        "nia": lambda: bottle("#A98BE0", 1.25, .54, "drop", "#34202e"), "ret": lambda: bottle("#d9702a", 1.42, .6, "drop"), "aha": lambda: bottle("#8DBB4C", 1.5, .52, "none", "#fff3e0"), "bha": lambda: bottle("#4FA3A0", 1.35, .52, "none", "#fff3e0"), "bpo": lambda: tube_("#E0596B"), "mask": lambda: jar("#B78A66", "#34202e"), "other": lambda: bottle("#C9BCC6", 1.2, .56, "none", "#8a7a86"), "eye": lambda: tube_("#C6B3F2", "#a98be0"), "toner": lambda: bottle("#BFE6EE", 1.6, .5, "none", "#ffffff"), "lip": lambda: jar("#F28C8C", "#d9465f")}
only = os.environ.get("ONLY", "").split(",") if os.environ.get("ONLY") else KIND
for k in only:
    for asleep in (False, True):
        bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.resolution_x = s.render.resolution_y = 448; s.render.engine = "CYCLES"; s.cycles.samples = 24; s.cycles.use_denoising = True; s.render.film_transparent = True; s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Punchy"; s.view_settings.exposure = .55
        w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = hexc("#ffe6d2"); w.node_tree.nodes["Background"].inputs[1].default_value = .7
        f, top = KIND[k](); f.set(0 if asleep else 1, smile=.8 if asleep else 1.4, brow=.2)
        if asleep: nightcap(top - (.0 if k in ("moist", "calm", "mask") else .02), 1.0 if k in ("moist", "calm", "mask") else .92)
        light((-3, -4.5, 5), (0, 0, .8), 330, 2.6, "#fff0dc"); light((4, -3, 2), (0, 0, .8), 90, 3, "#ffd6e0"); light((2.5, 3, 4), (0, 0, 1), 260, 2, "#c3d4ff")
        c = bpy.data.cameras.new("c"); cam = link(bpy.data.objects.new("c", c)); s.camera = cam; c.lens = 75; c.shift_x, c.shift_y = -.024, -.03; L = Vector((.5, -7.2, 1.9)); cam.location = L; cam.rotation_euler = (L - Vector((-.05, 0, 1.12))).to_track_quat("Z", "Y").to_euler()
        s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"; q = f"{OUT}/{k}{'-z' if asleep else ''}.png"; s.render.filepath = q; bpy.ops.render.render(write_still=True); Image.open(q).resize((336, 336), Image.LANCZOS).save(q.replace(".png", ".webp"), quality=84); os.remove(q)
