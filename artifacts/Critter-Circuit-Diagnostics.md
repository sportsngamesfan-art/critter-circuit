# Critter Circuit diagnostics

## What changed

- The village has a player cottage, an auto shop, and walk-in interiors. The atlas walkthrough also covered the cottages outside Spawn Village.
- The cottage menu supports buying and equipping a rug, bench, and planter. The auto shop lets players select a kart and purchase paint. Choices and coin balances persist after reload.
- Eight Blender body kits add revised nose sections, fenders, bumpers, and trim. The existing chassis and wheel pivots are shared across the new kits.
- The kart beam follows vehicle heading and steering. Use **Y** or the touch **Lights** button to cycle Auto, On, and Off.
- Wheel effects use separate materials for mud and snow and leave short-lived marks on the ground.

## Glitches found

- The touch HUD hid the in-room action prompt. Decor and Shop now appear on the touch pad in the appropriate building.
- Opening Decor on touch could also activate an item underneath it. The interaction now opens on click after the tap has finished. The corrected recording verifies a balance of 150 coins when the dialog opens and 100 after a single 50-coin purchase.
- Village interiors showed grass and a path through the floor. The floors now cover the terrain and grass placement excludes building footprints.
- Mud and snow could render airborne without depositing on impact. A controlled emitter probe now observes live particles and ground marks for both surfaces.
- The HUD called Spawn Village “Bramble Pass.” It now resolves the local atlas location.
- A Rainbell Mill barrier blocked a Mosswood race corridor in both the earlier build and the initial village update. The corridor now has a gap in the barrier and matching clearance in the Blender bamboo layout.

## Verified

- Production build, lint, terrain type check, asset checks, and standalone export.
- Chrome Playwright keyboard entry through all 14 indexed building doors.
- Desktop purchase, equip, balance and reload persistence for cottage decor and kart paint.
- Touch movement, Decor action, one-tap purchase, and dialog dismissal. Dialog fit and horizontal overflow checked at 390 × 844, 844 × 390, and 768 × 900.
- Steering input changed the vehicle heading in Playwright and the lamp target tracked the turn.
- All 24 race variants finished across 376 ordered checkpoint transitions in the deterministic regression. The three previously stalled variants were 15, 16, and 18.
- Lantern Walk was completed through the keyboard regression and rewards persisted after reload.
- The footage uses automated inputs. The diagnostic positions the player near doors before walking through them. The splash probe selects a surface directly to exercise both particle types.

## Checks still open

- The Rainbell quest test reached and cleared the intake. It timed out waiting for the next interaction, so full quest completion remains unverified.
- The legacy touch story test timed out tapping Friends in the wooden phone. The new cottage touch flow passed independently.

## Suggested next work

1. Stress-test the race, lighting, and streaming systems on a physical M1 and low-memory phones. Collect GPU frame times, long-session memory, and shader-stall traces.
2. Add distinct room layouts and NPC routines, and give the auto shop a fuller service loop with vehicle unlocks or upgrades.
3. Add more housing options and furniture placement. Current customization swaps three predefined decor slots.
4. Recheck first-person and chase cameras at doorways, expand physical controller and accessibility coverage, and verify a full story playthrough.
5. Verify wet and snowy race routes end to end on physical devices. Surface probes validate the effect itself, while real driving tests validate where and when it appears.

These checks cover gameplay regressions in Chrome and asset/build integrity. Native Safari, actual controller hardware, measured input latency, GPU memory, and a sustained M1 60 FPS target remain open. The playable export is local.
