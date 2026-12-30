import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {advertisingBoard,piratesAdvertisingBoard,advertisingPlacements,advertisingBlocks,advertisingCameraRadius,advertisingCampaigns,activeAdvertisingCampaign} from "../models/esplanade/advertising.js";
import {worldPoint} from "../park-collision.js";
import {atBoundary} from "../perimeter.js";
assert.equal(advertisingPlacements.length,2);
assert.deepEqual([advertisingBoard.x,advertisingBoard.z],[27.3,147]);
assert.deepEqual([piratesAdvertisingBoard.x,piratesAdvertisingBoard.z],[-27.3,147]);
assert.equal(activeAdvertisingCampaign.id,"fireworks-champion-hat");
assert(advertisingBoard.x-advertisingBoard.halfW>15.5,"fireworks independent of welcome panel");
assert(piratesAdvertisingBoard.x+piratesAdvertisingBoard.halfW< -15.5,"pirates independent of welcome panel");
for(const {placement:board,campaign} of advertisingPlacements){
  const minZ=board.z-board.halfD;
  assert(minZ>141.75&&minZ>143.5,"entire display is outside both walking boundary and fence");
  for(let u=-board.halfW;u<=board.halfW;u+=.25)for(let v=-board.halfD;v<=board.halfD;v+=.25){
    const {x,z}=worldPoint(board,u,v);assert(atBoundary(x,z,true),"all display footprint is beyond playable land");
    assert(advertisingBlocks(x,z),"entire physical footprint blocks walking");
  }
  assert(Math.hypot(board.x-27,board.z-113)>25,"independent from News Board");
  assert(Math.hypot(board.x+27,board.z-113)>25,"independent from Guest Services");
  assert(Math.hypot(board.x-27,board.z-91)>40,"independent from pin cart");
  assert.equal(advertisingCameraRadius(board.x,139,-Math.PI/2,1.35,20),20,"looking towards park untouched");
  const limited=advertisingCameraRadius(board.x,141,Math.PI/2,1.35,20);
  assert(limited>2&&limited<4,"rear view shortened before each billboard");
  assert.equal(campaign.pixelWidth,1672);assert.equal(campaign.pixelHeight,941);
}
for(let x=-39;x<=39;x+=.5)for(let z=85;z<=141.75;z+=.5)assert(!advertisingBlocks(x,z),"no playable path changes");
assert.equal(advertisingCameraRadius(0,123,Math.PI/2,1.35,20),20,"default spawn view untouched");
for(let x=-38;x<=38;x+=1)for(let z=125;z<=141.75;z+=1)for(let a=0;a<360;a+=10){
  const alpha=a*Math.PI/180,beta=1.35,r=advertisingCameraRadius(x,z,alpha,beta,20);
  if(r<20){assert(r>0&&r<20);for(let t=0;t<=r;t+=.1)assert(!advertisingBlocks(x+t*Math.cos(alpha)*Math.sin(beta),z+t*Math.sin(alpha)*Math.sin(beta),.02),"camera boom stays in front of each billboard");}
}
const code=readFileSync(new URL("../game.js",import.meta.url),"utf8");
assert(code.includes("advertising=buildAdvertisingBoards(scene,shadows)"));
assert(code.includes("world.advertising&&advertisingBlocks(x,z)"));
assert(code.includes("advertisingCameraRadius(p.x,p.z,c.alpha,c.beta,20)"));
const poster=readFileSync(new URL("../models/esplanade/ads/pirates-treasure-room.svg",import.meta.url),"utf8");
for(const label of ["PIRATES TREASURE ROOM","EARN YOUR DAILY CASTLE KEY","30,000+","FIREWORKS POINTS","FIND THE PORTAL BEYOND THE CASTLE"])assert(poster.includes(label),label);
assert.equal(advertisingCampaigns.piratesTreasure.ornament,"piratesChest");
console.log("PASS two exterior campaign boards, independent visibility/collision, all playable paths clear, two-sided camera constraints and exact campaign wording");
