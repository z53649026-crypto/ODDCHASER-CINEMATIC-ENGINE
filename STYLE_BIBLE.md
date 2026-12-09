# ODDCHASER STYLE BIBLE (v1, vertical slice)

Target: stylized 2.5D cartoon, not photoreal. Source: ODDCHASER_FINAL_ENGINE_SPEC.md (reference video was NOT available; values derive from the spec text).

1. Outlines: thin dark contour (`outlineMaterial`, ~2.5px @1080p). No thick white/cyan halo.
2. Rim light: subtle only. `inkMaterial` rim 0.30 (was 1.0), `clothMaterial` rim 0.16 (was 0.62). Palette `rimAmbient` <= 0.15 for new palettes.
3. Shading: 2-3 band toon ramps; contact shadows from the key light.
4. Faces: white line-art features scaled x1.28 vs. previous default so eyes/brows/mouth read in medium shots. No emissive on features.
5. Palettes are per location, never one global grade. New: `officeWarm` (cream walls, wood floor, key #ffe9c8). Default for `office` and `managerOffice`. `metro` rim ambient reduced 0.48 -> 0.12.
6. Sets must not follow the camera centre (`At p={center}` lifts the floor above actors); interiors anchor at origin.
7. Effects: none unless motivated.
8. Determinism: no unseeded Math.random in generation.
9. Output: 1920x1080; acceptance render is 60fps (composition fps), 30fps derived by ffmpeg.
