"""The hang tag for a real bottle: 40 mm wide, fits a round 25 mm NFC sticker. Print with the lettering face down, no supports."""
import cadquery as cq
R, T = 20, 3.2
tag = cq.Workplane('XY').circle(R).extrude(T).union(cq.Workplane('XY').center(0, R + 1).circle(6).extrude(T)).edges('|Z').fillet(3)
tag = tag.cut(cq.Workplane('XY').center(0, R + 2).circle(2.6).extrude(T))
tag = tag.cut(cq.Workplane('XY').circle(12.8).extrude(0.8))              # back: sticker pocket
tag = tag.cut(cq.Workplane('XY', origin=(0, 0, T)).circle(17.6).circle(16.4).extrude(-0.6))  # front: ring
tag = tag.cut(cq.Workplane('XY', origin=(0, 0, T)).center(0, 4).text('NOT YET?', 5.6, -0.6, kind='bold').translate((0, 0, 0)))
tag = tag.cut(cq.Workplane('XY', origin=(0, 0, T)).center(0, -5).text('tap to ask', 4.2, -0.6))
s = tag.val(); bb = s.BoundingBox(); print('valid', s.isValid(), 'solids', len(tag.solids().vals()), round(bb.xlen, 1), round(bb.ylen, 1), round(bb.zlen, 1))
cq.exporters.export(tag.rotate((0, 0, 0), (1, 0, 0), 180).translate((0, 0, T)), 'public/print/rebound-tag.stl', tolerance=0.03)
cq.exporters.export(tag, '/tmp/tag.svg', opt={'projectionDir': (0.3, -0.5, 1), 'showHidden': False, 'width': 600, 'height': 500})
