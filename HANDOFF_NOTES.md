# Handoff notes (state at end of session 1)
- Engine: revised ODDCHASER (Remotion + three.js stickman engine).
- Added: DOF + bloom (shot.fx.dof 0..4, fx.bloom 0..1.5), textured `subway` set, `train` prop, `tag` overlay.
- Episode generator: tools/episodes/gen_test30.mjs (writes public/episodes/test30/*.json). Review stills: tools/episodes/review_stills.cjs.
- Render: .github/workflows/render30.yml (6 jobs x 4 isolated single-thread processes, join, publish as GitHub Release).
- Status: WIP. The textured set + DOF + train were checked on stills only; the 30 s test has NOT been re-rendered with them.
