"""Stylized ODDCHASER character -> GLB (skinned, rigged, face shape keys). Deterministic.
Usage: blender -b -P tools/blender/make_character.py -- <outdir> [hair=afro|curly|bun|short|long|spiky] [name]
Body is ~1.0 scale unit = 1.75 m. Bones: hips, spine, chest, neck, head, (shoulder/upperarm/forearm/hand).L/R, (thigh/shin/foot).L/R.
Face meshes (Eyes, Brows, Mouth) carry shape keys: happy, sad, angry, surprised, fear, confused, blink."""
import bpy, bmesh, sys, os, math, random
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
out = argv[0] if argv else '.'
hair_style = argv[1] if len(argv) > 1 else 'afro'
name = argv[2] if len(argv) > 2 else f'character_{hair_style}'
random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)

def hexrgb(h): return tuple(int(h[i:i+2], 16) / 255 for i in (1, 3, 5)) + (1,)
mats = {}
def mat(key, hexc, rough=0.8):
    if key in mats: return mats[key]
    m = bpy.data.materials.new(key); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexrgb(hexc); b.inputs['Roughness'].default_value = rough
    mats[key] = m; return m
def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
def sphere(nm, loc, scale, m, seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc, segments=seg, ring_count=seg // 2)
    o = bpy.context.active_object; o.name = nm; o.scale = scale; o.data.materials.append(m)
    bpy.ops.object.transform_apply(scale=True); smooth(o); return o
def capsule(nm, a, b, r, m):
    """Tapered limb segment between points a and b (cylinder + end caps as spheres, joined)."""
    a, b = Vector(a), Vector(b); mid = (a + b) / 2; d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=r, depth=d.length, location=mid)
    c = bpy.context.active_object; c.rotation_mode = 'QUATERNION'
    c.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
    bpy.ops.object.transform_apply(rotation=True)
    c.name = nm; c.data.materials.append(m); smooth(c)
    s1 = sphere(nm + '_a', a, (r, r, r), m, 16); s2 = sphere(nm + '_b', b, (r, r, r), m, 16)
    for o in (s1, s2): o.select_set(True)
    c.select_set(True); bpy.context.view_layer.objects.active = c; bpy.ops.object.join()
    return c

