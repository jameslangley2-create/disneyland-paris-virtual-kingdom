# Storybook Fantasyland visual revision (development candidate)

The supplied Virtual Magic Kingdom Fantasyland reference defines the visual
atmosphere: irregular worn setts, planted and warm-lit storybook courtyard,
blossom trees, geometric hedges, magical twilight and ornate ride scenery.
Actual Disneyland Paris architecture and the established Virtual Kingdom
map remain authoritative. No source screenshot textures, commercial models
or music were fetched or embedded.

## Reference-informed original architecture

- Snow White: independently authored Paris entrance (twisted cream columns,
  Gothic/half-timbered upper window, projecting oriel, green-tile roofs,
  sculpted French marquee, timed Queen cameo), exact queue and ride triggers.
- Lancelot carousel: actual wide blue/ivory jousting-tent roof, curved
  seams and golden lozenges. Direction, collision and sculpted horses kept.
- La Chaumière des Sept Nains: distinctive real scenic clock tower,
  green Burgundian diamond tiles and terracotta roof, decorative fresco and
  clock, blue merchandise window and green rondels, oriented toward its
  accessible north courtyard passage. Scenery only, no duplicate retail.
- Excalibur: actual sculpted rock, bronze anvil, silver blade, golden hilt
  and plaque on the original landmark footprint. Interaction unchanged.
- Small World: authored blue half-globe dome, shaped golden wooden boat,
  original cheerful painted figures and international welcome flags echo
  its Paris arrival monument; same r3.15 collision and routes.
- Sir Mickey: separately authored real themed boutique, no placeholder
  buildings overlapping its reserved plot and entrance.

