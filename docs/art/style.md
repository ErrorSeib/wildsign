# Wildsign creature style

The contract for every new or redrawn creature. If a sprite does not pass all six steps and the checklist at
the end, it does not ship.

## Build order

1. **Pose.** Choose the pose before the shape. Every creature leans, steps or turns. Nothing faces the camera
   square and nothing is mirrored.
2. **Silhouette.** Block the shape in one flat colour. Look at it alone. It must read as a living thing with no
   internal detail. If it does not, stop and fix the pose.
3. **Ink.** Draw the outline last, after the light, and vary it: 1px on the lit side, 2px on the shadow side,
   thicker under the form and around the feet. Never a uniform ring.
4. **Light.** One light source, upper left. A lit plane, a core, a shadow plane, and a rim on the lit edge.
   Bands follow the form, never straight across the body.
5. **Face.** Two iris tones, a dark pupil, one bright highlight, one faint lower glint. The pupil looks where
   the creature looks. The mouth says something: open with a tongue, a smirk, a determined line.
6. **Detail.** Toes, a leaf vein, an ear notch, a cheek. Small, sharp, and only where the eye lands.

## A — the proportions (the roster build)

- Head is **40 to 50 percent** of the total height.
- Eyes sit **low** on the face, wide apart, and take about a third of the head.
- Body is small and rounded, limbs are short.
- One accent shape carries the species: a leaf, a fin, a horn, a flame.
- 64x64 art box, drawn by hand, then upscaled cleanly. Never smooth-scaled.

## B — the pose vocabulary (movement and fights)

- Lean the body 10 to 20 degrees off vertical.
- Put one foot forward and one back, or lift one foot clear.
- Turn the head three-quarters, usually a few degrees off the body's angle.
- Let the tail, leaf or fin counterbalance the lean.
- Foreshorten the near limb: make it bigger and closer, not longer.
- Keep the eye line on the horizon, not on the body's tilt.

## Ink rules

- 1px on edges that face the light, 2px on edges that face away.
- The outline is a **dark tint of the body hue**, not pure black, and it is never the same weight twice.
- Break the outline in one or two places on the lit side, so the form breathes.
- Feet get a heavier line than the head.
- No mirrored ring: the left and right outlines must not be identical.

## Light rules

- One source, upper left, about 45 degrees.
- Four tones of one hue: lit, mid, core, deep. Plus a near-white rim.
- The rim is 1px, only on the upper-left edge, and only where the surface turns away.
- The core shadow sits under the head and behind the near limb.
- One contact shadow, deep, under the feet, wider than the feet.
- Never place a shading band straight across the body.

## Eye rules

- White sclera, two iris tones, dark pupil, one bright highlight, one faint lower glint.
- The pupil is offset toward what the creature looks at.
- The far eye is smaller and slightly darker than the near eye.
- The upper lid is a 1px ink line, over the iris only, never across the brow.
- A cheek is 2 or 3 pixels of warm colour, no more.

## Game-size check

Put the sprite in the world at the size the game draws it, on its own route, beside a shipped creature.

- The head must still read.
- The eye must still read.
- The accent shape must still read.
- If two of those three fail, the sprite is too busy and goes back to the silhouette step.

## The ten faults this style exists to fix

Use this as a checklist. A sprite fails if it has any one of them.

1. No pose: standing square with the weight on nothing.
2. Mirrored symmetry: the left half is the right half.
3. A uniform 1px outline ring.
4. One flat eye with no iris and no highlight.
5. No expression: the mouth is a line or nothing.
6. Flat fills with bands instead of light.
7. Wrong proportions: the head is a third of the height and the body is a barrel.
8. No detail where the eye looks.
9. No silhouette test.
10. One template for every creature, resized.
