// Stable account IDs. Each portrait is an authored sculpt AND a separate
// eye, eyelid, eyebrow, nose, mouth and expression recipe. Legacy three
// identifiers are unchanged; all independent cosmetic colours remain.
export const FACE_PRESET_IDS=Object.freeze(['oval','round','angular','heart','adventurer','charming']);
export const FACE_PRESET_LABELS=Object.freeze({oval:'Classic',round:'Soft',angular:'Heroic',heart:'Heart',adventurer:'Adventurer',charming:'Charming'});
export function normalizeFacePreset(value){return FACE_PRESET_IDS.includes(value)?value:'oval';}
const F=p=>Object.freeze({...p,jaw:Object.freeze(p.jaw)});
export const FACE_PRESETS=Object.freeze({
 // Calm, balanced adult portrait, side-swept brow and reserved smile.
 oval:F({jaw:[.093,.179,.238,.268,.296,.321,.340],chin:-.008,chinFront:.018,cheek:.023,cheekLift:.014,cheekPlane:.013,jawDepth:.005,temple:-.003,
   noseWidth:.056,noseLength:0,noseBridge:.043,noseTip:.065,ala:.021,noseShape:'straight',mouthWidth:.126,mouthY:-.179,smile:.008,smileAsym:.003,lip:.014,upperLip:.98,lowerLip:1.07,cupid:.007,
   eyeWidth:.091,eyeOpen:.99,eyeLift:.010,eyeCentre:.145,eyeY:.045,eyeTop:.032,eyeBottom:.024,eyeCurve:.78,innerRound:.10,iris:.99,
   brow:.026,browArch:.018,browY:.131,browSlope:-.004,browInner:.001,browTail:.005,browAsym:.004,expression:'relaxed'}),
 // Full cheeks, button nose, rounder expressive eyes and symmetric grin.
 round:F({jaw:[.104,.202,.273,.304,.324,.339,.346],chin:.022,chinFront:-.004,cheek:.031,cheekLift:-.011,cheekPlane:.017,jawDepth:.013,temple:.001,
   noseWidth:.064,noseLength:.015,noseBridge:.025,noseTip:.049,ala:.023,noseShape:'button',mouthWidth:.139,mouthY:-.166,smile:.017,smileAsym:.002,lip:.018,upperLip:1.01,lowerLip:1.10,cupid:.006,
   eyeWidth:.096,eyeOpen:1.09,eyeLift:.001,eyeCentre:.153,eyeY:.053,eyeTop:.040,eyeBottom:.030,eyeCurve:.63,innerRound:.22,iris:1.04,
   brow:.021,browArch:.034,browY:.138,browSlope:-.015,browInner:.002,browTail:.006,browAsym:.001,expression:'cheerful'}),
 // Strong trapezoid jaw, cut cheek plane and straight bold eyebrows.
 angular:F({jaw:[.106,.217,.276,.296,.310,.325,.338],chin:-.024,chinFront:.031,cheek:.016,cheekLift:.028,cheekPlane:.025,jawDepth:.016,temple:-.009,
   noseWidth:.049,noseLength:-.014,noseBridge:.052,noseTip:.078,ala:.019,noseShape:'aquiline',mouthWidth:.120,mouthY:-.190,smile:.003,smileAsym:.003,lip:.012,upperLip:.88,lowerLip:1.02,cupid:.004,
   eyeWidth:.089,eyeOpen:.90,eyeLift:.015,eyeCentre:.137,eyeY:.041,eyeTop:.027,eyeBottom:.020,eyeCurve:.91,innerRound:.04,iris:.94,
   brow:.035,browArch:.014,browY:.121,browSlope:.008,browInner:-.006,browTail:.005,browAsym:.006,expression:'confident'}),
 // Broad cheekbones, delicate flared nose and upturned elegant lids.
 heart:F({jaw:[.071,.153,.211,.247,.281,.320,.348],chin:-.013,chinFront:.010,cheek:.030,cheekLift:.025,cheekPlane:.019,jawDepth:-.004,temple:.007,
   noseWidth:.048,noseLength:.014,noseBridge:.033,noseTip:.050,ala:.018,noseShape:'upturned',mouthWidth:.119,mouthY:-.171,smile:.011,smileAsym:.003,lip:.017,upperLip:.97,lowerLip:1.16,cupid:.010,
   eyeWidth:.104,eyeOpen:1.02,eyeLift:.021,eyeCentre:.154,eyeY:.049,eyeTop:.036,eyeBottom:.025,eyeCurve:.77,innerRound:.12,iris:.97,
   brow:.025,browArch:.033,browY:.140,browSlope:-.013,browInner:.004,browTail:.012,browAsym:.003,expression:'bright'}),
 // Longer oblong character with wider bridge/ala and deep-set hooded eyes.
 adventurer:F({jaw:[.103,.199,.263,.289,.307,.337,.346],chin:-.014,chinFront:.021,cheek:.024,cheekLift:.018,cheekPlane:.027,jawDepth:.008,temple:-.005,
   noseWidth:.076,noseLength:-.006,noseBridge:.044,noseTip:.068,ala:.031,noseShape:'broad',mouthWidth:.138,mouthY:-.181,smile:.006,smileAsym:.004,lip:.016,upperLip:.98,lowerLip:1.02,cupid:.005,
   eyeWidth:.082,eyeOpen:.96,eyeLift:-.002,eyeCentre:.163,eyeY:.038,eyeTop:.031,eyeBottom:.023,eyeCurve:.90,innerRound:.04,iris:.95,
   brow:.041,browArch:.020,browY:.121,browSlope:.006,browInner:-.004,browTail:.004,browAsym:.009,expression:'thoughtful'}),
 // Slender friendly portrait: warm asymmetric grin, cupid's bow and
 // relaxed crescent lids. More distinct than a re-scaled Classic head.
 charming:F({jaw:[.080,.162,.228,.265,.295,.324,.340],chin:.006,chinFront:.013,cheek:.026,cheekLift:.018,cheekPlane:.019,jawDepth:-.002,temple:.005,
   noseWidth:.053,noseLength:.007,noseBridge:.036,noseTip:.056,ala:.022,noseShape:'soft',mouthWidth:.140,mouthY:-.170,smile:.016,smileAsym:.005,lip:.017,upperLip:1.09,lowerLip:1.12,cupid:.008,
   eyeWidth:.098,eyeOpen:.99,eyeLift:.009,eyeCentre:.145,eyeY:.047,eyeTop:.035,eyeBottom:.027,eyeCurve:.68,innerRound:.15,iris:1.00,
   brow:.026,browArch:.025,browY:.137,browSlope:-.011,browInner:.005,browTail:.009,browAsym:.009,expression:'friendly'})
});
export const facePreset=value=>FACE_PRESETS[normalizeFacePreset(value)];

// Hidden legacy cosmetic modifiers remain in saved/peer appearance. A
// deliberate Face choice is an atomic new portrait, not a collection of
// independent facial controls. Skin, eye colour, hair, beard, body and every
// wardrobe slot remain independent. The Classic defaults match old fresh
// account defaults; retained legacy profiles are never normalised on load.
export const FACE_DETAIL_FIELDS=Object.freeze(['nose','eyeShape','eyeSize','brows','freckles','earrings']);
const complete=freckles=>Object.freeze({nose:'classic',eyeShape:'almond',eyeSize:'medium',brows:'natural',freckles,earrings:'none'});
export const FACE_DETAIL_PRESETS=Object.freeze({oval:complete('light'),round:complete('none'),angular:complete('none'),heart:complete('none'),adventurer:complete('light'),charming:complete('none')});
export function chooseCompleteFace(look,id){
  const face=normalizeFacePreset(id);
  return {...look,face,...FACE_DETAIL_PRESETS[face]};
}
