"""REBOUND's world: a bathroom shelf at night. Ren is a bottle who sleeps until the clinic's date.
  python night.py --clip sleep --out DIR [--size 1280x960] [--samples 48] [--frames 0,30,60]
Clay and glass, original shapes, no brands, no real people."""
import bpy, math, os, sys, random
from mathutils import Vector
A = sys.argv[1:] if "--" not in sys.argv else sys.argv[sys.argv.index("--") + 1:]
O = {A[i][2:]: A[i + 1] for i in range(0, len(A) - 1, 2)}
pi, sin, cos = math.pi, math.sin, math.cos
FPS, LEN = 24, {"sleep": 96, "no": 72, "wait": 72, "tap": 60, "wake": 84, "worse": 72, "calm": 72, "stamp": 72}

def hexc(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)
def mat(name, col, rough=.45, coat=0, sss=0, emit=0, bump=0, trans=0):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = hexc(col); b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .12
    if sss: b.inputs["Subsurface Weight"].default_value = sss; b.inputs["Subsurface Radius"].default_value = (.25, .1, .06); b.inputs["Subsurface Scale"].default_value = .12
    if emit: b.inputs["Emission Color"].default_value = hexc(col); b.inputs["Emission Strength"].default_value = emit
    if trans: b.inputs["Transmission Weight"].default_value = trans
    if bump:
        n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 9; n.inputs["Detail"].default_value = 3
        u = nt.nodes.new("ShaderNodeBump"); u.inputs["Strength"].default_value = bump; u.inputs["Distance"].default_value = .03
        nt.links.new(n.outputs[0], u.inputs["Height"]); nt.links.new(u.outputs[0], b.inputs["Normal"])
    return m
def link(o, p=None):
    bpy.context.scene.collection.objects.link(o)
    if p: o.parent = p
    return o
def empty(loc=(0, 0, 0), p=None, name="e"):
    o = link(bpy.data.objects.new(name, None), p); o.location = loc; return o
def mesh(name, v, f, m, p=None, loc=(0, 0, 0), smooth=True, sub=0, bev=0):
    d = bpy.data.meshes.new(name); d.from_pydata(v, [], f); d.update(); d.materials.append(m)
    if smooth: d.polygons.foreach_set("use_smooth", [True] * len(d.polygons))
    o = link(bpy.data.objects.new(name, d), p); o.location = loc
    if bev: b = o.modifiers.new("b", "BEVEL"); b.width = bev; b.segments = 5
    if sub: s = o.modifiers.new("s", "SUBSURF"); s.levels = s.render_levels = sub
    return o
def ball(loc, r, m, p=None, seg=40, rot=(0, 0, 0)):
    r = (r, r, r) if isinstance(r, (int, float)) else r; v = [(0, 0, 1)]; n = seg // 2
    for i in range(1, n):
        a = pi * i / n; v += [(sin(a) * cos(2 * pi * j / seg), sin(a) * sin(2 * pi * j / seg), cos(a)) for j in range(seg)]
    v.append((0, 0, -1)); f = [(0, 1 + j, 1 + (j + 1) % seg) for j in range(seg)]
    for i in range(n - 2):
        for j in range(seg): a, b = 1 + i * seg + j, 1 + i * seg + (j + 1) % seg; f.append((a, a + seg, b + seg, b))
    k = len(v) - 1; f += [(k, 1 + (n - 2) * seg + (j + 1) % seg, 1 + (n - 2) * seg + j) for j in range(seg)]
    o = mesh("ball", v, f, m, p, loc); o.scale = r; o.rotation_euler = rot; return o
def lathe(prof, m, p=None, loc=(0, 0, 0), seg=72):
    v = [(r * cos(2 * pi * j / seg), r * sin(2 * pi * j / seg), z) for r, z in prof for j in range(seg)]
    f = [(i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j) for i in range(len(prof) - 1) for j in range(seg)]
    return mesh("lathe", v, f, m, p, loc)
def smoothp(pts, n=8):
    out = []
    for i in range(len(pts) - 1):
        a, b, c, d = pts[max(i - 1, 0)], pts[i], pts[i + 1], pts[min(i + 2, len(pts) - 1)]
        for k in range(n):
            t = k / n; out.append(tuple(.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3) for q in (0, 1)))
    return out + [pts[-1]]
def box(x0, x1, y0, y1, z0, z1, m, bev=.02, p=None):
    v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    return mesh("box", v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, p, smooth=True, bev=bev)
