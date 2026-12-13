# Baycrush

Start as a 4 cm black hole on an Alamo Square picnic blanket. Steer into anything small enough to swallow. The ring cuts a channel through the blanket, turf and pavement as you move. Return when you're bigger to swallow whole trees, buildings and city blocks.

The first pigeons flutter out of your way while you're still small enough to hide in the grass. Come closer and park visitors pick up their pace, then break into a run. Drivers slow down before they swerve. Police cars pull up and helicopters circle overhead. Keep growing and the National Guard sends in transports, tanks and an occasional jet. Every responder is edible. Only at hundreds of metres across will you see an occasional flare dissolve harmlessly into your ring.

Explore the towers of SoMa, the Mission Bay waterfront and the campuses around the South Bay. Take a bite out of Apple Park, carve a second opening to the Pacific or follow the Sierra Nevada from Yosemite to Lake Tahoe. Water spreads through connected channels. An inland excavation stays dry until the sea reaches it. As the horizon curves, the western landmarks stay in place and the rest of the world comes into view.

Listen for the cable-car bell to return over a heartbeat as the city shrinks. Low brass takes over the picnic tune and the strings climb higher. As you leave Earth's gravity, everything slows and the music falls silent for a moment. You can still steer. The choir enters as you break free. Swallow Earth to silence the orchestra, then drift through the outer planets and **eat the Sun to win**.

Short radio captions follow the city response even with audio muted. Turning off camera effects removes impact shake, the extra camera sweep and the burst of particles at liftoff.

Open **[dist/Baycrush.html](dist/Baycrush.html)** in a WebGL 2 browser to play offline. The single file includes the live Golden Gate scene, game, music and fonts. If you have the source alone, run `npm ci` and `npm run build` to create it.

| Action | Controls |
| --- | --- |
| Move | WASD, arrow keys, hold the mouse in the direction of travel, or drag on a touchscreen |
| Pause or resume | P, Escape or the pause button |
| Toggle audio | M or the speaker button |
| Change music, effects, camera motion or fullscreen | Settings on the title screen or pause menu |

Explore in any direction, even when you're still tiny. The readout shows diameter and the meter tracks growth across the entire run. The Golden Gate Bridge is optional. Approach either end at 605 m to eat a span, or wait until 1,210 m to eat the bridge whole. Many towers, warehouses and landmarks also split at half size. You can follow the coast, cross the Pacific, roam inland or circle the globe. The game gives no directions to pickups. Only audio and camera preferences persist between sessions.

## Local development

Use a current Node.js release with npm. Run `npm run dev` to play [Baycrush on port 5175](http://127.0.0.1:5175/). The standard production build is in `dist/index.html` with its accompanying assets. The portable edition is assembled separately from that same build.

- `npm test` exercises voxel geometry, partial destruction, erosion, crowds, the music scheduler and growth through the final Sun collision. It also checks office and landmark placement, floods a cut across San Francisco, revisits eaten objects and checks screen-relative steering across both poles.
- `npm run test:chaos` checks fifteen encounters in the browser and renders the score from the picnic through the ending. Run `node tests/score.mjs --preview` for a 64-second stereo preview in the temporary folder.
- `npm run test:browser` covers UI, audio, touch and an accelerated end-to-end run with real-time liftoff, pause and resume.
- `npm run test:flight` checks the live mix against the camera timing. Add `-- --capture` to save 24 fps frames and 44.1 kHz stereo PCM in a new temporary folder.
- `npm run test:scenes` renders repeatable views from the picnic through the Sun, including the half bridge and each change of scale.
- `npm run test:offline` runs the browser controls against the standalone file with networking disabled. Build the game first.

The browser checks use Playwright Core and the development server on port 5175. You can override the address with BAYCRUSH_URL. Set the CHROME environment variable to a Chromium executable if neither the usual macOS installation nor Playwright's Chromium is available. Test captures go to the OS temporary folder.

See [World design](WORLD.md) for the voxel simulation, geography and rendering details. Third-party licenses ship in dist/LICENSES.txt and inside the portable HTML.
