# Main Street Station — elevated railway development landmark

Disneyland Paris officially describes the Disneyland Railroad as an authentic steam train tour of the park. The Main Street platform is elevated and overlooks Town Square; the actual station's train passes between its central clock tower and the main building. The current compressed game model has a solid upper station shell, so this first scenery pass represents the track on its Town Square-facing side rather than pretending the internal platform is walkable.

Original geometry provides an elevated steel track deck, cast-iron cantilever braces aligned with the current masonry piers, visible wooden sleepers, two steel rails, period lanterns and a non-operating 4-4-0-inspired locomotive and tender. No actual train artwork, textures, recordings or photographs are shipped. The train is offset along +x to keep the station name and central portal visible. Bilingual-inspired period signage explicitly marks the platform as closed and a future attraction. No train boarding, invented ticket charges, movement or access to unsafe raised track is exposed. Future work can replace the decorative track ends with a continuous alignment around the park, open the station upper level and implement safe stairs/boarding once locomotion supports height.

Sources: [Disneyland Paris official attraction](https://www.disneylandparis.com/en-int/attractions/disneyland-park/disneyland-railroad), [Fans Corner official railway history](https://fans.disneylandparis.com/en/happy-train-part-3/), [Designing Disney station architecture](https://www.designingdisney.com/parks/disneyland-paris/disneyland-park/main-street-usa/designing-main-street-usa-main-street-station/).

## Integrate

`import {buildRailwayDetail} from './models/admission/railway-detail.js?v=1';`

Call `buildRailwayDetail(scene,shadows)` after existing `buildAdmission(scene,shadows)`. The module's root `main-street-railway-detail` has metadata `operational:false`, `highTrack:true`, `staticTrain:true`. It does not alter world collision or interaction state. No new objects have vertices beneath 3.50 units except pier-mounted plaques, which remain inside the existing pier collision bounds. It is built in 17 merged material batches plus four sign planes, with 21,803 vertices / 17,248 triangles. Run `VKBABYLON=/path/to/babylon.js node tests/railway-detail.mjs` for actual Babylon NullEngine geometry verification and the three existing portal routes. Real integrated game/camera navigation is a separate QA task.
