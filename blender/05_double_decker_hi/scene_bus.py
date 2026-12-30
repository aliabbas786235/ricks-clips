#!/usr/bin/env python3
"""
Blender 4.2 LTS Procedural 3D Master Scene — "05_double_decker_hi"
100% Original Code-Driven 3D Engineering Explainer (Piko Clips Hindi):
  - Coastal boulevard world: asphalt road, curbs, median bushes, pastel apartment buildings,
    glass skyscraper skyline, ocean seawall & sparkling sea, sailboats, tropical palm trees,
    moving black-and-yellow taxis, yellow-black striped overhead steel railway bridge.
  - Hero sculpted & beveled 3D Double-Decker Bus with EVERY engineering transformation animated live:
      1. Stacked Red + Blue buses racing down boulevard -> bridge crash!
      2. Upper tyres, engine & floor detach -> UPPER DECK fuses flush onto lower roof!
      3. Roof still scrapes -> yellow Engine shifts beside driver + steel DROP FRAME lowers bus!
      4. Bus glides under bridge -> outside ladder brake tumble -> curved golden Spiral Staircase & REAR PLATFORM!
      5. Top-heavy bus flips on turn -> silver Aluminium upper + heavy Steel lower + COG marker + wobbling Roly-Poly doll!
      6. Burlap Sandbags drop onto upper seats -> dramatic 10° -> 20° -> 28° Tilt Test!
      7. Camera dives UNDER front axle -> glowing orange steel ANTI-ROLL BAR connecting both tyres!
      8. Engine moves to rear + Front Door opens -> green Submarine PERISCOPE -> modern CCTV + glowing Electric Battery!
  - Cute 3D clay/capsule characters (Driver Piko + seated passengers + tumbling ladder passengers + pedestrians).

Usage:
  blender -b -P scene_bus.py -- --out out/frames --engine eevee --res 1080x1920 --start 1 --end 3130
  blender -b -P scene_bus.py -- --out out/keyframes --engine cycles_cpu --res 540x960 --keyframes
"""
import argparse, math, os, sys, time
import bpy
from mathutils import Vector

# ==================== CLI ARGUMENTS ====================
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument("--out", default="out/blender_frames")
ap.add_argument("--engine", choices=["eevee", "cycles_gpu", "cycles_cpu"], default="cycles_gpu")
ap.add_argument("--res", default="1080x1920")
ap.add_argument("--samples", type=int, default=16)
ap.add_argument("--start", type=int, default=1)
ap.add_argument("--end", type=int, default=3130)
ap.add_argument("--format", choices=["jpg", "png"], default="jpg")
ap.add_argument("--keyframes", action="store_true", help="Render 8 representative keyframe PNGs for fast visual check")
ap.add_argument("--build-only", action="store_true", help="Build & save .blend without rendering (for parallel GPU workers)")
ap.add_argument("--save-blend", default="", help="Optional path to save .blend file")
args = ap.parse_args(argv)

W, H = [int(v) for v in args.res.lower().split("x")]
FPS = 30
TOTAL_FRAMES = 3130

def F(sec):
    return max(1, min(TOTAL_FRAMES, int(round(sec * FPS)) + 1))

# ==================== CLEAN SCENE & RENDER ENGINE ====================
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.frame_start = 1
scene.frame_end = TOTAL_FRAMES
scene.render.fps = FPS
scene.render.resolution_x = W
scene.render.resolution_y = H
scene.render.resolution_percentage = 100
scene.render.use_persistent_data = True   # CRITICAL: keep BVH & shaders pinned in GPU VRAM across all frames!
if args.keyframes or args.format == "png":
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.compression = 15
else:
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 95
    scene.render.image_settings.color_mode = "RGB"

# Color management: vibrant Pixar-like AgX
try:
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    scene.view_settings.view_transform = "Filmic"
scene.view_settings.exposure = 0.05

if args.engine == "eevee":
    # Blender 4.2 uses BLENDER_EEVEE_NEXT; fallback to BLENDER_EEVEE on older builds
    try:
        scene.render.engine = "BLENDER_EEVEE_NEXT"
    except Exception:
        scene.render.engine = "BLENDER_EEVEE"
    scene.eevee.taa_render_samples = max(16, args.samples)
    if hasattr(scene.eevee, "use_raytracing"):
        scene.eevee.use_raytracing = True
    scene.render.use_motion_blur = True
    scene.render.motion_blur_shutter = 0.35
else:
    scene.render.engine = "CYCLES"
    scene.cycles.samples = args.samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.05
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 3
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 1
    scene.cycles.transmission_bounces = 2
    scene.cycles.transparent_max_bounces = 3
    scene.render.use_motion_blur = False
    if args.engine == "cycles_gpu":
        prefs = bpy.context.preferences.addons["cycles"].preferences
        chosen = None
        for dev_type in ("OPTIX", "CUDA"):
            try:
                prefs.compute_device_type = dev_type
                prefs.get_devices()
                gpus = [d for d in prefs.devices if d.type == dev_type]
                if gpus:
                    for d in prefs.devices:
                        d.use = (d.type == dev_type)
                    scene.cycles.device = "GPU"
                    chosen = dev_type
                    print(f"[GPU ACTIVE] Cycles {dev_type}: {[g.name for g in gpus]}", flush=True)
                    break
            except Exception as ex:
                print(f"[GPU INFO] {dev_type} skipped: {ex}", flush=True)
        # CRITICAL: Use OPTIX hardware Tensor-Core GPU denoiser (200x faster than CPU OpenImageDenoise!)
        if chosen == "OPTIX":
            try:
                scene.cycles.denoiser = "OPTIX"
                scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
                print("[DENOISER] Hardware OPTIX GPU Denoiser ENABLED!", flush=True)
            except Exception:
                scene.cycles.denoiser = "OPENIMAGEDENOISE"
        else:
            scene.cycles.denoiser = "OPENIMAGEDENOISE"
            if hasattr(scene.cycles, "denoising_use_gpu"):
                scene.cycles.denoising_use_gpu = True
    else:
        scene.cycles.device = "CPU"
        try:
            scene.cycles.denoiser = "OPENIMAGEDENOISE"
        except Exception:
            pass

# ==================== MATERIALS LIBRARY (Blender 4.2 Principled BSDF) ====================
MATS = {}

def make_mat(name, color, rough=0.45, metal=0.0, coat=0.0, emit=None, emit_str=0.0, alpha=1.0):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if emit is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emit, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emit_str
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        if hasattr(m, "blend_method"):
            m.blend_method = "BLEND"
    MATS[name] = m
    return m

def make_asphalt_mat():
    m = bpy.data.materials.new("Asphalt")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 35.0
    noise.inputs["Detail"].default_value = 6.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.09, 0.095, 0.105, 1.0)
    ramp.color_ramp.elements[1].color = (0.16, 0.165, 0.175, 1.0)
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.85
    return m

def make_water_mat():
    m = bpy.data.materials.new("OceanWater")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.07, 0.42, 0.68, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.12
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.8
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 18.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.08
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return m

