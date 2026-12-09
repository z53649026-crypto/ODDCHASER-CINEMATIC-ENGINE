import bpy, sys, os, glob
out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '.'
EXP = ['surprised', 'happy', 'angry', 'fear', 'confused', 'sad']
for idx, glb in enumerate(sorted(glob.glob(os.path.join(out, 'character_*.glb')))):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=glb)
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.data.shape_keys:
            for kb in o.data.shape_keys.key_blocks:
                kb.value = 0.9 if kb.name == EXP[idx % len(EXP)] else 0.0
    bpy.ops.object.light_add(type='SUN', location=(2, -4, 5)); bpy.context.active_object.data.energy = 3.5
    bpy.ops.object.light_add(type='AREA', location=(-3, -3, 2)); bpy.context.active_object.data.energy = 200
    w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.86, 0.78, 0.62, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.9; bpy.context.scene.world = w
    bpy.ops.object.camera_add(location=(0, -1.3, 1.62), rotation=(1.5708, 0, 0)); bpy.context.scene.camera = bpy.context.active_object
    bpy.context.active_object.data.lens = 70
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 24
    s.render.resolution_x = 700; s.render.resolution_y = 700
    s.render.filepath = glb.replace('.glb', '_preview.png'); bpy.ops.render.render(write_still=True)
# rev
