/** Geometry shared by the renderer, collision solver and scoring. Front is open. */
export const GOALS=[{line:55,back:35,left:157,right:243},{line:665,back:685,left:157,right:243}] as const;
interface Puck {x:number;y:number;vx:number;vy:number}
function surface(p:Puck,ax:number,ay:number,bx:number,by:number,r:number,restitution:number,tangentRetention:number){
 const dx=bx-ax,dy=by-ay,length2=dx*dx+dy*dy;
 const t=length2?Math.max(0,Math.min(1,((p.x-ax)*dx+(p.y-ay)*dy)/length2)):0;
 const x=ax+t*dx,y=ay+t*dy,ox=p.x-x,oy=p.y-y,d=Math.hypot(ox,oy);
 if(d>=r)return;
 // Coincident contacts use the incoming direction on the surface's normal axis.
 const nx=d>1e-8?ox/d:(dx===0?(p.vx>0?-1:1):0);
 const ny=d>1e-8?oy/d:(dx!==0?(p.vy>0?-1:1):0);
 p.x=x+nx*(r+.001);p.y=y+ny*(r+.001);
 const normal=p.vx*nx+p.vy*ny;
 if(normal<0){
  const tx=p.vx-normal*nx,ty=p.vy-normal*ny;
  p.vx=tx*tangentRetention-normal*restitution*nx;
  p.vy=ty*tangentRetention-normal*restitution*ny;
 }
}
export function collideGoals(p:Puck){
 for(const g of GOALS){
  // Resolve metal posts first so the adjoining mesh does not soften post hits.
  surface(p,g.left,g.line,g.left,g.line,8,.65,1);
  surface(p,g.right,g.line,g.right,g.line,8,.65,1);
  // Net mesh absorbs most normal impact; preserve some glancing motion.
  surface(p,g.left,g.line,g.left,g.back,7.5,.25,.8);
  surface(p,g.left,g.back,g.right,g.back,7.5,.25,.8);
  surface(p,g.right,g.back,g.right,g.line,7.5,.25,.8);
 }
}
/** Arm only when the center enters through the front between the posts. */
export function trackGoalEntry(entry:[boolean,boolean],from:Puck|{x:number;y:number},to:Puck|{x:number;y:number}){
 GOALS.forEach((g,i)=>{
  const inward=i===0?from.y>g.line&&to.y<=g.line:from.y<g.line&&to.y>=g.line;
  const fieldSide=i===0?to.y>g.line:to.y<g.line;
  if(fieldSide){entry[i]=false;return;}
  if(inward){const t=(g.line-from.y)/(to.y-from.y),x=from.x+(to.x-from.x)*t;entry[i]=x>=g.left+8&&x<=g.right-8;}
 });
}