def tube(pts, r, m, p=None, taper=None):
    c = bpy.data.curves.new("t", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 8; c.use_fill_caps = True
    s = c.splines.new("BEZIER"); s.bezier_points.add(len(pts) - 1)
    for i, q in enumerate(pts):
        b = s.bezier_points[i]; b.co = q; b.handle_left_type = b.handle_right_type = "AUTO"
        if taper: b.radius = taper[i]
    c.materials.append(m); return link(bpy.data.objects.new("t", c), p)
def setpts(o, pts):
    for b, q in zip(o.data.splines[0].bezier_points, pts): b.co = q
def light(loc, to, w, size, col, name="l"):
    d = bpy.data.lights.new(name, "AREA"); d.energy = w; d.size = size; d.color = hexc(col)[:3]; o = link(bpy.data.objects.new(name, d)); o.location = loc
    o.rotation_euler = (Vector(loc) - Vector(to)).to_track_quat("Z", "Y").to_euler(); return o
def ease(t): t = max(0, min(1, t)); return t * t * (3 - 2 * t)
def seg(f, a, b): return ease((f - a) / max(1, b - a))
def spring(f, a, d=16, k=1.0): # overshoot then settle
    t = (f - a) / d
    return 0 if t <= 0 else 1 - math.exp(-4.2 * t) * cos(7.5 * t) * k

# ---------- the world ----------
def wall_text(): pass
def world(day):
    s = bpy.context.scene; w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True
    bg = w.node_tree.nodes["Background"]; bg.inputs[0].default_value = hexc("#ffd9bf" if day else "#2b3a78"); bg.inputs[1].default_value = .55 if day else .30
    wall = mat("wall", "#e98f6b" if day else "#c8644f", .8, bump=.10); tile = mat("tile", "#f7e6d2", .28, coat=.5); top = mat("top", "#f3e3cf", .35, coat=.3, bump=.05)
    box(-9, 9, 2.6, 3.0, -4, 8, wall, 0)
    # scalloped tiles behind the shelf
    for r in range(-2, 3):
        for c in range(-9, 10):
            x = c * .72 + (.36 if r % 2 else 0); lathe(smoothp([(0, .05), (.30, .05), (.345, .02), (.35, -.03)], 4), tile, None, (0, 0, 0), 32).matrix_world = __import__("mathutils").Matrix.Translation((x, 2.58, .30 + r * .56)) @ __import__("mathutils").Matrix.Rotation(pi / 2, 4, "X")
    box(-9, 9, 2.44, 2.62, 1.78, 1.92, mat("trim", "#7c2f3e", .4, coat=.4), .05)
    box(-9, 9, -1.7, .32, -.5, 0, top, .12)
    box(-9, 9, -1.55, .2, -4, -.5, mat("cab", "#7c2f3e", .5, coat=.3, bump=.05), .02)
    # round window
    W = empty((2.75, 2.5, 3.55)); fr = mat("frame", "#f7e6d2", .35, coat=.4)
    lathe([(0, 0), (1.02, 0)], mat("skyD" if day else "skyN", "#ffcf8f" if day else "#152457", .9, emit=.45 if day else .55), W).rotation_euler = (pi / 2, 0, 0)
    lathe(smoothp([(1.0, -.02), (1.0, .14), (1.08, .2), (1.2, .16), (1.24, -.02)], 5), fr, W).rotation_euler = (pi / 2, 0, 0)
    if day: ball((.1, -.02, -.25), (.42, .05, .42), mat("sun", "#ffe08a", .8, emit=1.6), W)
    else:
        ball((.28, -.03, .2), (.36, .05, .36), mat("moon", "#ffe9b8", .8, emit=1.1), W)
        for x, z, r in ((-.5, .45, .05), (-.25, -.35, .035), (.55, -.5, .045), (-.65, -.1, .03), (.0, .7, .03)): ball((x, -.03, z), (r, .02, r), mat("star", "#fff6df", .8, emit=3), W, 16)
    # lamp and plant
    L = empty((4.25, -.15, 0)); lathe(smoothp([(.0, 0), (.42, 0), (.44, .08), (.12, .16), (.09, .7), (.09, 1.15)], 6), mat("brass", "#d99a3e", .3, coat=.3), L)
    lathe(smoothp([(.72, 1.0), (.66, 1.3), (.46, 1.72), (.38, 1.82)], 6), mat("shadeD" if day else "shadeN", "#ffe2ae", .7, emit=.15 if day else 2.6), L)
    P = empty((-3.95, -.35, 0)); lathe(smoothp([(0, 0), (.42, 0), (.52, .3), (.56, .78), (.48, .8), (.44, .7), (0, .7)], 6), mat("pot", "#2f6f73", .35, coat=.5), P)
    for i in range(9):
        a = i * 2.4; h = 1.5 + .5 * sin(i * 1.7); q = [(.05 * cos(a), .05 * sin(a), .7), (.3 * cos(a), .3 * sin(a), .7 + h * .5), (.75 * cos(a), .5 * sin(a), .7 + h)]
        tube(q, .16, mat("leaf", "#4f9a6d", .45, coat=.3), P, (.25, 1, .05))
    if day: light((3.4, -4.5, 6.5), (0, 0, 1), 620, 3.2, "#fff0dc"); light((-6, -4, 3.5), (0, 0, 1.4), 260, 4, "#ffd6e0"); light((2.7, 1.6, 4.2), (-1, 0, .6), 170, 1.2, "#ffcf8f")
    else:
        light((4.1, -.6, 3.0), (-.6, -.2, .8), 210, 1.0, "#ffb765"); light((-5.5, -5, 4.6), (0, 0, 1.2), 330, 3.4, "#93a8ff"); light((1.6, -6, 4.2), (0, 0, 1.2), 300, 3.2, "#ffe3cb"); light((-1.5, 1.9, 5.0), (-1.2, 0, 1.6), 130, 1.2, "#c3b4ff")

class Face:
    """Two eyes, brows and a mouth on a flat-ish front (looking at -y)."""
    def __init__(s, p, w=.17, r=.085, z=0, y=0, brow=True, ink="#2a1626", mouthz=-.20, mw=.11):
        s.w, s.r, s.y, s.z, s.mz, s.mw = w, r, y, z, mouthz, mw; s.ink = mat("ink" + ink, ink, .25, coat=.8); s.white = mat("glint", "#ffffff", .3, emit=1.4); s.p = p
        s.eyes = []; s.lids = []; s.brows = []
        for k in (-1, 1):
            e = empty((k * w, y, z), p); ball((0, 0, 0), (r, r * .45, r * 1.22), s.ink, e, 28); ball((-r * .3, -r * .42, r * .45), r * .27, s.white, e, 14); ball((r * .34, -r * .4, -r * .4), r * .13, s.white, e, 12); s.eyes.append(e)
            s.lids.append(tube([(k * w - r * 1.1, y - .01, z), (k * w, y - .035, z - r * .6), (k * w + r * 1.1, y - .01, z)], r * .2, s.ink, p))
            b = tube([(-r * 1.1, 0, -.01), (0, -.02, .02), (r * 1.1, 0, -.01)], r * .22, s.ink, p, (.5, 1, .5)); b.location = (k * w, y, z + r * 2.1); b.hide_render = not brow; s.brows.append(b)
        s.mouth = tube([(-mw, 0, 0), (0, -.02, -.05), (mw, 0, 0)], r * .24, s.ink, p); s.mouth.location = (0, y, z + mouthz)
        s.open = ball((0, y + .005, z + mouthz - .02), (mw * .8, .03, .001), mat("mouthin", "#7a1f35", .5), p, 28)
    def set(s, open=1, look=(0, 0), smile=1, talk=0, brow=0, worry=0, one=None):
        for i, (e, l) in enumerate(zip(s.eyes, s.lids)):
            v = open if one is None or i == one else 0
            e.scale = (1, 1, max(v, .02)); e.hide_render = v < .22; l.hide_render = v >= .22; k = -1 if i == 0 else 1
            e.location = (k * s.w + look[0] * s.r * .55, s.y, s.z + look[1] * s.r * .5)
            s.brows[i].location = (k * s.w, s.y, s.z + s.r * (2.1 + .7 * brow)); s.brows[i].rotation_euler = (0, k * (.45 * worry), 0)
        m = s.mw; setpts(s.mouth, [(-m, 0, .03 * smile), (0, -.02, -.055 * smile), (m, 0, .03 * smile)]); s.mouth.hide_render = talk > .15; s.open.hide_render = talk <= .15; s.open.scale = (s.mw * (.72 + .30 * max(0, smile)), .03, s.mw * talk * .95 + .001)

class Ren:
    H = 1.62
    def __init__(s, loc):
        s.base = Vector(loc); s.root = empty(loc); s.body = empty((0, 0, 0), s.root); am = mat("amber", "#d9702a", .16, coat=1, sss=.25)
        lathe(smoothp([(0, 0), (.50, 0), (.60, .06), (.63, .3), (.63, .95), (.58, 1.22), (.40, 1.42), (.25, 1.5), (.24, 1.62)], 7), am, s.body)
        # label wraps the front and is his face
        lab = mat("label", "#fff3e0", .55, bump=.04); n = 40; R = .642; v, f = [], []
        for i in range(n + 1):
            a = -pi / 2 + (i / n - .5) * 1.95
            for j in range(11): z = .22 + j / 10 * .80; v.append((R * cos(a), R * sin(a), z))
        for i in range(n):
            for j in range(10): q = i * 11 + j; f.append((q, q + 11, q + 12, q + 1))
        o = mesh("lab", v, f, lab, s.body); so = o.modifiers.new("so", "SOLIDIFY"); so.thickness = .02; so.offset = 1
        s.face = Face(s.body, .20, .088, .72, -.655, True, "#3a1c12", -.19, .10)
        for k in (-1, 1): ball((k * .345, -.585, .56), (.075, .02, .05), mat("blushR", "#f29a7e", .8), s.body, 20)
        cap = mat("cap", "#34202e", .35, coat=.5); lathe(smoothp([(.27, 1.58), (.31, 1.6), (.31, 1.86), (.26, 1.92), (.0, 1.92)], 5), cap, s.body)
        for i in range(18): a = i * 2 * pi / 18; tube([(.312 * cos(a), .312 * sin(a), 1.63), (.312 * cos(a), .312 * sin(a), 1.84)], .013, cap, s.body)
        s.bulb = lathe(smoothp([(.13, 1.9), (.15, 2.0), (.2, 2.16), (.18, 2.34), (.08, 2.44), (0, 2.45)], 6), mat("rub", "#4a2d40", .55, coat=.2), s.body)
        # tag on a string
        s.tag = empty((.30, -.12, 1.52), s.body); st = mat("string", "#f6d9a8", .8); tube([(-.02, .1, .02), (.12, -.1, -.05), (.30, -.28, -.22)], .013, st, s.tag)
        t = empty((.34, -.33, -.40), s.tag); t.rotation_euler = (.1, .25, .25); s.disc = lathe(smoothp([(0, -.02), (.17, -.02), (.19, 0), (.17, .02), (0, .02)], 3), mat("tagm", "#fff3e0", .5), t); s.disc.rotation_euler = (pi / 2, 0, 0)
        s.ring = lathe(smoothp([(.10, .024), (.115, .034), (.13, .024)], 3), mat("tagring", "#2f6f73", .4, emit=.2), t); s.ring.rotation_euler = (pi / 2, 0, 0)
        # arms
        s.arms = [tube([(0, 0, 0)] * 3, .062, am, s.body, (1, .95, .9)) for _ in (0, 1)]; s.hands = [ball((0, 0, 0), .095, am, s.body, 24) for _ in (0, 1)]
        # nightcap
        s.hat = empty((0, 0, 1.88), s.body); a1, a2 = mat("hat1", "#3d56b8", .8, bump=.2), mat("hat2", "#fff3e0", .8, bump=.2); P = [Vector((0, 0, .1)), Vector((-.10, 0, .45)), Vector((-.42, -.04, .70)), Vector((-.78, -.1, .42))]; prev = []
        def B(t): u = 1 - t; return P[0] * u ** 3 + P[1] * 3 * u * u * t + P[2] * 3 * u * t * t + P[3] * t ** 3
        N, S = 36, 40; v = []
        for i in range(N + 1):
            t = i / N; c = B(t); d = (B(min(1, t + .01)) - B(max(0, t - .01))).normalized(); sx = Vector((0, 1, 0)).cross(d).normalized(); sy = d.cross(sx); r = .36 * (1 - t) ** .75 + .035
            v += [tuple(c + sx * r * cos(2 * pi * j / S) + sy * r * sin(2 * pi * j / S)) for j in range(S)]
        f = [(i * S + j, i * S + (j + 1) % S, (i + 1) * S + (j + 1) % S, (i + 1) * S + j) for i in range(N) for j in range(S)]
        h = mesh("hat", v, f, a1, s.hat); h.data.materials.append(a2)
        for q in h.data.polygons: q.material_index = (q.index // S // 4) % 2
        ball(P[3] + Vector((-.04, 0, -.05)), .13, a2, s.hat, 24); lathe(smoothp([(.33, 0), (.41, .02), (.42, .12), (.36, .17), (.30, .12)], 5), a2, s.hat)
    def arm(s, k, hand):
        i = 0 if k < 0 else 1; sh = Vector((k * .60, -.12, .80)); h = Vector(hand); mid = (sh + h) / 2 + Vector((k * .10, -.06, -.08)); setpts(s.arms[i], [sh, mid, h]); s.hands[i].location = h
    def pose(s, z=0, turn=0, lean=0, squash=0, hat=1, hatz=0, hatr=0, L=(-.72, -.26, .42), R=(.72, -.26, .42), tag=0, x=0):
        s.root.location = s.base + Vector((x, 0, z)); s.body.rotation_euler = (0, lean, turn); s.body.scale = (1 + squash * .5, 1 + squash * .5, 1 - squash); s.hat.location = (0 - hatz * .5, 0, 1.88 + hatz); s.hat.rotation_euler = (0, -hatr, 0); s.hat.scale = (hat,) * 3; s.hat.hide_render = hat < .02
        for c in s.hat.children: c.hide_render = hat < .02
        s.arm(-1, L); s.arm(1, R); s.tag.rotation_euler = (0, tag, 0)

class Jar:
    def __init__(s, loc):
        s.base = Vector(loc); s.root = empty(loc); j = mat("jar", "#bfe3dc", .2, coat=1, sss=.2); lathe(smoothp([(0, 0), (.50, 0), (.60, .07), (.62, .3), (.58, .56), (.50, .62)], 7), j, s.root)
        s.lid = empty((0, 0, .60), s.root); lathe(smoothp([(.0, 0), (.58, 0), (.63, .05), (.63, .2), (.56, .27), (0, .29)], 6), mat("lid", "#2f8f8a", .3, coat=.8), s.lid)
        s.face = Face(s.root, .17, .07, .36, -.60, False, "#123c3c", -.13, .075)
        for k in (-1, 1): ball((k * .29, -.545, .25), (.055, .02, .038), mat("blushJ", "#f2a99a", .8), s.root, 18)
        s.swirl = tube([(0, 0, 0), (.12, 0, .05), (0, .1, .1), (-.06, 0, .15), (.0, 0, .24)], .10, mat("creamy", "#fffaf0", .35, coat=.5, sss=.3), s.root, (1.8, 1.5, 1.1, .7, .1)); s.swirl.location = (0, 0, .60); s.swirl.hide_render = True
    def pose(s, x=0, z=0, sq=0, lid=0, turn=0):
        s.root.location = s.base + Vector((x, 0, z)); s.root.scale = (1 + sq * .5, 1 + sq * .5, 1 - sq); s.root.rotation_euler = (0, 0, turn); s.lid.location = (.75 * min(1, lid), .1 * lid, .60 + .5 * sin(pi * min(1, lid)) * (1 if lid < 1 else 0) - .60 * (lid if lid < 1 else 1) * .97 + (.0)); s.lid.rotation_euler = (0, 0, lid); s.swirl.hide_render = lid < .3

class Sun:
    def __init__(s, loc):
        s.base = Vector(loc); s.root = empty(loc); y = mat("suny", "#f6b93b", .25, coat=.9, sss=.15); n = 44; v = []
        for i in range(15):
            t = i / 14; w = .36 + .10 * t; d = .30 * (1 - t) ** .6 + .035
            v += [(w * math.copysign(abs(cos(2 * pi * j / n)) ** .8, cos(2 * pi * j / n)), d * sin(2 * pi * j / n), .26 + t * 1.12) for j in range(n)]
        mesh("tube", v, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(14) for j in range(n)], y, s.root); box(-.47, .47, -.05, .05, 1.36, 1.46, y, .03, s.root)
        lathe(smoothp([(0, 0), (.31, 0), (.34, .05), (.34, .27), (0, .29)], 5), mat("sunc", "#fff3e0", .35, coat=.5), s.root); s.face = Face(s.root, .15, .066, .84, -.235, False, "#4a2a08", -.12, .07); s.face.set(0, smile=1)

SKIN, SKIN2 = "#8a4f32", "#7a4329"
class Maya:
    def __init__(s, loc):
        s.base = Vector(loc); s.root = empty(loc); sk = mat("skin", SKIN, .5, sss=.35, coat=.12); s.sk = sk; shirt = mat("shirt", "#f2c14e", .85, bump=.35)
        lathe(smoothp([(0, -1.2), (.98, -1.2), (1.02, -.6), (.96, .0), (.72, .42), (.36, .62), (.28, .66)], 8), shirt, s.root).scale = (1, .68, 1); lathe(smoothp([(.27, .58), (.36, .62), (.36, .72), (.27, .75)], 5), mat("collar", "#fff3e0", .8, bump=.2), s.root)
        s.neck = empty((0, 0, .62), s.root); lathe(smoothp([(.24, -.1), (.21, .15), (.24, .4)], 5), sk, s.neck); s.head = empty((0, -.03, 1.12), s.neck)
        ball((0, 0, 0), (.80, .74, .84), sk, s.head, 64); ball((0, -.10, -.36), (.56, .56, .42), sk, s.head, 48)
        for k in (-1, 1): ball((k * .79, .06, -.04), (.13, .10, .18), sk, s.head, 28); ball((k * .83, .0, -.24), .055, mat("brass", "#d99a3e", .3), s.head, 18)
        ball((0, -.78, -.10), (.095, .085, .075), sk, s.head, 28); s.face = Face(s.head, .28, .115, .06, -.715, True, "#24121a", -.40, .15)
        # warmth: on deep skin it shows as darker and warmer, not pink
        s.warm = []; wm = bpy.data.materials.new("warm"); wm.use_nodes = True; nt = wm.node_tree; b = nt.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = hexc("#6a1f1b"); b.inputs["Roughness"].default_value = .6; b.inputs["Emission Color"].default_value = hexc("#6e1f1c"); b.inputs["Emission Strength"].default_value = .12
        lw = nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value = .35; r = nt.nodes.new("ShaderNodeMapRange"); r.inputs[1].default_value = .0; r.inputs[2].default_value = .55; r.inputs[3].default_value = 1; r.inputs[4].default_value = 0; mu = nt.nodes.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; mu.inputs[1].default_value = .2; nt.links.new(lw.outputs["Facing"], r.inputs[0]); nt.links.new(r.outputs[0], mu.inputs[0]); nt.links.new(mu.outputs[0], b.inputs["Alpha"]); s.heat = mu
        for k in (-1, 1): ball((k * .46, -.555, -.19), (.20, .085, .155), wm, s.head, 36, (0, 0, k * .62))
        hair = mat("hair", "#2a171c", .55, bump=.5); random.seed(4); ball((0, .14, .14), (.84, .74, .84), hair, s.head, 48)
        for i in range(120):
            a, h = random.uniform(-.25, pi + .25), random.uniform(-.15, 1); r = .86; x, y, z = r * cos(a) * math.sqrt(max(0, 1 - h * h * .8)), .10 + .72 * abs(sin(a)) * math.sqrt(max(0, 1 - h * h * .8)) - (.42 * h if h > .55 else 0), .10 + h * .78; ball((x, y, z), random.uniform(.13, .20), hair, s.head, 16)
        for i in range(15): t = i / 14 * 2 - 1; ball((t * .66, -.50 + .30 * t * t, .60 - .22 * t * t), .15, hair, s.head, 18)
        ball((0, .28, 1.12), (.46, .42, .40), hair, s.head, 32)
        for i in range(46): a, h = random.uniform(0, 2 * pi), random.uniform(-.4, 1); q = math.sqrt(1 - h * h); ball((.44 * q * cos(a), .28 + .40 * q * sin(a), 1.12 + .38 * h), random.uniform(.11, .16), hair, s.head, 14)
        tie = lathe(smoothp([(.30, -.05), (.38, 0), (.30, .05)], 5), mat("tie", "#3d56b8", .7), s.head, (0, .2, .82)); tie.rotation_euler = (-.2, 0, 0)
        s.arms = [tube([(0, 0, 0)] * 3, .17, shirt, s.root, (1.15, 1, .85)) for _ in (0, 1)]; s.fore = [tube([(0, 0, 0)] * 2, .105, sk, s.root) for _ in (0, 1)]; s.hands = [ball((0, 0, 0), (.15, .13, .17), sk, s.root, 28) for _ in (0, 1)]
        s.dabs = [ball((k * .46, -.665, -.17), (.10, .035, .085), mat("creamy", "#fffaf0", .35, coat=.5, sss=.3), s.head, 22, (0, 0, k * .5)) for k in (-1, 1)]
        s.phone = phone(s.root, "#7fd6b2"); s.phone.scale = (.62,) * 3
    def arm(s, k, hand):
        i = 0 if k < 0 else 1; sh = Vector((k * .80, -.05, .18)); h = Vector(hand); el = (sh + h) / 2 + Vector((k * .34, .02, -.26)); q = el.lerp(h, .45); setpts(s.arms[i], [sh, el, q]); setpts(s.fore[i], [q.lerp(el, .3), h]); s.hands[i].location = h
    def pose(s, turn=0, tilt=0, nod=0, heat=.15, L=(-.78, -.98, -.45), R=(.78, -.98, -.45), dab=0, phone=False, bob=0):
        s.root.location = s.base + Vector((0, 0, bob)); s.head.rotation_euler = (nod, tilt, turn); s.heat.inputs[1].default_value = heat; s.arm(-1, L); s.arm(1, R)
        for d in s.dabs: d.hide_render = dab < .05; d.scale = (.10 * dab + .001, .035 * dab + .001, .085 * dab + .001)
        for c in s.phone.children: c.hide_render = not phone
        s.phone.location = Vector(R) + Vector((.02, -.10, .20)); s.phone.rotation_euler = (.1, -.35, 1.15)

def phone(p=None, scr="#ffcf70"):
    e = empty((0, 0, 0), p); b = box(-.30, .30, -.045, .045, -.56, .56, mat("phb", "#241a2e", .3, coat=.8), .08, e); b.data.materials[0] = mat("phb", "#241a2e", .3)
    box(-.255, .255, -.052, -.04, -.49, .49, mat("scr" + scr, scr, .4, emit=.9), .02, e)
    ik = mat("ikon", "#241a2e", .4)
    if scr == "#ffc65c": ball((0, -.055, .02), (.17, .006, .17), ik, e, 36); ball((.085, -.062, .07), (.145, .006, .145), mat("scr" + scr, scr), e, 36)
    else: tube([(-.14, -.06, 0), (-.04, -.06, -.11), (.16, -.06, .14)], .032, ik, e).data.splines[0].bezier_points[1].handle_left_type = "VECTOR"
    return e

# ---------- the clips ----------
def build(clip):
    s = bpy.context.scene; day = clip in ("wake", "worse", "calm"); world(day)
    ren, jar, sunp, may = Ren((1.12, -.55, 0)), Jar((2.62, -.35, 0)), Sun((3.42, -.12, 0)), Maya((-1.35, 1.05, .62))
    ph = phone(None, "#8ee6b4" if clip == "wake" else "#ffc65c"); ph.scale = (.95,) * 3
    c = bpy.data.cameras.new("c"); cam = link(bpy.data.objects.new("c", c)); s.camera = cam; c.lens = 50; c.dof.use_dof = True; c.dof.aperture_fstop = 5.6
    def camera(loc, to, dist=None): cam.location = loc; cam.rotation_euler = (Vector(loc) - Vector(to)).to_track_quat("Z", "Y").to_euler(); c.dof.focus_distance = dist or (Vector(loc) - Vector((0, -.3, 1.2))).length
    N = LEN[clip]
    book = stampo = None
    if clip == "stamp":
        book = empty((-.40, -1.05, .02)); box(-.62, .62, -.42, .42, 0, .07, mat("cover", "#7c2f3e", .5, coat=.4), .03, book); box(-.585, .585, -.385, .385, .05, .10, mat("page", "#fff8ea", .7), .02, book); box(-.012, .012, -.385, .385, .098, .108, mat("fold", "#d9c5a8", .8), 0, book)
        for x, y, ik in ((-.38, .16, "#4fa3a0"), (-.18, -.12, "#d9702a"), (-.42, -.18, "#7f62c4"), (.18, .18, "#e0596b")): r = lathe([(.085, .112), (.115, .112)], mat("ink" + ik, ik, .7), book, (x, y, 0)); lathe([(0, .112), (.05, .112)], mat("ink" + ik, ik, .7), book, (x, y, 0))
        fresh = [lathe([(.125, .114), (.165, .114)], mat("freshink", "#b0431c", .6), book, (.30, -.10, 0)), lathe([(0, .114), (.075, .114)], mat("freshink", "#b0431c", .6), book, (.30, -.10, 0))]
        stampo = empty((0, 0, 0)); lathe(smoothp([(0, 0), (.17, 0), (.18, .03), (.18, .10), (.07, .15), (.055, .26), (.10, .36), (.09, .45), (0, .48)], 6), mat("wood", "#c98a4b", .4, coat=.5), stampo)
    def frame(f):
        t = f / FPS; loop = 2 * pi * f / N; br = .5 - .5 * cos(loop * 2); blink = 0 if (f % 60) in (40, 41, 42) else 1
        wide = ((0.15, -11.2, 2.35), (0.15, 0, 1.52)); on_r = ((.45, -9.3, 2.2), (.28, 0, 1.66)); on_m = ((-.45, -9.0, 2.3), (-.50, 0, 1.90)); hide = True
        jar.pose(sq=.02 * br); jar.face.set(blink, smile=1.1, look=(-.4, .1))
        if clip == "sleep":
            ren.pose(squash=.035 * br, lean=.02 * sin(loop)); ren.face.set(0, smile=.6); may.pose(turn=.32 + .04 * sin(loop), tilt=.03 * sin(loop), heat=.45, bob=.015 * br); may.face.set(blink, look=(.8, -.5), smile=.25, brow=.5, worry=.35); camera(*wide)
        if clip == "no":
            up = spring(f, 8, 14); sh = sin((f - 24) * .55) * .34 * (1 - seg(f, 44, 60)) if f > 24 else 0; ren.pose(z=.22 * max(0, sin(pi * min(1, max(0, (f - 6) / 12)))), turn=sh, squash=-.10 * (1 - up) if f > 7 else .06 * seg(f, 0, 7), hatz=.18 * max(0, sin(pi * min(1, max(0, (f - 6) / 14)))), L=(-.72 - .16 * up, -.26 - .5 * up, .42 + .66 * up + .05 * sin(f * .5) * up), R=(.72 - .06 * up, -.26 - .3 * up, .42), hatr=.15 * sh)
            ren.face.set(max(0, min(1.12, up * 1.1)) * (blink if f > 30 else 1), look=(-.5 * seg(f, 24, 40), .2), smile=-.55, talk=.7 * abs(sin(f * .42)) if 16 < f < 52 else 0, brow=.9, worry=-.5); r = seg(f, 0, 10) * (1 - seg(f, 14, 26)); may.pose(turn=.42, heat=.5, R=(.72 + .55 * r, -.5 - .3 * r, -.72 + .75 * r), nod=.05 * seg(f, 10, 20)); may.face.set(blink * (1 + .15 * seg(f, 9, 14)), look=(.8, -.4), smile=-.1, talk=.5 * seg(f, 10, 14) * (1 - seg(f, 40, 52)), brow=1.1, worry=.4)
            k = seg(f, 4, 22); a, b = wide, on_r; camera(tuple(a[0][i] + (b[0][i] - a[0][i]) * k for i in range(3)), tuple(a[1][i] + (b[1][i] - a[1][i]) * k for i in range(3))); jar.face.set(1.1, look=(-.8, .3), smile=-.2)
        if clip == "wait":
            h = max(0, sin(pi * min(1, max(0, f / 14)))) ; jar.pose(x=-.0, z=.35 * h, sq=-.08 * h, lid=seg(f, 12, 26)); jar.face.set(blink, smile=1.6, talk=.6 * abs(sin(f * .4)) if 10 < f < 36 else 0, look=(-.7, .3)); ren.pose(squash=.035 * br, lean=.05 * sin(loop)); ren.face.set(0, smile=1.1)
            g = seg(f, 24, 40); w = .05 * sin(f * .5) * g; L = (-.72 + .24 * g, -.5 - .36 * g, -.72 + 1.90 * g + w); R = (.72 - .18 * g, -.5 - .36 * g, -.72 + 1.90 * g - w); may.pose(turn=.25 * (1 - g), tilt=.05 * sin(f * .2) * g, heat=.4 - .28 * seg(f, 36, 66), L=L, R=R, dab=seg(f, 36, 44) * (1 - .55 * seg(f, 52, 70))); may.face.set(1 - g if f < 60 else 0, smile=.4 + .9 * g, brow=.4); k = seg(f, 16, 40); a, b = wide, on_m; camera(tuple(a[0][i] + (b[0][i] - a[0][i]) * k for i in range(3)), tuple(a[1][i] + (b[1][i] - a[1][i]) * k for i in range(3)))
        if clip in ("tap", "wake"):
            k = seg(f, 0, 16); back = seg(f, 30, 46) if clip == "wake" else 0; ph.location = (2.9 - 1.0 * k + 2.4 * back, -1.75, 1.35 - .22 * k + .4 * back); ph.rotation_euler = (.12, .16 - .1 * k, -.42); hide = back > .95; ping = seg(f, 16, 20) * (1 - seg(f, 24, 34)); mat("tagring", "#fff").node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = .2 + 5 * ping
        if clip == "tap":
            o = seg(f, 20, 25) * (1 - seg(f, 46, 54)); ren.pose(turn=.12 * o, squash=.03 * br, lean=.03 * sin(loop), tag=.25 * ping); ren.face.set(o, look=(.7, -.3), smile=-.35 * o + .4, one=1, brow=.8 * o); may.pose(turn=.42, heat=.35); may.face.set(blink, look=(.8, -.5), smile=.5); camera(*on_r)
        if clip == "wake":
            o = spring(f, 20, 14); fly = seg(f, 24, 44); j = abs(sin((f - 26) * .26)) * (1 - seg(f, 70, 84)) if f > 26 else 0; ren.pose(z=.42 * j, squash=-.10 * j + .05 * (1 - j) * (f > 26), turn=.16 * sin((f - 26) * .26) * (f > 26), hat=1 - seg(f, 38, 46), hatz=1.9 * fly, hatr=2.6 * fly, L=(-.72 - .06 * o, -.26, .42 + 1.0 * o), R=(.72 + .06 * o, -.26, .42 + 1.0 * o), tag=.4 * j); ren.face.set(min(1.1, o * 1.1) if f > 20 else 0, smile=1.7, talk=.85 * seg(f, 26, 32), brow=1.0, look=(-.1, .2)); g = seg(f, 34, 46); may.pose(turn=.35, heat=.05, L=(-.72 - .1 * g, -.5 - .1 * g, -.72 + 1.6 * g), R=(.72 - .1 * g, -.5 - .3 * g, -.72 + 1.2 * g), bob=.06 * j); may.face.set(blink if f < 34 else 0, look=(.7, -.3), smile=1.7, brow=.6); jar.pose(z=.16 * abs(sin((f - 30) * .26)) * (f > 30) * (1 - seg(f, 70, 84))); k = seg(f, 20, 44); a, b = on_r, wide; camera(tuple(a[0][i] + (b[0][i] - a[0][i]) * k for i in range(3)), tuple(a[1][i] + (b[1][i] - a[1][i]) * k for i in range(3)))
        if clip == "worse":
            g = seg(f, 10, 26); q = seg(f, 36, 50); ren.pose(squash=.03 * br); ren.face.set(seg(f, 30, 36), look=(-.9, .3), smile=-.3, brow=.8, worry=.7); L = (-.72 + .20 * g, -.5 - .36 * g, -.72 + 1.95 * g); R = (.72 + .22 * q, -.5 - .22 * q, -.72 + 2.18 * q); may.pose(turn=-.12 * g + .1 * q, tilt=-.10 * g, heat=.2 + .8 * seg(f, 2, 30), L=L, R=R, phone=q > .15); may.face.set(blink, look=(-.5 * g + .6 * q, -.2), smile=-.9 * g + .5 * q, talk=.5 * abs(sin(f * .4)) if f > 54 else 0, brow=.9, worry=.9 * g - .4 * q); camera(*on_m)
        if clip == "stamp":
            up = seg(f, 0, 16); dn = 1 if f >= 24 else max(0, (f - 19) / 5) ** 2 if f > 19 else 0; off = seg(f, 32, 46); hit = max(0, 1 - abs(f - 25) / 7) if f >= 24 else 0
            z = .16 + .95 * up * (1 - dn) + .85 * off; px, py = -.10 + .06 * off, -1.15 + .1 * off; stampo.location = (px, py, z); H = (px + 1.35, py - 1.05 + .04, z + .36 - .62); may.pose(turn=.20, nod=.10 * (1 - off), heat=.12, L=(.10, -1.95, -.42), R=H, bob=-.03 * hit); may.face.set(blink if f < 40 else 0, look=(.5, -.9), smile=.5 + .9 * off, brow=.3 + .5 * up)
            for q in fresh: q.hide_render = f < 24
            j = abs(sin((f - 25) * .32)) * (1 - seg(f, 50, 66)) if f > 25 else 0; ren.pose(z=.10 * hit, squash=.05 * hit + .03 * br); ren.face.set(0, smile=1.2 if f > 26 else .5); jar.pose(z=.26 * j, sq=-.06 * j, x=.0); jar.face.set(1.05 if f > 24 else blink, look=(-.8, -.4 if f < 26 else .4), smile=1.6, talk=.6 * seg(f, 26, 32) * (1 - seg(f, 54, 62)))
            k = seg(f, 0, 18); a, b = wide, ((.25, -8.6, 2.9), (.15, 0, 1.25)); camera(tuple(a[0][i] + (b[0][i] - a[0][i]) * k for i in range(3)), tuple(a[1][i] + (b[1][i] - a[1][i]) * k for i in range(3)))
        if clip == "calm":
            g = seg(f, 6, 24); ren.pose(squash=.035 * br); ren.face.set(0, smile=1.1); may.pose(turn=.22 * sin(loop), tilt=.05 * sin(loop), heat=.22 * (1 - g), L=(-.72 + .2 * g, -.5 - .36 * g, -.72 + 1.95 * g)); may.face.set(blink if f < 24 or f > 60 else 0, smile=1.3, brow=.5, look=(0, 0)); jar.face.set(blink, smile=1.6, look=(-.8, .5)); camera(*on_m)
        for q in ph.children: q.hide_render = hide
    return frame

def main():
    clip = O["clip"]; bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; W, H = map(int, O.get("size", "1280x960").split("x")); s.render.resolution_x, s.render.resolution_y = W, H; s.render.engine = "CYCLES"; s.cycles.samples = int(O.get("samples", 64)); s.cycles.use_denoising = True; s.cycles.max_bounces = 6; s.render.use_persistent_data = True; s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Punchy"; s.view_settings.exposure = .35
    if O.get("gpu"):
        p = bpy.context.preferences.addons["cycles"].preferences
        for t in ("OPTIX", "CUDA"):
            try: p.compute_device_type = t; p.get_devices(); break
            except Exception: pass
        for d in p.devices: d.use = d.type != "CPU"
        s.cycles.device = "GPU"
    frame = build(clip); out = O["out"]; os.makedirs(out, exist_ok=True); s.render.image_settings.file_format = "JPEG"; s.render.image_settings.quality = 94
    fs = [int(x) for x in O["frames"].split(",")] if O.get("frames") else range(int(O.get("from", 0)), LEN[clip], int(O.get("step", 1)))
    for f in fs:
        path = os.path.join(out, f"{clip}_{f:03d}.jpg")
        if os.path.exists(path) and not O.get("frames"): continue
        frame(f); bpy.context.view_layer.update(); s.render.filepath = path; bpy.ops.render.render(write_still=True)
main()
