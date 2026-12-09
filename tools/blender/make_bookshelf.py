"""Procedural stylized bookshelf with ~100 individually coloured books -> assets/props/bookshelf.glb
Deterministic (seeded). Run: blender -b -P tools/blender/make_bookshelf.py -- <outdir>"""
import bpy, sys, random, os
out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '.'
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
W, H, D, T = 1.6, 2.1, 0.38, 0.04
PAL = ['#c0392b', '#2e86c1', '#27ae60', '#f1c40f', '#8e44ad', '#e67e22', '#16a085', '#ecf0f1', '#2c3e50', '#d35400']
mats = {}
def hexrgb(h): return tuple(int(h[i:i+2], 16) / 255 for i in (1, 3, 5)) + (1,)
def mat(name, hexc):
    if name in mats: return mats[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = hexrgb(hexc)
    m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.85
    mats[name] = m; return m
def box(name, loc, size, m):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.active_object
    o.name = name; o.scale = (size[0] / 2, size[1] / 2, size[2] / 2); o.data.materials.append(m)
    bpy.ops.object.transform_apply(scale=True); return o
wood = mat('wood', '#6b4630')
box('side_l', (-W / 2, 0, H / 2), (T, D, H), wood); box('side_r', (W / 2, 0, H / 2), (T, D, H), wood)
box('back', (0, D / 2 - 0.01, H / 2), (W, 0.02, H), mat('back', '#4a2f1f'))
levels = 5; sh = (H - T) / levels
for i in range(levels + 1): box(f'shelf{i}', (0, 0, T / 2 + i * sh), (W, D, T), wood)
for i in range(levels):
    x = -W / 2 + T; z0 = T + i * sh
    while x < W / 2 - T - 0.06:
        w = random.uniform(0.025, 0.06); h = random.uniform(0.7, 0.95) * (sh - T)
        c = random.choice(PAL)
        box(f'book_{i}_{int(x*1000)}', (x + w / 2, -0.02, z0 + h / 2), (w, D * 0.75, h), mat('book_' + c, c))
        x += w + 0.002
bpy.ops.export_scene.gltf(filepath=os.path.join(out, 'bookshelf.glb'), export_format='GLB')
print('exported bookshelf', len(bpy.data.objects), 'objects')
