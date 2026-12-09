# QA report - acceptance slice (accept, 28 s, 7 shots, 5 locations)

## Passed (with evidence)
- Render: Remotion 4.0.539, 1920x1080, 60fps master (1680 frames, ffprobe) + 30fps derived 1080p copy.
- Black frames: 0 (blackdetect). Min mean luma 91/255 - no underexposed frames.
- Corrupt frames: 0 (max neighbour jump 0.73 on 64x36 gray; threshold 20).
- Scene audit `node tools/qa.cjs audit accept`: 0 errors, 0 warnings (an actor-overlap error in the last shot was fixed).
- `tsc`: only the 2 pre-existing remotion.config.ts type errors; no new errors.
- Contact sheet reviewed visually: warm per-location palettes, no white/cyan halo, readable faces, no placeholder backgrounds.

## Defect found and fixed during QA
- Rendering with `--concurrency=2` (swangle GL) produced hundreds of corrupted 3x3-mosaic frames. `--concurrency=1` is clean. Use concurrency 1 on this runtime. Root cause not isolated.
- `At p={center}` in a new set lifted the floor above actors (characters sunk). Interiors must anchor at origin.

## Changes
- materials.ts: ink rim 1.0->0.30, cloth rim 0.62->0.16.
- Stickman.tsx: facial features x1.28.
- look.tsx: new `officeWarm` palette; metro rimAmbient 0.48->0.12.
- facilities.tsx: new `managerOffice` set (desk w/ drawers, rug, shelves, art); `office` now uses officeWarm.
- STYLE_BIBLE.md; public/episodes/accept/ (episode, timing, silent mix.wav); .claude/runtime.json (local Chromium, swangle).

## NOT done / limitations (honest)
- Reference video 1000139023.mp4 was not provided; style is derived from the spec text only.
- Blender is not installed here: no GLB/Blender asset pipeline, no manifests/licenses, no glTF-Transform/KTX2.
- Characters are still the procedural stickman rig: no new rig, hair library rebuild, blendshapes or prop hand-anchors.
- No school exterior/hallway set: the exterior shot is the existing suburb street. No kitchen-specific close interaction with a prop.
- No automated foot-slide/continuity/crop checks, no shot planner, no preview/final profiles, no human review of motion at normal speed beyond stills/contact sheet.
- Audio is silent. P0 is NOT closed; do not start full episodes.
