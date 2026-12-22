# The Recovery Room: 3D experience built with Blender

Approved in chat 2026-12-22 ("vamos a hacer todo… tienes el permiso de terminar todo"). Live 3D or renders both fine; team handed over the how.

## Intent
Make REBOUND's first 10 seconds unforgettable and make the invisible visible (healing, who decides), at the level of hackathon winners who built "a world where you talk to your agents".

## Goals
1. **The Room (first).** A 3D diorama where REBOUND's crew lives: Guard (gate), Rules (library), Clinic (desk with seal), Twin (mirror), Pharmacy (counter). The person asks by voice or text ("Can I use glycolic tonight?"). The question travels the room: Guard checks it, Rules decide, Clinic stamps when the date is clinician-confirmed, Twin shows the effect on the curve, then the guide answers with guarded text. Each station lights up with a caption.
2. **Cinematic hero.** A Blender-rendered skin cross-section (glass-like layers, light) that heals from day 0 to day 28 as an image sequence, scrubbed by scroll/drag on the start screen.
3. **Live Twin tile on Today.** A small 3D skin tile you can rotate, tinted by that day's curve value. Fallback image where WebGL is missing or motion is reduced.
4. **3D product thumbnails.** Original, unbranded bottles/jars per product kind (cleanser, serum, cream, sun, active, mask) replace the line icons on Shelf.

## Non-goals / anti-goals
- No real faces, no replicas of L'Oréal packaging or logos.
- The Room never answers outside the rules: unknown topics → "Ask your clinician". No free-form AI answers.
- No heavy load on phones: 3D lazy-loaded; renders as fallback.

## Constraints
- Blender 5.3 on the team PC (RTX 4090), driven in a separate background process; the user's open file is never touched. Assets exported to C:\Users\aleks\Documents\rebound-3d, staged into the repo under public/3d.
- three.js loaded only on screens that use it; GLB files small (< 1.5 MB each).
- Trust model and copy guard unchanged; reduced motion, keyboard, dark mode respected.

## Approaches
- A. Renders only (videos/images): light, cinematic, but not interactive.
- B. Live 3D everywhere: interactive but heavy on phones.
- **C. Mixed (chosen):** live 3D where interaction matters (Room, Twin tile) with render fallbacks; renders where cinema matters (hero, thumbnails).
