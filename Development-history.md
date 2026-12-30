# Critter Circuit • Bramble Island

Open Bramble-Island.html in Chrome for offline play. For development, run npm install and npm run dev with Node 22.12+ or 24. Restart after changing included JavaScript. Run npm run build for dist and node offline.mjs after assembly for the portable file. The bundled runtime retains original Three.js, Rapier, support code and existing license comments. The editable game uses scoped JavaScript fragments assembled by assemble.mjs. No fresh library build is required. Original game assets, music and fonts remain from the supplied HTML. Verify redistribution rights before wider distribution.

## Driving

Use WASD or arrows, Space to drift, Shift at speed for nitro, R to reset, Esc to pause. E starts a circuit at marked Bramble start points. Quick race runs the original loop. Career & map opens the region chooser. Pick Sprint, Reverse or Endurance. Travel becomes available on discovery. Follow the mint dot in races. Orange dots are rivals. Cyan fuel recharges during driving. Gold shows drift charge. Drag outside garage controls to orbit and scroll to zoom. Settings adjust rendering scale, shadows, sky, motion and rival pace. Saves are browser and origin specific.

## Rebuild art

Use Blender 5.3 with -b -t 2 -P art/world.py or -P art/fleet.py from the project root. Both scripts overwrite their own GLB and blend outputs. The accessory file contains overlapping groups. Isolate Kit1 through Kit7 or Face1 through Face7 to edit. Original models remain in public/assets.

## Test and coverage

Run npm run preview -- --port 5173 after building. Install Playwright 1.58.2 locally with npm install --no-save playwright@1.58.2 and run node qa.cjs with Chrome installed. The test injects a steering controller into an isolated browser, skips countdown and runs fixed physics steps. verify.log columns give event, final gate, required finish, rounded maximum distance from nearest sample, and final screen. All 24 reached the finish. This tests physics and checkpoint completion separately from rendering. offline.log captures short 1120×700 Chrome readings, not sustained hardware benchmarks.

Tested loading, free driving, Shift, changing driver and kart, pausing, restarting, settings, persistence, map and Coconut Coast. Touch and gamepad input, original loop completion, impacts, skip prevention under adversarial inputs, and long sessions still need separate testing.

## Prototype boundaries

Eight connected road sections offer three route variants each. Terrain outside the roads is incomplete. Expect seams, possible clipping through scenery near junctions, missing object collisions and gaps near the water. Chunks load on approach and remain cached. Scenery is stylized. Drivers and vehicles share base meshes. Rival motion uses path following without full physics. Garage, XP, visits and best times are functional but there are no championship unlocks or NPC missions. Map is 2D. Sky presets are manual. Weather, advanced rigging, baked detail, complete audio overhaul, full race presentation and adaptive performance remain unfinished.

## Golden Hour edition

Open Golden-Hour.html for offline play. Choose Story mode to begin The Lost Herd. Finish a chapter in any position to advance, then return to the main menu and select Story mode again. The eight races reuse the island routes, with increasing AI pace and regional crosswinds. Career & map remains available for direct route selection. The compass assumes negative Z is north.

The default sky for fresh profiles is Golden hour. Existing saves retain their sky choice. High and Ultra use an HDR render target, bloom, color grading, screen-space shafts and periodic mirrored camera passes on coastal routes. Medium and Low omit those passes. Filmic tone mapping is retained. Sun visibility is baked by shooting four rays per terrain sample against Bramble Pass in Blender. Moving shadows use filtered shadow maps. The haze, fur and leaf light transmission approximate volumetric and subsurface effects. The flat reflection plane approximates varying coastal water levels. No hardware ray tracing or full path tracing is used.

Rebuild from the project root with Blender 5.3 in background mode, passing -b -t 2 -P followed by each script path. Run art/world.py before art/landmarks.py. The other scripts are art/trees.py, art/fuzz.py, art/sun.py and art/fleet.py. Re-run npm run build and node offline.mjs afterwards. The generated portable file is named Bramble-Island.html. It is distributed separately as Golden-Hour.html.

grove.js instances branching trees. alpine.js scatters grass and shrubs on sampled slope triangles. light.js builds detail, normal, roughness, occlusion and flow textures, water and postprocessing. New scenery is procedural. Existing characters, kart and Bramble Pass retain their supplied geometry. New rocks and plants have no obstacle colliders. Some vegetation may intersect scenery or appear suddenly. Tree prototypes overlap at the origin in the Blender library. Isolate them by Fir, Oak or Palm name prefix.

Run node storytest.cjs with the preview server at localhost port 5173 for fixed-step route and chapter checks. Run node visual.cjs for the screenshot route. Earlier logs named offline.log and verify.log refer to the prior build.

## Monsoon Cup

Open Monsoon-Cup.html in Chrome. Settings offers four fixed times plus Day & night (four real minutes per cycle, paused in the pause menu). Weather includes Clear, Rain and Showers. Wet roads dry gradually. Puddle highlights and ripples use shader effects. Rain does not change tire grip.

In a race after GO, press F, tap the sandal or press gamepad button index 2 to throw a chappal at the nearest eligible rival within 38 game units. Rivals far behind you are excluded. The throw travels for 0.47 seconds before a 1.65-second slowdown. Recharge takes eight seconds from launch. Sound on enables the synthesized whistle, impact and rain effects. Use art/trim.py in Blender 5.3 to regenerate the new truck and kart hardware shared by the vehicle variants.

## Surf edition

Open Surf.html in Chrome. Use High or Ultra to see planar reflections, depth-based volumetric haze and HDR bloom. Choose Career & map, Coconut Coast, Sprint for waves. Try Settings, Weather, Rain and drive for wet-wheel spray. Low and Medium keep animated waves but use a sky approximation for water reflections.

The original flat water used a screen flip. surf.js now projects a mirrored camera onto coastal water and applies three Gerstner components, flow distortion, foam and procedural caustic patterns. The reflection uses one plane at the nearby shoreline height. It is approximate on slopes and is not a reflection per wave. Caustics are shaded patterns, not refracted rays. The airborne and spray pool in spray.js is bounded to 1,080 slots. Wet tire droplets use speed, suspension and nearby coast or road wetness, not a fluid solver.

fuzz.js stores per-tip positions, velocities and stiffness for the existing tapered hairs. Nearby racers simulate separate damped springs. Backlighting models transmission separately. There are no hair-to-hair collisions or physical subsurface light transport. light.js includes extra tileable octave noise, normal detail, depth-limited fog integration and HDR bloom. Shared maps still exist, particularly on distant scenery. Fine ripples and fog can shimmer. Reflection rendering costs an additional scene pass. Older log files describe earlier releases.
