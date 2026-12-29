"""The digital bag, in two layers so the products can stand inside it. python bag.py OUT"""
import os, sys
os.environ["ONLY"] = "none"; HERE = os.path.dirname(os.path.abspath(__file__)); OUTD = sys.argv[1]
src = open(os.path.join(HERE, "faces.py")).read().split("\nonly = os.environ")[0].replace("__file__", "HERE + '/faces.py'"); exec(src)
for side in ("back", "front"):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = 1120, 640; s.render.engine = "CYCLES"; s.cycles.samples = 28; s.cycles.use_denoising = True; s.render.film_transparent = True; s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Punchy"; s.view_settings.exposure = .5
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = hexc("#ffe6d2"); w.node_tree.nodes["Background"].inputs[1].default_value = .7
    red = mat("bag", "#a23b52", .55, coat=.25, sss=.05, bump=.12); lin = mat("lin", "#5a1a2b", .85); cream = mat("cream", "#fff0d6", .6); gold = mat("gold", "#f2b24a", .3, coat=.6)
    n, H = 72, 1.55 if side == "front" else 2.25; sg = -1 if side == "front" else 1
    def at(a, t):
        W = 2.62 + .16 * sin(pi * min(1, t * 1.05)) - .10 * t; D = (.95 if side == "front" else .8) * (1 - .25 * t) * (.72 + .28 * min(1, t * 4)); k = .62
        x = W * math.copysign(abs(cos(a)) ** k, cos(a)) * (.9 + .1 * min(1, t * 5)); y = sg * D * abs(sin(a)) ** .8; z = H * t + (.05 * sin(a * 7 + 1) * t if side == "front" else 0) + (.10 * sin(a) if side == "front" and t > .9 else 0) * -1; return (x, y, z)
    R = 16; v = [at(pi * i / n, j / R) for i in range(n + 1) for j in range(R + 1)]
    o = mesh("bag", v, [(i * (R + 1) + j, i * (R + 1) + j + R + 1, i * (R + 1) + j + R + 2, i * (R + 1) + j + 1) for i in range(n) for j in range(R)], red if side == "front" else lin); q = o.modifiers.new("s", "SOLIDIFY"); q.thickness = .07; q.offset = 0
    ang = lambda u: math.acos(math.copysign(abs(u) ** (1 / .62), u))
    for i in range(1, 104):  # zip teeth along the rim, evenly spaced
        p = at(ang(1 - i / 52), 1); ball((p[0], p[1] - .02, p[2] + .02), (.035, .03, .05), gold if i % 2 else cream, None, 10)
    if side == "front":
        for i in range(2, 33):  # stitches
            a = b = at(ang(1 - i / 17), .84); m = [(a[k] + b[k]) / 2 for k in range(3)]; ball((m[0], m[1] - .05, m[2]), (.055, .02, .014), cream, None, 10)
        c = at(pi / 2, .42); c = (c[0], c[1] - .16, c[2]); [ball((c[0], c[1] - .03, c[2]), r, m_, None, 48) for r, m_ in (((.44, .05, .44), cream), ((.36, .075, .36), gold), ((.29, .09, .29), cream))]
        f = Face(None, .12, .062, c[2] + .03, c[1] - .13, True, "#2a1626", -.11, .07); f.set(1, smile=1.4, brow=.2)
        z = at(pi * .06, 1); ball((z[0] + .02, z[1] - .12, z[2] - .16), (.07, .05, .16), gold, None, 20); ball((z[0] + .02, z[1] - .12, z[2] - .36), .09, cream, None, 20)
    light((-3, -5.5, 5.5), (0, 0, .8), 520, 3.2, "#fff0dc"); light((5, -4, 2.4), (0, 0, .8), 150, 3, "#ffd6e0"); light((2.5, 3, 5), (0, 0, 1), 330, 2, "#c3d4ff")
    c = bpy.data.cameras.new("c"); cam = link(bpy.data.objects.new("c", c)); s.camera = cam; c.lens = 62; L = Vector((0, -10.6, 2.6)); cam.location = L; cam.rotation_euler = (L - Vector((0, 0, 1.12))).to_track_quat("Z", "Y").to_euler()
    s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"; q = f"{OUTD}/bag-{side}.png"; s.render.filepath = q; bpy.ops.render.render(write_still=True); Image.open(q).resize((840, 480), Image.LANCZOS).save(q.replace(".png", ".webp"), quality=84)
