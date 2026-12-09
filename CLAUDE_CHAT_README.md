# ODDCHASER — Generic Cinematic Engine for Claude Chat

This package contains a reusable Remotion + Three.js animation engine, modular locations, cinematic lighting moods, camera movement and staging tools, local font fallbacks, QA and a resumable Claude Chat renderer.

**No episode-specific content is bundled.** No story script, production bible, named episode characters, narration MP3 or SRT is included. Supply those files separately for each video. Keep each video's files in its own `public/episodes/<slug>/` folder and out of the shared engine.

## Setup

```bash
npm run claude:doctor
npm run claude:prepare
npm run claude:smoke
```

## Before authoring any video

Read `CLAUDE.md` and `CINEMATIC_ENGINE_GUIDE.md`. Use the reusable sets and palettes to match each shot to the current script. Add a new permanent environment only when it is likely to be reused across unrelated stories; episode-only elements belong in the episode folder.

## Generic final render

```bash
npm run typecheck
npm test
node tools/qa.cjs audit <slug>
node tools/review.mjs <slug>
node tools/claude/render-episode.mjs <slug> --review-approved
```

The final renderer checks the supplied narration, matching SRT, reviewed shot audit, 1920×1080 dimensions, 60 FPS, frame count, H.264 output, audio and subtitle streams. Claude Chat is CPU-limited; chunking makes the render resumable but does not guarantee a long render fits in one session.
