# World design

Baycrush uses metres for game physics. Positive X is east, negative Z is north and positive Y is up. The renderer draws the world relative to the player in units of the current diameter, keeping the depth buffer and shadows precise from crumbs to continents.

## Geography

The picnic and the city share a coordinate system. The park is centred on Alamo Square and the Painted Ladies face west across Steiner Street. The camera turns as the park comes into view. The city uses a hand-plotted peninsula, stepped hill elevations, diagonal Market Street and a rotated SoMa street pattern. Neighborhoods, buildings and traffic are stylized. The geography is compressed and the landmarks deliberately exaggerated so that they read as voxels.

Growth brings the Pacific Coast into view at 2.5 km, the world map at 175 km and space at 2,200 km. Steering continues through a brief visual dissolve. The first two changes map your position into the larger geography. The last lifts you into orbit on the corresponding side of Earth. Accumulated mass and velocity carry through. Each survey uses its own resolution. Shared landmarks such as the Golden Gate Bridge retain their eaten state, while individual house and street cuts disappear as the larger survey takes over.

## Exploration

- Movement has no invisible fences. The player can leave the picnic, take any route through the Bay Area or keep going beyond the original orbital neighborhood.
- src/forage.js scatters small edible objects by surface type. src/hinterland.js extends the authored bay and coast with procedurally generated land, settlements and open-water scenery. Both keep only nearby geometry active and track which objects were eaten. The outlying terrain is an approximation.
- src/globe.js projects a single set of landmarks and voxel regions around a continuous path. Longitude wraps at the date line. Crossing a pole reflects latitude and shifts the longitude by 180 degrees. Terrain cuts use the same projection, so a second lap reveals the earlier damage.
- src/planet-orbit.js streams ice comets, moons, planets and asteroid belts beyond the inner orbits. Planets are much closer together than in real space. If Earth is far away when it becomes edible, it drifts into view. The player controls the final approach.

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

The Web Audio score in src/sound.js follows diameter on a logarithmic scale. The picnic melody shifts to minor and gives way to an uneven pulse, strings, brass and detuned bells. Foghorns drift apart over the bay. The rhythm slows in space, leaving sustained dissonant voices until the win. Sirens, rotors and engines respond to the distance of nearby units. They share the effects slider with terrain and pickup sounds. Ground erosion uses a separate 0.28 gain multiplier, reducing digging, chips and splashes by about 11 dB.

## Rendering

src/view.js streams visible solids into a shared instanced mesh, with the camera and shadow map centered on the player. src/light.js adds local pigment variation, contact shading, warm sunlight and cool shadows. The character renders last to keep it visible behind tall buildings.

src/bay.js builds the title view separately, with the bridge, traffic, skyline, hills and boats framed from the Marin side. A reflected camera supplies the highlights on the water voxels. The game and menu use no external images or network resources.
