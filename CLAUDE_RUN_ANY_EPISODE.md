# Claude task brief — produce the currently attached video

Use the attached `ODDCHASER_CINEMATIC_ENGINE_GENERIC.zip` as the reusable engine. Also read `CLAUDE.md` and `CINEMATIC_ENGINE_GUIDE.md` inside it. The script, narration audio and SRT attached separately to this conversation are the only source assets for the current video.

**Keep the engine generic.** Do not add this video's title, script, narrator files, SRT, cast names, one-off location or plot details to the reusable engine. Keep all current-video files under a new `public/episodes/<slug>/` folder. Use `episode.cast` for characters that belong only to this video; edit `src/cast.ts` only for recurring channel characters.

## Execution

1. Run `npm run claude:doctor`. Prepare with `npm run claude:prepare` if needed, then run `npm run claude:smoke`. Do not request Google Fonts or Remotion's Google-hosted Chrome download.
2. Read the attached script and inspect the audio and SRT. Confirm they belong together, measure the real audio duration, and preserve their wording. Do not invent replacement narration or subtitles.
3. Design the full shot list from the actual narration. Match each beat to the most suitable reusable environment and lighting palette from the guide. Create purposeful camera coverage, character actions, foreground/midground/background depth, motivated props, and restrained atmospheric effects. Avoid repeating identical wide shots or static poses.
4. Build `episode.json` and `timing.json` under the new slug folder. Conform timing to the supplied audio and the subtitle cues. Use only one narrator unless the supplied source explicitly says otherwise.
5. Run typecheck, tests, episode audit and visual review. Create a contact sheet; inspect full-resolution samples at cuts, close-ups and action peaks. Fix clipping, visual repetition, weak lighting, camera snaps, foot sliding and story/visual mismatches.
6. Render the approved final with `node tools/claude/render-episode.mjs <slug> --review-approved`. The target is 1920×1080, 60 FPS, H.264 CRF 14. The renderer resumes verified chunks and validates final duration, frame count, audio and subtitles.
7. Return the final MP4 path, the matching SRT sidecar, and the validation report. If Claude Chat reaches its execution limit, leave the completed chunks intact and report the exact next step; never call an unfinished render complete.

Do not simplify the design to a static slideshow. Every scene must contain visible purposeful animation and cinematic staging appropriate to its narration beat. A smoke-test success alone is not proof of a finished video.
