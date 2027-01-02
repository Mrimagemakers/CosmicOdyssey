# Cosmic Odyssey: Beyond the Spectrum
PenGame Publishing · WebXR campaign prototype v0.8.0

Astronaut Carl Reed and the Cosmic Colorists search for the missing Celestial Palette in an eight-world adventure inspired by Cosmic Coloring: A Space Coloring Odyssey.

## Play locally
The prebuilt static game is in dist/. Serve this folder through HTTPS (or localhost for development).
```sh
npm ci
npm run build
npm run preview -- --port 4173
```
An alternative static preview is `python3 -m http.server 4173 -d dist`; open the local address, not file://. The immersive WebXR session requires a secure context and a compatible headset/browser. On non-XR devices, the browser version is playable without switching to VR.

## GitHub Pages
The repository includes .github/workflows/pages.yml, which builds the game and deploys the dist/ folder from main. In GitHub Settings > Pages, set Source to GitHub Actions. Push to main or run the workflow manually. After the repository is named and the deployment succeeds, use the Pages URL displayed by GitHub. The workflow is prepared, not evidence of a live deployment.

## Controls
Connect a controller by Bluetooth or USB to your device, then press any button in the focused game tab. Browsers expose supported controllers through the standard Gamepad API. Xbox and PlayStation families are recognized from device IDs; unsupported nonstandard maps are not guessed.

| Action | Xbox | PlayStation | Keyboard / mouse / touch |
|---|---|---|---|
| Move | Left stick / D-pad | Left stick / D-pad | WASD / arrows / touch directions |
| Look | Right stick | Right stick | Drag mouse / swipe |
| Restore | A or RT | Cross or R2 | E / click crystal / Restore |
| Target assist | RB | R1 | F / Focus button |
| Sprint | LB | L1 | Shift |
| Pause / back | Menu or B | Options or Circle | Escape / Pause |
| Menu navigation | D-pad or left stick, A | D-pad or left stick, Cross | Click / Tab / Enter |

Settings provide adjustable deadzone, controller-look sensitivity, invert-Y, effects, graphics quality, XR smooth locomotion/teleport and snap/smooth turning. Haptic restoration feedback is attempted only if the connected browser exposes a supported vibration actuator.

For WebXR motion controllers, aim your ray at a crystal and select; if teleport mode is enabled, select terrain to teleport. In smooth mode move on the left stick and turn on the right. The in-world XR HUD shows progress. Choose a mission before starting a VR session; exit VR to navigate the full HTML mission-control interface. External Xbox/PlayStation support is aimed at the flat-screen mode; XR tracking uses native motion controllers.

## Eight missions
Lunar Outpost, Verdantia, Prismora, Crimson Mars, Glaciera, Solara Prime, Nebula Drift and The Void. Each world has five color-restoration fragments. Restore all five to unlock the next destination. Mission Control allows revisiting unlocked destinations. LocalStorage preserves current mission and unlocks; save state remains browser/device-specific. Launch starts the first world, Continue resumes, and unlocked destinations are retained. The first three original mission IDs are kept for compatibility with earlier saves.

## Graphics and assets
Three.js WebGL2, ACES Filmic, sRGB, procedural image-based lighting, shadow maps, PBR standard/physical materials, procedural textures, terrain, instanced rocks, localized color restoration, scanner energy, adjustable quality with adaptive pixel ratio and XR foveation. All in-game models are procedural. Prior concept images are included as promotional/reference assets, not screenshots. No new paid third-party assets or music were integrated. Premade 3D character models, photogrammetry and rigged animation remain a production pass. No public open-source license is granted on PenGame branding and original game content; dependency licenses are in licenses/.

## Quality assurance
```sh
npm run test:input
# With the prepared dist/ served at localhost:4173:
npm run test:campaign
```
The controller test is simulated; browser and hardware mapping compatibility depends on OS, browser and input hardware. Screenshots and reports in tests/ document the rendered prototype. Consumer VR, physical Xbox/PlayStation controllers, iOS/Android browsers, and thermal/frame-timing validation on Quest remain physical-device tasks. Smart glasses require a compatible browser/input mode and have not been certified.

