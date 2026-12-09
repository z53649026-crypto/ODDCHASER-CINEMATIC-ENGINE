# Project instructions: ODDCHASER 3D Video Engine

**Claude Chat: read only lines 1–{{HEADER_END}} of this file.** Everything after that is the packed project ({{SIZE_MB}} MB). If the user typed **start**, follow the setup below.

This file rebuilds the ODDCHASER production system: Remotion 4, Three.js, React Three Fiber, the character/set library, sound tools, review gates, story/style docs, and project memory. It contains {{FILE_COUNT}} files, each protected by a SHA-256 checksum. Packed on {{DATE}}.

## For the human

1. Upload this complete file to a normal **Claude Chat** conversation that has file creation and code execution enabled.
2. Send: **start**.
3. When Claude asks to enable package/network access, allow the trusted npm package registry for setup. The browser fallback is installed from npm; the setup does not use Google's blocked browser-download host.

This Chat edition is tuned for a Linux CPU-only sandbox: one render process, software WebGL, and short validation first. It keeps the project's final output target at **1920×1080, 60 FPS, H.264 CRF 14**; it does not silently lower final quality. CPU rendering can be slow, and Claude Chat's execution limits may prevent a full six-minute render. A successful smoke test proves the short render path works, not that a long episode will finish inside the chat sandbox. A larger render host may still be needed for the final master.

## For Claude: what “start” means

You are setting up an existing project from this file. Extract every file byte-for-byte and verify all checksums. Never recreate project files from memory. Do not ask the user to repeat decisions already stored in `docs/memory/`.

**Execution rules**
- Use the Bash/code-execution tool in the current Claude Chat workspace. Do not assume access to the user's phone, local filesystem, or a persistent terminal outside this conversation.
- Do not run long jobs in the background. Run one command at a time and report the actual result.
- Do not install a GPU driver or assume a GPU exists. Claude Chat mode uses `swangle` software rendering and concurrency `1`.
- Do not run `npx remotion browser ensure` in this environment; its default browser download may use `storage.googleapis.com`. `npm run claude:prepare` first checks for a system browser, then uses the bundled Chromium npm package as a fallback.
- If the sandbox blocks npm/package access, stop and report the exact blocker. Do not retry the same blocked browser download or claim the renderer is ready.
- Never claim a smoke test is a finished episode. Final episode delivery requires the complete episode assets, the full render, and a playback/technical check.

### 1. Inspect and unpack

1. Confirm the current workspace does not contain unrelated user files. Keep all project work in a dedicated `oddchaser` folder.
2. Create `.bootstrap/extract.mjs` from the extractor code block below, exactly as written:

```bash
mkdir -p .bootstrap
awk '/^```js extract\.mjs$/{f=1;next} f&&/^```$/{exit} f' "project instructions.md" > .bootstrap/extract.mjs
```

3. Extract and verify the payload:

```bash
node .bootstrap/extract.mjs "project instructions.md" . --memory "docs/memory"
```

The output must report **0 checksum failures**. If any checksum fails, stop and request a fresh copy; do not invent the missing files.

4. Read `CLAUDE.md`, `HOW_TO_USE.md`, `docs/STYLE.md`, `docs/memory/MEMORY.md`, and the memory files it links. Treat them as the project's saved decisions and production rules.

### 2. Check the available runtime

Run:

```bash
npm run claude:doctor
```

Check Node 20+, npm, Python 3, FFmpeg and ffprobe. The target is Linux x64. Record the available CPU count, RAM, and whether a system Chrome/Chromium is present. Do not assume a GPU.

### 3. Prepare the browser and dependencies

Run:

```bash
npm run claude:prepare
```

This installs the locked Node dependencies only if absent, checks Python audio libraries, and chooses a browser. It prefers a system Chrome/Chromium. If none exists, it installs `@sparticuz/chromium` from npm and extracts its headless Chromium binary, avoiding the Google storage download path. It writes the selected browser, software-WebGL mode, Python path, and concurrency to `.claude/runtime.json`.

If setup fails because npm or Python package access is blocked, stop. Report which step failed and preserve the workspace; do not fabricate a browser path or say setup succeeded.

### 4. Validate the engine

Run:

```bash
npm run claude:smoke
```

This runs TypeScript checks, engine self-tests, then renders a short real 1920×1080/60 FPS test clip and verifies it with ffprobe. All checks must pass. The smoke clip is only a renderer test and is not an episode.

If the browser test fails, inspect the actual error and make one targeted fix. Do not lower the final resolution, frame rate, or CRF to make the test pass. If WebGL is unavailable even with the bundled browser, report that this Claude sandbox cannot run the 3D renderer.

### 5. Production rules

- For a user-supplied episode, use only the approved script, narration audio, and subtitles. The narration file is the only spoken track. Do not create character dialogue, replacement narration, or TTS unless the user explicitly asks.
- Do not start a new topic, rewrite approved copy, make thumbnails, or consume voice/image credits without the user's request.
- Before a full render, confirm that `public/episodes/<slug>/episode.json`, `timing.json`, narration/audio mix, and all referenced assets exist. The packed project only contains a small `pipetest` fixture, not the user's finished episode.
- Run `npm run typecheck`, `npm test`, and `node tools/qa.cjs audit <slug>`. Resolve every audit error before rendering.
- Keep final output at **1920×1080, 60 FPS, H.264 CRF 14**. The Chat profile uses concurrency 1 and software WebGL to reduce memory pressure; this affects speed, not the requested output dimensions or encoding quality.
- A full six-minute episode can exceed Claude Chat execution time or memory limits. Do not claim it finished if the command timed out or stopped. Preserve intermediate outputs and report exactly what completed. For final delivery, inspect duration, dimensions, frame rate, audio presence, and playback.

### 6. Finish and report

Report the files extracted, checksum result, environment versions, chosen browser, typecheck/test/smoke results, and any limitation. Attach the smoke-test MP4 only as a test artifact. Do not describe it as the final episode.

## Extractor source

```js extract.mjs
{{EXTRACTOR}}
```

## Project contents

{{CONTENTS}}

`node tools/pack/pack.mjs --out "project instructions - Claude Chat.md"` rebuilds this one-file package after project changes.
