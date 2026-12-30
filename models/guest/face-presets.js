// Canonical saved appearance IDs are deliberately additive. Existing
// guests retain oval/round/angular; the three new portraits are unique
// authored sculpts rather than whole-head scaling operations.
export const FACE_PRESET_IDS=Object.freeze(['oval','round','angular','heart','adventurer','charming']);
export const FACE_PRESET_LABELS=Object.freeze({oval:'Classic',round:'Soft',angular:'Heroic',heart:'Heart',adventurer:'Adventurer',charming:'Charming'});
export function normalizeFacePreset(value){return FACE_PRESET_IDS.includes(value)?value:'oval';}
const freeze=p=>Object.freeze(p);
// Each set carries a lower skull contour at y = -.34,-.30,-.25,-.20,
// -.13,-.06,.02, plus a continuous muzzle/cheek/nose expression recipe.
// Forehead, temples above .12 and ear attachments stay in the same rig.
export const FACE_PRESETS=Object.freeze({
 oval:freeze({jaw:freeze([.1,.19,.249,.279,.301,.323,.340]),chin:-.008,chinFront:.012,cheek:.016,cheekLift:.005,noseWidth:.057,noseLength:0,noseBridge:.040,noseTip:.065,ala:.021,mouthWidth:.131,mouthY:-.180,smile:.014,lip:.014,eyeWidth:.094,eyeOpen:1.03,eyeLift:.011,eyeCentre:.145,brow:.030,browArch:.020,browY:.124}),
 round:freeze({jaw:freeze([.10,.203,.264,.300,.322,.336,.346]),chin:.018,chinFront:-.008,cheek:.024,cheekLift:-.006,noseWidth:.070,noseLength:.009,noseBridge:.026,noseTip:.052,ala:.025,mouthWidth:.144,mouthY:-.172,smile:.025,lip:.016,eyeWidth:.098,eyeOpen:1.17,eyeLift:.002,eyeCentre:.151,brow:.025,browArch:.035,browY:.129}),
 angular:freeze({jaw:freeze([.10,.218,.278,.296,.308,.321,.339]),chin:-.025,chinFront:.031,cheek:.010,cheekLift:.021,noseWidth:.049,noseLength:-.011,noseBridge:.049,noseTip:.079,ala:.018,mouthWidth:.124,mouthY:-.189,smile:.007,lip:.011,eyeWidth:.093,eyeOpen:.94,eyeLift:.018,eyeCentre:.147,brow:.038,browArch:.009,browY:.123}),
 heart:freeze({jaw:freeze([.073,.151,.217,.25,.283,.319,.347]),chin:-.015,chinFront:.009,cheek:.027,cheekLift:.021,noseWidth:.048,noseLength:.013,noseBridge:.027,noseTip:.051,ala:.018,mouthWidth:.122,mouthY:-.175,smile:.019,lip:.019,eyeWidth:.100,eyeOpen:1.10,eyeLift:.016,eyeCentre:.153,brow:.028,browArch:.034,browY:.132}),
 adventurer:freeze({jaw:freeze([.118,.205,.254,.279,.309,.338,.347]),chin:-.002,chinFront:.019,cheek:.018,cheekLift:.012,noseWidth:.075,noseLength:-.005,noseBridge:.039,noseTip:.072,ala:.032,mouthWidth:.145,mouthY:-.183,smile:.017,lip:.015,eyeWidth:.083,eyeOpen:1.00,eyeLift:.006,eyeCentre:.154,brow:.041,browArch:.019,browY:.121}),
 charming:freeze({jaw:freeze([.086,.173,.237,.274,.297,.325,.340]),chin:.004,chinFront:.006,cheek:.021,cheekLift:.014,noseWidth:.055,noseLength:.009,noseBridge:.037,noseTip:.058,ala:.022,mouthWidth:.153,mouthY:-.169,smile:.032,lip:.017,eyeWidth:.102,eyeOpen:1.13,eyeLift:.012,eyeCentre:.143,brow:.029,browArch:.027,browY:.131})
});
export const facePreset=value=>FACE_PRESETS[normalizeFacePreset(value)];
