# Original Blender-authored park assets — first library release

Virtual Kingdom 0.4 uses original geometry authored specifically for the game.
The standalone GLB files are normal glTF 2.0 assets with separate material
meshes, baked vertex positions and normals, so they can be inspected or edited
in Blender and reused in future scenes. No downloaded game models, photographs
or texture packs are embedded. Source: `author_assets.py` and `author_station.py` (Blender 4.3+). Open [the asset preview](asset-preview.html) to orbit and inspect the four meshes.

| Asset | Actual game use | Triangles | Design details |
|---|---|---:|---|
| Town Square bandstand | Replacement for the existing gazebo | 39,828 | Octagonal plinth, wooden stage, turned/fluted columns, open carved railings and filigree, layered green shingle roof, clerestory and gilded finial |
| Victorian lantern | Existing Main Street, Town Square and Central Plaza lights | 4,248 each | Cast-metal pedestal, lathed collars, basket brackets, six pane lantern, roof seams and finial |
| Victorian bench | Existing two accessible Central Plaza benches | 5,360 each | Bevelled timber, brass bolts, curved forged frames and decorative open scrollwork |
| Main Street Station | Entrance and Town Square sides | 64,986 | Three open portals, cream relief stone, stained-glass rosettes, carved green ironwork, separate rear clock tower |

The new models load in the background while the original models remain visible.
After decoding and validating each GLB, the renderer atomically exchanges
that entire fixture type, grouping instances by finish. A network or asset
failure leaves the previous scenery intact. The game does not use a second
3D loader, increase the park footprint, or change terrain collision; the bench
seat surface remains exactly 0.8 game metres.

## Reference approach

- [Disneyland Paris Imagineering: Eddie Sotto and the origins of Main Street](https://fans.disneylandparis.com/en/eddie-sotto-the-origins-of-main-street-u-s-a/):
  Paris-specific Victorian period props and stronger colours.
- [Disneyland Paris Town Square photographs](https://photosmagiques.com/gallery/disneyland-park/main-street-usa/town-square/):
  white open-sided bandstand with green roof and fine ornament.
- [Disneyland Paris official Main Street overview](https://www.disneylandparis.com/en-gb/destinations/disneyland-park/main-street-usa):
  turn-of-the-century American town and actual attraction layout.
- [Designing Disney: Victoria's Home Style Restaurant](https://www.designingdisney.com/parks/disneyland-paris/disneyland-park/main-street-usa/designing-main-street-usa-victorias-home-style-restaurant/):
  the period gas lamps and the history they convey.

These are original interpretations at the game's compressed dimensions, not
photogrammetric or survey-accurate replicas. Preserve the VMK-inspired social
and shopping mechanics and existing mobile-friendly camera.

## Main Street Station and Station Plaza

The second authored pass takes its cues from the real [Disneyland Paris Main Street Station](https://www.disneylandparis.com/fr-fr/attractions/parc-disneyland/disneyland-railroad-main-street-station), the [Imagineering railroad history](https://fans.disneylandparis.com/en/happy-train-part-3/), the [three-portal station architecture](https://www.designingdisney.com/parks/disneyland-paris/disneyland-park/main-street-usa/designing-main-street-usa-main-street-station/), and the [open Station Plaza and its paving](https://www.disneyphile.fr/station-plaza-sest-refaite-une-beaute-a-disneyland-paris/).

The original GLB has a distinct lower entrance-side gable and higher Town Square clock tower, vintage ironwork, gilding, and original geometric stained glass. Admissions now sit 13.95 game units from the station face rather than 9.75, with a 10.15-unit open-air courtyard and side planting islands. All three portals remain walkable. The elevated railway and static locomotive follow the station's new position; railroad rides are not implemented in this pass.
