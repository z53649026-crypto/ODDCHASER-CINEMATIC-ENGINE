# ODDCHASER Cinematic Engine Guide

This is a reusable visual toolkit for **any script**. Claude should read the current episode script and turn each beat into a scene, then select from these general-purpose environments and lighting moods. The engine does not prescribe any episode, story, cast names or plot.

## 1. Reusable environment catalogue

All locations are registered in `src/sets/index.ts`. Each one exposes named marks (places where actors and props can stand), a default lighting palette and camera-safe room bounds where relevant.

| Set key | Best for | Useful marks / visual features |
|---|---|---|
| `suburb` | Homes, neighbourhoods, street-level everyday life | sidewalk, lawn, door, road, mailbox; houses and road dressing |
| `city` | Urban streets, shops, traffic, crowds, city scale | street, down-street, lot; storefronts and towers |
| `apartments` | Apartment blocks, exterior emergencies, balconies | truck, pivot, street and balcony staging |
| `home` | Family scenes, domestic conversations, daily routines | seat, couch, tv; kitchen/living-room layout |
| `bedroom` | Private moments, study, sleep, personal discoveries | bed, desk and room details |
| `classroom` | School, lessons, tests, group scenes | teacher desk, board, student seats |
| `cafeteria` | School lunch, public interior, group conversations | table rows and centre aisle |
| `office` | Work, meetings, investigation, corporate settings | desk, deskLeft, deskRight, meeting, screen, entry |
| `laboratory` | Science, experiments, technology, research | bench, console, consoleRight, entrance, observation |
| `hospital` | Patient room, medical visits, recovery scenes | patient, bed, monitor, doctor, chair, door, window |
| `cafe` | Restaurant/café conversations and public meetups | counter, tableLeft, table, tableRight, entry |
| `warehouse` | Storage, industrial interiors, loading scenes | aisle, loadingBay, leftRack, rightRack |
| `park` | Outdoor conversations, calm moments, nature, public gathering | plaza, path and pond staging; trees, fountain, benches |
| `stadium` | Sports, crowds, public spectacle | sideline, end zone, wide |
| `rooftop` | Skyline, night talks, isolation, dramatic overlooks | moon, roof wide and ledge staging |
| `void` | Abstract explanation, memory, thought, transition or symbolic scenes | centre and flexible open staging |

Choose the location that directly matches the words and action in the script. A new location should be added to the shared library only when it can plausibly be reused in several different videos. A one-off location belongs in an episode-local component, not the permanent engine.

## 2. Lighting and atmosphere catalogue

`src/sets/look.tsx` exports `PALETTES` and the shared `Lighting` rig. Every palette provides a key light, ambient fill, rim/edge light, fog/sky treatment and optional practical light. Only the main key light casts shadows; secondary lights stay shadowless for render performance.

| Palette key | Visual use |
|---|---|
| `day` / `afternoon` | Clear daylight, readable neutral scenes |
| `golden` | Golden hour, wonder, warmth, nostalgia |
| `dusk` | Transitional evening, uncertainty, anticipation |
| `night` | General cool night |
| `cityNight` | Blue city ambience with warm practicals and cyan edge light |
| `neonNight` | Neon, nightlife, heightened sci-fi or urban tension |
| `rooftopNight` | Moonlit skyline and isolated night scenes |
| `stadiumNight` | Strong cool floodlights and large-scale spectacle |
| `interior` | Soft daytime room light |
| `warmInterior` | Warm practical lamps, café and intimate indoor scenes |
| `interiorNight` | Night interiors with warm key and cool ambient fill |
| `laboratory` | Clean cyan/blue science lighting |
| `hospital` | Neutral, soft clinical light |
| `storm` | Muted cool light, overcast skies and tension |
| `firelight` | Amber/orange danger, fire or heat-lit scenes |
| `void` | Abstract dark space with a warm/cool focal edge |

The palette name is used as a shot's `time` value. Prefer one strong light direction and intentional fill/rim separation over flat all-over illumination. A practical light should have a visible source in the set (lamp, screen, window, sign, monitor, fire) wherever possible.

