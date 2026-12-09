# ODDCHASER engine revision — QA status (2026-12-08)

## Implemented changes

- Strict episode and 60-fps timeline validation, including unknown actor/mark/prop/effect/camera references, invalid transforms and times, duplicate/out-of-order keyframes, frame gaps/overlaps, and malformed input shapes.
- Kept validator registries aligned with the actual scene-prop and sound-effect registries (60 prop types and 23 SFX types).
- Locked explicitly static cameras; reduced incidental drift on tracking and default camera moves.
- Made camera-key evaluation tolerant of unsorted/duplicate runtime keys while the episode validator reports malformed keyframes before rendering.
- Corrected the sky shader's sun smoothstep and guarded zero-size sun glow.
- Set native DPR 1 as the default render workload; DPR remains configurable for measured higher-quality cases.
- Hardened review generation and final-render gates: stale audits/reviews, failed stills/contact sheets, blank frames, unresolved audit errors, and an unapproved independent-review report block final rendering.
- Final MP4 is muxed and verified at a temporary path before replacing the previous master; the previous master is retained if verification fails.
- Added an episode-specific 120-frame smoke-render mode.

## Checks completed in this environment

- JavaScript syntax checks: passed for all `tools/` and `tools/claude/` `.mjs`/`.cjs` files.
- TypeScript/TSX syntax transpilation: passed for 67 source files (syntax-only; this is not a semantic typecheck).
- Bundled `pipetest` episode spec validation: passed with zero reported issues.
- Bundled `pipetest` timeline validation: passed with zero reported issues; all six shot boundaries are contiguous and the last frame matches the 19.041-second total at 60 fps.
- Malformed episode/timing input guard checks: passed.
- Scene-prop registry parity: all 60 registered prop types are accepted by validation.
- SFX registry parity: all 23 audio effect names match the validator list exactly.

## Not certified in this environment

The dependency installation did not complete. Consequently, the full `tsc -p .` typecheck, Remotion engine self-tests, Chrome/WebGL smoke render, full episode render, and visual frame-by-frame QA have **not** been run here. A local `npm run typecheck` attempt reports missing dependency/type packages. Do not treat this ZIP as a visually verified final production build until those target-environment checks pass.

This project remains a stylized low-poly/stickman 3D engine. These code changes improve validation, camera stability, shader correctness, rendering defaults and delivery safeguards; they do not add photoreal human assets, facial blendshapes, cloth simulation, hair grooming or motion-capture animation.
