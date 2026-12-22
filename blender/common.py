# Shared helpers for REBOUND Blender scripts (Blender 5.3, run with --background --factory-startup).
import bpy, math, os

OUT = os.environ.get("REBOUND_3D_OUT", r"C:\Users\aleks\Documents\rebound-3d\out")
os.makedirs(OUT, exist_ok=True)

PAL = {
    "ink": (0.035, 0.07, 0.12, 1), "ink2": (0.07, 0.12, 0.19, 1), "cream": (0.93, 0.90, 0.85, 1), "paper": (0.97, 0.96, 0.94, 1),
    "teal": (0.04, 0.42, 0.47, 1), "tealLight": (0.37, 0.82, 0.86, 1), "rose": (0.79, 0.27, 0.37, 1), "amber": (0.73, 0.48, 0.06, 1),
    "violet": (0.36, 0.29, 0.78, 1), "green": (0.16, 0.52, 0.33, 1), "wood": (0.55, 0.38, 0.25, 1), "glass": (0.85, 0.95, 0.97, 1),
}

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene

def mat(name, color, rough=0.5, metal=0.0, emit=None, strength=0.0, alpha=1.0, transmission=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = color
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit is not None:
        b.inputs["Emission Color"].default_value = emit
        b.inputs["Emission Strength"].default_value = strength
    if transmission:
        b.inputs["Transmission Weight"].default_value = transmission
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
    return m

def add(kind, name, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), material=None, parent=None, bevel=0.0, **kw):
    ops = {"cube": bpy.ops.mesh.primitive_cube_add, "cyl": bpy.ops.mesh.primitive_cylinder_add, "sphere": bpy.ops.mesh.primitive_uv_sphere_add,
           "torus": bpy.ops.mesh.primitive_torus_add, "plane": bpy.ops.mesh.primitive_plane_add, "cone": bpy.ops.mesh.primitive_cone_add}
    ops[kind](location=loc, rotation=rot, **kw)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    if material:
        o.data.materials.append(material)
    if bevel:
        m = o.modifiers.new("bevel", "BEVEL"); m.width = bevel; m.segments = 3
    if parent:
        o.parent = parent
        o.matrix_parent_inverse = parent.matrix_world.inverted()
    bpy.ops.object.shade_smooth() if kind in ("sphere", "torus", "cyl", "cone") else None
    return o

def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    bpy.context.view_layer.update()
    if parent:
        o.parent = parent
        o.matrix_parent_inverse = parent.matrix_world.inverted()
    return o

def look_at(obj, target):
    d = (obj.location - __import__("mathutils").Vector(target))
    obj.rotation_euler = d.to_track_quat("Z", "Y").to_euler()

def gpu_cycles(scene, samples=96):
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for t in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = t
            prefs.get_devices()
            for d in prefs.devices:
                d.use = d.type != "CPU"
            break
        except Exception:
            continue
    scene.cycles.device = "GPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.view_settings.view_transform = "AgX"

def export_glb(path, selection=None):
    if selection is not None:
        bpy.ops.object.select_all(action="DESELECT")
        for o in selection:
            o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=selection is not None, export_apply=True,
                              export_cameras=False, export_lights=False, export_yup=True)

def render_webp(scene, path, w, h, quality=82, transparent=False):
    scene.render.resolution_x, scene.render.resolution_y = w, h
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = transparent
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.quality = quality
    scene.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
