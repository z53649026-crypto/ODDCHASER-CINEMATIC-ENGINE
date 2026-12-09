# Generic cinematic engine update — 2026-12-06

This revision corrects the package scope: it is a reusable engine, not a container for any single episode.

- Removed episode-specific script/production-bible inputs, named character presets and episode-specific instructions from the package.
- Removed the former one-off render folder and all single-video asset references from the Claude Chat documentation.
- Added a reusable environment library: office, laboratory, hospital, cafe and warehouse.
- Added scene-neutral lighting moods for city night, neon night, rooftop night, stadium night, laboratory, hospital, warm interior, storm and firelight.
- Upgraded the shared lighting rig to three-point key/fill/rim lighting with optional practical light. Only the key light casts shadows to limit render cost.
- Added tighter virtual lens defaults for close shots and wider defaults for establishing shots.
- Softened the default vignette and film grain so the image is not excessively dark or dirty.
- Kept the local-font path and Claude Chat Linux/CPU render tools, including resumable chunks and final media validation.

The engine changes were reviewed statically. A complete render was not performed in this build environment; Claude must run the smoke test and then visually inspect representative shots after setup.


# Reliability and cinematic pass — 2026-12-08

- Changed the 3D stage's default pixel ratio from 2 to 1. This avoids silently rendering a 4× pixel workload on systems where supersampling is not paying for itself; the stage still accepts an explicit `dpr` override.
- Fixed the sky/sun shader's reversed `smoothstep` edges and guarded the sun-glow divisor against zero.
- Made an explicitly `static` camera genuinely static instead of adding the engine's global micro-drift. Tracking coverage uses a smaller micro-offset.
- Made camera-key evaluation robust to unordered / duplicate timestamps at runtime; episode validation now rejects duplicate or out-of-order keys before rendering.
- Added strict shot-spec and 60-FPS timeline checks for malformed positions, unknown actor/mark references, bad effect timing, invalid camera paths, broken swaps, non-finite values, frame gaps and frame overlaps.
- Added a self-test for locked-off camera motion and for timeline-gap detection.
- Made review generation fail when the audit is stale, still frames fail, or contact-sheet assembly fails. The final renderer now requires a fresh audit, a fresh review manifest with no audit errors or blank frames, and an independent reviewer report explicitly approving the render.
- Tightened audio/SRT checks and changed final delivery to render and verify a temporary MP4 before replacing the existing master. Existing approved output is no longer moved aside before the new mux is validated.
- Added an episode-specific smoke-test mode: `npm run claude:smoke -- <slug>` renders the first 120 frames of that episode.

Validation caveat: dependency installation did not complete in this container. JavaScript syntax checks, TypeScript/TSX syntax transpilation, registry parity checks, malformed-input guards and validation against the bundled `pipetest` episode/timeline passed. The full semantic TypeScript typecheck, engine self-tests, browser/WebGL smoke render, full episode render and visual frame-by-frame QA could not be run here. See `QA_STATUS.md`; treat this as an engineering revision awaiting target-environment verification, not as a visually certified final render.
