import bpy, sys, os
out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '.'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(out, 'bookshelf.glb'))
bpy.ops.object.light_add(type='SUN', location=(2, -3, 4)); bpy.context.active_object.data.energy = 4
bpy.ops.object.camera_add(location=(0, -4.5, 1.2), rotation=(1.5, 0, 0)); bpy.context.scene.camera = bpy.context.active_object
s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 16; s.render.resolution_x = 960; s.render.resolution_y = 720
s.render.filepath = os.path.join(out, 'bookshelf_preview.png'); bpy.ops.render.render(write_still=True)
# preview: Cycles CPU (no GPU on CI)