SKIN = mat('ink', '#0b0b0e', 0.9); TOP = mat('top', '#d9a21b'); PANTS = mat('pants', '#2d3550'); SHOE = mat('shoe', '#f2f0ea')
HAIRM = mat('hair', '#17151b', 0.7); WHITE = mat('white', '#fbf3e4', 0.5); ACC = mat('accent', '#f4ead6')
parts = []   # skinned meshes
# ---- proportions (metres; character ~1.75)
HIP_Z, SPINE_Z, CHEST_Z, NECK_Z, HEAD_Z = 0.95, 1.12, 1.30, 1.50, 1.62
SH = 0.21; ARM = (0.30, 0.27); LEG = (0.46, 0.46)
# ---- head (large stylised sphere, slightly oval) with jaw-less cartoon read
head = sphere('Head', (0, 0, HEAD_Z + 0.08), (0.17, 0.165, 0.19), SKIN, 48); parts.append(head)
neck = capsule('Neck', (0, 0, NECK_Z - 0.05), (0, 0, NECK_Z + 0.06), 0.045, SKIN); parts.append(neck)
# ---- torso: hoodie body with collar, hem and cuffs (separate shell so cloth reads thicker than skin)
torso = capsule('Torso', (0, 0, SPINE_Z - 0.04), (0, 0, CHEST_Z + 0.08), 0.15, TOP); torso.scale = (1, 0.72, 1)
bpy.context.view_layer.objects.active = torso; bpy.ops.object.transform_apply(scale=True); parts.append(torso)
collar = sphere('Collar', (0, 0, CHEST_Z + 0.20), (0.115, 0.095, 0.045), mat('collar', '#b8820f')); parts.append(collar)
hem = sphere('Hem', (0, 0, HIP_Z + 0.12), (0.165, 0.125, 0.04), mat('hem', '#b8820f')); parts.append(hem)
zip_ = bpy.ops.mesh.primitive_cube_add(location=(0, -0.112, SPINE_Z + 0.12), scale=(0.006, 0.004, 0.17)); zp = bpy.context.active_object; zp.name = 'Zip'; zp.data.materials.append(ACC); parts.append(zp)
for sd, sx in (('L', 1), ('R', -1)):
    sh_p = (sx * SH, 0, CHEST_Z + 0.10); el = (sx * (SH + 0.03), 0, CHEST_Z + 0.10 - ARM[0]); wr = (sx * (SH + 0.03), -0.02, CHEST_Z + 0.10 - ARM[0] - ARM[1])
    parts.append(capsule(f'UpperArm.{sd}', sh_p, el, 0.052, TOP)); parts.append(capsule(f'Forearm.{sd}', el, wr, 0.046, TOP))
    parts.append(sphere(f'Cuff.{sd}', wr, (0.05, 0.05, 0.03), mat('cuff', '#b8820f'), 16))
    parts.append(sphere(f'Hand.{sd}', (wr[0], wr[1], wr[2] - 0.055), (0.048, 0.04, 0.065), SKIN, 16))
    hip = (sx * 0.085, 0, HIP_Z); kn = (sx * 0.085, 0, HIP_Z - LEG[0]); an = (sx * 0.085, 0, 0.09)
    parts.append(capsule(f'Thigh.{sd}', hip, kn, 0.075, PANTS)); parts.append(capsule(f'Shin.{sd}', kn, an, 0.062, PANTS))
    parts.append(sphere(f'Shoe.{sd}', (sx * 0.085, -0.04, 0.05), (0.07, 0.125, 0.055), SHOE, 24))
# ---- hair library: separate meshes, parented to Head bone
def hair_parts():
    h = []; cz = HEAD_Z + 0.10
    if hair_style in ('afro', 'curly'):
        big = hair_style == 'afro'
        h.append(sphere('HairBase', (0, 0.025, cz + 0.05), (0.2 if big else 0.18, 0.2 if big else 0.18, 0.19 if big else 0.14), HAIRM, 32))
        for i in range(34 if big else 22):
            th = random.uniform(0, math.tau); ph = random.uniform(0.15, 1.25)
            r = 0.19 if big else 0.17
            p = (math.cos(th) * math.sin(ph) * r, 0.025 + math.sin(th) * math.sin(ph) * r * 0.9, cz + 0.05 + math.cos(ph) * r * 0.85)
            h.append(sphere(f'Curl{i}', p, (0.06, 0.06, 0.06), HAIRM, 10))
    elif hair_style == 'bun':
        h.append(sphere('HairCap', (0, 0.01, cz + 0.07), (0.175, 0.17, 0.12), HAIRM, 32)); h.append(sphere('Bun', (0, 0.12, cz + 0.17), (0.075, 0.075, 0.07), HAIRM, 20))
    elif hair_style == 'short':
        h.append(sphere('HairCap', (0, 0.008, cz + 0.075), (0.176, 0.17, 0.115), HAIRM, 32)); h.append(sphere('Fringe', (0, -0.1, cz + 0.07), (0.15, 0.06, 0.045), HAIRM, 20))
    elif hair_style == 'long':
        h.append(sphere('HairCap', (0, 0.012, cz + 0.07), (0.18, 0.18, 0.125), HAIRM, 32))
        h.append(capsule('HairBack', (0, 0.12, cz - 0.02), (0, 0.13, cz - 0.30), 0.12, HAIRM))
        for sx in (-1, 1): h.append(capsule(f'HairSide{sx}', (sx * 0.16, 0.0, cz - 0.02), (sx * 0.17, 0.02, cz - 0.24), 0.045, HAIRM))
    else:  # spiky: soft rounded tufts, not hard cones
        h.append(sphere('HairCap', (0, 0.01, cz + 0.07), (0.178, 0.17, 0.11), HAIRM, 32))
        for i in range(7):
            a = -0.9 + i * 0.3; h.append(capsule(f'Tuft{i}', (a * 0.1, 0.02, cz + 0.13), (a * 0.14, 0.0, cz + 0.27 - abs(a) * 0.04), 0.03, HAIRM))
    return h
