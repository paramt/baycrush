# World design

Baycrush uses metres for game physics. Positive X is east, negative Z is north and positive Y is up. The renderer draws the world relative to the player in units of the current diameter, keeping the depth buffer and shadows precise from crumbs to continents.

## Geography

The picnic and the city share a coordinate system. The park is centred on Alamo Square and the Painted Ladies face west across Steiner Street. The camera turns as the park comes into view. The city uses a hand-plotted peninsula, stepped hill elevations, diagonal Market Street and a rotated SoMa street pattern. Neighborhoods, buildings and traffic are stylized. The geography is compressed and the landmarks deliberately exaggerated so that they read as voxels.

After the Golden Gate Bridge, the game switches to a regional model, a world map and finally a compact orbital neighborhood. Coastlines on the world map and Earth use the same hand-drawn mask. These are different scales of representation. Details such as every missing house are not preserved across the switches. Planets, satellites and comets are much closer together than in real space.

## Simulation

- In src/world.js each entity holds one reusable model of local cuboids plus a world transform and an optional movement function. The growth threshold is the entity's size in metres. Zero-size geometry belongs to a larger object.
- Each bite adds a fraction of the object's volume to the player's mass. Diameter eases toward the cube root of the accumulated volume. Individual objects can belong to rows, blocks, neighborhoods and districts. Removing a group collects the remaining children recursively.
- Model details and tiny props drop out of the rendering budget as the camera retreats. The simulation still absorbs tiny objects in the player's path.
- src/terrain.js samples layered models into world-aligned chunks of 32 × 32 columns. Each bite removes a stepped volume of voxels from a column. The removed volume contributes mass once, at a rate determined by surface material. Water refills over time and contributes no mass.
- The ground grid starts at 5 mm and doubles in pitch with each doubling of diameter. Cuts are stored separately from the nearby chunk cache, so revisiting a damaged place restores its shape. Regridding retains the deepest surviving channel and discards cuts shallower than the new voxel size. Each regional map has its own grid.
- src/voxel-model.js rasterizes nearby object models into solid, local voxel lattices. It combines adjacent cells of the same material for rendering. Distant details use simpler cuboids. Orbital bodies use a native shell of cubes.
- The world uses a gravity well as the cutting tool. Buildings and vehicles break into sections at their pickup threshold. The debris system simulates loose chips bouncing off exposed surfaces, splashing into water or spiraling toward the player. The simulation does not model building loads or underground tunnels.

## City response and music

Nearby park visitors and pedestrians break into a run at a diameter of 58 cm. Moving traffic and parked cars start dodging at 2.4 m. The original routes keep running during a reaction, so pedestrians and drivers can merge back into the crowd. The city grid guides ground units, helicopters periodically bank across the ring and ships check the water mask as they move.

| Diameter | New response |
| --- | --- |
| 3.6 m | Police cruisers and officers |
| 7 m | Police helicopter |
| 13–18 m | National Guard transports, troops, helicopters and tanks |
| 52 m | Jet formations |
| 165 m | Patrol ships in open water |
| 2,200 km | Orbital interceptors |

Each unit occupies an ordinary food slot in the simulation. Some vehicles are exaggerated at map scale to keep them visible. Units far outside the camera can be recalled and their slots reused, with at most 42 in play. Shots, sparks, contrails and smoke have short, independent lifetimes. Hits only produce light and sound. No response state changes the player's velocity or subtracts mass.

The Web Audio score in src/sound.js follows diameter on a logarithmic scale. The picnic melody shifts to minor and gives way to an uneven pulse, strings, brass and detuned bells. Foghorns drift apart over the bay. The rhythm slows in space, leaving sustained dissonant voices until the win. Sirens, rotors and engines respond to the distance of nearby units. They share the effects slider with terrain and pickup sounds.

## Rendering

src/view.js streams visible solids into a shared instanced mesh, with the camera and shadow map centered on the player. src/light.js adds local pigment variation, contact shading, warm sunlight and cool shadows. The character renders last to keep it visible behind tall buildings.

src/bay.js builds the title view separately, with the bridge, traffic, skyline, hills and boats framed from the Marin side. A reflected camera supplies the highlights on the water voxels. The game and menu use no external images or network resources.
