// Render-only near-camera occlusion correction; never changes racer state,
// collision, positions, rank or network visibility. Ahead racers remain solid.
export function cameraOccluderOpacity({isLocal=false,relativeS=0,lateralDelta=0,compact=false,tall=false}={}){
 if(isLocal||!Number.isFinite(relativeS)||!Number.isFinite(lateralDelta))return 1;
 const behind=-relativeS,lim=(compact?7.7:7.2)+(tall?.45:0),side=Math.abs(lateralDelta);
 if(behind<1.55||behind>lim||side>2.25)return 1;
 const along=Math.max(0,Math.min(1,(behind-1.55)/.85,(lim-behind)/.65)),across=Math.max(0,Math.min(1,(2.25-side)/.8));
 return 1-.88*along*across;
}
