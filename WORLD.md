# World design

Baycrush uses metres for game physics. Positive X is east, negative Z is north and positive Y is up. The renderer draws the world relative to the player in units of the current diameter, keeping the depth buffer and shadows precise from crumbs to continents.

## Geography

The picnic and the city share a coordinate system. The park is centred on Alamo Square and the Painted Ladies face west across Steiner Street. The camera turns as the park comes into view. The city uses a hand-plotted peninsula, stepped hill elevations, diagonal Market Street and a rotated SoMa street pattern. Neighborhoods, buildings and traffic are stylized. The geography is compressed and the landmarks deliberately exaggerated so that they read as voxels.

The blanket, city, South Bay and Pacific Coast share one running simulation. Crossing 2.5 km in diameter keeps the same terrain, moving actors, bridges, floodwater and damage history. A regional land mask leaves the entire thickness of the San Francisco peninsula to the local street grid, so a second map cannot fill in a missing block.

Starting at 56 km, the renderer samples the coast on curved columns and gradually brings out the globe's terrain and colours. Sixteen western sites share their original models, pickup sizes and destruction state across the bend. Both maps use the same steering scale as longitude lines converge. Once pickups transfer to the globe, the transition finishes within 4.5 seconds even over empty water. Fine street cuts eventually fall below the resolution of the grid. On leaving Earth, the centre of the globe swings left into the orbital view and the camera carries the last surface orientation into space.

### Models and reference points

The game fits each downtown site to a city block, enlarges the distant campuses so they read during the drive down the Peninsula, and compresses the distance between cities. Positions follow the relative street and shoreline layout. Some coastal cities move inland to the nearest dry voxel on the 1.5° world grid. All the buildings, terrain and vegetation are generated locally.

