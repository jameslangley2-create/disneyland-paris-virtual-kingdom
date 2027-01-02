import {FIREWORKS_MAGIC_PIN_ID} from "./models/pins/fireworks-magic.js?v=magic-authentic1";
import {createFireworksMagicDirector,applyFireworksMagicPose} from "./models/magic/fireworks-magic.js?v=magic1";
import {renderMagicSection,updateMagicCooldown} from "./ui/lanyard-magic.js?v=magic1";
import {createApproachStream,createArrivalStream,approachProfile} from "./models/graphics/approach-stream.js?v=vista60";
import {createShopGreeting} from "./ui/shop-greeting.js?v=1";
import {fullscreenOnEntry} from "./ui/portal/fullscreen.js?v=compact1";
import {disneyVillageOpen,buildVillageClosure,buildAdventureWorldClosure} from "./models/disney-village/closure.js?v=teasers1";
import {buildMagicalShuttle,buildShuttleArrivalStation,createShuttleArrival,shuttleBlocks,shuttleStationBlocks,shuttleRouteClear,shuttleCameraRadius} from "./models/esplanade/magical-shuttle.js?v=shuttle003-sweep1";
import {entryStage,showEntryLoading,hideEntryLoading} from "./ui/portal/entry-loading.js?v=entry-click1";
import {consumeEntrySession} from "./ui/portal/entry-session.js?v=entry-click1";
import {beginVirtualTexture,isLowMemoryScene} from "./models/graphics/low-memory-textures.js?v=1";
import {buildSmallWorldDistrict} from "./models/small-world/builder.js?v=garden-rail-combined1";
import {createSmallWorldRide,SMALL_WORLD_DURATION} from "./models/small-world/ride.js?v=sw7hero";
import {nearSmallWorldBoarding} from "./models/small-world/layout.js?v=station-immersion1";
import {createFantasylandTwilight} from "./models/fantasyland/twilight.js?v=storybook-safe2";
import {smallWorldBounds,smallWorldConnection,smallWorldFacade,smallWorldWater,smallWorldGlobe,smallWorldBeds,smallWorldBoarding,smallWorldExit} from "./models/small-world/layout.js?v=station-immersion1";
import {buildImportsExterior} from "./models/small-world-imports/exterior.js?v=royal-gardens-0054";
import {buildImportsRoom} from "./models/small-world-imports/room.js?v=1";
import {importsRoom,importsSpawn,importsReturn,nearImportsEntry,nearImportsExit,importsAttendant,importsBlocks,drawImportsMap,importsExterior} from "./models/small-world-imports/layout.js?v=1";
import {captureFrontScenery,createFantasylandStreaming} from "./models/fantasyland/zone-runtime.js?v=railroad1";
import {buildFantasylandPortalPreview,buildMainStreetPortalPreview} from "./models/fantasyland/portal-preview.js?v=castleviews1";
import {loadShopRoom,unloadShopRoom,isolateShopMeshes,shopRenderScale} from "./models/shops/room-runtime.js?v=staged2";
import {createCaseysChallenge} from "./models/caseys/challenge.js?v=1";
import {planCaseysWalk,stepCaseysWalk,clearCaseysSegment,caseysTerraceRoutes} from "./models/caseys/challenge-walk.js?v=1";
import {anniversaryDialogue} from "./models/pins/anniversary.js?v=1";
import {mountPortal} from "./ui/portal/portal.js?v=build0068";
import {createJungleCruise} from "./models/jungle-cruise/game.js?v=treasure-hunt1";
import {buildJunglePortal,buildJungleDockRoom} from "./models/jungle-cruise/dock.js?v=build0070";
import {nearDock,dockReturn,jungleDockRoom,jungleDockSpawn,jungleDockExit,jungleRoomBlocks,jungleDockCameraRadius,nearJungleDockExit,nearJungleBoarding,drawJungleDockMap} from "./models/jungle-cruise/dock-layout.js?v=roof-portals1";
import {buildStationPlaza} from "./models/admission/station-plaza.js?v=arrival2";
import {arrivalCameraZone,arrivalCameraRadius,arrivalCameraProfile,arrivalCameraFramingLimit,easeArrivalBoom} from "./models/admission/arrival-camera.js?v=station-immersion2";
import {prepareBespokeAssets} from "./models/bespoke/assets.js?v=station3";
import {buildDisneyCoRoom} from "./models/disney-co/room.js?v=1";
import {disneyCoRoom,disneyCoSpawn,disneyCoReturn,nearDisneyCoEntry,nearDisneyCoExit,disneyCoKeeper,disneyCoBlocks,drawDisneyCoMap} from "./models/disney-co/layout.js?v=1";
import {buildSirMickeysExterior} from "./models/sir-mickeys/exterior.js?v=royal-gardens-0054";
import {buildSirMickeysRoom} from "./models/sir-mickeys/room.js?v=boutique-paris-0050";
import {sirMickeysRoom,sirMickeysSpawn,sirMickeysReturn,nearSirMickeysEntry,nearSirMickeysExit,sirMickeysAttendant,sirMickeysBlocks,drawSirMickeysMap,sirMickeysExterior} from "./models/sir-mickeys/layout.js?v=boutique-paris-0050";
import {isFantasyTallHat} from "./models/sir-mickeys/catalogue.js?v=outfit-knight-0049";
import {buildTrackedSirMickeysGuide,releaseTrackedSirMickeysGuide} from "./models/sir-mickeys/guide-lifecycle.js?v=outfit-knight-0049";
import {buildZoneTrackedGuide,releaseZoneTrackedGuides} from "./models/park-guides/zone-lifecycle.js?v=staged2";
import {buildMotorsRoom} from "./models/motors/room.js?v=vintage-display1";
import {motorsRoom,motorsSpawn,motorsReturn,nearMotorsEntry,nearMotorsExit,motorsAttendant,motorsBlocks,drawMotorsMap} from "./models/motors/layout.js?v=motors1";
import {buildCandyPalace} from "./models/candy-palace/room.js?v=price50";
import {candyRoom,candySpawn,candyReturn,nearCandyEntry,nearCandyExit,candyAttendant,candyBlocks,drawCandyMap} from "./models/candy-palace/layout.js?v=1";
import {buildCastleGroundFloor} from "./models/castle/ground-floor.js?v=dragon-grotto1";
import {castleHall,dragonWestPath,dragonWestEntry,dragonWestReturn,castleRearReturn,nearDragonWestEntry,onDragonWestPath,westPathCameraRadius} from "./models/castle/ground-layout.js?v=hall1";
import {buildCastleGallery,buildDragonCavern} from "./models/castle/interior.js?v=roof-portals1";
import {buildCastleBoutique} from "./models/castle-boutique/room.js?v=1";
import {buildBoutiqueEntrance} from "./models/castle-boutique/entrance.js?v=shopfront1";
import {boutiqueRoom,boutiqueSpawn,boutiqueReturn,nearBoutiqueEntry,nearBoutiqueExit,boutiqueKeeper,boutiqueBlocks,drawBoutiqueMap,nearFireworksStair,atFireworksDoor,fireworksGalleryReturn,nearCastleUpstairs,castleUpstairsReturn} from "./models/castle-boutique/layout.js?v=hall1";
import {replayScore,FIREWORKS_DURATION} from "./models/fireworks/rules.js?v=legacy";
import {createCastleFireworksV4} from "./models/fireworks/fireworks-v7.js?v=build0068";
import {SHOW_WALL_DURATION} from "./models/fireworks/timeline-v4.js?v=vmk6slim";
import {normalizeProgress,completeProgress} from "./models/fireworks/progression.js?v=piratestreasure1";
import {castleGalleryRoom,castleGallerySpawn,nearCastleGalleryRearExit,dragonCavernRoom,dragonCavernSpawn,castleGalleryBlocks,castleGalleryFloorY,dragonCavernBlocks,castleGalleryCameraRadius,dragonCavernCameraRadius,drawCastleGalleryMap,drawDragonCavernMap} from "./models/castle/interior-layout.js?v=roof-portals1";
import {nearbyCastleStory} from "./models/castle/gallery-stories.js?v=1";
import {castleExteriorReturn,castleTourAction} from "./models/castle/tour-navigation.js?v=hall1";
import {parkMapBounds,parkMapProjection,mapZoneName,mapHeadingVector} from "./models/park-map.js?v=castle-north1";
import {grantCharacterMaster,characterMasterJournal} from "./models/character-master/quest.js?v=1";
import {clothing,kits,owned,equip,buyClothing,slots} from "./wardrobe.js?v=outfit-knight-0049";
import {parkBoundaryBlocks,buildParkBoundaryFences} from "./models/main-street/park-boundary.js?v=castle-garden-rail-0055";
import {buildParisCastle} from "./models/castle/castle.js?v=dragon-grotto1";
import {buildFantasylandForecourt} from "./models/fantasyland/forecourt.js?v=garden-rail-combined1";
import {buildPiratesTreasureRoom,buildPiratesPortal} from "./models/pirates-treasure/room.js?v=roof-portals1";
import {piratesRoom,piratesSpawn,piratesExit,piratesReturn,piratesChests,nearPiratesPortal,nearPiratesExit,piratesRoomBlocks,nearestPiratesChest,piratesCameraRadius,drawPiratesMap} from "./models/pirates-treasure/layout.js?v=roof-portals1";
import {createPiratesTreasureUI} from "./ui/pirates-treasure.js?v=two-chests1";
import {pirateHatThumb} from "./models/guest/pirate-treasure-hat-art.js?v=1";
import {fantasylandBounds,snowWhiteBuilding,snowWhiteEntrance,snowWhiteReturn,nearSnowWhiteEntrance,fantasylandBlocks,fantasylandCameraRadius,castlePassageCameraRadius,fantasylandBuildings,fantasylandBeds,fantasylandGardenBeds,fantasylandBenches,fantasylandCarousel} from "./models/fantasyland/layout.js?v=garden-rail-combined1";
import {createSnowWhiteRideAsync} from "./models/snow-white/ride.js?v=overnight5";
import {castleFutureApproaches,castleFutureApproachContains,castleFutureApproachBounds,castleFutureApproachCameraRadius} from "./models/castle/future-approaches.js?v=castle-north1";
import {buildCastlePlaza} from "./models/castle/plaza.js?v=castle-north1";
import {castleApproachBlocks,castlePlazaBeds,castlePlazaBenches,castleBridge} from "./models/castle/plaza-layout.js?v=castle-garden-rail-0055";
import {buildLandscapeGround,buildLandscapeBelts,landscapeCameraRadius} from "./models/park-landscape/landscape.js?v=castle-north1";
import {buildPerimeter,atBoundary} from "./perimeter.js?v=teasers1";
import {villageStreet,villageBuildings,villageBenches,villageBlocks,villageCameraRadius} from "./models/disney-village/layout.js?v=2";
import { resortBackdrop } from "./resort.js?v=teasers1";
import { lanterns } from "./daylight.js?v=2";
import { daylightSky } from "./park-sky.js?v=1";
import { buildGardens } from "./gardens.js?v=newsrear1";
import {hubBenches,promenadeBenches,gardenFootprints,gardenFixtures,promenadeBoxes,promenadeCircles,promenadeLampLayout,boxBlocks,circleBlocks,nearestSeat,seatPosition,standPosition,worldPoint,parkNewsBoard,parkNewsBoardBlocks,parkNewsBoardInRange,parkNewsBoardCameraRadius} from "./park-collision.js?v=newsrear1";
import {buildFantasiaGardens} from "./models/fantasia-gardens/gardens.js?v=staged2";
import {pond,floral,hotelApron,gardenApproachPaths,sideGalleryPaths,sideBeds,parterres,streamGardens,viewGazebos,hotel,admissionPosts,admissionLanes,gateLeafBlocks,station,stationBlocks,stationPlaza,stationPlazaEdge,stationPlazaPlanters,stationPlazaBlocks,gardenBlocks,admissionBlocks,atAdmission,gardenCameraRadius} from "./models/fantasia-gardens/layout.js?v=arrival2";
import {buildAdmission} from "./models/admission/admission.js?v=arrival2";
import {planAdmissionApproach,createPassScan,scanDuration,accessibleScanDuration} from "./models/admission/pass-scan.js?v=1";
import {buildRailwayDetail} from "./models/admission/railway-detail.js?v=station-immersion1";
import {activeRailroadStation,nearRailroadStation,railroadPavilionBlocks,railroadCameraRadius} from "./models/railroad/routes.js?v=station-immersion1";
import {railroadStationBlocks,railroadStepBlocked,railroadFloorY,railroadPlatformLevel,railroadCameraActive,platformStation} from "./models/railroad/station-layout.js?v=station-immersion1";
import {createRailroadJourney} from "./models/railroad/journey.js?v=station-immersion1";
import {createRailroadRide} from "./models/railroad/ride-scene.js?v=station-immersion1";
import {buildFantasylandRailroadStation} from "./models/railroad/stations.js?v=station-immersion1";
import {createRailroadUI} from "./ui/railroad.js?v=station-immersion1";
import {createFrontStaticLifecycle} from "./models/railroad/front-static-runtime.js?v=castle-stream2";
import {prepareOpenShopfrontShared} from "./models/shopfront/display.js?v=motors1";
import {buildTownSquare} from "./models/town-square/town-square.js?v=station-immersion2";
import {buildTownSquareStreetscape,prepareTownSquareStreetscapeShared,townSquareStreetscapeBlocks,storybookStore,transportationCompany} from "./models/town-square/streetscape.js?v=railroad-shared1";
import {buildStorybookRoom} from "./models/storybook/room.js?v=2";
import {storyRoom,storySpawn,storyBookseller,storyBlocks,storyCameraRadius,drawStoryMap} from "./models/storybook/layout.js?v=price50";
import {storybookPin,purchaseStorybookPin} from "./models/storybook/attendant.js?v=price50";
import {buildEmporiumRoom} from "./models/emporium/room.js?v=vmk2";
import {emporiumRoom,emporiumEntry,emporiumSpawn,nearEmporiumEntry,emporiumBlocks,emporiumCameraRadius,drawEmporiumMap,esmeralda,emporiumKeeper} from "./models/emporium/layout.js?v=vmk2";
import {SHOP_FOLLOW,enterShopFollow,updateShopFollow,leaveShopFollow} from "./models/shop-camera/follow.js?v=iphone-shop1";
import {fortunePin,claimGuestFortune,fortuneCopy} from "./models/emporium/fortune.js?v=economy1";
import {claimGuestDragonVisit,dragonPin} from "./models/castle/dragon-visit.js?v=1";

const nearStoryEntry=(x,z)=>Math.abs(x-storybookStore.entry.x)<1.7&&Math.abs(z-storybookStore.entry.z)<1.9;
import {townSquare,bandstand,flagGarden,cityHall,hallApproach,townSquareBlocks} from "./models/town-square/layout.js?v=station-immersion2";
import {buildHotel,prepareHotel} from "./models/fantasia-hotel/hotel.js?v=arrival-hotel-0051";
import {buildHotelLobby,buildLobbyEntrance} from "./models/hotel-lobby/lobby.js?v=staged2";
import {room as lobbyRoom,roomSpawn,lobbyReturn,lobbyEntry,lobbyBlocks,lobbyEntryBlocks,nearLobbyEntry,nearLobbyExit,indoorCameraRadius,drawLobbyMap} from "./models/hotel-lobby/layout.js?v=map2";
import { finishEsplanade } from "./esplanade-materials.js?v=newsrear1";
import {getLanyardVisible,setLanyardVisible} from "./models/guest/rigged/actor.js?v=1";
import {createExplorer,prepareClassic} from "./avatar.js?v=welcome0067";
import {parkNews,recentParkNews,phoebeReleaseDialogue} from "./models/esplanade/park-news.js?v=build0074";
import {pavilionClock,newsPoster,standards} from "./models/esplanade/details.js?v=build0074";
import {amongFlowers} from "./models/esplanade/court.js";
import {buildAdvertisingBoards,advertisingBlocks,advertisingCameraRadius} from "./models/esplanade/advertising.js?v=roof-portals1";
import {buildFountain,fountainRadius} from "./models/esplanade/fontaine.js?v=arrival-hotel-0051";
import {buildPinCart,cart} from "./models/pin-cart/cart.js?v=arrival-hotel-0051";
import {buildParkGuides,updateParkGuides} from "./models/park-guides/guides.js?v=station-immersion1";
import {phoebeCartoonLook,applyCartoonPhoebe} from "./models/park-guides/cartoon-wardrobe.js?v=vintage1";
import {createPhoebeWand} from "./models/park-guides/phoebe-wand.js?v=2";
import {makeDetailTextures} from "./models/main-street/surface-detail.js?v=1";
import {street,buildMainStreetGround,streetGroundBlocks} from "./models/main-street/street-ground.js?v=emporium1";
import {mainStreetBuildings,mainStreetFacadeBlocks} from "./models/main-street/facade-layout.js?v=1";
import {buildMainStreetFacades} from "./models/main-street/facades.js?v=caseyssign2";
import {buildMainStreetArcades} from "./models/main-street/arcades.js?v=discovery-marquees1";
import {arcadeBlocks,arcadeAt,arcadeMap,arcadeCameraRadius,arcadeBackstage,arcadeSafeReturn,arcadeEdgeCameraRadius} from "./models/main-street/arcade-layout.js?v=arcade-edge-0054";
import {hotelPin,hotelReceptionist,purchaseHotelPin} from "./models/hotel-lobby/reception.js?v=1";
import {buildCaseysRoom} from "./models/caseys/room.js?v=photoref1";
import {buildCaseysTerrace} from "./models/caseys/terrace.js?v=caseyshero1";
import {terraceBounds,terraceTables,terraceSeats,terraceBlocks,peerAtTerraceSeat,terraceSeatLoser} from "./models/caseys/terrace-layout.js?v=caseystatue1";
import {caseysRoom,caseysSpawn,caseysReturn,caseysExitGoals,caseysWalkBounds,nearCaseysEntry,nearCaseysExit,facingCaseysExit,caseysBlocks,caseysCameraRadius,drawCaseysMap} from "./models/caseys/layout.js?v=photoref1";
import {renderCaseysMenu,purchaseGuestHotDog,createCaseysEating} from "./models/caseys/food.js?v=pinbook1";
import {caseysPin,caseysAttendant,purchaseCaseysPin} from "./models/caseys/attendant.js?v=caseysfood1";
import {createWorldMusic,inMusicArea} from "./audio/room-music.js?v=station-immersion1";
import {onlineConfig} from "./online/config.js?v=social-profile1";
import {createAccountController} from "./online/account.js?v=build0074";
import {chooseJungleSafariRoute} from "./models/jungle-cruise-skipper-v4/routing.js?v=build0074";
import {settleRideReceipt} from "./online/ride-reward-client.js?v=1";
import {localGuestPreviewAllowed,canEnterPark,entryGateView} from "./online/entry-gate.js?v=1";
import {createSocialPresence,socialZone} from "./online/social-presence.js?v=welcome0067";
import {buildHiddenMickeyMarkers} from "./models/hidden-mickey/markers.js?v=2";
import {createHiddenMickeyPractice} from "./models/hidden-mickey/protocol.js?v=2";
import {createHiddenMickeyCamera} from "./ui/hidden-mickey-camera.js?v=2";
import {roomForWorld,socialGroundY} from "./online/social-rooms.js?v=station-immersion1";
import {createPeerAvatar,normalizePeerAppearance} from "./online/peer-avatar.js?v=welcome0067";
import {createFireworksPortraitCache} from "./models/fireworks/portrait-cache-v6.js?v=remixed-0036";
import {roomLabel,travelRule,freeMeetingPoint} from "./online/friend-travel.js?v=1";
import {createSocialUI} from "./online/social-ui.js?v=welcome0067";
import {fetchPublicCharacter} from "./online/public-profile.js?v=welcome0067";
import {openLookEditor} from "./ui/look-editor.js?v=magic-authentic1";
import {createCharacterProfile} from "./ui/character-profile.js?v=welcome0067";
import {createParkQuestPanel} from "./ui/park-quest.js?v=welcome0067";
import {FACE_PRESET_IDS,FACE_PRESET_LABELS,normalizeFacePreset} from "./models/guest/face-presets.js?v=1";
import {createFacePresetPicker} from "./ui/face-preset-picker.js?v=1";
import {renderShopCatalogue} from "./ui/emporium-shop.js?v=outfit-knight-0049";
import {catalogueFor,shopForGuide,outdoorShopPoints,defaultShopTab} from "./ui/shop-catalogue.js?v=outfit-knight-0049";
import {activePinIds,isRetiredPin} from "./models/pins/buyable-collection.js?v=pin-retirement1";
import {pinById,pinArtwork} from "./models/pins/catalogue.js?v=welcome0067";
import {createLanyardEditor} from "./ui/lanyard-editor.js?v=welcome0067";
import {normalizeLanyard,tradeOfferPin} from "./models/pins/lanyard-selection.js?v=welcome0067";
import {createPinbook} from "./ui/pinbook.js?v=welcome0067";
import {normalizeProfile,applyAccountEconomy,createOperationQueue} from "./online/progress.js?v=welcome0067";
import {createMeetGreets,greetingIds} from "./models/meet-greets/meet-greets.js?v=neckseams1";
import {meetHandlers,meetQueues} from "./models/meet-greets/queues.js?v=parismeets1";
import {gazebo as meetGazebo} from "./models/meet-greets/encounter-layout.js?v=parismeets1";
import {guideLayout,guideBlocks,nearestGuide,guideDirections,guideInRange} from "./models/park-guides/layout.js?v=station-immersion1";

import {facingRoomExit,roomExitPose} from "./models/shops/exit-prompt.js?v=door1";
const newShopDefinitions={
  disneyCo:{name:"Disney & Co.",nearEntry:nearDisneyCoEntry,nearExit:nearDisneyCoExit,spawn:disneyCoSpawn,returnPoint:disneyCoReturn,blocks:disneyCoBlocks,map:drawDisneyCoMap,rootName:"disney-co-room",build:buildDisneyCoRoom},
  candy:{name:"Boardwalk Candy Palace",nearEntry:nearCandyEntry,nearExit:nearCandyExit,spawn:candySpawn,returnPoint:candyReturn,blocks:candyBlocks,map:drawCandyMap,rootName:"boardwalk-candy-room",build:buildCandyPalace},
  motors:{name:"Main Street Motors",nearEntry:nearMotorsEntry,nearExit:nearMotorsExit,spawn:motorsSpawn,returnPoint:motorsReturn,blocks:motorsBlocks,map:drawMotorsMap,rootName:"main-street-motors-room",build:buildMotorsRoom},
  sirMickeys:{name:"Sir Mickey’s Boutique",nearEntry:nearSirMickeysEntry,nearExit:nearSirMickeysExit,spawn:sirMickeysSpawn,returnPoint:sirMickeysReturn,blocks:sirMickeysBlocks,map:drawSirMickeysMap,rootName:"sir-mickeys-room",build:buildSirMickeysRoom},
  imports:{name:"It’s a Small World Imports",nearEntry:nearImportsEntry,nearExit:nearImportsExit,spawn:importsSpawn,returnPoint:importsReturn,blocks:importsBlocks,map:drawImportsMap,rootName:"small-world-imports-room",build:buildImportsRoom}
};


prepareHotel();
prepareBespokeAssets();
const localGuestPreview=localGuestPreviewAllowed(location);
const avatarLab=localGuestPreview?new URLSearchParams(location.search).get("avatarLab"):null;
const studioRequested=localGuestPreview&&avatarLab==="studio";
// Production and all online avatar previews return to our original,
// intentionally stylised guest model. Experimental models remain in source
// but are not loaded for the live park.
const castModelsEnabled=false;
const useGuest=avatarLab!=="1"&&avatarLab!=="classic";
let anatomicalFactory=null,studio=null;
if(!useGuest)await prepareClassic();
if(useGuest||avatarLab==="1"){
  let timer;
  try{
    const mod=await Promise.race([
      useGuest?import("./models/guest/stylised.js?v=arrival-hotel-0051")
              :import("./experiments/anatomical-avatar/anatomical.js"),
      new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error("Avatar loading timed out")),6000);})
    ]);
    if(useGuest){
      studio=mod;
      document.documentElement.dataset.guestModel="ready";
      if(studioRequested)document.documentElement.dataset.avatarLab="studio";
    }else{
      anatomicalFactory=mod.attachGameAnatomy;
      document.documentElement.dataset.avatarLab="active";
    }
  }catch(error){
    console.warn("Using the built-in character",error);
    document.documentElement.dataset.avatarLab="fallback";
  }finally{clearTimeout(timer);}
}
// Only the optional fitting-room link writes to a separate set of saves.
const saveKey=key=>studioRequested?key+"-studio":key;
const readSave=key=>localStorage.getItem(saveKey(key))??(studioRequested?localStorage.getItem(key):null);
const canvas = document.getElementById("renderCanvas");
const mobileGraphics=!!window.matchMedia?.("(pointer: coarse)")?.matches;
const iosGraphics=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
let shopGraphics=false,graphicsRecovered=false,miniMapExpanded=false,graphicsContextLost=false,graphicsContextLossEpoch=0;
// A tab killed while constructing Fantasyland may reload before WebGL can
// report its loss. Remember that interrupted transition for this session.
try{graphicsRecovered=sessionStorage.getItem("vk-webgl-recovered")==="1"||sessionStorage.getItem("vk-zone-transition-inflight")==="1";if(graphicsRecovered)sessionStorage.setItem("vk-webgl-recovered","1");sessionStorage.removeItem("vk-zone-transition-inflight");}catch(_){}
const safeGraphics=()=>iosGraphics||graphicsRecovered;
if(safeGraphics()&&BABYLON.MaterialFlags)BABYLON.MaterialFlags.BumpTextureEnabled=false;
const engine = new BABYLON.Engine(canvas, !iosGraphics, { preserveDrawingBuffer: !iosGraphics, stencil: true, adaptToDeviceRatio: false });
const compactWorldGraphics=()=>safeGraphics()||mobileGraphics||engine.getCaps().maxTextureSize<2048;
// Preferences are deliberately independent of saved avatars and inventory.
const defaults={mobileFullscreen:true,resolution:"auto",shadows:true,fps:false,distance:"13",sensitivity:"1",invert:false,touch:"auto",map:true,motion:false,musicVolume:"75"};
const options={resolution:["auto","0.6","0.8","1"],distance:["9","13","17"],sensitivity:["0.5","0.75","1","1.5","2"],touch:["auto","on","off"],musicVolume:["0","25","50","75","100"]};
const storageKey="vk-settings-v1";
const prefs={...defaults};
try{
  const saved=JSON.parse(localStorage.getItem(storageKey));
  for(const key of Object.keys(defaults)){
    if(options[key]?options[key].includes(saved?.[key]):typeof saved?.[key]==="boolean")prefs[key]=saved[key];
  }
}catch{}
const settings=document.getElementById("settings");
const areaMusic=createWorldMusic();
areaMusic.setVolume(Number(prefs.musicVolume)/100);
const fpsLabel=document.getElementById("fps-label");
let fpsTime=0;
function renderScale(){
  const ratio=window.devicePixelRatio||1;
  const scale=shopRenderScale(ratio,mobileGraphics||iosGraphics,prefs.resolution,shopGraphics);
  // A wide iPad/large mobile viewport can allocate several times the
  // framebuffer of a phone at the same DPR. Bound that surface as well.
  const pixels=Math.max(1,(canvas.clientWidth||window.innerWidth||390)*(canvas.clientHeight||window.innerHeight||844));
  return safeGraphics()?Math.min(scale,1.15,Math.max(.4,Math.sqrt(600000/pixels))):scale;
}
function setResolution(){const value=1/renderScale();if(Math.abs(engine.getHardwareScalingLevel()-value)>.005)engine.setHardwareScalingLevel(value);}
function applySettings(){
  setResolution();
  world.scene.shadowsEnabled=prefs.shadows&&!shopGraphics&&!safeGraphics();
  const camera=world.camera;
  camera.radius=Number(prefs.distance);
  camera.angularSensibilityX=1000/Number(prefs.sensitivity);
  camera.angularSensibilityY=camera.angularSensibilityX*(prefs.invert?-1:1);
  syncShopMiniMap();
  document.getElementById("touch-controls").classList.toggle("force-touch",prefs.touch==="on");
  document.getElementById("touch-controls").classList.toggle("no-touch",prefs.touch==="off");
  document.getElementById("game-shell").classList.toggle("low-motion",prefs.motion);
  fpsLabel.classList.toggle("hidden",!prefs.fps);
  areaMusic.setVolume(Number(prefs.musicVolume)/100);

}
function fillSettings(values){
  for(const key of Object.keys(defaults)){
    document.getElementById("pref-"+key)[options[key]?"value":"checked"]=values[key];
  }
  const shadows=document.getElementById("pref-shadows");if(shadows){shadows.disabled=safeGraphics();if(safeGraphics())shadows.checked=false;}
  const note=document.getElementById("graphics-compatibility-note");if(note)note.classList.toggle("hidden",!safeGraphics());
}
function openGameSettings(){if(railroadUI?.isOpen||railroadJourney?.active)return;if(caseysChallengeActive())return;if(admissionScan)return;fillSettings(prefs);settings.showModal();}
document.getElementById("open-settings").addEventListener("click",openGameSettings);
document.getElementById("close-settings").addEventListener("click",()=>settings.close());
document.getElementById("reset-settings").addEventListener("click",()=>fillSettings(defaults));
document.getElementById("save-settings").addEventListener("click",()=>{
  for(const key of Object.keys(defaults)){
    if(key==="shadows"&&safeGraphics())continue;
    prefs[key]=document.getElementById("pref-"+key)[options[key]?"value":"checked"];
  }
  applySettings();
  if(worldEntered&&prefs.musicVolume!=="0")areaMusic.unlock(entranceMusicState());
  settings.close();
  try{localStorage.setItem(storageKey,JSON.stringify(prefs));}
  catch{document.getElementById("splash-note").textContent="Settings applied for this session only.";}
});
const ui = {
  coins: document.getElementById("coin-count"),
  panel: document.getElementById("panel-backdrop"),
  panelTitle: document.getElementById("panel-title"),
  panelContent: document.getElementById("panel-content"),
  toast: document.getElementById("toast")
};
const state = { mapZoom:1,mapPan:null, coins: 250, fireworksPlayed:false,fireworksBest:0,fireworksProgress:normalizeProgress(),esmeraldaVisitAt:null,dragonVisitAt:null,snowWhiteRideDay:null,smallWorldRideDay:null, discoveries: new Set(), meetGreetings: new Set(), pins: [], displayedPins: [], favoritePins: [], tradeOfferPins: [], activePin: null, inventoryItems: [], purchased: false, ownedItems: [], activeShop: "emporium", nearStore: null, near: null, toastTimer: 0, moveX: 0, moveZ: 0, running: false, gateOpened: false, avatar: { face:"oval",eyes:"hazel",starter:null,name: "Park Guest", gender:"male", skin: "#f1c7a5", hair: "#503a32", outfit: "#385b78", trousers: "#303b4a", hairStyle: "classic", outfitStyle:"varsity", hat:"none", glasses:"none", beard:"none", bottoms:"jeans", shoes:"trainers" } };

const hairStyles=["classic","long","bun","spiky","curly","crop","bob","ponytail","side part","twin buns","curly bob","long curls"];
const appearance={
 gender:["male","female"],face:FACE_PRESET_IDS,
 skin:["#ffdbbf","#f1c7a5","#d6a27e","#ba7959","#a96f4f","#865238","#70452f","#472b24"],
 eyes:["hazel","blue","green","brown","grey"],hairStyle:hairStyles,
 hair:["#241b18","#503a32","#a8753e","#d8c18a","#8b929c"],
 beard:["none","stubble","moustache","goatee","full beard"]
};
if(studio){
  hairStyles.push("high curls",...studio.hairChoices);
  appearance.beard.push(...studio.beardChoices);
  Object.assign(appearance,studio.options);
  for(const [key,values] of Object.entries(studio.options))state.avatar[key]=values[0];
  Object.assign(state.avatar,studio.defaults);
  state.avatar.hairStyle="classic";
  equip(state.avatar,kits[0].items,{hat:"none"});
}
const shadeNames={skin:["Porcelain","Ivory","Warm beige","Caramel","Golden tan","Chestnut","Deep brown","Espresso"],hair:["Black","Brown","Auburn","Blonde","Silver"]};
const el=id=>document.getElementById(id);
const creator=el("character-creator");
let picked=null,step=0,editing=false,editorMode="both",room=null,facePicker=null;
let framingFace=false,turning=false;
const originalDetails={};
const newAccountAvatar={...state.avatar};
let parkQuestPanel=null;
let accountSuspended=false,account=null,onlineMode=false,onlineProfile=null,onlineUserId=null,worldEntered=false,multiplayer=null,socialUI=null,characterProfile=null,publicCharacterProfile=null;
let shuttleArrival=null,shuttleCoach=null,shuttlePlayed=false;
let hiddenMickey=null,railroadJourney=null,railroadUI=null;
let activePanelType=null,accountStatus="guest",candidateUserId=null,profileLoading=false,profileLoadPromise=null;
const accountQueue=createOperationQueue(),pendingClaims=new Set(),claimRetry=new Map();

const hasTallWearableHat=style=>["fireworks champion hat","pirate tricorn"].includes(style)||isFantasyTallHat(style);
function focusPreview(close){
  framingFace=close;
  const tallHat=hasTallWearableHat(state.avatar.hat);
  const longHair=["long","long curls","layered waves","ponytail"].includes(state.avatar.hairStyle);
  if(studio){
    el("zoom-face").setAttribute("aria-pressed",String(close));
    el("zoom-body").setAttribute("aria-pressed",String(!close));
  }
  const camera=previewScene?.activeCamera;
  if(!camera)return;
  if(studio){
    if(close&&previewMotion)previewMotion.value="Idle";
    const aspect=previewEngine.getAspectRatio(camera);
    camera.setTarget(new BABYLON.Vector3(0,close?(tallHat?2.78:longHair?2.50:2.674):previewMotion?.value==="Jump"?1.89:tallHat?1.68:1.56,0));
    const hair=state.avatar.hairStyle==="high curls";
    const closeRadius=tallHat?2.32:longHair?2.16:hair?1.91:1.69;
    const jump=previewMotion?.value==="Jump";
    camera.radius=close?Math.max(closeRadius,1.48/aspect):Math.max(jump?6.64:tallHat?6.12:hair?5.77:5.56,2.7/aspect);
    camera.beta=close?1.536:1.438;
    return;
  }
  camera.setTarget(new BABYLON.Vector3(0,close?(tallHat?2.8:longHair?2.48:2.61):tallHat?1.67:1.58,0));
  camera.radius=close?(tallHat?2.38:longHair?2.25:2.05):tallHat?6.05:5.55;
  camera.beta=close?1.53:1.46;
}
function applySavedLook(profileAvatar){
  try{
    const a=profileAvatar===undefined?JSON.parse(readSave("vk-avatar")):profileAvatar;
    if(!a)return;
    // A network fallback must not wipe settings which its simpler editor
    // cannot represent, including the saved high-curl hairstyle.
    if(!studio){
      for(const key of ["build","eyeShape","eyeSize","brows","nose","earrings","freckles"]){
        if(typeof a[key]==="string")originalDetails[key]=a[key];
      }
      if(["high curls","textured crop","taper fade","slick back","layered waves","buzz cut","bald"].includes(a.hairStyle)&&!hairStyles.includes(a.hairStyle))hairStyles.push(a.hairStyle);
      if(["heavy stubble","short boxed beard","circle beard","van dyke","handlebar moustache"].includes(a.beard)&&!appearance.beard.includes(a.beard))appearance.beard.push(a.beard);
    }
    if(typeof a.name==="string")state.avatar.name=a.name.slice(0,18);
    for(const [k,values] of Object.entries(appearance))if(values.includes(a[k]))state.avatar[k]=a[k];
    const kit=kits.find(k=>k.id===a.starter);
    if(kit){
      state.avatar.starter=kit.id;
      equip(state.avatar,owned(state),a);
    }
  }catch{}
}
function refreshCloset(){
  const items=owned(state);
  el("owned-slots").innerHTML=Object.entries(slots).map(([slot,name])=>{
    const options=items.filter(id=>clothing[id][0]===slot).map(id=>'<option value="'+clothing[id][1]+'">'+clothing[id][2]+'</option>');
    if(slot==="hat"||slot==="glasses")options.unshift('<option value="none">None</option>');
    return '<label>'+name+'<select id="wear-'+slot+'">'+options.join("")+'</select></label>';
  }).join("");
  for(const slot of Object.keys(slots)){
    const select=el("wear-"+slot);
    select.value=state.avatar[slot];
    select.onchange=()=>{
      equip(state.avatar,items,{...state.avatar,[slot]:select.value});
      applyAvatarAppearance();focusPreview(slot==="hat"||slot==="glasses");
    };
  }
  const copy=el("closet-copy");
  copy.textContent=items.length+" items owned · Browse Disney & Co., Main Street Motors and Sir Mickey’s Boutique in Fantasyland for clothing.";
  const championNote=document.createElement("small");championNote.className="closet-champion-note";
  championNote.textContent=items.includes("fireworks-champion-hat")?"✦ Fireworks Champion Hat unlocked · Select it under Hat.":"✦ Fireworks Champion Hat · Five completed ranked Castle Fireworks shows scoring 4,800+ (not necessarily consecutive).";
  copy.append(championNote);
  const pirateNote=document.createElement("small");pirateNote.className="closet-champion-note";
  pirateNote.textContent=items.includes("pirate-treasure-hat")?"✦ Pirate Treasure Hat unlocked · Select it under Hat.":"✦ Pirate Treasure Hat · Ultra-rare reward from the Pirate Treasure Room chest.";
  copy.append(pirateNote);
  if(onlineMode&&!items.includes("fireworks-champion-hat")){
    const currentUser=onlineUserId;
    fireworksProgress().then(p=>{
      if(!championNote.isConnected||!onlineMode||onlineUserId!==currentUser)return;
      if(p?.championHatOwned)championNote.textContent="✦ Fireworks Champion Hat unlocked on your account.";
      else championNote.textContent="✦ Fireworks Champion Hat · "+(p?.hatQualifyingShows??0)+" / 5 ranked shows at 4,800+.";
    }).catch(()=>{});
  }
}
function pickKit(i){
  el("kit-list").children[i].scrollIntoView({block:"nearest",inline:"nearest"});
  picked=kits[i];equip(state.avatar,picked.items);
  for(const [n,button] of [...el("kit-list").children].entries())button.setAttribute("aria-pressed",String(n===i));
  el("kit-copy").textContent=picked.items.map(id=>clothing[id][2]).join(" · ");
  el("create-character").disabled=false;
  applyAvatarAppearance();focusPreview(false);
}
function page(n){
  step=n;
  const titles=["Create your character","Choose your starter kit","Meet your character"];
  el("steps").textContent=editing?"CHARACTER   /   MY WARDROBE":["1 Appearance   ·   2 Kit   ·   3 Identity","1 Appearance   ·   2 Starter kit   ·   3 Identity","1 Appearance   ·   2 Kit   ·   3 Identity"][n];
  el("fitting-title").textContent=editing?(editorMode==="wardrobe"?"My wardrobe":editorMode==="appearance"?"Edit appearance":"My character"):titles[n];
  el("looks").hidden=editing?editorMode==="wardrobe":n!==0;
  el("kit-page").hidden=editing||n!==1;
  el("identity").hidden=editing?editorMode==="wardrobe":n!==2;
  el("closet").hidden=!editing||editorMode==="appearance";
  el("creator-back").hidden=editing||n===0;
  el("create-character").disabled=!editing&&n===1&&!picked;
  el("create-character").textContent=editing?"Save changes":n===2?"Begin your adventure":"Continue";
  el("confirmation").textContent=editing?"":picked?"You’ll keep "+picked.name+". Confirm your choice once, then mix and match your pieces in Character.":"";
  creator.querySelector(".fitting-scroll").scrollTop=0;
  if(room){
    room.show(n===0,editing,editorMode);
    if(previewMotion)previewMotion.value="Idle";
  }
  focusPreview(!!studio&&n===0&&editorMode!=="wardrobe");
}
let lookEditor=null;
function editLook(mode,slot){
  const owner=onlineUserId;
  const preview=(surface,look,close)=>{
    if(!previewEngine)initAvatarPreview(surface);
    if(!previewParts)return;
    previewParts.apply(look);
    const camera=previewScene.activeCamera,aspect=Math.max(.38,previewEngine.getAspectRatio(camera));
    const tall=hasTallWearableHat(look.hat),long=["long","long curls","layered waves","ponytail"].includes(look.hairStyle);
    camera.setTarget(new BABYLON.Vector3(0,close?(tall?2.78:long?2.5:2.67):tall?1.68:1.55,0));
    camera.radius=close?Math.max(tall?2.34:long?2.15:look.hairStyle==="high curls"?1.95:1.74,1.48/aspect):Math.max(tall?6.12:5.6,2.35/aspect);
    camera.beta=close?1.536:1.46;
  };
  lookEditor=openLookEditor({host:creator,state,mode,slot,appearance,shadeNames,preview,
    async save(draft){
      if(owner!==onlineUserId||accountSuspended)return false;
      if(onlineMode)return onlineSaveLook(draft);
      if(!saveAvatar(draft))return false;
      Object.assign(state.avatar,draft);applyAvatarAppearance();return true;
    },
    close(){
      lookEditor=null;disposeAvatarPreview();creator.classList.add("hidden");
      if(worldEntered&&!accountSuspended)openCharacterProfile();
    }
  });
}
function openCreator(mode="both",slot){if(caseysChallengeActive())return;
  if(admissionScan)return;
  editing=!!state.avatar.starter;editorMode=editing?mode:"both";
  socialUI?.close();multiplayer?.update({visible:false});
  releaseAllControls();jumpQueued=false;
  el("touch-controls").classList.add("hidden");
  creator.classList.remove("hidden");
  if(editing&&mode!=="both")return editLook(mode,slot);
  el("creator-name").value=state.avatar.name;
  if(facePicker){el("creator-face").value=normalizeFacePreset(state.avatar.face);facePicker.sync();}
  if(editing)refreshCloset();
  setTurn(false);page(0);requestAnimationFrame(()=>initAvatarPreview());
}
function enterWorld(){
  if(!canEnterPark(onlineMode,{account,profile:onlineProfile,candidateUserId,suspended:accountSuspended,studio:studioRequested,localPreview:localGuestPreview}))return;
  const firstEntry=!worldEntered;worldEntered=true;startOnlineWorld();
  setTurn(false);creator.classList.add("hidden");disposeAvatarPreview();
  el("touch-controls").classList.remove("hidden");
  canvas.focus({preventScroll:true});
  updateEntranceMusic(.05);
  if(firstEntry)beginMagicalShuttleArrival();
}
function beginMagicalShuttleArrival(){
  if(shuttlePlayed||studioRequested||!world.hasGardens||!world.scene.getMeshByName("arrival-hub"))return;
  shuttlePlayed=true;try{if(sessionStorage.getItem("vk-shuttle-arrival-v3")==="1")return;sessionStorage.setItem("vk-shuttle-arrival-v3","1");}catch{}
  if(prefs.motion||window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches||graphicsContextLost||graphicsRecovered||engine.getCaps().maxTextureSize<1024||!shuttleRouteClear(blocksWalking))return;
  const compact=safeGraphics()||!!window.matchMedia?.("(pointer: coarse)")?.matches||engine.getCaps().maxTextureSize<2048;const station=world.scene.getTransformNodeByName("magical-shuttle-arrival-station");if(!station)return;
  try{shuttleCoach=buildMagicalShuttle(BABYLON,world.scene,{compact,station});releaseAllControls();heading=null;verticalVelocity=0;multiplayer?.update({visible:false});
    shuttleArrival=createShuttleArrival(BABYLON,world,shuttleCoach,{canvas,shell:el("game-shell"),compact,onFinish:(reason,boom)=>{releaseAllControls();heading=null;verticalVelocity=0;if(reason==='complete'&&boom.radius<boom.desired-.04)landscapeBoom={desired:boom.desired,last:boom.radius,lower:boom.lower,upper:boom.upper};canvas.focus({preventScroll:true});}});
  }catch(error){shuttleArrival?.finish("fallback");shuttleArrival=null;shuttleCoach?.dispose();shuttleCoach=null;world.player.position.set(0,0,123);world.player.rotation.y=Math.PI;world.scene.activeCamera=world.camera;el("game-shell").classList.remove("shuttle-arriving");console.warn("Magical Shuttle arrival skipped",error);}
}
function disposeMagicalShuttle(reason="leave"){shuttleArrival?.finish(reason);shuttleArrival=null;shuttleCoach?.dispose();shuttleCoach=null;}
let previewMotion=null;
function setTurn(on){
  turning=on;
  const btn=el("turn-preview");
  if(btn){
    btn.textContent=on?"Stop":"Turn";
    btn.setAttribute("aria-pressed",String(on));
  }
}
function setupCharacterCreator(){
  if(studio){
    const grid=el("looks").querySelector(".creator-grid");
    for(const [key,name] of Object.entries(studio.labels)){
      const label=document.createElement("label"),select=document.createElement("select");
      select.id="creator-"+key;
      label.append(name,select);
      grid.append(label);
    }
    el("creator-gender").parentElement.after(el("creator-build").parentElement);
    if(studioRequested){
      const note=document.createElement("small");
      note.className="studio-note";
      note.textContent="Preview only · Saves separately from your regular character.";
      el("looks").prepend(note);
    }
    const rotate=document.createElement("button");
    rotate.id="turn-preview";
    rotate.onclick=()=>setTurn(!turning);
    el("zoom-body").after(rotate);
    setTurn(false);
    el("creator-preview-canvas").addEventListener("pointerdown",()=>setTurn(false));
    previewMotion=document.createElement("select");
    previewMotion.id="studio-motion";
    previewMotion.setAttribute("aria-label","Preview movement");
    for(const name of ["Idle","Walk","Run","Jump","Wave"])previewMotion.add(new Option(name,name));
    previewMotion.onchange=()=>focusPreview(false);
    rotate.after(previewMotion);
  }
  if(useGuest&&!studio)el("splash-note").textContent=studioRequested?
    "Using the built-in character with a separate preview save.":"Using the built-in character. Refresh to retry the full model.";
  el("zoom-face").onclick=()=>focusPreview(true);
  el("zoom-body").onclick=()=>focusPreview(false);
  const touched=new Set();
  for(const [key,values] of Object.entries(appearance)){
    const select=el("creator-"+(key==="hairStyle"?"hair-style":key));
    select.innerHTML=values.map((v,i)=>'<option value="'+v+'">'+(key==="face"?FACE_PRESET_LABELS[v]:shadeNames[key]?.[i]||v[0].toUpperCase()+v.slice(1))+'</option>').join("");
    select.value=state.avatar[key];
    select.onchange=()=>{
      state.avatar[key]=select.value;
      touched.add(key);
      if(studio&&key==="gender"&&!editing&&!touched.has("hairStyle")&&["curly","high curls"].includes(state.avatar.hairStyle)){
        state.avatar.hairStyle=select.value==="female"?"high curls":"curly";
        el("creator-hair-style").value=state.avatar.hairStyle;
      }
      room?.sync();if(key==="face")facePicker?.sync();
      applyAvatarAppearance();
      focusPreview(key!=="build");
    };
  }
  facePicker=createFacePresetPicker(el("creator-face"));
  if(studio)room=studio.fittingRoom(el,focusPreview);
  const list=el("kit-list");
  list.innerHTML=kits.map(k=>'<button aria-pressed="false"><span class="kit-art"></span>'+k.name+'</button>').join("");
  [...list.children].forEach((button,i)=>button.onclick=()=>pickKit(i));
  el("kit-copy").textContent="Select an outfit to try it on.";
  el("creator-back").onclick=()=>page(step-1);
  el("create-character").onclick=async()=>{
    if(!editing&&step===1&&!picked)return;
    if(!editing&&step<2){page(step+1);return;}
    if(!editing)state.avatar.starter=picked.id;
    state.avatar.name=el("creator-name").value.trim().slice(0,18)||"Park Guest";
    const done=el("create-character");done.disabled=true;
    try{
      const saved=await saveAvatar();
      if(onlineMode&&!saved){showToast("Could not save your online character. Please try again.");return;}
      const returnToProfile=editing&&editorMode!=="both";
      if(!editing){showEntryLoading("entry",96,"Arriving at the Esplanade…");world.scene.onAfterRenderObservable.addOnce(()=>hideEntryLoading());}
      enterWorld();if(returnToProfile)openCharacterProfile();
      showToast(!saved?"Storage unavailable. This look is for this session only.":editing?"Character saved":"Welcome, "+state.avatar.name+"!");
    }finally{done.disabled=false;}
  };
  el("touch-controls").classList.add("hidden");
  el("click-to-play").onclick=()=>{
    if(localGuestPreview&&!account?.session){fullscreenOnEntry(prefs.mobileFullscreen);startGameMode(false);return;}
    if(!account?.session){account?.openLogin();return;}
    if(!onlineProfile||candidateUserId!==account.session.user.id){loadCandidateProfile(account.session);return;}
    fullscreenOnEntry(prefs.mobileFullscreen);
    startGameMode(true);
  };
}
const keys = new Set();
const mat = (scene, name, color, roughness = 0.8) => {
  const m = new BABYLON.StandardMaterial(name, scene);
  m.diffuseColor = BABYLON.Color3.FromHexString(color);
  m.specularColor = new BABYLON.Color3(0.12,0.12,0.12);
  m.roughness = roughness;
  return m;
};

// 0.6 — procedural surface maps add masonry, paving, slate and plaster detail.
function surfaceMap(scene,name,base,kind,repeatU=2,repeatV=2){
  const tex=new BABYLON.DynamicTexture(name,{width:512,height:512},scene,false);
  const c=tex.getContext(); c.fillStyle=base; c.fillRect(0,0,512,512);
  const seeded=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
  if(kind==="brick"||kind==="stone"){
    const row=kind==="brick"?64:86,cell=kind==="brick"?128:104;
    for(let y=0;y<512;y+=row)for(let x=-cell;x<512+cell;x+=cell){
      const offset=(Math.floor(y/row)%2)*cell/2,n=seeded(x,y);
      c.fillStyle="rgba(255,255,255,"+(.025+n*.035)+")";c.fillRect(x+offset+3,y+3,cell-6,row-6);
      c.strokeStyle="rgba(45,35,28,.22)";c.lineWidth=4;c.strokeRect(x+offset+2,y+2,cell-4,row-4);
    }
  }else if(kind==="paving"){
    for(let y=0;y<512;y+=64)for(let x=0;x<512;x+=96){
      const n=seeded(x,y);c.fillStyle="rgba(255,255,255,"+(.025+n*.035)+")";
      c.fillRect(x+3+(Math.floor(y/64)%2)*18,y+3,90,58);
      c.strokeStyle="rgba(75,65,52,.2)";c.lineWidth=3;c.strokeRect(x+2+(Math.floor(y/64)%2)*18,y+2,92,60);
    }
  }else if(kind==="roof"){
    for(let y=0;y<512;y+=42)for(let x=-40;x<560;x+=64){
      const ox=(Math.floor(y/42)%2)*32,n=seeded(x,y);
      c.fillStyle="rgba(255,255,255,"+(.04+n*.07)+")";c.beginPath();c.roundRect(x+ox+2,y+2,60,40,8);c.fill();
      c.strokeStyle="rgba(12,22,40,.28)";c.lineWidth=3;c.stroke();
    }
  }else{
    for(let i=0;i<1800;i++){
      const x=seeded(i,7)*512,y=seeded(i,19)*512,a=.025+seeded(i,29)*.09;
      c.fillStyle="rgba(255,255,255,"+a+")";c.fillRect(x,y,1+seeded(i,41)*3,1+seeded(i,53)*3);
    }
  }
  tex.update();tex.wrapU=BABYLON.Texture.WRAP_ADDRESSMODE;tex.wrapV=BABYLON.Texture.WRAP_ADDRESSMODE;
  tex.uScale=repeatU;tex.vScale=repeatV;return tex;
}
function applySurface(material,scene,name,base,kind,u=2,v=2){
  material.diffuseTexture=surfaceMap(scene,name,base,kind,u,v);
  material.specularColor=new BABYLON.Color3(.18,.17,.15);material.specularPower=48;return material;
}

// Build the new avatar transactionally: a failed model never remains on the player.
function createDetailedAvatar(scene,player,staffLook=null){
  const children=new Set(player.getChildren());
  const materials=new Set(scene.materials),lights=new Set(scene.lights);
  const textures=new Set(scene.textures),skeletons=new Set(scene.skeletons);
  function discard(){
    player.getChildren().filter(n=>!children.has(n)).forEach(n=>n.dispose(false,true));
    scene.materials.filter(m=>!materials.has(m)).forEach(m=>m.dispose());
    scene.lights.filter(l=>!lights.has(l)).forEach(l=>l.dispose());
    scene.textures.filter(t=>!textures.has(t)).forEach(t=>t.dispose());
    scene.skeletons.filter(s=>!skeletons.has(s)).forEach(s=>s.dispose());
  }
  try{
    if(staffLook)return createExplorer(scene,player,staffLook,true,studio);
    const parts=createExplorer(scene,player,state.avatar,false,studio,{lanyard:true,lanyardVisible:getLanyardVisible(),favoritePins:getFavorites()});
    return anatomicalFactory?anatomicalFactory(scene,parts,state.avatar):parts;
  }catch(error){
    discard();
    if(staffLook)return createExplorer(scene,player,staffLook,true);
    if(anatomicalFactory||studio){
      console.warn("Avatar construction failed. Restoring built-in character.",error);
      document.documentElement.dataset.avatarLab="fallback";
      // The world is created before the menus. Remove controls for a model
      // which failed construction so every remaining field has a select.
      if(studio&&!previewMotion){
        for(const key of Object.keys(studio.options)){
          delete appearance[key];
          delete state.avatar[key];
        }
        for(const style of ["high curls",...(studio.hairChoices||[])]){
          const at=hairStyles.indexOf(style);if(at>=0)hairStyles.splice(at,1);
        }
        for(const style of studio.beardChoices||[]){const at=appearance.beard.indexOf(style);if(at>=0)appearance.beard.splice(at,1);}
        if(!hairStyles.includes(state.avatar.hairStyle))state.avatar.hairStyle="classic";
        if(!appearance.beard.includes(state.avatar.beard))state.avatar.beard="none";
      }
      if(!previewMotion){
        delete document.documentElement.dataset.guestModel;
        anatomicalFactory=studio=null;
      }
      try{return createExplorer(scene,player,state.avatar,false,null,{lanyard:true,lanyardVisible:getLanyardVisible(),favoritePins:getFavorites()});}
      catch(normalError){discard();console.error("Normal avatar restoration failed:",normalError);}
    }
    console.error("Avatar construction failed; switching to a clean fallback:",error);
    return createFallbackAvatar(scene,player);
  }
}

function compassMosaic(scene){
  const B=BABYLON,M=B.MeshBuilder,T=2*Math.PI;
  // Concentric courses of cut stone, with a 32-point compass border.
  const mosaic=mat(scene,"compass-rose","#ffffff");
  const painted=beginVirtualTexture(scene,"radial-inlay",1024,1024,512),tex=painted.texture,ctx=painted.ctx;
  ctx.translate(512,512);
  ctx.fillStyle="#8e7c64";ctx.fillRect(-512,-512,1024,1024);
  for(const [inner,outer,count,colors] of [
    [0,346,48,["#887367","#887864"]],[346,367,64,["#dfc195","#d6b581"]],
    [367,380,128,["#307474","#377476"]],[380,446,64,["#335a71","#2f5568","#305672"]],
    [446,454,96,["#dfa450","#d79c4c"]],[454,476,96,["#a8533c","#c86d4e","#b36045"]],
    [476,487,128,["#27665e","#397774"]],[487,512,96,["#d1b496","#d9bf9d"]]]){
    for(let i=0;i<count;i++){
      const a=T*i/count+.0016,b=T*(i+1)/count-.0016;
      ctx.beginPath();ctx.arc(0,0,outer-1,a,b);ctx.arc(0,0,inner+1,b,a,true);
      ctx.closePath();ctx.fillStyle=colors[i%colors.length];ctx.fill();
    }
  }
  for(let i=0;i<32;i++){
    ctx.rotate(T/32);
    for(const side of [-1,1]){
      ctx.beginPath();ctx.moveTo(371,0);ctx.lineTo(399,side*12);ctx.lineTo(409,side*30);ctx.lineTo(419,side*12);
      ctx.lineTo(i%2?446:463,0);ctx.closePath();
      ctx.fillStyle=side<0?"#e8af48":"#fff2a4";ctx.fill();
    }
  }
  for(const r of [366,380,446,477,487,510]){
    ctx.beginPath();ctx.arc(0,0,r,0,T);ctx.lineWidth=2;ctx.strokeStyle="#e3ac54";ctx.stroke();
  }
  const edge=ctx.createRadialGradient(0,0,326,0,0,379);
  edge.addColorStop(0,"#2e130ca0");edge.addColorStop(1,"#32180200");
  ctx.fillStyle=edge;ctx.fillRect(-512,-512,1024,1024);
  painted.finish();tex.anisotropicFilteringLevel=isLowMemoryScene(scene)?1:8;mosaic.diffuseTexture=tex;
  const disc=M.CreateDisc("fountain-mosaic",{radius:10.8,tessellation:128},scene);
  disc.rotation.x=Math.PI/2;disc.position.set(0,.065,112);disc.material=mosaic;disc.receiveShadows=true;
  disc.isPickable=false;
}

async function makeScene() {
  await entryStage(24,"Preparing the Esplanade landscape…");
  const benches=[];let hasGardens=false,hasFantasia=false,hasHotel=false,advertising=null,village=null,parisCastle=null,castlePlaza=null,fantasyland=null,boutiqueEntrance=null,castleGroundFloor=null,pirates=null,jungleDock=null,fantasylandRoom=null,smallWorldRoom=null;
  const scene = new BABYLON.Scene(engine);
  const frontStatic=createFrontStaticLifecycle(scene);
  const profile=approachProfile(compactWorldGraphics());
  const approach=createApproachStream(scene,profile);
  const arrivalStream=createArrivalStream(scene,profile);
  scene.metadata={...(scene.metadata||{}),vkLowMemory:safeGraphics()};
  scene.clearColor = new BABYLON.Color4(0.67,0.79,0.87,1);
  scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.0074;
  scene.fogColor = new BABYLON.Color3(0.67,0.79,0.87);
  const hemi = new BABYLON.HemisphericLight("sky-light", new BABYLON.Vector3(0,1,0), scene);
  hemi.intensity=.746;
  hemi.diffuse=new BABYLON.Color3(.83,.91,1);
  hemi.groundColor=new BABYLON.Color3(.57,.48,.41);
  const sun=new BABYLON.DirectionalLight("sun",new BABYLON.Vector3(-.96,-1,-.47),scene);
  sun.position.set(96,100,159);
  sun.diffuse=new BABYLON.Color3(1,.905,.76);
  sun.intensity=1.06;
  const compact=safeGraphics()||window.matchMedia?.("(pointer: coarse)")?.matches||engine.getCaps().maxTextureSize<2048;
  daylightSky(scene,sun,compact);
  sun.shadowMinZ=1;sun.shadowMaxZ=240;
  const shadows=new BABYLON.ShadowGenerator(safeGraphics()?256:compact?1024:2048,sun);
  shadows.setDarkness(.105);
  shadows.usePercentageCloserFiltering = !iosGraphics;
  if(iosGraphics){shadows.usePoissonSampling=true;}
  shadows.filteringQuality = compact?BABYLON.ShadowGenerator.QUALITY_LOW:BABYLON.ShadowGenerator.QUALITY_MEDIUM;
  shadows.bias = 0.0005;
  shadows.normalBias = 0.025;
  scene.imageProcessingConfiguration.toneMappingEnabled = true;
  scene.imageProcessingConfiguration.toneMappingType = BABYLON.ImageProcessingConfiguration.TONEMAPPING_ACES;
  scene.imageProcessingConfiguration.exposure = 1.09;
  scene.imageProcessingConfiguration.contrast = .988;
  const grass = mat(scene,"grass","#64866a"), paving = mat(scene,"paving","#c9c0ad"), stone = mat(scene,"castle-stone","#e8d9b8"), roof = mat(scene,"castle-roof","#3c527b"), roofLight = mat(scene,"roof-light","#536a91"), red = mat(scene,"shop-red","#9d5144"), cream = mat(scene,"shop-cream","#f0dfbd"), dark = mat(scene,"dark-wood","#503a32"), gold = mat(scene,"gold","#d6ad58"), skin = mat(scene,"avatar-skin","#d6a27e"), coat = mat(scene,"avatar-coat","#385b78");
  const turfDetail=makeDetailTextures(scene,"turf",{compact,repeatU:11,repeatV:11});grass.diffuseColor.set(1,1,1);grass.diffuseTexture=turfDetail.diffuse;grass.specularColor.set(.022,.027,.018);if(turfDetail.bump){grass.bumpTexture=turfDetail.bump;grass.bumpTexture.level=.32;}
  applySurface(paving,scene,"surface-mainstreet-stone","#c9c0ad","paving",5,9);
  // These five maps belong solely to the emergency primitive scenery.
  // Do not allocate them when the authored castle and shops succeeded.
  let fallbackSurfaceReady=false;
  function prepareFallbackSurfaces(){if(fallbackSurfaceReady)return;fallbackSurfaceReady=true;
  applySurface(stone,scene,"surface-castle-limestone","#e8d9b8","stone",3,3);
  applySurface(roof,scene,"surface-blue-slate","#3c527b","roof",3,3);
  applySurface(roofLight,scene,"surface-light-slate","#536a91","roof",3,3);
  applySurface(red,scene,"surface-painted-red","#9d5144","grain",2,2);
  applySurface(cream,scene,"surface-painted-cream","#f0dfbd","grain",2,2);
  }
  const ground = BABYLON.MeshBuilder.CreateGround("park-ground",{width:220,height:220},scene); ground.material=grass;
  try{buildLandscapeGround(scene);buildLandscapeBelts(scene,"horizon",{compact,lowMemory:safeGraphics(),enhancedCanopies:true});}catch(error){console.warn("Distant landscape unavailable",error);}
  const plaza = BABYLON.MeshBuilder.CreateGround("plaza",{width:54,height:62},scene); plaza.position.y=.025; plaza.material=paving;
  const path = BABYLON.MeshBuilder.CreateGround("main-street",{width:22,height:112},scene); path.position.set(0,.04,38); path.material=paving;
  // Stone kerbs define the edges of the Main Street promenade.
  const kerbMat=applySurface(mat(scene,"street-kerb","#9c927f"),scene,"street-kerb-texture","#9c927f","stone",2,8);
  for(const side of [-1,1]){
    for(const [z0,z1] of [[-16,13.8],[32.5,92]]){
      const kerb=BABYLON.MeshBuilder.CreateBox("main-street-kerb",{width:.55,height:.22,depth:z1-z0},scene);
      kerb.position.set(side*11.25,.13,(z0+z1)/2);kerb.material=kerbMat;
    }
  }
  try{
  {
  // Arrival Hub — a broad, welcoming courtyard and the start of the arrival sequence.
  const hubIron=mat(scene,"hub-iron","#263d42"),hubBorder=mat(scene,"hub-border","#e9bb85");
  const hubOuter=BABYLON.MeshBuilder.CreateGround("arrival-hub-outer-court",{width:88,height:66},scene);hubOuter.position.set(0,.018,112);hubOuter.material=grass;
  const arrivalHubSurface=BABYLON.MeshBuilder.CreateGround("arrival-hub",{width:78,height:58},scene);arrivalHubSurface.position.set(0,.035,112);arrivalHubSurface.material=paving;
  const hubInset=BABYLON.MeshBuilder.CreateGround("arrival-hub-inner-stone",{width:72,height:52},scene);hubInset.position.set(0,.045,112);hubInset.material=paving;
  hubInset.receiveShadows=true;
  compassMosaic(scene);
  const limestone=applySurface(mat(scene,"bassin-stone","#fff7e7"),scene,"fountain-stone","#e8c99b","grain",1,1);
  buildFountain(scene,shadows,limestone,()=>prefs.motion);
   const hubBronze=mat(scene,"esplanade-bronze","#80603a");
   // Brass lanterns, stone plinth details and wall sconces add scale to the enclosed Esplanade.
   const sconceGlass=mat(scene,"esplanade-sconce-glass","#f5d99b");
   sconceGlass.emissiveColor=new BABYLON.Color3(.42,.29,.12);
   for(const side of [-1,1])for(const z of [68,91,114,137]){
     const bracket=BABYLON.MeshBuilder.CreateBox("esplanade-wall-lantern-bracket",{width:.9,height:.16,depth:.8},scene);
     bracket.position.set(side*40.05,3.45,z);bracket.material=hubBronze;
     const lantern=BABYLON.MeshBuilder.CreateBox("esplanade-wall-lantern",{width:.62,height:1.05,depth:.62},scene);
     lantern.position.set(side*39.65,4.05,z);lantern.material=sconceGlass;
     const cap=BABYLON.MeshBuilder.CreateCylinder("esplanade-wall-lantern-cap",{height:.18,diameter:.9,tessellation:8},scene);
     cap.position.set(side*39.65,4.68,z);cap.material=hubBronze;
   }

  // Guest Services pavilion on the player's left as they arrive.
  const serviceMat=mat(scene,"guest-services-pink","#c98e87");
  const serviceCream=mat(scene,"guest-services-cream","#f2e2c9");
  const serviceRoot=new BABYLON.TransformNode("guest-services-pavilion",scene);serviceRoot.position.set(-27,0,113);serviceRoot.rotation.y=Math.PI/2;
  const serviceBody=BABYLON.MeshBuilder.CreateBox("guest-services-body",{width:15,height:6.5,depth:7},scene);serviceBody.position.set(0,3.25,-1.5);serviceBody.material=serviceMat;serviceBody.parent=serviceRoot;
  const serviceBase=BABYLON.MeshBuilder.CreateBox("guest-services-plinth",{width:15.8,height:.7,depth:7.4},scene);serviceBase.position.set(0,.35,-1.7);serviceBase.material=serviceCream;serviceBase.parent=serviceRoot;
  const serviceSign=BABYLON.MeshBuilder.CreatePlane("guest-services-sign",{width:9,height:1.8},scene);serviceSign.position.set(0,5.8,5.13);serviceSign.parent=serviceRoot;
  const serviceTex=new BABYLON.DynamicTexture("guest-services-sign-texture",{width:768,height:160},scene,false); serviceTex.uScale=-1; serviceTex.uOffset=1;serviceTex.drawText("GUEST SERVICES",null,110,"bold 78px Georgia","#fff4df","#18454c",true);
  const serviceSignMat=new BABYLON.StandardMaterial("guest-services-sign-material",scene);serviceSignMat.disableLighting=true;serviceSignMat.emissiveTexture=serviceTex;serviceSignMat.backFaceCulling=false;serviceSign.material=serviceSignMat;
  serviceSign.isPickable=true;serviceSign.actionManager=new BABYLON.ActionManager(scene);serviceSign.actionManager.registerAction(new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPickTrigger,talkToHost));
  const glass=mat(scene,"service-glass","#355365");
  glass.specularColor=new BABYLON.Color3(.72,.84,.93);glass.specularPower=90;
  const sheen=new BABYLON.FresnelParameters();
  sheen.leftColor=new BABYLON.Color3(.35,.48,.56);
  sheen.rightColor=new BABYLON.Color3(.035,.065,.085);
  sheen.power=2;
  glass.emissiveFresnelParameters=sheen;
  function serviceDetail(name,x,y,z,width,height,depth,material){
    const mesh=BABYLON.MeshBuilder.CreateBox("guest-services-"+name,{width,height,depth},scene);
    mesh.position.set(x,y,z);mesh.material=material;mesh.parent=serviceRoot;
  }
  for(const x of [-5.2,5.2]){
    serviceDetail("window-frame",x,2.8,5.1,3.1,2.8,.22,gold);
    serviceDetail("window",x,2.8,5.22,2.83,2.53,.06,glass);
    serviceDetail("sash",x,2.8,5.28,.085,2.54,.08,serviceCream);
    for(const y of [2.4,3.22])serviceDetail("sash",x,y,5.28,2.84,.075,.08,serviceCream);
    serviceDetail("sill",x,1.36,5.25,3.3,.19,.65,serviceCream);
  }
   const serviceCornice=BABYLON.MeshBuilder.CreateBox("guest-services-cornice",{width:16.5,height:.32,depth:11.5},scene);
   serviceCornice.position.y=6.48;serviceCornice.material=serviceCream;serviceCornice.parent=serviceRoot;
  // Model in pavilion-local space. Bake decorative pieces by finish before
  // parenting the batches, leaving the interactive sign independent.
  const slate=applySurface(mat(scene,"pavilion-slate","#fffafe"),scene,"slate-courses","#344560","roof",3,1);
  const enamel=mat(scene,"pavilion-enamel","#18454c");
  const lamp=mat(scene,"pavilion-opal","#ffe9bc");
  lamp.emissiveColor=new BABYLON.Color3(.49,.31,.13);
  const details=new Map();
  function ornament(mesh,x,y,z,material){
    mesh.position.set(x,y,z);mesh.material=material;
    if(!details.has(material))details.set(material,[]);
    details.get(material).push(mesh);
    return mesh;
  }
  function trim(x,y,z,width,height,depth,material=serviceCream){
    return ornament(BABYLON.MeshBuilder.CreateBox("trim",{width,height,depth},scene),x,y,z,material);
  }
  function turned(x,y,z,height,bottom,top,material,sides=24){
    return ornament(BABYLON.MeshBuilder.CreateCylinder("turned",{height,diameterBottom:bottom,diameterTop:top,tessellation:sides},scene),x,y,z,material);
  }
  function hip(x,y,z,width,depth,height,taper){
    const mesh=turned(x,y+height/2,z,height,Math.SQRT2,Math.SQRT2*taper,slate,4);
    mesh.bakeTransformIntoVertices(BABYLON.Matrix.RotationY(Math.PI/4).multiply(BABYLON.Matrix.Scaling(width,1,depth)));
  }
  hip(0,6.64,0,16.35,11.35,2.95,.73);
  trim(0,9.61,0,12.2,.18,8.52);
  hip(0,9.7,0,12.1,8.4,.78,.32);
  trim(0,10.48,0,4,.12,2.84,gold);
  trim(0,6.21,0,15.75,.13,10.75,gold);
  for(const side of [-1,1]){
    for(let i=-7;i<=7;i++)trim(i,6.13,side*5.27,.21,.32,.44);
    for(const x of [-5,5]){
      const z=side*5.04;
      trim(x,7.56,z,1.95,1.83,1.18);
      trim(x,7.57,z+side*.61,1.54,1.48,.08,glass);
      trim(x,7.57,z+side*.68,.09,1.51,.08);
      trim(x,7.57,z+side*.68,1.56,.09,.08);
      hip(x,8.46,z,2.4,1.9,1.22,.08);
      turned(x,9.76,z,.32,.18,.02,gold);
    }
    // Side windows are visible along the approach from spawn.
    for(const z of [-3,0,3]){
      trim(side*7.53,3.14,z,.15,3.86,2.44);
      trim(side*7.63,3.14,z,.08,3.42,2.04,glass);
      trim(side*7.72,3.14,z,.13,3.43,.1);
      for(const y of [2.55,3.75])trim(side*7.72,y,z,.13,.105,2.1);
      trim(side*7.69,1.18,z,.52,.23,2.69);
      trim(side*7.69,5.12,z,.52,.24,2.69);
    }
    const x=side*4.98;
    turned(x,2.66,6.55,3.86,.34,.25,serviceCream);
    for(const y of [.46,4.24]){
      trim(x,y,6.55,.62,.49,.62);
      turned(x,y+.25,6.55,.12,.64,.64,gold);
    }
    trim(x-side*.48,3.77,6.55,.16,1.46,.16).rotation.z=-side*.78;
    trim(side*6.97,3.63,5.54,.12,.14,.75,hubBronze);
    turned(side*6.97,3.94,5.86,.64,.33,.49,lamp,8);
    turned(side*6.97,4.36,5.86,.24,.68,.06,hubBronze,8);
  }
  // The wall stops behind the attendant. Two returns leave an actual opening.
  for(const side of [-1,1]){
    serviceDetail("body",side*4.4,3.25,3.5,6.2,6.5,3,serviceMat);
    serviceDetail("plinth",side*4.6,.35,3.7,6.6,.7,3.4,serviceCream);
    trim(side*1.37,2.29,5.08,.18,4.38,.32);
    trim(side*1.24,2.23,3.49,.09,4.2,2.92,enamel);
  }
  serviceDetail("body",0,5.42,3.5,2.6,2.16,3,serviceMat);
  trim(0,4.32,5,2.96,.18,.4);
  trim(0,.22,3.55,2.6,.44,3.1,hubBronze);
  trim(0,2.28,2.05,2.58,4.18,.15,enamel);
  // Closed lower door, inset panel, brass rails and timber serving ledge.
  trim(0,1,5.05,2.54,1.93,.17,enamel);
  trim(0,1,5.15,2.17,1.39,.06,gold);
  trim(0,1,5.19,2.08,1.3,.05,enamel);
  trim(0,.21,5.16,2.4,.16,.05,hubBronze);
  serviceDetail("counter",0,1.93,5.28,3.04,.16,.94,dark);
  trim(0,1.895,5.76,3.04,.048,.04,gold);
  // The upper leaf swings about its vertical hinge, clear of the counter.
  const hinge=new BABYLON.TransformNode("service-upper-hinge",scene);
  hinge.parent=serviceRoot;hinge.position.set(1.32,2.09,5.37);hinge.rotation.y=2.62;
  function leaf(name,x,y,z,width,height,depth,finish){
    const piece=BABYLON.MeshBuilder.CreateBox("hatch-"+name,{width,height,depth},scene);
    piece.parent=hinge;piece.position.set(x,y,z);piece.material=finish;
  }
  leaf("upper-door",-1.26,1.05,0,2.52,2.1,.14,enamel);
  leaf("beading",-1.26,1.05,-.08,2.19,1.81,.05,gold);
  leaf("pane",-1.26,1.05,-.12,2.09,1.71,.05,glass);
  leaf("mullion",-1.26,1.05,-.16,.08,1.72,.05,serviceCream);
  leaf("rail",-1.26,1.05,-.16,2.1,.08,.05,serviceCream);
  leaf("handle",-2.42,.58,-.14,.09,.36,.12,gold);
  for(const y of [.33,1.76,2.28,3.94])turned(1.32,y,5.37,.25,.105,.105,gold);
  trim(-2.58,3.12,5.07,2.13,2.28,.12,enamel);
  trim(-2.58,3.12,5.16,1.91,2.06,.09,glass);
  trim(-2.58,3.12,5.24,.08,2.1,.08);
  trim(-2.58,3.12,5.24,1.96,.08,.08);
  trim(0,5.65,5.17,9.68,1.18,.21,gold);
  trim(0,5.65,5.29,9.48,1.05,.08,enamel);
  serviceSign.position.set(0,5.65,5.35);
  serviceSign.scaling.y=.61;
  for(let i=0;i<13;i++){
    const x=(i-6)*.842,cloth=i%2?serviceCream:enamel;
    trim(x,4.69,5.99,.845,.12,2.21,cloth).rotation.x=.26;
    trim(x,4.29,7.03,.845,.32,.1,cloth);
  }
  // Octagonal lantern with a two-stage spire.
  turned(0,10.99,0,1.2,2.5,2.5,glass,8);
  for(let i=0;i<8;i++){
    const angle=i*Math.PI/4;
    turned(1.24*Math.cos(angle),11,1.24*Math.sin(angle),1.24,.19,.17,serviceCream,8);
  }
  turned(0,11.61,0,.2,3,3,serviceCream,8);
  turned(0,12.02,0,.65,3.25,1.63,slate,8);
  turned(0,13.15,0,1.64,1.64,.09,slate,8);
  turned(0,14.18,0,.68,.13,.04,gold);
  ornament(BABYLON.MeshBuilder.CreateSphere("finial",{diameter:.34,segments:10},scene),0,14,0,gold);
  pavilionClock(scene,serviceRoot,{turned,trim,ornament,cream:serviceCream,gold,teal:enamel,glass,lamp});
  for(const [finish,parts] of details){
    const batch=BABYLON.Mesh.MergeMeshes(parts,true,true);
    batch.name="pavilion-"+finish.name;batch.parent=serviceRoot;
    batch.isPickable=false;batch.receiveShadows=true;
    if(finish===slate||finish===serviceCream||finish===enamel)shadows.addShadowCaster(batch);
  }
  const host=new BABYLON.TransformNode("guest-host-phoebe",scene);
  host.parent=serviceRoot;host.position.set(0,.44,4.60);
  const phoebeLook=phoebeCartoonLook();
  const employee=createDetailedAvatar(scene,host,phoebeLook);
  applyCartoonPhoebe(scene,employee);
  employee.fill.direction=new BABYLON.Vector3(1,.45,0);
  employee.fill.diffuse=new BABYLON.Color3(1,.89,.76);
  employee.fill.intensity=.76;
  employee.counterPose=true;
  employee.updatePose();
  const wand=createPhoebeWand(scene,employee);
  const badge=BABYLON.MeshBuilder.CreateSphere("host-badge",{diameter:1,segments:10},scene);
  badge.parent=employee.torsoRig;badge.position.set(-.22,2.04,.229);
  badge.scaling.set(.18,.09,.03);badge.material=gold;
  const talk=new BABYLON.ActionManager(scene);
  talk.registerAction(new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPickTrigger,talkToHost));
  for(const piece of [...employee.meshes,badge,scene.getMeshByName("guest-services-counter")]){
    piece.isPickable=true;piece.actionManager=talk;
  }
  let guest,visibleToGuest=false;
  scene.onBeforeRenderObservable.add(()=>{
    guest??=scene.getTransformNodeByName("player");
    if(!guest)return;
    const p=guest.position;
    const distance=p.x>=-23?Math.hypot(p.x+22.4,p.z-113):Infinity;
    const close=Math.hypot(p.x+22,p.z-113)<=32;
    if(!close){if(visibleToGuest){wand.update(0,Infinity,true);visibleToGuest=false;}return;}
    visibleToGuest=true;
    const dt=Math.min(.05,scene.getEngine().getDeltaTime()/1000);
    employee.updatePose(dt);
    wand.update(dt,distance,!!prefs.motion||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
    if(interaction?.kind==="host")employee.head.rotation.y=-.04;
    else if(atServiceHatch(p))employee.head.rotation.y=BABYLON.Scalar.Clamp(Math.atan2(113-p.z,p.x+22.4),-.58,.58);
  });
  // The same interactive gazette now occupies the rear-centre former welcome sign spot.
  const newsRoot=new BABYLON.TransformNode("park-news-board",scene);newsRoot.position.set(parkNewsBoard.x,0,parkNewsBoard.z);newsRoot.rotation.y=parkNewsBoard.yaw;newsRoot.scaling.setAll(parkNewsBoard.scale);
  const newsPosts=mat(scene,"news-board-posts","#49372e"),newsFrame=mat(scene,"news-board-frame","#c59a55"),newsBack=mat(scene,"news-board-back","#23384d");
  for(const x of [-4.8,4.8]){const post=BABYLON.MeshBuilder.CreateBox("news-board-post",{width:.45,height:7.8,depth:.55},scene);post.position.set(x,3.9,0);post.material=newsPosts;post.parent=newsRoot;}
  const newsPanel=BABYLON.MeshBuilder.CreateBox("news-board-panel",{width:10.2,height:5.8,depth:.45},scene);newsPanel.position.y=5.5;newsPanel.material=newsBack;newsPanel.parent=newsRoot;
  const newsScreen=newsPoster(scene,newsRoot,newsFrame,serviceCream,gold,enamel);
  const newsTrim=BABYLON.MeshBuilder.CreateBox("news-board-trim",{width:10.7,height:6.3,depth:.2},scene);newsTrim.position.set(0,5.5,.34);newsTrim.material=newsFrame;newsTrim.parent=newsRoot;
  newsScreen.isPickable=true;newsScreen.actionManager=new BABYLON.ActionManager(scene);
  newsScreen.actionManager.registerAction(new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPickTrigger,()=>beginInteraction("news")));
  const newsCanopy=BABYLON.MeshBuilder.CreateBox("news-board-canopy",{width:11.2,height:.45,depth:1.2},scene);newsCanopy.position.set(0,8.8,0);newsCanopy.material=newsFrame;newsCanopy.parent=newsRoot;
  const newsFooting=BABYLON.MeshBuilder.CreateBox("news-board-stone-footing",{width:12.0,height:.16,depth:1.35},scene);newsFooting.position.y=.06;newsFooting.material=serviceCream;newsFooting.parent=newsRoot;
  const hubLampMat=mat(scene,"hub-lamp-metal","#263d42"),hubGlow=mat(scene,"hub-lamp-glass","#f8e4ad");hubGlow.emissiveColor=new BABYLON.Color3(.8,.62,.3);
  lanterns(scene,shadows,hubLampMat,hubBronze,hubGlow);
  // Esplanade promenade: a landscaped transition from the social plaza to the park gates.
   const esplanadeCourt=BABYLON.MeshBuilder.CreateGround("esplanade-approach-court",{width:72,height:36},scene);esplanadeCourt.position.set(0,.04,67);esplanadeCourt.material=paving;
   const esplanadeWalk=BABYLON.MeshBuilder.CreateGround("esplanade-processional-walk",{width:26,height:36},scene);esplanadeWalk.position.set(0,.065,67);esplanadeWalk.material=hubBorder;
   const walkInset=BABYLON.MeshBuilder.CreateGround("esplanade-walk-inset",{width:20,height:34},scene);walkInset.position.set(0,.08,67);walkInset.material=paving;
   for(const side of [-1,1]){const rail=BABYLON.MeshBuilder.CreateBox("esplanade-avenue-rail",{width:.18,height:1.05,depth:31},scene);rail.position.set(side*36,.55,67);rail.material=hubIron;}
   // Compact enamel-pin retail wagon, facing the fountain and courtyard.
   buildPinCart(scene,shadows,()=>{state.activeShop="pin-stall";openPanel("shop");});
   // Formal themed walls frame the courtyard but keep the southern approach open.
   const wallStone=applySurface(mat(scene,"hub-perimeter-stone","#fff3d9"),scene,"hub-perimeter-stonework","#e6b1a2","stone",3,2);
   const wallTrim=mat(scene,"hub-perimeter-trim","#e2af53"),wallIron=mat(scene,"hub-perimeter-iron","#18615e");
   // The disabled playable Village street/buildings are not allocated or downloaded.
   if(disneyVillageOpen)try{
     const [{buildDisneyVillage},{buildVillageRoute}]=await Promise.all([import("./models/disney-village/village.js?v=staged2"),import("./models/disney-village/route.js?v=1")]);
     const architecture=buildDisneyVillage(scene,shadows),route=buildVillageRoute(scene,shadows);
     if(!architecture||!route)throw Error("Village incomplete");
     village={architecture,route};benches.push(...villageBenches);
   }catch(error){
     scene.getTransformNodeByName("disney-village-route")?.dispose(false,true);
     scene.getTransformNodeByName("disney-village-architecture")?.dispose(false,true);
     console.warn("Disney Village fallback; boundary remains closed",error);
   }
   let villageHoarding=null;
   if(!disneyVillageOpen)try{villageHoarding=buildVillageClosure(scene,shadows,{compact});}
   catch(error){scene.getTransformNodeByName("disney-village-closed-entrance")?.dispose(false,true);console.warn("Village hoarding unavailable; retaining solid perimeter",error);}
   let adventureWorldHoarding=null;
   if(!disneyVillageOpen)try{adventureWorldHoarding=buildAdventureWorldClosure(scene,shadows,{compact});}
   catch(error){console.warn("Adventure World hoarding unavailable; retaining solid perimeter",error);}
   buildPerimeter(scene,shadows,wallStone,serviceCream,wallIron,wallTrim,dark,sconceGlass,!!village,!!adventureWorldHoarding,!!villageHoarding);
   resortBackdrop(scene,!!village,!disneyVillageOpen);
   try{advertising=arrivalStream.add("advertising",()=>buildAdvertisingBoards(scene,shadows));}catch(error){scene.getTransformNodeByName("esplanade-advertising-board")?.dispose(false,true);console.warn("Park advertisement unavailable",error);}
   buildGardens(scene,shadows,hubIron,hubBronze,dark,hubBorder);
   benches.push(...hubBenches);hasGardens=true;try{arrivalStream.add("shuttleStation",()=>buildShuttleArrivalStation(BABYLON,scene,{compact}).root);}catch(error){console.warn("Coach arrival station unavailable; retaining normal park entry",error);}
   standards(scene,shadows,hubIron,gold);
  }
  }catch(error){console.error("Arrival Hub scenery section:",error);}
  finishEsplanade(scene,shadows);
  // Fantasia Gardens: keep the entire social hub unchanged. The former
  // straight promenade is replaced by the new garden forecourt geometry.
  try{
    await entryStage(43,"Preparing Fantasia Gardens and the hotel…");
    const fantasia=arrivalStream.add("gardens",()=>buildFantasiaGardens(scene,shadows,()=>prefs.motion));hasFantasia=!!fantasia;
    if(hasFantasia){for(const name of ["esplanade-approach-court","esplanade-processional-walk","esplanade-walk-inset"])scene.getMeshByName(name)?.dispose(false,false);
      for(const mesh of scene.meshes.filter(m=>m.name==="main-street-kerb"&&m.position.z>20))mesh.dispose(); // remove legacy raised strips crossing the new garden walks
    }
  }catch(error){console.warn("Fantasia Gardens fallback",error);}
  // Victorian hotel spans a real walk-through admission opening.
  const hotelFactory=()=>buildHotel(scene,shadows);
  const hotelRoot=profile.staged?frontStatic.add("hotelExterior",hotelFactory,{onlyIfHidden:true,label:"Disneyland Hotel exterior",ready:()=>prepareHotel()}):hotelFactory();hasHotel=!!hotelRoot;
  // The hotel interior is an independent, walkable room in the same scene.
  // Desktop can cache it; compact devices allocate only while visited.
  // Its separate portal remains outside the park admission lanes.
  let lobby=null;
  if(hasHotel){let root=null,entrance=null;try{
    if(!compactWorldGraphics())root=buildHotelLobby(scene);entrance=buildLobbyEntrance(scene);lobby={root,entrance,inside:false,cameraBackup:null,build:()=>buildHotelLobby(scene)};
  }catch(error){root?.dispose();entrance?.dispose();console.warn("Hotel lobby detail fallback",error);}}

  const leftGatePivot=new BABYLON.TransformNode("left-gate-pivot",scene);
  const rightGatePivot=new BABYLON.TransformNode("right-gate-pivot",scene);
  // Two compatibility pivots are retained for the lightweight recovery scene;
  // actual admission now operates five individual physical swing gates.
  let admission=null;
  try{admission=buildAdmission(scene,shadows);}catch(error){console.warn("Admission detail fallback",error);}
  if(admission)try{buildStationPlaza(scene,shadows);}catch(error){console.warn("Railroad detail fallback",error);}
  if(!admission){
    const gateMetal=mat(scene,"entrance-metal","#205047");
    leftGatePivot.position.set(-8.8,0,hotel.admissionZ);rightGatePivot.position.set(8.8,0,hotel.admissionZ);
    for(const [pivot,sign] of [[leftGatePivot,1],[rightGatePivot,-1]]){
      for(let i=0;i<=20;i++){const bar=BABYLON.MeshBuilder.CreateBox("admission-gate-bar",{width:.075,height:1.36,depth:.075},scene);bar.position.set(sign*.44*i,.83,0);bar.material=gateMetal;bar.parent=pivot;}
      for(const y of [.25,1.4]){const rail=BABYLON.MeshBuilder.CreateBox("admission-gate-rail",{width:8.8,height:.10,depth:.16},scene);rail.position.set(sign*4.4,y,0);rail.material=gateMetal;rail.parent=pivot;}
    }
  }
  await entryStage(62,"Preparing the station and Main Street…");
  let town=null;
  try{town=approach.add("town",()=>buildTownSquare(scene,shadows));}catch(error){console.warn("Town Square detail fallback",error);}
  let streetscape=null;
  if(town)try{prepareTownSquareStreetscapeShared(scene);streetscape=approach.add("streetscape",()=>frontStatic.add("streetscape",()=>buildTownSquareStreetscape(scene,shadows)));}catch(error){console.warn("Town Square streetscape fallback",error);}
   // Main Street buildings
  function building(x,z,w,d,baseColor,accentColor,sign) {
    const root = new BABYLON.TransformNode("street-building",scene); root.position.set(x,0,z);
    // Ground floor is built as an open-front shop shell so its interior can be seen from Main Street.
    const wallMat=applySurface(mat(scene,"shop-interior-wall-"+x+"-"+z,"#e8d9c2"),scene,"interior-plaster-"+x+"-"+z,"#e8d9c2","grain",2,2);
    const floorMat=mat(scene,"shop-interior-floor-"+x+"-"+z,"#9a8065");
    const floor=BABYLON.MeshBuilder.CreateBox("shop-interior-floor",{width:w-.5,height:.18,depth:d-.5},scene);floor.position.set(0,.12,0);floor.material=floorMat;floor.parent=root;
    for(const side of [-1,1]){const wall=BABYLON.MeshBuilder.CreateBox("shop-side-wall",{width:.35,height:7.8,depth:d},scene);wall.position.set(side*(w/2-.15),3.9,0);wall.material=applySurface(mat(scene,"shop-side-wall-mat-"+x+"-"+z+"-"+side,baseColor),scene,"facade-brick-"+x+"-"+z+"-"+side,baseColor,"brick",2,2);wall.parent=root;}
    const rearWall=BABYLON.MeshBuilder.CreateBox("shop-rear-wall",{width:w,height:7.8,depth:.35},scene);rearWall.position.set(0,3.9,-d/2+.15);rearWall.material=wallMat;rearWall.parent=root;
    const lintel=BABYLON.MeshBuilder.CreateBox("shop-front-lintel",{width:w,height:.65,depth:.55},scene);lintel.position.set(0,7.65,d/2-.1);lintel.material=mat(scene,"shop-lintel-"+x+"-"+z,baseColor);lintel.parent=root;
    const frontLeft=BABYLON.MeshBuilder.CreateBox("shop-front-pier",{width:1.05,height:7.6,depth:.6},scene);frontLeft.position.set(-w/2+.5,3.8,d/2-.1);frontLeft.material=cream;frontLeft.parent=root;
    const frontRight=BABYLON.MeshBuilder.CreateBox("shop-front-pier",{width:1.05,height:7.6,depth:.6},scene);frontRight.position.set(w/2-.5,3.8,d/2-.1);frontRight.material=cream;frontRight.parent=root;
    const upper = BABYLON.MeshBuilder.CreateBox("upper-floor",{width:w*.94,height:3.3,depth:d*.92},scene); upper.position.y=9.2; upper.material=applySurface(mat(scene,"upper-"+x+"-"+z,accentColor),scene,"upper-plaster-"+x+"-"+z,accentColor,"grain",3,2); upper.parent=root;
    const awning = BABYLON.MeshBuilder.CreateBox("awning",{width:w*.55,height:.35,depth:2.2},scene); awning.position.set(0,3.5,d/2+.8); awning.material=red; awning.parent=root;
    const roofBox = BABYLON.MeshBuilder.CreateBox("roofline",{width:w+0.6,height:.6,depth:d+.5},scene); roofBox.position.y=11.1; roofBox.material=applySurface(mat(scene,"roofline-material-"+x+"-"+z,"#503a32"),scene,"roofline-grain-"+x+"-"+z,"#503a32","grain",3,2); roofBox.parent=root;
    for(let i=0;i<Math.max(2,Math.floor(w/3));i++){
      const win=BABYLON.MeshBuilder.CreateBox("window",{width:1.25,height:1.8,depth:.18},scene); win.position.set(-w/2+1.6+i*(w-2.8)/Math.max(1,Math.floor(w/3)-1),7.8,d/2+.12); win.material=roof; win.parent=root;
    }
    // Ground-floor shop windows, entrance door and facade trim.
    const doorFrameMat=mat(scene,"door-frame-"+x+"-"+z,"#6b4937");
    for(const dx of [-1,1]){const jamb=BABYLON.MeshBuilder.CreateBox("shop-door-jamb",{width:.18,height:3.7,depth:.3},scene);jamb.position.set(dx*.98,1.85,d/2+.18);jamb.material=doorFrameMat;jamb.parent=root;}
    const doorTop=BABYLON.MeshBuilder.CreateBox("door-transom",{width:2.15,height:.22,depth:.3},scene);doorTop.position.set(0,3.7,d/2+.18);doorTop.material=gold;doorTop.parent=root;
    const doorThreshold=BABYLON.MeshBuilder.CreateBox("door-threshold",{width:2.1,height:.12,depth:.65},scene);doorThreshold.position.set(0,.08,d/2+.25);doorThreshold.material=gold;doorThreshold.parent=root;
    for(const wx of [-w*.29,w*.29]){
      const lowerWin=BABYLON.MeshBuilder.CreateBox("shop-window-lower",{width:2.2,height:2.5,depth:.2},scene);lowerWin.position.set(wx,2.2,d/2+.14);lowerWin.material=mat(scene,"shop-glass-"+x+"-"+z+"-"+wx,"#91b6c2");lowerWin.material.alpha=.22;lowerWin.parent=root;
      const sill=BABYLON.MeshBuilder.CreateBox("shop-window-sill",{width:2.5,height:.22,depth:.45},scene);sill.position.set(wx,.95,d/2+.22);sill.material=gold;sill.parent=root;
    }
    for(const px of [-w/2+.35,w/2-.35]){const pilaster=BABYLON.MeshBuilder.CreateBox("shop-pilaster",{width:.45,height:8.3,depth:.5},scene);pilaster.position.set(px,4.1,d/2+.2);pilaster.material=cream;pilaster.parent=root;}
    // Furnished interiors: counters, display cases, shelving, wall art and warm ambient lights.
    const wood=mat(scene,"interior-wood-"+x+"-"+z,"#684632"), brass=mat(scene,"interior-brass-"+x+"-"+z,"#c49a50"), rug=mat(scene,"interior-rug-"+x+"-"+z,"#7d3e43");
    const rugMesh=BABYLON.MeshBuilder.CreateBox("shop-rug",{width:5.2,height:.06,depth:4.2},scene);rugMesh.position.set(0,.25,1.15);rugMesh.material=rug;rugMesh.parent=root;
    const counter=BABYLON.MeshBuilder.CreateBox("shop-counter",{width:6.1,height:1.15,depth:1.15},scene);counter.position.set(0,.78,-1.55);counter.material=wood;counter.parent=root;
    const counterTop=BABYLON.MeshBuilder.CreateBox("shop-counter-top",{width:6.3,height:.13,depth:1.3},scene);counterTop.position.set(0,1.42,-1.55);counterTop.material=brass;counterTop.parent=root;
    for(const side of [-1,1]){
      const shelf=BABYLON.MeshBuilder.CreateBox("shop-display-shelf",{width:2.6,height:.18,depth:1.0},scene);shelf.position.set(side*3.6,2.1,-4.3);shelf.material=wood;shelf.parent=root;
      const shelfTop=BABYLON.MeshBuilder.CreateBox("shop-display-shelf",{width:2.6,height:.18,depth:1.0},scene);shelfTop.position.set(side*3.6,3.45,-4.3);shelfTop.material=wood;shelfTop.parent=root;
      for(let i=0;i<3;i++){const display=BABYLON.MeshBuilder.CreateBox("shop-merchandise-display",{width:.48,height:.62,depth:.42},scene);display.position.set(side*3.6+(i-1)*.72,2.48,-4.3);display.material=i===1?brass:cream;display.parent=root;}
      const bracket=BABYLON.MeshBuilder.CreateBox("shop-shelf-support",{width:.12,height:1.2,depth:.12},scene);bracket.position.set(side*3.6,2.8,-4.72);bracket.material=brass;bracket.parent=root;
    }
    const rearDisplay=BABYLON.MeshBuilder.CreateBox("shop-rear-display",{width:3.8,height:1.8,depth:.35},scene);rearDisplay.position.set(0,2.5,-6.0);rearDisplay.material=wood;rearDisplay.parent=root;
    const interiorSign=BABYLON.MeshBuilder.CreatePlane("shop-interior-sign",{width:3.2,height:.75},scene);interiorSign.position.set(0,4.2,-5.77);interiorSign.parent=root;
    const interiorTexture=new BABYLON.DynamicTexture("shop-interior-sign-texture-"+x+"-"+z,{width:512,height:128},scene,false); interiorTexture.uScale=-1; interiorTexture.uOffset=1;interiorTexture.drawText(sign,null,86,"bold 56px Georgia","#f8e8c9","transparent",true);
    const interiorSignMat=new BABYLON.StandardMaterial("shop-interior-sign-material-"+x+"-"+z,scene);interiorSignMat.diffuseTexture=interiorTexture;interiorSignMat.emissiveColor=new BABYLON.Color3(.45,.34,.2);interiorSignMat.backFaceCulling=false;interiorSign.material=interiorSignMat;
    const ceilingLight=BABYLON.MeshBuilder.CreateSphere("shop-pendant-light",{diameter:.42,segments:10},scene);ceilingLight.position.set(0,6.65,0);ceilingLight.material=brass;ceilingLight.parent=root;
    const glow=new BABYLON.PointLight("shop-warm-light-"+x+"-"+z,new BABYLON.Vector3(x,5,z+1),scene);glow.diffuse=new BABYLON.Color3(1,.72,.43);glow.intensity=.42;glow.range=19;
    const signBoard=BABYLON.MeshBuilder.CreateBox("shop-sign",{width:w*.7,height:.85,depth:.25},scene); signBoard.position.set(0,5.2,d/2+.3); signBoard.material=gold; signBoard.parent=root;
    const label=BABYLON.MeshBuilder.CreatePlane("sign-text",{width:w*.66,height:.7},scene); label.position.set(0,5.2,d/2+.45); label.parent=root;
    const tex=new BABYLON.DynamicTexture("sign-texture",{width:512,height:128},scene,false); tex.uScale=-1; tex.uOffset=1; tex.hasAlpha=true; tex.drawText(sign, null, 88, "bold 58px Georgia", "#35271d", "transparent", true); const tm=new BABYLON.StandardMaterial("sign-mat",scene); tm.diffuseTexture=tex; tm.emissiveColor=new BABYLON.Color3(.5,.4,.25); tm.backFaceCulling=false; label.material=tm;
    return root;
  }
  let mainStreet=null,arcades=null,caseysTerrace=null;
  // All decorative buildings and the two covered arcades share the walkable
  // outside world. No scene changes, teleporting or purchase required.
  try{
    mainStreet=approach.add("mainStreet",()=>{
      const factory=()=>buildMainStreetFacades(scene,shadows,{enhancedArchitecture:true,richMaterials:true,architecturalLighting:true});
      if(profile.staged)prepareOpenShopfrontShared(scene);
      return profile.staged?frontStatic.add("mainStreet",factory,{onlyIfHidden:true,label:"Main Street facades",ready:root=>root.caseysHeroReady}):factory();
    });
    approach.add("streetGround",()=>buildMainStreetGround(scene,paving,shadows,()=>prefs.motion||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,{detailedCrowns:true}));
    arcades=approach.add("arcades",()=>frontStatic.add("arcades",()=>buildMainStreetArcades(scene,shadows)));
    for(const mesh of scene.meshes.filter(m=>m.name==="main-street-kerb"&&m.position.z<20))mesh.dispose();
    if(!scene.meshes.some(m=>m.material===kerbMat))kerbMat.dispose(false,true);
  }catch(error){
    console.warn("Paris Main Street detail fallback",error);
    mainStreet?.dispose();frontStatic.remove("mainStreet");frontStatic.remove("arcades");scene.getTransformNodeByName("paris-main-street-ground")?.dispose();
    mainStreet=null;arcades=null;
    prepareFallbackSurfaces();
    building(-17,22,12,13,"#d7b99a","#f0d7b7","CAFÉ");
    building(17,22,12,13,"#c18c70","#e9c8a5","ARCADE");
    building(-17,39,12,13,"#c7a47d","#f2dfc2","GIFTS");
    building(17,39,12,13,"#b77e68","#ead2b5","BAKERY");
  }
  if(mainStreet)try{caseysTerrace=approach.add("caseysTerrace",()=>buildCaseysTerrace(scene,shadows));if(caseysTerrace)benches.push(...terraceSeats);}catch(error){scene.getTransformNodeByName("caseys-outdoor-terrace")?.dispose(false,true);caseysTerrace=null;console.warn("Casey terrace unavailable",error);}
  // Paris focal point: original detailed castle and formal plaza/bridge.
  if(mainStreet)try{
    parisCastle=buildParisCastle(scene,shadows,{tourReady:true,walkThrough:true,boutiqueReady:true});
    if(!parisCastle)throw Error("Castle mesh unavailable");
    castlePlaza=approach.add("castlePlaza",()=>{
      const plaza=buildCastlePlaza(scene,shadows);
      if(!plaza)throw Error("Castle approach unavailable");
      for(const name of ["ms-central-plaza","ms-castle-approach"])scene.getMeshByName(name)?.dispose(false,false);
      return plaza;
    });

    benches.push(...castlePlazaBenches);
    try{castleGroundFloor=buildCastleGroundFloor(scene,shadows);if(!castleGroundFloor)throw Error("Castle ground floor unavailable");fantasyland=true;benches.push(...fantasylandBenches);}
    catch(error){fantasyland=null;castleGroundFloor?.dispose(false,true);scene.getTransformNodeByName("castle-ground-floor")?.dispose(false,true);castleGroundFloor=null;parisCastle.dispose(false,true);parisCastle=buildParisCastle(scene,shadows,{tourReady:true});console.warn("Fantasyland temporarily closed",error);}
  }catch(error){parisCastle?.dispose(false,true);castlePlaza?.dispose(false,true);scene.getTransformNodeByName("paris-sleeping-beauty-castle")?.dispose(false,true);scene.getTransformNodeByName("paris-central-plaza")?.dispose(false,true);parisCastle=null;castlePlaza=null;console.warn("Paris castle fallback",error);}
  if(admission)try{frontStatic.add("railway",()=>buildRailwayDetail(scene,shadows,{boarding:!!fantasyland,compact:compact||safeGraphics(),makeAvatar:(sc,node,look)=>createExplorer(sc,node,look,true,studio,{lanyard:false}),onTalk:()=>openRailroad()}));}catch(error){console.warn("Railroad detail fallback",error);}
  if(fantasyland)try{boutiqueEntrance=buildBoutiqueEntrance(scene,shadows);}catch(error){scene.getTransformNodeByName("castle-boutique-entrance")?.dispose();console.warn("Castle boutique entrance unavailable",error);}
  // These two temporary attractions now belong to the upstairs castle,
  // not to the rear/Fantasyland streaming lifecycle.
  if(parisCastle&&castlePlaza){pirates={portal:null,inside:false,model:null,cameraBackup:null};jungleDock={portal:null,inside:false,model:null,cameraBackup:null};}
  if(fantasyland){
    smallWorldRoom={root:null};
    fantasylandRoom={root:null,preview:null,mainStreetPreview:null,railroadStation:null,buildStages:()=>{
      const lowMemory=safeGraphics()||compact||engine.getCaps().maxTextureSize<2048,zoneShadows=lowMemory?null:shadows,profile={compact:compact||lowMemory,lowMemory};
      const reduced=()=>prefs.motion||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      let district=null;
      // All builders are synchronous and receive an independent ownership
      // snapshot. A frame between stages lets the browser finish uploads
      // and release temporary CPU arrays without presenting a second zone.
      return [
        {label:"the castle courtyard",build:()=>{const rear=buildFantasylandForecourt(scene,zoneShadows,reduced,profile);if(!rear)throw Error("Fantasyland scenery unavailable");return rear;}},
        {label:"the Small World promenade",build:rear=>{district=buildSmallWorldDistrict(scene,zoneShadows,{reducedMotion:reduced,...profile});if(!district)throw Error("Small World scenery unavailable");district.parent=rear;smallWorldRoom.root=district;}},
        {label:"Small World Imports",build:()=>{const ext=buildImportsExterior(scene,{lowMemory});ext.parent=district;}},
        {label:"Sir Mickey’s Boutique",build:rear=>{buildSirMickeysExterior(scene,rear,profile);}},
        {label:"Fantasyland Railroad station",build:rear=>{fantasylandRoom.railroadStation=buildFantasylandRailroadStation(scene,rear,{compact:profile.compact,makeAvatar:(sc,node,look)=>createExplorer(sc,node,look,true,studio,{lanyard:false}),onTalk:()=>openRailroad()});}},
        {label:"courtyard details",build:rear=>{buildHiddenMickeyMarkers(scene,"rear",{parent:rear,player});}}
      ];
    }};
    try{fantasylandRoom.preview=buildFantasylandPortalPreview(scene);}catch(error){scene.getTransformNodeByName("fantasyland-portal-vista")?.dispose();console.warn("Fantasyland arch preview unavailable",error);}
    try{fantasylandRoom.mainStreetPreview=buildMainStreetPortalPreview(scene);}catch(error){scene.getTransformNodeByName("main-street-portal-vista")?.dispose();console.warn("Main Street arch preview unavailable",error);}

  }
  await entryStage(79,"Preparing the park scenery…");
  try{buildLandscapeBelts(scene,"front",{compact,village:!!village,lowMemory:safeGraphics(),enhancedCanopies:true});}catch(error){console.warn("Park planting unavailable",error);}
  if(mainStreet)try{buildParkBoundaryFences(scene,shadows,!!castlePlaza);}catch(error){console.warn("Park perimeter detail fallback",error);}
  // Retain the former small castle only as a fallback.
  if(!parisCastle){
  prepareFallbackSurfaces();
  const castle = new BABYLON.TransformNode("castle",scene); castle.position.set(0,0,mainStreet?street.castleZ:-23);
  function box(name,w,h,d,x,y,z,material,parent=castle){const m=BABYLON.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.material=material;m.parent=parent;return m;}
  function tower(x,z,r,h,material=roof){
    const shaft=BABYLON.MeshBuilder.CreateCylinder("turret",{height:h,diameter: r*1.45,tessellation:12},scene); shaft.position.set(x,h/2+2,z); shaft.material=stone; shaft.parent=castle;
    const cone=BABYLON.MeshBuilder.CreateCylinder("spire",{height:h*.75,diameterTop:0,diameterBottom:r*2,tessellation:12},scene); cone.position.set(x,h+2+h*.36,z); cone.material=material; cone.parent=castle;
    const fin=BABYLON.MeshBuilder.CreateSphere("finial",{diameter:.45,segments:8},scene);fin.position.set(x,h*1.75+2,z);fin.material=gold;fin.parent=castle;
  }
  box("castle-main",18,17,12,0,8.5,0,stone);
  box("castle-central",10,24,10,0,12,0,stone);
  box("castle-left-wing",8,12,9,-10,6,-1,stone); box("castle-right-wing",8,12,9,10,6,-1,stone);
  box("gate-shadow",5,8,.4,0,4,6.1,dark);
  const arch=BABYLON.MeshBuilder.CreateCylinder("gate-arch",{height:7,diameter:5,tessellation:24},scene); arch.rotation.z=Math.PI/2;arch.scaling.y=.5;arch.position.set(0,4,6.15);arch.material=gold;arch.parent=castle;
  tower(0,0,5,15,roofLight); tower(-8,-1,3.4,10); tower(8,-1,3.4,10); tower(-12,1,2.5,8,roofLight); tower(12,1,2.5,8,roofLight); tower(-5,-5,2.3,13); tower(5,-5,2.3,13);
  for(let x=-7;x<=7;x+=3.5){const win=BABYLON.MeshBuilder.CreateBox("castle-window",{width:.9,height:2.2,depth:.2},scene);win.position.set(x,9,6.12);win.material=roof;win.parent=castle;}
  // Castle entrance, balcony, decorative buttresses and banners.
  box("castle-great-door",3.2,5.2,.45,0,2.7,6.28,dark);
  box("castle-door-frame",4.1,.45,.65,0,5.4,6.28,gold);
  box("castle-balcony-floor",9,.45,2.1,0,13,6.8,stone);
  box("castle-balcony-front",8.6,1.15,.28,0,13.75,7.75,gold);
  for(let x=-3.8;x<=3.8;x+=1.25){const baluster=BABYLON.MeshBuilder.CreateCylinder("balcony-baluster",{height:1,diameter:.16,tessellation:8},scene);baluster.position.set(x,13.72,7.72);baluster.material=gold;baluster.parent=castle;}
  for(const x of [-9.2,9.2]){const buttress=BABYLON.MeshBuilder.CreateBox("castle-buttress",{width:2.2,height:9,depth:2.2},scene);buttress.position.set(x,4.5,5.2);buttress.material=stone;buttress.parent=castle;}
  for(const x of [-8,8]){const pole=BABYLON.MeshBuilder.CreateCylinder("castle-banner-pole",{height:5,diameter:.12},scene);pole.position.set(x,19,1);pole.material=gold;pole.parent=castle;const banner=BABYLON.MeshBuilder.CreatePlane("castle-banner",{width:1.8,height:2.6},scene);banner.position.set(x+.8,18.1,1);banner.material=red;banner.parent=castle;}

  }
  // Trees and ornamental lamps
  const trunk=mat(scene,"tree-trunk","#604535"), leaves=mat(scene,"tree-leaves","#3d704d"), lampMat=mat(scene,"lamp-metal","#283342");
  for(let i=0;i<24;i++){
    const side=i%2===0?-1:1, z=-45+Math.floor(i/2)*7.5;
    if((mainStreet&&z<25)||(town&&side===1&&z===30))continue;
    const t=BABYLON.MeshBuilder.CreateCylinder("tree-trunk",{height:3,diameter:.55},scene);t.position.set(side*(19+Math.sin(i)*2),1.5,z);t.material=trunk;
    const crown=BABYLON.MeshBuilder.CreateSphere("tree-crown",{diameter:4.3,segments:8},scene);crown.position.set(t.position.x,4,z);crown.material=leaves;
  }
  for(const {x,z} of promenadeLampLayout){if(admission&&z===40)continue;const pole=BABYLON.MeshBuilder.CreateCylinder("lamp-post",{height:4,diameter:.22},scene);pole.position.set(x,2,z);pole.material=lampMat;const bulb=BABYLON.MeshBuilder.CreateSphere("lamp",{diameter:.8,segments:9},scene);bulb.position.set(x,4.2,z);bulb.material=gold;}
  // 0.4 world dressing: benches, formal flower beds and richer park edges.
  const benchWood=mat(scene,"bench-wood","#76513b"), benchMetal=mat(scene,"bench-metal","#263746"), planterStone=mat(scene,"garden-planter-stone","#b7a88e"), flowerPink=mat(scene,"flower-pink","#d77d91"), flowerGold=mat(scene,"flower-gold","#e6bd61"), flowerWhite=mat(scene,"flower-white","#f3ead5");
  function parkBench(b){
    const {x,z,yaw:rotation,height}=b;
    const root=new BABYLON.TransformNode("park-bench",scene);root.position.set(x,0,z);root.rotation.y=rotation;
    const seat=BABYLON.MeshBuilder.CreateBox("bench-seat",{width:3.2,height:.18,depth:.72},scene);seat.position.set(0,height-.09,0);seat.material=benchWood;seat.parent=root;
    const back=BABYLON.MeshBuilder.CreateBox("bench-back",{width:3.2,height:.85,depth:.16},scene);back.position.set(0,1.22,-.28);back.material=benchWood;back.parent=root;
    for(const lx of [-1.25,1.25]){const support=BABYLON.MeshBuilder.CreateBox("bench-support",{width:.16,height:.72,depth:.58},scene);support.position.set(lx,.38,0);support.material=benchMetal;support.parent=root;}
  }
  for(const b of promenadeBenches){parkBench(b);benches.push(b);}
  function flowerBed(x,z,width,depth){
    const bed=BABYLON.MeshBuilder.CreateBox("flower-bed",{width:width,height:.42,depth:depth},scene);bed.position.set(x,.21,z);bed.material=planterStone;
    const soil=mat(scene,"flower-soil-"+x+"-"+z,"#594638");const top=BABYLON.MeshBuilder.CreateBox("flower-bed-soil",{width:width-.22,height:.12,depth:depth-.22},scene);top.position.set(x,.45,z);top.material=soil;
    const colours=[flowerPink,flowerGold,flowerWhite];
    for(let i=0;i<9;i++){
      const fx=x-width*.38+(i%3)*width*.38,fz=z-depth*.3+Math.floor(i/3)*depth*.3;
      const stem=BABYLON.MeshBuilder.CreateCylinder("flower-stem",{height:.42,diameter:.055,tessellation:6},scene);stem.position.set(fx,.7,fz);stem.material=leaves;
      const bloom=BABYLON.MeshBuilder.CreateSphere("flower-bloom",{diameter:.34,segments:8},scene);bloom.position.set(fx,.94,fz);bloom.material=colours[i%colours.length];
    }
  }
  flowerBed(-18,66,4.5,3);flowerBed(18,66,4.5,3);flowerBed(-18,56.6,4.5,3);flowerBed(18,56.6,4.5,3);
  if(!mainStreet){flowerBed(-10,12,3.5,2.5);flowerBed(10,12,3.5,2.5);}
  // Low decorative hedges soften the hub edges and frame the central approach.
  for(const side of [-1,1]){
    for(let i=0;i<2;i++){
      const hedge=BABYLON.MeshBuilder.CreateSphere("formal-hedge",{diameter:2.1,segments:8},scene);
      hedge.scaling.set(1.25,.62,.8);hedge.position.set(side*(18.5+i*.15),.78,59-i*3.1);hedge.material=leaves;
    }
  }
  if(!mainStreet){
  prepareFallbackSurfaces();
  // Additional facade quoins and moulded horizontal bands.
  for(const x of [-17,17])for(const z of [22,39]){
    for(const side of [-1,1])for(let y=1.1;y<=10.4;y+=1.65){
      const quoin=BABYLON.MeshBuilder.CreateBox("facade-stone-quoin",{width:.42,height:.72,depth:.34},scene);
      quoin.position.set(x+side*5.75,y,z+6.72);quoin.material=cream;
    }
    for(const y of [4.05,7.95,10.95]){
      const band=BABYLON.MeshBuilder.CreateBox("facade-moulding",{width:12.2,height:.14,depth:.28},scene);
      band.position.set(x,y,z+6.78);band.material=gold;
    }
  }
  // Cornices and roof-edge details give the Main Street facades more depth.
  for(const x of [-17,17]){
    for(const z of [22,39]){
      const cornice=BABYLON.MeshBuilder.CreateBox("facade-cornice",{width:12.7,height:.32,depth:13.5},scene);cornice.position.set(x,8.12,z);cornice.material=gold;
      const upperCornice=BABYLON.MeshBuilder.CreateBox("upper-cornice",{width:12.9,height:.24,depth:13.7},scene);upperCornice.position.set(x,11.35,z);upperCornice.material=cream;
      for(const wx of [-3.2,3.2]){
        const sill=BABYLON.MeshBuilder.CreateBox("upper-window-sill",{width:2.0,height:.18,depth:.45},scene);sill.position.set(x+wx,6.82,z+6.65);sill.material=gold;
      }
    }
  }
  }
  // Small static details beyond the Esplanade can otherwise cost hundreds
  // of draw calls from the fountain. Preserve their materials and shadows.
  const scenery=new Map();
  for(const m of scene.meshes){
    if(m.parent||!m.material||!/^(flower-(stem|bloom)|lamp(-post)?|facade-(stone-quoin|moulding|cornice)|upper-(cornice|window-sill)|formal-hedge)$/.test(m.name))continue;
    const key=m.name+"-"+m.material.uniqueId;
    if(!scenery.has(key))scenery.set(key,[]);
    scenery.get(key).push(m);
  }
  for(const group of scenery.values()){
    if(group.length<2)continue;
    const name=group[0].name;
    const batch=BABYLON.Mesh.MergeMeshes(group,true,true);
    batch.name=name;batch.isPickable=false;
  }
  // Detailed stylised-realistic player model.
  await entryStage(92,"Preparing your arrival point…");
  const player=new BABYLON.TransformNode("player",scene);player.position.set(0,0,123);player.rotation.y=Math.PI;
  const avatarParts=createDetailedAvatar(scene,player);
  if(studio)studio.contactShadow(scene,player,avatarParts);
  if(avatarParts.wave){
    const greet=new BABYLON.ActionManager(scene);
    greet.registerAction(new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPickTrigger,waveToPark));
    for(const part of avatarParts.meshes){
      if(/^avatar-(head|hair-cap|upper-arm|tailored-jacket|thigh|tee-sleeve|bare-arm|shirt|back-crest)/.test(part.name)){
        part.isPickable=true;part.actionManager=greet;
      }
    }
  }
  // Hosts at the three arrival landmarks are compact material-batched
  // explorer actors. Do not create them in the lightweight recovery world.
  // Defer compact staff construction until a visitor approaches each
  // location. Avoid constructing three full temporary rigs before Enter.
  const caseys=mainStreet?{root:null,inside:false,cameraBackup:null,build:()=>buildCaseysRoom(scene,shadows)}:null;
  const storybook=mainStreet&&streetscape?{root:null,inside:false,cameraBackup:null,build:()=>buildStorybookRoom(scene)}:null;
  const emporium=mainStreet?{root:null,inside:false,cameraBackup:null,build:()=>buildEmporiumRoom(scene)}:null;
  const boutique=boutiqueEntrance?{root:null,inside:false,cameraBackup:null,build:()=>buildCastleBoutique(scene)}:null;
  const disneyCo=mainStreet?{root:null,inside:false,cameraBackup:null,build:()=>buildDisneyCoRoom(scene)}:null;
  const candy=mainStreet?{root:null,inside:false,cameraBackup:null,build:()=>buildCandyPalace(scene)}:null;
  const imports=fantasyland?{root:null,inside:false,cameraBackup:null,build:()=>buildImportsRoom(scene)}:null;
  const sirMickeys=fantasyland?{root:null,inside:false,cameraBackup:null,build:()=>buildSirMickeysRoom(scene,{compact:compact||safeGraphics(),lowMemory:compact||safeGraphics()})}:null;
  const motors=mainStreet?{root:null,inside:false,cameraBackup:null,build:()=>buildMotorsRoom(scene)}:null;
  // Both attractions are lazy, isolated rooms. Keep the external bridge
  // boundary intact and reuse the same avatar, wallet, controls and camera.
  const castleTour=parisCastle&&castlePlaza?{active:null,gallery:null,cavern:null,cameraBackup:null,lightBackup:null,
    buildGallery:()=>{const gallery=buildCastleGallery(scene,shadows);const lowMemory=safeGraphics()||compact||engine.getCaps().maxTextureSize<2048;
      // Actual themed entrances, one in each Gallery side aisle, bound to the
      // same isolated room and disabled with it. No outdoor duplicate.
      for(const [room,build,action,name] of [[pirates,buildPiratesPortal,()=>piratesInteract(),"pirates-temporary-portal"],[jungleDock,buildJunglePortal,()=>jungleDockInteract(),"jungle-cruise-dock"]])if(room){try{const portal=build(scene,action,{lowMemory});portal.position.x-=castleGalleryRoom.x;portal.position.z-=castleGalleryRoom.z;portal.parent=gallery.root;room.portal=portal;}catch(error){scene.getTransformNodeByName(name)?.dispose(false,true);room.portal=null;console.warn("Castle Gallery portal unavailable",error);}}
      return gallery;},buildCavern:()=>buildDragonCavern(scene,shadows)}:null;
  const parkGuides=[],pendingParkGuides=[...guideLayout,...(lobby?[hotelReceptionist]:[]),...(caseys?[caseysAttendant]:[]),...(storybook?[storyBookseller]:[]),...(emporium?[esmeralda,emporiumKeeper]:[]),...(boutique?[boutiqueKeeper]:[]),...(disneyCo?[{...disneyCoKeeper,disneyCo:true,shopkeeper:true}]:[]),...(candy?[{...candyAttendant,candy:true,shopkeeper:true}]:[]),...(motors?[motorsAttendant]:[]),...(imports?[importsAttendant]:[]),...(sirMickeys?[sirMickeysAttendant]:[]),...(town&&mainStreet?meetHandlers:[])];
  const camera=new BABYLON.ArcRotateCamera("third-person-camera",Math.PI/2,1.358,13,new BABYLON.Vector3(0,1.5,123),scene);camera.attachControl(canvas,true);camera.lowerRadiusLimit=7;camera.upperRadiusLimit=20;camera.lowerBetaLimit=.55;camera.upperBetaLimit=1.48;camera.wheelPrecision=45;camera.panningSensibility=0;camera.inertia=.82;camera.fov=1.04;scene.activeCamera=camera;
  const castleMarker=new BABYLON.TransformNode("castle-discovery-ring-hidden",scene);
  const shopMarker=new BABYLON.TransformNode("emporium-discovery-ring-hidden",scene);
  // Receive soft contact shadows across the main walkable surfaces.
  [ground,plaza,path].forEach(m=>m.receiveShadows=true);
  // Hub floor is created inside the isolated hub block; retrieve it by name here.
  const hubFloorMesh=scene.getMeshByName("arrival-hub");if(hubFloorMesh)hubFloorMesh.receiveShadows=true;
  // Keep the shadow map focused on the landmark silhouettes and player for browser performance.
  scene.meshes.forEach(m=>{
    if(m.name.startsWith("facade") || m.name.startsWith("upper-floor") || m.name==="roofline" || m.name==="tree-trunk" || m.name==="tree-crown" || ["turret","spire","castle-main","castle-central","castle-left-wing","castle-right-wing","entrance-pier"].includes(m.name)){
      shadows.addShadowCaster(m);
    }
  });
  player.getChildMeshes().filter(m=>/avatar-(vintage-tee-body|tailored-jacket|head|hair-cap|swept-quiff|forearm|upper-arm|thigh|calf|shoe-upper|shoe-sole|long-lock|royal-cloak|hair-bun|textured-tousle|soft-curl|high-curls|round-ear|tee-sleeve|bare-arm|shorts)|^anatomical-(face|hair-short02|hair-bob02|hair-long01|fitted-crop)$/.test(m.name)).forEach(m=>shadows.addShadowCaster(m));
  // Fine architectural trim makes the shopfronts read as built structures rather than plain blocks.
  scene.meshes.filter(m=>m.name==="shop-window-lower" || m.name==="window").forEach((m,i)=>{
    const frame=BABYLON.MeshBuilder.CreateBox("window-frame-detail",{width:m.getBoundingInfo().boundingBox.extendSize.x*2+.24,height:m.getBoundingInfo().boundingBox.extendSize.y*2+.24,depth:.12},scene);
    frame.position.copyFrom(m.position); frame.position.z+=.13; frame.parent=m.parent; frame.material=gold;
  });
  // Small paving joints add scale and definition to the arrival plaza and Main Street.
  const jointMat=mat(scene,"paving-joints","#b6aa96");
  for(let z=-14;z<=82;z+=4){
    const joint=BABYLON.MeshBuilder.CreateBox("paving-joint",{width:21.7,height:.018,depth:.035},scene);
    joint.position.set(0,.065,z); joint.material=jointMat;
  }
  let hiddenMickeyFront=null;
  if(hasGardens&&mainStreet&&fantasyland)try{hiddenMickeyFront=buildHiddenMickeyMarkers(scene,"front",{player});}catch(error){console.warn("Hidden Mickey details unavailable",error);}
  return {scene,frontStatic,approach,arrivalStream,player,camera,castleMarker,shopMarker,leftGatePivot,rightGatePivot,avatarParts,benches,hiddenMickeyFront,hasGardens,hasFantasia,hasHotel,advertising,village,parisCastle,castlePlaza,fantasyland,fantasylandRoom,smallWorldRoom,pirates,jungleDock,castleGroundFloor,admission,town,streetscape,lobby,caseys,storybook,emporium,boutique,disneyCo,candy,motors,imports,sirMickeys,castleTour,parkGuides,pendingParkGuides,mainStreet,arcades,caseysTerrace};
}

function createFallbackAvatar(scene,player){
  const skin=mat(scene,"fallback-skin",state.avatar.skin),hair=mat(scene,"fallback-hair",state.avatar.hair),outfit=mat(scene,"fallback-outfit",state.avatar.outfit),trousers=mat(scene,"fallback-trousers",state.avatar.trousers),shoe=mat(scene,"fallback-shoes","#513c31"),eye=mat(scene,"fallback-eyes","#242a34");
  const sph=(n,x,y,z,w,h,d,m,parent=player)=>{const o=BABYLON.MeshBuilder.CreateSphere(n,{diameter:1,segments:16},scene);o.position.set(x,y,z);o.scaling.set(w,h,d);o.material=m;o.parent=parent;o.isPickable=false;return o;};
  sph("fallback-body",0,1.72,0,.76,1.13,.48,outfit);
  sph("fallback-head",0,2.65,.02,.74,.78,.67,skin);sph("fallback-hair",0,2.96,-.035,.76,.31,.68,hair);
  sph("fallback-neck",0,2.25,0,.26,.32,.26,skin);
  for(const x of [-.145,.145])sph("fallback-eye",x,2.7,.329,.063,.075,.033,eye);
  const legPivots=[],armPivots=[];
  for(const side of [-1,1]){
    const leg=new BABYLON.TransformNode("fallback-leg",scene);leg.position.set(side*.17,1.27,0);leg.parent=player;legPivots.push(leg);
    sph("fallback-trouser",0,-.55,0,.29,1.11,.32,trousers,leg);sph("fallback-boot",0,-1.14,.12,.33,.26,.48,shoe,leg);
    const arm=new BABYLON.TransformNode("fallback-arm",scene);arm.position.set(side*.40,2.08,0);arm.parent=player;armPivots.push(arm);
    sph("fallback-sleeve",side*.065,-.39,0,.27,.9,.27,outfit,arm);sph("fallback-hand",side*.085,-.88,.03,.19,.23,.17,skin,arm);
  }
  return {legPivots,armPivots,elbowPivots:[],kneePivots:[],apply(a){
    for(const [m,key] of [[skin,"skin"],[hair,"hair"],[outfit,"outfit"],[trousers,"trousers"]])m.diffuseColor=BABYLON.Color3.FromHexString(a[key]);
  }};
}


function makeEmergencyScene(){
 const scene=new BABYLON.Scene(engine);scene.clearColor=new BABYLON.Color4(.58,.72,.82,1);
 const light=new BABYLON.HemisphericLight("emergency-light",new BABYLON.Vector3(0,1,0),scene);light.intensity=1;
 const floor=BABYLON.MeshBuilder.CreateGround("emergency-ground",{width:100,height:100},scene);floor.material=mat(scene,"emergency-floor","#8b9c86");
 const player=new BABYLON.TransformNode("emergency-player",scene);player.position.set(0,0,10);const avatarParts=createFallbackAvatar(scene,player);
 const camera=new BABYLON.ArcRotateCamera("emergency-camera",-Math.PI/2,1.15,10,new BABYLON.Vector3(0,1.5,10),scene);camera.attachControl(canvas,true);scene.activeCamera=camera;
 const marker=new BABYLON.TransformNode("emergency-castle-marker-hidden",scene);
 const shopMarker=new BABYLON.TransformNode("emergency-shop-marker-hidden",scene);
 const leftGatePivot=new BABYLON.TransformNode("emergency-left-gate",scene),rightGatePivot=new BABYLON.TransformNode("emergency-right-gate",scene);
 const jet=BABYLON.MeshBuilder.CreateCylinder("fountain-jet",{height:1,diameter:.1},scene);jet.position.y=2;
 const top=BABYLON.MeshBuilder.CreateSphere("fountain-top",{diameter:.4},scene);top.position.y=2.7;
 return {scene,player,camera,avatarParts,castleMarker:marker,shopMarker,leftGatePivot,rightGatePivot};
}

function makeRecoveryScene(){
  const scene=new BABYLON.Scene(engine);
  scene.clearColor=new BABYLON.Color4(.58,.72,.82,1);
  const light=new BABYLON.HemisphericLight("recovery-light",new BABYLON.Vector3(0,1,0),scene);light.intensity=1;
  const ground=BABYLON.MeshBuilder.CreateGround("recovery-ground",{width:180,height:180},scene);ground.material=mat(scene,"recovery-grass","#64866a");
  const plaza=BABYLON.MeshBuilder.CreateGround("recovery-plaza",{width:78,height:58},scene);plaza.position.set(0,.03,112);plaza.material=mat(scene,"recovery-paving","#c9c0ad");
  const fountain=BABYLON.MeshBuilder.CreateCylinder("fountain-base",{height:1,diameter:12,tessellation:32},scene);fountain.position.set(0,.5,112);fountain.material=mat(scene,"recovery-stone","#b6a17c");
  const water=BABYLON.MeshBuilder.CreateCylinder("fountain-water",{height:.3,diameter:10,tessellation:32},scene);water.position.set(0,1,112);water.material=mat(scene,"recovery-water","#6eabc0");
  const fountainJet=BABYLON.MeshBuilder.CreateCylinder("fountain-jet",{height:2,diameter:.18,tessellation:12},scene);fountainJet.position.set(0,2.5,112);fountainJet.material=mat(scene,"recovery-jet","#e8c77b");
  const fountainTop=BABYLON.MeshBuilder.CreateSphere("fountain-top",{diameter:.8,segments:12},scene);fountainTop.position.set(0,3.5,112);fountainTop.material=mat(scene,"recovery-top","#e8c77b");
  const player=new BABYLON.TransformNode("player",scene);player.position.set(0,0,123);player.rotation.y=Math.PI;
  const avatarParts=createDetailedAvatar(scene,player);
  const camera=new BABYLON.ArcRotateCamera("recovery-third-person-camera",Math.PI/2,1.358,13,new BABYLON.Vector3(0,1.5,123),scene);camera.attachControl(canvas,true);camera.lowerRadiusLimit=7;camera.upperRadiusLimit=20;camera.lowerBetaLimit=.55;camera.upperBetaLimit=1.48;camera.panningSensibility=0;camera.inertia=.82;
  const marker=new BABYLON.TransformNode("recovery-marker-hidden",scene);
  const shopMarker=new BABYLON.TransformNode("recovery-shop-marker-hidden",scene);
  const leftGatePivot=new BABYLON.TransformNode("recovery-left-gate",scene),rightGatePivot=new BABYLON.TransformNode("recovery-right-gate",scene);
  return {scene,player,camera,castleMarker:marker,shopMarker,leftGatePivot,rightGatePivot,avatarParts};
}
let sceneRecoveryError=null;
let world,meetGreets=null,fireworksUI=null,guestFireworksSession=null;
let snowWhiteSession=null,snowWhiteRide=null;
let smallWorldSession=null;
try{world=await makeScene();}catch(error){sceneRecoveryError=error;console.error("Virtual Kingdom scene recovery:",error);try{world=makeRecoveryScene();}catch(recoveryError){console.error("Recovery scene failed:",recoveryError);world=makeEmergencyScene();}}



applySettings();
let previewEngine=null,previewScene=null,previewParts=null,lanyardEditor=null;
function applyAvatarAppearance(){
  world.avatarParts.apply(state.avatar);
  if(previewParts)previewParts.apply(state.avatar);
  syncFavoritePins();
}
function syncFavoritePins(){
  world?.avatarParts?.setLanyardPins?.(getFavorites());
  if(!publicCharacterProfile?.isOpen())previewParts?.setLanyardPins?.(getFavorites());
}
function initAvatarPreview(profileCanvas=null,remoteLook=null){
  const profileMode=!!profileCanvas;
  const lanyardMode=()=>!!lanyardEditor?.isOpen();
  const profileIsOpen=()=>creator.contains(profileCanvas)?!creator.classList.contains("hidden"):remoteLook?publicCharacterProfile?.isOpen():characterProfile?.isOpen()||lanyardMode();
  if(profileMode?!profileIsOpen():creator.classList.contains("hidden"))return;
  const canvas=profileCanvas||document.getElementById("creator-preview-canvas");
  if(!canvas||previewEngine||!BABYLON.Engine.isSupported())return;
  try{
    previewEngine=new BABYLON.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:true});
    previewEngine.setHardwareScalingLevel(1/(profileMode?Math.max(.85,renderScale()):renderScale()));
    previewScene=new BABYLON.Scene(previewEngine);previewScene.shadowsEnabled=prefs.shadows&&!safeGraphics();
    previewScene.clearColor=(studio||profileMode)?new BABYLON.Color4(0,0,0,0):new BABYLON.Color4(.13,.19,.27,1);
    const hemi=new BABYLON.HemisphericLight("preview-hemi",new BABYLON.Vector3(0,1,0),previewScene);hemi.intensity=.61;hemi.groundColor=new BABYLON.Color3(.30,.27,.25);
    const key=new BABYLON.DirectionalLight("preview-key",new BABYLON.Vector3(-.45,-.8,-.7),previewScene);key.position.set(3,5,6);key.intensity=.58;
    const rim=new BABYLON.DirectionalLight("preview-rim",new BABYLON.Vector3(.4,-.5,.8),previewScene);rim.intensity=.36;rim.diffuse=new BABYLON.Color3(.78,.87,1);
    const floor=BABYLON.MeshBuilder.CreateGround("preview-floor",{width:30,height:30},previewScene);floor.material=mat(previewScene,"preview-floor-mat","#34495d");floor.position.y=-.01;floor.receiveShadows=true;
    if(studio)studio.lightRoom(previewScene,hemi,key,rim,floor);
    if(profileMode)floor.setEnabled(false);
    const root=new BABYLON.TransformNode("preview-avatar-root",previewScene);
    if(remoteLook){
      // Reuse the exact public peer renderer; never apply or modify local avatar state.
      const rig=createPeerAvatar(previewScene,remoteLook,null,{studio,highDetail:true,favoritePins:publicCharacterProfileData?.favoritePins||[]});
      rig.root.parent=root;
      previewParts={apply:()=>{},updatePose:dt=>rig.step(dt,false,false),disposeRemote:()=>rig.dispose()};
    }else{previewParts=createDetailedAvatar(previewScene,root);if(lanyardMode())previewParts.setLanyard?.(true);}
    const camera=new BABYLON.ArcRotateCamera("preview-camera",Math.PI/2+(studio?.32:.21),1.46,5.9,new BABYLON.Vector3(0,1.53,0),previewScene);
    camera.fov=.65;camera.lowerRadiusLimit=studio?1.12:1.6;camera.upperRadiusLimit=profileMode?15:8;camera.lowerBetaLimit=.8;camera.upperBetaLimit=1.75;camera.wheelPrecision=70;camera.panningSensibility=0;camera.attachControl(canvas,true);previewScene.activeCamera=camera;
    if(prefs.shadows&&!safeGraphics()){
      const shadows=new BABYLON.ShadowGenerator(512,key);shadows.useBlurExponentialShadowMap=true;shadows.blurKernel=12;
      root.getChildMeshes().filter(m=>m.getTotalVertices()>100).forEach(m=>shadows.addShadowCaster(m));
    }
    previewEngine.resize();if(profileMode){const tall=hasTallWearableHat((remoteLook||state.avatar).hat);camera.setTarget(new BABYLON.Vector3(0,tall?1.68:1.55,0));camera.radius=Math.max(tall?6.12:5.6,(tall?2.35:2.15)/Math.max(.38,previewEngine.getAspectRatio(camera)));camera.alpha=Math.PI/2+.16;if(lanyardMode()){camera.setTarget(new BABYLON.Vector3(0,2.18,0));camera.radius=Math.max(2.65,1.3/Math.max(.38,previewEngine.getAspectRatio(camera)));camera.alpha=Math.PI/2+.05;camera.beta=1.52;}}else focusPreview(framingFace);
    let jumpClock=0;
    previewEngine.runRenderLoop(()=>{
      if(!previewScene||(profileMode?!profileIsOpen():creator.classList.contains("hidden")))return;
      const dt=Math.min(.05,previewEngine.getDeltaTime()/1000);
      if(profileMode){previewParts?.updatePose?.(dt,0,false,false);previewScene.render();return;}
      if(turning)camera.alpha+=dt*.83;
      const move=previewMotion?.value;
      const run=move==="Run",speed=run?10:move==="Walk"?6:0;
      jumpClock=move==="Jump"?(jumpClock+dt)%1.75:0;
      const t=Math.min(1,jumpClock/.79);
      root.position.y=.67*4*t*(1-t);
      if(studio)floor.visibility=.93-.8*root.position.y;
      if(move==="Wave")previewParts?.wave?.();
      previewParts?.updatePose?.(dt,speed,run,root.position.y>.001);
      previewScene.render();
    });
  }catch(error){console.error("Character preview unavailable:",error);disposeAvatarPreview();}
}
function disposeAvatarPreview(){
  // Release the main render loop even if preview disposal fails.
  const engineToClose=previewEngine,sceneToClose=previewScene,partsToClose=previewParts;
  previewEngine=null;previewScene=null;previewParts=null;
  if(!engineToClose)return;
  try{
    engineToClose.stopRenderLoop();
    partsToClose?.disposeLanyardPins?.();partsToClose?.disposeRemote?.();
    sceneToClose?.dispose();
  }catch(error){console.warn("Preview scene cleanup failed",error);}
  try{engineToClose.dispose();}
  catch(error){console.warn("Preview engine cleanup failed",error);}
}
window.addEventListener("resize",()=>{
  if(!previewEngine)return;
  const fullProfile=characterProfile?.isOpen()||publicCharacterProfile?.isOpen()||lanyardEditor?.isOpen();
  previewEngine.setHardwareScalingLevel(1/(fullProfile?Math.max(.85,renderScale()):renderScale()));
  previewEngine.resize();
  if(lookEditor){lookEditor.resize();return;}
  if(lanyardEditor?.isOpen()){const c=previewScene?.activeCamera;if(c){c.setTarget(new BABYLON.Vector3(0,2.18,0));c.radius=Math.max(2.65,1.3/Math.max(.38,previewEngine.getAspectRatio(c)));}}else if(fullProfile){const c=previewScene?.activeCamera,look=publicCharacterProfile?.isOpen()?publicCharacterProfileData?.avatar:state.avatar,tall=hasTallWearableHat(look?.hat);if(c){c.setTarget(new BABYLON.Vector3(0,tall?1.68:1.55,0));c.radius=Math.max(tall?6.12:5.6,(tall?2.35:2.15)/Math.max(.38,previewEngine.getAspectRatio(c)));}}else if(studio&&!framingFace)focusPreview(false);
});
try{const progress=JSON.parse(readSave("vk-progress")||"null");if(progress){if(Number.isFinite(progress.coins))state.coins=Math.max(0,progress.coins);if(Array.isArray(progress.ownedItems))state.ownedItems=progress.ownedItems.filter(x=>typeof x==="string");state.meetGreetings=greetingIds(progress.meetGreetings);if(Number.isInteger(progress.fireworksBest)&&progress.fireworksBest>=0&&progress.fireworksBest<=36000)state.fireworksBest=progress.fireworksBest;state.fireworksPlayed=progress.fireworksPlayed===true;state.fireworksProgress=normalizeProgress({...progress.fireworksProgress,best:state.fireworksBest,hasPlayed:state.fireworksPlayed});if(Number.isFinite(progress.esmeraldaVisitAt)&&progress.esmeraldaVisitAt>0)state.esmeraldaVisitAt=progress.esmeraldaVisitAt;if(Number.isFinite(progress.dragonVisitAt)&&progress.dragonVisitAt>0)state.dragonVisitAt=progress.dragonVisitAt;if(typeof progress.snowWhiteRideDay==="string")state.snowWhiteRideDay=progress.snowWhiteRideDay;if(typeof progress.smallWorldRideDay==="string")state.smallWorldRideDay=progress.smallWorldRideDay;if(Array.isArray(progress.discoveries))progress.discoveries.forEach(x=>{if(["castle","emporium"].includes(x))state.discoveries.add(x);});ui.coins.textContent=state.coins;updateQuest();}}catch(_){}
// An explicitly empty lanyard is a valid saved choice, not an old save.
let hasSavedPins=false,hasSavedFavorites=false;
try{
  const inv=JSON.parse(readSave("vk-inventory")||"null");
  if(inv){
    if(Array.isArray(inv.pins)){hasSavedPins=true;state.pins=[...new Set(inv.pins.filter(id=>!!pinById(id)))];}
    state.displayedPins=Array.isArray(inv.displayedPins)
      ? [...new Set(inv.displayedPins.filter(id=>state.pins.includes(id)))].slice(0,15)
      : state.pins.slice(0,3);
    if(state.displayedPins.includes(inv.activePin))state.activePin=inv.activePin;
    if(Array.isArray(inv.favoritePins)){hasSavedFavorites=true;state.favoritePins=[...new Set(inv.favoritePins.filter(id=>state.pins.includes(id)))].slice(0,5);}
    state.tradeOfferPins=normalizeLanyard(inv.tradeOfferPins,"offers",state.pins);
    if(Array.isArray(inv.items))state.inventoryItems=inv.items;
  }
}catch(_){}
if(!hasSavedPins){const legacy={"Castle Discovery Pin":"castle-pin","Café Belle Pin":"cafe-pin","Discovery Arcade Pin":"arcade-pin","Castle Gifts Pin":"gifts-pin","Bakery Treat Pin":"bakery-pin"};try{const old=JSON.parse(readSave("vk-progress")||"null");if(Array.isArray(old?.pins)){state.pins=old.pins.map(x=>legacy[x]).filter(Boolean);state.displayedPins=state.pins.slice(0,Math.min(3,state.pins.length));}}catch(_){}}
if(!hasSavedFavorites)state.favoritePins=state.displayedPins.slice(0,5);
if(!state.activePin&&state.displayedPins.length)state.activePin=state.displayedPins[0];
if(localGuestPreview&&grantCharacterMaster(state))saveProgress();

applySavedLook();setupCharacterCreator();applyAvatarAppearance();
let titlePortal=null;
function displayAccountStatus(){
  const entry=entryGateView({account,profile:onlineProfile,candidateUserId,suspended:accountSuspended,studio:studioRequested,localPreview:localGuestPreview,profileLoading});
  const title=el("click-to-play"),note=el("account-state"),action=el("account-action"),register=el("account-register");
  if(!worldEntered&&!el("splash-screen").classList.contains("splash-dismissed")){
    title.textContent=entry.entryText;title.hidden=!entry.showEntry;title.classList.toggle("hidden",!entry.showEntry);
    title.disabled=entry.entryDisabled;title.classList.toggle("online-title-action",entry.signedIn);title.classList.toggle("title-guest",entry.preview);
    if(action){action.hidden=!!studioRequested;action.disabled=!account;action.textContent=entry.signedIn?"My Account":"Sign In";}
    if(register){register.hidden=!!studioRequested||entry.signedIn||!account?.configured;register.disabled=!account;}
    if(note)note.textContent=entry.note;
    titlePortal?.update(entry);
  }
}
function acceptProfile(raw,{avatar=false}={}){
  const profile=normalizeProfile(raw,{validPin:id=>!!pinById(id),validClothing:id=>Object.hasOwn(clothing,id)});
  if(!profile)return false;
  if(onlineMode&&onlineProfile&&profile.version<onlineProfile.version)return false;
  onlineProfile=profile;
  if(onlineMode){
    applyAccountEconomy(state,profile);
    if(avatar){
      for(const k of Object.keys(originalDetails))delete originalDetails[k];
      Object.assign(state.avatar,newAccountAvatar);state.avatar.starter=null;
      if(profile.avatar)applySavedLook(profile.avatar);
      for(const [k] of Object.entries(appearance)){const select=el("creator-"+(k==="hairStyle"?"hair-style":k));if(select)select.value=state.avatar[k];}
      facePicker?.sync();room?.sync();
      el("creator-name").value=state.avatar.name;
      applyAvatarAppearance();
    }
    syncFavoritePins();lanyardEditor?.update();
    ui.coins.textContent=state.coins;updateQuest();
    if(characterProfile?.isOpen())characterProfile.update(characterProfileData());
  }
  displayAccountStatus();return true;
}
function startGameMode(wantsOnline){
  if(el("splash-screen").classList.contains("splash-dismissed"))return;
  if(!canEnterPark(wantsOnline,{account,profile:onlineProfile,candidateUserId,suspended:accountSuspended,studio:studioRequested,localPreview:localGuestPreview})){showToast("Sign in and load your account to enter the park.");return;}
  showEntryLoading("entry",85,"Preparing your character…");
  areaMusic.unlock(entranceMusicState());
  onlineMode=!!wantsOnline;
  if(onlineMode){onlineUserId=account.session.user.id;state.gateOpened=false;acceptProfile(onlineProfile,{avatar:true});accountStatus=onlineConfig.multiplayerEnabled?"Connecting…":"Cloud account · multiplayer pending";}
  else{onlineUserId=null;accountStatus="Guest";}
  account?.close();account?.setLocked(true);
  const splash=el("splash-screen");splash.classList.add("splash-dismissed");
  window.setTimeout(()=>splash.classList.add("hidden"),650);
  if(state.avatar.starter&&!studioRequested){
    world.scene.onAfterRenderObservable.addOnce(()=>hideEntryLoading());
    showEntryLoading("entry",96,"Arriving at the Esplanade…");
    enterWorld();
  }else{openCreator();hideEntryLoading();}
  displayAccountStatus();
}
function stopOnlineWorld(){
  disposeMagicalShuttle("session-end");
  if(activePanelType==="park-quest")hidePanel();else parkQuestPanel?.close();
  railroadJourney?.cancel();railroadUI?.close();
  hiddenMickey?.close({restoreFocus:false});
  const current=multiplayer;multiplayer=null;current?.destroy({leave:account?.session?.user?.id===onlineUserId});socialUI?.setEnabled(false);
}
function startOnlineWorld(){
  if(!onlineConfig.multiplayerEnabled||accountSuspended||!onlineMode||!worldEntered||multiplayer||!account?.client||account.session?.user?.id!==onlineUserId)return;
  try{
    if(!socialUI)socialUI=createSocialUI({host:el("game-shell"),
      tradeAction:(op,request)=>multiplayer?.tradeAction(op,request)??Promise.resolve({status:"unavailable"}),
      getPins:()=>getTradeOffers(),getOwnedPins:()=>state.pins,getSelfProfile:characterProfileData,joinFriend:joinParkFriend,
      community:async(op,args)=>{
        if(!onlineMode||!account?.client||account.session?.user?.id!==onlineUserId)return null;
        const {data,error}=await account.client.rpc("vk_community",{p_action:op,...args});
        return error?null:data;
      },
      sendChat:text=>multiplayer?.sendChat(text)??Promise.resolve({status:"unavailable"}),
      friendAction:(id,action)=>multiplayer?.friendAction(id,action)??Promise.resolve({status:"unavailable"}),
      reportMessage:id=>multiplayer?.reportMessage(id)??Promise.resolve({status:"unavailable"}),
      getPeerProfile:id=>onlineMode&&account?.session?.user?.id===onlineUserId?fetchPublicCharacter(account.client,id):Promise.resolve(null),
      viewCharacter:openPublicCharacterProfile,
      toast:showToast,
      onTyping:focused=>{releaseAllControls();jumpQueued=false;if(!focused)settleChatParkResize();},
      onLeaveComposer:()=>{releaseAllControls();jumpQueued=false;settleChatParkResize();if(fireworksUI?.isSocialLobby())fireworksUI.focusLobby();else if(worldControlsAvailable())canvas.focus({preventScroll:true});},
      onOpen:()=>{if(railroadUI?.isOpen||railroadJourney?.active||fantasylandStreaming?.busy||jungleUI?.isOpen()||caseysChallengeActive()||admissionScan||settings.open||piratesUI?.isOpen||snowWhiteSession||smallWorldSession||(fireworksUI?.isOpen()&&!fireworksUI.isSocialLobby())||characterProfile?.isOpen()||!creator.classList.contains("hidden")||interaction||meetGreets?.active){return false;}hidePanel();releaseAllControls();jumpQueued=false;el("game-shell").classList.add("social-open");},
      onClose:()=>{publicCharacterProfile?.close();el("game-shell").classList.remove("social-open");releaseAllControls();jumpQueued=false;settleChatParkResize();if(fireworksUI?.isSocialLobby())fireworksUI.focusLobby();else if(!characterProfile?.isOpen()&&creator.classList.contains("hidden"))canvas.focus({preventScroll:true});}
    });
    socialUI.setEnabled(true);socialUI.setConnection({state:"connecting",zone:null});
    let profileRefresh=false;
    multiplayer=createSocialPresence({client:account.client,user:account.session.user,world,roomSync:true,peerFavorites:true,
      rigFactory:(scene,look,onPick,detail)=>createPeerAvatar(scene,look,onPick,{...detail,studio}),
      onStatus:status=>{const st=status?.state;accountStatus=st==="online"?"Online":st==="indoors"?"Online · indoors":st==="unavailable"?"Social features unavailable":st==="offline"?"Online · disconnected":"Connecting…";socialUI?.setConnection(status);displayAccountStatus();},
      onData:data=>{
        socialUI?.setEnabled(true);socialUI?.setData(data);
        // An exchange can settle on the other guest's connection. Recover
        // missed receipts from the account version, even after a reconnect.
        if(!profileRefresh&&onlineProfile&&data.profileVersion>onlineProfile.version){
          const source=multiplayer;
          profileRefresh=true;
          onlineCall(()=>account.loadProfile()).then(()=>{
            if(source!==multiplayer)return;
            socialUI?.refreshInventory();
            if(!ui.panel.classList.contains("hidden")&&["lanyard","backpack"].includes(activePanelType))openPanel(activePanelType);
          }).catch(()=>{}).finally(()=>{profileRefresh=false;});
        }
      },
      onSpeech:(...args)=>socialUI?.projectSpeech(...args),
      onPeer:peer=>{if(worldControlsAvailable()||fireworksUI?.isSocialLobby())socialUI?.showPeer(peer);}
    });
    displayAccountStatus();
  }catch(error){socialUI?.setConnection({state:"offline",zone:null});accountStatus="Online play unavailable";displayAccountStatus();}
}
function onlineCall(task){
  if(accountSuspended||!onlineMode||!account?.session||account.session.user.id!==onlineUserId)return Promise.reject(new Error("Online session unavailable"));
  return accountQueue.run(async()=>{
    if(account.session?.user?.id!==onlineUserId)throw new Error("Online session unavailable");
    return task();
  });
}
async function onlineEconomy(kind,id){
  try{
    const r=await onlineCall(()=>account.economy(kind,id));
    if(!r?.profile||!acceptProfile(r.profile))return null;
    return r;
  }catch(error){showToast("Online progress could not be updated. Please try again.");return null;}
}
async function onlineSaveLook(look=state.avatar){
  const avatar={...originalDetails,...look},displayed=[...state.displayedPins],active=state.activePin;
  try{
    const result=await onlineCall(()=>account.saveProfile(avatar,displayed,active));
    // An older/mismatched backend must not silently replace a newly selected preset.
    if(!result||result.avatar?.face!==avatar.face)return false;
    return acceptProfile(result,{avatar:true});
  }catch(error){return false;}
}
function onlineSaveLanyard(){
  const avatar={...originalDetails,...state.avatar},displayed=[...state.displayedPins],active=state.activePin;
  return onlineCall(()=>account.saveProfile(avatar,displayed,active)).then(result=>{
    if(result)acceptProfile(result);
    if(!ui.panel.classList.contains("hidden")&&["lanyard","backpack"].includes(activePanelType))openPanel(activePanelType);
  }).catch(()=>{
    if(onlineProfile)acceptProfile(onlineProfile);
    if(!ui.panel.classList.contains("hidden")&&["lanyard","backpack"].includes(activePanelType))openPanel(activePanelType);
    showToast("Could not save your online lanyard. Previous selection restored.");
  });
}
async function loadCandidateProfile(session){
  const id=session?.user?.id;
  if(!id||!account||worldEntered||el("splash-screen").classList.contains("splash-dismissed"))return;
  if(candidateUserId!==id){accountSuspended=false;candidateUserId=id;onlineProfile=null;profileLoadPromise=null;}
  if(profileLoadPromise)return profileLoadPromise;
  if(onlineProfile)return onlineProfile;
  profileLoading=true;displayAccountStatus();
  const work=account.loadProfile().then(p=>{
    if(candidateUserId===id&&account.session?.user?.id===id&&!worldEntered)acceptProfile(p);
    return p;
  }).catch(()=>null).finally(()=>{
    if(profileLoadPromise===work){profileLoadPromise=null;profileLoading=false;displayAccountStatus();}
  });
  profileLoadPromise=work;return work;
}
function setupOnlineAccount(){
  if(studioRequested){displayAccountStatus();return;}
  const callbacks={
    onProfile:(profile,context)=>{
      if(onlineMode&&context?.userId===onlineUserId)acceptProfile(profile);
      else if(!worldEntered&&context?.userId===candidateUserId&&account?.session?.user?.id===candidateUserId)acceptProfile(profile);
    },
    onSession:(session)=>{
      if(onlineMode&&(!session||session.user?.id!==onlineUserId)){
        stopOnlineWorld();accountStatus="Signed out";location.reload();return;
      }else if(onlineMode&&session)startOnlineWorld();
      else if(session&&!worldEntered)loadCandidateProfile(session);
      else if(!session){accountSuspended=false;candidateUserId=null;onlineProfile=null;profileLoadPromise=null;profileLoading=false;}
      displayAccountStatus();
    },
    onStatus:()=>displayAccountStatus(),
    onError:message=>{if(message==="Your park account is suspended."){accountSuspended=true;onlineProfile=null;stopOnlineWorld();accountStatus="Account suspended";if(onlineMode){location.reload();return;}displayAccountStatus();showToast(message);}else if(worldEntered&&onlineMode)showToast("Online service unavailable. Try the action again when connected.");}
  };
  if(preparedEntry){
    account=preparedEntry.account;preparedEntry.adopt(callbacks);
    candidateUserId=account?.session?.user?.id??null;accountSuspended=preparedEntry.suspended;
    if(candidateUserId&&preparedEntry.owner===candidateUserId&&preparedEntry.profile&&!accountSuspended)acceptProfile(preparedEntry.profile);
    else if(candidateUserId&&!accountSuspended)loadCandidateProfile(account.session);
    displayAccountStatus();return;
  }
  account=createAccountController({mount:el("game-shell"),trigger:el("account-action"),registerTrigger:el("account-register"),...callbacks});
  displayAccountStatus();
  Promise.resolve(account.bootstrap()).then(session=>{if(session)loadCandidateProfile(session);displayAccountStatus();}).catch(displayAccountStatus);
}
const preparedEntry=consumeEntrySession();
titlePortal=preparedEntry?.portal??mountPortal({getAccount:()=>account,news:parkNews});
if(studioRequested&&preparedEntry)preparedEntry.adopt({onStatus:displayAccountStatus});
setupOnlineAccount();
export function enterFromPortal(intent){
 if(!intent||intent.wantsOnline&&account?.session?.user?.id!==intent.owner)return false;
 if(!canEnterPark(!!intent.wantsOnline,{account,profile:onlineProfile,candidateUserId,suspended:accountSuspended,studio:studioRequested,localPreview:localGuestPreview}))return false;
 startGameMode(!!intent.wantsOnline);return true;
}
// Refresh canonical balances and detect a suspension during an active session.
setInterval(()=>{if(onlineMode&&!accountSuspended&&account?.session&&!document.hidden)account.loadProfile().catch(()=>{});},45000);
const enterButton=document.getElementById("enter-park");
const lobbyButton=document.getElementById("hotel-lobby-action");
const caseysButton=document.getElementById("caseys-action");
const storyButton=document.getElementById("storybook-action");
const emporiumButton=document.getElementById("emporium-action");
const snowWhiteButton=document.getElementById("snow-white-action");
const snowWhiteHUD=document.getElementById("snow-white-ride-hud");
const snowWhiteExit=document.getElementById("snow-white-exit");
function canBoardSnowWhite(){
 const p=world.player.position;return !!world.fantasylandRoom?.root&&state.gateOpened&&!indoorRoom()&&!seated&&worldControlsAvailable()&&nearSnowWhiteEntrance(p.x,p.z);
}
function rideClock(seconds){const n=Math.max(0,Math.ceil(seconds));return Math.floor(n/60)+":"+String(n%60).padStart(2,"0");}
function paintSnowWhite(p){
 const title=el("snow-white-scene"),clock=el("snow-white-clock");
 if(title.textContent!==p.sceneTitle)title.textContent=p.sceneTitle;
 const t=rideClock(p.duration-p.elapsed);if(clock.textContent!==t)clock.textContent=t;
 el("snow-white-progress").value=p.progress;
}
// The elaborate show rooms do not stay GPU-resident after a compact guest
// exits, finishes or cannot board. Desktop retains the existing replay cache.
function releasePreparedSnowWhite(){
 if(!(safeGraphics()||!!window.matchMedia?.("(pointer: coarse)")?.matches||engine.getCaps().maxTextureSize<2048)||!snowWhiteRide)return;
 const prepared=snowWhiteRide;snowWhiteRide=null;try{prepared.dispose();}catch(error){console.warn("Snow White scenery cleanup deferred",error);}
}
function restoreSnowWhite(s){
 const sc=world.scene,b=s.backup,c=world.camera;
 if(b){if(coveredCamera){c.lowerRadiusLimit=coveredCamera.lower;c.upperRadiusLimit=coveredCamera.upper;c.lowerBetaLimit=coveredCamera.lowerBeta;coveredCamera=null;}sc.activeCamera=c;s.camera?.dispose();c.attachControl(canvas,true);sc.fogMode=b.fog;sc.clearColor=b.clear;for(const [l,i] of b.lights)l.intensity=i;if(b.sky)b.sky.setEnabled(b.skyEnabled);
  world.player.setEnabled(true);world.player.position.set(snowWhiteReturn.x,0,snowWhiteReturn.z);world.player.rotation.y=0;c.alpha=-Math.PI/2;c.beta=1.32;c.radius=7;c.target.set(snowWhiteReturn.x,1.5,snowWhiteReturn.z);c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;c.getViewMatrix(true);
 }
 el("game-shell").classList.remove("snow-white-riding");snowWhiteHUD.classList.add("hidden");snowWhiteExit.disabled=false;snowWhiteButton.disabled=false;releaseAllControls();jumpQueued=false;heading=null;verticalVelocity=0;canvas.focus({preventScroll:true});
 releasePreparedSnowWhite();
}
async function prepareSnowWhite(s,sc){
 const overlay=el("castle-zone-loading"),caption=overlay?.querySelector(".castle-loading-caption"),title=caption?.querySelector("strong"),subtitle=caption?.querySelector("small");
 const shell=el("game-shell"),wasHidden=overlay?.classList.contains("hidden"),wasZone=shell.classList.contains("zone-loading"),oldZone=overlay?.dataset.zone,oldTitle=title?.textContent,oldSub=subtitle?.textContent,oldProgress=overlay?.style.getPropertyValue("--zone-progress");
 const controller=new AbortController();s.prepareAbort=controller;
 let cancel=null;
 if(overlay&&caption){
  overlay.dataset.zone="fantasyland";overlay.style.setProperty("--zone-progress","0%");if(title)title.textContent="Preparing Snow White";if(subtitle)subtitle.textContent="Loading show rooms…";
  cancel=document.createElement("button");cancel.type="button";cancel.textContent="Cancel";cancel.setAttribute("aria-label","Cancel Snow White preparation");cancel.style.cssText="margin-top:12px;border:1px solid rgba(255,222,166,.8);border-radius:999px;background:rgba(14,26,40,.9);color:#ffe7b0;padding:10px 24px;font:600 14px system-ui;pointer-events:auto;cursor:pointer;";
  cancel.addEventListener("click",()=>{cancel.disabled=true;cancel.textContent="Cancelling…";controller.abort();});caption.appendChild(cancel);
  overlay.classList.remove("hidden");shell.classList.add("zone-loading");cancel.focus({preventScroll:true});
 }
 try{
  const prepared=await createSnowWhiteRideAsync(sc,{signal:controller.signal,onComplete:()=>finishSnowWhite(),onAbort:()=>{},onProgress:p=>{
   if(overlay)overlay.style.setProperty("--zone-progress",Math.round(p.progress*100)+"%");
   if(subtitle)subtitle.textContent=(p.phase==="ready"?"Ready to board":p.title+" · "+p.completed+"/"+p.total);
  }});
  if(controller.signal.aborted||snowWhiteSession!==s||onlineMode!==s.online||onlineUserId!==s.userId){prepared.dispose();const error=Error("Snow White preparation cancelled");error.name="AbortError";throw error;}
  return prepared;
 }finally{
  cancel?.remove();delete s.prepareAbort;
  if(overlay){if(wasHidden)overlay.classList.add("hidden");if(oldZone===undefined)delete overlay.dataset.zone;else overlay.dataset.zone=oldZone;if(oldProgress)overlay.style.setProperty("--zone-progress",oldProgress);else overlay.style.removeProperty("--zone-progress");}
  if(title)title.textContent=oldTitle;if(subtitle)subtitle.textContent=oldSub;if(!wasZone)shell.classList.remove("zone-loading");
 }
}
async function startSnowWhite(){
 if(snowWhiteSession||!canBoardSnowWhite())return;
 const s={phase:"starting",online:onlineMode,userId:onlineUserId,token:null},sc=world.scene;
 snowWhiteSession=s;snowWhiteButton.disabled=true;releaseAllControls();jumpQueued=false;
 try{
  if(!snowWhiteRide)snowWhiteRide=await prepareSnowWhite(s,sc);
  if(s.online){
   let a=await onlineCall(()=>account.rideStart());if(a.status==="other_ride_active"){
    if(!smallWorldRewardPending)await onlineCall(()=>account.rideAbort(a.activeToken,a.activeRideId)).catch(()=>{});
    showToast("Your previous ride is being closed. Please try again in 10 seconds.");releasePreparedSnowWhite();snowWhiteSession=null;snowWhiteButton.disabled=false;return;
   }if(a.status==="cooldown"){showToast("Next ride available in "+a.remainingSeconds+" seconds.");releasePreparedSnowWhite();snowWhiteSession=null;snowWhiteButton.disabled=false;return;}
   if(!["started","active"].includes(a.status))throw Error("ride unavailable");
   if(snowWhiteSession!==s||onlineUserId!==s.userId)throw Error("account changed");
   s.token=a.token;
   if(Date.parse(a.expiresAt)-Date.parse(a.serverNow)<165000){await onlineCall(()=>account.rideAbort(s.token));showToast("Previous ride expired soon. Please try again in 10 seconds.");releasePreparedSnowWhite();snowWhiteSession=null;snowWhiteButton.disabled=false;return;}
  }
  if(!snowWhiteRide.start({reduceMotion:!!prefs.motion||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches}))throw Error("ride already active");
  const sky=sc.getMeshByName("park-sky"),lights=["sky-light","sun"].map(n=>sc.getLightByName(n)).filter(Boolean).map(l=>[l,l.intensity]);
  s.backup={fog:sc.fogMode,clear:sc.clearColor.clone(),sky,skyEnabled:sky?.isEnabled(),lights};
  for(const [l,i] of lights)l.intensity=i*(l.name==="sun"?.04:.18);if(sky)sky.setEnabled(false);sc.fogMode=BABYLON.Scene.FOGMODE_NONE;sc.clearColor=new BABYLON.Color4(.012,.012,.027,1);
  const pose=snowWhiteRide.pose();s.camera=new BABYLON.FreeCamera("snow-white-ride-camera",pose.cameraPosition.clone(),sc);s.camera.minZ=.05;s.camera.maxZ=120;s.camera.fov=engine.getAspectRatio(s.camera)<1?.86:1.1;s.camera.fovMode=engine.getAspectRatio(s.camera)<1?BABYLON.Camera.FOVMODE_HORIZONTAL_FIXED:BABYLON.Camera.FOVMODE_VERTICAL_FIXED;s.camera.setTarget(pose.cameraTarget);
  world.camera.detachControl(canvas);sc.activeCamera=s.camera;world.player.setEnabled(false);multiplayer?.update({visible:false});
  snowWhiteButton.classList.add("hidden");el("game-shell").classList.add("snow-white-riding");snowWhiteHUD.classList.remove("hidden");snowWhiteExit.disabled=false;s.phase="riding";paintSnowWhite(pose);snowWhiteExit.focus({preventScroll:true});
 }catch(error){
  if(error?.name!=="AbortError")console.warn("Snow White could not start",error);snowWhiteRide?.abort();restoreSnowWhite(s);
  if(s.online&&s.token)onlineCall(()=>account.rideAbort(s.token)).catch(()=>{});
  if(snowWhiteSession===s)snowWhiteSession=null;showToast(error?.name==="AbortError"?"Snow White preparation cancelled.":"Ride unavailable. Please try again.");
 }
}
function updateSnowWhite(dt){
 const s=snowWhiteSession;if(s?.phase!=="riding")return;
 snowWhiteRide.update(dt);if(snowWhiteSession!==s||s.phase!=="riding")return;
 const p=snowWhiteRide.pose();s.camera.fovMode=engine.getAspectRatio(s.camera)<1?BABYLON.Camera.FOVMODE_HORIZONTAL_FIXED:BABYLON.Camera.FOVMODE_VERTICAL_FIXED;s.camera.fov=engine.getAspectRatio(s.camera)<1?.86:1.1;s.camera.position.copyFrom(p.cameraPosition);s.camera.setTarget(p.cameraTarget);paintSnowWhite(p);
}
function abortSnowWhite(){
 const s=snowWhiteSession;if(s?.phase!=="riding")return;s.phase="aborting";snowWhiteRide.abort();restoreSnowWhite(s);snowWhiteSession=null;
 if(s.online&&s.token)onlineCall(()=>account.rideAbort(s.token)).catch(()=>{});
 showToast("Ride exited. Complete the full adventure to earn 50 coins.");
}
async function finishSnowWhite(){
 const s=snowWhiteSession;if(s?.phase!=="riding")return;s.phase="finishing";restoreSnowWhite(s);
 let success=false,keyAwarded=false;
 try{
  if(!s.online&&!onlineMode){const day=londonDay();const coins=state.snowWhiteRideDay===day?50:100;state.snowWhiteRideDay=day;state.coins+=coins;ui.coins.textContent=state.coins;saveProgress();success=true;s.guestCoins=coins;}
  else if(s.online&&s.userId===onlineUserId&&s.token){
   for(let attempt=0;attempt<3;attempt++){
    try{
     const result=await onlineCall(()=>account.rideComplete(s.token));
     if(result.profile)acceptProfile(result.profile);
     if(["completed","already_completed"].includes(result.status)){success=true;keyAwarded=result.keyAwarded===true;break;}
     if(result.status==="too_early"&&result.remainingSeconds<=15){await new Promise(res=>setTimeout(res,(result.remainingSeconds+.2)*1000));continue;}
     break;
    }catch(error){if(attempt===2)throw error;await new Promise(res=>setTimeout(res,1000*(attempt+1)));}
   }
  }
 }catch(error){console.warn("Snow White reward not confirmed",error);}
 finally{if(snowWhiteSession===s)snowWhiteSession=null;}
 showToast(success?("Snow White adventure complete!"+(s.guestCoins?" +"+s.guestCoins+" COINS":"")+(keyAwarded?" · +1 Castle Key":"")):"Ride complete, but the online reward could not be confirmed.");
}
snowWhiteButton.addEventListener("click",startSnowWhite);snowWhiteExit.addEventListener("click",abortSnowWhite);

// Small World is a free ride with a private, one-room-at-a-time show scene
// on the existing engine. Admission stays free; only a verified full ride
// can earn the first Small World daily Castle Key for signed-in players.
let smallWorldRewardPending=false;
const smallWorldButton=el("small-world-action"),smallWorldHUD=el("small-world-ride-hud"),smallWorldCurtain=el("small-world-curtain"),smallWorldExitButton=el("small-world-exit");
function canBoardSmallWorld(){
 const p=world.player.position,root=world.smallWorldRoom?.root;
 return !!root&&root.metadata?.rideAvailable===true&&state.gateOpened&&!indoorRoom()&&!seated&&Math.abs(p.y)<.65&&worldControlsAvailable()&&nearSmallWorldBoarding(p.x,p.z);
}
function paintSmallWorld(p){
 const title=el("small-world-scene"),subtitle=el("small-world-subtitle"),clock=el("small-world-clock");
 if(title.textContent!==p.chapter.title)title.textContent=p.chapter.title;
 if(subtitle.textContent!==p.chapter.subtitle)subtitle.textContent=p.chapter.subtitle;
 const t=rideClock(p.duration-p.elapsed);if(clock.textContent!==t)clock.textContent=t;
 el("small-world-progress").value=p.progress;
 smallWorldCurtain.style.opacity=p.fade.toFixed(3);
}
function leaveSmallWorld(completed=false,error=false){
 const s=smallWorldSession;if(!s)return;smallWorldSession=null;
 try{s.ride?.dispose();}catch(e){console.warn("Small World scene disposal",e);}
 if(s.detached){
  const c=world.camera,sc=world.scene;
  sc.activeCamera=c;world.player.setEnabled(true);
  // Use the existing accessible exit corridor, next to the Imports path,
  // not the boarding line. Cancel during preparation keeps original location.
  world.player.position.set(s.phase==="riding"?smallWorldExit.x:s.position.x,0,s.phase==="riding"?smallWorldExit.z:s.position.z);
  world.player.rotation.y=s.phase==="riding"?0:s.yaw;
  c.alpha=s.phase==="riding"?-Math.PI/2:s.camAlpha;c.beta=s.phase==="riding"?1.32:s.camBeta;c.radius=s.phase==="riding"?7:s.camRadius;
  c.target.set(world.player.position.x,1.5,world.player.position.z);c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;
  c.getViewMatrix(true);try{c.attachControl(canvas,true);}catch(e){console.warn("Small World controls restored after context recovery",e);}
 }
 el("game-shell").classList.remove("small-world-riding");smallWorldHUD.classList.add("hidden");smallWorldCurtain.classList.add("hidden");smallWorldCurtain.style.opacity="1";smallWorldButton.disabled=false;
 releaseAllControls();jumpQueued=false;heading=null;verticalVelocity=0;canvas.focus({preventScroll:true});
 if(completed&&s.token&&s.online&&s.userId===onlineUserId){
  smallWorldRewardPending=true;
  showToast("Au revoir! Checking your daily Castle Key…");
  void settleRideReceipt({complete:()=>onlineCall(()=>account.rideComplete(s.token,"small-world")),applyProfile:profile=>acceptProfile(profile),isCurrent:()=>onlineMode&&onlineUserId===s.userId&&!accountSuspended})
   .then(r=>{
    if(onlineMode&&onlineUserId===s.userId){
     if(r.status==="completed")showToast("Small World complete!"+(r.keyAwarded?" · +1 Castle Key":""));
     else if(r.status!=="abandoned")showToast("Ride complete. Your online key could not be confirmed.");
    }
   }).finally(()=>{smallWorldRewardPending=false;});
 }else{
  if(s.token&&s.online&&s.userId===onlineUserId)void onlineCall(()=>account.rideAbort(s.token,"small-world")).catch(()=>{});
  if(error)showToast("Small World is temporarily unavailable. You're back in Fantasyland.");
  else if(completed&&!s.online){const day=londonDay();const coins=state.smallWorldRideDay===day?50:150;state.smallWorldRideDay=day;state.coins+=coins;ui.coins.textContent=state.coins;saveProgress();showToast("Small World complete! +"+coins+" COINS");}
  else if(completed)showToast(s.online?"Au revoir! Welcome back to Fantasyland. No online key was confirmed.":"Au revoir! Welcome back to Fantasyland.");
 }
}
async function startSmallWorld(){
 if(smallWorldSession||!canBoardSmallWorld())return;
 const c=world.camera,s={phase:"starting",ride:null,position:world.player.position.clone(),yaw:world.player.rotation.y,camAlpha:c.alpha,camBeta:c.beta,camRadius:c.radius,detached:false,pointer:null,online:onlineMode,userId:onlineUserId,token:null};
 smallWorldSession=s;releaseAllControls();jumpQueued=false;smallWorldButton.disabled=true;smallWorldButton.classList.add("hidden");
 el("small-world-scene").textContent="Preparing your boat…";el("small-world-subtitle").textContent="Boat ride · 50 coins, or 150 on your first ride today";el("small-world-progress").value=0;el("small-world-clock").textContent=rideClock(SMALL_WORLD_DURATION);
 smallWorldCurtain.style.opacity="1";smallWorldCurtain.classList.remove("hidden");smallWorldHUD.classList.remove("hidden");el("game-shell").classList.add("small-world-riding");
 multiplayer?.update({visible:false});smallWorldExitButton.focus({preventScroll:true});
 try{
  // Paint the boarding panel before synchronous geometry creation. Only
  // the ride scene renders while travelling; the park scene remains idle.
  await zonePaint();if(smallWorldSession!==s)return;
  // A new ride remains playable during a network outage; no local key is minted.
  if(s.online&&!smallWorldRewardPending){
   let a=null;
   try{a=await onlineCall(()=>account.rideStart("small-world"));}catch(error){console.warn("Small World online key unavailable",error);}
   if(a?.status==="other_ride_active"&&smallWorldSession===s&&!smallWorldRewardPending){
    // The guest is starting a new ride, not finishing the previously active
    // reward session; close it without credit. This free ride stays available.
    void onlineCall(()=>account.rideAbort(a.activeToken,a.activeRideId)).catch(()=>{});
   }
   if(a&&["started","active"].includes(a.status)){
    if(smallWorldSession!==s||onlineUserId!==s.userId){
     if(s.userId===onlineUserId)void onlineCall(()=>account.rideAbort(a.token,"small-world")).catch(()=>{});
     return;
    }
    if(Date.parse(a.expiresAt)-Date.parse(a.serverNow)>=242000)s.token=a.token;
    else void onlineCall(()=>account.rideAbort(a.token,"small-world")).catch(()=>{});
   }
   if(smallWorldSession!==s)return;
  }
  const compact=safeGraphics()||!!window.matchMedia?.("(pointer: coarse)")?.matches||engine.getCaps().maxTextureSize<2048;
  s.ride=createSmallWorldRide(engine,{compact,reducedMotion:!!prefs.motion||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches});
  if(smallWorldSession!==s){s.ride.dispose();return;}
  c.detachControl(canvas);s.detached=true;world.player.setEnabled(false);s.phase="riding";
  paintSmallWorld(s.ride.pose());s.ride.render();
 }catch(error){console.warn("Small World boarding failed",error);if(smallWorldSession===s)leaveSmallWorld(false,true);else s.ride?.dispose();}
}
function updateSmallWorld(dt){
 const s=smallWorldSession;if(s?.phase!=="riding")return;
 try{const p=s.ride.update(dt);if(smallWorldSession!==s)return;paintSmallWorld(p);if(p.finished){leaveSmallWorld(true);return;}s.ride.render();}
 catch(error){console.warn("Small World room unavailable",error);leaveSmallWorld(false,true);}
}
smallWorldButton.addEventListener("click",startSmallWorld);
smallWorldExitButton.addEventListener("click",()=>leaveSmallWorld());
el("small-world-left").addEventListener("click",()=>smallWorldSession?.ride?.lookBy(-.36));
el("small-world-centre").addEventListener("click",()=>smallWorldSession?.ride?.lookAt(0));
el("small-world-right").addEventListener("click",()=>smallWorldSession?.ride?.lookBy(.36));
canvas.addEventListener("pointerdown",e=>{const s=smallWorldSession;if(s?.phase!=="riding")return;s.pointer={id:e.pointerId,x:e.clientX};try{canvas.setPointerCapture(e.pointerId);}catch(_){}});
canvas.addEventListener("pointermove",e=>{const s=smallWorldSession;if(s?.pointer?.id!==e.pointerId)return;const dx=e.clientX-s.pointer.x;s.pointer.x=e.clientX;s.ride?.lookBy(-dx*.0045);});
for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,e=>{const s=smallWorldSession;if(s?.pointer?.id===e.pointerId)s.pointer=null;});
engine.onContextLostObservable?.add(()=>{if(smallWorldSession)leaveSmallWorld(false,true);});

const newShopButton=el("main-street-shop-action");
const boutiqueButton=el("boutique-action"),fireworksButton=el("fireworks-action");
const castlePortalButton=document.getElementById("castle-portal-action");
const castleExitButton=document.getElementById("castle-exit-action");
const castleStoryButton=document.getElementById("castle-story-action");
let castleStoryCard=null;
const visitShopButton=document.getElementById("visit-shop");
const readNewsButton=document.getElementById("read-news");
const guestServicesButton=document.getElementById("guest-services");
const parkGuideButton=document.getElementById("park-guide-action");
const benchButton=document.getElementById("bench-action");
const piratesButton=document.getElementById("pirates-action");
const jungleButton=document.getElementById("jungle-action");
let jungleUI=null,jungleV4UI=null,jungleV3UI=null,jungleV2UI=null,jungleLegacyUI=null,jungleSelecting=false,jungleMedalRateVersion=1;
// Nested attractions retain the parent Gallery context for safe same-floor
// returns while only the active room participates in rendering and presence.
function galleryPortalReady(){return world.castleTour?.active==="gallery"&&!!world.castleTour.gallery?.root.isEnabled()&&!world.jungleDock?.inside&&!world.pirates?.inside;}
function suspendGalleryPortal(room){
 const tour=world.castleTour;if(tour?.active!=="gallery"||!tour.gallery?.root)return;
 room.galleryLighting=(tour.lightBackup?.lights||[]).map(({light,intensity})=>({light,previous:light.intensity,park:intensity}));
 for(const {light,park} of room.galleryLighting)light.intensity=park;
 tour.gallery.root.setEnabled(false);
}
function restoreGalleryPortal(room,point){
 const tour=world.castleTour;if(tour?.active!=="gallery"||!tour.gallery?.root)return;
 for(const {light,previous} of room.galleryLighting||[])light.intensity=previous;
 room.galleryLighting=null;tour.gallery.root.setEnabled(true);
 // Facing the clear visitor walkway, not the back of the entrance.
 world.player.rotation.y=0;world.camera.alpha=-Math.PI/2;
 tour.gallery.desiredRadius=6.2;world.camera.radius=castleGalleryCameraRadius(point.x,point.z,world.camera.alpha,tour.gallery.desiredRadius);tour.gallery.lastCameraRadius=world.camera.radius;
}
function canPlayJungle(){
 const p=world.player.position;return !!world.jungleDock?.inside&&state.gateOpened&&worldControlsAvailable()&&!seated&&nearJungleBoarding(p.x,p.z);
}
function canUseJungleDock(){
 const p=world.player.position,room=world.jungleDock;
 if(!room||!state.gateOpened||!worldControlsAvailable()||seated)return false;
 if(room.inside)return atRoomExit("jungle-cruise-dock")||nearJungleBoarding(p.x,p.z);
 return !!room.portal&&galleryPortalReady()&&nearDock(p.x,p.z);
}
function jungleDockInteract(){
 if(!canUseJungleDock())return;
 if(world.jungleDock.inside&&canPlayJungle())openJungle();else toggleJungleDock();
}
function toggleJungleDock(){
 const room=world.jungleDock,p=world.player.position,c=world.camera;
 if(!room||!state.gateOpened||!worldControlsAvailable()||seated)return;
 if(!room.inside){
   if(!room.portal||!galleryPortalReady()||!nearDock(p.x,p.z))return;
   if(!room.model){try{room.model=buildJungleDockRoom(world.scene,{
      makeAvatar:(sc,actor,look)=>createDetailedAvatar(sc,actor,look),
      onBoard:()=>{if(canPlayJungle())openJungle();else showToast("Walk to the marked gangway to board the safari.");},
      onExit:()=>{if(world.jungleDock?.inside&&atRoomExit("jungle-cruise-dock"))toggleJungleDock();},
      onGuide:worker=>{if(world.jungleDock?.inside&&worldControlsAvailable()&&Math.hypot(world.player.position.x-worker.x,world.player.position.z-worker.z)<4.0)showToast(worker.name+": Welcome aboard! Cross the bridge and meet your safari boat.");}
    });}catch(error){world.scene.getTransformNodeByName("jungle-cruise-dock-room")?.dispose(false,true);console.warn("Safari dock room unavailable",error);showToast("The Jungle Cruise Dock is temporarily unavailable.");return;}}
   if(coveredCamera){c.lowerRadiusLimit=coveredCamera.lower;c.upperRadiusLimit=coveredCamera.upper;c.lowerBetaLimit=coveredCamera.lowerBeta;c.radius=coveredCamera.radius;c.beta=coveredCamera.beta;coveredCamera=null;}
   room.cameraBackup={radius:c.radius,alpha:c.alpha,beta:c.beta,lower:c.lowerRadiusLimit,upper:c.upperRadiusLimit,lowerBeta:c.lowerBetaLimit,upperBeta:c.upperBetaLimit,fogMode:world.scene.fogMode,rotation:world.player.rotation.y,fov:c.fov};
   suspendGalleryPortal(room);room.inside=true;room.model.enable(true);world.scene.fogMode=BABYLON.Scene.FOGMODE_NONE;multiplayer?.update({visible:false});
   p.set(jungleDockSpawn.x,0,jungleDockSpawn.z);world.player.rotation.y=Math.PI;
   // A slightly lower entrance eye-line reveals the expedition roofs and
   // riverboat beyond the bridge rather than cropping both from portrait.
   c.alpha=Math.PI/2+.16;c.beta=1.16;c.fov=engine.getAspectRatio(c)<1?1.15:c.fov;c.lowerRadiusLimit=1.2;c.upperRadiusLimit=12;c.lowerBetaLimit=.68;c.upperBetaLimit=1.58;room.desiredRadius=9;c.radius=jungleDockCameraRadius(p.x,p.z,c.alpha,c.beta,9);room.lastCameraRadius=c.radius;
   showToast("Welcome to the Jungle Cruise Dock. Cross the rope bridge to board your safari boat.");
 }else{
   if(!atRoomExit("jungle-cruise-dock"))return;
   room.inside=false;room.model.enable(false);multiplayer?.update({visible:false});p.set(dockReturn.x,castleGalleryFloorY(dockReturn.x,dockReturn.z),dockReturn.z);
   const b=room.cameraBackup;if(b){c.lowerRadiusLimit=b.lower;c.upperRadiusLimit=b.upper;c.lowerBetaLimit=b.lowerBeta;c.upperBetaLimit=b.upperBeta;c.alpha=b.alpha;c.beta=b.beta;c.radius=b.radius;c.fov=b.fov??c.fov;world.scene.fogMode=b.fogMode;world.player.rotation.y=b.rotation;}room.cameraBackup=null;
   restoreGalleryPortal(room,dockReturn);showToast("Back in the castle gallery.");
 }
 releaseAllControls();jumpQueued=false;heading=null;verticalVelocity=0;
 c.target.set(p.x,p.y+1.5,p.z);c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;c.getViewMatrix(true);
 jungleButton?.classList.add("hidden");canvas.focus({preventScroll:true});
}
async function openJungle(){
 if(jungleSelecting||!canPlayJungle())return;
 jungleSelecting=true;
 try{
  const localPreview=["127.0.0.1","localhost"].includes(location.hostname),params=new URLSearchParams(location.search);
  const previewV4=localPreview&&params.get("skipperV4Preview")==="1";
  const previewV3=localPreview&&params.get("skipperPreview")==="1";
  const route=await chooseJungleSafariRoute({onlineMode,previewV4,previewV3,
    v4Status:()=>onlineCall(()=>account.jungleV4Status()),
    v3Status:()=>onlineCall(()=>account.jungleV3Status()),
    v2Status:()=>onlineCall(()=>account.jungleV2Status())});
  if(!canPlayJungle())return;
  const onOpen=()=>{releaseAllControls();jumpQueued=false;heading=null;verticalVelocity=0;multiplayer?.update({visible:false});el("game-shell").classList.add("jungle-open");};
  const onClose=()=>{el("game-shell").classList.remove("jungle-open");releaseAllControls();canvas.focus({preventScroll:true});};
  if(route.version===4){
   const {createPhotoSafariPark}=await import("./models/jungle-cruise-skipper-v4/park.js?v=build0074");
   if(!canPlayJungle())return;
   if(!jungleV4UI)jungleV4UI=createPhotoSafariPark({host:el("game-shell"),appearance:()=>({...state.avatar,lanyardVisible:getLanyardVisible()}),
    ranked:()=>onlineMode&&!previewV4,client:account?.client||null,
    start:aspect=>onlineCall(()=>account.jungleV4CurrentStart(aspect)),
    leaderboard:period=>onlineCall(()=>account.jungleV4Leaderboard(period)),
    finish:async(token,events,ticks)=>{const r=await onlineCall(()=>account.jungleV4Complete(token,events,ticks));if(r.profile)acceptProfile(r.profile);return r;},
    abort:token=>onlineCall(()=>account.jungleV4Abort(token)),onOpen,onClose});
   jungleUI=jungleV4UI;
  }else if(route.version===3){
   const {createPhotoSafariPark}=await import("./models/jungle-cruise-skipper/park.js?v=build0070");
   if(!canPlayJungle())return;
   if(!jungleV3UI)jungleV3UI=createPhotoSafariPark({host:el("game-shell"),appearance:()=>({...state.avatar,lanyardVisible:getLanyardVisible()}),
    ranked:()=>onlineMode&&!previewV3,client:account?.client||null,
    start:aspect=>onlineCall(()=>account.jungleV3Start(aspect)),
    finish:async(token,events,ticks)=>{const r=await onlineCall(()=>account.jungleV3Complete(token,events,ticks));if(r.profile)acceptProfile(r.profile);return r;},
    abort:token=>onlineCall(()=>account.jungleV3Abort(token)),onOpen,onClose});
   jungleUI=jungleV3UI;
  }else if(route.version===2){
   jungleMedalRateVersion=route.medalRateVersion??1;
   const {createJungleCruiseV2}=await import("./models/jungle-cruise/live-v2.js?v=build0068");
   if(!canPlayJungle())return;
   if(!jungleV2UI)jungleV2UI=createJungleCruiseV2({host:el("game-shell"),ranked:()=>onlineMode,medalRateVersion:()=>jungleMedalRateVersion,
    appearance:()=>({...state.avatar,lanyardVisible:getLanyardVisible()}),studio:()=>studio,quality:()=>(safeGraphics()||window.matchMedia?.("(pointer:coarse)")?.matches)?0.65:1,
    makeAvatar:(sc,actor,look,options)=>createExplorer(sc,actor,look,false,studio,options),
    start:()=>onlineCall(()=>account.jungleV2Start()),
    finish:async(token,events,elapsed)=>{const r=await onlineCall(()=>account.jungleV2Complete(token,events,elapsed));if(r.profile)acceptProfile(r.profile);return r;},
    abort:token=>onlineCall(()=>account.jungleV2Abort(token)),leaderboard:()=>onlineCall(()=>account.jungleV2Leaderboard()),legacyLeaderboard:()=>onlineCall(()=>account.jungleLeaderboard()),onOpen,onClose
   });
   jungleUI=jungleV2UI;
  }else{
   if(!jungleLegacyUI)jungleLegacyUI=createJungleCruise({host:el("game-shell"),ranked:()=>onlineMode,pinArt:()=>pinArtwork(pinById("jungle-cruise-safari-pin")),
    start:()=>onlineCall(()=>account.jungleStart()),
    finish:async(token,events)=>{const r=await onlineCall(()=>account.jungleComplete(token,events));if(r.profile)acceptProfile(r.profile);return r;},
    abort:token=>onlineCall(()=>account.jungleAbort(token)),leaderboard:()=>onlineCall(()=>account.jungleLeaderboard()),onOpen,onClose
   });
   jungleUI=jungleLegacyUI;
  }
  await jungleUI.open();
 }catch(error){console.warn("Jungle Cruise availability",error);showToast("The Jungle Cruise service is unavailable. Please try again.");}
 finally{jungleSelecting=false;}
}
jungleButton?.addEventListener("click",jungleDockInteract);
let piratesUI=null;
function ensurePiratesUI(){
 if(piratesUI)return piratesUI;
 piratesUI=createPiratesTreasureUI({host:el("game-shell"),
   onRead:()=>onlineMode?onlineCall(()=>account.piratesTreasureProgress()):Promise.resolve({keys:0,openedToday:false,available:false,opening:null,nextAt:null}),
   onOpen:async (id,day)=>{
     const r=await onlineCall(()=>account.piratesTreasureOpen(id,day));
     if(!r?.profile)throw Error("Treasure service unavailable");
     if(!acceptProfile(r.profile)){const latest=await onlineCall(()=>account.loadProfile());if(!acceptProfile(latest))throw Error("Profile sync unavailable");}
     accountFireworksProgress=null;return r;
   },
   onAnimate:(reward,onPhase)=>new Promise(resolve=>{
     const room=world.pirates,camera=world.camera,chest=piratesChests.find(chest=>chest.id===reward.chestNumber);
     if(!room?.inside||!room.model||!chest){resolve();return;}
     const p=world.player.position,reduced=!!prefs.motion||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
     if(reduced){room.model.open(chest.id,true,resolve,{kind:reward.kind});return;}
     const portrait=engine.getRenderWidth()/Math.max(1,engine.getRenderHeight())<.8;
     const front=Math.PI/2-chest.yaw,guest=Math.atan2(p.z-chest.z,p.x-chest.x),side=Math.atan2(Math.sin(guest-front),Math.cos(guest-front));
     const backup=room.revealCamera={alpha:camera.alpha,beta:camera.beta,radius:camera.radius,lower:camera.lowerRadiusLimit,upper:camera.upperRadiusLimit,lowerBeta:camera.lowerBetaLimit,upperBeta:camera.upperBetaLimit,target:camera.target.clone(),desiredRadius:room.desiredRadius,lastCameraRadius:room.lastCameraRadius,chest,fov:camera.fov,elapsed:0,startRadius:portrait?8.7:7.3,endRadius:portrait?8.15:6.2,targetX:chest.x+(p.x-chest.x)*(portrait?.30:.08),targetZ:chest.z+(p.z-chest.z)*(portrait?.30:.08)};
     const offset=portrait&&Math.abs(side)>.4?.12:.30;camera.alpha=front+(side>=0?-offset:offset);camera.beta=1.22;camera.fov=portrait?Math.max(backup.fov,1.00):backup.fov;camera.lowerRadiusLimit=2;camera.upperRadiusLimit=9;camera.radius=backup.startRadius;
     camera.inertialAlphaOffset=camera.inertialBetaOffset=camera.inertialRadiusOffset=0;
     let settled=false,timer=null;
     const finish=()=>{if(settled)return;settled=true;clearTimeout(timer);if(room.revealCamera===backup){camera.alpha=backup.alpha;camera.beta=backup.beta;camera.lowerRadiusLimit=backup.lower;camera.upperRadiusLimit=backup.upper;camera.lowerBetaLimit=backup.lowerBeta;camera.upperBetaLimit=backup.upperBeta;camera.fov=backup.fov;camera.radius=backup.radius;camera.target.copyFrom(backup.target);room.desiredRadius=backup.desiredRadius;room.lastCameraRadius=backup.lastCameraRadius;room.revealCamera=null;camera.getViewMatrix(true);}resolve();};
     // If a backgrounded or context-lost renderer stops ticking, complete the
     // purchased item's presentation and restore the normal camera. Receipt
     // is already verified and the player is never stranded in a modal.
     timer=setTimeout(()=>{try{if(!room.model?.completeReveal?.())finish();}catch{finish();}},16000);
     try{room.model.open(chest.id,false,finish,{kind:reward.kind,onPhase});}catch(error){console.warn("Treasure animation unavailable",error);finish();}
   }),
   soundVolume:()=>Math.min(1,Number(prefs.musicVolume)/75),
   onLock:()=>{releaseAllControls();jumpQueued=false;hidePanel();},
   onUnlock:()=>{releaseAllControls();jumpQueued=false;canvas.focus({preventScroll:true});},
   pinLabel:id=>pinById(id)?.name||"Collectible pin",
   wearLabel:id=>clothing[id]?.name||"Pirate Treasure Hat",
   rewardArtwork:reward=>{
     if(reward.wearId==="pirate-treasure-hat")return pirateHatThumb(document);
     const pin=reward.pinId?pinById(reward.pinId):null;if(pin){const wrap=document.createElement("div");wrap.innerHTML=pinArtwork(pin,"small");return wrap;}return null;
   }
 });
 return piratesUI;
}
function piratesAvailable(){const room=world.pirates,p=world.player.position;
 if(!room||!state.gateOpened||!worldControlsAvailable()||seated)return false;
 if(room.inside)return atRoomExit("pirates-treasure-room")||!!nearestPiratesChest(p);
 return !!room.portal&&galleryPortalReady()&&nearPiratesPortal(p.x,p.z);
}
function piratesInteract(id){
 const room=world.pirates,p=world.player.position;
 if(!piratesAvailable())return;
 if(room.inside){
   if(atRoomExit("pirates-treasure-room")&&id===undefined){togglePiratesRoom();return;}
   const nearest=nearestPiratesChest(p);
   if(nearest&&(id===undefined||nearest.id===id))ensurePiratesUI().select(nearest.id);
   else if(id!==undefined)showToast("Move closer to that treasure chest.");
 }else if(id===undefined)togglePiratesRoom();
}
function togglePiratesRoom(){
 const room=world.pirates,p=world.player.position,c=world.camera;
 if(!room||!worldControlsAvailable()||seated)return;
 if(!room.inside){
   if(!room.portal||!state.gateOpened||!galleryPortalReady()||!nearPiratesPortal(p.x,p.z))return;
   if(!room.model){try{room.model=buildPiratesTreasureRoom(world.scene,{compact:safeGraphics()||!!window.matchMedia?.("(pointer:coarse)")?.matches||engine.getCaps().maxTextureSize<2048,onChest:id=>piratesInteract(id),onExit:()=>{if(world.pirates?.inside&&atRoomExit("pirates-treasure-room"))togglePiratesRoom();}});}
     catch(error){world.scene.getTransformNodeByName("pirates-treasure-room")?.dispose(false,true);console.warn("Pirates Treasure Room unavailable",error);showToast("The Pirates Treasure Room is temporarily unavailable.");return;}}
   if(coveredCamera){c.lowerRadiusLimit=coveredCamera.lower;c.upperRadiusLimit=coveredCamera.upper;c.lowerBetaLimit=coveredCamera.lowerBeta;c.radius=coveredCamera.radius;c.beta=coveredCamera.beta;coveredCamera=null;}
   room.cameraBackup={radius:c.radius,alpha:c.alpha,beta:c.beta,lower:c.lowerRadiusLimit,upper:c.upperRadiusLimit,lowerBeta:c.lowerBetaLimit,upperBeta:c.upperBetaLimit,fogMode:world.scene.fogMode,rotation:world.player.rotation.y};
   fantasylandTwilight?.set(false);suspendGalleryPortal(room);room.inside=true;room.model.enable(true);world.scene.fogMode=BABYLON.Scene.FOGMODE_NONE;multiplayer?.update({visible:false});
   p.set(piratesSpawn.x,0,piratesSpawn.z);world.player.rotation.y=Math.PI;
   c.alpha=Math.PI/2;c.beta=1.35;c.lowerRadiusLimit=1.2;c.upperRadiusLimit=10;c.lowerBetaLimit=.85;c.upperBetaLimit=1.50;room.desiredRadius=7.8;c.radius=piratesCameraRadius(p.x,p.z,c.alpha,c.beta,7.8);room.lastCameraRadius=c.radius;
   ensurePiratesUI().enter();showToast("Choose up to two different chests each UK day. One key each; spare keys are banked.");
 }else{
   if(!atRoomExit("pirates-treasure-room")||piratesUI?.isBusy||!piratesUI?.exit())return;
   room.inside=false;room.model.enable(false);
   if(safeGraphics()||window.matchMedia?.("(pointer:coarse)")?.matches||engine.getCaps().maxTextureSize<2048){
     if(room.model.dispose){try{room.model.dispose();room.model=null;}catch(error){console.warn("Treasure room cleanup deferred",error);}}
   }
   multiplayer?.update({visible:false});p.set(piratesReturn.x,castleGalleryFloorY(piratesReturn.x,piratesReturn.z),piratesReturn.z);
   const b=room.cameraBackup;if(b){c.lowerRadiusLimit=b.lower;c.upperRadiusLimit=b.upper;c.lowerBetaLimit=b.lowerBeta;c.upperBetaLimit=b.upperBeta;c.alpha=b.alpha;c.beta=b.beta;c.radius=b.radius;world.scene.fogMode=b.fogMode;world.player.rotation.y=b.rotation;}room.cameraBackup=null;
   restoreGalleryPortal(room,piratesReturn);showToast("Back in the castle gallery.");
 }
 releaseAllControls();jumpQueued=false;heading=null;verticalVelocity=0;
 c.target.set(p.x,p.y+1.5,p.z);c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;c.getViewMatrix(true);
 piratesButton?.classList.add("hidden");canvas.focus({preventScroll:true});
}
piratesButton?.addEventListener("click",()=>piratesInteract());
let seated=null,coveredCamera=null,castleVistaActive=false,castleVistaLift=0;
// Fireworks Magic is a cosmetic account feature: no local guest award, no
// client score/cooldown authority, no economy or movement advantage.
let magicUser=null,magicStatus=null,magicStatusLoading=false,magicStatusChecked=false,magicLastStatusAt=-Infinity,magicCooldownAt=0,magicDirector=null,magicPollAt=0,magicPollPending=false,magicActionPending=false,magicEpoch=0,magicLastUIAt=0;
function magicCurrentUser(){return onlineMode&&!accountSuspended&&account?.session?.user?.id===onlineUserId?onlineUserId:null;}
function resetMagicUser(user){if(magicUser===user)return;magicUser=user;magicEpoch++;magicStatus=null;magicStatusLoading=false;magicStatusChecked=false;magicLastStatusAt=-Infinity;magicCooldownAt=0;magicPollAt=0;magicPollPending=false;magicActionPending=false;magicDirector?.dispose();magicDirector=null;}
function magicLanyardOpen(){return activePanelType==="lanyard"&&!ui.panel.classList.contains("hidden");}
function magicWorldSafe(casting=false){
 return !!(worldEntered&&magicCurrentUser()&&!document.hidden&&!graphicsContextLost&&(!previewEngine||casting&&magicLanyardOpen())&&!studioRequested&&!indoorRoom()&&!coveredCamera&&!seated&&!interaction&&!meetGreets?.active&&!admissionScan&&!railroadJourney?.active&&!railroadUI?.isOpen&&!smallWorldSession&&!snowWhiteSession&&!jungleUI?.isOpen()&&!fireworksUI?.isOpen()&&!piratesUI?.isOpen&&!hiddenMickey?.isOpen&&!fantasylandStreaming?.busy&&!caseysChallengeActive()&&!caseysEatQueued&&!caseysEating&&!caseysFoodPending&&!settings.open&&(!casting||world.player.position.y<.15));
}
function magicCooldownSeconds(){return Math.max(0,Math.ceil((magicCooldownAt-performance.now())/1000));}
function applyMagicCooldown(data){if(data?.serverNow&&data?.cooldownUntil)magicCooldownAt=performance.now()+Math.max(0,Math.min(60000,Date.parse(data.cooldownUntil)-Date.parse(data.serverNow)));else if(data&&Object.hasOwn(data,"cooldownUntil"))magicCooldownAt=0;}
function magicLanyardView(){
 const owned=state.pins.includes(FIREWORKS_MAGIC_PIN_ID),equipped=owned&&magicStatus?.equipped===true,enabled=magicStatus?.enabled===true;
 const safe=magicWorldSafe(true);
 let reason="";if(owned&&!enabled)reason=magicStatusLoading?"Checking magic availability…":"Magic currently unavailable.";else if(equipped&&!safe)reason="Cast outdoors in the park when standing and not in a ride or game.";
 return {enabled,loading:magicStatusLoading||magicActionPending,owned,equipped,goldStreak:magicStatus?.goldStreak??0,cooldownSeconds:magicCooldownSeconds(),canEquip:!!magicCurrentUser()&&!magicActionPending,canActivate:enabled&&safe&&owned&&equipped&&!magicActionPending&&magicCooldownSeconds()===0,reason,onEquip:equipFireworksMagic,onActivate:activateFireworksMagic};
}
// New Lanyard editor may call this same isolated section factory. Old
// activePin selection remains intact for all existing players and pins.
function makeMagicLanyardSection(){return renderMagicSection({document,...magicLanyardView()});}
function refreshMagicLanyardSection(){if(activePanelType!=="lanyard"||ui.panel.classList.contains("hidden"))return;const old=ui.panelContent.querySelector("[data-magic-section]"),section=makeMagicLanyardSection();if(old)old.replaceWith(section);else {const grid=ui.panelContent.querySelector(".pin-grid,.empty-note");if(grid)grid.before(section);else ui.panelContent.append(section);}}
async function refreshMagicStatus(force=false){
 const user=magicCurrentUser();resetMagicUser(user);if(!user||magicStatusLoading||(!force&&magicStatusChecked)||force&&performance.now()-magicLastStatusAt<5000)return;
 const epoch=magicEpoch;magicStatusLoading=true;magicStatusChecked=true;magicLastStatusAt=performance.now();
 try{const data=await account.fireworksMagic.progress();if(epoch!==magicEpoch||user!==magicCurrentUser())return;magicStatus=data;applyMagicCooldown(data);}
 catch{if(epoch===magicEpoch)magicStatus={enabled:false,owned:state.pins.includes(FIREWORKS_MAGIC_PIN_ID),goldStreak:0};}
 finally{if(epoch===magicEpoch){magicStatusLoading=false;refreshMagicLanyardSection();}}
}
async function equipFireworksMagic(wanted){
 const user=magicCurrentUser();if(!user||!magicStatus?.enabled||!state.pins.includes(FIREWORKS_MAGIC_PIN_ID)||magicActionPending)return;
 const epoch=magicEpoch;magicActionPending=true;refreshMagicLanyardSection();
 try{const data=await onlineCall(()=>account.fireworksMagic.equip(wanted));if(epoch!==magicEpoch||user!==magicCurrentUser())return;if(!data||data.equipped!==wanted)throw Error("Magic equip unavailable");magicStatus=data;applyMagicCooldown(data);}
 catch{if(epoch===magicEpoch)showToast("Could not save your Magic selection. Please try again.");}
 finally{if(epoch===magicEpoch){magicActionPending=false;refreshMagicLanyardSection();}}
}
function getMagicDirector(){if(!magicDirector)magicDirector=createFireworksMagicDirector({B:BABYLON,scene:world.scene,localTarget:()=>({root:world.player,pose:(age,reduced)=>applyFireworksMagicPose(world.avatarParts,age,reduced)}),peerTarget:id=>multiplayer?.getMagicTarget?.(id),compact:()=>compactWorldGraphics(),reduced:()=>!!prefs.motion||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches});return magicDirector;}
async function activateFireworksMagic(){
 const user=magicCurrentUser(),view=magicLanyardView();if(!user||!view.canActivate){showToast(view.reason||"Fireworks Magic is not ready yet.");return;}
 const epoch=magicEpoch;magicActionPending=true;refreshMagicLanyardSection();
 try{const data=await onlineCall(()=>account.fireworksMagic.activate());if(epoch!==magicEpoch||user!==magicCurrentUser())return;applyMagicCooldown(data);
  if(data.status==="cast"){closePanel();releaseAllControls();if(magicWorldSafe())getMagicDirector().accept(data,{local:true,serverNow:data.serverNow});}
  else if(data.status==="cooldown")showToast("Fireworks Magic recharges in "+magicCooldownSeconds()+"s.");else if(data.status==="not_available_here")showToast("Cast Fireworks Magic outdoors, outside rides and ranked games.");else if(data.status==="unavailable"){if(magicStatus)magicStatus={...magicStatus,enabled:false};showToast("Fireworks Magic is temporarily unavailable.");}else{if(magicStatus)magicStatus={...magicStatus,equipped:false};showToast("Equip the earned Fireworks Magic pin in your Lanyard first.");}
 }catch{if(epoch===magicEpoch)showToast("Fireworks Magic could not be cast. Please try again.");}
 finally{if(epoch===magicEpoch){magicActionPending=false;refreshMagicLanyardSection();}}
}
function updateMagicLanyardClock(){if(!magicLanyardOpen())return;const t=performance.now();if(t-magicLastUIAt>250){magicLastUIAt=t;const section=ui.panelContent.querySelector("[data-magic-section]");if(section)updateMagicCooldown(section,magicLanyardView());}}
function updateWorldMagic(){
 const user=magicCurrentUser();resetMagicUser(user);if(user&&!magicStatusChecked&&worldEntered)refreshMagicStatus();
 const safe=magicWorldSafe();magicDirector?.update(safe,world.camera);
 const t=performance.now();
 if(!safe||!magicStatus?.enabled||!multiplayer||magicPollPending||t<magicPollAt)return;const presence=multiplayer.getState();if(!["park","esplanade"].includes(presence?.zone)||!presence.peers)return;
 magicPollAt=t+1700;magicPollPending=true;const epoch=magicEpoch;
 account.fireworksMagic.nearby().then(data=>{if(epoch!==magicEpoch||user!==magicCurrentUser()||!magicWorldSafe())return;for(const ev of data.events)getMagicDirector().accept(ev,{serverNow:data.serverNow});}).catch(()=>{if(epoch===magicEpoch)magicPollAt=performance.now()+10000;}).finally(()=>{if(epoch===magicEpoch)magicPollPending=false;});
}

function atServiceHatch(p){
  return p.x>=-20.76 && Math.hypot(p.x+21.25,p.z-113)<5;
}
function talkToHost(){
  if(!atServiceHatch(world.player.position)){
    showToast("Come closer to the Guest Services counter.");
    return;
  }
  beginInteraction("host");
}
function activeShopRoom(){
  for(const id of Object.keys(SHOP_FOLLOW))if(world[id]?.inside)return {room:world[id],config:SHOP_FOLLOW[id]};
  return null;
}
function syncShopMiniMap(){
 const visible=prefs.map&&!activeShopRoom(),toggle=document.getElementById("mini-map-toggle"),map=document.getElementById("mini-map-open");
 toggle?.classList.toggle("hidden",!visible);map?.classList.toggle("hidden",!visible||!miniMapExpanded);
 if(toggle){toggle.setAttribute("aria-expanded",String(visible&&miniMapExpanded));toggle.setAttribute("aria-label",miniMapExpanded?"Hide mini-map":"Show mini-map");toggle.querySelector("span").textContent=miniMapExpanded?"Hide map":"Map";}
}
function setShopGraphics(active){shopGraphics=active;setResolution();world.scene.shadowsEnabled=prefs.shadows&&!shopGraphics&&!safeGraphics();}
function prepareShopRoom(room,afterBuild){
 setShopGraphics(true);
 try{return loadShopRoom(world.scene,room,afterBuild);}
 catch(error){setShopGraphics(false);throw error;}
}
const shopGreeting=createShopGreeting(el("game-shell"));
function beginShopFollow(room,id){
 shopGreeting.enter(id);
 const p=world.player.position,spec=SHOP_FOLLOW[id];
 setShopGraphics(true);
 const cast=(world.parkGuides||[]).filter(g=>g[id]).flatMap(g=>g.root?.getChildMeshes?.()||g.meshes||[]);
 room.restoreShopMeshes=isolateShopMeshes(world.scene,room,world.player,cast);
 // Step just inside the entrance if the back wall would otherwise force a
 // very close camera. Every step is checked against the actual shop layout.
 if(spec.bound(p.x,p.z,Math.PI/2,spec.max)<spec.desired){
  for(let i=0;i<6;i++){const next=p.z-.2;if(blocksWalking(p.x,next))break;p.z=next;}
 }
 enterShopFollow(world.camera,room,spec,p,BABYLON.Camera.PERSPECTIVE_CAMERA,engine.getRenderWidth()/Math.max(1,engine.getRenderHeight()));syncShopMiniMap();
}
function endShopFollow(room){
 shopGreeting.clear();
 leaveShopFollow(world.camera,room);
 room.restoreShopMeshes?.();room.restoreShopMeshes=null;
 syncShopMiniMap();
}
function finishShopExit(room){try{unloadShopRoom(world.scene,room);}finally{setShopGraphics(false);}}
function indoorRoom(){return world.jungleDock?.inside?jungleDockRoom:world.pirates?.inside?piratesRoom:world.castleTour?.active==="gallery"?castleGalleryRoom:world.castleTour?.active==="cavern"?dragonCavernRoom:world.lobby?.inside?lobbyRoom:world.caseys?.inside?caseysRoom:world.storybook?.inside?storyRoom:world.emporium?.inside?emporiumRoom:world.boutique?.inside?boutiqueRoom:world.disneyCo?.inside?disneyCoRoom:world.candy?.inside?candyRoom:world.motors?.inside?motorsRoom:world.imports?.inside?importsRoom:world.sirMickeys?.inside?sirMickeysRoom:null;}
function guideInCurrentRoom(g){return !world.jungleDock?.inside&&!world.pirates?.inside&&!world.castleTour?.active&&!!g.lobby===!!world.lobby?.inside&&!!g.caseys===!!world.caseys?.inside&&!!g.storybook===!!world.storybook?.inside&&!!g.emporium===!!world.emporium?.inside&&!!g.boutique===!!world.boutique?.inside&&!!g.disneyCo===!!world.disneyCo?.inside&&!!g.candy===!!world.candy?.inside&&!!g.motors===!!world.motors?.inside&&!!g.imports===!!world.imports?.inside&&!!g.sirMickeys===!!world.sirMickeys?.inside;}
function nearbyParkGuide(){
  return nearestGuide((world.parkGuides||[]).filter(guideInCurrentRoom),world.player.position,state.gateOpened);
}
function talkToParkGuide(guide=nearbyParkGuide()){
  if(!guide||!guideInCurrentRoom(guide)||!worldControlsAvailable()||seated||!guideInRange(guide,world.player.position,state.gateOpened))return;
  guide.root.rotation.y=guide.yaw;
  beginInteraction("guide",guide);
}
function insideHubObstacle(x,z){
  if(shuttleCoach&&!shuttleArrival?.active&&shuttleBlocks(x,z))return true;
  if(z>120&&x>23&&world.scene.getTransformNodeByName("magical-shuttle-arrival-station")&&shuttleStationBlocks(x,z))return true;
  if(world.fantasylandRoom?.railroadStation&&railroadPavilionBlocks(x,z))return true;
  if(world.admission&&world.fantasyland&&!world.fantasylandRoom?.railroadStation&&railroadStationBlocks("main-street",x,z))return true;
  if(world.advertising&&advertisingBlocks(x,z))return true;
  if(meetGreets?.blocks(x,z))return true;
  // The outer stone basin is seven units in radius. Leave a small body margin.
  if(Math.hypot(x,z-112)<fountainRadius+.35||amongFlowers(x,z))return true;
  if(boxBlocks({x:cart.x,z:cart.z,halfW:cart.halfX,halfD:cart.halfZ},x,z))return true;
  if(parkNewsBoardBlocks(x,z))return true;
  // Ground footprints for solid scenery omitted from the original checks.
  if(world.hasFantasia&&gardenBlocks(x,z))return true;
  if(world.hasHotel&&admissionBlocks(x,z))return true;
  if(world.lobby&&lobbyEntryBlocks(x,z))return true;
  if(world.village&&villageBlocks(x,z))return true;
  if(world.town&&townSquareBlocks(x,z))return true;
  if(world.streetscape&&townSquareStreetscapeBlocks(x,z))return true;
  if(world.mainStreet&&(mainStreetFacadeBlocks(x,z)||streetGroundBlocks(x,z)))return true;
  if(world.arcades&&arcadeBlocks(x,z))return true;
  if(world.caseysTerrace&&terraceBlocks(x,z))return true;
  if(world.castlePlaza&&castleApproachBlocks(x,z,.34,!!world.fantasyland))return true;
  if(world.fantasyland&&!(world.castlePlaza&&castleFutureApproachContains(x,z,.34))&&fantasylandBlocks(x,z))return true;
  if(world.mainStreet&&!world.castlePlaza&&boxBlocks({x:0,z:street.castleZ,halfW:14,halfD:7},x,z))return true;
  if(world.parkGuides&&guideBlocks(world.parkGuides,x,z))return true;
  if(world.admission&&(stationBlocks(x,z)||stationPlazaBlocks(x,z)||admissionLanes.some((lane,i)=>gateLeafBlocks(lane,x,z,world.admission.gates[i].rotation.y))))return true;
  if(world.benches?.some(b=>boxBlocks(b,x,z)))return true;
  if(world.hasGardens&&(gardenFootprints.some(b=>boxBlocks(b,x,z))||gardenFixtures.some(b=>circleBlocks(b,x,z))))return true;
  if(world.benches?.length&&(promenadeBoxes.some(b=>boxBlocks(b,x,z))||promenadeCircles.some(b=>!(world.admission&&b.z===40&&Math.abs(b.x)===12)&&!(world.town&&b.x>0&&b.z===30)&&!(world.mainStreet&&Math.abs(b.x)>15&&b.z<25)&&circleBlocks(b,x,z))))return true;
  if(world.benches?.length&&!world.admission){
    // The moving gate leaves follow their current visual rotation.
    for(const [pivot,sign] of [[world.leftGatePivot,1],[world.rightGatePivot,-1]]){
      const leaf={x:pivot.position.x,z:pivot.position.z,yaw:pivot.rotation.y};
      const center=worldPoint(leaf,sign*4.4,0);
      if(boxBlocks({...center,yaw:leaf.yaw,halfW:4.4,halfD:.325},x,z))return true;
    }
  }
  const across=Math.abs(z-113);
  return (x>-32.9&&x<-21.05&&across<8.45) ||
    (x>=-21.05&&x<-20.75&&across<2.05) ||
    (x>=-21.05&&x<-19.8&&z>108.6&&z<111.8);
}
function blocksWalking(x,z){
  if(world.jungleDock?.inside)return jungleRoomBlocks(x,z);
  if(world.pirates?.inside)return piratesRoomBlocks(x,z);
  if(world.castleTour?.active==="gallery")return castleGalleryBlocks(x,z);
  if(world.castleTour?.active==="cavern")return dragonCavernBlocks(x,z);
  if(world.lobby?.inside)return lobbyBlocks(x,z)||guideBlocks((world.parkGuides||[]).filter(g=>g.lobby),x,z);
  if(world.caseys?.inside)return caseysBlocks(x,z)||guideBlocks((world.parkGuides||[]).filter(g=>g.caseys),x,z);
  if(world.storybook?.inside)return storyBlocks(x,z)||guideBlocks((world.parkGuides||[]).filter(g=>g.storybook),x,z);
  if(world.emporium?.inside)return emporiumBlocks(x,z)||guideBlocks((world.parkGuides||[]).filter(g=>g.emporium),x,z);
  if(world.boutique?.inside)return boutiqueBlocks(x,z)||guideBlocks((world.parkGuides||[]).filter(g=>g.boutique),x,z);
  for(const [id,def] of Object.entries(newShopDefinitions))if(world[id]?.inside)return def.blocks(x,z)||guideBlocks((world.parkGuides||[]).filter(g=>g[id]),x,z);
  // Keep the hotel approach playable during retries, with no forced teleport.
  if(world.approach?.blocks(z)&&!world.approach.blocks(world.player.position.z))return true;
  return (!state.gateOpened&&z<(world.admission?hotel.admissionZ+.5:47.5))||atBoundary(x,z,!!world.village)||(world.mainStreet&&parkBoundaryBlocks(x,z,.34,!!world.fantasyland,!!world.castlePlaza))||insideHubObstacle(x,z);
}
function nearbySeat(){
  if(indoorRoom())return null;
  if(!world.avatarParts.canSit||!world.benches?.length||world.player.position.y>.001)return null;
  const p=world.player.position;
  const peers=multiplayer?.getState()?.data?.peers||[];
  const seats=world.benches.filter(b=>!b.terrace||!peerAtTerraceSeat(peers,b));
  return nearestSeat(seats,p.x,p.z,blocksWalking);
}
function standUp(){
  if(!seated)return false;
  const {bench,slot}=seated;
  const options=[standPosition(bench,slot),...bench.slots.map(u=>standPosition(bench,u))];
  const exit=options.find(p=>!blocksWalking(p.x,p.z));
  if(!exit)return false;
  seated=null;world.player.position.set(exit.x,0,exit.z);heading=null;verticalVelocity=0;
  return true;
}
function toggleBench(){
  if(!worldControlsAvailable())return;
  if(seated){standUp();canvas.focus({preventScroll:true});return;}
  const choice=nearbySeat();
  if(!choice)return;
  releaseAllControls();heading=null;verticalVelocity=0;
  seated=choice;
  const p=seatPosition(choice.bench,choice.slot);
  world.player.position.set(p.x,0,p.z);world.player.rotation.y=choice.bench.yaw;
  canvas.focus({preventScroll:true});
}
benchButton.addEventListener("click",toggleBench);
el("caseys-terrace-challenge")?.addEventListener("click",()=>{if(caseysAutoWalk){abortCaseysAutoWalk("Walk cancelled.");return;}launchCaseysChallenge(true);});
// One predicate shared by prompt visibility, touch actions and E.
function atRoomExit(id){return facingRoomExit(id,world.player.position,world.player.rotation.y);}
function toggleHotelLobby(){
  const lobby=world.lobby,p=world.player.position,c=world.camera;
  if(!lobby||world.castleTour?.active||world.caseys?.inside||world.storybook?.inside||world.emporium?.inside||!worldControlsAvailable()||(lobby.inside?!atRoomExit("hotel-lobby"):!nearLobbyEntry(p.x,p.z)))return;
  // A single rig and saved appearance are preserved; input state is reset
  // before the transition so a held joystick never moves the player on entry.
  if(seated&&!standUp())return;
  releaseAllControls();heading=null;verticalVelocity=0;seated=null;
  if(!lobby.inside){
    // Match the standard indoor framebuffer budget only in iPhone/recovered
    // mode. The desktop lobby lighting and resolution remain untouched.
    lobby.compactGraphics=safeGraphics();
    if(!lobby.root){try{lobby.compactGraphics?prepareShopRoom(lobby):loadShopRoom(world.scene,lobby); }catch(error){console.warn('Hotel lobby room unavailable',error);showToast('The Disneyland Hotel lobby is temporarily unavailable.');return;}}
    else if(lobby.compactGraphics)setShopGraphics(true);
    if(coveredCamera){c.lowerRadiusLimit=coveredCamera.lower;c.upperRadiusLimit=coveredCamera.upper;c.lowerBetaLimit=coveredCamera.lowerBeta;c.radius=coveredCamera.radius;c.beta=coveredCamera.beta;coveredCamera=null;}
    lobby.cameraBackup={radius:c.radius,alpha:c.alpha,beta:c.beta,lower:c.lowerRadiusLimit,upper:c.upperRadiusLimit,lowerBeta:c.lowerBetaLimit,upperBeta:c.upperBetaLimit,fogMode:world.scene.fogMode,rotation:world.player.rotation.y};
    lobby.inside=true;lobby.root.setEnabled(true);world.scene.fogMode=BABYLON.Scene.FOGMODE_NONE;
    // The hotel room's original x=160 location shares space with the
    // distant x=146 landscape belt. Keep only actual indoor geometry and
    // its current cast/guest visible, just as in other park interiors.
    // Newly arriving lobby peers and lazily built lobby cast remain visible.
    const cast=(world.parkGuides||[]).filter(g=>g.lobby).flatMap(g=>g.root?.getChildMeshes?.()||g.meshes||[]);
    lobby.restoreLobbyMeshes=isolateShopMeshes(world.scene,lobby,world.player,cast);
    p.set(roomSpawn.x,0,roomSpawn.z);world.player.rotation.y=Math.PI;
    c.lowerRadiusLimit=1.2;c.upperRadiusLimit=4.6;c.lowerBetaLimit=1.12;c.upperBetaLimit=1.78;c.alpha=Math.PI/2;c.beta=1.40;c.radius=indoorCameraRadius(p.x,p.z,c.alpha,3.8);lobby.desiredRadius=3.8;lobby.lastCameraRadius=c.radius;
    showToast("Welcome to the Disneyland Hotel. Explore the royal library.");
  }else{
    const b=lobby.cameraBackup;lobby.inside=false;lobby.root.setEnabled(false);
    lobby.restoreLobbyMeshes?.();lobby.restoreLobbyMeshes=null;
    for(const guide of (world.parkGuides||[]))if(guide.lobby)guide.root.setEnabled(false);
    try{if(lobby.shopResources){releaseZoneTrackedGuides(world.scene,world.parkGuides,world.pendingParkGuides,g=>!!g.lobby);unloadShopRoom(world.scene,lobby);}}finally{if(lobby.compactGraphics)setShopGraphics(false);delete lobby.compactGraphics;}
    p.set(lobbyReturn.x,0,lobbyReturn.z);world.player.rotation.y=0;
    if(b){c.lowerRadiusLimit=b.lower;c.upperRadiusLimit=b.upper;c.lowerBetaLimit=b.lowerBeta;c.upperBetaLimit=b.upperBeta;c.alpha=b.alpha;c.beta=b.beta;c.radius=b.radius;world.scene.fogMode=b.fogMode;world.player.rotation.y=b.rotation;}
    lobby.cameraBackup=null;
    showToast("Back in Fantasia Gardens. Park admission is through the central canopy.");
  }
  c.target.set(p.x,p.y+(lobby.inside?1.94:1.5),p.z);c.inertialAlphaOffset=0;c.inertialBetaOffset=0;c.inertialRadiusOffset=0;c.getViewMatrix(true);
  lobbyButton.classList.add("hidden");canvas.focus({preventScroll:true});
}
lobbyButton?.addEventListener("click",toggleHotelLobby);
function toggleCaseys(autoWalk=false){
  const room=world.caseys,p=world.player.position,c=world.camera;
  // Only the active, collision-checked challenge route may use the normal
  // room exit transition while manual world controls are locked.
  const routeExit=autoWalk===true&&caseysAutoWalk?.phase==="door"&&room?.inside&&!interaction&&nearCaseysExit(p.x,p.z);
  if(!room||world.castleTour?.active||world.lobby?.inside||world.storybook?.inside||world.emporium?.inside||!state.gateOpened||(!routeExit&&!worldControlsAvailable())||(!room.inside&&!nearCaseysEntry(p.x,p.z))||(room.inside&&!routeExit&&!facingCaseysExit(p.x,p.z,world.player.rotation.y)))return;
  if(seated&&!standUp())return;
  releaseAllControls();jumpQueued=false;heading=null;verticalVelocity=0;seated=null;
  if(!room.inside){
    // Build the restaurant only on its first visit. If the model fails,
    // preserve the player's outdoor position and camera.
    if(!room.root){
      try{prepareShopRoom(room);}
      catch(error){world.scene.getTransformNodeByName("caseys-corner-room")?.dispose();console.warn("Casey's interior unavailable",error);showToast("Casey's Corner is temporarily unavailable.");return;}
    }
    if(coveredCamera){c.lowerRadiusLimit=coveredCamera.lower;c.upperRadiusLimit=coveredCamera.upper;c.lowerBetaLimit=coveredCamera.lowerBeta;c.radius=coveredCamera.radius;c.beta=coveredCamera.beta;coveredCamera=null;}
    room.cameraBackup={radius:c.radius,alpha:c.alpha,beta:c.beta,lower:c.lowerRadiusLimit,upper:c.upperRadiusLimit,lowerBeta:c.lowerBetaLimit,upperBeta:c.upperBetaLimit,fogMode:world.scene.fogMode,rotation:world.player.rotation.y};
    room.inside=true;room.root.setEnabled(true);world.scene.fogMode=BABYLON.Scene.FOGMODE_NONE;
    p.set(caseysSpawn.x,0,caseysSpawn.z);world.player.rotation.y=Math.PI;
    beginShopFollow(room,"caseys");
  }else{
    const b=room.cameraBackup;room.inside=false;room.root.setEnabled(false);
    for(const guide of (world.parkGuides||[]))if(guide.caseys)guide.root.setEnabled(false);
    endShopFollow(room);
    p.set(caseysReturn.x,0,caseysReturn.z);
    if(b){c.lowerRadiusLimit=b.lower;c.upperRadiusLimit=b.upper;c.lowerBetaLimit=b.lowerBeta;c.upperBetaLimit=b.upperBeta;c.alpha=b.alpha;c.beta=b.beta;c.radius=b.radius;world.scene.fogMode=b.fogMode;world.player.rotation.y=b.rotation;}
    room.cameraBackup=null;finishShopExit(room);
    showToast("Back on Main Street, U.S.A.");
  }
  if(!room.inside)c.target.set(p.x,p.y+1.5,p.z);c.inertialAlphaOffset=0;c.inertialBetaOffset=0;c.inertialRadiusOffset=0;c.getViewMatrix(true);
  caseysButton.classList.add("hidden");canvas.focus({preventScroll:true});
}
caseysButton?.addEventListener("click",toggleCaseys);
function toggleStorybook(){
  const room=world.storybook,p=world.player.position,c=world.camera;
  if(!room||world.castleTour?.active||world.lobby?.inside||world.caseys?.inside||world.emporium?.inside||!state.gateOpened||!worldControlsAvailable()||(room.inside?!atRoomExit("storybook"):!nearStoryEntry(p.x,p.z)))return;
  if(seated&&!standUp())return;
  releaseAllControls();jumpQueued=false;heading=null;verticalVelocity=0;seated=null;
  if(!room.inside){
    // Build the bookstore on its first visit; preserve outdoor state on failure.
    if(!room.root){
      try{prepareShopRoom(room);}
      catch(error){world.scene.getTransformNodeByName("storybook-store-room")?.dispose();console.warn("Storybook Store interior unavailable",error);showToast("The Storybook Store is temporarily unavailable.");return;}
    }
    if(coveredCamera){c.lowerRadiusLimit=coveredCamera.lower;c.upperRadiusLimit=coveredCamera.upper;c.lowerBetaLimit=coveredCamera.lowerBeta;c.radius=coveredCamera.radius;c.beta=coveredCamera.beta;coveredCamera=null;}
    room.cameraBackup={radius:c.radius,alpha:c.alpha,beta:c.beta,lower:c.lowerRadiusLimit,upper:c.upperRadiusLimit,lowerBeta:c.lowerBetaLimit,upperBeta:c.upperBetaLimit,fogMode:world.scene.fogMode,rotation:world.player.rotation.y};
    room.inside=true;room.root.setEnabled(true);world.scene.fogMode=BABYLON.Scene.FOGMODE_NONE;
    p.set(storySpawn.x,0,storySpawn.z);world.player.rotation.y=Math.PI;
    beginShopFollow(room,"storybook");
  }else{
    const b=room.cameraBackup;room.inside=false;room.root.setEnabled(false);
    for(const guide of (world.parkGuides||[]))if(guide.storybook)guide.root.setEnabled(false);
    endShopFollow(room);
    p.set(storybookStore.entry.x,0,storybookStore.entry.z);
    if(b){c.lowerRadiusLimit=b.lower;c.upperRadiusLimit=b.upper;c.lowerBetaLimit=b.lowerBeta;c.upperBetaLimit=b.upperBeta;c.alpha=b.alpha;c.beta=b.beta;c.radius=b.radius;world.scene.fogMode=b.fogMode;world.player.rotation.y=b.rotation;}
    room.cameraBackup=null;finishShopExit(room);
    showToast("Back in Town Square.");
  }
  if(!room.inside)c.target.set(p.x,p.y+1.5,p.z);c.inertialAlphaOffset=0;c.inertialBetaOffset=0;c.inertialRadiusOffset=0;c.getViewMatrix(true);
  storyButton.classList.add("hidden");canvas.focus({preventScroll:true});
}
storyButton?.addEventListener("click",toggleStorybook);
const emporiumPortalNames={teacup:"‘It’s a Small World’ Imports",rocket:"Tomorrowland",train:"Golden Horseshoe Mercantile",boat:"Shrunken Ned’s Shop"};
function wireEmporiumProps(root){
 const B=BABYLON;
 for(const mesh of root.getChildMeshes()){
  const match=mesh.name.match(/^emporium-portal-(teacup|rocket|train|boat)$/);
  const key=mesh.metadata?.emporiumPortal||match?.[1];
  if(!Object.hasOwn(emporiumPortalNames,key))continue;
  mesh.isPickable=true;const action=new B.ActionManager(world.scene);action.registerAction(new B.ExecuteCodeAction(B.ActionManager.OnPickTrigger,()=>{
   if(!world.emporium?.inside||!worldControlsAvailable())return;
   const p=world.player.position,q=mesh.getAbsolutePosition();
   if(Math.hypot(p.x-q.x,p.z-q.z)>5.3){showToast("Come closer to the magical portal.");return;}
   showToast(emporiumPortalNames[key]+" · opens in a future park update");
  }));mesh.actionManager=action;
 }
}
function emporiumLighting(room,entering){
 const scene=world.scene;
 if(entering){
  const lights=["sky-light","sun"].map(name=>scene.getLightByName(name)).filter(Boolean).map(light=>({light,intensity:light.intensity}));
  const sky=scene.getMeshByName("park-sky");room.lighting={lights,sky,skyEnabled:sky?.isEnabled(),clear:scene.clearColor.clone()};
  for(const {light,intensity} of lights)light.intensity=intensity*(light.name==="sun"?.14:.55);
  sky?.setEnabled(false);scene.clearColor=new BABYLON.Color4(.062,.045,.09,1);
  for(const l of scene.lights.filter(l=>["emporium-warm-cabinet","emporium-blue-window","emporium-candle-counter"].includes(l.name))){
   l.setEnabled(true);
   l.includedOnlyMeshes=[...new Set([...l.includedOnlyMeshes,...world.player.getChildMeshes(),...(world.parkGuides||[]).filter(g=>g.emporium).flatMap(g=>g.meshes)])];
  }
 }else if(room.lighting){
  for(const {light,intensity} of room.lighting.lights)light.intensity=intensity;
  room.lighting.sky?.setEnabled(room.lighting.skyEnabled);scene.clearColor=room.lighting.clear;
  for(const l of scene.lights.filter(l=>["emporium-warm-cabinet","emporium-blue-window","emporium-candle-counter"].includes(l.name)))l.setEnabled(false);
  room.lighting=null;
 }
}
function toggleEmporium(){
 const room=world.emporium,p=world.player.position,c=world.camera;
 if(!room||world.castleTour?.active||world.lobby?.inside||world.caseys?.inside||world.storybook?.inside||!state.gateOpened||!worldControlsAvailable()||(room.inside?!atRoomExit("emporium"):!nearEmporiumEntry(p.x,p.z)))return;
 if(seated&&!standUp())return;
 releaseAllControls();jumpQueued=false;heading=null;verticalVelocity=0;seated=null;
 if(!room.inside){
  if(!room.root){try{prepareShopRoom(room,wireEmporiumProps);}catch(error){world.scene.getTransformNodeByName("emporium-room")?.dispose();console.warn("Emporium interior unavailable",error);showToast("The Emporium is temporarily unavailable.");return;}}
  if(coveredCamera){c.lowerRadiusLimit=coveredCamera.lower;c.upperRadiusLimit=coveredCamera.upper;c.lowerBetaLimit=coveredCamera.lowerBeta;c.radius=coveredCamera.radius;c.beta=coveredCamera.beta;coveredCamera=null;}
  room.cameraBackup={radius:c.radius,alpha:c.alpha,beta:c.beta,lower:c.lowerRadiusLimit,upper:c.upperRadiusLimit,lowerBeta:c.lowerBetaLimit,upperBeta:c.upperBetaLimit,fogMode:world.scene.fogMode,rotation:world.player.rotation.y};
  room.inside=true;room.root.setEnabled(true);el("game-shell").classList.add("emporium-room");world.scene.fogMode=BABYLON.Scene.FOGMODE_NONE;emporiumLighting(room,true);
  multiplayer?.update({visible:false});p.set(emporiumSpawn.x,0,emporiumSpawn.z);world.player.rotation.y=Math.PI;
  beginShopFollow(room,"emporium");
  if(prefs.musicVolume!=="0")areaMusic.unlock(entranceMusicState());discover("emporium","Main Street Emporium");
 }else{
  const b=room.cameraBackup;room.inside=false;room.root.setEnabled(false);endShopFollow(room);emporiumLighting(room,false);el("game-shell").classList.remove("emporium-room");for(const g of world.parkGuides||[])if(g.emporium)g.root.setEnabled(false);
  p.set(emporiumEntry.x,0,emporiumEntry.z);if(b){c.lowerRadiusLimit=b.lower;c.upperRadiusLimit=b.upper;c.lowerBetaLimit=b.lowerBeta;c.upperBetaLimit=b.upperBeta;c.alpha=b.alpha;c.beta=b.beta;c.radius=b.radius;world.scene.fogMode=b.fogMode;world.player.rotation.y=b.rotation;}
  room.cameraBackup=null;finishShopExit(room);showToast("Back on Main Street.");
 }
 if(!room.inside)c.target.set(p.x,p.y+1.5,p.z);c.inertialAlphaOffset=0;c.inertialBetaOffset=0;c.inertialRadiusOffset=0;c.getViewMatrix(true);emporiumButton.classList.add("hidden");canvas.focus({preventScroll:true});
}
emporiumButton?.addEventListener("click",toggleEmporium);
function canEnterBoutique(){
 const p=world.player.position;return !!world.boutique&&state.gateOpened&&worldControlsAvailable()&&!seated&&(world.boutique.inside?atRoomExit("boutique"):(!indoorRoom()&&nearBoutiqueEntry(p.x,p.z)));
}
function toggleBoutique(){
 const room=world.boutique,p=world.player.position,c=world.camera;
 if(!canEnterBoutique())return;
 releaseAllControls();jumpQueued=false;heading=null;verticalVelocity=0;seated=null;
 if(!room.inside){
  if(!room.root){try{prepareShopRoom(room);}catch(error){world.scene.getTransformNodeByName("castle-boutique-room")?.dispose();console.warn("Castle boutique unavailable",error);showToast("La Boutique du Château is temporarily unavailable.");return;}}
  if(coveredCamera){c.lowerRadiusLimit=coveredCamera.lower;c.upperRadiusLimit=coveredCamera.upper;c.lowerBetaLimit=coveredCamera.lowerBeta;c.radius=coveredCamera.radius;c.beta=coveredCamera.beta;coveredCamera=null;}
  room.cameraBackup={radius:c.radius,alpha:c.alpha,beta:c.beta,lower:c.lowerRadiusLimit,upper:c.upperRadiusLimit,lowerBeta:c.lowerBetaLimit,upperBeta:c.upperBetaLimit,fogMode:world.scene.fogMode,rotation:world.player.rotation.y};
  room.inside=true;room.root.setEnabled(true);world.scene.fogMode=BABYLON.Scene.FOGMODE_NONE;
  multiplayer?.update({visible:false});p.set(boutiqueSpawn.x,0,boutiqueSpawn.z);world.player.rotation.y=Math.PI;
  beginShopFollow(room,"boutique");
 }else{
  const b=room.cameraBackup;room.inside=false;room.root.setEnabled(false);for(const g of world.parkGuides||[])if(g.boutique)g.root.setEnabled(false);
  endShopFollow(room);p.set(boutiqueReturn.x,0,boutiqueReturn.z);
  if(b){c.lowerRadiusLimit=b.lower;c.upperRadiusLimit=b.upper;c.lowerBetaLimit=b.lowerBeta;c.upperBetaLimit=b.upperBeta;c.alpha=Math.PI/2;c.beta=b.beta;c.radius=b.radius;world.scene.fogMode=b.fogMode;world.player.rotation.y=Math.PI;}
  room.cameraBackup=null;finishShopExit(room);c.target.set(p.x,1.5,p.z);showToast("Back in the castle passage.");
 }
 c.inertialAlphaOffset=0;c.inertialBetaOffset=0;c.inertialRadiusOffset=0;c.getViewMatrix(true);boutiqueButton.classList.add("hidden");canvas.focus({preventScroll:true});
}
boutiqueButton.addEventListener("click",toggleBoutique);
function availableNewShop(){
 const p=world.player.position;
 if(!state.gateOpened||!worldControlsAvailable()||seated)return null;
 for(const [id,def] of Object.entries(newShopDefinitions))if(world[id]&&(world[id].inside?atRoomExit(id):(!indoorRoom()&&(id!=="imports"||!!world.smallWorldRoom?.root)&&(id!=="sirMickeys"||!!world.fantasylandRoom?.root)&&def.nearEntry(p.x,p.z))))return {id,def,room:world[id]};
 return null;
}
function toggleNewShop(){
 const choice=availableNewShop();if(!choice)return;
 const {id,def,room}=choice,p=world.player.position,c=world.camera;
 releaseAllControls();jumpQueued=false;heading=null;verticalVelocity=0;seated=null;
 if(!room.inside){
  if(!room.root){try{prepareShopRoom(room);}catch(error){world.scene.getTransformNodeByName(def.rootName)?.dispose();console.warn("Shop unavailable",id,error);showToast(def.name+" is temporarily unavailable.");return;}}
  if(coveredCamera){c.lowerRadiusLimit=coveredCamera.lower;c.upperRadiusLimit=coveredCamera.upper;c.lowerBetaLimit=coveredCamera.lowerBeta;c.radius=coveredCamera.radius;c.beta=coveredCamera.beta;coveredCamera=null;}
  room.cameraBackup={radius:c.radius,alpha:c.alpha,beta:c.beta,lower:c.lowerRadiusLimit,upper:c.upperRadiusLimit,lowerBeta:c.lowerBetaLimit,upperBeta:c.upperBetaLimit,fogMode:world.scene.fogMode,rotation:world.player.rotation.y};
  room.inside=true;room.root.setEnabled(true);world.scene.fogMode=BABYLON.Scene.FOGMODE_NONE;
  multiplayer?.update({visible:false});p.set(def.spawn.x,0,def.spawn.z);world.player.rotation.y=Math.PI;
  beginShopFollow(room,id);
 }else{
  const b=room.cameraBackup;room.inside=false;room.root.setEnabled(false);for(const g of world.parkGuides||[])if(g[id])g.root.setEnabled(false);
  endShopFollow(room);p.set(def.returnPoint.x,0,def.returnPoint.z);
  if(b){c.lowerRadiusLimit=b.lower;c.upperRadiusLimit=b.upper;c.lowerBetaLimit=b.lowerBeta;c.upperBetaLimit=b.upperBeta;c.alpha=b.alpha;c.beta=b.beta;c.radius=b.radius;world.scene.fogMode=b.fogMode;world.player.rotation.y=b.rotation;}
  room.cameraBackup=null;finishShopExit(room);if(id==="sirMickeys"&&(safeGraphics()||window.matchMedia?.("(pointer: coarse)")?.matches))releaseTrackedSirMickeysGuide(world.scene,world.parkGuides,world.pendingParkGuides);c.target.set(p.x,1.5,p.z);showToast(["imports","sirMickeys"].includes(id)?"Back in Fantasyland.":"Back on Main Street.");
 }
 c.inertialAlphaOffset=0;c.inertialBetaOffset=0;c.inertialRadiusOffset=0;c.getViewMatrix(true);newShopButton.classList.add("hidden");canvas.focus({preventScroll:true});
}
newShopButton.addEventListener("click",toggleNewShop);
function canPlayFireworks(){
 const p=world.player.position;return state.gateOpened&&galleryPortalReady()&&worldControlsAvailable()&&nearFireworksStair(p.x,p.z);
}
function guestFireworksStart(){
 const draw=new Uint32Array(1);crypto.getRandomValues(draw);
 guestFireworksSession={token:crypto.randomUUID(),seed:1+draw[0]%2147483646,started:performance.now(),result:null};
 return {status:"started",token:guestFireworksSession.token,seed:guestFireworksSession.seed};
}
let accountFireworksProgress=null;
function guestProgress(){
 return normalizeProgress({...state.fireworksProgress,best:state.fireworksBest,hasPlayed:state.fireworksPlayed,pins:state.pins,perfectStreak:0,championHatOwned:false});
}
function grantGuestFireworksPin(id){
 if(!state.pins.includes(id)){state.pins.push(id);if(state.displayedPins.length<15){state.displayedPins.push(id);state.activePin??=id;}}
 if(!state.ownedItems.includes(id))state.ownedItems.push(id);
}
function guestFireworksComplete(token,events){
 const run=guestFireworksSession;
 if(!run||run.token!==token||onlineMode)return {status:"invalid"};
 if(run.result)return {...run.result,status:"already_completed"};
 const remaining=FIREWORKS_DURATION-(performance.now()-run.started);
 if(remaining>0)return {status:"too_early",remainingSeconds:Math.ceil(remaining/1000)};
 let outcome;try{outcome=replayScore(run.seed,events);}catch{return {status:"invalid"};}
 const firstPin=!state.pins.includes("castle-fireworks-game-pin");
 if(firstPin)grantGuestFireworksPin("castle-fireworks-game-pin");
 const advancement=completeProgress(guestProgress(),outcome.score);
 advancement.newPins.forEach(grantGuestFireworksPin);
 state.fireworksProgress=advancement.progress;state.fireworksPlayed=true;state.fireworksBest=advancement.progress.best;
 state.coins+=outcome.coins;ui.coins.textContent=state.coins;saveProgress();
 run.result={status:"completed",score:outcome.score,tier:outcome.tier,reward:outcome.coins,firstPin,...advancement};return run.result;
}
async function fireworksProgress(){
 if(!onlineMode)return guestProgress();
 accountFireworksProgress=await onlineCall(()=>account.fireworksV7.progress());return accountFireworksProgress;
}
let fireworksInert=[],fireworksPortraitCache=null;
function openFireworks(){
 if(!canPlayFireworks())return;
 if(!fireworksPortraitCache)fireworksPortraitCache=createFireworksPortraitCache({B:BABYLON,rigFactory:(scene,look)=>createPeerAvatar(scene,look,null,{studio,highDetail:true}),normalizeLook:normalizePeerAppearance,enabled:()=>!mobileGraphics&&!safeGraphics()&&!/swiftshader|llvmpipe|software/i.test(engine.getGlInfo?.().renderer||""),canBuild:()=>["menu","starting"].includes(fireworksUI?.getPhase())});
 if(!fireworksUI)fireworksUI=createCastleFireworksV4({host:el("game-shell"),previewOnly:!onlineMode,practiceRivals:false,ranked:()=>onlineMode,avatarFactory:(scene,actor)=>createDetailedAvatar(scene,actor),avatarAppearance:()=>({...state.avatar}),soundVolume:()=>Math.min(1,Number(prefs.musicVolume)/75),canUseLobby:()=>!socialUI?.isOpen()&&!socialUI?.isTyping(),blocksLobbyPeer:(from,to,scene)=>multiplayer?.blocksMove(from,to,{room:"fireworks-rooftop",gateOpened:state.gateOpened,scene})||false,reducedMotion:()=>!!prefs.motion||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,
  startRun:async()=>{
   if(!onlineMode)return {status:"invalid"};
   const result=await onlineCall(()=>account.fireworksV7.start());
   if(result.token&&(result.status==="active"||Date.parse(result.expiresAt)-Date.parse(result.serverNow)<SHOW_WALL_DURATION+5000)){await onlineCall(()=>account.fireworksV7.abort(result.token));return {status:"cooldown",remainingSeconds:15};}
   return result;
  },
  completeRun:async({token,events})=>{
   const result=await onlineCall(()=>account.fireworksV7.complete(token,events));
   if(result.profile)acceptProfile(result.profile);if(result.progress)accountFireworksProgress=result.progress;
   return result;
  },
  abortRun:token=>onlineCall(()=>account.fireworksV7.abort(token)),
  matchTransport:onlineMode?{
    join:id=>onlineCall(()=>account.fireworksV7.join(id)),status:id=>onlineCall(()=>account.fireworksV7.status(id)),
    checkpoint:(id,token,round,events)=>onlineCall(()=>account.fireworksV7.checkpoint(id,token,round,events)),
    finish:async(id,token,events)=>{const r=await onlineCall(()=>account.fireworksV7.finish(id,token,events));if(r.profile)acceptProfile(r.profile);if(r.progress)accountFireworksProgress=r.progress;return r;},
    leave:(id,token)=>onlineCall(()=>account.fireworksV7.leave(id,token))
  }:null,
  getProgress:fireworksProgress,
  getActualPortrait:look=>fireworksPortraitCache?.get(look),preparePortraits:looks=>fireworksPortraitCache?.prepare(looks),
  getGamesPlayedLeaderboard:()=>onlineMode?onlineCall(()=>account.fireworksV7.gamesPlayedLeaderboard()):Promise.resolve([]),
  getLeaderboard:()=>onlineMode?onlineCall(()=>account.fireworksV7.leaderboard()):Promise.resolve([]),
  getRemixedArchiveLeaderboard:()=>onlineMode?onlineCall(()=>account.fireworksV6.leaderboard()):Promise.resolve([]),
  getLegacyLeaderboard:()=>onlineMode?onlineCall(()=>account.fireworksLeaderboard()):Promise.resolve([]),
  onOpen:()=>{releaseAllControls();jumpQueued=false;heading=null;verticalVelocity=0;multiplayer?.update({visible:false});el("game-shell").classList.add("fireworks-open");fireworksInert=[...el("game-shell").children].filter(n=>!n.classList.contains("vk-fireworks")&&!n.inert);for(const n of fireworksInert)n.inert=true;},
  onClose:()=>{fireworksPortraitCache?.clear();socialUI?.setRooftopHost?.(null);for(const n of fireworksInert)n.inert=false;fireworksInert=[];el("game-shell").classList.remove("fireworks-open");releaseAllControls();jumpQueued=false;if(world.castleTour?.active==="gallery")world.player.position.set(fireworksGalleryReturn.x,castleGalleryFloorY(fireworksGalleryReturn.x,fireworksGalleryReturn.z),fireworksGalleryReturn.z);canvas.focus({preventScroll:true});}
 });
 fireworksUI.open();
 // The entrance click/key is a fresh user gesture. Prime the newly selected
 // lobby track here rather than waiting for the next render frame (mobile
 // browsers may reject a new media element started outside the gesture).
 if(prefs.musicVolume!=="0")areaMusic.unlock(entranceMusicState());
 fireworksPortraitCache?.prepare([state.avatar]);
}
fireworksButton.addEventListener("click",openFireworks);
function currentCastlePortal(){
  const tour=world.castleTour;
  const destination=castleTourAction({active:tour?.active,available:!!tour,gateOpened:state.gateOpened,position:world.player.position,walkThrough:!!world.castleGroundFloor,
    otherIndoor:!!(world.jungleDock?.inside||world.pirates?.inside||world.lobby?.inside||world.caseys?.inside||world.storybook?.inside||world.emporium?.inside||world.boutique?.inside||world.disneyCo?.inside||world.candy?.inside||world.motors?.inside||world.imports?.inside||world.sirMickeys?.inside)});
  return destination==="outdoor"&&!atRoomExit(tour.active==="gallery"?"castle-gallery":"castle-cavern")?null:destination;
}
function castleRoomCamera(tour){
  return tour.active==="gallery"?castleGalleryCameraRadius:dragonCavernCameraRadius;
}
function castleTourLighting(tour,destination){
  const scene=world.scene;
  if(destination==="outdoor"){
    const b=tour.lightBackup;if(!b)return;
    for(const {light,intensity} of b.lights)light.intensity=intensity;
    if(b.sky)b.sky.setEnabled(b.skyEnabled);
    if(b.clear)scene.clearColor=b.clear;
    tour.lightBackup=null;return;
  }
  if(!tour.lightBackup){
    const lights=["sky-light","sun"].map(name=>scene.getLightByName?.(name)).filter(Boolean).map(light=>({light,intensity:light.intensity}));
    const sky=scene.getMeshByName?.("park-sky");
    tour.lightBackup={lights,sky,skyEnabled:sky?.isEnabled(),clear:scene.clearColor?.clone()};
  }
  for(const {light,intensity} of tour.lightBackup.lights)light.intensity=intensity*(light.name==="sun"?(destination==="cavern"?.12:.57):(destination==="cavern"?.34:.73));
  if(tour.lightBackup.sky)tour.lightBackup.sky.setEnabled(false);
  if(tour.lightBackup.clear)scene.clearColor=destination==="cavern"?new BABYLON.Color4(.055,.075,.072,1):new BABYLON.Color4(.16,.13,.16,1);
}
function visitCastleRoom(destination){
  const tour=world.castleTour,p=world.player.position,c=world.camera;
  if(!tour||world.jungleDock?.inside||world.pirates?.inside||!state.gateOpened||!worldControlsAvailable()||world.lobby?.inside||world.caseys?.inside||world.storybook?.inside||world.emporium?.inside||world.boutique?.inside||world.disneyCo?.inside||world.candy?.inside||world.motors?.inside||world.imports?.inside||world.sirMickeys?.inside||!["gallery","cavern","outdoor"].includes(destination))return false;
  const previous=tour.active;
  if(destination===previous||(!previous&&destination==="outdoor")||(previous&&destination!=="outdoor")||(destination!=="outdoor"&&currentCastlePortal()!==destination))return false;
  // Build before disabling the current room or changing camera/player state.
  if(destination!=="outdoor"&&!tour[destination]){
    try{
      const room=destination==="gallery"?tour.buildGallery():tour.buildCavern();
      if(!room?.root)throw Error("No castle interior");
      room.root.setEnabled(false);tour[destination]=room;
    }catch(error){console.warn("Castle attraction temporarily unavailable",error);showToast("This castle attraction is temporarily unavailable.");return false;}
  }
  if(seated&&!standUp())return false;
  releaseAllControls();jumpQueued=false;heading=null;verticalVelocity=0;seated=null;
  if(!previous){
    if(coveredCamera){c.lowerRadiusLimit=coveredCamera.lower;c.upperRadiusLimit=coveredCamera.upper;c.lowerBetaLimit=coveredCamera.lowerBeta;c.radius=coveredCamera.radius;c.beta=coveredCamera.beta;coveredCamera=null;}
    tour.exteriorReturn=destination==="cavern"?dragonWestReturn:world.castleGroundFloor?castleUpstairsReturn:castleExteriorReturn;
    tour.cameraBackup={radius:c.radius,alpha:c.alpha,beta:c.beta,lower:c.lowerRadiusLimit,upper:c.upperRadiusLimit,lowerBeta:c.lowerBetaLimit,upperBeta:c.upperBetaLimit,fogMode:world.scene.fogMode,rotation:world.player.rotation.y};
  }else{tour[previous].inside=false;tour[previous].root.setEnabled(false);}
  castleVistaLift=0;castleVistaActive=false;castleTourLighting(tour,destination);
  if(destination==="outdoor"){
    const b=tour.cameraBackup;tour.active=null;tour.cameraBackup=null;
    const returnPoint=previous==="gallery"&&world.fantasyland&&nearCastleGalleryRearExit(p.x,p.z)?castleRearReturn:(tour.exteriorReturn||castleExteriorReturn);p.set(returnPoint.x,0,returnPoint.z);tour.exteriorReturn=null;
    if(b){c.lowerRadiusLimit=b.lower;c.upperRadiusLimit=b.upper;c.lowerBetaLimit=b.lowerBeta;c.upperBetaLimit=b.upperBeta;c.alpha=b.alpha;c.beta=b.beta;c.radius=b.radius;world.scene.fogMode=b.fogMode;world.player.rotation.y=b.rotation;}
    // Face the correct continuation for each return threshold.
    world.player.rotation.y=returnPoint===castleRearReturn?Math.PI:0;c.alpha=returnPoint===castleRearReturn?Math.PI/2:-Math.PI/2;
    showToast(previous==="cavern"?"Back on the western castle path.":returnPoint===castleRearReturn?"Welcome to Fantasyland.":returnPoint===castleExteriorReturn?"Back on the bridge to Central Plaza.":"Back at the castle staircase.");
  }else{
    const room=tour[destination];tour.active=destination;room.inside=true;room.root.setEnabled(true);world.scene.fogMode=BABYLON.Scene.FOGMODE_NONE;
    const spawn=destination==="cavern"?dragonCavernSpawn:castleGallerySpawn;
    p.set(spawn.x,0,spawn.z);world.player.rotation.y=Math.PI;
    c.lowerRadiusLimit=1.2;c.upperRadiusLimit=8;c.lowerBetaLimit=.86;c.upperBetaLimit=1.78;c.alpha=Math.PI/2;c.beta=1.35;
    room.desiredRadius=6.2;c.radius=castleRoomCamera(tour)(p.x,p.z,c.alpha,room.desiredRadius);room.lastCameraRadius=c.radius;
    showToast(destination==="gallery"?"La Galerie de la Belle au Bois Dormant":"La Tanière du Dragon · Watch from behind the rail");
    if(destination==="cavern")void claimDragonVisit();
  }
  c.target.set(p.x,p.y+(tour.active?1.94:1.5),p.z);c.inertialAlphaOffset=0;c.inertialBetaOffset=0;c.inertialRadiusOffset=0;c.getViewMatrix(true);
  castlePortalButton?.classList.add("hidden");castleExitButton?.classList.add("hidden");canvas.focus({preventScroll:true});return true;
}
castlePortalButton?.addEventListener("click",()=>{const destination=currentCastlePortal();if(destination)visitCastleRoom(destination);});
castleExitButton?.addEventListener("click",()=>{if(currentCastlePortal()==="outdoor")visitCastleRoom("outdoor");});
function readCastleStory(){
  if(!galleryPortalReady()||!worldControlsAvailable())return;
  const p=world.player.position,chapter=nearbyCastleStory(p.x,p.z);
  if(!chapter)return;castleStoryCard=chapter;openPanel("castle-story");
}
castleStoryButton?.addEventListener("click",readCastleStory);




guestServicesButton.addEventListener("click",talkToHost);
parkGuideButton.addEventListener("click",()=>talkToParkGuide());
readNewsButton.addEventListener("click",()=>beginInteraction("news"));
visitShopButton.addEventListener("click",()=>{if(state.nearStore&&!indoorRoom()&&worldControlsAvailable()){state.activeShop=state.nearStore;openPanel("shop");}});
let admissionScan=null;
function admissionEligible(){
  const p=world.player.position;
  return !state.gateOpened&&!seated&&!indoorRoom()&&p.y<=.03&&
    (world.hasHotel?atAdmission(p.x,p.z):Math.hypot(p.x,p.z-49)<12);
}
function requestAdmissionScan(fromGuide=false){
  if(admissionScan||!admissionEligible()||(!fromGuide&&!worldControlsAvailable())||
     (fromGuide&&(!interaction?.guide?.admissionStaff||!interaction.ready||interaction.closing)))return false;
  // Low-detail fallback has no reader mesh. Keep free access intact.
  if(!world.admission){
    state.gateOpened=true;enterButton.classList.add("hidden");showToast("The gates are opening. Welcome to Disneyland Paris!");return true;
  }
  const plan=planAdmissionApproach(world.player.position,admissionPosts,blocksWalking);
  if(!plan){showToast("Walk closer to a ticket reader to scan your Park Pass.");return false;}
  releaseAllControls();verticalVelocity=0;heading=null;
  admissionScan={...plan,phase:"approach",time:0,pass:null,view:null,reduced:!!prefs.motion||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches};
  enterButton.classList.add("hidden");
  if(!fromGuide)canvas.focus({preventScroll:true});
  return true;
}
function finishAdmissionScan(success){
  const scan=admissionScan;if(!scan)return;
  admissionScan=null;scan.pass?.dispose();
  if(scan.view){world.scene.activeCamera=world.camera;scan.view.dispose();world.camera.attachControl(canvas,true);}
  el("game-shell").classList.remove("interacting");
  releaseAllControls();
  if(success&&!state.gateOpened){state.gateOpened=true;showToast("Park Pass accepted! Welcome to Disneyland Paris.");}
  else if(!success)showToast("The reader is blocked. Move closer and try again.");
  canvas.focus({preventScroll:true});
}
function advanceAdmissionScan(dt){
  const scan=admissionScan;if(!scan||interaction)return;
  if(!admissionEligible()){finishAdmissionScan(false);return;}
  const p=world.player.position;
  el("game-shell").classList.add("interacting");
  if(scan.phase==="approach"){
    // Collision-checked walk to the actual reader; no teleport or closed-gate shortcut.
    const next=scan.route[0];
    if(next){
      const dx=next.x-p.x,dz=next.z-p.z,d=Math.hypot(dx,dz),step=Math.min(d,dt*3.5);
      if(d>.001){
        const x=p.x+dx/d*step,z=p.z+dz/d*step;
        if(blocksWalking(x,z)||multiplayer?.blocksMove({x:p.x,y:p.y,z:p.z},{x,y:p.y,z},{room:roomForWorld(world),gateOpened:false})){finishAdmissionScan(false);return;}
        p.x=x;p.z=z;world.player.rotation.y=Math.atan2(dx,dz);
      }
      if(d<=step+.001)scan.route.shift();
      return;
    }
    world.player.rotation.y=Math.atan2(scan.post.x-p.x,scan.post.z+.18-p.z);
    scan.phase="swipe";scan.time=0;
    try{scan.pass=createPassScan(world.scene,scan.post,scan.side,world.avatarParts,world.player,{reduced:scan.reduced});}
    catch(error){console.warn("Park Pass visual fallback",error);finishAdmissionScan(true);return;}
    if(!scan.reduced){
      const B=BABYLON,c=world.camera;
      scan.view=new B.ArcRotateCamera("park-pass-closeup",scan.side>0?.95:Math.PI-.95,1.22,3.4,new B.Vector3((scan.post.x+p.x)/2,1.55,scan.post.z+.52),world.scene);
      scan.view.minZ=.05;scan.view.fov=.72;c.detachControl();c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;world.scene.activeCamera=scan.view;
      if(world.avatarParts.riggedActive)world.avatarParts.wave?.();
    }
  }else scan.time+=dt;
}
function renderAdmissionScan(){
  const scan=admissionScan;if(!scan||scan.phase!=="swipe")return;
  scan.pass.render(scan.time);
  if(scan.time>=(scan.reduced?accessibleScanDuration:scanDuration))finishAdmissionScan(true);
}
enterButton.addEventListener("click",()=>requestAdmissionScan());
function showToast(message){ui.toast.textContent=message;ui.toast.classList.remove("hidden");clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>ui.toast.classList.add("hidden"),2300);}
if(sceneRecoveryError)setTimeout(()=>showToast("Scenery recovery: "+String(sceneRecoveryError.message||sceneRecoveryError).slice(0,90)),1000);
function updateQuest(){
  // Quest progress lives in the Quest Journal, never as a permanent HUD card.
  if(!ui.panel.classList.contains("hidden")&&ui.panelTitle.textContent==="Quest Journal")openPanel("quest");
}
function discover(id,label){
  if(state.discoveries.has(id))return;
  if(onlineMode){
    if(pendingClaims.has(id)||Date.now()<(claimRetry.get(id)||0))return;
    pendingClaims.add(id);
    onlineEconomy("claim",id).then(result=>{
      if(result?.status==="claimed")showToast("Discovery unlocked: "+label+" · +50 coins"+(state.discoveries.size===2?" · Esplanade hoodie unlocked":""));
      else if(!result||result.status==="invalid")claimRetry.set(id,Date.now()+10000);
    }).finally(()=>pendingClaims.delete(id));
    return;
  }
  state.discoveries.add(id);updateQuest();showToast("Discovery unlocked: "+label+" · +50 coins"+(state.discoveries.size===2?" · Esplanade hoodie unlocked":""));state.coins+=50;ui.coins.textContent=state.coins;saveProgress();
}
function saveAvatar(look=state.avatar){if(onlineMode)return onlineSaveLook(look);try{localStorage.setItem(saveKey("vk-avatar"),JSON.stringify({...originalDetails,...look}));return true;}catch(_){return false;}}
function saveProgress(){if(onlineMode)return;try{localStorage.setItem(saveKey("vk-progress"),JSON.stringify({coins:state.coins,ownedItems:state.ownedItems,discoveries:[...state.discoveries],meetGreetings:[...state.meetGreetings],esmeraldaVisitAt:state.esmeraldaVisitAt,dragonVisitAt:state.dragonVisitAt,snowWhiteRideDay:state.snowWhiteRideDay,smallWorldRideDay:state.smallWorldRideDay,fireworksBest:state.fireworksBest,fireworksPlayed:state.fireworksPlayed,fireworksProgress:state.fireworksProgress}));}catch(_){}saveInventory();}
function saveInventory(){if(onlineMode){onlineSaveLanyard();return;}try{localStorage.setItem(saveKey("vk-inventory"),JSON.stringify({pins:state.pins,displayedPins:state.displayedPins,favoritePins:state.favoritePins,tradeOfferPins:state.tradeOfferPins,activePin:state.activePin,items:state.inventoryItems}));}catch(_){}}

// Illustrated park-facing plan, with a moving local minimap and a fit/zoom/pan overview.
function drawZoneMap(canvas,zoom=1,mini=false){
  if(!canvas||!world)return;
  if(world.jungleDock?.inside){drawJungleDockMap(canvas,world.player.position,zoom,mini);return;}
  if(world.pirates?.inside){drawPiratesMap(canvas,world.player.position,zoom,mini);return;}
  if(!mini){
    // The full map canvas uses its visible aspect ratio, rather than stretching
    // a fixed desktop canvas into a phone-sized square.
    const width=Math.round(canvas.clientWidth),height=Math.round(canvas.clientHeight);
    if(width>0&&height>0&&(canvas.width!==width||canvas.height!==height)){canvas.width=width;canvas.height=height;}
  }
  if(world.castleTour?.active==="gallery"){drawCastleGalleryMap(canvas,world.player.position,zoom,mini);return;}
  if(world.castleTour?.active==="cavern"){drawDragonCavernMap(canvas,world.player.position,zoom,mini);return;}
  if(world.lobby?.inside){drawLobbyMap(canvas,world.player.position,zoom,mini);return;}
  if(world.caseys?.inside){drawCaseysMap(canvas,world.player.position,zoom,mini);return;}
  if(world.storybook?.inside){drawStoryMap(canvas,world.player.position,zoom,mini);return;}
  if(world.emporium?.inside){drawEmporiumMap(canvas,world.player.position,zoom,mini);return;}
  if(world.boutique?.inside){drawBoutiqueMap(canvas,world.player.position,zoom,mini);return;}
  for(const [id,def] of Object.entries(newShopDefinitions))if(world[id]?.inside){def.map(canvas,world.player.position,zoom,mini);return;}
  const ctx=canvas.getContext("2d");if(!ctx)return;
  const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);
  const bounds=parkMapBounds({village:!!world.village,mainStreet:!!world.mainStreet,fantasyland:!!world.fantasyland});
  const {scale,sx,sy}=parkMapProjection(w,h,bounds,world.player.position,zoom,mini,state.mapPan);
  const labels=[];
  const line=(pts,color,width)=>{ctx.beginPath();pts.forEach(([x,z],i)=>i?ctx.lineTo(sx(x),sy(z)):ctx.moveTo(sx(x),sy(z)));ctx.strokeStyle=color;ctx.lineWidth=Math.max(.7,scale*width);ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();};
  const label=(t,x,z,size=11,color="#f4e7ca",priority=1)=>{labels.push({t,x:sx(x),y:sy(z),size:mini?13:Math.max(9,Math.min(14,size)),color,priority});};
  const dot=(x,z,r,color,stroke="#fff2d5")=>{ctx.beginPath();ctx.arc(sx(x),sy(z),Math.max(1.2,scale*r),0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.lineWidth=Math.max(.65,scale*.12);ctx.strokeStyle=stroke;ctx.stroke();};
  const block=(x,z,bw,bd,color,stroke="#e8d4ad")=>{ctx.fillStyle=color;ctx.strokeStyle=stroke;ctx.lineWidth=Math.min(1.5,Math.max(.7,scale*.35));ctx.beginPath();ctx.roundRect(sx(x+bw/2),sy(z-bd/2),bw*scale,bd*scale,Math.min(3,Math.max(1,scale*.6)));ctx.fill();ctx.stroke();};
  ctx.fillStyle="#29483d";ctx.fillRect(0,0,w,h);
  for(let i=0;i<50;i++){const x=-41+(i*17%83),z=-59+(i*29%205);dot(x,z,.3,"#3d6249","#3d6249");}
  // VMK-inspired Esplanade: social hub, services, quests, pins and central fountain.
   block(0,112,78,58,"#b6a98f","#e1d3b7");block(0,112,72,52,"#c7baa1","#e8dcc6");dot(0,112,6.2,"#5d9ab0","#e2c77f");block(-27,113,9,15,"#c98e87");block(parkNewsBoard.x,parkNewsBoard.z,parkNewsBoard.halfW*2,parkNewsBoard.halfD*2,"#c59a55");block(cart.x,cart.z,cart.halfX*2,cart.halfZ*2,"#c59a55");
   if(!mini)label("ESPLANADE",0,137,13,"#fff1d5",4);label(mini?"SERVICES":"GUEST SERVICES",-27,103,9);label("NEWS",0,140,9);label(mini?"PINS":"PIN TRADING",cart.x,cart.z-5,9);if(world.village)label(mini?"VILLAGE":"TO DISNEY VILLAGE",43,122,9,"#fff1d5",2);else if(!mini){label("ADVENTURE WORLD CLOSED",30,122,8,"#fff1d5",2);label("DISNEY VILLAGE CLOSED",-29,128,8,"#fff1d5",2);}
   block(0,67,72,36,"#c7baa1","#e8dcc6");
   for(const path of gardenApproachPaths)line(path,"#b29c86",7.65);
   for(const path of sideGalleryPaths)line(path,"#d0b99b",3.03);
   line([[-11.2,73.2],[11.2,73.2]],"#e1c8a7",1.85);
   block(0,(hotelApron.z0+hotelApron.z1)/2,hotelApron.halfW*2,hotelApron.z1-hotelApron.z0,"#d6bda4","#ead4b7");
   for(const [b,col] of [[pond,"#5d9da6"],[floral,"#bd8393"],...[...sideBeds,...parterres].map(b=>[b,"#68935d"]),...streamGardens.map(b=>[b,"#609ca0"]),...viewGazebos.map(b=>[b,"#aa7467"])]){ctx.beginPath();ctx.ellipse(sx(b.x),sy(b.z),b.rx*scale,b.rz*scale,0,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();ctx.strokeStyle="#e8dcc6";ctx.lineWidth=1.5;ctx.stroke();}
   if(!mini)label("FANTASIA GARDENS",0,77,10,"#fff1d5",4);
   for(const side of [-1,1]){for(const z of [56,68,80])dot(side*29,z,1.8,"#3d704d","#d0bd91");line([[side*36,52],[side*36,82]],"#9a855e",1.5);}
    line([[-40,84],[-13.5,84]],"#d4c19d",2);line([[13.5,84],[40,84]],"#d4c19d",2);line([[-40,84],[-40,143],[40,143]],"#d4c19d",2);
    if(world.village){
      line([[40,143],[40,127.4]],"#d4c19d",2);line([[40,116.6],[40,84]],"#d4c19d",2);
      block(44,122,8,9.8,"#c3b8a5");block(86,121,76,16,"#c3b8a5");
      for(const b of villageBuildings){block(b.x,b.z,b.halfW*2,b.halfD*2,b.colour);if((mini&&b.id==="hard-rock-cafe")||(!mini&&scale>1.6))label(b.id==="hard-rock-cafe"?"HARD ROCK":b.name.toUpperCase(),b.x,b.z,9);}
      if(!mini){label("DISNEY VILLAGE",86,122,12,"#fff1d5",4);if(scale<=1.6)label("HARD ROCK",76,106,9);}
    }else line([[40,143],[40,84]],"#d4c19d",2);
   block(-24,50,30,8,"#d29d9f","#f5e2c4");block(24,50,30,8,"#d29d9f","#f5e2c4");
   line([[-8,hotel.admissionZ],[0,hotel.admissionZ],[8,hotel.admissionZ]],"#e4c77e",2);label(mini?"HOTEL":"DISNEYLAND HOTEL",0,52,10,"#f5d88f",4);if(world.lobby){dot(lobbyEntry.x,lobbyEntry.z,1.2,"#e2b96b");if(!mini)label("HOTEL LOBBY",lobbyEntry.x,59.2,8,"#f5d88f");}label(mini?"GATES":"PARK ADMISSION",0,45,8,"#f5d88f",3);
   block(0,world.mainStreet?29:0,22,world.mainStreet?34:92,"#c4b69a","#e1d4bb");line([[-11,39],[-11,22],[-11,5]],"#dfd0b1",1.2);line([[11,39],[11,22],[11,5]],"#dfd0b1",1.2);if(!world.mainStreet)label("MAIN STREET U.S.A.",0,4,13);if(world.admission){ctx.beginPath();for(const [i,b] of [...stationPlazaEdge.map(e=>[-e.w,e.z]),...stationPlazaEdge.slice().reverse().map(e=>[e.w,e.z])].entries()){if(i===0)ctx.moveTo(sx(b[0]),sy(b[1]));else ctx.lineTo(sx(b[0]),sy(b[1]));}ctx.closePath();ctx.fillStyle="#c7ac92";ctx.fill();ctx.strokeStyle="#e5d1b4";ctx.stroke();for(const b of stationPlazaPlanters){ctx.beginPath();ctx.ellipse(sx(b.x),sy(b.z),b.rx*scale,b.rz*scale,0,0,Math.PI*2);ctx.fillStyle="#66835a";ctx.fill();}if(!mini)label("STATION PLAZA",0,(stationPlaza.z0+stationPlaza.z1)/2,8,"#fff1d5",2);}
   if(world.town){block(townSquare.x,townSquare.z,townSquare.halfW*2,townSquare.halfD*2,"#bd9079");block(hallApproach.x,hallApproach.z,hallApproach.halfW*2,hallApproach.halfD*2,"#bd9079");dot(bandstand.x,bandstand.z,bandstand.r,"#477b69");dot(flagGarden.x,flagGarden.z,flagGarden.rx,"#68935d");block(cityHall.x,cityHall.z,cityHall.halfW*2,cityHall.halfD*2,"#a85e55");if(!mini)label("TOWN SQUARE",0,station.z-station.halfD-2.4,10,"#fff1d5",4);label("CITY HALL",cityHall.x,cityHall.z,9);}
   if(world.admission){block(0,station.z,station.halfW*2,station.halfD*2,"#b4b6af","#e0cb9e");label(mini?"STATION":"MAIN STREET STATION",0,station.z,9,"#fff1d5",3);if(world.fantasyland){const rail=platformStation("main-street");line([rail.groundEntry,rail.landingWest,rail.landingEast,rail.top,rail.board].filter(Boolean).map(q=>[q.x,q.z]),"#d9b86d",2.5);}}
   if(world.streetscape){for(const [b,name] of [[storybookStore,"STORYBOOK STORE"],[transportationCompany,"TRANSPORTATION CO."]]){if(!b)continue;block(b.x,b.z,b.halfW*2,b.halfD*2,"#a65d50");if(!mini&&scale>2)label(name,b.x,b.z,8);else if(mini&&b===storybookStore)label("BOOKSHOP",b.x,b.z,9);}dot(storybookStore.entry.x,storybookStore.entry.z,.9,"#d4b069");}
   if(world.mainStreet){
     block(0,(street.startZ+street.endZ)/2,26,street.startZ-street.endZ,"#bd9079","#dfd3ba");
     block(0,street.plazaZ,street.plazaHalfW*2,street.plazaHalfD*2,"#b7a88f");
     if(world.castlePlaza)for(const branch of castleFutureApproaches){
       const outline=castleFutureApproachBounds(branch);ctx.beginPath();outline.forEach(([x,z],i)=>i?ctx.lineTo(sx(x),sy(z)):ctx.moveTo(sx(x),sy(z)));ctx.closePath();ctx.fillStyle="#b7a88f";ctx.fill();ctx.strokeStyle="#6b856a";ctx.lineWidth=Math.max(.8,scale*.22);ctx.stroke();
       const end=branch.rows.at(-1);line([[branch.side*end.inner,end.z],[branch.side*end.outer,end.z]],"#d7bf91",.65);
       if(!mini)label(branch.side===1?"FRONTIERLAND · CLOSED":"DISCOVERYLAND · RESERVED",branch.side*(end.inner+end.outer)/2,end.z+1.75,8,"#fff1d5",3);
     }

     for(const s of [-1,1]){block(s*23,17.5,21.5,11,"#b7a88f");block(s*21.5,-17,18,6,"#bd9079");}
     if(world.caseysTerrace){block(terraceBounds.x,terraceBounds.z,terraceBounds.halfW*2,terraceBounds.halfD*2,"#c8ae91","#e8cfa7");for(const t of terraceTables)block(t.x,t.z,1.48,1.48,"#587451");if(!mini)label("CASEY’S TERRACE",terraceBounds.x,terraceBounds.z,8,"#fff1d5",2);}
     for(const b of mainStreetBuildings){block(b.x,b.z,b.halfW*2,b.halfD*2,b.base||"#d7b987");if(mini&&b.id==="caseys")label("CASEY’S",b.x,b.z,10);if(mini&&b.id==="motors")label("MOTORS",b.x,b.z,10);if(!mini&&scale>3.4&&b.halfD>2){const short=b.name.split(" · ")[0].split(" – ")[0].replace("Fine China & Porcelains","");label(short.toUpperCase(),b.x,b.z,8,"#fff1d5");}}
     if(world.arcades) for(const a of arcadeMap){
       block(a.x,(a.zStart+a.zEnd)/2,a.halfW*2,a.zStart-a.zEnd,"#73948b","#d6c291");
       {const middle=(a.zStart+a.zEnd)/2,z=mini?Math.max(a.zEnd+9,Math.min(a.zStart-9,world.player.position.z)):middle;ctx.save();ctx.translate(sx(a.x),sy(z));ctx.rotate(-Math.PI/2);ctx.font="700 "+(mini?11:scale>2?10:8)+"px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#fff1d5";ctx.fillText((!mini&&scale>1.6?a.name:a.name.split(" ")[0]).toUpperCase(),0,0);ctx.restore();}
     }
     if(!mini){label("MAIN STREET U.S.A.",0,-9,12,"#fff1d5",4);label("CENTRAL PLAZA",0,street.plazaZ,12,"#fff1d5",4);if(scale>2.5){label("FLOWER ST",20,-17,9);label("MARKET ST",-20,-17,9);}}
   }else{
     const buildings=[[-17,39,"CASTLE GIFTS"],[17,39,"MARKET BAKERY"],[-17,22,"CAFÉ BELLE"],[17,22,"DISCOVERY ARCADE"],[-17,11,"EMPORIUM"]];buildings.forEach(([x,z,name])=>{block(x,z,9.5,7.5,"#d7b987");dot(x,z,.95,"#f0d7a2");if(!mini&&scale>2.1)label(name,x,z-6,9,"#fff1d5");});
   }
   if(world.castlePlaza){
     for(const b of castlePlazaBeds){ctx.beginPath();ctx.ellipse(sx(b.x),sy(b.z),b.rx*scale,b.rz*scale,0,0,Math.PI*2);ctx.fillStyle="#6f9b64";ctx.fill();ctx.strokeStyle="#e9c5a0";ctx.lineWidth=1;ctx.stroke();}
     block(-10.5,-68.75,11.6,5.25,"#548d9e");block(10.5,-68.75,11.6,5.25,"#548d9e");
     block(0,(castleBridge.z0+castleBridge.z1)/2,9.2,castleBridge.z0-castleBridge.z1,"#d3bd9b");dot(0,-57.2,2.9,"#e2c69e","#a58d6e");
   }
   const castleMapZ=world.parisCastle?-79.8:world.mainStreet?street.castleZ:-18;
   block(0,castleMapZ,31,21,"#c9959e","#f2dfb8");dot(0,castleMapZ,6.5,"#547aa3","#f2dfb8");
   for(const [x,z,r] of [[-10,-73,2.3],[10,-74,2.5],[-6,-86,2.2],[8,-84,2.4]])dot(x,world.parisCastle?z:castleMapZ,r,"#547aa3");
   label(mini?"CASTLE":"SLEEPING BEAUTY CASTLE",0,castleMapZ,12,"#fff1d5",5);
   if(world.fantasyland){
     block((fantasylandBounds.minX+fantasylandBounds.maxX)/2,(fantasylandBounds.minZ+fantasylandBounds.maxZ)/2,fantasylandBounds.maxX-fantasylandBounds.minX,fantasylandBounds.maxZ-fantasylandBounds.minZ,"#b3a18a","#ead6b1");
     for(const b of fantasylandBuildings)block(b.x,b.z,b.halfW*2,b.halfD*2,b===snowWhiteBuilding?"#5d806f":"#b98663");
     for(const b of fantasylandBeds)dot(b.x,b.z,b.r,"#6d9965");for(const b of fantasylandGardenBeds)block(b.x,b.z,b.halfW*2,b.halfD*2,"#6c975b");
     block((smallWorldBounds.minX+smallWorldBounds.maxX)/2,(smallWorldBounds.minZ+smallWorldBounds.maxZ)/2,smallWorldBounds.maxX-smallWorldBounds.minX,smallWorldBounds.maxZ-smallWorldBounds.minZ,"#c2b79b");
     block(smallWorldFacade.x,smallWorldFacade.z,smallWorldFacade.halfW*2,smallWorldFacade.halfD*2,"#7ebacb");block(importsExterior.x,importsExterior.z,importsExterior.halfW*2,importsExterior.halfD*2,"#9bbdc2");block(sirMickeysExterior.x,sirMickeysExterior.z,sirMickeysExterior.halfW*2,sirMickeysExterior.halfD*2,"#b9927d");if(!mini)label("SIR MICKEY’S",sirMickeysExterior.x,sirMickeysExterior.z,9,"#fff4d8",4);
     for(const b of smallWorldBeds)dot(b.x,b.z,b.rx,"#709c70");{const rail=platformStation("fantasyland"),r=rail.platform;block((r.minX+r.maxX)/2,(r.minZ+r.maxZ)/2,r.maxX-r.minX,r.maxZ-r.minZ,"#bd9e72");line([rail.groundEntry,rail.top,rail.board].map(q=>[q.x,q.z]),"#d9b86d",2);label("RAILROAD STATION",rail.train.x,rail.train.z,8,"#fff4d8",4);}dot(smallWorldGlobe.x,smallWorldGlobe.z,smallWorldGlobe.r,"#629faa");
     if(!mini){line([[0,-106],[smallWorldConnection.x,smallWorldConnection.z],[-45,smallWorldConnection.z]],"#ffe7a5",1.6);label("TO SMALL WORLD",-24,smallWorldConnection.z+2,9,"#fff4d8",4);label("SMALL WORLD",smallWorldFacade.x,smallWorldFacade.z,11,"#fff4d8",4);label("IMPORTS",importsExterior.x,importsExterior.z,8,"#fff4d8",4);}dot(fantasylandCarousel.x,fantasylandCarousel.z,fantasylandCarousel.r,"#b58c80");if(!mini)label("LANCELOT",fantasylandCarousel.x,fantasylandCarousel.z,7,"#e9ce97",4);
     line([[0,-69],[0,-91],[0,-102],[snowWhiteEntrance.x,-102]],"#f8db9b",3.4);
     dot(snowWhiteEntrance.x,snowWhiteEntrance.z,1,"#b85c6a");
     label("FANTASYLAND",0,-111,12,"#fff1d5",5);label("SNOW WHITE",snowWhiteBuilding.x,snowWhiteBuilding.z,9,"#fff1d5",5);
   }
   if(world.castleGroundFloor){block(0,(castleHall.startZ+castleHall.endZ)/2,castleHall.halfW*2,castleHall.startZ-castleHall.endZ,"#ccb598","#eddfc8");line([[0,-69],[0,-91]],"#f8db9b",2.4);block(dragonWestPath.x,(dragonWestPath.z0+dragonWestPath.z1)/2,dragonWestPath.halfW*2,dragonWestPath.z0-dragonWestPath.z1,"#ccb598","#eddfc8");}
   if(world.castleTour){dot(4.36,-77.15,.65,"#e6c575");dot(dragonWestEntry.x,dragonWestEntry.z,.65,"#e6c575");if(!mini&&scale>1.8){label("GALLERY STAIRS",4.36,-76.1,9,"#fff1d5",3);label("DRAGON",dragonWestEntry.x,-67.4,9,"#fff1d5",3);}}
   if(!world.mainStreet&&!mini)label("FUTURE PARK EXPANSION",0,-49,9,"#d7e2e9");
   if(meetGreets)for(const g of meetGreets.locations){dot(g.x,g.z,.9,"#b44863");const q=meetQueues.find(q=>q.id===g.id);if(q){line([[q.entry.x,q.entry.z],[q.front.x,q.front.z]],"#b78c61",1.1);dot(q.handler.x,q.handler.z,.47,"#e3c479");}if(scale>1.6)label(g.name.split(" ")[0].toUpperCase(),g.x,g.z+2.0,9,"#ffe5ad");}
   // Prefer legible major landmarks and don't paint labels over the avatar or
   // one another. Mini-map labels are short, since the canvas is 94px on phones.
   const px=sx(world.player.position.x),py=sy(world.player.position.z),occupied=[{x:px-11,y:py-11,w:22,h:22}];
   ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";
   for(const l of labels.sort((a,b)=>b.priority-a.priority)){
     ctx.font="700 "+l.size+"px sans-serif";const lw=ctx.measureText(l.t).width+5,lh=l.size+4;
     const r={x:l.x-lw/2,y:l.y-lh/2,w:lw,h:lh};
     if(r.x<2||r.y<2||r.x+r.w>w-2||r.y+r.h>h-2||occupied.some(o=>r.x<o.x+o.w&&r.x+r.w>o.x&&r.y<o.y+o.h&&r.y+r.h>o.y))continue;
     occupied.push(r);ctx.lineWidth=mini?3:2.5;ctx.strokeStyle="#172a38";ctx.strokeText(l.t,l.x,l.y);ctx.fillStyle=l.color;ctx.fillText(l.t,l.x,l.y);
   }
   if(px>=0&&px<=w&&py>=0&&py<=h){
     const heading=mapHeadingVector(world.player.rotation.y);const radius=mini?10:8;
     ctx.save();ctx.translate(px,py);ctx.rotate(Math.atan2(heading.y,heading.x)+Math.PI/2);
     ctx.beginPath();ctx.moveTo(0,-radius);ctx.lineTo(-radius*.68,radius*.72);ctx.lineTo(0,radius*.36);ctx.lineTo(radius*.68,radius*.72);ctx.closePath();
     ctx.fillStyle="#ffe183";ctx.fill();ctx.strokeStyle="#142839";ctx.lineWidth=mini?1.5:2.2;ctx.stroke();ctx.restore();
   }

}
function getFavorites(){return normalizeLanyard(state.favoritePins,"favorites",state.pins);}
function getTradeOffers(){return normalizeLanyard(state.tradeOfferPins,"offers",state.pins);}
let lanyardWritePending=false;
async function saveLanyardSelection(kind,ids){
 const fallback=status=>({status,favoritePins:getFavorites(),tradeOfferPins:getTradeOffers()});
 if(lanyardWritePending)return fallback("unavailable");
 const next=normalizeLanyard(ids,kind,state.pins);
 if(!["favorites","offers"].includes(kind)||JSON.stringify(ids)!==JSON.stringify(next))return fallback("invalid");
 lanyardWritePending=true;
 try{
  if(onlineMode){
   const result=await onlineCall(()=>kind==="favorites"?account.saveFavoritePins(next):account.saveTradeOfferPins(next));
   if(!result?.profile||!acceptProfile(result.profile))return fallback("unavailable");
   socialUI?.refreshInventory();return fallback(result.status);
  }
  if(kind==="favorites")state.favoritePins=next;else state.tradeOfferPins=next;
  saveInventory();syncFavoritePins();if(characterProfile?.isOpen())characterProfile.update(characterProfileData());return fallback("saved");
 }catch(_){return fallback("unavailable");}finally{lanyardWritePending=false;}
}
async function onToggleFavorite(id){
 const next=getFavorites(),index=next.indexOf(id),fallback=status=>({status,favoritePins:getFavorites()});
 if(isRetiredPin(id)||!state.pins.includes(id)||!pinById(id))return fallback("unowned");
 if(index>=0)next.splice(index,1);else if(next.length>=5)return fallback("full");else next.push(id);
 return saveLanyardSelection("favorites",next);
}
function characterProfileData(){return {avatar:{...state.avatar},coins:state.coins,displayedPins:activePinIds(state.displayedPins),favoritePins:getFavorites(),tradeOfferPins:getTradeOffers(),activePin:isRetiredPin(state.activePin)?null:state.activePin,items:owned(state),lanyardVisible:getLanyardVisible()};}
function openPublicCharacterProfile(profile){
  if(!socialUI?.isOpen()||!onlineMode||!profile?.avatar||previewEngine)return;
  releaseAllControls();jumpQueued=false;el("game-shell").classList.add("profile-open");
  if(!publicCharacterProfile)publicCharacterProfile=createCharacterProfile({
    host:el("game-shell"),readOnly:true,
    onPreview:canvas=>initAvatarPreview(canvas,publicCharacterProfileData.avatar),
    onClose:()=>{disposeAvatarPreview();publicCharacterProfileData=null;releaseAllControls();jumpQueued=false;el("game-shell").classList.remove("profile-open");socialUI?.focusPeerMenu();},
    renderPin:id=>pinById(id)?pinArtwork(pinById(id),"small"):""
  });
  publicCharacterProfileData=profile;
  publicCharacterProfile.open({avatar:profile.avatar,displayedPins:activePinIds(profile.displayedPins),favoritePins:activePinIds(profile.favoritePins),tradeOfferPins:normalizeLanyard(profile.tradeOfferPins,"offers")});
}
let publicCharacterProfileData=null;
function openCharacterProfile(){if(caseysChallengeActive())return;
  if(admissionScan)return;
  if(jungleUI?.isOpen()||snowWhiteSession||fireworksUI?.isOpen())return;
  if(!state.avatar.starter||!worldEntered)return openCreator();
  socialUI?.close();hidePanel();releaseAllControls();jumpQueued=false;
  multiplayer?.update({visible:false});el("game-shell").classList.add("profile-open");el("touch-controls").classList.add("hidden");
  if(!characterProfile)characterProfile=createCharacterProfile({
    host:el("game-shell"),onPreview:canvas=>initAvatarPreview(canvas),
    onClose:()=>{disposeAvatarPreview();releaseAllControls();jumpQueued=false;el("game-shell").classList.remove("profile-open");el("touch-controls").classList.remove("hidden");canvas.focus({preventScroll:true});},
    onEdit:()=>openCreator("appearance"),onWardrobe:slot=>openCreator("wardrobe",slot),onSettings:openGameSettings,onParkQuest:()=>openPanel("park-quest"),onLanyardToggle:world.avatarParts?.setLanyard?()=>{setLanyardVisible(!getLanyardVisible());world.avatarParts.setLanyard?.(getLanyardVisible());previewParts?.setLanyard?.(getLanyardVisible());characterProfile.update(characterProfileData());}:null,
    onNavigate:type=>openPanel(type==="quests"?"park-quest":type==="character"?"avatar":type),
    renderPin:id=>pinById(id)?pinArtwork(pinById(id),"small"):""
  });
  characterProfile.open(characterProfileData());
}
const shopSelections=new Map();
let pinbook=null;
async function togglePinbookLanyard(id){
 if(!tradeOfferPin(id)||!state.pins.includes(id))return false;
 const next=getTradeOffers(),i=next.indexOf(id);
 if(i>=0)next.splice(i,1);else if(next.length<15)next.push(id);
 else{showToast("Your trade board is full. Remove an offer first.");return false;}
 const result=await saveLanyardSelection("offers",next);
 if(result.status!=="saved"){showToast("Could not save your trade offers. Try again.");return false;}
 return true;
}
let shopPurchasePending=false;
function currentCatalogue(){return catalogueFor(state.activeShop,pinById,fortunePin);}
function shopOwned(item){return item.kind==="clothing"?owned(state).includes(item.id):state.pins.includes(item.id);}
function shopAllowed(id){
 const guide=interaction?.guide;
 if(guide&&shopForGuide(guide)===id){
  if(!interaction.ready||interaction.closing||!guideInRange(guide,world.player.position,state.gateOpened))return false;
  if(id==="pin-stall")return !indoorRoom();
  const inside={hotel:world.lobby?.inside,caseys:world.caseys?.inside,storybook:world.storybook?.inside,emporium:world.emporium?.inside,boutique:world.boutique?.inside,disneyCo:world.disneyCo?.inside,candy:world.candy?.inside,motors:world.motors?.inside,imports:world.imports?.inside,sirMickeys:world.sirMickeys?.inside};
  return !!inside[id]&&(id==="hotel"||state.gateOpened);
 }
 if(interaction||indoorRoom())return false;
 if(id==="pin-stall")return false; // Pin cart sales are handled through the cast member.
 return state.nearStore===id;
}
function showShopCatalogue(){
 const store=currentCatalogue();if(!store){ui.panelContent.textContent="No shop is available.";return;}
 if(!shopSelections.has(state.activeShop))shopSelections.set(state.activeShop,{tab:defaultShopTab(state.activeShop),id:null,page:0});
 ui.panelTitle.textContent=store.name;
 renderShopCatalogue({host:ui.panelContent,items:store.items,coins:state.coins,shopName:store.name,location:store.location,intro:store.intro,selection:shopSelections.get(state.activeShop),owned:shopOwned,renderPin:id=>pinById(id)?pinArtwork(pinById(id)):"",pending:shopPurchasePending,onBuy:buyShopItem});
}
async function buyShopItem(item){
 const id=state.activeShop,store=currentCatalogue();
 if(shopPurchasePending||activePanelType!=="shop"||ui.panel.classList.contains("hidden")||!store||!shopAllowed(id))return;
 const canonical=store.items.find(i=>i.id===item?.id&&i.kind===item?.kind);
 if(!canonical||canonical.kind==="reward"||shopOwned(canonical)||state.coins<canonical.price)return;
 shopPurchasePending=true;showShopCatalogue();
 try{
  let result={status:"unavailable"};
  if(onlineMode){result=await onlineEconomy(canonical.kind==="pin"?"buy_pin":"buy_clothing",canonical.id)||result;}
  else if(canonical.kind==="clothing"){if(buyClothing(state,canonical.id))result={status:"purchased"};}
  else if(id==="hotel"&&canonical.id===hotelPin.id)result=purchaseHotelPin(state);
  else if(id==="caseys"&&canonical.id===caseysPin.id)result=purchaseCaseysPin(state);
  else if(id==="storybook"&&canonical.id===storybookPin.id)result=purchaseStorybookPin(state);
  else{
   state.coins-=canonical.price;state.pins.push(canonical.id);if(!state.ownedItems.includes(canonical.id))state.ownedItems.push(canonical.id);
   if(state.displayedPins.length<15){state.displayedPins.push(canonical.id);state.activePin??=canonical.id;}
   result={status:"purchased"};
  }
  if(result.status==="purchased"){if(!onlineMode){ui.coins.textContent=state.coins;saveProgress();}showToast(canonical.name+" added to your collection!");}
  else if(result.status==="insufficient")showToast("Not enough Park Coins.");
  else if(result.status==="expired")showToast("This limited-edition offer has ended.");
  else if(result.status!=="owned")showToast("Purchase could not be completed. Try again.");
 }finally{
  shopPurchasePending=false;
  if(activePanelType==="shop"&&!ui.panel.classList.contains("hidden")&&state.activeShop===id)showShopCatalogue();
 }
}
function openPanel(type){if(railroadUI?.isOpen||railroadJourney?.active)return;if(type==="hidden-mickey"){openHiddenMickeyCamera();return;}if(type==="quest"||type==="park-quest"&&smallWorldSession||caseysChallengeActive()||hiddenMickey?.isOpen)return;
  if(admissionScan||jungleUI?.isOpen()||piratesUI?.isOpen||snowWhiteSession||fireworksUI?.isOpen())return;
  socialUI?.close();characterProfile?.close();
  if(type!=="lanyard"&&lanyardEditor?.isOpen()){lanyardEditor.close();disposeAvatarPreview();}
  if(type!=="park-quest")parkQuestPanel?.close();
  activePanelType=type;
  if(type==="avatar"){hidePanel();openCharacterProfile();return;}
  releaseAllControls();
  const wasHidden=ui.panel.classList.contains("hidden");
  ui.panel.classList.remove("hidden");
  el("game-shell").classList.add("panel-open");
  ui.panel.classList.remove("map-panel","emporium-shop-panel","vmk-shop-panel","pinbook-panel","lanyard-editor-panel");
  if(type==="park-quest"){
    ui.panelTitle.textContent="Quest Journal";
    if(!parkQuestPanel)parkQuestPanel=createParkQuestPanel({host:ui.panelContent,
      read:()=>onlineMode?onlineCall(()=>account.parkQuest.progress()):Promise.resolve({status:"unavailable",stage:0,ready:false,steps:[],rewardPin:"kingdom-adventurer-quest"}),
      action:(action,stage)=>action==="continue"?onlineCall(()=>account.parkQuest.action(action,stage)):Promise.reject(Error("Talk to Phoebe")),
      onProfile:profile=>acceptProfile(profile),onNotify:showToast,
      isCurrent:()=>accountSuspended?false:onlineMode?(account?.session?.user?.id===onlineUserId?onlineUserId:false):"local-preview"});
    parkQuestPanel.open();
  }else if(type==="shop"){
    ui.panel.classList.add("vmk-shop-panel");showShopCatalogue();
  }else if(type==="caseys-food"){
    showCaseysMenu();
  }else if(type==="lanyard"){
    ui.panelTitle.textContent="My Pin Lanyard";
    ui.panel.classList.add("lanyard-editor-panel");
    if(!lanyardEditor)lanyardEditor=createLanyardEditor({host:ui.panelContent,getState:()=>state,onSave:saveLanyardSelection,onPreview:canvas=>initAvatarPreview(canvas),onNotify:showToast,renderMagic:mount=>mount.append(makeMagicLanyardSection())});
    resetMagicUser(magicCurrentUser());lanyardEditor.open();refreshMagicLanyardSection();refreshMagicStatus(true);
  }else if(type==="backpack"){
    ui.panelTitle.textContent="My Pinbook";ui.panel.classList.add("pinbook-panel");
    if(!pinbook)pinbook=createPinbook({host:ui.panelContent,getState:()=>state,
      getFavorites:()=>typeof getFavorites==="function"?getFavorites():[],
      onToggleFavorite:id=>typeof onToggleFavorite==="function"?onToggleFavorite(id):{status:"unavailable"},
      onToggleLanyard:togglePinbookLanyard,onNotify:showToast,
      getKeyCount:()=>onlineMode?accountFireworksProgress?.keys:guestProgress().keys,
      loadKeys:()=>onlineMode?onlineCall(()=>account.piratesTreasureProgress()).then(p=>p.keys):Promise.resolve(guestProgress().keys)});
    pinbook.open();
  }else if(type==="quest"){
    ui.panelTitle.textContent="Quest Journal";
    const count=state.discoveries.size;
    ui.panelContent.innerHTML='<div class="quest-journal-card"><span class="quest-journal-kicker">CURRENT STORY · ESPLANADE</span><h3>Welcome to the Kingdom</h3><p>Explore the Esplanade, then pass through the Disneyland Park gates and discover Main Street and Sleeping Beauty Castle.</p><div class="quest-journal-progress"><span style="width:'+Math.min(100,count/2*100)+'%"></span></div><strong>'+count+' / 2 discoveries</strong><ul><li class="'+(state.discoveries.has("castle")?'complete':'')+'">Discover Sleeping Beauty Castle</li><li class="'+(state.discoveries.has("emporium")?'complete':'')+'">Discover the Main Street Emporium</li></ul></div><p class="empty-note">Reward · Esplanade hoodie '+(count===2?'unlocked in Character':'for both discoveries')+'.</p>'+characterMasterJournal(state);
  }else if(type==="castle-story"){
    const chapter=castleStoryCard;
    ui.panelTitle.textContent="The Sleeping Beauty Gallery";
    ui.panelContent.innerHTML=chapter?'<article class="castle-story-card"><span>CHAPTER '+chapter.number+' OF 4</span><h3>'+chapter.title+'</h3><p>'+chapter.text+'</p><small>✦ '+chapter.motif+' ✦</small></article>':'<p class="empty-note">Approach a lectern to read its chapter of the story.</p>';
  }else if(type==="map"){
    ui.panelTitle.textContent=world.jungleDock?.inside?"Jungle Cruise · Dock":world.pirates?.inside?"Pirates Treasure Room":world.castleTour?.active==="gallery"?"Sleeping Beauty Castle · Gallery":world.castleTour?.active==="cavern"?"Dragon’s Lair":world.lobby?.inside?"Disneyland Hotel · Lobby":world.caseys?.inside?"Casey’s Corner":world.storybook?.inside?"The Storybook Store":world.emporium?.inside?"The Emporium":world.boutique?.inside?"La Boutique du Château":world.disneyCo?.inside?"Disney & Co.":world.candy?.inside?"Boardwalk Candy Palace":world.motors?.inside?"Main Street Motors":world.imports?.inside?"It’s a Small World Imports":world.sirMickeys?.inside?"Sir Mickey’s Boutique":"Esplanade & Disneyland Park";
    ui.panel.classList.add("map-panel");
    state.mapZoom=1;state.mapPan=null;
    ui.panelContent.innerHTML='<p class="map-intro">Castle at the top, Esplanade below. Zoom in and drag to explore the park, including Disney Village, Fantasia Gardens, both arcades and the stone bridge.</p><div class="zone-map-wrap"><canvas id="zone-map-canvas" width="760" height="650" aria-label="Park-facing map showing your location"></canvas></div><div class="map-zoom-row"><label for="map-zoom">ZOOM</label><input id="map-zoom" type="range" min="1" max="3.5" step="0.05" value="1"><span id="map-zoom-value">100%</span><button type="button" id="map-fit" class="map-fit">FIT</button></div><div class="map-legend"><span><i class="legend-player"></i>You / heading</span><span><i class="legend-castle"></i>Castle</span><span><i class="legend-shop"></i>Shops</span><span><i class="legend-gate"></i>Gates</span><span><i class="legend-path"></i>Paths</span><span><i class="legend-meet"></i>Characters</span></div>';
    if(galleryPortalReady())ui.panelContent.querySelector(".map-intro").textContent="Explore the stained-glass gallery and read the four story lecterns. Jungle Cruise and the Pirates Treasure Room now flank the Fireworks staircase. Return downstairs to the castle hall or exit towards Fantasyland. The Dragon’s Lair has its own exterior entrance.";
    if(world.castleTour?.active==="cavern")ui.panelContent.querySelector(".map-intro").textContent="View the dragon from the safe viewing path. Return through the entrance to the western castle path.";
    if(world.lobby?.inside)ui.panelContent.querySelector(".map-intro").textContent="Explore the royal library, reception and chandelier. Face the lobby exit door to return to Gardens. The park admission gates are outside.";
    if(world.caseys?.inside)ui.panelContent.querySelector(".map-intro").textContent="Visit the ballpark counter and enjoy the dining room. Approach and face the exit to return to Main Street.";
    if(world.storybook?.inside)ui.panelContent.querySelector(".map-intro").textContent="Explore the Victorian bookshelves, gallery and counter. Face the exit door to return to Town Square.";
    if(world.emporium?.inside)ui.panelContent.querySelector(".map-intro").textContent="Visit Margot’s merchandise counter or Esmeralda’s fortune booth. Face the exit door to return to Main Street.";
    const zoom=document.getElementById("map-zoom"),canvas=document.getElementById("zone-map-canvas"),fit=document.getElementById("map-fit");
    if(world.boutique?.inside)ui.panelContent.querySelector(".map-intro").textContent="Browse festive souvenirs and return to the castle passage.";
    if(world.disneyCo?.inside||world.candy?.inside||world.motors?.inside)ui.panelContent.querySelector(".map-intro").textContent="Visit the merchandise counter or explore the room. Face the exit door to return to Main Street.";
    if(world.sirMickeys?.inside)ui.panelContent.querySelector(".map-intro").textContent="Discover five royal tailoring collections. Speak to Léon behind the counter to browse clothing, and approach the exit to return to Fantasyland.";
    if(indoorRoom()){zoom.max="1.4";fit.textContent="RESET";canvas.classList.add("indoor-map");ui.panelContent.querySelector(".map-legend").innerHTML='<span><i class="legend-player"></i>You</span>';}
    const repaint=()=>{drawZoneMap(canvas,state.mapZoom,false);};
    zoom.addEventListener("input",()=>{state.mapZoom=Number(zoom.value);if(state.mapZoom===1)state.mapPan=null;document.getElementById("map-zoom-value").textContent=Math.round(state.mapZoom*100)+"%";repaint();});
    fit.addEventListener("click",()=>{state.mapZoom=1;state.mapPan=null;zoom.value="1";document.getElementById("map-zoom-value").textContent="100%";repaint();});
    let drag=null;
    canvas.addEventListener("pointerdown",e=>{if(indoorRoom()||state.mapZoom<=1||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
    canvas.addEventListener("pointermove",e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const bounds=parkMapBounds({village:!!world.village,mainStreet:!!world.mainStreet,fantasyland:!!world.fantasyland}),p=parkMapProjection(canvas.width,canvas.height,bounds,world.player.position,state.mapZoom,false,state.mapPan);
      state.mapPan={x:Math.max(bounds.minX,Math.min(bounds.maxX,p.cx+(e.clientX-drag.x)/p.scale)),z:Math.max(bounds.minZ,Math.min(bounds.maxZ,p.cz-(e.clientY-drag.y)/p.scale))};
      drag={id:e.pointerId,x:e.clientX,y:e.clientY};repaint();
    });
    for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,()=>{drag=null;});
    requestAnimationFrame(repaint);

  }
  if(wasHidden)ui.panel.querySelector(".panel").scrollTop=0;
  if(wasHidden||!ui.panel.contains(document.activeElement))el("close-panel").focus({preventScroll:true});
}
// Centralised toolbar routing: stop bubbling and map each button to its own panel.
const toolbar=document.querySelector(".toolbar");
document.getElementById("mini-map-open").addEventListener("click",()=>openPanel("map"));
document.getElementById("mini-map-toggle").addEventListener("click",()=>{if(!prefs.map||activeShopRoom()||!worldControlsAvailable())return;miniMapExpanded=!miniMapExpanded;syncShopMiniMap();});
toolbar.addEventListener("click",e=>{
 const button=e.target.closest("button[data-panel]");
 if(!button||!toolbar.contains(button))return;
 e.preventDefault();e.stopPropagation();
 const panel=button.dataset.panel;
 if(panel==="shop")state.activeShop="emporium";
 openPanel(panel);
});

// The follow camera stays parked while a separate camera frames the conversation.
const byId=id=>document.getElementById(id);
const conversation=byId("conversation"),reader=byId("board-reader");
const replies=["guest-treasure-button","guest-quest-button","guest-info-button","guest-hidden-mickey-button","goodbye","guest-park-quest-button"].map(byId);
const phoebeDialogue=Object.freeze({
  ...phoebeReleaseDialogue(),
  hunt:"Fancy a little challenge? There are twenty Hidden Mickeys tucked away around the park. Open your camera, spot a Mickey and line it up in the viewfinder before pressing the shutter! Photograph ten different Mickeys to unlock Barnyard Concert, and find all twenty for Steamboat Willie. Your photo journal will keep track of them.",
  park:"You’re in the Esplanade! There’s a lovely little pin stall by the fountain. Follow the promenade to the park gates, then Main Street takes you right up to the castle."
});
let interaction=null;
let caseysFoodPending=false,caseysEating=null,caseysEatQueued=false;
let pendingFoodOrder=null;
function caseysOrderId(){
 const key="vk-caseys-pending-order:"+onlineUserId;
 try{const saved=sessionStorage.getItem(key);if(saved&&/^[0-9a-f-]{36}$/i.test(saved))pendingFoodOrder=saved;}catch(_){}
 if(!pendingFoodOrder){pendingFoodOrder=crypto.randomUUID();try{sessionStorage.setItem(key,pendingFoodOrder);}catch(_){}}
 return pendingFoodOrder;
}
function clearCaseysOrder(){try{sessionStorage.removeItem("vk-caseys-pending-order:"+onlineUserId);}catch(_){}pendingFoodOrder=null;}
function showCaseysMenu(message=""){
 ui.panelTitle.textContent="Casey’s Corner · Menu";
 ui.panelContent.innerHTML=renderCaseysMenu({coins:state.coins,pending:caseysFoodPending,message});
 ui.panelContent.querySelector("#caseys-buy-hot-dog")?.addEventListener("click",buyCaseysFood);
 const challenge=document.createElement("button");challenge.type="button";challenge.className="pin-action";challenge.id="caseys-challenge-menu";challenge.textContent="Hot Dog Challenge · 50 coins";challenge.disabled=caseysFoodPending;challenge.addEventListener("click",launchCaseysChallenge);ui.panelContent.querySelector("section")?.append(challenge);
}
async function buyCaseysFood(){
 const a=interaction;if(caseysFoodPending||!world.caseys?.inside||!a?.guide?.caseys||a.closing||!a.ready||!guideInRange(a.guide,world.player.position,state.gateOpened))return;
 caseysFoodPending=true;showCaseysMenu();
 try{
  let r;if(onlineMode){const token=caseysOrderId();r=await onlineCall(()=>account.caseysBuyFood(token));if(!r?.profile||!acceptProfile(r.profile))throw Error("food receipt unavailable");clearCaseysOrder();}
  else {r=purchaseGuestHotDog(state);ui.coins.textContent=state.coins;saveProgress();}
  caseysFoodPending=false;
  if(r.status==="purchased"||r.status==="already_purchased"){caseysEatQueued=true;leaveInteraction();showToast("Classic Hot Dog · Enjoy your meal!");}
  else if(interaction===a&&!a.closing)showCaseysMenu(r.status==="insufficient"?"You need 50 Park Coins.":"This order is unavailable.");
 }catch(_){caseysFoodPending=false;if(interaction===a&&!a.closing)showCaseysMenu("Order not confirmed. Select Buy & eat again to check this same order without a second charge.");}
}
function updateCaseysEating(dt){
 if(caseysEatQueued&&!interaction){caseysEatQueued=false;releaseAllControls();jumpQueued=false;
  caseysEating=createCaseysEating(world.scene,world.avatarParts,{reducedMotion:!!prefs.motion});
 }
 if(caseysEating&&!caseysEating.update(dt))caseysEating=null;
}
var caseysChallengeUI=null,caseysChallengeQueued=false,caseysBiteAnimation=null,caseysAutoWalk=null;
function caseysChallengeActive(){return !!caseysAutoWalk||!!caseysChallengeQueued||!!caseysChallengeUI?.isOpen();}
function freeCaseysChair(bench){
 const data=multiplayer?.getState()?.data;
 return !!bench?.terrace&&!peerAtTerraceSeat(data?.peers,bench);
}
function abortCaseysAutoWalk(message){
 caseysAutoWalk=null;caseysChallengeQueued=false;releaseAllControls();heading=null;verticalVelocity=0;jumpQueued=false;
 showToast(message+" No hot dog was charged.");canvas.focus({preventScroll:true});
}
function caseysWalkPlan(walk){
 const p=world.player.position;
 if(walk.phase==="door"){
  return planCaseysWalk(p,caseysExitGoals,blocksWalking,caseysWalkBounds,{maxPath:24});
 }
 const goals=terraceSeats.filter(freeCaseysChair).map(bench=>({...standPosition(bench,bench.slots[0]),bench,slot:bench.slots[0]}))
   .filter(g=>!blocksWalking(g.x,g.z)&&clearCaseysSegment(g,seatPosition(g.bench,g.slot),terraceBlocks));
 return planCaseysWalk(p,goals,blocksWalking,{minX:5,maxX:32,minZ:-65,maxZ:-38},{maxPath:36,preferred:caseysTerraceRoutes});
}
function advanceCaseysChallengeWalk(dt){
 const walk=caseysAutoWalk;if(!walk||interaction)return false;
 if(!world.caseysTerrace||!world.avatarParts.canSit||!state.gateOpened||!onlineMode){
  abortCaseysAutoWalk("Casey’s terrace is unavailable.");return false;
 }
 if(walk.phase==="settle"){
  if(!seated?.bench?.terrace||seated.bench.id!==walk.chair?.id||!freeCaseysChair(seated.bench)){
   if(seated?.bench?.terrace)standUp();
   abortCaseysAutoWalk("That chair is occupied. Please try another.");return false;
  }
  // Let the canonical chair pose settle and become visible to the park.
  walk.settling+=dt;
  if(walk.settling>=.65){caseysAutoWalk=null;caseysChallengeQueued=true;}
  return false;
 }
 if((walk.phase==="door")!==!!world.caseys?.inside){
  abortCaseysAutoWalk("The route to the terrace is unavailable.");return false;
 }
 if(!walk.plan){
  walk.plan=caseysWalkPlan(walk);
  if(!walk.plan){abortCaseysAutoWalk(walk.phase==="door"?"The exit is blocked.":"No accessible terrace chair is available.");return false;}
  if(walk.phase==="terrace")walk.chair=walk.plan.goal.bench;
 }
 if(walk.phase==="terrace"&&!freeCaseysChair(walk.chair)){
  // Select another reachable chair instead of walking towards an occupied one.
  walk.plan=null;walk.chair=null;
  if(++walk.replans>3)abortCaseysAutoWalk("No free terrace chair is available.");
  return false;
 }
 const p=world.player.position,scope=roomForWorld(world);
 const step=stepCaseysWalk(p,walk.plan.route,dt,3.5,blocksWalking,(from,to)=>multiplayer?.blocksMove(
  {x:from.x,y:p.y,z:from.z},{x:to.x,y:p.y,z:to.z},{room:scope,gateOpened:state.gateOpened})||false);
 if(step.status==="blocked"){
  // Never push through a player or obstacle; return control immediately.
  abortCaseysAutoWalk("The way to the terrace is blocked.");return false;
 }
 if(step.status==="walking"||step.status==="waypoint"){
  p.x=step.x;p.z=step.z;if(Number.isFinite(step.yaw))world.player.rotation.y=step.yaw;
  if(step.status==="waypoint")walk.plan.route.shift();
  return false;
 }
 if(walk.phase==="door"){
  if(!nearCaseysExit(p.x,p.z)){abortCaseysAutoWalk("The exit could not be reached.");return false;}
  toggleCaseys(true);
  if(world.caseys.inside){abortCaseysAutoWalk("The exit is unavailable.");return false;}
  walk.phase="terrace";walk.plan=null;walk.replans=0;showToast("Let’s find a table on Casey’s terrace.");return true;
 }
 const goal=walk.plan.goal,b=goal.bench,chair=seatPosition(b,goal.slot);
 const valid=nearbySeat();
 if(!freeCaseysChair(b)||!valid||valid.bench.id!==b.id||!clearCaseysSegment(p,chair,terraceBlocks)||
   multiplayer?.blocksMove({x:p.x,y:p.y,z:p.z},{x:chair.x,y:p.y,z:chair.z},{room:scope,gateOpened:state.gateOpened})){
  abortCaseysAutoWalk("That table is currently blocked.");return false;
 }
 // Use exactly the same canonical stand-to-seat transition as toggleBench()
 // so other players recognize the pose through normal presence updates.
 releaseAllControls();heading=null;verticalVelocity=0;seated={bench:b,slot:goal.slot,distance:valid.distance};
 p.set(chair.x,0,chair.z);world.player.rotation.y=b.yaw;
 walk.phase="settle";walk.chair=b;walk.settling=0;
 return false;
}
function launchCaseysChallenge(fromTerrace=false){
 const a=interaction, outdoor=fromTerrace===true;
 if(caseysFoodPending||caseysChallengeActive())return;
 if(outdoor){if(!world.caseysTerrace||!seated?.bench?.terrace||!worldControlsAvailable())return;}
 else if(!world.caseys?.inside||!a?.guide?.caseys||a.closing||!a.ready||!guideInRange(a.guide,world.player.position,state.gateOpened))return;
 if(!onlineMode){showToast("Sign in to play the ranked Hot Dog Challenge.");return;}
 if(!outdoor&&!world.caseysTerrace){showToast("Casey’s terrace is unavailable.");return;}
 if(outdoor)caseysChallengeQueued=true;
 else{caseysAutoWalk={phase:"door",plan:null,chair:null,replans:0};leaveInteraction();showToast("Follow the path to Casey’s outdoor terrace.");}
 releaseAllControls();jumpQueued=false;heading=null;verticalVelocity=0;
}
async function caseysChallengeRPC(call){
 const result=await onlineCall(call);if(result?.profile&&!acceptProfile(result.profile)){const latest=await onlineCall(()=>account.loadProfile());if(!acceptProfile(latest))throw Error("Profile sync unavailable");}return result;
}
function updateCaseysChallenge(dt){
 if(caseysChallengeQueued&&!interaction){
  caseysChallengeQueued=false;
  if(!seated?.bench?.terrace||!freeCaseysChair(seated.bench)){abortCaseysAutoWalk("A free terrace seat is required.");return;}
  releaseAllControls();jumpQueued=false;
  caseysChallengeUI??=createCaseysChallenge({host:el("game-shell"),storageKey:"vk-caseys-challenge-order:"+onlineUserId,balance:()=>state.coins,
   start:id=>seated?.bench?.terrace&&freeCaseysChair(seated.bench)?caseysChallengeRPC(()=>account.caseysChallengeStart(id)):Promise.resolve({status:"invalid",progress:null}),finish:(token,bites)=>caseysChallengeRPC(()=>account.caseysChallengeFinish(token,bites)),abort:token=>caseysChallengeRPC(()=>account.caseysChallengeAbort(token)),progress:()=>onlineCall(()=>account.caseysChallengeProgress()),
   onBite:perfect=>{if(!perfect)return;caseysBiteAnimation?.dispose();caseysBiteAnimation=createCaseysEating(world.scene,world.avatarParts,{reducedMotion:!!prefs.motion});},
   onClose:()=>{caseysBiteAnimation?.dispose();caseysBiteAnimation=null;releaseAllControls();canvas.focus({preventScroll:true});}});
  caseysChallengeUI.open().catch(()=>{caseysChallengeUI?.dispose();caseysChallengeUI=null;showToast("Challenge unavailable. Please try again.");});
 }
 if(caseysBiteAnimation&&!caseysBiteAnimation.update(dt*3.5))caseysBiteAnimation=null;
}
const replyAvailable=button=>!!button&&!button.disabled&&!button.classList.contains("hidden");
function showReplies(index=0){
  conversation.classList.remove("hidden");
  (replyAvailable(replies[index])?replies[index]:replies.find(replyAvailable))?.focus({preventScroll:true});
}
function londonDay(now=Date.now()){return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/London",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(now));}
let dragonVisitPending=false;
async function claimDragonVisit(){
 if(dragonVisitPending)return;dragonVisitPending=true;
 try{
  let result;
  if(onlineMode){result=await onlineCall(()=>account.visitDragon());if(!result?.profile||!acceptProfile(result.profile))throw Error("dragon visit unavailable");}
  else{result=claimGuestDragonVisit(state);if(result.status!=="cooldown"){ui.coins.textContent=state.coins;saveProgress();}}
  if(result.status==="first")showToast("Dragon’s Lair pin + "+(result.coinsAwarded??result.coins)+" Park Coins!");
  else if(result.status==="returned")showToast("Dragon grotto · +"+(result.coinsAwarded??result.coins)+" Park Coins"+(result.pinAwarded?" · Dragon’s Lair pin":""));
 }catch(_){showToast("The dragon is resting. Your visit reward could not be confirmed.");}
 finally{dragonVisitPending=false;}
}
let fortunePending=false;
function refreshFortuneOffer(){
 const offer=byId("hotel-pin-offer");if(!offer)return;
 offer.classList.remove("hidden");offer.innerHTML=pinArtwork(fortunePin,"small")+'<div><strong>Esmeralda’s Fortune</strong><small>First visit · 50 Park Coins & exclusive pin</small><small>Return every 12 hours · 50 Park Coins, 5% chance of a common pin</small></div>';
 replies[1].textContent="Read my fortune";replies[1].disabled=false;
}
async function readEsmeraldaFortune(){
 const a=interaction,guide=a?.guide;
 if(fortunePending||!a?.ready||a.closing||!guide?.fortune||!world.emporium?.inside||!guideInRange(guide,world.player.position,state.gateOpened))return;
 fortunePending=true;replies[1].disabled=true;
 try{
  let result;
  if(onlineMode){result=await onlineCall(()=>account.visitFortune());if(!result?.profile||!acceptProfile(result.profile))throw Error("fortune unavailable");}
  else{result=claimGuestFortune(state);if(result.status!=="cooldown"){ui.coins.textContent=state.coins;saveProgress();}}
  if(interaction===a&&!a.closing){byId("line").textContent=fortuneCopy(result);refreshFortuneOffer();}
  if(result.status==="first")showToast("Esmeralda’s pin + 50 Park Coins!");else if(result.status==="returned")showToast("Fortune reward · +50 Park Coins"+(result.bonusPin?" · common pin":""));
 }catch(_){if(interaction===a&&!a.closing)byId("line").textContent="My crystal is resting. Please try again in a moment.";}
 finally{fortunePending=false;if(interaction===a&&!a.closing)replies[1].disabled=false;}
}
function beginInteraction(kind,guide=null){if(caseysChallengeActive()||shuttleArrival?.active)return;
  if(kind==="news"&&(indoorRoom()||!parkNewsBoardInRange(world.player.position)))return;
  if(admissionScan||jungleUI?.isOpen()||snowWhiteSession||fireworksUI?.isOpen()||seated||interaction||meetGreets?.active||previewEngine||!ui.panel.classList.contains("hidden"))return;
  releaseAllControls();jumpQueued=false;
  const B=BABYLON,c=world.camera;
  const view=new B.ArcRotateCamera("interaction",c.alpha,c.beta,c.radius,c.target.clone(),world.scene);
  view.minZ=.045;view.fov=c.fov;if(kind==="news"){view.fovMode=B.Camera.FOVMODE_HORIZONTAL_FIXED;const aspect=engine.getRenderWidth()/Math.max(1,engine.getRenderHeight());view.fov=c.fovMode===B.Camera.FOVMODE_HORIZONTAL_FIXED?c.fov:2*Math.atan(Math.tan(c.fov/2)*aspect);}
  c.detachControl();
  c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;
  world.scene.activeCamera=view;
  interaction={kind,guide,view,t:0,closing:false,ready:false,back:0,huntExplained:false,openHiddenMickeyOnClose:false,
    instant:prefs.motion||window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches};
  byId("game-shell").classList.add("interacting");byId("game-shell").classList.toggle("emporium-fortune",!!guide?.fortune);
  byId("speaker").textContent=guide?guide.name:"Phoebe";
  conversation.querySelector(".speech span").textContent=guide?(guide.lobby?"Disneyland Hotel · Reception":(guide.caseys||guide.storybook||guide.emporium||guide.boutique||guide.disneyCo||guide.candy||guide.motors||guide.imports||guide.sirMickeys||guide.meetHandler)?guide.role:"Park Guide · "+guide.role):"Guest Services";
  byId("line").textContent=guide?.anniversaryHost?anniversaryDialogue().greeting:guide?guide.greeting:phoebeDialogue.greeting;
  // This shared reply is reserved for Casey’s menu; Phoebe no longer
  // offers a generic pirate treasure topic. The quest chapter is unchanged.
  replies[0].classList.add("hidden");replies[0].disabled=true;
  replies[0].textContent="View Casey’s Menu";
  if(guide?.caseys){replies[0].classList.remove("hidden");replies[0].disabled=false;replies[0].textContent="View Casey’s Menu";}
  const hostNews=kind==="host";
  replies[1].classList.toggle("hidden",!guide&&!hostNews);replies[1].disabled=!guide&&!hostNews;replies[1].textContent=guide?guide.moreLabel:hostNews?"What’s new?":"";
  replies[3].classList.toggle("hidden",kind!=="host");replies[3].disabled=kind!=="host";replies[3].textContent="Hidden Mickey Hunt";
  replies[5].classList.toggle("hidden",kind!=="host");replies[5].disabled=kind!=="host";setPhoebeQuestLabel("A Welcome VK Adventure");
  byId("welcome-quest-reward")?.classList.add("hidden");
  replies[2].textContent=guide?(guide.admissionStaff&&!state.gateOpened?"Help me enter the park":"Where should I go now?"):"Tell me about the park";
  if(guide?.fortune)refreshFortuneOffer();else{byId("hotel-pin-offer")?.classList.add("hidden");if(shopForGuide(guide))replies[1].textContent="Browse Shop";if(guide?.anniversaryHost)replies[2].textContent="Tell me about the anniversary pins";}
  if(kind==="news"){
    byId("board-title").textContent="Virtual Kingdom News · Latest updates";
    const copy=byId("board-copy"),updates=byId("board-updates");copy.classList.add("hidden");updates?.classList.remove("hidden");
    copy.textContent="";
    if(updates){updates.replaceChildren();for(const headline of recentParkNews()){const li=document.createElement("li");li.textContent=headline;updates.append(li);}}
  }
}
function leaveInteraction(){
  if(!interaction||caseysFoodPending)return;
  interaction.closing=true;
  conversation.classList.add("hidden");reader.classList.add("hidden");
  hidePanel();
}
function hidePanel(){
  parkQuestPanel?.close();
  if(lanyardEditor?.isOpen()){lanyardEditor.close();disposeAvatarPreview();}
  ui.panel.classList.add("hidden");
  el("game-shell").classList.remove("panel-open");
  releaseAllControls();
}
function closePanel(){
  if(caseysFoodPending)return;
  hidePanel();
  if((interaction?.kind==="host"||interaction?.kind==="guide")&&!interaction.closing)showReplies(interaction.back);
  else if(!interaction)canvas.focus({preventScroll:true});
}
function updateInteraction(dt){
  const a=interaction;
  if(!a)return;
  const {view,kind,closing}=a,B=BABYLON,V=B.Vector3,c=world.camera;
  const aspect=engine.getRenderWidth()/Math.max(1,engine.getRenderHeight());
  const portrait=aspect<1,host=kind==="host",guide=kind==="guide"?a.guide:null,news=kind==="news";
  const step=a.instant?1:dt/(closing?.52:.75);
  a.t=Math.max(0,Math.min(1,a.t+(closing?-step:step)));
  const t=a.t*a.t*(3-2*a.t);
  const startFov=news&&c.fovMode!==B.Camera.FOVMODE_HORIZONTAL_FIXED?2*Math.atan(Math.tan(c.fov/2)*aspect):c.fov;view.fov=startFov+((news?.86:.8)-startFov)*t;
  const radius=host||guide?(guide?.fortune?(portrait?6.05:4.8):(portrait?4.35:3.86)):Math.max(11.4,5.8*parkNewsBoard.scale/Math.tan(view.fov/2));
  const short=(window.innerHeight||engine.getRenderHeight())<570;
  const eyeLine=guide?.fortune?(portrait?1.96:2.25):portrait?1.96:short?2.03:2.18;
  const aim=host?new V(-22.4,eyeLine,portrait?113:113.22):
    guide?new V(guide.x,eyeLine,guide.z):new V(parkNewsBoard.x,5.55*parkNewsBoard.scale,parkNewsBoard.z-parkNewsBoard.faceOffset*parkNewsBoard.scale);
  const heading=host?.09:guide?Math.PI/2-guide.yaw:-Math.PI/2;
  const delta=heading-c.alpha;
  view.setTarget(V.Lerp(c.target,aim,t));
  view.alpha=c.alpha+Math.atan2(Math.sin(delta),Math.cos(delta))*t;
  view.beta=c.beta+(1.45-c.beta)*t;
  view.radius=c.radius+(radius-c.radius)*t;
  view.getViewMatrix(true);
  // Frame the player's real shoulder without moving their gameplay position.
  const root=world.avatarParts.root;
  if(root){
    const shoulder=host&&!portrait&&a.t>.84;
    const opacity=shoulder?Math.min(1,(a.t-.84)/.12):Math.max(0,1-a.t/.27);
    for(const part of world.avatarParts.meshes)part.visibility=opacity;
    if(shoulder){
      const forward=aim.subtract(view.position).normalize();
      const side=V.Cross(V.Up(),forward).normalize();
      const pos=view.position.add(forward.scale(1.32)).subtract(side.scale(.49*aspect));
      pos.y=eyeLine-2.55;
      if(root.parent)root.parent=null;
      root.position.copyFrom(pos);root.rotation.y=Math.atan2(forward.x,forward.z);
      root.setEnabled(!world.avatarParts.riggedActive);
    }else{
      if(!root.parent){root.parent=world.player;root.position.setAll(0);root.rotation.y=0;}
      root.setEnabled(a.t<.27&&!world.avatarParts.riggedActive);
    }
  }
  if(closing&&a.t===0){
    world.scene.activeCamera=c;view.dispose();c.attachControl(canvas,true);
    interaction=null;byId("game-shell").classList.remove("interacting","emporium-fortune");
    canvas.focus({preventScroll:true});
    if(a.openHiddenMickeyOnClose)queueMicrotask(()=>{if(typeof openHiddenMickeyJournal==="function")openHiddenMickeyJournal();});
    return;
  }
  if(!closing&&a.t===1&&!a.ready){
    a.ready=true;
    if(host||guide){showReplies();if(guide?.fortune)readEsmeraldaFortune();}
    else{reader.classList.remove("hidden");byId("board-close").focus({preventScroll:true});}
  }
}
replies[0].addEventListener("click",()=>{
  if(interaction?.guide?.caseys&&interaction.ready&&!interaction.closing&&replyAvailable(replies[0])){interaction.back=0;conversation.classList.add("hidden");openPanel("caseys-food");}
});
replies[1].addEventListener("click",()=>{
  if(!interaction||!interaction.ready||interaction.closing||!replyAvailable(replies[1]))return;
  if(interaction.guide){
    const shop=shopForGuide(interaction.guide);
    if(shop){state.activeShop=shop;interaction.back=1;conversation.classList.add("hidden");openPanel("shop");byId("close-panel").focus();}
    else if(interaction.guide.fortune)readEsmeraldaFortune();
    else if(interaction.guide.meetHandler){
      if(meetGreets?.checkIn(interaction.guide.meetId)){
        byId("line").textContent="You’re checked in! Follow the roped queue to the photo spot and select Meet "+meetQueues.find(q=>q.id===interaction.guide.meetId).character+". Your first greeting earns 100 Park Coins.";
        replies[1].textContent="Checked in";
      }else byId("line").textContent="Come a little closer to the queue entrance to check in.";
    }
    else byId("line").textContent=interaction.guide.more;
    return;
  }
  if(interaction.kind==="host"){byId("line").textContent=phoebeDialogue.updates;conversation.scrollTop=0;}
  // Quest journal remains hidden; this button is now the park update guide.
  return;
});
replies[2].addEventListener("click",()=>{
  if(!interaction||!interaction.ready||interaction.closing)return;
  const guide=interaction.guide,p=world.player.position;
  // Admission staff can trigger the same free entry action as the gate
  // button, but only from within its existing valid admission footprint.
  if(guide?.admissionStaff&&!state.gateOpened&&atAdmission(p.x,p.z)){
    const ready=requestAdmissionScan(true)||!!admissionScan;
    replies[2].textContent=ready?"Where should I go now?":"Help me enter the park";
    byId("line").textContent=ready?"Your Park Pass is ready! Say goodbye and we’ll scan it at a ticket reader. Then walk through any clear lane.":"Move closer to a free ticket reader, then scan your Park Pass.";
    replies[2].focus({preventScroll:true});return;
  }
  byId("line").textContent=guide?.anniversaryHost?anniversaryDialogue().details:guide?guideDirections(guide,state.gateOpened).replace("select Enter Disneyland Park","select Scan Park Pass"):phoebeDialogue.park;
  conversation.scrollTop=0;
});
replies[3].addEventListener("click",()=>{
 if(interaction?.kind!=="host"||!interaction.ready||interaction.closing||!replyAvailable(replies[3]))return;
 if(!interaction.huntExplained){interaction.huntExplained=true;byId("line").textContent=phoebeDialogue.hunt;replies[3].textContent="Open hunt journal";conversation.scrollTop=0;return;}
 interaction.openHiddenMickeyOnClose=true;leaveInteraction();
});
replies[4].addEventListener("click",leaveInteraction);
// Phoebe starts and awards the adventure. The journal can only continue
// verified chapters. The server checks recent authenticated Esplanade presence.
const setPhoebeQuestLabel=label=>{replies[5].textContent=label;replies[5].setAttribute("aria-label",label);};
const welcomeQuestLines=Object.freeze({
 1:"First stop: Casey’s Corner! Buy a hot dog for 50 Park Coins, then open your Quest Journal to continue.",
 2:"Next, let’s light up the castle! Finish a ranked Castle Fireworks show with a positive score.",
 3:"Two magical stories are waiting for you in Fantasyland: Snow White and It’s a Small World!",
 4:"Now for a pirate adventure! Open a treasure chest with one of the keys your rides can earn.",
 5:"You’ve done every chapter! Well done! I’ve got a special Mickey Trip Compass pin for you.",
 6:"You did it! Your Mickey Trip Compass pin is in your Pinbook. Wear it proudly on your adventures!"
});
function clearPhoebeQuestTopic(){
 const a=interaction;if(a?.kind!=="host")return;
 a.welcomeQuestView=null;a.welcomeQuestEpoch=(a.welcomeQuestEpoch||0)+1;
 setPhoebeQuestLabel("A Welcome VK Adventure");replies[5].disabled=false;
 byId("welcome-quest-reward")?.classList.add("hidden");
}
function renderPhoebeQuest(a,quest,claimedNow=false){
 if(interaction!==a||a.closing)return;
 a.welcomeQuestView=quest;
 const line=byId("line"),offer=byId("welcome-quest-reward");
 offer.classList.add("hidden");
 if(quest?.status!=="ok"){line.textContent="My adventure journal is resting right now. Please try again in a moment.";setPhoebeQuestLabel("Try A Welcome VK Adventure again");a.welcomeQuestView=null;return;}
 if(quest.stage===0){line.textContent="Hello, adventurer! Let’s explore the park together. Visit Casey’s, see the fireworks, ride two magical stories and find a pirate treasure. Come back to me when you’re done for a special pin!";setPhoebeQuestLabel("Start A Welcome VK Adventure");}
 else if(quest.stage===5){line.textContent=welcomeQuestLines[5];setPhoebeQuestLabel("Receive Mickey Trip Compass pin");}
 else if(quest.stage===6){
   line.textContent=claimedNow?"Hooray! Here’s your Mickey Trip Compass pin! You’ve completed A Welcome VK Adventure. I knew you could do it!":welcomeQuestLines[6];
   const pin=pinById("kingdom-adventurer-quest");offer.innerHTML=pinArtwork(pin,"small")+'<div><strong>Mickey Trip Compass</strong><small>Quest Exclusive · Added to your Pinbook</small></div>';offer.classList.remove("hidden");setPhoebeQuestLabel("Open Quest Journal");
 }else{line.textContent=quest.ready?"Brilliant! That chapter is complete. Open your Quest Journal and continue your adventure.":welcomeQuestLines[quest.stage];setPhoebeQuestLabel("Open Quest Journal");}
 conversation.scrollTop=0;
}
document.getElementById("replies").addEventListener("click",event=>{
 if(event.target.closest("button")!==replies[5])clearPhoebeQuestTopic();
},{capture:true});
replies[5].addEventListener("click",async()=>{
 const a=interaction;
 if(a?.kind!=="host"||!a.ready||a.closing||!replyAvailable(replies[5])||!atServiceHatch(world.player.position)||a.welcomeQuestPending)return;
 const view=a.welcomeQuestView;
 if(view?.status==="ok"&&view.stage!==0&&view.stage!==5){
  a.back=5;conversation.classList.add("hidden");openPanel("park-quest");return;
 }
 if(!onlineMode||!account?.session){byId("line").textContent="Sign in to begin your own adventure and collect the pin.";return;}
 const owner=onlineUserId,stamp=(a.welcomeQuestEpoch||0)+1;a.welcomeQuestEpoch=stamp;a.welcomeQuestPending=true;replies[5].disabled=true;
 const current=()=>interaction===a&&!a.closing&&a.welcomeQuestEpoch===stamp&&onlineMode&&onlineUserId===owner&&!accountSuspended;
 try{
  if(!view){const quest=await onlineCall(()=>account.parkQuest.progress());if(current())renderPhoebeQuest(a,quest);}
  else{
   const act=view.stage===0?"start":"claim",r=await onlineCall(()=>account.parkQuest.action(act,view.stage));
   if(!current())return;
   if(r.status==="not_near_phoebe"){byId("line").textContent="I’m right here! Give your park connection a moment to catch up, then try again beside my counter.";return;}
   renderPhoebeQuest(a,r.quest,r.status==="claimed");
   if(r.status==="claimed")showToast("Mickey Trip Compass · Quest Exclusive added to your Pinbook!");
  }
 }catch(_){if(current())byId("line").textContent="I couldn’t confirm your adventure just now. Try again; your completed progress is safe.";}
 finally{a.welcomeQuestPending=false;if(current()){replies[5].disabled=false;replies[5].focus({preventScroll:true});}}
});
byId("board-close").addEventListener("click",leaveInteraction);
function interactionKeys(e){
  if(e.key==="Escape"){
    e.preventDefault();
    if(ui.panel.classList.contains("hidden"))leaveInteraction();else closePanel();
    return;
  }
  if(!interaction.ready||interaction.closing)return;
  if(!ui.panel.classList.contains("hidden")){
    if(e.key==="Tab"){
      const controls=[...ui.panel.querySelectorAll("button:not(:disabled),input")];
      if(controls.length){
        e.preventDefault();
        controls[(controls.indexOf(document.activeElement)+(e.shiftKey?-1:1)+controls.length)%controls.length].focus();
      }
    }
    return;
  }
  if(!["ArrowUp","ArrowDown","Tab"].includes(e.key))return;
  e.preventDefault();
  if(interaction.kind!=="host"&&interaction.kind!=="guide")return;
  const direction=e.key==="ArrowUp"||e.shiftKey?-1:1;
  const usable=replies.filter(replyAvailable);
  if(!usable.length)return;
  const current=usable.indexOf(document.activeElement);
  usable[current<0?(direction<0?usable.length-1:0):(current+direction+usable.length)%usable.length].focus();
}
byId("close-panel").addEventListener("click",closePanel);
ui.panel.addEventListener("click",e=>{if(e.target===ui.panel)closePanel();});
// Unified keyboard + multi-touch controls. Movement is camera-relative on every device.
function waveToPark(){if(caseysChallengeActive())return;
  if(!admissionScan&&!piratesUI?.isOpen&&!fireworksUI?.isOpen()&&!interaction&&!meetGreets?.active&&!previewEngine&&ui.panel.classList.contains("hidden")){world.avatarParts.wave?.();multiplayer?.wave?.();}
}
let jumpQueued=false,landscapeBoom=null;
const castleLoading=document.getElementById("castle-zone-loading");
const zonePaint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
let fantasylandStreaming=null,fantasylandTwilight=null,transitionGraphicsEpoch=0;
if(world.fantasylandRoom){
 fantasylandTwilight=createFantasylandTwilight(world.scene,{compact:safeGraphics()||!!window.matchMedia?.("(pointer: coarse)")?.matches||engine.getCaps().maxTextureSize<2048});
 const capture=()=>captureFrontScenery(world.scene,world.player,[world.parisCastle,world.castleGroundFloor,world.fantasylandRoom.preview,world.fantasylandRoom.mainStreetPreview]);
 const owned=world.frontStatic;
 let captured=capture();
 const front={
  suspend:()=>{if(world.approach?.staged)captured=capture();owned?.suspend();return captured.suspend();},get hiddenCount(){return captured.hiddenCount;},
  releaseOwned:()=>{owned?.releaseOwned();captured.pruneDisposed();},needsRestore:()=>owned?.needsRestore(),
  prepareResume:args=>owned?.prepareResume(args),rollbackPrepared:()=>owned?.rollbackPrepared(),
  resume(){captured.resume();owned?.resume((id,root)=>{if(id==="arcades"||id==="streetscape"||id==="mainStreet")world[id]=root;});}
 };
 const syncPortalVistas=rear=>{world.fantasylandRoom.preview?.setEnabled(!rear);world.fantasylandRoom.mainStreetPreview?.setEnabled(rear);};
 fantasylandStreaming=createFantasylandStreaming(world.scene,world.fantasylandRoom,front,{
  before:(rear,context)=>{
    hiddenMickey?.close({restoreFocus:false});
    transitionGraphicsEpoch=graphicsContextLossEpoch;if(rear)try{sessionStorage.setItem("vk-zone-transition-inflight","1");}catch(_){}
    releaseAllControls();jumpQueued=false;heading=null;verticalVelocity=0;
    world.player.position.y=0;
    castleLoading.dataset.railroad=context?.via==="railroad"?"true":"false";castleLoading.dataset.zone=rear?"fantasyland":"main-street";castleLoading.style.setProperty("--zone-progress","12%");
    castleLoading.querySelector(".castle-loading-caption strong").textContent=context?.via==="railroad"?(rear?"Fantasyland Station":"Main Street Station"):(rear?"Entering Fantasyland":"Returning to Main Street");
    castleLoading.querySelector(".castle-loading-caption > small").textContent="Loading area…";
    castleLoading.classList.remove("hidden");el("game-shell").classList.add("zone-loading");
    multiplayer?.update({visible:false});
  },
  paint:zonePaint,minimumMs:5000,
  validate:()=>{if(graphicsContextLost||engine._contextWasLost||transitionGraphicsEpoch!==graphicsContextLossEpoch||world.scene.isDisposed===true)throw Error("Graphics interrupted during Fantasyland preparation");},
  onSuspended:()=>{if(compactWorldGraphics())releaseZoneTrackedGuides(world.scene,world.parkGuides,world.pendingParkGuides);},
  onProgress:({label,completed,total})=>{castleLoading.style.setProperty("--zone-progress",Math.round(12+completed/total*80)+"%");castleLoading.querySelector(".castle-loading-caption > small").textContent="Preparing "+label+"…";},
  onLoaded:(_root,context)=>{
    fantasylandTwilight?.set(!graphicsRecovered);syncPortalVistas(true);
    castleLoading.querySelector(".castle-loading-caption > small").textContent="Preparing Fantasyland…";
    // Warm the newly assembled scene while the loading artwork still covers it.
    try{if(context?.via!=="railroad"&&!document.hidden&&!safeGraphics()&&!world.fantasylandRoom.root?.metadata?.lowMemory&&engine.getCaps().maxTextureSize>=2048)world.scene.render();}catch(error){console.warn("Fantasyland render warmup deferred",error);}
    castleLoading.style.setProperty("--zone-progress","100%");
    castleLoading.querySelector(".castle-loading-caption > small").textContent="Ready";
  },
  onUnloaded:()=>{fantasylandTwilight?.dispose();syncPortalVistas(false);world.fantasylandRoom.railroadStation=null;if(world.smallWorldRoom)world.smallWorldRoom.root=null;releaseTrackedSirMickeysGuide(world.scene,world.parkGuides,world.pendingParkGuides);if(compactWorldGraphics())releaseZoneTrackedGuides(world.scene,world.parkGuides,world.pendingParkGuides);castleLoading.style.setProperty("--zone-progress","100%");},
  failed:(error,rear,context)=>{
    console.warn("Castle zone transition unavailable",error);
    if(context?.via==="railroad")return;
    if(rear){world.player.position.set(0,0,-84.4);world.camera.target.set(0,1.5,-84.4);}
    else if(fantasylandStreaming?.loaded){world.player.position.set(0,0,-89.8);world.camera.target.set(0,1.5,-89.8);}
    showToast(graphicsContextLost||transitionGraphicsEpoch!==graphicsContextLossEpoch?"Graphics were interrupted. Return through the castle to try again.":"The courtyard is temporarily unavailable. Please try again.");
  },
  after:(_wanted,loaded,context)=>{
    try{sessionStorage.removeItem("vk-zone-transition-inflight");}catch(_){}
    fantasylandTwilight?.set(loaded&&!graphicsRecovered);syncPortalVistas(loaded);
    castleLoading.classList.add("hidden");delete castleLoading.dataset.railroad;el("game-shell").classList.remove("zone-loading");releaseAllControls();if(context?.via!=="railroad")canvas.focus({preventScroll:true});
  }
 });
}
// Fantasyland and Small World are one continuous park land. Only the
// castle seam loads/unloads its shared scenery; walking east never pauses.
function syncDistrictTransition(){
 if(fantasylandStreaming?.busy)return true;
 if(fantasylandStreaming){
  const indoors=!!indoorRoom();
  // Keep existing ordinary room illumination; dark-ride/castle/Emporium
  // lighting sessions snapshot their outdoor values and must own the lights.
  const managed=!!snowWhiteSession||!!world.castleTour?.active||!!world.emporium?.inside||!!world.pirates?.inside;
  if(!managed)fantasylandTwilight?.set(fantasylandStreaming.loaded&&!indoors&&!graphicsRecovered);
  fantasylandStreaming.update(world.player.position.z,indoors);return fantasylandStreaming.busy;
 }
 return false;
}
const worldControlsAvailable=(ignoreRailroad=false)=>!shuttleArrival?.active&&(ignoreRailroad||(!railroadJourney?.active&&!railroadUI?.isOpen))&&!hiddenMickey?.isOpen&&!fantasylandStreaming?.busy&&!caseysChallengeActive()&&!caseysEatQueued&&!caseysEating&&!caseysFoodPending&&!admissionScan&&!jungleUI?.isOpen()&&!piratesUI?.isOpen&&!fireworksUI?.isOpen()&&!snowWhiteSession&&!smallWorldSession&&!interaction&&!meetGreets?.active&&!previewEngine&&!settings.open&&!socialUI?.isOpen()&&!socialUI?.isTyping()&&!characterProfile?.isOpen()&&
  el("splash-screen").classList.contains("splash-dismissed")&&
  creator.classList.contains("hidden")&&ui.panel.classList.contains("hidden");
// Railroad transport is a scene-owning journey, not a new multiplayer room.
// Normal outdoor presence resumes at the verified arrival after streaming.
const railroadButton=el("railroad-action");
const railroadZone=()=>fantasylandStreaming?.loaded?"fantasyland":"main-street";
function activeWalkableRailroad(){if(!world.admission||!world.fantasyland||indoorRoom())return null;
 return fantasylandStreaming?.loaded?(world.fantasylandRoom?.railroadStation?"fantasyland":null):(world.frontStatic?.metrics?.railway?.loaded?"main-street":null);}
const railroadWalkingFloor=(x,z)=>activeWalkableRailroad()?railroadFloorY(x,z):0;
function railroadDetailRoot(){return fantasylandStreaming?.loaded?world.fantasylandRoom?.railroadStation:world.scene.getTransformNodeByName("main-street-railway-detail");}
function updateRailroadStationDetail(){const detail=railroadDetailRoot()?.stationDetailController;if(!detail)return;
 detail.update(indoorRoom()?{x:10000,z:10000}:world.player.position);}
function railroadDetailReady(){return !!railroadDetailRoot()?.stationDetailController?.ready;}
function railroadStationNear(ignoreRailroad=false){
 if(!fantasylandStreaming||!world.admission||!worldEntered||studioRequested||accountSuspended||graphicsContextLost||!state.gateOpened||indoorRoom()||seated||!worldControlsAvailable(ignoreRailroad))return null;
 if(!activeWalkableRailroad()||!railroadDetailReady())return null;
 return nearRailroadStation(world.player.position,railroadZone(),state.gateOpened);
}
function railroadPaint(){return Promise.race([zonePaint(),new Promise(resolve=>setTimeout(resolve,140))]);}
function openRailroad(){const station=railroadStationNear();if(!station)return false;releaseAllControls();jumpQueued=false;return railroadUI?.open(station.id)||false;}
function railArrivalPoint(station){
 if(!station)return null;
 const point=station.arrival,offsets=[[0,0],[.75,0],[-.75,0],[0,-.85],[0,.85],[1.35,-.35],[-1.35,-.35]];
 for(const [dx,dz] of offsets){
  const candidate={...point,x:point.x+dx,z:point.z+dz};
  const peers=multiplayer?.getState()?.data?.peers||[];
  if(railroadPlatformLevel(station,candidate.x,candidate.z)&&!blocksWalking(candidate.x,candidate.z)&&socialZone(candidate,state.gateOpened,true,null)==="park"&&!peers.some(p=>Math.abs(p.position.y-candidate.y)<1.5&&Math.hypot(p.position.x-candidate.x,p.position.z-candidate.z)<.8))return candidate;
 }
 return null;
}
function railSnapshot(){
 const c=world.camera;
 return {position:world.player.position.clone(),yaw:world.player.rotation.y,alpha:c.alpha,beta:c.beta,radius:c.radius,lower:c.lowerRadiusLimit,upper:c.upperRadiusLimit,lowerBeta:c.lowerBetaLimit,upperBeta:c.upperBetaLimit,target:c.target.clone(),covered:coveredCamera,landscape:landscapeBoom,desired:coveredCamera?.radius??landscapeBoom?.desired??c.radius};
}
function resetRailPose(point,origin,restoreCamera=false){
 const p=world.player,c=world.camera;
 p.position.set(point.x,point.y??0,point.z);p.rotation.y=point.yaw??Math.PI;
 c.lowerRadiusLimit=restoreCamera?origin.lower:7;c.upperRadiusLimit=restoreCamera?origin.upper:20;c.lowerBetaLimit=restoreCamera?origin.lowerBeta:.55;c.upperBetaLimit=restoreCamera?origin.upperBeta:1.48;
 c.alpha=restoreCamera?origin.alpha:1.5*Math.PI-(point.yaw??Math.PI);c.beta=restoreCamera?origin.beta:1.358;c.radius=restoreCamera?origin.radius:Math.max(7,Math.min(20,origin.desired||Number(prefs.distance)||13));
 if(restoreCamera)c.target.copyFrom(origin.target);else c.target.set(point.x,(point.y??0)+1.5,point.z);
 c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;c.getViewMatrix(true);
 coveredCamera=restoreCamera?origin.covered:null;landscapeBoom=restoreCamera?origin.landscape:null;castleVistaActive=false;castleVistaLift=0;
 releaseAllControls();jumpQueued=false;heading=null;verticalVelocity=0;
}
// Run the room's own exit so camera, lights, shop state and the active
// presence scene are restored together. A busy room can refuse the exit.
function leaveForFriend(room){
 const exits={
  emporium:[toggleEmporium,roomExitPose("emporium")],boutique:[toggleBoutique,roomExitPose("boutique")],storybook:[toggleStorybook,roomExitPose("storybook")],
  "hotel-lobby":[toggleHotelLobby,roomExitPose("hotel-lobby")],"candy-palace":[toggleNewShop,roomExitPose("candy")],"disney-co":[toggleNewShop,roomExitPose("disneyCo")],
  caseys:[toggleCaseys,roomExitPose("caseys")],motors:[toggleNewShop,roomExitPose("motors")],
  "sir-mickeys":[toggleNewShop,roomExitPose("sirMickeys")],"small-world-imports":[toggleNewShop,roomExitPose("imports")],
  "castle-gallery":[()=>visitCastleRoom("outdoor"),roomExitPose("castle-gallery")],
  "castle-cavern":[()=>visitCastleRoom("outdoor"),roomExitPose("castle-cavern")],
  "jungle-cruise-dock":[toggleJungleDock,roomExitPose("jungle-cruise-dock")],"pirates-treasure-room":[togglePiratesRoom,roomExitPose("pirates-treasure-room")]
 };
 const [exit,point]=exits[room]||[];
 if(!exit)return false;
 const actor=world.player,previous=actor.position.clone(),yaw=actor.rotation.y;
 if(point){actor.position.set(point.x,0,point.z);actor.rotation.y=point.yaw??0;}
 exit();
 if((room==='jungle-cruise-dock'||room==='pirates-treasure-room')&&world.castleTour?.active==='gallery'&&!world.jungleDock?.inside&&!world.pirates?.inside){
  return visitCastleRoom('outdoor');
 }
 if(!indoorRoom())return true;
 actor.position.copyFrom(previous);actor.rotation.y=yaw;return false;
}
// The server authorises room sharing at click time. Use the normal public
// doors and collision checks, never the position of a remote account.
async function joinParkFriend(place){
 const source=multiplayer,label=roomLabel(place),rule=travelRule(place,state.gateOpened);
 if(!label||!source||!onlineMode||!worldEntered||accountSuspended||graphicsContextLost)return;
 if(!rule)return showToast("Enter the park through the gates before joining here.");
 if(!worldControlsAvailable()||seated)return showToast("Stand up or finish your activity before travelling.");
 const here=roomForWorld(world),current=source.getState(),others=current.data?.peers||[];
 const target=others.find(p=>p.id===place.id);
 if(current.zone===place.room&&rule.rear===!!fantasylandStreaming?.loaded){
  if(!target)return showToast("You’re both in "+label+". Your friend may be moving.");
  const point=freeMeetingPoint(target.position,others,({x,z})=>
   socialZone({x,y:socialGroundY(here,x,z),z},state.gateOpened,true,here)===place.room&&
   (here||((z < -87)===rule.rear))&&!blocksWalking(x,z));
  if(!point)return showToast("You’re in the same room. There’s no free spot beside your friend.");
  if(here){
   world.player.position.set(point.x,socialGroundY(here,point.x,point.z),point.z);
   world.player.rotation.y=point.yaw;releaseAllControls();heading=null;verticalVelocity=0;jumpQueued=false;
  }else resetRailPose(point,railSnapshot());
  return showToast("Joined your friend in "+label+".");
 }
 if(place.room==="village"&&!world.village)return showToast("The village isn’t available right now.");
 if(here&&!leaveForFriend(here))return showToast("Finish your activity before leaving this room.");
 const origin=railSnapshot(),wasRear=!!fantasylandStreaming?.loaded;
 if(wasRear!==rule.rear){
  const loaded=await fantasylandStreaming?.transitionTo(rule.rear,{via:"friend",paint:railroadPaint});
  if(!loaded||multiplayer!==source||!onlineMode||accountSuspended||graphicsContextLost)return;
 }
 const outside={park:{x:0,z:10},fantasyland:{x:0,z:-92},esplanade:{x:0,z:123},village:{x:46,z:121}}[place.area];
 if(outside){
  const valid=({x,z})=>!blocksWalking(x,z)&&socialZone({x,y:0,z},state.gateOpened)===place.room;
  const point=valid(outside)?outside:freeMeetingPoint(outside,[],valid);
  if(point){resetRailPose(point,origin);return showToast("You’re in "+label+".");}
 }else{
  const doors={
   "hotel-lobby":[lobbyReturn,toggleHotelLobby],emporium:[emporiumEntry,toggleEmporium],
   caseys:[caseysReturn,toggleCaseys],storybook:[storybookStore.entry,toggleStorybook],boutique:[boutiqueReturn,toggleBoutique],
   "pirates-treasure-room":[castleUpstairsReturn,()=>{if(visitCastleRoom('gallery')){world.player.position.set(piratesReturn.x,castleGalleryFloorY(piratesReturn.x,piratesReturn.z),piratesReturn.z);togglePiratesRoom();}}],
   "jungle-cruise-dock":[castleUpstairsReturn,()=>{if(visitCastleRoom('gallery')){world.player.position.set(dockReturn.x,castleGalleryFloorY(dockReturn.x,dockReturn.z),dockReturn.z);toggleJungleDock();}}],
   "castle-gallery":[castleUpstairsReturn,()=>visitCastleRoom("gallery")],
   "castle-cavern":[dragonWestEntry,()=>visitCastleRoom("cavern")],
   "fireworks-rooftop":[castleUpstairsReturn,()=>{
    if(visitCastleRoom("gallery")){
     world.player.position.set(fireworksGalleryReturn.x,0,fireworksGalleryReturn.z);openFireworks();
    }
   }]
  };
  const shops={motors:"motors","candy-palace":"candy","disney-co":"disneyCo","small-world-imports":"imports","sir-mickeys":"sirMickeys"};
  const def=newShopDefinitions[shops[place.room]];
  const [entry,enter]=def?[def.returnPoint,toggleNewShop]:(doors[place.room]||[]);
  if(entry&&enter){
   resetRailPose(entry,origin);enter();
   if(roomForWorld(world)===place.room||fireworksUI?.isOpen())return;
   if(indoorRoom())return showToast("Use the stairs to reach the rooftop.");
  }
 }
 if(wasRear===rule.rear)resetRailPose({x:origin.position.x,y:origin.position.y,z:origin.position.z,yaw:origin.yaw},origin,true);
 else resetRailPose({x:0,z:rule.rear?-89.8:-84.4},origin);
 showToast("That room is unavailable. Try again later.");
}
if(fantasylandStreaming&&world.admission&&railroadButton){
 railroadUI=createRailroadUI({host:el("game-shell"),onBoard:(from,to)=>{void railroadJourney.start(from,to);},onCancel:()=>railroadJourney?.cancel(),onClose:()=>{releaseAllControls();jumpQueued=false;canvas.focus({preventScroll:true});}});
 railroadJourney=createRailroadJourney({
  getZone:railroadZone,canDepart:station=>railroadStationNear(true)?.id===station.id,
  snapshotOrigin:railSnapshot,paint:railroadPaint,
  reduceMotion:()=>!!prefs.motion||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,
  prepareRide:(route,options)=>{
   if(graphicsContextLost||engine._contextWasLost)throw Error("Railroad graphics unavailable");
   const compact=compactWorldGraphics();
   return createRailroadRide(engine,{route,compact,reducedMotion:options.reducedMotion,makeAvatar:(scene,node)=>createExplorer(scene,node,{...state.avatar},compact,studio,{lanyard:true,lanyardVisible:getLanyardVisible(),favoritePins:getFavorites()})});
  },
  activateZone:(zone,context)=>fantasylandStreaming.transitionTo(zone==="fantasyland",{...context,via:"railroad",paint:railroadPaint}),
  validateArrival:station=>!graphicsContextLost&&!engine._contextWasLost&&state.gateOpened&&(station.zone!=="fantasyland"||!!world.fantasylandRoom.railroadStation)&&!!railArrivalPoint(station)&&!!railroadDetailRoot()?.stationDetailController?.ensureNear(),
  placeArrival:(station,origin)=>{const point=railArrivalPoint(station);if(!point)throw Error("Railroad arrival occupied");resetRailPose(point,origin);},
  restoreOrigin:(origin,zone,station)=>{
   if(zone===station.zone&&!blocksWalking(origin.position.x,origin.position.z)){resetRailPose({x:origin.position.x,y:origin.position.y,z:origin.position.z,yaw:origin.yaw},origin,true);return;}
   const safe=railArrivalPoint(activeRailroadStation(zone));if(safe){resetRailPose(safe,origin);return;}
   const fallback=zone==="fantasyland"?{x:0,y:0,z:-89.8,yaw:Math.PI}:{x:0,y:0,z:-84.4,yaw:0};
   resetRailPose(fallback,origin);
  },
  onState:s=>{railroadUI.update(s);if(s.active){releaseAllControls();jumpQueued=false;heading=null;verticalVelocity=0;railroadButton.classList.add("hidden");multiplayer?.update({visible:false});}},
  onFinish:r=>{releaseAllControls();jumpQueued=false;canvas.focus({preventScroll:true});showToast(r.status==="arrived"?"Welcome to "+r.station.land+"!":r.status==="cancelled"?"Back at the station.":"The Railroad is temporarily unavailable. You are back in the park.");},
  onError:error=>console.warn("Railroad journey interrupted",error)
 });
 railroadButton.addEventListener("click",openRailroad);
}
// The first-person photo quest is a separate camera, not a forced zoom of
// the ordinary follow camera. Presence keeps its normal authenticated
// heartbeat while photographing; the server owns all progress and rewards.
const hiddenMickeyPractice=localGuestPreview?createHiddenMickeyPractice():null;
function hiddenMickeyZone(){return indoorRoom()?null:socialZone(world.player.position,state.gateOpened,true,null);}
function hiddenMickeyStanding(){return !!world.hiddenMickeyFront&&worldEntered&&!studioRequested&&!seated&&!indoorRoom()&&world.player.position.y<.12&&!accountSuspended&&!graphicsContextLost&&!!hiddenMickeyZone()&&(onlineMode||!!hiddenMickeyPractice);}
if(world.hiddenMickeyFront)try{
 hiddenMickey=createHiddenMickeyCamera({host:el("game-shell"),canvas,scene:world.scene,player:world.player,camera:world.camera,launchButton:el("hidden-mickey-launch"),
  canOpen:()=>hiddenMickeyStanding()&&worldControlsAvailable(),
  canRemain:()=>hiddenMickeyStanding()&&!fantasylandStreaming?.busy&&!settings.open&&!socialUI?.isOpen()&&!interaction&&!meetGreets?.active&&!fireworksUI?.isOpen()&&!jungleUI?.isOpen()&&!smallWorldSession&&!snowWhiteSession&&ui.panel.classList.contains("hidden"),
  releaseControls:()=>{releaseAllControls();verticalVelocity=0;heading=null;},
  getZone:hiddenMickeyZone,isPractice:()=>!onlineMode&&!!hiddenMickeyPractice,reduceMotion:()=>prefs.motion||window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,
  lookSettings:()=>({sensitivity:prefs.sensitivity,invert:prefs.invert}),
  getProgress:async()=>{if(!onlineMode&&hiddenMickeyPractice)return hiddenMickeyPractice.progress();const r=await onlineCall(()=>account.hiddenMickeyProgress());if(r.profile)acceptProfile(r.profile);return r;},
  recordPhoto:async id=>{if(!onlineMode&&hiddenMickeyPractice)return hiddenMickeyPractice.record(id);const r=await onlineCall(()=>account.hiddenMickeyRecord(id));if(r.profile)acceptProfile(r.profile);return r;},
  onMessage:showToast
 });
}catch(error){console.warn("Hidden Mickey camera unavailable",error);}
function openHiddenMickeyCamera(){return hiddenMickey?.open()||false;}
function openHiddenMickeyJournal(){return hiddenMickey?.open({journal:true})||false;}
const isTypingTarget=target=>target instanceof HTMLElement && (target.isContentEditable || /INPUT|TEXTAREA|SELECT|BUTTON/.test(target.tagName));
window.addEventListener("keydown",e=>{
 if(caseysChallengeActive()){
   if(caseysAutoWalk&&e.key==="Escape"){e.preventDefault();abortCaseysAutoWalk("Walk cancelled.");}
   return;
 }
  if(railroadUI?.isOpen||railroadJourney?.active)return;
  if(jungleUI?.isOpen()||fireworksUI?.isOpen())return;
  if(smallWorldSession){if(e.key==="Escape"){e.preventDefault();leaveSmallWorld();}else if(e.key==="ArrowLeft"){e.preventDefault();smallWorldSession.ride?.lookBy(-.3);}else if(e.key==="ArrowRight"){e.preventDefault();smallWorldSession.ride?.lookBy(.3);}return;}
  if(snowWhiteSession){if(e.key==="Escape"&&snowWhiteSession.phase==="riding"){e.preventDefault();abortSnowWhite();}else if(e.key==="Escape"&&snowWhiteSession.prepareAbort){e.preventDefault();snowWhiteSession.prepareAbort.abort();}return;}
  if(piratesUI?.isOpen||socialUI?.isOpen()||characterProfile?.isOpen())return;
  if(interaction){interactionKeys(e);return;}
  const key=e.key.toLowerCase();
  if(!ui.panel.classList.contains("hidden")){
    if(e.key==="Escape"){e.preventDefault();closePanel();}
    else if(e.key==="Tab"){
      const controls=[...ui.panel.querySelectorAll("button:not(:disabled),input:not(:disabled),select:not(:disabled)")];
      const index=controls.indexOf(document.activeElement);
      if(controls.length){e.preventDefault();controls[(index<0?(e.shiftKey?controls.length-1:0):(index+(e.shiftKey?-1:1)+controls.length)%controls.length)].focus();}
    }
    return;
  }
  if(!worldControlsAvailable()||isTypingTarget(e.target))return;
  if(key==="c"&&!e.repeat){e.preventDefault();openHiddenMickeyCamera();return;}
  if(key==="g"&&!e.repeat){waveToPark();return;}
  if(key==="e"&&!e.repeat){
    if(railroadStationNear()){e.preventDefault();openRailroad();return;}
    if(piratesAvailable()){e.preventDefault();piratesInteract();return;}
    if(canUseJungleDock()){e.preventDefault();jungleDockInteract();return;}
    if(world.jungleDock?.inside)return;
    if(world.pirates?.inside)return;
    if(canPlayFireworks()){e.preventDefault();openFireworks();return;}
    if(canEnterBoutique()&&(!world.boutique.inside||!nearbyParkGuide())){e.preventDefault();toggleBoutique();return;}
    const newShop=availableNewShop();if(newShop&&(!newShop.room.inside||!nearbyParkGuide())){e.preventDefault();toggleNewShop();return;}
    if(canBoardSmallWorld()){e.preventDefault();startSmallWorld();return;}
    if(canBoardSnowWhite()){e.preventDefault();startSnowWhite();return;}
    const castleDestination=currentCastlePortal();if(castleDestination){e.preventDefault();visitCastleRoom(castleDestination);return;}
    if(world.castleTour?.active){if(world.castleTour.active==="gallery"&&nearbyCastleStory(world.player.position.x,world.player.position.z)){e.preventDefault();readCastleStory();}return;}
    if(indoorRoom()&&nearbyParkGuide()){e.preventDefault();talkToParkGuide();return;}
    if(world.emporium&&state.gateOpened&&(world.emporium.inside?atRoomExit("emporium"):nearEmporiumEntry(world.player.position.x,world.player.position.z))){e.preventDefault();toggleEmporium();return;}
    if(world.storybook&&state.gateOpened&&(world.storybook.inside?atRoomExit("storybook"):nearStoryEntry(world.player.position.x,world.player.position.z))){e.preventDefault();toggleStorybook();return;}
    if(world.caseys&&state.gateOpened&&(world.caseys.inside?facingCaseysExit(world.player.position.x,world.player.position.z,world.player.rotation.y):nearCaseysEntry(world.player.position.x,world.player.position.z))){e.preventDefault();toggleCaseys();return;}
    if(world.lobby&&(world.lobby.inside?atRoomExit("hotel-lobby"):nearLobbyEntry(world.player.position.x,world.player.position.z))){toggleHotelLobby();return;}
    if(seated||nearbySeat()){toggleBench();return;}
    if(atServiceHatch(world.player.position)){talkToHost();return;}
    if(nearbyParkGuide()){e.preventDefault();talkToParkGuide();return;}
    if(meetGreets?.tryNearby()){e.preventDefault();return;}
  }
  if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","shift"," "].includes(key))e.preventDefault();
  if(key===" "&&!e.repeat)jumpQueued=true;
  keys.add(key);
});
window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
const stick=document.getElementById("stick"),knob=document.getElementById("stick-knob");
const runButton=document.getElementById("run-button"),jumpButton=document.getElementById("jump-button");
let stickPointer=null,runPointer=null,jumpPointer=null;
function moveStick(e){
  const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=e.clientX-cx,dy=e.clientY-cy;
  const max=Math.max(1,(Math.min(r.width,r.height)-knob.offsetWidth)/2-4);
  const len=Math.hypot(dx,dy);
  if(len>max){dx=dx/len*max;dy=dy/len*max;}
  let x=dx/max,y=dy/max;
  const magnitude=Math.hypot(x,y),deadZone=.1;
  if(magnitude<deadZone){x=0;y=0;}else{const scaled=(magnitude-deadZone)/(1-deadZone);x=x/magnitude*scaled;y=y/magnitude*scaled;}
  state.moveX=x;state.moveZ=-y;
  knob.style.transform="translate("+dx+"px,"+dy+"px)";
}
function resetStick(){
  const id=stickPointer;stickPointer=null;state.moveX=0;state.moveZ=0;
  knob.style.transform="translate(0px,0px)";
  if(id!==null&&stick.hasPointerCapture?.(id))stick.releasePointerCapture(id);
}
stick.addEventListener("pointerdown",e=>{
  if(!worldControlsAvailable()||stickPointer!==null)return;
  e.preventDefault();stickPointer=e.pointerId;
  try{stick.setPointerCapture(e.pointerId);}catch(_){}
  moveStick(e);
});
stick.addEventListener("pointermove",e=>{if(e.pointerId===stickPointer){e.preventDefault();moveStick(e);}});
["pointerup","pointercancel","lostpointercapture"].forEach(ev=>stick.addEventListener(ev,()=>{if(stickPointer!==null)resetStick();}));
runButton.addEventListener("pointerdown",e=>{
  if(!worldControlsAvailable()||runPointer!==null)return;e.preventDefault();runPointer=e.pointerId;state.running=true;
  try{runButton.setPointerCapture(e.pointerId);}catch(_){}
});
["pointerup","pointercancel","lostpointercapture"].forEach(ev=>runButton.addEventListener(ev,()=>{runPointer=null;state.running=false;}));
jumpButton.addEventListener("pointerdown",e=>{
  if(!worldControlsAvailable()||jumpPointer!==null)return;e.preventDefault();jumpPointer=e.pointerId;jumpQueued=true;
  try{jumpButton.setPointerCapture(e.pointerId);}catch(_){}
});
["pointerup","pointercancel","lostpointercapture"].forEach(ev=>jumpButton.addEventListener(ev,()=>{jumpPointer=null;}));
function releaseAllControls(){
  keys.clear();resetStick();jumpQueued=false;
  const runId=runPointer,jumpId=jumpPointer;
  runPointer=null;jumpPointer=null;state.running=false;
  if(runId!==null&&runButton.hasPointerCapture?.(runId))runButton.releasePointerCapture(runId);
  if(jumpId!==null&&jumpButton.hasPointerCapture?.(jumpId))jumpButton.releasePointerCapture(jumpId);
}
window.addEventListener("blur",releaseAllControls);
document.addEventListener("visibilitychange",()=>{if(document.hidden){shuttleArrival?.finish("background");releaseAllControls();multiplayer?.update({visible:false});}else if(onlineMode&&account?.session)account.loadProfile().catch(()=>{});});
window.addEventListener("offline",()=>multiplayer?.networkChanged(false));
window.addEventListener("online",()=>{if(!document.hidden)multiplayer?.networkChanged(true);});
// A cached page resumes with the same session. Keep its unsent composer draft.
window.addEventListener("pagehide",event=>{
  if(event.persisted)multiplayer?.update({visible:false});
  else stopOnlineWorld();
});
window.addEventListener("pageshow",event=>{if(event.persisted)startOnlineWorld();});
let verticalVelocity=0,heading=null;
// Character photo spots use a dedicated scene camera and a separate modal,
// so the existing hotel, shop and park-guide dialogue remains unchanged.
if(world.mainStreet&&world.town){
  try{meetGreets=createMeetGreets({world,state,canvas,engine,
    canStart:()=>worldControlsAvailable()&&!seated&&!indoorRoom()&&state.gateOpened,
    releaseControls:()=>{releaseAllControls();verticalVelocity=0;heading=null;},
    reduceMotion:()=>prefs.motion||window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,
    claimOnline:()=>onlineMode,
    onClaim:async id=>{const had=state.pins.includes("character-master-pin");const r=await onlineEconomy("claim",id);if(!r||!["claimed","owned"].includes(r.status))throw new Error("Online greeting unavailable");if(!had&&state.pins.includes("character-master-pin"))showToast("Character Master complete! Stitch ears and a special pin unlocked.");return r.status==="claimed"?100:0;},
    onReward:()=>{ui.coins.textContent=state.coins;if(!onlineMode&&grantCharacterMaster(state))showToast("Character Master complete! Stitch ears and a special pin unlocked.");saveProgress();updateQuest();},
    onToast:showToast
  });}
  catch(error){console.warn("Character meet-and-greets unavailable",error);}
}

function entranceMusicState(){
  const p=world.player.position,fw=fireworksUI?.getPhase();
  const fireworksRoom=fireworksUI?.isOpen()?(fw==="menu"?"fireworks-lobby":"fireworks-game"):null;
  return {entered:worldEntered&&!studioRequested,creating:!creator.classList.contains("hidden"),indoors:!!railroadJourney?.active||!!smallWorldSession||!!jungleUI?.isOpen()||!!fireworksRoom||!!indoorRoom()||snowWhiteSession?.phase==="riding",hidden:document.hidden,room:railroadJourney?.active?"railroad-transit":smallWorldSession?"small-world-ride":fireworksRoom||(world.emporium?.inside?"emporium":world.castleTour?.active==="gallery"?"castle-gallery":world.castleTour?.active==="cavern"?"castle-cavern":world.boutique?.inside?"boutique":world.caseys?.inside?"caseys":world.storybook?.inside?"storybook":world.disneyCo?.inside?"disneyCo":world.candy?.inside?"candy":world.motors?.inside?"motors":world.imports?.inside?"small-world-imports":world.sirMickeys?.inside?"sir-mickeys":null),x:p.x,z:p.z,village:!!world.village,cutoffZ:world.admission?station.z-station.halfD+.75:47.5};
}
function updateEntranceMusic(dt){areaMusic.update(entranceMusicState(),dt);}
function resumeMusicOnGesture(){if(worldEntered&&!studioRequested&&inMusicArea(entranceMusicState())&&prefs.musicVolume!=="0")areaMusic.unlock(entranceMusicState());}
document.addEventListener("pointerdown",resumeMusicOnGesture,{passive:true});
document.addEventListener("keydown",resumeMusicOnGesture);
document.addEventListener("visibilitychange",()=>{if(document.hidden)areaMusic.suspend();});

function syncWorldSocial(dt,renderLobby=true){
 if(!multiplayer)return;
 if(graphicsContextLost||railroadJourney?.active||jungleUI?.isOpen()||smallWorldSession){multiplayer.update({visible:false});return;}
 if(fireworksUI?.isOpen()){
  const lobby=fireworksUI.getLobbySocialFrame();
  multiplayer.update(lobby?{...lobby,room:"fireworks-rooftop",gateOpened:state.gateOpened,dt,visible:onlineMode&&worldEntered&&!document.hidden}:{visible:false});
  if(renderLobby)fireworksUI.setLobbyPlayers(lobby?1+multiplayer.getState().peers:1);
  return;
 }
 const p=world.player.position,room=roomForWorld(world);
 const visible=onlineMode&&worldEntered&&!meetGreets?.active&&(!interaction||!!room||interaction.kind==="host")&&creator.classList.contains("hidden")&&!document.hidden;
 multiplayer.update({room,gateOpened:state.gateOpened,position:{x:p.x,y:p.y,z:p.z},yaw:world.player.rotation.y,avatar:state.avatar,dt,visible,
  blocksArrival:blocksWalking,moveArrival:room?({x,y,z})=>p.set(x,y,z):null});
 if(seated?.bench.terrace&&terraceSeatLoser(multiplayer.getState().data?.peers,seated.bench,multiplayer.getState().data?.self?.id)){if(standUp())showToast("This chair is taken. Try another seat.");}
}
const gravity=-24,jumpImpulse=9;
let lastMapPaint=-Infinity,nextWorldRenderAt=0;
engine.runRenderLoop(()=>{
  if(magicDirector&&!magicWorldSafe())magicDirector.suspend();
  updateMagicLanyardClock();
  // The illustrated title and account form fully cover the 3D scene. Do not
  // burn mobile GPU time rendering the hidden park while signing in.
  const audioDt=Math.min(engine.getDeltaTime()/1000,.25);
  if(previewEngine||!el("splash-screen").classList.contains("splash-dismissed")){if(publicCharacterProfile?.isOpen()||magicLanyardOpen())syncWorldSocial(Math.min(audioDt,.05),false);else if(worldEntered&&previewEngine)multiplayer?.update({visible:false});updateEntranceMusic(audioDt);return;}
  const dt=Math.min(engine.getDeltaTime()/1000,.05);
  if(shuttleArrival?.active){multiplayer?.update({visible:false});if(!document.hidden&&!graphicsContextLost){if(el("loading")?.classList.contains("hidden"))shuttleArrival.tick(Math.min(engine.getDeltaTime()/1000,.25));world.scene.render();}updateEntranceMusic(audioDt);return;}
  if(shuttleCoach&&world.player.position.z<86){shuttleCoach.dispose();shuttleCoach=null;}
  if(railroadJourney?.active){multiplayer?.update({visible:false});if(!document.hidden&&!graphicsContextLost&&railroadJourney.state.phase==="riding"){const f=railroadJourney.tick(Math.min(engine.getDeltaTime()/1000,.12));if(f)railroadUI?.frame(f);}updateEntranceMusic(audioDt);return;}
  if(fireworksUI?.isOpen()){
    socialUI?.setRooftopHost?.(fireworksUI.isSocialLobby()?fireworksUI.getSocialHost():null);
    syncWorldSocial(dt);
    updateEntranceMusic(audioDt);return;
  }
  socialUI?.setRooftopHost?.(null);
  if(jungleUI?.isOpen()){syncWorldSocial(0);updateEntranceMusic(audioDt);return;}
  if(smallWorldSession){multiplayer?.update({visible:false});if(!document.hidden&&smallWorldSession.phase==="riding")updateSmallWorld(Math.min(engine.getDeltaTime()/1000,.10));updateEntranceMusic(audioDt);return;}
  if(snowWhiteSession?.phase==="riding"){multiplayer?.update({visible:false});if(!document.hidden){updateSnowWhite(Math.min(engine.getDeltaTime()/1000,.10));world.scene.render();}updateEntranceMusic(audioDt);return;}
  if(world.approach&&!world.approach.ready&&!indoorRoom()){
    if(document.hidden||graphicsContextLost)return;
    if(!world.approach.advance(world,world.player.position.z,performance.now(),showToast)){
      // A jump directly to the gates must not reveal an incomplete street.
      if(world.approach.failed)releaseAllControls();
      return;
    }
  }
  if(world.approach?.staged&&!graphicsContextLost&&!document.hidden&&!indoorRoom()&&!fantasylandStreaming?.busy){
    world.arrivalStream.update(world,world.player.position.z,performance.now());
  }
  if(syncDistrictTransition()){hiddenMickey?.close({restoreFocus:false});multiplayer?.update({visible:false});updateEntranceMusic(audioDt);return;}
  hiddenMickey?.update();
  if(hiddenMickey?.isOpen){syncWorldSocial(dt);updateEntranceMusic(audioDt);if(!document.hidden&&!graphicsContextLost)world.scene.render();return;}
  updateRailroadStationDetail();
  const forwardInput=(keys.has("w")?1:0)-(keys.has("s")?1:0)+state.moveZ;
  const sideInput=(keys.has("d")?1:0)-(keys.has("a")?1:0)+state.moveX;
  const inputLength=Math.hypot(forwardInput,sideInput);
  let canMove=worldControlsAvailable();
  // A pre-fix position or an invalid outdoor arrival must not strand a guest
  // behind a facade. Restore only a collision-checked public point within
  // the same arcade district; never alter account or room state.
  if(canMove&&world.arcades&&state.gateOpened&&!indoorRoom()&&arcadeBackstage(world.player.position.x,world.player.position.z)){
    const pos=arcadeSafeReturn(world.player.position.x,world.player.position.z,blocksWalking);
    if(pos){
      releaseAllControls();jumpQueued=false;heading=null;verticalVelocity=0;seated=null;canMove=false;
      world.player.position.set(pos.x,0,pos.z);world.camera.target.set(pos.x,1.5,pos.z);
      world.camera.inertialAlphaOffset=world.camera.inertialBetaOffset=world.camera.inertialRadiusOffset=0;
      showToast("Returned to the public arcade walkway.");
    }
  }
  if(canMove&&seated&&(inputLength>.04||jumpQueued))standUp();
  const startX=world.player.position.x,startZ=world.player.position.z;
  const oldFloor=galleryPortalReady()?castleGalleryFloorY(startX,startZ):railroadWalkingFloor(startX,startZ);
  advanceAdmissionScan(dt);
  const caseysDoorTransfer=advanceCaseysChallengeWalk(dt);
  if(canMove&&!seated&&inputLength>.04){
    const camera=world.camera;
    const viewForward=camera.getDirection(BABYLON.Axis.Z);
    viewForward.y=0;viewForward.normalize();
    const viewRight=camera.getDirection(BABYLON.Axis.X);
    viewRight.y=0;viewRight.normalize();
    const moveX=(viewForward.x*forwardInput+viewRight.x*sideInput)/Math.max(1,inputLength);
    const moveZ=(viewForward.z*forwardInput+viewRight.z*sideInput)/Math.max(1,inputLength);
    const speed=(state.running||keys.has("shift")?10:6)*dt;
    const indoor=indoorRoom();
    const nextX=BABYLON.Scalar.Clamp(world.player.position.x+moveX*speed,indoor?indoor.x-indoor.halfW:world.fantasyland&&startZ<-91?smallWorldBounds.minX:-40,indoor?indoor.x+indoor.halfW:world.fantasyland&&startZ<-91?fantasylandBounds.maxX:world.village?villageStreet.maxX:40);
    const nextZ=BABYLON.Scalar.Clamp(world.player.position.z+moveZ*speed,indoor?indoor.z-indoor.halfD:world.fantasyland&&startX<fantasylandBounds.minX-.01?smallWorldBounds.minZ+.35:world.fantasyland?fantasylandBounds.minZ+.35:world.mainStreet?street.worldMinZ:-58,indoor?indoor.z+indoor.halfD:145);
    const scope=roomForWorld(world),player=world.player.position;
    const stepBlocked=(x,z)=>{
      if(blocksWalking(x,z))return true;
      const rail=activeWalkableRailroad();if(rail&&railroadStepBlocked(rail,{x:player.x,z:player.z},{x,z}))return true;
      const y=Math.max(0,player.y+socialGroundY(scope,x,z)-socialGroundY(scope,player.x,player.z));
      return multiplayer?.blocksMove({x:player.x,y:player.y,z:player.z},{x,y,z},{room:scope,gateOpened:state.gateOpened})||false;
    };
    if(!stepBlocked(nextX,startZ))player.x=nextX;
    if(!stepBlocked(player.x,nextZ))player.z=nextZ;
    heading=Math.atan2(moveX,moveZ);
  }
  if(syncDistrictTransition()){multiplayer?.update({visible:false});updateEntranceMusic(audioDt);return;}
  let turn=0;
  if(heading!==null&&canMove&&!seated){
    // Turn along the shorter arc. Movement and collisions still use the
    // input direction immediately, including a quick joystick reversal.
    const delta=heading-world.player.rotation.y;
    const angle=Math.atan2(Math.sin(delta),Math.cos(delta));
    if(!studio||Math.abs(angle)<.002){
      world.player.rotation.y=heading;
      heading=null;
    }else{
      const step=Math.min(dt*17,Math.abs(angle)*(1-Math.exp(-dt*22)));
      world.player.rotation.y+=Math.sign(angle)*step;
      turn=Math.max(-1,Math.min(1,angle));
    }
  }
  const floor=galleryPortalReady()?castleGalleryFloorY(world.player.position.x,world.player.position.z):railroadWalkingFloor(world.player.position.x,world.player.position.z);
  if(floor!==oldFloor)world.player.position.y=Math.max(floor,world.player.position.y+floor-oldFloor);
  if(world.player.position.y<floor)world.player.position.y=floor;
  // Stepped surfaces maintain the avatar's ground plane. No airborne
  // shortcut over the rail; other park jumping remains unchanged.
  if(floor>0){world.player.position.y=floor;verticalVelocity=0;}
  else if(canMove&&!seated&&jumpQueued&&world.player.position.y<=.001){verticalVelocity=jumpImpulse;}
  jumpQueued=false;
  if(world.player.position.y>floor||verticalVelocity>0){
    verticalVelocity+=gravity*dt;
    world.player.position.y=Math.max(floor,world.player.position.y+verticalVelocity*dt);
    if(world.player.position.y===floor)verticalVelocity=0;
  }
  const canEnter=!admissionScan&&admissionEligible()&&canMove;
  enterButton.classList.toggle("hidden",!canEnter);
  if(canEnter)enterButton.textContent=world.admission?"SCAN PARK PASS · FREE ENTRY":"ENTER DISNEYLAND PARK";
  if(lobbyButton){
    const inLobby=!!world.lobby?.inside,canLobby=!!world.lobby&&!world.castleTour?.active&&!world.caseys?.inside&&!world.storybook?.inside&&!world.emporium?.inside&&canMove&&(inLobby?atRoomExit("hotel-lobby"):nearLobbyEntry(world.player.position.x,world.player.position.z));
    lobbyButton.classList.toggle("hidden",!canLobby);lobbyButton.classList.toggle("inside-lobby",inLobby);
    const lobbyKey=nearbyParkGuide()?"":" · E";
    const label=inLobby?"RETURN TO GARDENS"+lobbyKey:"ENTER HOTEL LOBBY · E";
    if(lobbyButton.textContent!==label)lobbyButton.textContent=label;
  }
  if(caseysButton){
    const inside=!!world.caseys?.inside,canCaseys=!!world.caseys&&!world.castleTour?.active&&!world.lobby?.inside&&!world.storybook?.inside&&!world.emporium?.inside&&state.gateOpened&&canMove&&(inside?facingCaseysExit(world.player.position.x,world.player.position.z,world.player.rotation.y):nearCaseysEntry(world.player.position.x,world.player.position.z));
    caseysButton.classList.toggle("hidden",!canCaseys);caseysButton.classList.toggle("inside-lobby",inside);
    const key=nearbyParkGuide()?"":" · E";
    const label=inside?"RETURN TO MAIN STREET"+key:"ENTER CASEY'S CORNER · E";
    if(caseysButton.textContent!==label)caseysButton.textContent=label;
  }
  if(storyButton){
    const inside=!!world.storybook?.inside,canStory=!!world.storybook&&!world.castleTour?.active&&!world.lobby?.inside&&!world.caseys?.inside&&!world.emporium?.inside&&state.gateOpened&&canMove&&(inside?atRoomExit("storybook"):nearStoryEntry(world.player.position.x,world.player.position.z));
    storyButton.classList.toggle("hidden",!canStory);storyButton.classList.toggle("inside-lobby",inside);
    const label=inside?"RETURN TO TOWN SQUARE"+(nearbyParkGuide()?"":" · E"):"ENTER THE STORYBOOK STORE · E";
    if(storyButton.textContent!==label)storyButton.textContent=label;
  }
  if(emporiumButton){
   const inside=!!world.emporium?.inside,available=!!world.emporium&&!world.castleTour?.active&&!world.lobby?.inside&&!world.caseys?.inside&&!world.storybook?.inside&&state.gateOpened&&canMove&&(inside?atRoomExit("emporium"):nearEmporiumEntry(world.player.position.x,world.player.position.z));
   emporiumButton.classList.toggle("hidden",!available);emporiumButton.classList.toggle("inside-lobby",inside);
   const label=inside?"RETURN TO MAIN STREET"+(nearbyParkGuide()?"":" · E"):"ENTER EMPORIUM · E";if(emporiumButton.textContent!==label)emporiumButton.textContent=label;
   if(inside)world.emporium.root?.update(dt,!!prefs.motion||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
  }
  if(castlePortalButton&&castleExitButton){
    const tour=world.castleTour,destination=canMove&&!seated?currentCastlePortal():null;
    castlePortalButton.classList.toggle("hidden",!destination);
    castleExitButton.classList.add("hidden");
    if(tour?.active)castleExitButton.textContent=tour.active==="cavern"?"EXIT CAVERN":"RETURN DOWNSTAIRS";
    if(destination){
      const label=destination==="cavern"?"ENTER THE DRAGON’S LAIR":destination==="outdoor"?(tour.active==="cavern"?"RETURN TO WEST CASTLE PATH":nearCastleGalleryRearExit(world.player.position.x,world.player.position.z)?"EXIT TO FANTASYLAND":"DOWNSTAIRS TO CASTLE HALL"):world.castleGroundFloor?"CLIMB STAIRS TO CASTLE GALLERY":"ENTER CASTLE GALLERY";
      const key=window.matchMedia?.("(pointer: coarse)")?.matches?"":" · E";
      if(castlePortalButton.textContent!==label+key)castlePortalButton.textContent=label+key;
    }
    if(castleStoryButton){
      const story=canMove&&galleryPortalReady()&&!destination&&!canPlayFireworks()?nearbyCastleStory(world.player.position.x,world.player.position.z):null;
      castleStoryButton.classList.toggle("hidden",!story);
      if(story){const key=window.matchMedia?.("(pointer: coarse)")?.matches?"":" · E";const label="READ CHAPTER "+story.number+key;if(castleStoryButton.textContent!==label)castleStoryButton.textContent=label;}
    }
    if(tour?.active==="cavern")tour.cavern.update?.(dt,!!prefs.motion||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
  }
  smallWorldButton.classList.toggle("hidden",!canBoardSmallWorld());
  if(!smallWorldButton.classList.contains("hidden")){const label="BOARD IT’S A SMALL WORLD"+(window.matchMedia?.("(pointer: coarse)")?.matches?"":" · E");if(smallWorldButton.textContent!==label)smallWorldButton.textContent=label;}
  snowWhiteButton.classList.toggle("hidden",!canBoardSnowWhite());
  if(jungleButton){const available=canUseJungleDock();jungleButton.classList.toggle("hidden",!available);
    if(available){const p=world.player.position;const label=world.jungleDock.inside?(atRoomExit("jungle-cruise-dock")?"RETURN TO CASTLE GALLERY":"BOARD JUNGLE CRUISE SAFARI"):"ENTER JUNGLE CRUISE DOCK";jungleButton.textContent=label+(window.matchMedia?.("(pointer: coarse)")?.matches?"":" · E");}}
  if(world.jungleDock?.inside)world.jungleDock.model.update(dt,world.player.position,!!prefs.motion||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
  if(piratesButton){const available=piratesAvailable(),room=world.pirates;piratesButton.classList.toggle("hidden",!available);if(available){const chest=room.inside?nearestPiratesChest(world.player.position):null;piratesButton.textContent=(room.inside?(atRoomExit("pirates-treasure-room")?"RETURN TO CASTLE GALLERY":"OPEN TREASURE CHEST "+chest?.roman):"ENTER PIRATES TREASURE ROOM")+(window.matchMedia?.("(pointer: coarse)")?.matches?"":" · E");}}
  if(world.pirates?.inside){world.pirates.model.update(dt);piratesUI?.tick();}
  const boutiqueInside=!!world.boutique?.inside,boutiqueAvailable=canEnterBoutique();boutiqueButton.classList.toggle("hidden",!boutiqueAvailable);boutiqueButton.classList.toggle("inside-lobby",boutiqueInside);
  if(boutiqueAvailable)boutiqueButton.textContent=boutiqueInside?"RETURN TO CASTLE PASSAGE"+(nearbyParkGuide()?"":" · E"):"ENTER LA BOUTIQUE DU CHÂTEAU · E";
  fireworksButton.classList.toggle("hidden",!canPlayFireworks());
  if(inputLength>.04&&canPlayFireworks()&&atFireworksDoor(world.player.position.x,world.player.position.z)){openFireworks();return;}
  const newShop=availableNewShop();newShopButton.classList.toggle("hidden",!newShop);newShopButton.classList.toggle("inside-lobby",!!newShop?.room.inside);
  if(newShop){const label=newShop.room.inside?(["imports","sirMickeys"].includes(newShop.id)?"RETURN TO FANTASYLAND":"RETURN TO MAIN STREET")+(nearbyParkGuide()?"":" · E"):"ENTER "+newShop.def.name.toUpperCase()+" · E";if(newShopButton.textContent!==label)newShopButton.textContent=label;}
  const gateOpenTarget=state.gateOpened?Math.PI/1.9:0;
  const gateEase=Math.min(1,dt*2.8);
  world.leftGatePivot.rotation.y+=((gateOpenTarget)-world.leftGatePivot.rotation.y)*gateEase;
  world.rightGatePivot.rotation.y+=((-gateOpenTarget)-world.rightGatePivot.rotation.y)*gateEase;
  if(world.admission){world.admission.setOpen?.(state.gateOpened);for(const gate of world.admission.gates)gate.rotation.y+=(Math.min(Math.PI/2,gateOpenTarget)-gate.rotation.y)*gateEase;}
  const p=world.player.position;
  // Keep the third-person camera target locked to the avatar every frame.
  // Follow the translation without recalculating yaw or zoom from the
  // previous camera position. Drag and wheel input stay in control.
  const shopInside=activeShopRoom();
  if(!interaction&&!meetGreets?.active&&shopInside){updateShopFollow(world.camera,shopInside.room,shopInside.config,p,engine.getRenderWidth()/Math.max(1,engine.getRenderHeight()));castleVistaLift=0;castleVistaActive=false;}
  else if(!interaction&&!meetGreets?.active){
    world.camera.target.set(p.x,p.y+(indoorRoom()?1.94:seated?1.22:1.5),p.z);
    // Apply the correct zone-specific camera clearance without relying on
    // the avatar footprint alone; restore the preferred outdoor zoom when
    // the player leaves specialized camera bounds.
    const c=world.camera,westernCamera=world.castleGroundFloor&&!indoorRoom()&&onDragonWestPath(p.x,p.z),passageCamera=world.fantasyland&&!indoorRoom()&&!westernCamera&&Math.abs(p.x)<6.25&&p.z<=-68.45&&p.z>=-92,forecourtCamera=world.fantasyland&&!indoorRoom()&&p.z< -91,arcade=world.arcades&&!indoorRoom()?arcadeAt(p.x,p.z):null,gardenCamera=world.hasFantasia&&!indoorRoom()&&p.z>56.6&&p.z<85,villageCamera=world.village&&!indoorRoom()&&p.x>39.45,arrivalCamera=!!world.admission&&!indoorRoom()&&arrivalCameraZone(p.x,p.z),railwayCamera=activeWalkableRailroad()&&railroadCameraActive(activeWalkableRailroad(),p.x,p.z),advertisingCamera=!!world.advertising&&!indoorRoom()&&p.z>119&&advertisingCameraRadius(p.x,p.z,c.alpha,c.beta,20)<20,terraceCamera=!indoorRoom()&&((!!world.caseysTerrace&&Math.abs(p.x-terraceBounds.x)<terraceBounds.halfW+.5&&Math.abs(p.z-terraceBounds.z)<terraceBounds.halfD+.5)||(!!meetGreets&&Math.abs(p.x-meetGazebo.x)<meetGazebo.halfW+.5&&Math.abs(p.z-meetGazebo.z)<meetGazebo.halfD+.5)),covered=!indoorRoom()&&(terraceCamera||westernCamera||passageCamera||forecourtCamera||villageCamera||gardenCamera||arcade||arrivalCamera||railwayCamera||advertisingCamera);
    if(landscapeBoom&&(covered||indoorRoom())){c.lowerRadiusLimit=landscapeBoom.lower;if(landscapeBoom.upper!==undefined)c.upperRadiusLimit=landscapeBoom.upper;c.radius=landscapeBoom.desired;landscapeBoom=null;}
    if(world.jungleDock?.inside){
      const room=world.jungleDock;
      if(Math.abs(c.radius-room.lastCameraRadius)>.08)room.desiredRadius=Math.max(.8,Math.min(12,c.radius));
      const upper=jungleDockCameraRadius(p.x,p.z,c.alpha,c.beta,12);c.upperRadiusLimit=upper;c.lowerRadiusLimit=Math.min(1.2,upper);c.lowerBetaLimit=.68;c.upperBetaLimit=1.58;c.radius=Math.min(room.desiredRadius,upper);room.lastCameraRadius=c.radius;
    }else if(world.pirates?.inside){
      const room=world.pirates,show=room.revealCamera;
      if(show){
        show.elapsed+=dt;const q=Math.min(1,show.elapsed/1.45),e=q*q*(3-2*q);c.radius=show.startRadius+(show.endRadius-show.startRadius)*e;c.target.set(show.targetX,1.82,show.targetZ);
      }else{
        if(Math.abs(c.radius-room.lastCameraRadius)>.08)room.desiredRadius=Math.max(.8,Math.min(10,c.radius));
        const upper=piratesCameraRadius(p.x,p.z,c.alpha,c.beta,10);c.upperRadiusLimit=upper;c.lowerRadiusLimit=Math.min(1.2,upper);c.lowerBetaLimit=.85;c.upperBetaLimit=1.50;c.radius=Math.min(room.desiredRadius,upper);room.lastCameraRadius=c.radius;
      }
    }else if(indoorRoom()){
      const tour=world.castleTour,castleInside=!!tour?.active;
      const l=castleInside?tour[tour.active]:world.emporium?.inside?world.emporium:world.storybook?.inside?world.storybook:world.caseys?.inside?world.caseys:world.lobby;
      const roomCamera=castleInside?castleRoomCamera(tour):world.emporium?.inside?emporiumCameraRadius:world.storybook?.inside?storyCameraRadius:world.caseys?.inside?caseysCameraRadius:indoorCameraRadius;
      const max=castleInside?8:world.emporium?.inside?7.2:4.6;
      if(Math.abs(c.radius-l.lastCameraRadius)>.08)l.desiredRadius=Math.max(1.2,Math.min(max,c.radius));
      c.upperRadiusLimit=roomCamera(p.x,p.z,c.alpha,max);c.lowerRadiusLimit=Math.min(1.2,c.upperRadiusLimit);c.lowerBetaLimit=castleInside ? .86 : world.emporium?.inside ? .72 : 1.12;c.upperBetaLimit=1.78;
      c.radius=Math.min(l.desiredRadius,c.upperRadiusLimit);l.lastCameraRadius=c.radius;
    }else if(covered){
      if(!coveredCamera)coveredCamera={radius:c.radius,beta:c.beta,lower:c.lowerRadiusLimit,upper:c.upperRadiusLimit,lowerBeta:c.lowerBetaLimit};
      if(advertisingCamera){
        const desired=coveredCamera.advertisingDesired??coveredCamera.radius;
        if(coveredCamera.advertisingLast!==undefined&&Math.abs(c.radius-coveredCamera.advertisingLast)>.08)coveredCamera.advertisingDesired=Math.max(.12,Math.min(20,c.radius));
        const upper=advertisingCameraRadius(p.x,p.z,c.alpha,c.beta,20);
        c.lowerRadiusLimit=Math.min(coveredCamera.lower,upper);c.upperRadiusLimit=upper;c.radius=Math.min(coveredCamera.advertisingDesired??desired,upper);coveredCamera.advertisingLast=c.radius;
      }else if(terraceCamera){
        if(coveredCamera.terraceDesired===undefined)coveredCamera.terraceDesired=Math.min(4.65,coveredCamera.radius);
        else if(coveredCamera.terraceLast!==undefined&&Math.abs(c.radius-coveredCamera.terraceLast)>.08)coveredCamera.terraceDesired=Math.max(1.4,Math.min(4.65,c.radius));
        c.lowerBetaLimit=1.20;c.beta=Math.max(1.20,c.beta);const upper=world.arcades?arcadeEdgeCameraRadius(p.x,p.z,c.alpha,c.beta,4.65,c.inertialAlphaOffset,c.inertialBetaOffset):4.65;c.lowerRadiusLimit=Math.min(1.4,upper);c.upperRadiusLimit=upper;c.radius=Math.min(coveredCamera.terraceDesired,upper);coveredCamera.terraceLast=c.radius;
      }else if(westernCamera){
        const upper=westPathCameraRadius(p.x,p.z,c.alpha,c.beta,7);c.lowerRadiusLimit=Math.min(1.5,upper);c.upperRadiusLimit=upper;c.lowerBetaLimit=.90;c.radius=Math.min(coveredCamera.radius,upper);
      }else if(passageCamera){
        const hallNow=p.z<=castleHall.startZ&&p.z>=castleHall.endZ;
        const maxPassage=hallNow?7:4.4;
        if(coveredCamera.passageDesired===undefined||coveredCamera.hallNow!==hallNow)coveredCamera.passageDesired=Math.min(maxPassage,coveredCamera.radius);
        else if(coveredCamera.passageLast!==undefined&&Math.abs(c.radius-coveredCamera.passageLast)>.08)coveredCamera.passageDesired=Math.max(1,Math.min(maxPassage,c.radius));
        coveredCamera.hallNow=hallNow;
        const upper=castlePassageCameraRadius(p.x,p.z,c.alpha,c.beta,maxPassage);
        c.lowerRadiusLimit=Math.min(1.1,upper);c.upperRadiusLimit=upper;c.lowerBetaLimit=1.2;c.beta=Math.max(c.beta,1.2);c.radius=Math.min(coveredCamera.passageDesired,upper);coveredCamera.passageLast=c.radius;
      }else if(railwayCamera){
        if(coveredCamera.railwayDesired===undefined)coveredCamera.railwayDesired=Math.min(9.5,coveredCamera.radius);
        else if(Math.abs(c.radius-coveredCamera.railwayLast)>.08)coveredCamera.railwayDesired=Math.max(1.1,Math.min(11,c.radius));
        const rail=activeWalkableRailroad();
        let upper=railroadCameraRadius(p.x,p.z,c.alpha,c.beta,11,rail,c.target.y);
        if(rail==="main-street"&&arrivalCamera)upper=Math.min(upper,arrivalCameraRadius(p.x,p.z,c.alpha,c.beta,11,c.target.y));
        if(rail==="fantasyland")upper=Math.min(upper,fantasylandCameraRadius(p.x,p.z,c.alpha,c.beta,11));
        c.lowerRadiusLimit=Math.min(1.1,upper);c.upperRadiusLimit=upper;c.lowerBetaLimit=.78;c.radius=Math.min(coveredCamera.railwayDesired,upper);coveredCamera.railwayLast=c.radius;
      }else if(forecourtCamera){
        if(coveredCamera.forecourtDesired===undefined)coveredCamera.forecourtDesired=Math.min(10,coveredCamera.radius);
        else if(coveredCamera.forecourtLast!==undefined&&Math.abs(c.radius-coveredCamera.forecourtLast)>.08)coveredCamera.forecourtDesired=Math.max(.9,Math.min(10,c.radius));
        const upper=Math.min(fantasylandCameraRadius(p.x,p.z,c.alpha,c.beta,10),world.fantasylandRoom?.railroadStation?railroadCameraRadius(p.x,p.z,c.alpha,c.beta,10,"fantasyland",c.target.y):10);
        c.lowerRadiusLimit=Math.min(1.1,upper);c.upperRadiusLimit=upper;c.lowerBetaLimit=.85;c.radius=Math.min(coveredCamera.forecourtDesired,upper);coveredCamera.forecourtLast=c.radius;
      }else if(villageCamera){
        if(coveredCamera.villageDesired===undefined)coveredCamera.villageDesired=Math.min(9,coveredCamera.radius);
        else if(coveredCamera.villageLast!==undefined&&Math.abs(c.radius-coveredCamera.villageLast)>.08)coveredCamera.villageDesired=Math.max(3.3,Math.min(9,c.radius));
        const upper=villageCameraRadius(p.x,p.z,c.alpha,c.beta,9);
        c.lowerRadiusLimit=3.3;c.upperRadiusLimit=upper;c.lowerBetaLimit=.78;c.radius=Math.max(3.3,Math.min(coveredCamera.villageDesired,upper));coveredCamera.villageLast=c.radius;
      }else if(gardenCamera){
        if(coveredCamera.gardenDesired===undefined)coveredCamera.gardenDesired=Math.min(8.5,coveredCamera.radius);
        else if(coveredCamera.gardenLast!==undefined&&Math.abs(c.radius-coveredCamera.gardenLast)>.08)coveredCamera.gardenDesired=Math.max(4.25,Math.min(8.5,c.radius));
        const upper=gardenCameraRadius(p.x,p.z,c.alpha,c.beta,8.5,(x,z)=>atBoundary(x,z)||gardenFootprints.some(b=>boxBlocks(b,x,z,.08))||gardenFixtures.some(b=>circleBlocks(b,x,z,.08)));
        c.lowerRadiusLimit=4.25;c.upperRadiusLimit=upper;c.lowerBetaLimit=.85;c.radius=Math.max(4.25,Math.min(coveredCamera.gardenDesired,upper));c.beta=Math.min(c.beta,1.31);coveredCamera.gardenLast=c.radius;
      }else if(arrivalCamera){
        // One height-aware boom across both real open structures and the
        // wider plaza: never snap to a fake near-first-person view just
        // because the camera crosses either facade plane.
        if(coveredCamera.arrivalDesired===undefined)coveredCamera.arrivalDesired=Math.min(13,coveredCamera.radius);
        else if(coveredCamera.arrivalLast!==undefined&&Math.abs(c.radius-coveredCamera.arrivalLast)>.075){coveredCamera.arrivalDesired=Math.max(1.0,Math.min(16,c.radius));coveredCamera.radius=Math.max(coveredCamera.lower,Math.min(coveredCamera.upper,coveredCamera.arrivalDesired));}
        const profile=arrivalCameraProfile(p.z);c.lowerBetaLimit=profile.lowerBeta;c.beta=Math.max(c.beta,profile.lowerBeta);c.target.y+=profile.lift;
        const upper=arrivalCameraRadius(p.x,p.z,c.alpha,c.beta,16,c.target.y,(x,y,z,pad)=>y<1.78+pad&&admissionLanes.some((lane,i)=>gateLeafBlocks(lane,x,z,world.admission.gates[i].rotation.y,pad)));
        const framed=arrivalCameraFramingLimit(p.z,c.alpha,c.beta);
        const nextRadius=easeArrivalBoom(c.radius,Math.min(coveredCamera.arrivalDesired,upper,framed),dt);
        c.lowerRadiusLimit=Math.min(2.4,upper,nextRadius);c.upperRadiusLimit=upper;
        c.radius=nextRadius;coveredCamera.arrivalLast=c.radius;
      }else if(arcade){coveredCamera.gardenLast=undefined;
        // Limit camera boom by the distance to the arcade side walls so
        // a swipe can turn the view without moving the player.
        if(coveredCamera.arcadeDesired===undefined)coveredCamera.arcadeDesired=Math.min(4.6,coveredCamera.radius);
        else if(Math.abs(c.radius-coveredCamera.arcadeLast)>.08)coveredCamera.arcadeDesired=Math.max(.45,Math.min(4.6,c.radius));
        const upper=Math.min(arcadeCameraRadius(p.x,p.z,c.alpha,4.6),arcadeCameraRadius(p.x,p.z,c.alpha+c.inertialAlphaOffset,4.6),arcadeCameraRadius(p.x,p.z,c.alpha-c.inertialAlphaOffset,4.6),arcadeEdgeCameraRadius(p.x,p.z,c.alpha,Math.max(c.beta,1.28),4.6,c.inertialAlphaOffset,c.inertialBetaOffset));
        c.lowerRadiusLimit=Math.min(1.2,upper);c.upperRadiusLimit=upper;c.lowerBetaLimit=1.28;c.radius=Math.min(coveredCamera.arcadeDesired,upper);c.beta=Math.max(c.beta,1.28);coveredCamera.arcadeLast=c.radius;
      }else{
        coveredCamera.gardenLast=undefined;
        c.lowerRadiusLimit=2.8;c.upperRadiusLimit=4.25;c.lowerBetaLimit=1.28;c.radius=Math.min(c.radius,4.25);c.beta=Math.max(c.beta,1.28);
      }
    }else if(coveredCamera){
      c.lowerRadiusLimit=coveredCamera.lower;c.upperRadiusLimit=coveredCamera.upper;c.lowerBetaLimit=coveredCamera.lowerBeta;c.radius=coveredCamera.radius;c.beta=coveredCamera.beta;coveredCamera=null;
    }
    if(!indoorRoom()&&!covered&&!interaction){
      const baseUpper=landscapeBoom?.upper??c.upperRadiusLimit,available=Math.min(baseUpper||20,20);
      if(landscapeBoom&&Math.abs(c.radius-landscapeBoom.last)>.08)landscapeBoom.desired=Math.min(available,c.radius);
      const desired=landscapeBoom?.desired??c.radius,landscapeLimit=landscapeCameraRadius(p.x,p.z,c.alpha,c.beta,Math.min(desired,available),{village:!!world.village,rear:!!fantasylandStreaming?.loaded,east:!!world.smallWorldRoom?.root});
      const edgeUpper=world.arcades?arcadeEdgeCameraRadius(p.x,p.z,c.alpha,c.beta,available,c.inertialAlphaOffset,c.inertialBetaOffset):available;
      const approachLimit=world.castlePlaza?castleFutureApproachCameraRadius(p.x,p.z,c.alpha,c.beta,landscapeLimit):landscapeLimit;
      const shuttleLimit=p.z>86&&p.x>8?shuttleCameraRadius(p.x,p.z,c.alpha,c.beta,Math.min(desired,available),{coach:!!shuttleCoach,station:!!world.scene.getTransformNodeByName("magical-shuttle-arrival-station"),targetY:c.target.y}):available;const newsLimit=p.z>112?parkNewsBoardCameraRadius(p.x,p.z,c.alpha,c.beta,Math.min(desired,available),c.target.y):available;const edgeLimited=edgeUpper<available-.04,limit=Math.min(approachLimit,edgeUpper,shuttleLimit,newsLimit);
      if(limit<desired-.04||edgeLimited){
        landscapeBoom={desired,last:limit,lower:landscapeBoom?.lower??c.lowerRadiusLimit,upper:baseUpper};
        c.lowerRadiusLimit=Math.min(landscapeBoom.lower,limit);c.upperRadiusLimit=edgeLimited?edgeUpper:baseUpper;c.radius=limit;
      }else if(landscapeBoom){c.radius=desired;c.lowerRadiusLimit=landscapeBoom.lower;c.upperRadiusLimit=landscapeBoom.upper;landscapeBoom=null;}
    }else if(landscapeBoom){c.lowerRadiusLimit=landscapeBoom.lower;if(landscapeBoom.upper!==undefined)c.upperRadiusLimit=landscapeBoom.upper;landscapeBoom=null;}
    // The 43-unit Paris silhouette needs the option to look upwards. Give
    // the aligned Main Street vista a gentle one-time framing assist while
    // keeping the player's horizontal target and subsequent drag control.
    const vista=!!world.parisCastle&&!indoorRoom()&&!covered&&!seated&&p.z<-12&&p.z>-65&&Math.abs(p.x)<11&&Math.sin(c.alpha)>.65;
    if(!indoorRoom()){
      c.upperBetaLimit=world.parisCastle&&!covered&&p.z<-10?1.72:1.48;
      if(vista&&!castleVistaActive)c.beta=Math.max(c.beta,1.50);
      c.beta=Math.min(c.beta,c.upperBetaLimit);
    }
    const desiredLift=vista?Math.min(3.1,c.radius*.215):0;
    castleVistaLift=indoorRoom()||covered?0:castleVistaLift+(desiredLift-castleVistaLift)*Math.min(1,dt*3.6);
    c.target.y+=castleVistaLift;castleVistaActive=vista;
  }
  if(!indoorRoom()&&Math.hypot(p.x,p.z-(world.mainStreet?street.castleZ+12:18))<12){discover("castle","Sleeping Beauty Castle");}
  if(!indoorRoom()&&Math.hypot(p.x-(world.mainStreet?11:-17),p.z-(world.mainStreet?7:11))<10){discover("emporium","Main Street Emporium");}
  if(prefs.fps&&(fpsTime+=dt)>.5){fpsTime=0;fpsLabel.textContent=Math.round(engine.getFps())+" FPS";}
  const mapNow=performance.now();
  if(mapNow-lastMapPaint>=100){
    lastMapPaint=mapNow;
    if(!interaction&&prefs.map&&miniMapExpanded&&!shopInside&&ui.panel.classList.contains("hidden")){
      const caption=document.querySelector(".mini-map-heading"),zone=mapZoneName(world);
      if(caption&&caption.textContent!==zone)caption.textContent=zone;
      drawZoneMap(document.getElementById("mini-map-canvas"),1,true);
    }
    const fullMap=document.getElementById("zone-map-canvas");
    if(fullMap&&!ui.panel.classList.contains("hidden"))drawZoneMap(fullMap,state.mapZoom,false);
  }
  const fountainJet=world.scene.getMeshByName("fountain-jet");if(fountainJet)fountainJet.position.y=3.65+Math.sin(performance.now()*.003)*.16;
  const fountainTop=world.scene.getMeshByName("fountain-top");if(fountainTop)fountainTop.position.y=4.45+Math.sin(performance.now()*.003)*.08;
  const railStation=canMove?railroadStationNear():null;railroadButton?.classList.toggle("hidden",!railStation);
  if(railStation&&railroadButton){const label="TALK TO CONDUCTOR"+(window.matchMedia?.("(pointer: coarse)")?.matches?"":" · E");if(railroadButton.textContent!==label)railroadButton.textContent=label;}
  const seat=canMove&&(seated||nearbySeat());
  benchButton.classList.toggle("hidden",!seat);
  const terraceAction=el("caseys-terrace-challenge");
  if(terraceAction){
    terraceAction.classList.toggle("hidden",!((caseysAutoWalk&&!interaction)||(canMove&&seated?.bench?.terrace&&world.caseysTerrace)));
    const label=caseysAutoWalk?"CANCEL WALK TO TERRACE":"HOT DOG CHALLENGE · 100 COINS";
    if(terraceAction.textContent!==label)terraceAction.textContent=label;
  }
  const benchLabel=seated?"STAND UP · E":seat?.bench?.terrace?"SIT AT TABLE · E":"SIT ON BENCH · E";
  if(benchButton.textContent!==benchLabel)benchButton.textContent=benchLabel;
  const nearNews=canMove&&!indoorRoom()&&!seated&&parkNewsBoardInRange(p);
   const nearServices=!indoorRoom()&&!seated&&atServiceHatch(p)&&ui.panel.classList.contains("hidden");
   guestServicesButton.classList.toggle("hidden",!nearServices);
  if(world.parkGuides){
    if(canMove&&world.pendingParkGuides?.length){
      const i=world.pendingParkGuides.findIndex(g=>guideInCurrentRoom(g)&&(!g.inside||state.gateOpened)&&Math.hypot(p.x-g.x,p.z-g.z)<28);
      if(i>=0){
        const placement=world.pendingParkGuides.splice(i,1)[0];
        const createGuide=()=>buildParkGuides(world.scene,(sc,node,look)=>createExplorer(sc,node,look,true,studio),talkToParkGuide,
          {withHotelLobby:!!world.lobby,placements:[placement],castModels:castModelsEnabled,cartoonLive:!!studio,onCastReady:(g,meshes)=>{
            if(g.emporium)for(const l of world.scene.lights.filter(l=>["emporium-warm-cabinet","emporium-blue-window","emporium-candle-counter"].includes(l.name)))l.includedOnlyMeshes=[...new Set([...l.includedOnlyMeshes,...meshes])];
          }});
        const built=placement.sirMickeys?buildTrackedSirMickeysGuide(world.scene,createGuide):compactWorldGraphics()&&!castModelsEnabled?buildZoneTrackedGuide(world.scene,placement,createGuide):createGuide();
        world.parkGuides.push(...built);
        if(placement.emporium)for(const l of world.scene.lights.filter(l=>["emporium-warm-cabinet","emporium-blue-window","emporium-candle-counter"].includes(l.name)))l.includedOnlyMeshes=[...new Set([...l.includedOnlyMeshes,...built.flatMap(g=>g.meshes)])];
      }
    }
    updateParkGuides(world.parkGuides,p,dt,{gateOpened:state.gateOpened,reduceMotion:prefs.motion,talking:interaction?.guide?.id,inLobby:!!world.lobby?.inside,inCaseys:!!world.caseys?.inside,inStorybook:!!world.storybook?.inside,inEmporium:!!world.emporium?.inside,inBoutique:!!world.boutique?.inside,inDisneyCo:!!world.disneyCo?.inside,inCandy:!!world.candy?.inside,inMotors:!!world.motors?.inside,inImports:!!world.imports?.inside,inSirMickeys:!!world.sirMickeys?.inside});
  }
  // Keep the existing guide visibility and activation radii. Only retire
  // already invisible mobile actors well outside both radii or in closed rooms.
  if(world.approach?.staged&&world.parkGuides?.length&&!interaction&&!admissionScan){
    releaseZoneTrackedGuides(world.scene,world.parkGuides,world.pendingParkGuides,g=>
     !g.root.isEnabled()&&(!guideInCurrentRoom(g)||Math.hypot(p.x-g.x,p.z-g.z)>60));
  }
  const nearbyGuide=canMove&&!seated&&!seat?nearbyParkGuide():null;
  parkGuideButton.classList.toggle("hidden",!nearbyGuide);
  if(nearbyGuide){
    const label="TALK TO "+nearbyGuide.name.toUpperCase()+(window.matchMedia?.("(pointer:coarse)")?.matches?"":" · E");
    if(parkGuideButton.textContent!==label)parkGuideButton.textContent=label;
  }
  readNewsButton.classList.toggle("hidden",!nearNews);
  const shops=outdoorShopPoints(!!world.mainStreet);
  const nearby=shops.find(shop=>Math.hypot(p.x-shop.x,p.z-(shop.z+(world.mainStreet?0:8)))<(world.mainStreet?3.2:9));
  state.nearStore=nearby&&!seated&&!indoorRoom()?nearby.id:null;visitShopButton.classList.toggle("hidden",!state.nearStore);if(nearby)visitShopButton.innerHTML="VISIT "+nearby.name.toUpperCase()+" <span>✦</span>";
  const actualSpeed=caseysDoorTransfer?0:Math.hypot(p.x-startX,p.z-startZ)/Math.max(.001,dt);
  const parts=world.avatarParts;
  if(parts.updatePose)parts.updatePose(dt,seated?0:actualSpeed,!seated&&(state.running||keys.has("shift")),p.y>floor+.04,turn,seated?.bench.height??null);
  else {
    parts.phase=(parts.phase||0)+actualSpeed*dt*1.5;
    const step=Math.sin(parts.phase)*Math.min(.55,actualSpeed*.07);
    parts.legPivots.forEach((leg,i)=>leg.rotation.x=i?step:-step);
    parts.armPivots.forEach((arm,i)=>arm.rotation.x=i?-step:step);
  }
  updateInteraction(dt);
  updateCaseysEating(dt);
  updateCaseysChallenge(dt);
  renderAdmissionScan();
  meetGreets?.update(dt);
  syncWorldSocial(dt);
  updateWorldMagic();
  updateEntranceMusic(audioDt);
  // Compact ride preparation is covered by an opaque black loading panel.
  // Keep all DOM, multiplayer, controls and audio updates running, but avoid
  // rasterising the full outdoor scene behind the covered preparatory phase.
  const coveredRidePreparation=!!snowWhiteSession?.prepareAbort&&snowWhiteSession.phase==="starting"&&!castleLoading.classList.contains("hidden")&&el("game-shell").classList.contains("zone-loading")&&(safeGraphics()||!!window.matchMedia?.("(pointer: coarse)")?.matches||engine.getCaps().maxTextureSize<2048);
  // Leave time for the browser to deliver network responses and input
  // between expensive draws, even before a social panel has opened. Only
  // rendering is paced: movement, room sync and audio continue above.
  const socialOpen=!!socialUI?.isOpen(),renderStart=performance.now();
  if(!coveredRidePreparation&&!document.hidden&&!graphicsContextLost&&renderStart>=nextWorldRenderAt){
    world.scene.render();
    shopGreeting.update(world,canMove);
    const finished=performance.now(),cost=finished-renderStart;
    // Normal GPU-rendered gameplay retains its usual cadence. Under
    // software rendering or heavy load, yield a bounded duty-cycle gap.
    const gap=socialOpen?Math.max(65,Math.min(1200,cost)):cost>80?Math.min(1000,cost*.75):0;
    nextWorldRenderAt=finished+gap;
  }
});
engine.onContextLostObservable?.add(()=>{disposeMagicalShuttle("context-lost");magicDirector?.dispose();magicDirector=null;railroadJourney?.cancel();hiddenMickey?.close({restoreFocus:false});graphicsRecovered=true;graphicsContextLost=true;multiplayer?.update({visible:false});if(el("loading")?.dataset.phase==="entry")hideEntryLoading();graphicsContextLossEpoch++;try{sessionStorage.setItem("vk-webgl-recovered","1");}catch(_){}releaseAllControls();});
engine.onContextRestoredObservable?.add(()=>{graphicsRecovered=true;graphicsContextLost=false;world.scene.metadata={...(world.scene.metadata||{}),vkLowMemory:true};if(BABYLON.MaterialFlags)BABYLON.MaterialFlags.BumpTextureEnabled=false;setResolution();world.scene.shadowsEnabled=false;world.scene.markAllMaterialsAsDirty?.(BABYLON.Material.AllDirtyFlag);showToast("Graphics recovered in compatibility mode.");});
// Keyboard-only mobile layout resizes can fire repeatedly throughout the
// animation. Keep the existing framebuffer until editing ends, but apply
// width/orientation changes normally. The HUD still follows the viewport.
let parkResizeWidth=window.innerWidth,parkResizeDeferred=false,parkResizeTimer=0;
function resizeParkSurface(){clearTimeout(parkResizeTimer);parkResizeTimer=0;parkResizeDeferred=false;parkResizeWidth=window.innerWidth;setResolution();engine.resize();previewEngine?.resize();}
function settleChatParkResize(){
 if(!parkResizeDeferred)return;
 clearTimeout(parkResizeTimer);parkResizeTimer=setTimeout(()=>{parkResizeTimer=0;if(parkResizeDeferred&&!socialUI?.isMobileComposerFocused?.())resizeParkSurface();},200);
}
window.addEventListener("resize",()=>{
 if(Math.abs(window.innerWidth-parkResizeWidth)<2&&socialUI?.isMobileComposerFocused?.()){parkResizeDeferred=true;return;}
 resizeParkSurface();
});
if(!preparedEntry)hideEntryLoading();
// Never strand a guest behind the entry panel if first-frame initialization
// itself fails. Boot errors are handled by launch.js; account errors by RPC.
const clearFailedEntry=()=>{if(el("loading")?.dataset.phase==="entry")hideEntryLoading();};
window.addEventListener("error",clearFailedEntry);
window.addEventListener("unhandledrejection",clearFailedEntry);

