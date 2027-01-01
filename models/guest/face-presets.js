// Stable account IDs. Each portrait is an authored sculpt AND a separate
// eye, eyelid, eyebrow, nose, mouth and expression recipe. Legacy three
// identifiers are unchanged; all independent cosmetic colours remain.
export const FACE_PRESET_IDS=Object.freeze(['oval','round','angular','heart','adventurer','charming']);
export const FACE_PRESET_LABELS=Object.freeze({oval:'Classic',round:'Soft',angular:'Heroic',heart:'Heart',adventurer:'Adventurer',charming:'Charming'});
export function normalizeFacePreset(value){return FACE_PRESET_IDS.includes(value)?value:'oval';}
const F=p=>Object.freeze({...p,jaw:Object.freeze(p.jaw)});
export const FACE_PRESETS=Object.freeze({
 // Calm, balanced adult portrait, side-swept brow and reserved smile.
 oval:F({jaw:[.099,.187,.244,.275,.299,.323,.340],chin:-.010,chinFront:.017,cheek:.019,cheekLift:.010,cheekPlane:.007,jawDepth:.003,temple:-.003,
   noseWidth:.057,noseLength:0,noseBridge:.040,noseTip:.068,ala:.020,noseShape:'straight',mouthWidth:.130,mouthY:-.180,smile:.014,smileAsym:.007,lip:.013,upperLip:.94,lowerLip:1.05,cupid:.006,
   eyeWidth:.091,eyeOpen:.99,eyeLift:.010,eyeCentre:.145,eyeY:.045,eyeTop:.032,eyeBottom:.024,eyeCurve:.78,innerRound:.10,iris:.99,
   brow:.028,browArch:.020,browY:.131,browSlope:-.004,browInner:.001,browTail:.005,browAsym:.004,expression:'relaxed'}),
 // Full cheeks, button nose, rounder expressive eyes and symmetric grin.
 round:F({jaw:[.113,.211,.281,.314,.331,.342,.346],chin:.027,chinFront:-.010,cheek:.034,cheekLift:-.015,cheekPlane:.014,jawDepth:.015,temple:.001,
   noseWidth:.065,noseLength:.017,noseBridge:.020,noseTip:.047,ala:.023,noseShape:'button',mouthWidth:.145,mouthY:-.165,smile:.024,smileAsym:.001,lip:.018,upperLip:1.02,lowerLip:1.12,cupid:.005,
   eyeWidth:.096,eyeOpen:1.09,eyeLift:.001,eyeCentre:.153,eyeY:.053,eyeTop:.040,eyeBottom:.030,eyeCurve:.63,innerRound:.22,iris:1.04,
   brow:.021,browArch:.034,browY:.138,browSlope:-.015,browInner:.002,browTail:.006,browAsym:.001,expression:'cheerful'}),
 // Strong trapezoid jaw, cut cheek plane and straight bold eyebrows.
 angular:F({jaw:[.122,.238,.292,.302,.312,.325,.338],chin:-.033,chinFront:.039,cheek:.012,cheekLift:.031,cheekPlane:.022,jawDepth:.019,temple:-.010,
   noseWidth:.047,noseLength:-.017,noseBridge:.056,noseTip:.086,ala:.018,noseShape:'aquiline',mouthWidth:.119,mouthY:-.195,smile:.009,smileAsym:.010,lip:.011,upperLip:.82,lowerLip:.99,cupid:.003,
   eyeWidth:.089,eyeOpen:.90,eyeLift:.015,eyeCentre:.137,eyeY:.041,eyeTop:.027,eyeBottom:.020,eyeCurve:.91,innerRound:.04,iris:.94,
   brow:.038,browArch:.012,browY:.121,browSlope:.008,browInner:-.006,browTail:.005,browAsym:.006,expression:'confident'}),
 // Broad cheekbones, delicate flared nose and upturned elegant lids.
 heart:F({jaw:[.061,.144,.206,.245,.279,.320,.348],chin:-.017,chinFront:.006,cheek:.033,cheekLift:.026,cheekPlane:.014,jawDepth:-.007,temple:.008,
   noseWidth:.046,noseLength:.018,noseBridge:.029,noseTip:.048,ala:.017,noseShape:'upturned',mouthWidth:.120,mouthY:-.172,smile:.019,smileAsym:.004,lip:.017,upperLip:.93,lowerLip:1.20,cupid:.010,
   eyeWidth:.104,eyeOpen:1.02,eyeLift:.021,eyeCentre:.154,eyeY:.049,eyeTop:.036,eyeBottom:.025,eyeCurve:.77,innerRound:.12,iris:.97,
   brow:.025,browArch:.033,browY:.140,browSlope:-.013,browInner:.004,browTail:.012,browAsym:.003,expression:'bright'}),
 // Longer oblong character with wider bridge/ala and deep-set hooded eyes.
 adventurer:F({jaw:[.110,.208,.270,.294,.310,.340,.346],chin:-.017,chinFront:.023,cheek:.021,cheekLift:.017,cheekPlane:.026,jawDepth:.008,temple:-.005,
   noseWidth:.078,noseLength:-.006,noseBridge:.045,noseTip:.071,ala:.033,noseShape:'broad',mouthWidth:.145,mouthY:-.183,smile:.010,smileAsym:.011,lip:.016,upperLip:.96,lowerLip:1.00,cupid:.004,
   eyeWidth:.082,eyeOpen:.96,eyeLift:-.002,eyeCentre:.163,eyeY:.038,eyeTop:.031,eyeBottom:.023,eyeCurve:.90,innerRound:.04,iris:.95,
   brow:.041,browArch:.020,browY:.121,browSlope:.006,browInner:-.004,browTail:.004,browAsym:.009,expression:'thoughtful'}),
 // Slender friendly portrait: warm asymmetric grin, cupid's bow and
 // relaxed crescent lids. More distinct than a re-scaled Classic head.
 charming:F({jaw:[.081,.165,.232,.268,.296,.325,.340],chin:.004,chinFront:.012,cheek:.028,cheekLift:.019,cheekPlane:.015,jawDepth:-.003,temple:.005,
   noseWidth:.052,noseLength:.008,noseBridge:.034,noseTip:.056,ala:.023,noseShape:'soft',mouthWidth:.146,mouthY:-.170,smile:.026,smileAsym:.010,lip:.018,upperLip:1.14,lowerLip:1.15,cupid:.009,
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