## 3. Camera grammar

The camera solver supports automatic actor framing and explicit camera paths. Its default virtual lens becomes narrower for close shots and wider for establishing shots. The `camera` object on each 3D shot can use:

- Shot size: `establishing`, `wide`, `full`, `medium`, `close`, `xclose`, `insert`.
- Move: `static`, `drift`, `pushIn`, `pullOut`, `orbitL`, `orbitR`, `craneUp`, `craneDown`, `truckL`, `truckR`, `track`, `crashIn`, `shake`, `handheld`.
- Focus target: actor id, array of actor ids, or a world point. `focus` can be `head`, `chest`, `hips` or `feet`.
- Manual control: `pos`, `look`, `fov`, `to`, `path`, `moveAt`, `amount`, `height`, `angle`, `over`, and `ease`.

Suggested coverage:
- Establish geography once, then move closer to the action.
- Use medium shots for readable acting, close-ups for emotional turns, inserts for important objects or information.
- Use over-the-shoulder shots for dialogue and two-shots when the relationship matters.
- Keep camera moves subtle unless the story beat earns a stronger move. Avoid random constant camera movement.
- Respect the 180-degree line, eye lines, actor screen direction and the space needed for titles/subtitles.
- Use `move: "static"` for deliberate locked-off frames; it is now genuinely still. Use `drift`, `pushIn`, `track` or an explicit `path` when movement is motivated.

## 4. Depth, staging and visual storytelling

For every shot, define three layers: foreground framing, the subject/action plane and background/set dressing. Avoid placing the character directly against a visually busy wall. Use doors, windows, lights, screens, furniture and architecture to guide the eye toward the action. Use named set marks rather than guessing actor coordinates.

Actions should change over time: walk into a space, notice something, turn, react, reach, sit, stand, hand an object over, etc. Do not use a static character pose as a substitute for an animated scene. Key facial expressions and gestures to narration beats and allow reaction pauses after reveals.

Use particles and FX sparingly. Rain, snow, dust, embers, sparks, shockwaves, glow and speed lines should be visible only when motivated by weather, action, science or emotion. Preserve clear silhouettes and readable faces.

## 5. Editing rhythm and scene continuity

- Open on the most intriguing action or image promised by the title/script; do not spend the hook on a slow generic establishing shot.
- Change visual scale as the narration develops. Do not hold one wide angle while several different ideas are narrated.
- Each shot should illustrate one clear beat, not several unrelated sentences.
- Use a hard cut for a change of idea/location, a matched flow only when the visual composition truly continues, and a motivated dip/flash/whip only when the action calls for it.
- Keep character appearance, costume, height, handedness, props and screen direction consistent across neighbouring shots.
- Reuse a set where the story remains in the same place. Redress it with a different camera position, practical lighting or props before inventing a new location.

## 6. Character / asset fidelity boundary

This package is a stylized 3D stickman/low-poly animation engine with a procedural joint rig. It can improve staging, performance, lighting, camera work and continuity, but it does not contain a realistic human mesh, facial blendshape system, cloth simulation, hair grooming or motion-capture library. A photoreal / feature-animation character look requires authored or licensed character assets and a more advanced rig; code-only tuning cannot create that source artistry. Keep the current design intentionally stylized unless a separate character-asset production phase is approved.

## 7. Quality-control checklist

Before final render, inspect:
1. First 5–10 seconds: immediate visual hook, clear subject and readable action.
2. Every scene cut: set, lighting, actor scale and screen direction make sense.
3. Every close-up: face/gesture is visible and not clipped by the frame.
4. Every environment: enough foreground/midground/background detail without distracting clutter.
5. Every moving shot: movement has a start, travel and settle; no foot sliding, frozen pose or camera snap.
6. Every important object/text: visible, legible, correctly spelled and motivated.
7. Final video: correct 1920×1080, 60 FPS, picture duration, audio stream and matching subtitle stream.

A technically valid MP4 is not automatically cinematic. Review the contact sheet and action strips, correct weak shots, then export the approved cut.