References:
[Designing Disney (Imagineer Tom Morris interview and historical façade images)](https://www.designingdisney.com/parks/disneyland-paris/disneyland-park/fantasyland/designing-fantasyland-seven-dwarfs-cottage-shop/);
[Disneyland Paris official Seven Dwarfs Cottage](https://www.disneylandparis.com/en-usd/shops/disneyland-park/la-chaumiere-des-sept-nains);
[official Excalibur and Lancelot theme](https://fans.disneylandparis.com/en/close-up-on-the-sword-in-the-stone-at-disneyland-paris/);
[Paris Small World attraction/arrival images](https://www.dlpguide.com/guidebook/disneyland-park/fantasyland/its-a-small-world/).
Supplied Snow White visual references were interpreted into original
geometry by the separate façade assignment. No protected reference audio.

## Landscape and atmosphere

The procedural stone material creates periodic irregular Voronoi setts
with original baked WebP colour/normal atlases. Original paint vectors
create leaf/blossom clusters and seamless solid crown surfaces. Sculpted
3D trunks, canopy groups, flower and hedge beds use detailed layered
silhouettes on desktop and a distinct compact solid textured crown tier.
Low raised islands are explicit collision footprints. Layered original
woodland replaces only the old court landscape belt. Other park belts,
entry/return positions and castle seam/continuous Small World path remain.

Local twilight swaps the existing original sky sphere's panorama and
outdoor sun/sky/fog colour and intensity under the existing castle-zone
transition, restoring daylight exactly on leaving. Room transfer hooks
suspend twilight for ordinary interiors; existing dark ride/castle and
Emporium lighting snapshots are not overwritten. No music-routing
changes, new soundtrack, reward or social behavior.

## Conservative compact safety

Automatic on iOS, coarse pointer, low device memory/capabilities or
safe-graphics recovery. Low-memory dynamic textures retain virtual drawing
coordinates with half-scale drawing, 224px material cap and 320px signs;
the independently verified Snow White/Sir Mickey builders use their own
<=256px safe cap. No mipmaps or normal map in compact, shared 256px stone
atlas, genuine textured 3D crown silhouettes, exact curb footprint and
hardware thin instance matrices where the engine advertises instancing.
Non-instancing geometry fallback tested. No new warm point lights or
shadow casters/receivers on compact. Typed arrays and released construction
groups reduce temporary JS memory. The tested live hotfix's optimized
portal/Imports/low-memory carousel mesh APIs are preserved.

Conservative NullEngine without hardware instancing, including exact
optimized portals/Imports, latest compact Sir Mickey and all new rear
geometry: 259984 vertices, 227638 triangles, 350 nodes, 328 meshes,
8851840 estimated texture bytes (8.44 MiB). Two complete load/unload
cycles remove all room-owned meshes, nodes, materials, textures and lights;
explicit GC heap after unload ~57/68 MiB. All geometry finite and indices
valid. Both 0.34 and 0.50 body-radius BFS reach 19 ride, seat, return and
Sir Mickey points. Actual Chromium iPhone-UA/touch rendering is a desktop
software proxy, not certification on physical iOS Safari. Final integrated
portal/ride/retail checks are separate from these allocation measurements.

Independent actual combined guest iPhone-UA Chromium app (latest live front/rear hotfix, before final smaller exterior correction) streamed the real rear at 150.73→159.25 MiB texture estimate (+8.52 MiB), 245665 rear vertices, 449 crown instances, 383 rear nodes; Sir Mickey room entry suspended twilight and exit restored it, real 220-credit purchase and duplicate block verified. Actual desktop software proxy, not physical iPhone Safari.

## Integrated guest application QA (compact)

The exact combined latest-live 97bff61d front/rear safety foundation, original
storybook models, Snow White façade, Sir Mickey retail and the compact
Snow White release hook were run in actual iPhone-UA Chromium guest UI at
390×844. Initial outdoor front scene: 150.73 MiB estimate, 2,372,362 vertices.
Real WASD castle traversal streamed 241,489 rear vertices +449 crown thin
instances, total textures 159.25 MiB (+8.52). The actual Small World corridor
walk crossed the district boundary with no second loading screen. Actual
Snow White UI preparation cancellation preserved 250 guest credits, normal
controls, the exact dusk lighting/camera and zero resident ride geometry.
A new ride was entered and tested in portrait FOV .86; active ride geometry
966,643 vertices, 191.83 MiB estimated total textures. Actual Exit restored
camera/player/dusk and discarded all ride geometry and resources, returning
to the exact 159.25 MiB rear baseline; a fresh preparation successfully
cancelled, with zero reward/inventory changes. Two complete actual forward /
reverse castle transitions restored daylight values exactly, no rear or ride
vertices and no context loss. Final front textures 150.85 MiB (+0.12 vs initial;
all geometry/nodes restored). Acknowledge desktop software WebGL is not a
physical Safari test; an iPhone hardware test remains required.

Independent actual Sir Mickey repeat-shop guest test passed two complete
purchase/exit/re-entry/exit cycles on the same compact scene. The room and its
owned merchant resources removed on each exit; rear exact baseline restored
(247 textures, 159.25 MiB, 2,613,851 total vertices, 4 lights, 2,128 meshes).
The first real 220-credit purchase was saved; duplicate purchase disabled,
wardrobe equip/save and exact product-icon slot verified. Returning through
castle discarded the entire rear and restored the outdoor front baseline.

On the exact candidate game blob `c4fc28bb954586a764b89f24872d2a4539103b93`,
opaque compact Snow White preparation also proved actual world render
counter held exactly 21 during progress 0% to 19%; Cancel restored controls,
unchanged credits and exact rear resources. This only suppresses the hidden
world draw call under the black cover, not its render-loop scheduling,
ongoing audio, social/update logic, or asynchronous builder progress.
The same guarded candidate then successfully boarded, restored portrait FOV
.86 and eight active ride lights, exited to the exact rear baseline and
return position, and entered a fresh preparation again; there were no guest
credit changes. Current UI/backend integration by the parent may add other
independent fixes; no production deployment was performed from this branch.

## Final visual A/B and isolated minor refinement

Actual desktop WebGL source scenes rendered fourteen views (matched original
before/after camera poses, architecture, globe, and two Queen cameo states).
The widened flower-lined Paris blueprint and dark twilight contrast make
substantial progress toward the supplied VMK mood while remaining less
painterly and densely lit than its fixed isometric artwork. The full desktop
rear source scene used 1,316,916 vertices versus 637,699 in the prior live
scene; mobile intentionally uses a separate geometry/texture tier.

Actual 390×844 compact WebGL A/B verified a warmer readable Snow White title
using its original texture for the emissive wash, with restrained baked
stone bounce/lantern colour and no new GPU textures or lights. A trial of
scalloped low-poly petal meshes looked worse than the original detailed
compact blossom clusters and was rejected. The retained improvement merely
smooths the shared hardware-instanced crown sphere (2→4 segments) and
moderates leaf/blossom texture tiling, preserving all existing flowers,
plant positions and the conservative no-instancing fallback. Actual compact
render passed again, with the no-instancing budget identical: 259,984
vertices, 227,638 triangles, 8,851,840 bytes (~8.44 MiB) estimated textures,
328 meshes, 350 nodes, zero added lights, and exact two-cycle resource
cleanup. Only the shared thin-instance template grows; 449 crown instances
remain unchanged. This visual-only refinement was tested in real WebGL
model previews and component/route tests, not another full guest-app cycle.

A separate camera-only obstruction test for both elevated existing Small
World wayfinder boards now shortens the exact previously occluded ray from
10 to 3.55 near the carousel. Movement still checks only the same existing
poles, with ~31k sampled collision cells unchanged. Actual controlled
comparison cleared the sign from the foreground. All 19 BFS destinations
remained reachable at body radii 0.34 and 0.50; Queen window geometry, timed
behavior, low-memory allocation and teardown tests passed. The final source
branch is deliberately separate from the integrated avatar/backend release;
merge its exact model files and three cache-tag substitutions only.
