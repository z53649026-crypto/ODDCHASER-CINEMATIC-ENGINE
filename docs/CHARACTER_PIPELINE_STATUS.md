# Character pipeline status
- tools/blender/make_character.py builds a skinned, rigged GLB (head, 6 hair styles, hoodie/pants/shoes, 19-bone armature) with 7 face shape keys (happy, sad, angry, surprised, fear, confused, blink). CI: .github/workflows/blender-assets.yml publishes GLBs + previews as a release.
- NOT yet integrated: the runtime (src/engine/Stickman.tsx) still draws the procedural character. Next: GLTFLoader + SkeletonUtils, map FullPose bones to this armature, drive morph targets from FullFace, per-cast outfit colours, then validate GLBs (bones, morph names) in tools/qa.
- Known art gaps: flat toon-less preview shading, no fingers, simple cloth, cuff/collar only; hair is blobby primitives.
