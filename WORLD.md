# World design

Baycrush uses metres for game physics. Positive X is east, negative Z is north and positive Y is up. The renderer draws the world relative to the player in units of the current diameter, keeping the depth buffer and shadows precise from crumbs to continents.

## Geography

The picnic and the city share a coordinate system. The park is centred on Alamo Square and the Painted Ladies face west across Steiner Street. The camera turns as the park comes into view. The city uses a hand-plotted peninsula, stepped hill elevations, diagonal Market Street and a rotated SoMa street pattern. Neighborhoods, buildings and traffic are stylized. The geography is compressed and the landmarks deliberately exaggerated so that they read as voxels.

The camera sees four overlapping scales of one journey. The Pacific Coast comes into view around 2 km, the globe around 140 km and space around 1,800 km. The street and coast surveys use identical player coordinates. San Francisco anchors the coastal projection on the globe. As the camera rises off the surface, the planetary centre moves left until it coincides with the orbital Earth. Both views run during each overlap. Steering, mass, velocity and in-flight bites carry through. A crossing resolves within 2.45 seconds even if growth stops. Shared landmarks retain missing pieces. Individual house and street cuts fall below the larger survey's resolution.

## Exploration

- Movement has no invisible fences. The player can leave the picnic, take any route through the Bay Area or keep going beyond the original orbital neighborhood.
- src/forage.js scatters small edible objects by surface type. src/hinterland.js extends the authored bay and coast with procedurally generated land, settlements and open-water scenery. Both keep only nearby geometry active and track which objects were eaten. The outlying terrain is an approximation.
- src/globe.js keeps one set of landmarks and regions around a continuous path. Longitude wraps at the date line. Crossing a pole reflects latitude and shifts longitude by 180 degrees. Collisions account for converging meridians. Terrain cuts use the same projection, so a second lap reveals the earlier damage.
- src/round.js builds spherical terrain from solid columns on a 1.5° grid with finer subdivisions near the surface. Ships, cities and mountains use local east, up and south axes. The same grid, including missing regions, turns with Earth in orbit.
- src/planet-orbit.js streams comets, moons and asteroid belts beyond the inner orbits. Distances are compressed. Earth comes back into view when edible. After Earth, src/solar.js brings in the gas giants and a voxel Sun with a granulated surface and animated coronal loops. Only swallowing the Sun ends the game.

## Simulation

- In src/world.js each entity holds one reusable model of local cuboids plus a world transform and an optional movement function. The growth threshold is the entity's size in metres. Zero-size geometry belongs to a larger object.
- Each bite adds a fraction of the object's volume to the player's mass. Diameter eases toward the cube root of the accumulated volume. Individual objects can belong to rows, blocks, neighborhoods and districts. Removing a group collects the remaining children recursively.
- Model details and tiny props drop out of the rendering budget as the camera retreats. The simulation still absorbs tiny objects in the player's path.
- src/terrain.js samples layered models into world-aligned chunks of 32 × 32 columns. Each bite removes a stepped volume of voxels from a column. The removed volume contributes mass once, at a rate determined by surface material. Water refills over time and contributes no mass.
- The ground grid starts at 5 mm and doubles in pitch with each doubling of diameter. Before merging, four neighbouring columns converge toward the larger cell's pigment, surface height and wave phase. Cuts survive outside the nearby chunk cache. Regridding retains the deepest surviving channel and discards cuts shallower than the new voxel size.
- src/voxel-model.js rasterizes nearby object models into solid, local voxel lattices. It combines adjacent cells of the same material for rendering. Distant details use simpler cuboids. Orbital bodies use a native shell of cubes.
- src/fracture.js splits eligible buildings and bridges along their footprint at half the normal pickup threshold. The nearer half breaks away first. The remaining geometry has its own collision shape and share of the volume. Cars on a surviving deck follow its new length. An overlapping block cannot silently remove the rest of a split structure.
- src/consume.js pulls the actual model toward the ring, separating its solids during the turn. The sound, squash, flash and pickup caption share a contact time. Chips bounce off exposed surfaces, splash into water or spiral toward the player. The simulation does not model building loads or underground tunnels.

## City response and music

Dogs, pedestrians and drivers each have a notice distance, a reaction time and a gradually changing level of alarm. Size, proximity and the predicted closest approach all contribute. The original routes keep running during a reaction, so pedestrians and drivers can merge back into the crowd. The city grid guides ground units, helicopters bank across the ring and ships check the water mask as they move.

| Diameter | New response |
| --- | --- |
| 3.6 m | Police cruisers and officers |
| 7 m | Police helicopter |
| 13–18 m | National Guard transports, troops, helicopters and tanks |
| 52 m | Jet formations |
| 165 m | Patrol ships in open water |
| 350 m to 120 km | Occasional harmless flares, at least 5.5 seconds apart |

Each unit occupies an ordinary food slot in the simulation. Some vehicles are exaggerated at map scale to keep them visible. Units far outside the camera can be recalled and their slots reused, with at most 42 in play. Shots, sparks, contrails and smoke have short, independent lifetimes. Hits only produce light and sound. No response state changes the player's velocity or subtracts mass.

The Web Audio score in src/sound.js follows diameter on a logarithmic scale. A D major picnic melody moves toward B minor. At 52 m, a short rest gives way to a D minor orchestral entrance. Strings, brass and choir build to a single chord timed to the Earth bite. After a long decay the beat disappears. Widely spaced fifths and isolated high notes carry the player to a quiet final chord at the Sun. Space has no responders, shots or radio. Sirens, rotors and engines respond to distance in the city. They share the effects slider with terrain and pickup sounds. Ground erosion retains its separate 0.28 gain multiplier.

## Rendering

src/view.js streams visible solids into a shared instanced mesh, with the camera and shadow map centered on the player. src/light.js adds local pigment variation, contact shading, warm sunlight and cool shadows. The character renders last to keep it visible behind tall buildings.

src/bay.js builds the title view separately, with the bridge, traffic, skyline, hills and boats framed from the Marin side. A reflected camera supplies the highlights on the water voxels. The game and menu use no external images or network resources.