hair_meshes = hair_parts()
for _o in hair_meshes: _o.location.y += 0.04  # keep the hair off the face plane so eyes/brows read
# ---- face: eyes, brows, mouth as their own meshes so shape keys drive expressions
FY = -0.160  # head front surface is y = -0.165; features sit just proud of it
def bar(nm, loc, size, m, cuts=14):
    """Thin subdivided bar (so shape keys can bend it into smiles / frowns / brow tilts)."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs(e.verts[0].co.x - e.verts[1].co.x) > size[0] * 0.5], cuts=cuts, use_grid_fill=True)
    me = bpy.data.meshes.new(nm); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nm, me); bpy.context.collection.objects.link(o); o.location = loc; o.data.materials.append(m)
    bpy.context.view_layer.objects.active = o; smooth(o); return o
def eye(sd, sx):
    e = sphere(f'Eye.{sd}', (sx * 0.065, FY - 0.004, HEAD_Z + 0.115), (0.036, 0.02, 0.046), WHITE, 20)
    p = sphere(f'Pupil.{sd}', (sx * 0.065, FY - 0.020, HEAD_Z + 0.115), (0.016, 0.008, 0.022), mat('pupil', '#101014'), 12)
    return e, p
eyes = []; pupils = []
for sd, sx in (('L', 1), ('R', -1)):
    e, p = eye(sd, sx); eyes.append(e); pupils.append(p)
brows = [bar(f'Brow.{sd}', (sx * 0.068, FY - 0.006, HEAD_Z + 0.178), (0.05, 0.012, 0.011), WHITE) for sd, sx in (('L', 1), ('R', -1))]
mouth = bar('Mouth', (0, FY - 0.006, HEAD_Z + 0.025), (0.07, 0.012, 0.011), WHITE, 18)
def join(objs, nm):
    for o in bpy.context.selected_objects: o.select_set(False)
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); objs[0].name = nm; return objs[0]
eyes_o = join(eyes + pupils, 'Eyes'); brows_o = join(brows, 'Brows')
def shape(obj, key, fn):
    if not obj.data.shape_keys: obj.shape_key_add(name='Basis')
    sk = obj.shape_key_add(name=key, from_mix=False)
    sk.value = 0.0; sk.slider_min = 0.0; sk.slider_max = 1.0
    for i, v in enumerate(obj.data.vertices): sk.data[i].co = fn(v.co.copy())
EXPR = {  # (brow_raise, brow_inner_tilt(+ worried / - angry), eye_open, mouth_curve(+ smile), mouth_open)
    'happy': (0.004, 0.0, 0.85, 1.0, 0.0), 'sad': (0.0, 0.6, 0.8, -1.0, 0.0), 'angry': (-0.008, -1.0, 0.7, -0.7, 0.0),
    'surprised': (0.022, 0.0, 1.3, 0.0, 1.0), 'fear': (0.018, 0.8, 1.35, -0.4, 0.7), 'confused': (0.010, 0.4, 1.0, -0.3, 0.0), 'blink': (0, 0, 0.06, 0, 0)}
EZ = HEAD_Z + 0.115; MZ = HEAD_Z + 0.025
for key, (br, tilt, eo, mc, mo) in EXPR.items():
    shape(brows_o, key, lambda c, br=br, tilt=tilt: Vector((c.x, c.y, c.z + br + tilt * 0.03 * (((0.108 - abs(c.x)) / 0.08) - 0.5))))
    shape(eyes_o, key, lambda c, eo=eo: Vector((c.x, c.y, EZ + (c.z - EZ) * eo)))
    shape(mouth, key, lambda c, mc=mc, mo=mo: Vector((c.x, c.y, c.z + ((c.x / 0.035) ** 2 - 0.5) * 0.014 * mc + (0.018 * mo if c.z > MZ else -0.018 * mo))))
# ---- armature
bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0)); arm = bpy.context.active_object; arm.name = 'Rig'
eb = arm.data.edit_bones; eb.remove(eb[0])
def bone(nm, head, tail, parent=None):
    b = eb.new(nm); b.head = head; b.tail = tail
    if parent: b.parent = eb[parent]; b.use_connect = False
    return b
bone('hips', (0, 0, HIP_Z), (0, 0, SPINE_Z)); bone('spine', (0, 0, SPINE_Z), (0, 0, CHEST_Z), 'hips'); bone('chest', (0, 0, CHEST_Z), (0, 0, NECK_Z), 'spine')
bone('neck', (0, 0, NECK_Z), (0, 0, HEAD_Z + 0.02), 'chest'); bone('head', (0, 0, HEAD_Z + 0.02), (0, 0, HEAD_Z + 0.36), 'neck')
for sd, sx in (('L', 1), ('R', -1)):
    bone(f'shoulder.{sd}', (0, 0, CHEST_Z + 0.10), (sx * SH, 0, CHEST_Z + 0.10), 'chest')
    bone(f'upperarm.{sd}', (sx * SH, 0, CHEST_Z + 0.10), (sx * (SH + 0.03), 0, CHEST_Z + 0.10 - ARM[0]), f'shoulder.{sd}')
    bone(f'forearm.{sd}', (sx * (SH + 0.03), 0, CHEST_Z + 0.10 - ARM[0]), (sx * (SH + 0.03), -0.02, CHEST_Z + 0.10 - ARM[0] - ARM[1]), f'upperarm.{sd}')
    bone(f'hand.{sd}', (sx * (SH + 0.03), -0.02, CHEST_Z + 0.10 - ARM[0] - ARM[1]), (sx * (SH + 0.03), -0.02, CHEST_Z + 0.10 - ARM[0] - ARM[1] - 0.12), f'forearm.{sd}')
    bone(f'thigh.{sd}', (sx * 0.085, 0, HIP_Z), (sx * 0.085, 0, HIP_Z - LEG[0]), 'hips')
    bone(f'shin.{sd}', (sx * 0.085, 0, HIP_Z - LEG[0]), (sx * 0.085, 0, 0.09), f'thigh.{sd}')
    bone(f'foot.{sd}', (sx * 0.085, 0, 0.09), (sx * 0.085, -0.15, 0.03), f'shin.{sd}')
bpy.ops.object.mode_set(mode='OBJECT')
# ---- skin: body parts by automatic weights; face + hair rigidly to head bone
def parent_auto(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    arm.select_set(True); bpy.context.view_layer.objects.active = arm; bpy.ops.object.parent_set(type='ARMATURE_AUTO')
def parent_bone(objs, bn):
    for o in objs:
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
        arm.data.bones.active = arm.data.bones[bn]; bpy.ops.object.mode_set(mode='POSE'); bpy.ops.object.mode_set(mode='OBJECT')
        bpy.context.view_layer.objects.active = arm; bpy.ops.object.parent_set(type='BONE')
body = [o for o in parts if o.name not in ('Head', 'Neck')] 
parent_auto(body + [parts[0], parts[1]])
parent_bone([eyes_o, brows_o, mouth] + hair_meshes, 'head')
os.makedirs(out, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=os.path.join(out, name + '.glb'), export_format='GLB', export_morph=True, export_skins=True, export_apply=False)
print('exported', name, 'meshes:', len([o for o in bpy.data.objects if o.type == 'MESH']), 'shape keys:', list(EXPR.keys()))
