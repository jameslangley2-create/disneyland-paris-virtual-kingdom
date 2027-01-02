// New framing-based photography rules, inspired by the original VMK timed
// appearance mechanic. This is a balanced reconstruction, not a claim to
// reproduce the undisclosed original numeric scoring.
export const PHOTO_FRAME_ASPECT=1.6;
export const PHOTO_FRAME_WIDTH={mobile:150,desktop:176};
export const PHOTO_MIN_READY=.17,PHOTO_MAX_READY=.91;
const clamp01=v=>Math.min(1,Math.max(0,Number(v)||0));
export function cameraTiming(phase){
 // Early emerging and retreating subjects are deliberately less valuable.
 // Once fully emerged there is a brief finest window, then a gradual decline.
 if(!Number.isFinite(phase)||phase<PHOTO_MIN_READY||phase>PHOTO_MAX_READY)return 0;
 if(phase<.28)return .65+(phase-.17)/.11*.35;
 if(phase<=.58)return 1;
 return Math.max(.35,1-(phase-.58)/.33*.65);
}
export function gradePhoto({value,phase,quality,coverage,visibility=1}){
 if(![value,phase,quality,coverage,visibility].every(Number.isFinite)||value<=0)return {rating:"Missed",points:0,quality:0,reason:"No animal in frame"};
 const timing=cameraTiming(phase),framing=clamp01(quality),fullness=clamp01(coverage),visible=clamp01(visibility);
 if(timing===0)return {rating:"Missed",points:0,quality:0,reason:"Too early or too late"};
 if(fullness<.30||framing<.24)return {rating:"Missed",points:0,quality:0,reason:"Animal outside frame"};
 if(visible<.36)return {rating:"Missed",points:0,quality:0,reason:"Animal obscured"};
 const result=clamp01(.78*framing+.22*timing);
 // Partial/occluded subjects cannot earn a top rating solely on timing.
 const rated=Math.min(result,fullness<.76?.73:fullness<.90?.86:1,visible<.72?.72:visible<.89?.87:1);
 const rating=rated>=.94&&fullness>=.97&&visible>=.90?"Flawless":rated>=.80?"Awesome":rated>=.56?"Good":"Partial";
 return {rating,points:Math.max(1,Math.round(value*rated)),quality:rated,timing,framing,coverage:fullness,visibility:visible};
}
