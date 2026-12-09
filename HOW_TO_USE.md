# ODDCHASER — How to use the reusable engine

This ZIP contains the reusable 3D animation engine and its cinematic environment/lighting toolkit. It does **not** contain any episode's script, production bible, narrator audio, subtitles or locked story characters. Supply those separately for each video.

## Start in normal Claude Chat

1. Upload/extract this ZIP in Claude's project/files workspace.
2. Ask Claude to read `CLAUDE.md` and `CINEMATIC_ENGINE_GUIDE.md` first.
3. Let Claude run `npm run claude:doctor`, `npm run claude:prepare`, and `npm run claude:smoke` in order. For an actual episode, run `npm run claude:smoke -- <slug>` to render its first 120 frames, not only the built-in demo.
4. For each new video, attach that video's script, narration audio and matching SRT separately. Claude should create a new `public/episodes/<slug>/` folder and keep those files out of the reusable engine.

## Cinematic resources

- Reusable locations: `src/sets/` (suburb, city, home, bedroom, classroom, cafeteria, park, stadium, rooftop, apartments, office, laboratory, hospital, cafe, warehouse and void).
- Lighting moods and three-point lighting: `src/sets/look.tsx`.
- Camera solver and smooth moves: `src/episode/camsolve.ts` and `src/engine/cam.ts`.
- Character animation and facial acting: `src/engine/actor.ts`, `src/engine/rig.ts` and `src/engine/Stickman.tsx`.
- Atmosphere and visual FX: `src/engine/fx.tsx` and `src/episode/ShotView.tsx`.
- Film finishing: `src/overlays/Grade.tsx`.

See `CINEMATIC_ENGINE_GUIDE.md` for the location-selection matrix, lighting palette reference, camera grammar and quality-control checklist.

## Generic rendering workflow

Per video, place these under `public/episodes/<slug>/`:

- `episode.json` — shot-by-shot visual plan.
- `timing.json` — timing aligned to the actual narrator audio.
- `narration.mp3` or `narration.wav` (or a complete `mix.wav`).
- `subtitles.srt` — the matching subtitles for that exact narration.
- Optional music/SFX assets as referenced by the mix workflow.

Then Claude runs typecheck, self-test, strict episode/timing validation, scene audit and visual review. The review stills must all render; the audit must have zero errors and the independent reviewer must create `out/<slug>/review/reviewer_report.md` ending with `ready for final render`. After fixing all reported issues, final export is:

```bash
node tools/claude/render-episode.mjs <slug> --review-approved
```

The target is 1920×1080, 60 FPS, H.264 CRF 14. Three.js stages now default to DPR 1 for predictable GPU/CPU cost; raise `Stage`'s `dpr` prop to 2 only after a real episode benchmark shows a visible quality benefit and acceptable render time. Claude Chat is CPU-limited; the renderer works in resumable chunks, but long jobs may still exceed the session's execution limits. A short smoke test verifies the render pipeline, not a complete feature-length output.