M_ASPHALT = make_asphalt_mat()
M_WATER = make_water_mat()
M_CURB = make_mat("Curb", (0.78, 0.76, 0.72), rough=0.75)
M_SIDEWALK = make_mat("Sidewalk", (0.68, 0.66, 0.62), rough=0.8)
M_WHITE = make_mat("WhiteLine", (0.95, 0.94, 0.90), rough=0.5)
M_YELLOW = make_mat("YellowPaint", (0.95, 0.72, 0.08), rough=0.35, coat=0.3)
M_BLACK = make_mat("BlackRubber", (0.06, 0.06, 0.07), rough=0.78)
M_RIM = make_mat("AlloyRim", (0.78, 0.80, 0.84), rough=0.22, metal=0.85)
M_RED_BUS = make_mat("BusRed", (0.82, 0.08, 0.08), rough=0.20, coat=0.75)
M_BLUE_BUS = make_mat("BusBlue", (0.08, 0.34, 0.78), rough=0.22, coat=0.70)
M_ALUM = make_mat("BrushedAlum", (0.78, 0.82, 0.87), rough=0.24, metal=0.92)
M_STEEL = make_mat("HeavySteel", (0.17, 0.19, 0.23), rough=0.38, metal=0.85)
M_GLASS = make_mat("BusGlass", (0.68, 0.86, 0.96), rough=0.06, coat=0.8, alpha=0.26)
M_SEAT = make_mat("SeatBlue", (0.11, 0.42, 0.84), rough=0.55)
M_HEADLIGHT = make_mat("Headlight", (1.0, 0.96, 0.78), rough=0.1, emit=(1.0, 0.95, 0.72), emit_str=3.5)
M_TAILLIGHT = make_mat("Taillight", (0.95, 0.12, 0.08), rough=0.15, emit=(1.0, 0.14, 0.08), emit_str=2.5)
M_ENGINE = make_mat("EngineGold", (0.94, 0.62, 0.09), rough=0.28, metal=0.65, emit=(0.94, 0.62, 0.09), emit_str=0.35)
M_ORANGE_BAR = make_mat("AntiRollOrange", (1.0, 0.38, 0.04), rough=0.22, metal=0.5, emit=(1.0, 0.42, 0.05), emit_str=1.2)
M_GREEN_GLOW = make_mat("GreenGlow", (0.12, 0.85, 0.36), rough=0.25, emit=(0.15, 0.92, 0.42), emit_str=1.4)
M_BATTERY = make_mat("ElectricBlue", (0.08, 0.72, 1.0), rough=0.18, metal=0.4, emit=(0.12, 0.78, 1.0), emit_str=2.2)
M_WOOD = make_mat("WoodStair", (0.72, 0.46, 0.18), rough=0.55)
M_SANDBAG = make_mat("Sandbag", (0.76, 0.60, 0.36), rough=0.88)
M_BRIDGE_GREEN = make_mat("BridgeGreen", (0.14, 0.46, 0.24), rough=0.45, metal=0.5)
M_BUSH = make_mat("BushGreen", (0.14, 0.48, 0.16), rough=0.72)
M_PALM = make_mat("PalmGreen", (0.16, 0.56, 0.20), rough=0.62)
M_TRUNK = make_mat("PalmTrunk", (0.42, 0.28, 0.16), rough=0.85)
M_DUST = make_mat("DustPuff", (0.86, 0.78, 0.66), rough=0.95, alpha=0.82)
M_COG_RED = make_mat("COGRed", (0.95, 0.12, 0.12), rough=0.25, emit=(0.95, 0.15, 0.12), emit_str=1.2)
M_PERISCOPE = make_mat("PeriscopeGreen", (0.18, 0.72, 0.28), rough=0.28, coat=0.5)
M_GOLD_RAY = make_mat("GoldRay", (1.0, 0.85, 0.15), rough=0.2, emit=(1.0, 0.85, 0.18), emit_str=2.2)
M_DARK_WIN = make_mat("DarkWin", (0.10, 0.14, 0.20), rough=0.12, metal=0.3)

# Dynamic upper-bus material (animated Base Color & Metallic across beats: Blue -> Silver Aluminium -> Candy Red!)
M_UPPER_DYN = bpy.data.materials.new("UpperBusDynamic")
M_UPPER_DYN.use_nodes = True
upper_bsdf = M_UPPER_DYN.node_tree.nodes["Principled BSDF"]
upper_bsdf.inputs["Base Color"].default_value = (0.08, 0.34, 0.78, 1.0)
upper_bsdf.inputs["Roughness"].default_value = 0.22
upper_bsdf.inputs["Metallic"].default_value = 0.0
if "Coat Weight" in upper_bsdf.inputs:
    upper_bsdf.inputs["Coat Weight"].default_value = 0.7

# ==================== HELPER PRIMITIVES ====================
def set_smooth(obj):
    if obj.type == "MESH" and obj.data:
        obj.data.polygons.foreach_set("use_smooth", [True] * len(obj.data.polygons))