- **San Francisco.** `src/sf-offices.js` covers 11 sites. Architectural references include the taper of [Salesforce Tower](https://www.hines.com/properties/salesforce-tower-san-francisco), the brick exterior of [888 Brannan](https://www.gensler.com/projects/888-brannan-street), the [linked Third Street buildings](https://www.shoparc.com/projects/uber-hq/) at [OpenAI's Mission Bay address](https://openai.com/policies/japan-commerce-disclosure/) and the [Uber buildings near Chase Center](https://www.dpr.com/projects/uber-mission-bay).
- **Peninsula and South Bay.** `src/south-bay.js` places 13 sites among suburban blocks, bridges and the [South Bay salt ponds](https://www.southbayrestoration.org/sites/default/files/2024-07/sbsprp_side2.pdf#page=1). The models pick out the wooded ring of [Apple Park](https://www.apple.com/newsroom/2017/02/apple-park-opens-to-employees-in-april.html), the folded solar roofs at [Google Bay View](https://blog.google/company-news/inside-google/life-at-google/bay-view-campus-grand-opening/), the roof garden at [Meta in Menlo Park](https://about.fb.com/news/2018/09/expanding-our-home-in-menlo-park/), [NVIDIA's triangular buildings](https://www.gensler.com/projects/nvidia) and [Adobe's Founders Tower](https://www.gensler.com/projects/adobe-founders-tower).
- **Beyond the Bay.** `src/destinations.js` builds nine western landmarks and 38 city models. The western sites include [Yosemite Valley's granite formations](https://www.nps.gov/yose/planyourvisit/formations.htm), [Emerald Bay on Lake Tahoe](https://parks.ca.gov/?page_id=1159) and [Badwater Basin](https://www.nps.gov/places/badwater-basin.htm). The globe combines city-specific landmarks with shared building types and regional street patterns.

## Exploration

- Movement has no invisible fences. The player can leave the picnic, take any route through the Bay Area or keep going beyond the original orbital neighborhood.
- src/forage.js scatters small edible objects by surface type. src/hinterland.js extends the authored bay and coast with procedurally generated land, settlements and open-water scenery. Both keep only nearby geometry active and track which objects were eaten. The outlying terrain is an approximation.
- src/globe.js moves along great circles and carries the camera's right and forward axes along the surface. Crossing a pole or the date line keeps the controls aligned with the screen. Collisions use chord length to account for converging meridians. Terrain cuts wrap with the grid, so a second lap reveals the earlier damage.
- src/round.js builds spherical terrain from solid columns on a 1.5° grid with finer subdivisions near the surface. Ships, cities and mountains use local east, up and south axes. The same grid, including missing regions, turns with Earth in orbit.
- src/planet-orbit.js streams comets, moons and asteroid belts beyond the inner orbits. Distances are compressed. Earth comes back into view when edible. After Earth, src/solar.js brings in the gas giants and a voxel Sun with a granulated surface and animated coronal loops. Only swallowing the Sun ends the game.

## Simulation

- In src/world.js each entity holds one reusable model of local cuboids plus a world transform and an optional movement function. The growth threshold is the entity's size in metres. Zero-size geometry belongs to a larger object.
- Each bite adds a fraction of the object's volume to the player's mass. Diameter eases toward the cube root of the accumulated volume. Individual objects can belong to rows, blocks, neighborhoods and districts. Removing a group collects the remaining children recursively.
- Model details and tiny props drop out of the rendering budget as the camera retreats. The simulation still absorbs tiny objects in the player's path.
- src/terrain.js samples layered models into world-aligned chunks of 32 × 32 columns. Each bite removes a stepped volume of voxels from a column. The removed volume contributes mass once, at a rate determined by surface material. Water refills over time and contributes no mass.
- src/tide.js tracks openings below sea level. An inlet sends a wave along connected cells, raising water to the common sea level. A low crest and foam follow the moving edge. Inland pits wait for a breach. At continental scale a flood spreads across missing land cells from the nearest sea, including across the date line.
- The ground grid starts at 5 mm and doubles in pitch with each doubling of diameter. Before merging, four neighbouring columns converge toward the larger cell's pigment, surface height and wave phase. Cuts survive outside the nearby chunk cache. Regridding retains the deepest surviving channel and discards cuts shallower than the new voxel size.
- src/voxel-model.js rasterizes nearby object models into solid, local voxel lattices. It combines adjacent cells of the same material for rendering. Distant details use simpler cuboids. Orbital bodies use a native shell of cubes.
- src/fracture.js splits eligible buildings and bridges along their footprint at half the normal pickup threshold. The nearer half breaks away first. The remaining geometry has its own collision shape and share of the volume. Cars on a surviving deck follow its new length. An overlapping block cannot silently remove the rest of a split structure.
- src/consume.js pulls the actual model toward the ring, separating its solids during the turn. The sound, squash, flash and pickup caption share a contact time. Chips bounce off exposed surfaces, splash into water or spiral toward the player. The simulation does not model building loads or underground tunnels.

## City response and music

Pigeons can notice a close approach at about 5 cm. They turn, flap away and settle, and can be swallowed in flight. Dogs, pedestrians and drivers each have a notice distance, a reaction time and a gradually changing level of alarm. Size, proximity and the predicted closest approach all contribute. The original routes keep running during a reaction, so pedestrians and drivers can merge back into the crowd. The city grid guides ground units, helicopters bank across the ring and ships check the water mask as they move.

| Diameter | New response |
| --- | --- |
| 3.6 m | Police cruisers and officers |
| 7 m | Police helicopter |
| 13–18 m | National Guard transports, troops, helicopters and tanks |
| 52 m | Occasional solo jet passes |
| 165 m | Patrol ships in open water |
| 350 m to 120 km | Occasional harmless flares, at least 5.5 seconds apart |

Each unit occupies an ordinary food slot in the simulation. Some vehicles are exaggerated at map scale to keep them visible. Units far outside the camera can be recalled and their slots reused, with at most 42 in play. Shots, sparks, contrails and smoke have short, independent lifetimes. Hits only produce light and sound. No response state changes the player's velocity or subtracts mass.

The Web Audio score in `src/sound.js` follows diameter on a logarithmic scale. A D major picnic melody moves toward B minor. At 52 m, a short rest gives way to a D minor orchestral entrance. The heartbeat starts at 82 BPM. The opening melody moves into low brass, and a cable-car bell sounds twice in the distance. Bow strokes and rising voices build toward 122 BPM. `src/orchestra.js` uses separate stereo voices, formants, vibrato and filtered noise. Large pickups have a low impact tuned to the harmony. Sirens, rotors and engines share the effects slider with terrain and pickup sounds. Ground erosion retains its separate 0.28 gain multiplier.

### Leaving gravity

At 1,628 km the simulation and the score follow a single 5.4-second sequence in `src/liftoff.js`. Real time drives the camera and the cue. Movement, orbital bodies, bites, trails and growth slow together to 4.5% speed. Steering still responds to input in real time. Even a very large last bite leaves room for the whole sequence. The game carries excess mass into orbit.

The last heartbeat stretches out. A brief silence ends 3.12 seconds into the sequence, when the camera pulls back and a choir and organ enter at 57 BPM. The Earth, its wounds and the incoming satellites share a depth buffer. Pausing stops the sequence and cancels outstanding beats. Resuming schedules only the remaining cues.

The heartbeat builds again as Earth comes within reach. The final D minor chord lands on the Earth bite. After a long decay the beat disappears. Widely spaced fifths and isolated high notes carry the player to a quiet final chord at the Sun. Space has no responders, shots or radio.

## Rendering

src/view.js streams visible solids into a shared instanced mesh, with the camera and shadow map centered on the player. src/light.js adds local pigment variation, contact shading, warm sunlight and cool shadows. The character renders last to keep it visible behind tall buildings.

src/bay.js builds the title view separately, with the bridge, traffic, skyline, hills and boats framed from the Marin side. A reflected camera supplies the highlights on the water voxels. The game and menu use no external images or network resources.
