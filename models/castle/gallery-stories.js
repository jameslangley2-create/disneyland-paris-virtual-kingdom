// Original short retellings of the traditional Sleeping Beauty tale, placed
// at the four sculpted reading lecterns; no quoted film or attraction script.
import {castleGalleryRoom,galleryLecterns} from './interior-layout.js?v=1';
const chapters=[
 {x:14,z:6.8,title:'The Royal Celebration',number:1,text:'A king and queen welcomed a much-loved daughter. The court gathered to celebrate her birth, bringing gifts and wishes for her future. But an uninvited fairy arrived with a terrible prophecy.',motif:'A crown and a rose'},
 {x:14,z:-3.3,title:'The Enchanted Spindle',number:2,text:'The princess grew up sheltered from spinning wheels. One day, she discovered a spindle in a secluded tower. The prophecy took hold, and she fell into an enchanted sleep.',motif:'The spell'},
 {x:-14,z:-3.3,title:'The Sleeping Kingdom',number:3,text:'Sleep spread throughout the castle. Over the years a thick forest of briars and roses rose around its walls, concealing the kingdom from the outside world.',motif:'The woodland'},
 {x:-14,z:6.8,title:'The Awakening',number:4,text:'When the enchantment finally ended, the princess and her court awoke. The castle filled with music and celebration once more. The enchanted garden became a symbol of hope and renewal.',motif:'A new dawn'}
];
export const castleGalleryStories=chapters.map(chapter=>{
 const lectern=galleryLecterns.find(l=>Math.abs(l.x-chapter.x)<.01&&Math.abs(l.z-chapter.z)<.01);
 return {...chapter,x:castleGalleryRoom.x+(lectern?.x??chapter.x),z:castleGalleryRoom.z+(lectern?.z??chapter.z)};
});
export function nearbyCastleStory(x,z){
 return castleGalleryStories.map(chapter=>({...chapter,distance:Math.hypot(x-chapter.x,z-chapter.z)})).filter(chapter=>chapter.distance<2.5).sort((a,b)=>a.distance-b.distance)[0]??null;
}
