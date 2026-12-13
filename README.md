# Baycrush

Start as a 4 cm black hole on an Alamo Square picnic blanket. Steer into anything small enough to swallow. The ring cuts a channel through the blanket, turf and pavement as you move. Return when you're bigger to swallow whole trees, buildings and city blocks.

Nearby pedestrians flee and drivers swerve as you grow. Police cars pull up, officers jump out and helicopters circle overhead. Keep going and the National Guard sends in transports, tanks and jets. Every responder can be swallowed once you're big enough. Their shots dissolve into your ring without hurting or slowing you.

Listen for the picnic tune turning minor, then for the sirens, bowed strings, drifting foghorns and the choir in orbit. Short radio captions follow the response even with audio muted. Turning off camera effects also removes impact shake.

Open **[dist/Baycrush.html](dist/Baycrush.html)** in a WebGL 2 browser to play offline. The single file includes the live Golden Gate scene, game, music and fonts. If you have the source alone, run `npm ci` and `npm run build` to create it.

| Action | Controls |
| --- | --- |
| Move | WASD, arrow keys, hold the mouse in the direction of travel, or drag on a touchscreen |
| Pause or resume | P, Escape or the pause button |
| Toggle audio | M or the speaker button |
| Change music, effects, camera motion or fullscreen | Settings on the title screen or pause menu |

Explore in any direction, even when you're still tiny. The readout shows diameter and the meter tracks growth toward the next zoom level. The Golden Gate Bridge is an optional feast. You can follow the coast, cross the Pacific, roam inland or circle the globe. Once you're in space, swallow Earth to win. The game gives no directions to pickups. Only audio and camera preferences persist between sessions.

## Local development

Use a current Node.js release with npm. Run `npm run dev -- --host 127.0.0.1` to play this worktree at [localhost on port 5174](http://127.0.0.1:5174/). That keeps the original game on port 5173 independent. The standard production build is in `dist/index.html` with its accompanying assets. The portable edition is assembled separately from that same build.

- `npm test` exercises voxel geometry, erosion, water, crowds, responder pickups and growth through the final Earth collision. It also drives across former boundaries, circles the globe and revisits previously eaten objects.
- `npm run test:chaos` checks twelve encounters in the browser and renders the score at seven sizes. Run `node tests/score.mjs --preview` for a 28-second audio sample in the temporary folder.
- `npm run test:browser` covers UI, audio, touch and an accelerated end-to-end run.
- `npm run test:scenes` renders a set of repeatable views from the picnic through orbit for visual checks.
- `npm run test:offline` runs the browser controls against the standalone file with networking disabled. Build the game first.

The browser checks use Playwright Core and the development server on port 5174. You can override the address with BAYCRUSH_URL. Set the CHROME environment variable to a Chromium executable if neither the usual macOS installation nor Playwright's Chromium is available. Test captures go to the OS temporary folder.

See [World design](WORLD.md) for the voxel simulation, geography and rendering details. Third-party licenses ship in dist/LICENSES.txt and inside the portable HTML.
