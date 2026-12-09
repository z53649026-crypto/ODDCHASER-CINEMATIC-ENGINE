# ODDCHASER — reusable cinematic 3D video engine

This folder is the **generic engine only**. It must support many unrelated videos. It must never contain a particular episode's script, narrator audio, SRT, named story characters, or one-off story location. Episode assets are supplied separately for each production and live under `public/episodes/<slug>/` only while that episode is being built.

## Runtime: normal Claude Chat workspace

This package targets Claude's normal Linux code-execution workspace (not Claude Code):

1. `npm run claude:doctor`
2. `npm run claude:prepare`
3. `npm run claude:smoke`

It uses CPU/software WebGL (`swangle`) and concurrency 1, reuses a system browser or installs a bundled Chromium package from npm, and avoids the Google-hosted Remotion browser download. It uses local font fallbacks and must not request `fonts.googleapis.com` or `fonts.gstatic.com` during rendering. Claude Chat resource quotas can stop long jobs; the resumable chunk renderer preserves completed sections. Never claim a long export is complete until its MP4 passes `ffprobe` validation.

## Visual target

Create premium, cinematic **stylized 3D animation** in the established ODDCHASER world. Do not turn the look into generic photoreal footage or flat 2D. Use the channel's reusable hero/cast style, rich 3D locations, readable silhouettes, intentional depth, motivated camera movement, expressive poses, and scene-matched lighting.

Read `CINEMATIC_ENGINE_GUIDE.md` before designing any episode. It is the primary art-direction and shot-design reference. `docs/STYLE.md` remains the house-style reference.

## Reusable production workflow

When the user supplies a script, narration audio and subtitles for a video:

1. Treat only the files supplied for the current video as its source assets. Inspect their contents and durations. Do not substitute old audio, SRT, script, or characters from another project.
2. Create a new slug folder under `public/episodes/<slug>/`. Put the episode's `episode.json`, `timing.json`, narration audio and matching `subtitles.srt` there. Keep all of this episode-specific material out of the engine's reusable core.
3. Convert the narration into a shot-by-shot visual plan. Every shot must express the line it covers. Choose the most fitting reusable location from `src/sets/`, the lighting mood from `PALETTES`, the camera size/move, character acting, and only the props/effects that support the moment.
4. Use episode-local `episode.cast` for story-specific characters. Add a new character to `src/cast.ts` only when it is a recurring channel character intended for reuse across multiple unrelated videos.
5. Reuse the existing environment catalogue. Add a new base-engine location only when it is broadly reusable across different stories; otherwise make a small episode-local set component. Never hardcode an episode title, protagonist name, script event, or unique location into the engine.
6. Align timing to the actual narration, not an assumed runtime. Check that narration, SRT and edited picture all describe the same video.
7. Run typecheck, self-tests, scene audit and visual review. Inspect a contact sheet and full-resolution samples at every scene change, key action and emotional close-up. Fix weak frames and continuity issues before final rendering.
8. Run `node tools/claude/render-episode.mjs <slug> --review-approved`. Do not bypass review or the asset checks.

## Cinematic scene direction rules

- Start with a hook image/action, not an automatic establishing shot. Establish geography only when it helps the audience understand the action.
- Build each sequence from a useful mix of establishing, wide, full, medium, close, extreme-close and insert shots. Avoid repeating the same camera distance for consecutive beats.
- Use motivated moves: push-in for a reveal or emotional emphasis; pull-out for scale or isolation; orbit for discovery; track for movement; crane for scale. Keep static shots when a pause is more powerful. Never shake the camera without a story reason.
- Maintain screen direction and eyelines across cuts. Use over-the-shoulder framing for conversations and insert shots for story-critical objects.
- Stage foreground, subject and background separately. Keep important silhouettes clear from walls and props. Dress locations with only enough detail to make them believable and specific.
- Select light by scene mood and time: daylight, golden hour, interior, warm interior, night city, neon night, lab, hospital, storm, firelight, or void. Use key/fill/rim separation; do not light every scene identically.
- Use fog, particles, glow, rain, snow, embers and other FX with restraint. They must support the moment rather than cover weak staging.
- Keep character design, scale, costume and movement consistent from shot to shot. Story-only character details belong in that episode's cast data.
- Never fill a shot with random signs, text or props. Visible text must be intentional and spelled correctly.

## Technical delivery target

- Final: **1920×1080, 60 FPS, H.264, CRF 14**.
- Keep rendering at concurrency 1 in Claude Chat unless the environment report clearly supports more.
- Render and verify in resumable chunks; resume only chunks whose frame count, dimensions and frame rate validate.
- Final output must include a real video stream and the supplied narration (or approved complete mix). Embed and export the matching SRT sidecar. Verify dimensions, 60/1 FPS, duration, frame count, audio stream and subtitle stream with `ffprobe`.
- A smoke test proves only that the renderer works. It does not prove that a full-length episode can finish within Claude's session limits.

## Engine map

- `src/sets/` — reusable locations and modular environment building blocks.
- `src/sets/look.tsx` — environment palettes and three-point lighting rig.
- `src/engine/` — character rig, actor animation, camera, materials, stage and FX.
- `src/episode/` — generic episode schema, shot resolver, camera solver, timeline renderer, validation and review.
- `src/cards/` and `src/overlays/` — explainer graphics and screen-space effects.
- `tools/claude/` — Claude Chat setup, smoke test, font audit and resumable renderer.
- `CINEMATIC_ENGINE_GUIDE.md` — set selection, lighting and camera grammar.

## Non-negotiable separation rule

The engine is a reusable tool, not a container for one video. Do not add episode-specific script, production bible, audio, SRT, title, cast names, custom named location or episode-only instructions to this package. Receive those items separately for each video and keep them in that video's slug folder. Do not alter this rule unless the user explicitly asks for a particular reusable asset to become part of the engine.