## Current scope
This is a larger playable campaign prototype. Flight, driveable rover, advanced puzzles, AR book tracking, multiplayer and cinematic character/NPC asset production remain planned; Mars rover and station props are visual only. The repository is named CosmicOdyssey. GitHub Pages is configured to use GitHub Actions; verify the deployment workflow and public URL after pushing.

## Story cinematics (v0.3.0)
Three original, silent motion-art MP4 sequences: opening story (14 seconds), destination briefing (5 seconds), and campaign finale (9 seconds). The destination briefing supplies the actual next mission name and objective in the interface. Play the opening from the title screen; Launch Expedition enters gameplay directly without waiting on video. Pause or skip with touch, mouse, keyboard, or a supported gamepad; Circle/B or Options/Menu skips. Cinematics can be disabled in Settings and are bypassed in immersive XR for comfort. Video failures never prevent progression (Skip remains available). Videos use previously produced original PenGame concept art, animated camera crops and captions, not captured gameplay or full character animation.

## v0.4 — Sentinel campaign
- Eight world-specific enemy/hazard profiles with 2–4 mobile sentinels, ranged energy attacks, readable warning/active hazard cycles, physical cover, suit shield, score and checkpoint recovery. The Void introduces an eight-hit boss.
- First two fragments are available at launch; fragments three and four are guarded until sentinels are disabled; the final fragment requires an activated physical relay. All conditions are required for mission completion. First-person Pulse uses click/E, mobile Pulse, Xbox A/RT, PlayStation Cross/R2 or a WebXR trigger. Focus (F, RB/R1, touch button) assists aim in non-immersive play. Move around cover and close to the target if the scanner is blocked.
- Encounter progress is saved with existing local campaign state; a checkpoint restores the suit, preserves disabled guards and recovered fragments, and deducts 100 points.
- Eight original image-generated surface samples are packed in a 560 KiB WebP atlas, cropped locally at runtime and applied to world terrain, rocks and mountain props with bump and PBR material response. These are generated art textures (not real photogrammetry scans or 2K/4K source maps); models are still original procedural game meshes. No fresh paid Meshy generation.
- Run `npm run test:encounter` for guard/relay completion rules, shield/restore/checkpoint, mission profile and legacy-save tests; browser campaign test covers launch, simulated controller combat, and all eight world encounter configurations. Physical headset testing remains outstanding.

## v0.5 — Expedition progression

- Five crystals in distinct sectors of each of eight worlds (40 total), with collision-aware placement, vertical beacons, a north-up minimap, distance/bearing guidance and close-range restoration. Guard and relay requirements remain.
- Four collectible power-ups per world: Shield Cell (+45 shield, collected only when damaged), Pulse Overcharge (2× damage, 20 seconds), Prism Barrier (65% damage reduction, 20 seconds), and Time Prism (slows enemies, projectiles and hazards, 18 seconds). Walk into a pickup to collect it. Effects pause with gameplay.
- XP: 100 per fragment, 60 per sentinel, 80 per relay, 40 per pickup and 250 per completed mission. Every 500 XP earns a skill point. Achievements award XP once per world, even on replay.
- Four permanent three-rank skills: Pulse Mastery, Adaptive Armor, Spectrum Scanner, and Suit Mobility (flat-screen movement only for VR comfort). Open the Skills menu with K, Xbox Y, PlayStation Triangle, or the Skills button on the game HUD, pause or title screen. Immersive VR players earn and use skills during play but must exit immersive mode to spend points.
- Progression and mission pickups are stored in browser-local saves; there is no cloud sync. Existing checkpoints can earn XP for recorded achievements.
- Run `npm run test:progression` for deterministic layout, safe placement, XP, skill, power-up and persistence checks.

