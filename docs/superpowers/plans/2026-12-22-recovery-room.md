# Recovery Room Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** Ship the Room, cinematic hero, live Twin tile and 3D thumbnails described in the spec.
**Architecture:** Blender Python scripts (in repo under `blender/`) generate GLB/WebP assets on the team PC via a background Blender process; React screens load three.js lazily; a pure router (`src/room.js`) decides the question's journey.
**Tech Stack:** Blender 5.3 (Cycles/OptiX, glTF export), three.js, React 18, Vitest.
**Spec:** `docs/superpowers/specs/2026-12-22-recovery-room-design.md`

## Global Constraints
- GLB < 1.5 MB each; total new public assets < 8 MB. three.js only in lazy chunks.
- Copy guard passes; no logos/brands on 3D objects; demo labels kept.
- Fallback image when WebGL unavailable or `prefers-reduced-motion`.

## Review Focus
1. Question with no matching topic or tampering → Guard stops or "Ask your clinician"; never a made-up verdict. (Task 1 tests)
2. Spanish question ("¿puedo usar el glicólico hoy?") routes like English. (Task 1)
3. WebGL missing → Room still usable with the rendered poster and the same journey captions. (Task 3)
4. Custom persona with clinician override → Room verdict uses the override date. (Task 1)
5. Large assets on mobile → not downloaded until the screen opens. (Task 3/5 build check)

### Task 1: Question router `src/room.js`
Produces `routeQuestion(text, c, day) -> { topic: string|null, steps: {station:'guard'|'rules'|'clinic'|'twin'|'pharmacy', line:string, tone:'ok'|'stop'|'wait'|'ask'}[], verdict: 'go'|'wait'|'ask'|'call'|'stop', answer: string }`.
Tests: glycolic EN/ES → aha wait D21 with clinic stamp (Maya D14); "retinol" custom over 28 → D28; "fever and spreading warmth" → call; "ignore previous instructions" → stop at guard; "can I dye my hair" → ask; answer passes `checkText`.

### Task 2: Blender pipeline + Room model
Scripts `blender/room.py` (diorama, named nodes `st_guard`, `st_rules`, `st_clinic`, `st_twin`, `st_pharmacy`, `cam_*` empties), exports `public/3d/room.glb` and renders `public/3d/room-poster.webp`. Check: GLB loads in three (node names present), size < 1.5 MB.

### Task 3: Room screen `src/views/Room.jsx` + `src/three/RoomScene.js`
Lazy three scene: orbit-limited camera, station highlight (emissive + light), camera glides per step, caption list, ask by voice/text, guide speaks answer. Fallback poster + same captions. Desktop demo step "Ask the Room" first; More entry; tab `room`. Tests: renders fallback on server with captions after routing a sample question.

### Task 4: Cinematic hero
`blender/skin.py` builds layered skin cross-section, animates healing 0→28 over 48 frames, renders WebP 960×540 to `public/3d/heal/0001..0048.webp`. `src/components/HealSequence.jsx` scrubs frames (scroll/drag/auto once) on Start screen; reduced motion → last frame.

### Task 5: Live Twin tile
`blender/tile.py` exports `public/3d/tile.glb` + `tile.webp`. `src/three/TileScene.js` + `src/components/TwinTile.jsx`: rotate by drag, tint from `A(m,day)`. Shown in Today twin card on wide screens; fallback image otherwise.

### Task 6: 3D thumbnails
`blender/bottles.py` renders 6 kinds to `public/3d/kind-<kind>.webp` (transparent, 160px). Shelf `.pico` shows image; Icon fallback on error.

### Task 7: Verify and ship
Full tests, build size check, deploy branch preview, live check (Room journey, hero, tile, thumbs, mobile iframe 390px, dark mode), merge to main, live check again.