def add_box(name, loc, scale, mat, parent=None, bevel=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    if bevel > 0.0:
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        bv = o.modifiers.new("Bevel", "BEVEL")
        bv.width = bevel
        bv.segments = 2
        set_smooth(o)
    o.data.materials.append(mat)
    if parent:
        o.parent = parent
    return o

def add_cyl(name, loc, r, depth, mat, parent=None, rot=(0, 0, 0), segs=20):
    bpy.ops.mesh.primitive_cylinder_add(vertices=segs, radius=r, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    set_smooth(o)
    o.data.materials.append(mat)
    if parent:
        o.parent = parent
    return o

def add_sphere(name, loc, r, mat, parent=None, scale=(1, 1, 1), segs=18):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=12, radius=r, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    set_smooth(o)
    o.data.materials.append(mat)
    if parent:
        o.parent = parent
    return o

def add_empty(name, loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None)
    e.location = loc
    bpy.context.collection.objects.link(e)
    if parent:
        e.parent = parent
    return e

def kf_loc(obj, frame, loc):
    obj.location = loc
    obj.keyframe_insert("location", frame=frame)

def kf_rot(obj, frame, rot):
    obj.rotation_euler = rot
    obj.keyframe_insert("rotation_euler", frame=frame)

def kf_scale(obj, frame, sc):
    obj.scale = sc
    obj.keyframe_insert("scale", frame=frame)

def kf_vis(obj, frame, visible):
    obj.hide_viewport = not visible
    obj.hide_render = not visible
    obj.keyframe_insert("hide_viewport", frame=frame)
    obj.keyframe_insert("hide_render", frame=frame)

# ==================== SKY & SUNNY COASTAL LIGHTING ====================
world = bpy.data.worlds.new("CoastalWorld")
scene.world = world
world.use_nodes = True
wn = world.node_tree.nodes
wl = world.node_tree.links
wn.clear()
w_out = wn.new("ShaderNodeOutputWorld")
w_bg = wn.new("ShaderNodeBackground")
w_sky = wn.new("ShaderNodeTexSky")
w_sky.sky_type = "NISHITA"
w_sky.sun_disc = True
w_sky.sun_elevation = math.radians(38)
w_sky.sun_rotation = math.radians(-52)
w_sky.air_density = 1.15
w_sky.dust_density = 0.85
w_bg.inputs["Strength"].default_value = 0.85
wl.new(w_sky.outputs["Color"], w_bg.inputs["Color"])
wl.new(w_bg.outputs["Background"], w_out.inputs["Surface"])

# Crisp Key Sun Light (cast shadows!) + soft Sky Fill
bpy.ops.object.light_add(type="SUN", location=(20, -18, 32), rotation=(math.radians(42), math.radians(15), math.radians(-35)))
sun = bpy.context.active_object
sun.name = "KeySun"
sun.data.energy = 3.2
sun.data.color = (1.0, 0.96, 0.88)
sun.data.angle = math.radians(1.5)

# Fluffy 3D White Sky Clouds overhead
for i, (cx, cy, cz, cs) in enumerate([
    (-35, 35, 28, 3.2), (10, 42, 32, 4.0), (55, 38, 29, 3.5), (105, 45, 34, 4.2),
    (155, 36, 30, 3.6), (205, 44, 33, 4.0), (-10, -45, 34, 3.8), (85, -48, 36, 4.2),
]):
    cg = add_empty(f"Cloud_{i}", (cx, cy, cz))
    for ox, oy, oz, rr in [(0, 0, 0, 1.4), (-1.4, 0.2, -0.2, 1.1), (1.5, -0.2, -0.15, 1.15), (0.3, 0.6, 0.4, 1.0)]:
        add_sphere(f"CloudP_{i}_{ox}", (ox * cs, oy * cs, oz * cs), rr * cs, M_WHITE, parent=cg, scale=(1.4, 0.9, 0.65), segs=12)

# ==================== COASTAL CITY BOULEVARD WORLD (X: -80 to +280) ====================
env_root = add_empty("CoastalCityEnv")

# Main Asphalt Road (4 lanes, centered Y = -1.5, width = 14m)
add_box("MainRoad", (95, -1.5, -0.10), (380, 14.5, 0.20), M_ASPHALT, parent=env_root)
# Lane dashes along X
for ix in range(-60, 260, 7):
    add_box(f"DashA_{ix}", (ix, 1.5, 0.015), (3.4, 0.18, 0.02), M_WHITE, parent=env_root)
    add_box(f"DashB_{ix}", (ix, -4.5, 0.015), (3.4, 0.18, 0.02), M_WHITE, parent=env_root)
# Zebra crossings at key positions
for zx in (8, 52, 108, 165):
    for zy in (-5.6, -4.4, -3.2, -2.0, -0.8, 0.4, 1.6, 2.8):
        add_box(f"Zebra_{zx}_{zy}", (zx, zy, 0.018), (2.4, 0.55, 0.02), M_WHITE, parent=env_root)

# Central Coastal Median with yellow-black curb & green bushes (Y = -1.5)
add_box("MedianCurb", (95, -1.5, 0.12), (380, 0.85, 0.24), M_CURB, parent=env_root)
for bx in range(-50, 250, 4):
    col_m = M_YELLOW if (bx // 4) % 2 == 0 else M_BLACK
    add_box(f"MedStripe_{bx}", (bx, -1.5, 0.12), (2.0, 0.88, 0.25), col_m, parent=env_root)
    if bx % 8 == 0:
        add_sphere(f"MedBush_{bx}", (bx, -1.5, 0.52), 0.48, M_BUSH, parent=env_root, scale=(1.1, 0.9, 0.8), segs=10)

# Right Sidewalk (Marine Drive Promenade, Y = +5.8..+10.5) + Seawall + Sparkling Ocean!
add_box("SeaPromenade", (95, 8.2, 0.14), (380, 5.2, 0.28), M_SIDEWALK, parent=env_root)
add_box("Seawall", (95, 10.9, 0.55), (380, 0.55, 0.95), M_CURB, parent=env_root)
add_box("OceanPlane", (95, 55.0, -0.35), (420, 88.0, 0.2), M_WATER, parent=env_root)

# Cute Sailboats floating in the sea
for i, (sx, sy) in enumerate([(22, 24), (78, 30), (145, 22), (205, 28)]):
    sb = add_empty(f"Sailboat_{i}", (sx, sy, -0.1), parent=env_root)
    add_box(f"Hull_{i}", (0, 0, 0.25), (3.4, 1.1, 0.55), M_RED_BUS if i % 2 == 0 else M_BLUE_BUS, parent=sb, bevel=0.12)
    add_cyl(f"Mast_{i}", (0, 0, 2.0), 0.06, 3.6, M_WOOD, parent=sb, segs=8)
    add_box(f"Sail_{i}", (0.7, 0.05, 2.2), (1.6, 0.06, 2.6), M_WHITE, parent=sb)

# Tropical Palm Trees along promenade
for i, px in enumerate(range(-35, 255, 22)):
    pg = add_empty(f"Palm_{i}", (px, 9.5, 0.25), parent=env_root)
    for k in range(5):
        add_cyl(f"PTrk_{i}_{k}", (k * 0.08, -k * 0.12, 0.55 + k * 0.95), 0.24 - k * 0.025, 1.05, M_TRUNK, parent=pg, rot=(0.12, 0.06, 0), segs=8)
    top = (0.35, -0.55, 5.1)
    for a in range(7):
        ang = (a / 7.0) * math.tau
        add_box(f"PFrond_{i}_{a}", (top[0] + math.cos(ang) * 1.15, top[1] + math.sin(ang) * 1.15, top[2] - 0.15),
                (2.3, 0.48, 0.07), M_PALM, parent=pg, rot=(0.35 * math.sin(ang), -0.35 * math.cos(ang), ang))

# Left Sidewalk + Pastel Art-Deco Coastal Apartment Buildings + Tall Distant Skyscrapers!
add_box("LeftWalk", (95, -10.8, 0.14), (380, 4.5, 0.28), M_SIDEWALK, parent=env_root)
bldg_mats = [
    make_mat("BldgCream", (0.93, 0.87, 0.74), rough=0.72),
    make_mat("BldgYel", (0.94, 0.79, 0.42), rough=0.68),
    make_mat("BldgPeach", (0.90, 0.70, 0.56), rough=0.72),
    make_mat("BldgSky", (0.76, 0.84, 0.90), rough=0.65),
]
sky_mat = make_mat("SkyscraperGlass", (0.58, 0.69, 0.78), rough=0.22, metal=0.45)

for i, bx in enumerate(range(-45, 255, 16)):
    bh = 10.5 + (i % 3) * 3.8
    bw = 12.2
    bd = 7.5
    bm = bldg_mats[i % len(bldg_mats)]
    add_box(f"Apt_{i}", (bx, -17.5, bh / 2), (bw, bd, bh), bm, parent=env_root)
    # Recessed window bands on street-facing wall
    floors = int(bh // 2.8)
    for fl in range(floors):
        wz = 1.8 + fl * 2.7
        add_box(f"Win_{i}_{fl}", (bx, -13.68, wz), (bw - 1.8, 0.18, 1.35), M_DARK_WIN, parent=env_root)
        add_box(f"Bal_{i}_{fl}", (bx, -13.42, wz - 0.72), (bw - 1.2, 0.55, 0.25), M_WHITE, parent=env_root)
    # Distant tall skyscraper tower behind every other block
    if i % 2 == 0:
        sh = 24.0 + (i % 4) * 5.5
        add_box(f"Tower_{i}", (bx + 4, -31.0, sh / 2), (10.5, 9.5, sh), sky_mat, parent=env_root)
        for wz in range(4, int(sh) - 2, 3):
            add_box(f"TWin_{i}_{wz}", (bx + 4, -26.15, wz), (8.8, 0.15, 1.2), M_WHITE, parent=env_root)

# ==================== YELLOW-BLACK STRIPED OVERHEAD STEEL RAILWAY BRIDGE (X = 19.0) ====================
BRIDGE_X = 19.0
BRIDGE_CLEAR_Z = 4.65  # Stacked buses (height ~5.45m) SLAM into this! Drop-Frame bus (height ~4.15m) glides right under!
bridge_root = add_empty("RailwayBridge", (BRIDGE_X, -1.5, 0), parent=env_root)
add_box("BridgePierL", (0, -9.8, 3.0), (2.4, 2.2, 6.0), M_CURB, parent=bridge_root)
add_box("BridgePierR", (0, 8.8, 3.0), (2.4, 2.2, 6.0), M_CURB, parent=bridge_root)
add_box("BridgeGirder", (0, -0.5, BRIDGE_CLEAR_Z + 1.05), (3.4, 21.0, 2.1), M_BRIDGE_GREEN, parent=bridge_root, bevel=0.06)
# Bold yellow-and-black hazard stripe fascia along bottom edge of bridge
for sy in range(-9, 10):
    sm = M_YELLOW if sy % 2 == 0 else M_BLACK
    add_box(f"BrHazard_{sy}", (-1.74, sy - 0.5, BRIDGE_CLEAR_Z + 0.22), (0.12, 0.98, 0.44), sm, parent=bridge_root)
    add_box(f"BrHazardB_{sy}", (1.74, sy - 0.5, BRIDGE_CLEAR_Z + 0.22), (0.12, 0.98, 0.44), sm, parent=bridge_root)

# ==================== ANIMATED BACKGROUND BLACK-AND-YELLOW CITY TAXIS ====================
taxis = []
for i, (tx0, ty, speed) in enumerate([(-25, -4.4, 0.28), (18, -4.4, 0.25), (68, -4.4, 0.30), (130, -4.4, 0.26)]):
    tg = add_empty(f"Taxi_{i}", (tx0, ty, 0), parent=env_root)
    add_box(f"TxBody_{i}", (0, 0, 0.65), (3.2, 1.5, 0.72), M_BLACK, parent=tg, bevel=0.12)
    add_box(f"TxRoof_{i}", (-0.1, 0, 1.25), (1.7, 1.38, 0.56), M_YELLOW, parent=tg, bevel=0.1)
    add_box(f"TxWin_{i}", (-0.1, 0, 1.24), (1.5, 1.42, 0.40), M_GLASS, parent=tg)
    for wx in (-0.95, 0.95):
        for wy in (-0.75, 0.75):
            add_cyl(f"TxW_{i}_{wx}_{wy}", (wx, wy, 0.32), 0.32, 0.24, M_BLACK, parent=tg, rot=(math.pi / 2, 0, 0), segs=12)
    kf_loc(tg, 1, (tx0, ty, 0))
    kf_loc(tg, TOTAL_FRAMES, (tx0 + speed * TOTAL_FRAMES * 0.45, ty, 0))
    taxis.append(tg)

# ==================== CUTE 3D CLAY/CAPSULE CHARACTER BUILDER (PIKO & PASSENGERS!) ====================
SKIN_TONES = [
    make_mat("SkinA", (0.86, 0.62, 0.44), rough=0.52),
    make_mat("SkinB", (0.76, 0.52, 0.36), rough=0.52),
    make_mat("SkinC", (0.92, 0.72, 0.54), rough=0.52),
    make_mat("PikoHead", (0.98, 0.96, 0.94), rough=0.32, coat=0.25),  # Piko signature white ball head!
]
SHIRT_MATS = [
    make_mat("ShirtMustard", (0.94, 0.70, 0.18), rough=0.55),  # Piko driver signature gold/mustard!
    make_mat("ShirtOrange", (0.92, 0.42, 0.14), rough=0.58),
    make_mat("ShirtTeal", (0.14, 0.62, 0.58), rough=0.58),
    make_mat("ShirtPink", (0.86, 0.26, 0.48), rough=0.58),
    make_mat("ShirtGreen", (0.22, 0.64, 0.28), rough=0.58),
    make_mat("ShirtPurple", (0.48, 0.28, 0.74), rough=0.58),
]
M_HAIR_DARK = make_mat("HairDark", (0.10, 0.08, 0.07), rough=0.65)
M_EYE_WHITE = make_mat("EyeWhite", (0.98, 0.98, 0.98), rough=0.15)
M_PANTS = make_mat("PantsDark", (0.18, 0.22, 0.30), rough=0.72)

def make_3d_char(name, loc, parent, is_piko=False, shirt_idx=1, skin_idx=0, rot_z=0.0, seated=True):
    cg = add_empty(name, loc, parent=parent)
    cg.rotation_euler = (0, 0, rot_z)
    skin = SKIN_TONES[3] if is_piko else SKIN_TONES[skin_idx % 3]
    shirt = SHIRT_MATS[0] if is_piko else SHIRT_MATS[shirt_idx % len(SHIRT_MATS)]
    # Cute capsule torso
    add_cyl(f"{name}_Torso", (0, 0, 0.38 if seated else 0.72), 0.20, 0.46, shirt, parent=cg, segs=14)
    add_sphere(f"{name}_Shldr", (0, 0, 0.60 if seated else 0.94), 0.20, shirt, parent=cg, segs=14)
    if not seated:
        add_cyl(f"{name}_LegL", (0, -0.09, 0.26), 0.07, 0.50, M_PANTS, parent=cg, segs=10)
        add_cyl(f"{name}_LegR", (0, 0.09, 0.26), 0.07, 0.50, M_PANTS, parent=cg, segs=10)
    # Big cute glossy 3D spherical head!
    hz = 0.88 if seated else 1.22
    add_sphere(f"{name}_Head", (0, 0, hz), 0.24, skin, parent=cg, segs=18)
    # Hair cap
    add_sphere(f"{name}_Hair", (-0.03, 0, hz + 0.08), 0.23, M_HAIR_DARK, parent=cg, scale=(0.98, 1.02, 0.78), segs=14)
    # Big expressive 3D googly eyes facing +X
    for ey in (-0.085, 0.085):
        add_sphere(f"{name}_EyeW_{ey}", (0.19, ey, hz + 0.02), 0.055, M_EYE_WHITE, parent=cg, segs=10)
        add_sphere(f"{name}_EyeP_{ey}", (0.235, ey, hz + 0.02), 0.026, M_BLACK, parent=cg, segs=8)
    # Cute 3D nose
    add_sphere(f"{name}_Nose", (0.235, 0, hz - 0.04), 0.035, skin, parent=cg, segs=8)
    # Arms
    for ay in (-0.23, 0.23):
        add_cyl(f"{name}_Arm_{ay}", (0.08 if seated else 0.0, ay, hz - 0.36), 0.055, 0.34, shirt, parent=cg,
                rot=(0, math.radians(55 if seated else 12), 0), segs=10)
    return cg

# ==================== HERO ANIMATED 3D DOUBLE-DECKER BUS RIG ====================
# Coordinate convention: Bus drives along +X (front = +X, rear = -X, right/sea side = +Y, left/city side = -Y)
bus_root = add_empty("BusRoot", (0.0, 2.2, 0.0))      # drives along X & tilts around X-axis (roll!)
bus_body = add_empty("BusBody", (0.0, 0.0, 0.0), parent=bus_root)  # lowers cleanly on DROP FRAME!

# --- LOWER STEEL CHASSIS & DROP FRAME ---
chassis_group = add_empty("DropFrameChassis", (0, 0, 0.52), parent=bus_root)
chassis_beam_L = add_box("ChassisBeamL", (0, -0.95, 0), (7.6, 0.16, 0.18), M_STEEL, parent=chassis_group)
chassis_beam_R = add_box("ChassisBeamR", (0, 0.95, 0), (7.6, 0.16, 0.18), M_STEEL, parent=chassis_group)
# Center Drop-Frame U-section that visibly bends lower at 24.3–26.8s!
drop_section = add_empty("DropSection", (0, 0, 0), parent=chassis_group)
add_box("DropFloor", (-0.1, 0, 0.02), (4.6, 2.25, 0.14), M_STEEL, parent=drop_section)

# --- LOWER BUS WHEELS + GLOWING ORANGE ANTI-ROLL BAR ---
wheels = []
wheel_positions = [(2.45, -1.16, 0.48), (2.45, 1.16, 0.48), (-2.35, -1.16, 0.48), (-2.35, 1.16, 0.48)]
for idx, wp in enumerate(wheel_positions):
    wg = add_empty(f"Wheel_{idx}", wp, parent=bus_root)
    add_cyl(f"Tyre_{idx}", (0, 0, 0), 0.48, 0.34, M_BLACK, parent=wg, rot=(math.pi / 2, 0, 0), segs=22)
    add_cyl(f"Rim_{idx}", (0, 0, 0), 0.27, 0.37, M_RIM, parent=wg, rot=(math.pi / 2, 0, 0), segs=16)
    add_cyl(f"Hub_{idx}", (0, 0, 0), 0.10, 0.40, M_RED_BUS, parent=wg, rot=(math.pi / 2, 0, 0), segs=10)
    wheels.append(wg)

# Anti-Roll Bar connecting front left & right wheels under front axle (visible during UNDER-CHASSIS DIVE!)
arb_group = add_empty("AntiRollBarGroup", (2.45, 0, 0.48), parent=bus_root)
add_cyl("ARBRod", (0, 0, 0), 0.085, 2.18, M_ORANGE_BAR, parent=arb_group, rot=(math.pi / 2, 0, 0), segs=14)
add_box("ARBArmL", (-0.35, -0.92, 0.05), (0.75, 0.12, 0.12), M_ORANGE_BAR, parent=arb_group)
add_box("ARBArmR", (-0.35, 0.92, 0.05), (0.75, 0.12, 0.12), M_ORANGE_BAR, parent=arb_group)
# Glowing green vertical force arrow beside front-right tyre for Anti-Roll Bar demo!
arb_arrow = add_empty("ARBArrow", (2.45, 1.38, 1.15), parent=bus_root)
add_cyl("ARBArrowStem", (0, 0, 0.25), 0.08, 0.55, M_GREEN_GLOW, parent=arb_arrow, segs=10)
bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.22, depth=0.36, location=(0, 0, -0.15), rotation=(math.pi, 0, 0))
arr_tip = bpy.context.active_object
arr_tip.name = "ARBArrowTip"
arr_tip.data.materials.append(M_GREEN_GLOW)
arr_tip.parent = arb_arrow

# --- LOWER RED BUS BODY (Glossy Candy Red, open-window showcase!) ---
lower_bus = add_empty("LowerBus", (0, 0, 0.65), parent=bus_body)
# Lower red skirt panels (front, rear, right, left cutaway panel)
add_box("LowFloorDeck", (0, 0, 0.08), (7.8, 2.42, 0.16), M_CURB, parent=lower_bus)
add_box("LowFrontSkirt", (3.85, 0, 0.56), (0.28, 2.42, 0.95), M_RED_BUS, parent=lower_bus, bevel=0.06)
add_box("LowRearSkirt", (-3.85, 0, 0.56), (0.28, 2.42, 0.95), M_RED_BUS, parent=lower_bus, bevel=0.06)
add_box("LowRightSkirt", (0, 1.16, 0.52), (7.6, 0.14, 0.86), M_RED_BUS, parent=lower_bus, bevel=0.04)
# Left side panel (fades/hides during cutaway Drop-Frame & Engine beats so viewer sees INSIDE cleanly!)
low_left_skirt = add_box("LowLeftSkirt", (0, -1.16, 0.52), (7.6, 0.14, 0.86), M_RED_BUS, parent=lower_bus, bevel=0.04)
# Lower roof slab (becomes Upper Deck floor!)
add_box("LowRoof", (0, 0, 2.12), (7.9, 2.46, 0.16), M_RED_BUS, parent=lower_bus, bevel=0.05)
# Window pillars around lower deck
for px in (-3.75, -2.0, -0.3, 1.4, 3.0, 3.78):
    add_box(f"LowPilL_{px}", (px, -1.16, 1.48), (0.14, 0.12, 1.18), M_RED_BUS, parent=lower_bus)
    add_box(f"LowPilR_{px}", (px, 1.16, 1.48), (0.14, 0.12, 1.18), M_RED_BUS, parent=lower_bus)
# Chrome Grille, Bumper, Headlights & Taillights
add_box("FrontBumper", (4.05, 0, 0.16), (0.24, 2.48, 0.22), M_RIM, parent=lower_bus, bevel=0.04)
add_box("FrontGrille", (4.00, 0, 0.62), (0.08, 1.15, 0.56), M_RIM, parent=lower_bus)
for ly in (-0.84, 0.84):
    add_cyl(f"Headlight_{ly}", (4.00, ly, 0.60), 0.17, 0.08, M_HEADLIGHT, parent=lower_bus, rot=(0, math.pi / 2, 0), segs=14)
    add_box(f"Taillight_{ly}", (-4.00, ly, 0.58), (0.08, 0.34, 0.18), M_TAILLIGHT, parent=lower_bus)
# Front Route Display Box ("42 SEA FACE")
add_box("FrontRouteBox", (3.92, 0, 1.98), (0.14, 1.55, 0.28), M_BLACK, parent=lower_bus)
add_box("FrontRouteGlow", (4.00, 0, 1.98), (0.04, 1.38, 0.18), M_WHITE, parent=lower_bus)

# Front Boarding Door (opens beside driver at 89.4s!)
front_door = add_empty("FrontDoorPivot", (3.15, -1.16, 0.2), parent=lower_bus)
add_box("FrontDoorLeaf", (-0.42, 0, 0.90), (0.84, 0.10, 1.75), M_RED_BUS, parent=front_door)
add_box("FrontDoorGlass", (-0.42, -0.02, 1.28), (0.64, 0.12, 0.72), M_GLASS, parent=front_door)

# Lower Deck Seats + Driver Piko + Cute 3D Passengers!
add_cyl("SteeringWheel", (3.25, 0.58, 1.05), 0.22, 0.05, M_BLACK, parent=lower_bus, rot=(0, math.radians(65), 0), segs=14)
piko_driver = make_3d_char("PikoDriver", (2.68, 0.58, 0.24), parent=lower_bus, is_piko=True, seated=True)
for idx, sx in enumerate([-2.6, -1.4, -0.2, 1.0]):
    for sy_i, sy in enumerate([-0.68, 0.68]):
        add_box(f"LowSeat_{idx}_{sy_i}", (sx, sy, 0.45), (0.62, 0.64, 0.52), M_SEAT, parent=lower_bus, bevel=0.05)
        add_box(f"LowSeatB_{idx}_{sy_i}", (sx - 0.24, sy, 0.78), (0.14, 0.64, 0.55), M_SEAT, parent=lower_bus, bevel=0.04)
        make_3d_char(f"LowPass_{idx}_{sy_i}", (sx + 0.04, sy, 0.34), parent=lower_bus,
                     shirt_idx=(idx * 2 + sy_i + 1), skin_idx=(idx + sy_i), seated=True)

# --- ANIMATED ENGINE BLOCK (under floor -> next to driver -> rear!) & ELECTRIC BATTERY PACK ---
engine_block = add_empty("EngineBlock", (0.2, 0.0, 0.55), parent=bus_body)
add_box("EngCore", (0, 0, 0), (1.15, 0.82, 0.68), M_ENGINE, parent=engine_block, bevel=0.06)
for fx in (-0.35, 0.0, 0.35):
    add_box(f"EngFin_{fx}", (fx, 0, 0.38), (0.14, 0.76, 0.14), M_STEEL, parent=engine_block)

battery_pack = add_empty("ElectricBattery", (0.0, 0.0, 0.42), parent=bus_body)
add_box("BatMain", (0, 0, 0), (4.4, 1.75, 0.24), M_BATTERY, parent=battery_pack, bevel=0.05)
for bx in (-1.5, -0.5, 0.5, 1.5):
    add_box(f"BatCell_{bx}", (bx, 0, 0.14), (0.72, 1.45, 0.08), M_WHITE, parent=battery_pack)

# --- UPPER DECK (Starts as stacked separate Blue Bus -> detaches wheels/floor -> fuses -> Silver Aluminium -> Red!) ---
upper_bus = add_empty("UpperBus", (0, 0, 3.18), parent=bus_body)  # drops smoothly to z = 2.78 when fused!
add_box("UpFrontSkirt", (3.85, 0, 0.44), (0.26, 2.40, 0.86), M_UPPER_DYN, parent=upper_bus, bevel=0.06)
add_box("UpRearSkirt", (-3.85, 0, 0.44), (0.26, 2.40, 0.86), M_UPPER_DYN, parent=upper_bus, bevel=0.06)
add_box("UpRightSkirt", (0, 1.15, 0.44), (7.6, 0.14, 0.84), M_UPPER_DYN, parent=upper_bus, bevel=0.04)
add_box("UpLeftSkirt", (0, -1.15, 0.44), (7.6, 0.14, 0.84), M_UPPER_DYN, parent=upper_bus, bevel=0.04)
add_box("UpRoof", (0, 0, 2.02), (7.92, 2.46, 0.22), M_UPPER_DYN, parent=upper_bus, bevel=0.08)
for px in (-3.75, -2.0, -0.3, 1.4, 3.0, 3.78):
    add_box(f"UpPilL_{px}", (px, -1.15, 1.40), (0.14, 0.12, 1.14), M_UPPER_DYN, parent=upper_bus)
    add_box(f"UpPilR_{px}", (px, 1.15, 1.40), (0.14, 0.12, 1.14), M_UPPER_DYN, parent=upper_bus)
add_box("UpRouteBox", (3.92, 0, 1.88), (0.14, 1.48, 0.26), M_BLACK, parent=upper_bus)
add_box("UpRouteGlow", (4.00, 0, 1.88), (0.04, 1.32, 0.16), M_WHITE, parent=upper_bus)

# Upper bus detachable tyres & floor (visibly detach & fly away at 11.8–14.2s!)
upper_detach = add_empty("UpperDetachables", (0, 0, -0.18), parent=upper_bus)
add_box("UpOldFloor", (0, 0, 0.08), (7.6, 2.32, 0.14), M_STEEL, parent=upper_detach)
for i, (wx, wy) in enumerate([(2.4, -1.1), (2.4, 1.1), (-2.3, -1.1), (-2.3, 1.1)]):
    add_cyl(f"UpOldW_{i}", (wx, wy, -0.12), 0.36, 0.26, M_BLACK, parent=upper_detach, rot=(math.pi / 2, 0, 0), segs=14)

# Upper Deck Blue Seats + Upper Deck Passengers (appear packed during top-heavy turn!) + 10 Burlap Sandbags!
upper_pass_group = add_empty("UpperPassengers", (0, 0, 0), parent=upper_bus)
sandbag_group = add_empty("SandbagsGroup", (0, 0, 0), parent=upper_bus)
for idx, sx in enumerate([-2.5, -1.2, 0.1, 1.4, 2.6]):
    for sy_i, sy in enumerate([-0.68, 0.68]):
        add_box(f"UpSeat_{idx}_{sy_i}", (sx, sy, 0.36), (0.62, 0.64, 0.48), M_SEAT, parent=upper_bus, bevel=0.05)
        add_box(f"UpSeatB_{idx}_{sy_i}", (sx - 0.24, sy, 0.70), (0.14, 0.64, 0.54), M_SEAT, parent=upper_bus, bevel=0.04)
        make_3d_char(f"UpPass_{idx}_{sy_i}", (sx + 0.04, sy, 0.28), parent=upper_pass_group,
                     shirt_idx=(idx + sy_i * 3 + 2), skin_idx=(idx + sy_i + 1), seated=True)
        # Burlap sandbag for 28° tilt test!
        add_box(f"Bag_{idx}_{sy_i}", (sx + 0.06, sy, 0.78), (0.48, 0.54, 0.54), M_SANDBAG, parent=sandbag_group, bevel=0.14)

# --- OUTSIDE WOODEN LADDER + 3 TUMBLING PASSENGERS (33.5–37.0s) ---
out_ladder = add_empty("OutsideLadder", (-4.12, -0.35, 0.45), parent=bus_body)
add_cyl("LadRailL", (0, -0.26, 1.85), 0.05, 3.7, M_WOOD, parent=out_ladder, segs=8)
add_cyl("LadRailR", (0, 0.26, 1.85), 0.05, 3.7, M_WOOD, parent=out_ladder, segs=8)
for rz in range(8):
    add_cyl(f"LadRung_{rz}", (0, 0, 0.35 + rz * 0.44), 0.035, 0.54, M_WOOD, parent=out_ladder, rot=(math.pi / 2, 0, 0), segs=8)

tumblers = []
for i in range(3):
    tchar = make_3d_char(f"Tumbler_{i}", (-4.38, -0.35 + (i - 1) * 0.25, 0.9 + i * 0.85), parent=bus_body,
                         shirt_idx=i + 2, skin_idx=i, seated=False)
    tumblers.append(tchar)

# --- CURVED GOLDEN SPIRAL STAIRCASE & REAR PLATFORM (38.3s+) ---
spiral_stairs = add_empty("SpiralStairs", (-3.15, -0.58, 0.78), parent=bus_body)
add_cyl("StairPole", (0, 0, 1.15), 0.08, 2.35, M_YELLOW, parent=spiral_stairs, segs=12)
for k in range(10):
    ang = k * 0.34
    add_box(f"Step_{k}", (math.cos(ang) * 0.38, math.sin(ang) * 0.38, 0.16 + k * 0.21),
            (0.68, 0.26, 0.07), M_WOOD, parent=spiral_stairs, rot=(0, 0, ang))

# --- GLOWING RED-WHITE CENTER-OF-GRAVITY MARKER ---
cog_marker = add_empty("COGMarker", (2.6, -1.55, 3.2), parent=bus_body)
add_sphere("COGOrb", (0, 0, 0), 0.32, M_COG_RED, parent=cog_marker, segs=16)
add_cyl("COGRing", (0, 0, 0), 0.36, 0.08, M_WHITE, parent=cog_marker, rot=(math.pi / 2, 0, 0), segs=18)

# --- GIANT COLORFUL ROLY-POLY WOBBLING DOLL (56.8–64.5s) ---
roly_poly = add_empty("RolyPolyDoll", (3.6, -3.25, 0.0), parent=bus_root)
add_sphere("RPBase", (0, 0, 0.68), 0.68, M_RED_BUS, parent=roly_poly, segs=20)
add_cyl("RPBand", (0, 0, 0.70), 0.69, 0.22, M_YELLOW, parent=roly_poly, segs=20)
add_sphere("RPMid", (0, 0, 1.12), 0.52, M_GREEN_GLOW, parent=roly_poly, segs=18)
add_sphere("RPHead", (0, 0, 1.65), 0.32, SKIN_TONES[2], parent=roly_poly, segs=16)
bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=0.28, depth=0.36, location=(0, 0, 2.02))
rp_hat = bpy.context.active_object
rp_hat.name = "RPHat"
rp_hat.data.materials.append(M_YELLOW)
rp_hat.parent = roly_poly
for ey in (-0.11, 0.11):
    add_sphere(f"RPEyeW_{ey}", (0.26, ey, 1.68), 0.065, M_EYE_WHITE, parent=roly_poly, segs=10)
    add_sphere(f"RPEyeP_{ey}", (0.31, ey, 1.68), 0.03, M_BLACK, parent=roly_poly, segs=8)

# --- BRIGHT GREEN SUBMARINE PERISCOPE + GOLDEN SIGHTLINE RAY (94.0–97.8s) & MODERN CCTV DOME (97.9s+) ---
periscope = add_empty("SubPeriscope", (3.35, -0.35, 2.25), parent=bus_body)
add_box("PeriTube", (0, 0, 0.55), (0.34, 0.38, 1.75), M_PERISCOPE, parent=periscope, bevel=0.05)
add_box("PeriTopHood", (-0.18, 0, 1.25), (0.48, 0.42, 0.36), M_PERISCOPE, parent=periscope, bevel=0.04)
add_box("PeriRay", (-0.85, 0, 1.25), (1.15, 0.08, 0.08), M_GOLD_RAY, parent=periscope)

cctv_cam = add_empty("ModernCCTV", (3.35, -0.25, 4.35), parent=bus_body)
add_sphere("CCTVDome", (0, 0, 0), 0.22, M_BLACK, parent=cctv_cam, segs=14)
add_sphere("CCTVLens", (-0.16, 0, -0.05), 0.09, M_BATTERY, parent=cctv_cam, segs=10)

# --- 3D CARTOON DUST CLOUD PUFFS ---
dust_cloud = add_empty("DustCloud", (-3.5, 0, 0.4), parent=bus_root)
for i, (dx, dy, dz, dr) in enumerate([
    (0, 0, 0.3, 0.85), (-0.9, 0.6, 0.5, 0.72), (-0.7, -0.6, 0.45, 0.78),
    (0.8, 0.5, 0.35, 0.65), (0.5, -0.7, 0.6, 0.70), (-1.4, 0.0, 0.85, 0.92),
]):
    add_sphere(f"DustP_{i}", (dx, dy, dz), dr, M_DUST, parent=dust_cloud, segs=12)

# ==================== ANIMATION CHOREOGRAPHY (EXACTLY LOCKED TO 104.32s CLEANED HINDI VOICE!) ====================
# Helper: animate Bus X travel & smooth wheel spin along the coastal boulevard
bus_x_keys = [
    (1, 0.0),
    (F(6.8), 13.1),      # reaches Railway Bridge (X = 19.0, bus front = 13.1+4.0 = 17.1 -> SMASH!)
    (F(9.2), 12.6),      # recoils slightly after bridge hit
    (F(17.5), 12.6),     # stays in front of bridge during upper-deck disassembly & fusion
    (F(18.6), 14.2),     # inches forward & scrapes bridge!
    (F(28.5), 14.2),     # pauses during Engine shift + Drop-Frame bend
    (F(32.5), 32.0),     # glides cleanly RIGHT UNDER the railway bridge!
    (F(35.3), 42.0),     # hard brake -> ladder passengers tumble!
    (F(43.5), 42.0),     # Rear Spiral Staircase builds smoothly
    (F(48.3), 62.0),     # accelerates into corner -> tips over onto road!
    (F(53.0), 62.0),     # lies tipped over on road
    (F(64.5), 76.0),     # upright cruise during Aluminium/Steel + Roly-Poly demo
    (F(75.2), 76.0),     # holds cleanly during Sandbags + 10° -> 20° -> 28° Tilt Test
    (F(84.0), 86.0),     # rolls smoothly during UNDER-CHASSIS Anti-Roll Bar dive
    (F(96.6), 102.0),    # cruises during Front Door + Submarine Periscope demo
    (TOTAL_FRAMES, 128.0),  # grand coastal boulevard finale cruise!
]
for fr, bx in bus_x_keys:
    kf_loc(bus_root, fr, (bx, 2.2, 0.0))
    # Wheel rotation synced to distance travelled (theta = distance / radius)
    for wg in wheels:
        kf_rot(wg, fr, (0, bx / 0.48, 0))

# Bus Roll / Tilt Animation (Corner Flip at 48.2s + 10° -> 20° -> 28° Tilt Test at 69.7–74.5s!)
bus_roll_keys = [
    (1, 0.0),
    (F(46.8), 0.0),
    (F(47.8), math.radians(16)),
    (F(48.5), math.radians(74)),     # dramatic sideways bus flip!
    (F(52.8), math.radians(74)),
    (F(53.8), 0.0),                  # snaps cleanly upright!
    (F(69.2), 0.0),
    (F(70.0), math.radians(-10)),    # 10 degrees!
    (F(70.7), math.radians(-20)),    # 20 degrees!
    (F(71.8), math.radians(-28)),    # 28 degrees — DOES NOT FLIP!
    (F(73.8), math.radians(-28)),
    (F(74.6), 0.0),                  # snaps smoothly back upright!
    (F(76.2), math.radians(6)),      # gentle corner sway demo before Anti-Roll Bar
    (F(77.2), math.radians(-6)),
    (F(78.2), 0.0),
    (TOTAL_FRAMES, 0.0),
]
for fr, ang in bus_roll_keys:
    kf_rot(bus_root, fr, (ang, 0, 0))

# Bridge Crash Pitch Recoil on Upper Bus (6.8s) + Disassembly & Fusion (11.5–16.8s)
kf_loc(upper_bus, 1, (0, 0, 3.18))
kf_rot(upper_bus, 1, (0, 0, 0))
kf_rot(upper_bus, F(6.6), (0, 0, 0))
kf_rot(upper_bus, F(7.0), (0, math.radians(-7), 0))  # slammed back by bridge!
kf_rot(upper_bus, F(9.0), (0, 0, 0))
kf_loc(upper_bus, F(10.8), (0, 0, 3.18))
kf_loc(upper_bus, F(12.2), (0, 0, 3.95))             # lifts cleanly while old tyres/floor detach!
kf_loc(upper_bus, F(14.5), (0, 0, 3.95))
kf_loc(upper_bus, F(16.2), (0, 0, 2.74))             # drops flush onto lower roof -> UPPER DECK!
kf_loc(upper_bus, TOTAL_FRAMES, (0, 0, 2.74))

# Upper Bus Detachable Tyres & Floor fly off cleanly at 11.8–14.2s
kf_vis(upper_detach, 1, True)
kf_loc(upper_detach, F(11.4), (0, 0, -0.18))
kf_scale(upper_detach, F(11.4), (1, 1, 1))
kf_loc(upper_detach, F(13.8), (0, 2.2, -1.6))
kf_scale(upper_detach, F(13.8), (0.01, 0.01, 0.01))
kf_vis(upper_detach, F(14.0), False)

# Upper Bus Color Morph: Blue -> Silver Aluminium (54.4s) -> Matching Red Double-Decker (64.5s)!
def kf_upper_mat(frame, col, metal):
    upper_bsdf.inputs["Base Color"].default_value = (*col, 1.0)
    upper_bsdf.inputs["Base Color"].keyframe_insert("default_value", frame=frame)
    upper_bsdf.inputs["Metallic"].default_value = metal
    upper_bsdf.inputs["Metallic"].keyframe_insert("default_value", frame=frame)

kf_upper_mat(1, (0.08, 0.34, 0.78), 0.0)
kf_upper_mat(F(53.8), (0.08, 0.34, 0.78), 0.0)
kf_upper_mat(F(54.8), (0.78, 0.83, 0.88), 0.92)  # gleaming silver Aluminium!
kf_upper_mat(F(63.8), (0.78, 0.83, 0.88), 0.92)
kf_upper_mat(F(65.0), (0.82, 0.08, 0.08), 0.05)  # iconic classic Red Double-Decker!

# Cutaway Left Skirt (hides during Drop Frame / Engine shift so inside is 100% clear!)
kf_vis(low_left_skirt, 1, True)
kf_vis(low_left_skirt, F(19.6), False)
kf_vis(low_left_skirt, F(29.0), True)
kf_vis(low_left_skirt, F(87.2), False)
kf_vis(low_left_skirt, F(91.2), True)

# Engine Block Movement: under floor -> next to driver (20.5–23.2s) -> rear (88.0–89.2s) -> replaced by Battery (99.4s)!
kf_vis(engine_block, 1, True)
kf_loc(engine_block, 1, (0.2, 0.0, 0.55))
kf_loc(engine_block, F(20.4), (0.2, 0.0, 0.55))
kf_loc(engine_block, F(22.8), (3.15, -0.58, 0.95))   # right next to driver!
kf_loc(engine_block, F(87.6), (3.15, -0.58, 0.95))
kf_loc(engine_block, F(89.2), (-3.15, 0.0, 0.95))    # shifted to rear!
kf_vis(engine_block, F(99.3), True)
kf_vis(engine_block, F(99.5), False)

# Electric Battery Pack (glows blue at 99.5s!)
kf_vis(battery_pack, 1, False)
kf_vis(battery_pack, F(99.4), True)
kf_scale(battery_pack, F(99.4), (0.01, 0.01, 0.01))
kf_scale(battery_pack, F(100.2), (1, 1, 1))

# DROP FRAME: lowers BusBody & DropSection smoothly by 0.52m at 24.4–26.8s!
kf_loc(bus_body, 1, (0, 0, 0.0))
kf_loc(bus_body, F(24.4), (0, 0, 0.0))
kf_loc(bus_body, F(26.8), (0, 0, -0.46))             # whole bus drops safely below bridge!
kf_loc(drop_section, 1, (0, 0, 0.0))
kf_loc(drop_section, F(24.4), (0, 0, 0.0))
kf_loc(drop_section, F(26.8), (0, 0, -0.34))

# Outside Wooden Ladder + 3 Tumbling Passengers (33.5–37.2s)
kf_vis(out_ladder, 1, False)
kf_vis(out_ladder, F(33.4), True)
kf_vis(out_ladder, F(37.2), False)
for i, tc in enumerate(tumblers):
    kf_vis(tc, 1, False)
    kf_vis(tc, F(33.4), True)
    kf_loc(tc, F(33.4), (-4.38, -0.35 + (i - 1) * 0.2, 0.6 + i * 0.75))
    kf_rot(tc, F(33.4), (0, 0, 0))
    kf_loc(tc, F(35.1), (-4.38, -0.35 + (i - 1) * 0.2, 1.0 + i * 0.85))
    kf_rot(tc, F(35.1), (0, 0, 0))
    # Brake slam -> tumble comically onto asphalt!
    kf_loc(tc, F(36.2), (-5.6 - i * 0.75, -0.9 + i * 0.65, 0.28))
    kf_rot(tc, F(36.2), (math.radians(82), math.radians(35 * (i - 1)), math.radians(40 * i)))
    kf_vis(tc, F(37.2), False)

# Curved Golden Spiral Staircase (pops in cleanly at 38.4s!)
kf_vis(spiral_stairs, 1, False)
kf_vis(spiral_stairs, F(38.4), True)
kf_scale(spiral_stairs, F(38.4), (0.01, 0.01, 0.01))
kf_scale(spiral_stairs, F(40.2), (1, 1, 1))

# Upper Deck Passengers (pack in at 44.5s, hide during Sandbags 65.5–75.2s, return for finale!)
kf_vis(upper_pass_group, 1, False)
kf_vis(upper_pass_group, F(44.8), True)
kf_vis(upper_pass_group, F(65.5), False)
kf_vis(upper_pass_group, F(75.3), True)

# Sandbags drop cleanly onto every upper seat (66.5–75.2s)
kf_vis(sandbag_group, 1, False)
kf_vis(sandbag_group, F(66.5), True)
kf_loc(sandbag_group, F(66.5), (0, 0, 2.2))
kf_loc(sandbag_group, F(67.8), (0, 0, 0.0))
kf_vis(sandbag_group, F(75.3), False)

# Center-of-Gravity Marker (high during flip -> drops LOW during Aluminium/Steel!)
kf_vis(cog_marker, 1, False)
kf_vis(cog_marker, F(49.5), True)
kf_loc(cog_marker, F(49.5), (2.5, -1.55, 3.65))
kf_loc(cog_marker, F(54.2), (2.5, -1.55, 3.65))
kf_loc(cog_marker, F(56.4), (2.5, -1.55, 1.05))      # drops LOW!
kf_vis(cog_marker, F(64.5), False)
kf_vis(cog_marker, F(69.5), True)
kf_loc(cog_marker, F(69.5), (3.8, -0.1, 1.15))
kf_vis(cog_marker, F(74.8), False)

# Giant Roly-Poly Wobbling Doll beside bus (57.0–64.4s)
kf_vis(roly_poly, 1, False)
kf_vis(roly_poly, F(57.0), True)
kf_scale(roly_poly, F(57.0), (0.01, 0.01, 0.01))
kf_scale(roly_poly, F(57.6), (1, 1, 1))
kf_rot(roly_poly, F(58.8), (0, 0, 0))
kf_rot(roly_poly, F(59.9), (math.radians(52), 0, 0))  # pushed hard!
kf_rot(roly_poly, F(60.8), (math.radians(-28), 0, 0)) # springs back!
kf_rot(roly_poly, F(61.5), (math.radians(12), 0, 0))
kf_rot(roly_poly, F(62.2), (0, 0, 0))
kf_vis(roly_poly, F(64.4), False)

# Anti-Roll Bar Highlight Arrow (78.5–84.0s)
kf_vis(arb_arrow, 1, False)
kf_vis(arb_arrow, F(78.5), True)
kf_loc(arb_arrow, F(79.0), (2.45, 1.38, 1.25))
kf_loc(arb_arrow, F(80.6), (2.45, 1.38, 0.85))
kf_loc(arb_arrow, F(82.0), (2.45, 1.38, 1.25))
kf_vis(arb_arrow, F(84.2), False)

# Front Door opens beside driver at 89.2s!
kf_rot(front_door, 1, (0, 0, 0))
kf_rot(front_door, F(89.0), (0, 0, 0))
kf_rot(front_door, F(90.2), (0, 0, math.radians(-82)))
kf_rot(front_door, F(96.0), (0, 0, 0))

# Submarine Periscope (94.0–97.8s) & Modern CCTV Dome (97.9s+)
kf_vis(periscope, 1, False)
kf_vis(periscope, F(94.0), True)
kf_loc(periscope, F(94.0), (3.35, -0.35, 1.2))
kf_loc(periscope, F(95.2), (3.35, -0.35, 2.35))
kf_vis(periscope, F(97.8), False)
kf_vis(cctv_cam, 1, False)
kf_vis(cctv_cam, F(97.8), True)

# Dust Clouds puff on startup, bridge crash (6.8s), ladder brake (35.3s), and bus flip (48.2s)!
kf_vis(dust_cloud, 1, True)
kf_scale(dust_cloud, 1, (1.1, 1.1, 1.1))
kf_scale(dust_cloud, F(3.2), (0.01, 0.01, 0.01))
kf_vis(dust_cloud, F(3.4), False)
for burst_t, dloc in [(6.8, (2.2, 0.0, 4.2)), (35.3, (-4.2, 0.0, 0.4)), (48.3, (0.0, 2.2, 0.5))]:
    kf_vis(dust_cloud, F(burst_t - 0.1), True)
    kf_loc(dust_cloud, F(burst_t - 0.1), dloc)
    kf_scale(dust_cloud, F(burst_t - 0.1), (0.1, 0.1, 0.1))
    kf_scale(dust_cloud, F(burst_t + 0.45), (1.85, 1.85, 1.55))
    kf_scale(dust_cloud, F(burst_t + 1.8), (0.01, 0.01, 0.01))
    kf_vis(dust_cloud, F(burst_t + 1.9), False)

# ==================== CINEMATIC BLENDER 3D DRONE CAMERA RIG ====================
cam_target = add_empty("CamTarget", (0, 2.2, 2.5))
bpy.ops.object.camera_add(location=(11, -7.5, 4.2))
cam = bpy.context.active_object
cam.name = "HeroCamera"
scene.camera = cam
cam.data.lens = 36.0
cam.data.clip_start = 0.1
cam.data.clip_end = 450.0
cam.data.dof.use_dof = True
cam.data.dof.focus_object = cam_target
cam.data.dof.aperture_fstop = 4.0

trk = cam.constraints.new("TRACK_TO")
trk.target = cam_target
trk.track_axis = "TRACK_NEGATIVE_Z"
trk.up_axis = "UP_Y"

def bx_at(sec):
    # Linear interpolation of bus_x_keys for accurate camera tracking offsets
    fr = F(sec)
    for i in range(len(bus_x_keys) - 1):
        f0, x0 = bus_x_keys[i]
        f1, x1 = bus_x_keys[i + 1]
        if f0 <= fr <= f1:
            u = (fr - f0) / max(1, f1 - f0)
            return x0 + (x1 - x0) * u
    return bus_x_keys[-1][1]

# Smooth choreographed 3D drone camera keyframes: (sec, cam_offset_from_bus_x, target_offset_from_bus_x, lens)
cam_plan = [
    (0.0,   (9.2, -7.2, 4.6),   (0.5, 2.2, 2.8), 35),   # Stacked Red+Blue buses speeding on coastal road!
    (4.5,   (11.0, -8.5, 4.4),  (2.0, 2.2, 3.0), 34),   # Pull back showing yellow-black Railway Bridge ahead!
    (7.2,   (9.8, -7.8, 4.2),   (2.2, 2.2, 3.6), 36),   # Bridge SMASH impact!
    (11.5,  (7.5, -9.8, 4.0),   (0.0, 2.2, 3.2), 36),   # Side-3/4 disassembly: tyres & floor fly off!
    (16.2,  (8.4, -8.2, 3.6),   (0.5, 2.2, 2.6), 36),   # UPPER DECK fuses flush!
    (19.0,  (8.8, -7.4, 3.8),   (1.5, 2.2, 3.2), 38),   # Roof still scrapes bridge!
    (22.0,  (6.2, -7.8, 2.2),   (1.8, 1.8, 1.5), 40),   # Cutaway zoom: yellow Engine shifts beside driver!
    (26.5,  (5.0, -8.5, 1.9),   (0.2, 1.8, 1.4), 38),   # DROP FRAME chassis bends downward!
    (31.2,  (9.5, -7.5, 3.4),   (0.8, 2.2, 2.4), 35),   # Glides cleanly under bridge!
    (34.2,  (-9.2, -6.5, 2.6),  (-3.5, 2.0, 1.9), 36),  # Swing to rear: outside ladder climb!
    (36.2,  (-10.5, -7.0, 2.4), (-4.5, 1.8, 1.1), 36),  # Brake -> passengers tumble on asphalt!
    (39.8,  (-7.2, -5.8, 2.4),  (-2.8, 1.6, 1.7), 40),  # Rear corner Spiral Staircase & Rear Platform!
    (45.5,  (9.2, -7.0, 4.2),   (0.4, 2.2, 2.6), 35),   # Packed upper deck speeds into turn!
    (49.0,  (10.5, -6.5, 3.4),  (0.0, 2.8, 1.6), 34),   # Dramatic sideways bus FLIP in dust cloud!
    (54.8,  (7.5, -9.2, 3.4),   (0.4, 2.0, 2.4), 36),   # Upright Silver Aluminium + Heavy Steel + COG drop!
    (60.0,  (9.0, -6.4, 2.1),   (2.2, 0.2, 1.4), 38),   # Close-up wobbling Roly-Poly doll right beside bus!
    (67.2,  (8.6, -8.0, 3.8),   (0.5, 2.2, 2.8), 36),   # Sandbags drop onto every upper seat!
    (71.8,  (10.8, -5.2, 2.6),  (0.8, 2.2, 2.2), 36),   # Dramatic 10° -> 20° -> 28° Tilt Test!
    (75.5,  (9.5, -6.2, 2.8),   (0.6, 2.2, 2.2), 36),   # Snaps upright cleanly!
    (79.2,  (6.2, 2.2, 0.68),   (2.4, 2.2, 0.55), 34),  # CINEMATIC DIVE UNDER FRONT AXLE -> ANTI-ROLL BAR!
    (83.2,  (5.8, 2.6, 0.72),   (2.4, 2.2, 0.55), 35),  # Hold low under chassis watching glowing orange rod!
    (88.5,  (7.8, -7.8, 2.5),   (0.8, 1.8, 1.7), 38),   # Climb back up: Engine to rear + Front Door opens!
    (95.2,  (7.6, -4.4, 3.4),   (2.6, 1.8, 2.8), 42),   # Tight push-in on green Submarine Periscope!
    (99.5,  (8.2, -7.2, 2.5),   (0.5, 2.0, 1.6), 36),   # Modern CCTV + glowing blue Electric Battery!
    (104.3, (12.0, -9.8, 5.2),  (0.0, 2.2, 2.4), 32),   # Grand sunny coastal skyline hero pull-back!
]

for sec, coff, toff, lens in cam_plan:
    fr = F(sec)
    bx = bx_at(sec)
    kf_loc(cam, fr, (bx + coff[0], coff[1], coff[2]))
    kf_loc(cam_target, fr, (bx + toff[0], toff[1], toff[2]))
    cam.data.lens = lens
    cam.data.keyframe_insert("lens", frame=fr)

# Ensure smooth Bezier curves across all animated objects
for act in bpy.data.actions:
    for fc in act.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = "BEZIER"
            kp.handle_left_type = "AUTO_CLAMPED"
            kp.handle_right_type = "AUTO_CLAMPED"

if args.save_blend:
    os.makedirs(os.path.dirname(os.path.abspath(args.save_blend)), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(args.save_blend))
    print(f"[SAVED BLEND] {os.path.abspath(args.save_blend)}", flush=True)

if args.build_only:
    print("[BUILD ONLY] Scene built & saved cleanly. Exiting.", flush=True)
    sys.exit(0)

# ==================== RENDER EXECUTION ====================
os.makedirs(args.out, exist_ok=True)
ext = "png" if (args.keyframes or args.format == "png") else "jpg"

if args.keyframes:
    # 8 representative story moments for fast visual inspection!
    sample_secs = [
        (2.0, "01_stacked_buses"),
        (7.1, "02_bridge_crash"),
        (22.2, "03_engine_dropframe"),
        (36.0, "04_ladder_tumble"),
        (48.8, "05_bus_flip"),
        (60.0, "06_aluminium_rolypoly"),
        (72.0, "07_tilt_28deg"),
        (80.5, "08_anti_roll_bar"),
    ]
    t0 = time.time()
    for sec, label in sample_secs:
        fr = F(sec)
        scene.frame_set(fr)
        out_p = os.path.abspath(os.path.join(args.out, f"{label}_f{fr:04d}.png"))
        scene.render.filepath = out_p
        bpy.ops.render.render(write_still=True)
        print(f"[KEYFRAME] {label} (f{fr}) rendered in {time.time() - t0:.1f}s -> {out_p}", flush=True)
else:
    # Native C++ animation render with persistent GPU data (zero Python loop overhead!)
    scene.frame_start = max(1, args.start)
    scene.frame_end = min(TOTAL_FRAMES, args.end)
    scene.render.filepath = os.path.abspath(os.path.join(args.out, "frame_"))
    bpy.ops.render.render(animation=True)