## v0.6 — Expedition arsenal and architectural detail
- Original four-weapon arsenal: Ion Carbine (starter), Fracture Lance (300 XP), Cascade Repeater (800 XP), Helix Disruptor (1800 XP). Distinct damage, range, firing rate, magazine and recharge times. Earned by expedition XP, no microtransactions or random loot purchases. Pulse ammo is unlimited across recharges.
- Three equipable spectrum modules: Chromatic Flare (area damage, starter), Aegis Bloom (shield recharge and barrier, 500 XP), Temporal Lattice (slow time and overcharge, 1000 XP). Charge by landing hits (+12), disabling a sentinel (+15), restoring a fragment (+22), and picking up a power-up (+10); activate at 100%. Charge and equipment persist locally.
- Keyboard R reload, Q ability, L arsenal, hold E to fire; Xbox X / LT or PlayStation Square / L2; hold RT/R2 for sustained fire. Touch Reload, Ability and weapon HUD arsenal; XR right squeeze reload, left squeeze ability; choose equipment outside immersive mode. Hardware XR gesture validation is still needed.
- Sentry, skirmisher, bulwark and final warden behavior (speed, staying distance, health, firing cadence); warden becomes more aggressive below half health. Existing eight missions, crystal placement, skills and checkpoint progression preserved.
- Habitat architecture rebuilt with taller walls, modular inset window and airlock systems, corner structures, raised foundations, rooftop plant, vents, lighting and antennas. Original planet-specific industrial towers, biodomes and monumental gates added off the central combat lanes where placement permits. New native 1024/2048 procedural panel raster with seams, wear and rivets plus bump mapping, instanced geometry; ship and rover mechanical details upgraded. Not photogrammetry or licensed AAA meshes.
- Single-player campaign; networked cooperative missions, raids and PvP are not implemented. `npm run test:arsenal` tests weapon/ability rules. 

## v0.7 — Suit traversal
- Jump and airborne second boost, with distinct gravity across all eight worlds; land naturally on terrain and low combat cover. Buildings and large props remain solid. Dash has a 1.35-second cooldown and no invulnerability; crouch lowers the viewpoint and projectile target height. Ground hazards do not hit players while their feet are sufficiently above the terrain.
- Keyboard: Space jump/boost, Shift sprint, C toggle crouch, V directional dash. Xbox A jump/boost, B dash, L3 or LB sprint, R3 crouch, RT fire, Menu pause; PlayStation Cross jump/boost, Circle dash, L3 or L1 sprint, R3 crouch, R2 fire, Options pause. Confirm/back continue to operate normally in menus. Mobile: direction pad + Jump/Boost, Dash, Crouch and hold Run.
- XR: teleport and smooth movement, snap or smooth turning, adjustable smooth movement speed. Optional small single jump via right primary face button (A on Quest) when smooth movement and XR Jump are enabled. Double boost, fast dash and crouch camera shifts remain flat-screen only; physical crouching in XR is still natural headset tracking. Physical XR controller and comfort testing outstanding.
- `npm run test:movement` covers jump, boost, landing, sprint, crouch, dash, collision and traversal. Movement is reset at respawn and mission transitions; existing campaign saves and upgrades remain.

## v0.8 — User-provided environment assets
- **Stylized Planets** (source attribution in Blender file: Deepak Kushwaha): three original surface shells, baked from their Blender procedural shaders to 1024×512 JPEG color maps and reduced to 11,058 triangles total. Converted GLB is 552 KiB; one variant is displayed in each world with a new atmospheric limb. Original source lights, text, cloud and atmosphere shells are not exported.
- **Ancient Waterfall**: converted seven original terrain, ruin and water meshes to 24,906 triangles (1.52 MiB GLB); replaced unavailable image-dependent materials with new color/rock/flow materials. Omitted dense trees with missing texture cards and oversized helper meshes. Added an animated water treatment and mist in Verdantia as a non-walkable landmark beyond the combat boundary.
- The original uploaded FBX, ZIP and BLEND files remain untouched and are not included in the repo. User confirmed commercial use/public distribution permission for game integration. The two optimized derivatives are used only within the game. Exact marketplace listing/license identifiers were not supplied.
- Four Blender 5.0 sources (Mars Surface, Gothic City, Desert Sunset, Overcast Sea Coast) remain pending compatible GLB exports; Blender 4.3.2 cannot open their file format.
- Models load asynchronously, have procedural fallbacks, and never modify collision or campaign progress. `npm run test:assets` validates GLB structure and triangle/byte budgets. `npm run test:asset-browser` checks all eight locations in a running build.
