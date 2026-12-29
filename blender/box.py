"""The parcel of a demo order, in two layers like the bag, and three more kinds of product. python box.py OUT"""
import os, sys
os.environ["ONLY"] = "none"; HERE = os.path.dirname(os.path.abspath(__file__)); OUTD = sys.argv[1]
src = open(os.path.join(HERE, "faces.py")).read().split("\nonly = os.environ")[0].replace("__file__", "HERE + '/faces.py'"); exec(src)
for side in ("back", "front"):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = 1120, 640; s.render.engine = "CYCLES"; s.cycles.samples = 28; s.cycles.use_denoising = True; s.render.film_transparent = True; s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Punchy"; s.view_settings.exposure = .5
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = hexc("#ffe6d2"); w.node_tree.nodes["Background"].inputs[1].default_value = .7
    card = mat("card", "#d9a066", .85, bump=.15); dark = mat("dark", "#8a5a32", .95); tape = mat("tape", "#fff0d6", .5); gold = mat("gold", "#a23b52", .5)
    if side == "front":
        box(-2.3, 2.3, -.95, -.82, 0, 1.45, card, .05); box(-.34, .34, -.99, -.93, 0, 1.46, tape, .02)
        fl = box(-2.28, 2.28, -1.75, -.9, 1.36, 1.43, card, .04)
        c = (0, -1.0, .72); [ball((c[0], c[1] - .03, c[2]), r, m_, None, 48) for r, m_ in (((.44, .05, .44), tape), ((.36, .075, .36), gold), ((.29, .09, .29), tape))]
        f = Face(None, .12, .062, c[2] + .03, c[1] - .13, True, "#2a1626", -.11, .07); f.set(1, smile=1.4, brow=.2)
    else:
        box(-2.3, 2.3, .82, .95, 0, 1.9, dark, .05); box(-2.3, -2.18, -.9, .9, 0, 1.45, dark, .04); box(2.18, 2.3, -.9, .9, 0, 1.45, dark, .04); box(-2.3, 2.3, .85, .98, 1.45, 2.25, card, .05)
    light((-3, -5.5, 5.5), (0, 0, .8), 520, 3.2, "#fff0dc"); light((5, -4, 2.4), (0, 0, .8), 150, 3, "#ffd6e0"); light((2.5, 3, 5), (0, 0, 1), 330, 2, "#c3d4ff")
    c = bpy.data.cameras.new("c"); cam = link(bpy.data.objects.new("c", c)); s.camera = cam; c.lens = 62; L = Vector((0, -10.6, 2.6)); cam.location = L; cam.rotation_euler = (L - Vector((0, 0, 1.12))).to_track_quat("Z", "Y").to_euler()
    s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"; q = f"{OUTD}/box-{side}.png"; s.render.filepath = q; bpy.ops.render.render(write_still=True); Image.open(q).resize((840, 480), Image.LANCZOS).save(q.replace(".png", ".webp"), quality=84)
