(function(root){"use strict";
const timings={
DA_DrMundo19:{cast:.5,manaLock:5,attackMana:5,source:"https://tftflow.com/champions/set19/dr-mundo",estimatedCast:true},
DA_Ekko19:{cast:1.1,manaLock:.32,attackMana:5,source:"https://tftflow.com/champions/set19/ekko"},
DA_Elise19:{cast:.85,manaLock:.6,attackMana:5,source:"https://tftflow.com/champions/set19/elise",estimatedCast:true},
DA_Evelynn19:{cast:.6,manaLock:.6,attackMana:10,source:"https://tftflow.com/champions/set19/evelynn"},
DA_Bard19:{cast:.85,manaLock:.84,attackMana:10,source:"https://tftflow.com/champions/set19/bard"},
DA_Braum19:{cast:.97,manaLock:.97,attackMana:5,source:"https://tftflow.com/champions/set19/braum"},
DA_Briar19:{cast:.75,manaLock:.75,attackMana:10,source:"https://tftflow.com/champions/set19/briar"},
DA_Camille19:{cast:.65,manaLock:.4,attackMana:10,source:"https://tftflow.com/champions/set19/camille"},
DA_Amumu19:{cast:1.17,manaLock:1.17,attackMana:5,source:"https://tftflow.com/champions/set19/amumu"},
DA_Annie19:{cast:1.2,manaLock:1.2,attackMana:5,source:"https://tftflow.com/champions/set19/annie"},
DA_Aphelios19:{cast:2.2,manaLock:4,attackMana:10,source:"https://tftflow.com/champions/set19/aphelios"},
DA_Ashe19:{cast:.33,manaLock:.33,attackMana:10,source:"https://tftflow.com/champions/set19/ashe"},
DA_Aurora19:{cast:.5,manaLock:.4,attackMana:7,regen:2,source:"https://tftflow.com/champions/set19/aurora"},
DA_BaronNashor19:{cast:1.92,manaLock:1.91,effect:.5,attackMana:10,source:"https://tftflow.com/champions/set19/baron-nashor"},
DA_19_Ahri:{cast:1.82,manaLock:1.82,attackMana:7,regen:2,effect:.52},
DA_AkaliKDA19:{cast:.37,manaLock:.37,attackMana:10},
DA_Akali_TrueDamage19:{cast:2.04,manaLock:2.04,attackMana:10},
DA_Alistar19:{cast:1.15,manaLock:.63,attackMana:5},
DA_Alune19:{cast:1.31,manaLock:1.3,attackMana:7,regen:2},

DA_Draven19:{cast:1.66,manaLock:1.66,attackMana:7,regen:2,source:"https://tftflow.com/champions/set19/draven"},
DA_Locke19:{cast:.8,manaLock:1.04,effect:.32,attackMana:10,source:"https://tftflow.com/champions/set19/locke",lockMode:"until ability ends"},
DA_Nidalee19:{cast:1.49,manaLock:1.48,effect:.76,attackMana:10,source:"https://tftflow.com/champions/set19/nidalee"}
};
const tier=(u,a)=>a[Math.min(a.length-1,Math.max(0,u.star-1))],ap=(E,u,a)=>tier(u,a)*E.stat(u,"ap")/100,ad=(E,u,a)=>tier(u,a)*E.stat(u,"ad")/100;
const enemies=(s,u,E)=>E.living(s).filter(v=>v.side!==u.side&&!E.has(v,"untargetable")),target=(s,u,E)=>enemies(s,u,E).sort((a,b)=>(b.id===u.target)-(a.id===u.target)||E.compareTargets(u,a,b))[0];
const area=(s,u,E,p,r)=>enemies(s,u,E).filter(v=>E.distance(p,v)<=r);
function jump(s,u,E,v,duration){const occupied=E.occupiedCells(s,u);const p=E.neighbors(v).filter(p=>!occupied.has(p.r*E.W+p.c)).sort((a,b)=>E.distance(u,a)-E.distance(u,b)||a.r-b.r||a.c-b.c)[0];if(!p)return false;u.motion={r:u.r,c:u.c,start:s.time,end:s.time+duration,jump:true};u.r=p.r;u.c=p.c;return true}
function line(s,u,E,start,end){const xy=p=>({x:p.c+(p.r&1)*.5,y:p.r*.8660254}),a=xy(start),b=xy(end),dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;return enemies(s,u,E).filter(v=>{const p=xy(v),t=len?((p.x-a.x)*dx+(p.y-a.y)*dy)/len:0;return t>=0&&t<=1&&Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)<=.48})}
function zone(s,u,E,p,r,seconds,interval,fn){s.zones.push({r:p.r,c:p.c,radius:r,start:s.time,end:s.time+seconds,side:u.side});for(let t=interval;t<=seconds+1e-8;t+=interval)E.schedule(s,u,t,()=>fn(area(s,u,E,p,r)),{persist:true})}
// Akali: search straight hex rays originating no further than one hex away.
function akaliRoute(s,u,E){
 const vs=enemies(s,u,E),origin={r:u.r,c:u.c},key=p=>p.r*E.W+p.c;
 const byCell=new Map(vs.map(v=>[key(v),v])),occupied=E.occupiedCells(s,u);
 const axial=p=>({q:p.c-(p.r-(p.r&1))/2,r:p.r}),offset=(q,r)=>({r,c:q+(r-(r&1))/2});
 const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]],inside=p=>p.r>=0&&p.r<E.H&&p.c>=0&&p.c<E.W;
 const candidates=[];
 for(const start of [origin,...E.neighbors(origin)])for(const [dq,dr] of dirs){
  const z=axial(start),ray=[],hits=[];
  for(let i=0;i<E.W+E.H;i++){const p=offset(z.q+i*dq,z.r+i*dr);if(!inside(p))break;ray.push(p);const v=byCell.get(key(p));if(v)hits.push({v,i})}
  if(!hits.length)continue;
  const last=hits[hits.length-1],cells=ray.slice(0,last.i+1);
  // Land just beyond the final target when possible; never occupy a living unit's cell.
  const landing=ray.slice(last.i+1).find(p=>!occupied.has(key(p)))||E.neighbors(last.v).filter(p=>!occupied.has(key(p))).sort((a,b)=>{const x=axial(a),y=axial(b);return ((y.q-z.q)*dq+(y.r-z.r)*dr)-((x.q-z.q)*dq+(x.r-z.r)*dr)||E.distance(origin,a)-E.distance(origin,b)||key(a)-key(b)})[0]||origin;
  candidates.push({start,cells,hit:hits.map(x=>x.v),landing,fresh:hits.filter(x=>!u.paintedEnemies?.has(x.v.id)&&!u.paintedHexes?.has(key(x.v))).length});
 }
 return candidates.sort((a,b)=>b.fresh-a.fresh||E.distance(origin,a.start)-E.distance(origin,b.start)||b.hit.length-a.hit.length||a.cells.length-b.cells.length||key(a.start)-key(b.start))[0];
}
// Pack A2: coefficients retain the repository snapshot. Release points, cone geometry,
// blink location and scattered bolt paths are approximations, not measured Riot geometry.
const nearest=(s,u,E,n)=>enemies(s,u,E).sort((a,b)=>E.compareTargets(u,a,b)).slice(0,n);
const xy=p=>({x:p.c+(p.r&1)*.5,y:p.r*.8660254});
function rayHits(s,u,E,origin,angle,width=.48){
 const a=xy(origin),dx=Math.cos(angle),dy=Math.sin(angle);
 return enemies(s,u,E).map(v=>{const p=xy(v),x=p.x-a.x,y=p.y-a.y;return {v,t:x*dx+y*dy,d:Math.abs(x*dy-y*dx)}}).filter(x=>x.t>0&&x.d<=width).sort((a,b)=>a.t-b.t||a.v.id-b.v.id).map(x=>x.v);
}
function bestRay(s,u,E,origin){const a=xy(origin);return enemies(s,u,E).map(v=>{const p=xy(v),angle=Math.atan2(p.y-a.y,p.x-a.x);return {angle,hit:rayHits(s,u,E,origin,angle)}}).sort((a,b)=>b.hit.length-a.hit.length||b.hit.reduce((n,v)=>n+v.hp,0)-a.hit.reduce((n,v)=>n+v.hp,0))[0]}
function applyBurn(s,u,E,v){const old=v.effects.find(e=>e.kind==="burn");if(!old||old.value<=.01)E.effect(s,v,{kind:"burn",value:.01,source:u,next:old?.next??s.time+1,duration:4,key:"burn"});E.effect(s,v,{kind:"stat",stat:"wound",value:.33,duration:4,key:"wound"})}
function addChakrams(u,n){const before=u.chakrams||0;u.chakrams=Math.min(15,before+n);(u.traitStacks??={}).Chakram=u.chakrams;if(before<15&&u.chakrams===15){u.ad+=u.baseAd*tier(u,[.3,.3,5]);u.range=99}}
// Pack B. Unpublished release points, cone sizes and Horn bonus mana are provisional.
const HORN="DA_Bard19_UniqueItem",HORN_BONUS_MANA=10;
function cone(s,u,E,v,radius,width=Math.PI/3){const a=xy(u),b=xy(v),angle=Math.atan2(b.y-a.y,b.x-a.x);return enemies(s,u,E).filter(x=>{const p=xy(x),d=Math.atan2(p.y-a.y,p.x-a.x)-angle;return E.distance(u,x)<=radius&&Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))<=width})}
// Pack D-E: snapshot coefficients, with provisional geometry and unmeasured release timing.
function mundoPump(u){if(u.mundoPumped||u.maxHp<3000)return;u.mundoPumped=true;const bonus=u.maxHp*tier(u,[.25,.25,3]);u.maxHp+=bonus;u.hp+=bonus;(u.traitStacks??={}).PumpedUp=1}
function rewindPending(u){return (u.rewinds||[]).reduce((n,x)=>n+x.amount,0)}
function eveShroud(s,u,E){const active=s.time<15&&E.living(s).filter(v=>v!==u&&v.side===u.side&&v.champ!=="__dummy").length>=3;u.eveShrouded=active;if(active){E.effect(s,u,{kind:"attackUntargetable",duration:.075,key:"eve:untargetable"});E.effect(s,u,{kind:"stat",stat:"durability",value:.5,duration:.075,key:"eve:durability"})}else u.effects=u.effects.filter(e=>!String(e.key).startsWith("eve:"))}
function eveTeleport(s,u,E){const v=target(s,u,E);if(!v)return;const a=xy(u),b=xy(v),dx=b.x-a.x,dy=b.y-a.y,occupied=E.occupiedCells(s,u);const p=E.neighbors(v).filter(p=>!occupied.has(p.r*E.W+p.c)).sort((p,q)=>{const a=xy(p),b=xy(q);return (b.x-a.x)*dx+(b.y-a.y)*dy||E.distance(u,p)-E.distance(u,q)||p.r-q.r||p.c-q.c})[0];if(p){u.motion={r:u.r,c:u.c,start:s.time,end:s.time+.25,jump:true};u.r=p.r;u.c=p.c;u.target=v.id}}
const skills={
DA_DrMundo19:({state:s,unit:u,api:E})=>{const duration=tier(u,[5,5,3.5]),radius=tier(u,[2,2,5]);u.mundoAuraUntil=s.time+duration;u.manaLockedUntil=s.time+duration;const healTotal=u.maxHp*.10+tier(u,[425,475,3000]);for(let t=.5;t<=duration+1e-8;t+=.5)E.schedule(s,u,t,()=>E.heal(s,u,u,healTotal*.5/duration));for(let t=1;t<=duration;t++)E.schedule(s,u,t,()=>{for(const v of area(s,u,E,u,radius))E.spell(s,u,v,u.maxHp*.01+ap(E,u,[12,16,50]),"magic")})},
DA_Ekko19:({state:s,unit:u,api:E})=>{E.schedule(s,u,.32,()=>{const n=rewindPending(u);u.rewinds=[];u.traitStacks.Rewind=0;E.heal(s,u,u,n+ap(E,u,[125,150,200]));const v=target(s,u,E);if(v){E.spell(s,u,v,ap(E,u,[230,345,675]),"magic");s.zones.push({r:v.r,c:v.c,radius:0,start:s.time,end:s.time+.35,side:u.side,blast:true})}})},
DA_Elise19:({state:s,unit:u,api:E})=>{E.schedule(s,u,.6,()=>{if(!u.eliseSpider){u.eliseSpider=true;const n=ap(E,u,[280,330,400]);u.maxHp+=n;u.hp+=n;(u.traitStacks??={}).Spider=1}else E.heal(s,u,u,ap(E,u,[230,300,350]));const v=enemies(s,u,E).sort((a,b)=>b.damage-a.damage||E.compareTargets(u,a,b))[0];if(!v)return;const a=xy(u),b=xy(v),angle=Math.atan2(b.y-a.y,b.x-a.x),victim=rayHits(s,u,E,u,angle,.48)[0]||v;E.projectile(s,u,victim,.12+E.pairDistance(u,victim)*.10,()=>{E.spell(s,u,victim,ap(E,u,[90,135,200]),"magic");E.stun(s,victim,1.5,u)},"cocoon")})},
DA_Evelynn19:({state:s,unit:u,api:E})=>{E.schedule(s,u,.4,()=>{const v=target(s,u,E);if(!v)return;const hits=cone(s,u,E,v,2,Math.PI/2);for(const x of new Set([v,...hits])){E.spell(s,u,x,ap(E,u,x===v?[230,345,550]:[90,135,215]),"magic",{penetration:.4});s.zones.push({r:x.r,c:x.c,radius:0,start:s.time,end:s.time+.25,side:u.side,blast:true})}})},

DA_Bard19:({state:s,unit:u,api:E})=>{E.schedule(s,u,.84,()=>{if(u.bardHorn){u.traitStacks.Meeps=(u.traitStacks.Meeps||0)+1;return}const v=target(s,u,E);if(!v)return;const a=xy(u),b=xy(v),angle=Math.atan2(b.y-a.y,b.x-a.x),dx=Math.cos(angle),dy=Math.sin(angle),speed=5,tail=3,delay=.13,width=1.5;const bounds={left:-.5,right:E.W,top:-1/Math.sqrt(3),bottom:(E.H-1)*.8660254+1/Math.sqrt(3)};const corners=[{x:bounds.left,y:bounds.top},{x:bounds.right,y:bounds.top},{x:bounds.right,y:bounds.bottom},{x:bounds.left,y:bounds.bottom}],project=p=>({t:(p.x-a.x)*dx+(p.y-a.y)*dy,d:-(p.x-a.x)*dy+(p.y-a.y)*dx}),projected=corners.map(project),ends=projected.filter(p=>Math.abs(p.d)<=width).map(p=>p.t);for(let i=0;i<4;i++){const p=projected[i],q=projected[(i+1)%4];for(const d of [-width,width])if((p.d-d)*(q.d-d)<0)ends.push(p.t+(q.t-p.t)*(d-p.d)/(q.d-p.d))}const length=Math.max(0,...ends);const start=s.time,flight=length/speed;const wave={kind:"meepWave",r:u.r,c:u.c,angle,length,speed,tail,width,bounds,delay,start,end:start+delay+(length+tail)/speed,side:u.side};s.zones.push(wave);const struck=new Set();let previous=0;
 // Sweep the leading edge against current enemy hexes. Each enemy is hit at most once per cast.
 function advance(){const front=Math.min(length,Math.max(0,(s.time-start-delay)*speed));const hits=enemies(s,u,E).map(x=>{const p=xy(x),rx=p.x-a.x,ry=p.y-a.y;return {x,t:rx*dx+ry*dy,d:Math.abs(rx*dy-ry*dx)}}).filter(h=>!struck.has(h.x.id)&&h.t>0&&h.t>=previous-1e-8&&h.t<=front+1e-8&&h.d<=width).sort((a,b)=>a.t-b.t||a.x.id-b.x.id);for(const h of hits){const factor=Math.max(.25,Math.pow(.7,struck.size));struck.add(h.x.id);E.spell(s,u,h.x,ap(E,u,[265,400,690])*factor,"magic")}previous=front;if(front<length-1e-8)E.schedule(s,u,Math.min(.025,(length-front)/speed),advance,{persist:true})}
 E.schedule(s,u,delay+Math.min(.025,flight),advance,{persist:true})})},
DA_Braum19:({state:s,unit:u,api:E})=>{u.manaLockedUntil=Infinity;const before=new Set(u.shields);E.shield(s,u,u,u.maxHp*.10+ap(E,u,[275,325,375]),4);u.braumShield=u.shields.find(x=>!before.has(x))||null;if(!u.braumShield)u.manaLockedUntil=s.time+.97;E.schedule(s,u,.65,()=>{s.zones.push({r:u.r,c:u.c,radius:1,start:s.time,end:s.time+.45,side:u.side,slam:true});for(const v of area(s,u,E,u,1)){E.spell(s,u,v,ap(E,u,[120,180,300]),"magic");E.stun(s,v,1.5,u)}})},
DA_Briar19:({state:s,unit:u,api:E})=>{const v=enemies(s,u,E).filter(x=>E.distance(u,x)<=3).sort((a,b)=>E.distance(u,b)-E.distance(u,a)||E.pairDistance(u,b)-E.pairDistance(u,a)||a.id-b.id)[0];E.heal(s,u,u,ap(E,u,[80,120,160]));u.manaLockedUntil=Infinity;const p=v?{r:v.r,c:v.c}:{r:u.r,c:u.c};E.schedule(s,u,.25,()=>{if(v&&v.hp>0)jump(s,u,E,v,.25);E.schedule(s,u,.25,()=>{s.zones.push({...p,radius:1,start:s.time,end:s.time+.35,side:u.side,blast:true});for(const x of area(s,u,E,p,1))E.spell(s,u,x,ad(E,u,[95,145,230]),"physical");u.briarShots=3;(u.traitStacks??={}).Slashes=3;E.effect(s,u,{kind:"stat",stat:"as",value:u.baseAs*2,duration:60,key:"briar:as"})})})},
DA_Camille19:({state:s,unit:u,api:E})=>{E.schedule(s,u,.4,()=>{const v=target(s,u,E);if(!v)return;for(const x of cone(s,u,E,v,2)){E.spell(s,u,x,ad(E,u,[180,270,450])+ap(E,u,[60,90,135]),"physical");s.zones.push({r:x.r,c:x.c,radius:0,start:s.time,end:s.time+.3,side:u.side,blast:true})}})},

DA_Amumu19:({state:s,unit:u,api:E})=>{E.schedule(s,u,.55,()=>{E.heal(s,u,u,ap(E,u,[450,575,725]));for(const v of nearest(s,u,E,4))E.projectile(s,u,v,.12+E.distance(u,v)*.04,()=>{E.spell(s,u,v,ap(E,u,[100,150,240]),"magic");E.stun(s,v,tier(u,[1.25,1.5,1.75]),u)},"bandage")})},
DA_Annie19:({state:s,unit:u,api:E})=>{const v=target(s,u,E);if(!v)return;u.manaLockedUntil=Infinity;E.schedule(s,u,.45,()=>{const before=new Set(u.shields);E.shield(s,u,u,ap(E,u,[325,375,525]),4);u.annieShield=u.shields.find(x=>!before.has(x))||null;if(!u.annieShield)u.manaLockedUntil=s.time;const a=xy(u),b=xy(v),angle=Math.atan2(b.y-a.y,b.x-a.x);for(const x of enemies(s,u,E)){const p=xy(x),dx=p.x-a.x,dy=p.y-a.y,delta=Math.atan2(Math.sin(Math.atan2(dy,dx)-angle),Math.cos(Math.atan2(dy,dx)-angle));if(E.distance(u,x)<=2&&Math.abs(delta)<=Math.PI/3){E.spell(s,u,x,ap(E,u,[80,120,180]),"magic");applyBurn(s,u,E,x);s.zones.push({r:x.r,c:x.c,radius:0,start:s.time,end:s.time+.4,side:u.side,blast:true})}}})},
DA_Aphelios19:({state:s,unit:u,api:E})=>{const vs=nearest(s,u,E,3),n=ad(E,u,[315,475,3000])+ap(E,u,[60,90,300]);E.effect(s,u,{kind:"stat",stat:"as",value:u.baseAs*.75,duration:4,key:"aphelios:as"});for(const v of vs)E.schedule(s,u,1.1,()=>{E.projectile(s,u,v,.15+E.distance(u,v)*.04,()=>{E.spell(s,u,v,n,"physical");const p={r:v.r,c:v.c},a=xy(u),b=xy(p),angle=Math.atan2(b.y-a.y,b.x-a.x);for(let j=0;j<16;j++){const theta=angle+j*Math.PI/8,length=9,duration=.64;const hits=rayHits(s,u,E,p,theta,.28);s.shots.push({from:u.id,to:v.id,r:p.r,c:p.c,start:s.time,at:s.time+duration,skill:true,splitBolt:true,angle:theta,length,fn:()=>{}});for(const x of hits){const q=xy(x),o=xy(p),d=Math.hypot(q.x-o.x,q.y-o.y);E.schedule(s,u,Math.min(duration,d/length*duration),()=>E.spell(s,u,x,n*tier(u,[.15,.15,1]),"physical"),{persist:true})}}},"bolt")})},
DA_Ashe19:({state:s,unit:u,api:E})=>{const cast=Math.max(.15,.33-.18*Math.max(0,Math.min(1,(E.stat(u,"as")-.75)/4.25)));u.actionLockedUntil=s.time+cast;u.manaLockedUntil=Infinity;u.asheShots=6;E.effect(s,u,{kind:"stat",stat:"as",value:u.baseAs*(.3+.2*E.stat(u,"ap")/100),duration:60,key:"ashe:as"});(u.traitStacks??={}).Flurry=6},
DA_Aurora19:({state:s,unit:u,api:E})=>{const origin={r:u.r,c:u.c},occupied=E.occupiedCells(s,u);const spots=[origin,...E.neighbors(origin)].filter(p=>!occupied.has(p.r*E.W+p.c));const best=spots.map(p=>({p,ray:bestRay(s,u,E,p)})).filter(x=>x.ray).sort((a,b)=>b.ray.hit.length-a.ray.hit.length||E.distance(origin,a.p)-E.distance(origin,b.p)||E.pairDistance(origin,a.p)-E.pairDistance(origin,b.p))[0];if(!best)return;u.returnCell=origin;u.motion={...origin,start:s.time,end:s.time+.12,jump:true};u.r=best.p.r;u.c=best.p.c;E.schedule(s,u,.4,()=>{const hits=rayHits(s,u,E,best.p,best.ray.angle),priority=enemies(s,u,E).sort((a,b)=>b.hp-a.hp||E.compareTargets(u,a,b)).slice(0,2);for(const v of new Set([...priority,...hits])){E.spell(s,u,v,ap(E,u,priority.includes(v)?[320,480,2000]:[95,145,1500]),"magic");s.zones.push({r:v.r,c:v.c,radius:0,start:s.time,end:s.time+.25,side:u.side,blast:true})}u.motion={r:u.r,c:u.c,start:s.time,end:s.time+.1,jump:true};u.r=origin.r;u.c=origin.c;delete u.returnCell})},

// Ensemble members are timed attack effects, not independently targetable units.
DA_BaronNashor19:({state:s,unit:u,api:E})=>{E.schedule(s,u,.5,()=>{const vs=enemies(s,u,E);if(!vs.length)return;for(const v of vs){E.stun(s,v,1,u,"knockup");E.spell(s,u,v,ad(E,u,[550,825,2475])/vs.length,"physical");E.spell(s,u,v,ap(E,u,[650,1000,3000])/vs.length,"magic")}const start=s.time;s.zones.push({r:u.r,c:u.c,radius:0,start,end:start+3,side:u.side,ensemble:true,owner:u.id});for(let j=0;j<4;j++)for(let k=0;k<8;k++)E.schedule(s,u,.2+j*.65+k*.035,()=>{const list=enemies(s,u,E).sort((a,b)=>a.id-b.id);const v=list[k%list.length];if(v)E.projectile(s,u,v,.18,()=>E.spell(s,u,v,ad(E,u,[35,55,250]),"physical"),"note")},{persist:true})})},

// Pack A: damage coefficients from the repository's 19.1 snapshot.
// Unpublished sub-hit spacing, geometry and flow movement multiplier are estimates.
DA_19_Ahri:({state:s,unit:u,api:E})=>{
 const count=u.foxFires??6,flow=count>=14,v=target(s,u,E);if(!v)return;u.foxVisible=count;
 const launch=(x,amount,style)=>E.projectile(s,u,x,.12+E.distance(u,x)*.045,()=>{const hitTarget=x.hp>0?x:target(s,u,E);if(hitTarget)E.spell(s,u,hitTarget,amount,"magic")},style);
 if(flow)E.schedule(s,u,.52,()=>launch(v,ap(E,u,[235,350,2000]),"heart"));
 for(let j=0;j<count;j++)E.schedule(s,u,.52+j*(.95/Math.max(1,count-1)),()=>{u.foxVisible=Math.max(0,count-j-1);let x=v.hp>0?v:target(s,u,E);if(!x)return;if(flow){const vs=area(s,u,E,x,2).sort((a,b)=>a.id-b.id);x=vs[j%vs.length]||x}launch(x,ap(E,u,[28,42,400]),"foxfire")});
 E.schedule(s,u,1.82,()=>{u.foxFires=Math.min(14,count+tier(u,[2,2,4]));u.traitStacks.FoxFire=u.foxFires;u.foxVisible=u.foxFires;if(u.foxFires===14)u.moveSpeed=1.5});
},
DA_AkaliKDA19:({state:s,unit:u,api:E})=>{
 u.paintedHexes??=new Set();u.paintedEnemies??=new Set();
 const chosen=akaliRoute(s,u,E);if(!chosen)return;const cells=chosen.cells;
 const origin={r:u.r,c:u.c},landing=chosen.landing;
 u.motion={...origin,start:s.time,end:s.time+.30,via:chosen.start,viaFraction:.18};
 u.r=landing.r;u.c=landing.c;
 E.schedule(s,u,.30,()=>{const n=ad(E,u,[70,105,5000])+ap(E,u,[10,15,999]);for(const x of chosen.hit){if(x.hp<=0)continue;E.spell(s,u,x,n,"physical");u.paintedEnemies.add(x.id)}for(const p of cells){u.paintedHexes.add(p.r*E.W+p.c);s.zones.push({...p,radius:0,start:s.time,end:60,side:u.side,paint:true})}if(u.casts%3===0){for(const x of enemies(s,u,E).filter(x=>u.paintedEnemies.has(x.id)||u.paintedHexes.has(x.r*E.W+x.c)))E.spell(s,u,x,n*3.25,"physical");u.paintedEnemies.clear();u.paintedHexes.clear();s.zones=s.zones.filter(z=>!z.paint||z.side!==u.side)}});
},
DA_Akali_TrueDamage19:({state:s,unit:u,api:E})=>{
 const v=target(s,u,E);if(!v)return;E.effect(s,u,{kind:"attackUntargetable",duration:2.04});E.effect(s,u,{kind:"stat",stat:"durability",value:.25,duration:2.04,key:"akali:cast"});
 for(let j=0;j<5;j++)E.schedule(s,u,.04+j*.18,()=>E.spell(s,u,v,ap(E,u,[520,780,9999])/5*(String(v.role).endsWith("Tank")?1.5:1),"magic"));
 E.schedule(s,u,1,()=>{jump(s,u,E,v,.25);E.schedule(s,u,.25,()=>{E.projectile(s,u,v,.24,()=>{const radius=tier(u,[2,2,8]),p={r:v.r,c:v.c},vs=area(s,u,E,p,radius);s.zones.push({...p,radius,start:s.time,end:s.time+.45,side:u.side,blast:true});for(const x of vs)E.spell(s,u,x,ap(E,u,[560,875,9999])/vs.length,"magic")},"bomb")})});
},
DA_Alistar19:({state:s,unit:u,api:E})=>{const v=target(s,u,E);if(!v)return;E.schedule(s,u,.63,()=>{E.heal(s,u,u,ap(E,u,[285,320,2000])*(2-u.hp/u.maxHp));s.zones.push({r:v.r,c:v.c,radius:3,start:s.time,end:s.time+.55,side:u.side,slam:true});for(const x of area(s,u,E,v,3)){E.spell(s,u,x,ap(E,u,[100,150,2500]),"magic");E.stun(s,x,tier(u,[1.5,1.75,8]),u,"knockup")}})},
DA_Alune19:({state:s,unit:u,api:E})=>{const v=target(s,u,E);if(!v)return;E.schedule(s,u,.96,()=>{const p={r:v.r,c:v.c},n=ap(E,u,[315,475,2250]),before=v.hp+v.shield,resist=E.stat(v,"mr")*(1-Math.max(0,Math.min(1,E.stat(v,"shred")))),estimated=n*E.mitigation(resist);E.spell(s,u,v,n,"magic");const vs=area(s,u,E,p,2).filter(x=>x!==v);for(const x of vs)E.spell(s,u,x,ap(E,u,[340,510,2750])/vs.length,"magic");if(v.hp<=0){const next=enemies(s,u,E).sort((a,b)=>E.distance(p,a)-E.distance(p,b)||a.id-b.id).slice(0,2);for(const x of next)E.hit(s,u,x,Math.max(0,estimated-before)/next.length,"magic",false,{kind:"spell",fixed:true})}});if(u.heartsteelBias)for(let j=0;j<5;j++)E.schedule(s,u,.1+j*.16,()=>{const x=v.hp>0?v:target(s,u,E);if(x)E.projectile(s,u,x,.15,()=>E.spell(s,u,x,ap(E,u,[35,52,72]),"magic"))})},

DA_Draven19:({state:s,unit:u,api:E})=>{const v=target(s,u,E);if(!v)return;E.schedule(s,u,1.15,()=>{E.projectile(s,u,v,.12+E.distance(u,v)*.065,()=>{const p={r:v.r,c:v.c};E.spell(s,u,v,ad(E,u,[155,235,370]),"physical");zone(s,u,E,p,1,3,1,vs=>{const n=ad(E,u,[125,190,300])+ap(E,u,[15,25,35]);for(const x of vs)E.spell(s,u,x,n/vs.length,"physical")})},"record")})},
DA_Locke19:({state:s,unit:u,api:E})=>{const vs=enemies(s,u,E).filter(v=>E.distance(u,v)<=4).sort((a,b)=>E.distance(u,b)-E.distance(u,a)||a.id-b.id),v=vs[0]||target(s,u,E);if(!v)return;const start={r:u.r,c:u.c};u.marks??={};for(let j=0;j<3;j++)E.schedule(s,u,.32+j*.12,()=>{E.projectile(s,u,v,.16,()=>{const hits=line(s,u,E,start,v);if(v.hp>0&&!hits.includes(v))hits.push(v);for(const x of hits){E.spell(s,u,x,ap(E,u,[15,22,400]),"magic");u.marks[x.id]=(u.marks[x.id]||0)+1}},"nail")});E.schedule(s,u,.8,()=>{if(v.hp<=0)return;jump(s,u,E,v,.12);E.schedule(s,u,.12,()=>E.spell(s,u,v,ap(E,u,[125,185,2500]),"magic"))});u.actionLockedUntil=s.time+1.04;u.manaLockedUntil=s.time+1.04},
DA_Nidalee19:({state:s,unit:u,api:E})=>{if(u.form==="cougar"){const count=tier(u,[4,4,99]),gap=.36,flight=.28;u.actionLockedUntil=s.time+.76+count*gap;for(let j=0;j<count;j++)E.schedule(s,u,.76+j*gap,()=>{if(u.form!=="cougar")return;const vs=enemies(s,u,E).sort((a,b)=>(a.id===u.lastPounce)-(b.id===u.lastPounce)||E.distance(u,a)-E.distance(u,b)||a.id-b.id),v=vs[0];if(!v)return;u.lastPounce=v.id;jump(s,u,E,v,flight);E.schedule(s,u,flight,()=>E.spell(s,u,v,ap(E,u,[150,225,2000])*(1+tier(u,[.4,.4,.75])*j),"magic"))})}else{const v=target(s,u,E);if(!v)return;E.schedule(s,u,.76,()=>{E.heal(s,u,u,ap(E,u,[350,525,2000]));E.projectile(s,u,v,.12+E.distance(u,v)*.065,()=>{E.spell(s,u,v,ap(E,u,[360,540,3000]),"magic");const cells=E.neighbors(v).sort((a,b)=>a.r-b.r||a.c-b.c).slice(0,3);for(const p of cells)zone(s,u,E,p,1,.45,.45,vs=>vs.forEach(x=>E.spell(s,u,x,ap(E,u,[80,120,500]),"magic")))},"spear")})}}
};
function base(s,E){for(const u of s.units){const t=timings[u.champ];if(!t)continue;u.attackMana=t.attackMana;u.manaRegen+=t.regen||0;if(u.champ==="DA_Bard19"&&u.items.includes(HORN)){u.bardHorn=true;u.maxMana+=130;u.attackMana+=HORN_BONUS_MANA}}}
function setup(s,E){
for(const u of s.units){
 if(u.champ==="DA_DrMundo19"){mundoPump(u);E.on(u,"tick",()=>mundoPump(u));E.on(u,"attackHit",({target})=>{if(u.mundoPumped&&target.hp>0)E.hit(s,u,target,u.maxHp*tier(u,[.03,.03,1])+tier(u,[50,75,1000]),"magic",false,{kind:"mundoBonus"})})}
 if(u.champ==="DA_Ekko19"){u.rewinds=[];(u.traitStacks??={}).Rewind=0;u.rewindDamage=loss=>{if(u.hp>0&&loss>0){u.rewinds.push({amount:loss*.3,remaining:4});u.traitStacks.Rewind=Math.round(rewindPending(u))}};E.on(u,"tick",({dt})=>{let heal=0;for(const x of u.rewinds){const elapsed=Math.min(dt,x.remaining),n=x.amount*elapsed/Math.max(x.remaining,1e-8);x.remaining-=elapsed;x.amount-=n;heal+=n}u.rewinds=u.rewinds.filter(x=>x.remaining>1e-8);if(heal>0)E.heal(s,u,u,heal);u.traitStacks.Rewind=Math.round(rewindPending(u))})}
 if(u.champ==="DA_Evelynn19"){eveTeleport(s,u,E);eveShroud(s,u,E);E.on(u,"tick",()=>eveShroud(s,u,E))}

 if(u.champ==="DA_Bard19"){(u.traitStacks??={}).Meeps=0}
 if(u.champ==="DA_Braum19"){const release=()=>{if(u.braumShield&&(!u.shields.includes(u.braumShield)||u.braumShield.amount<=1e-8)){u.braumShield=null;u.manaLockedUntil=Math.max(s.time,u.actionLockedUntil||0)}};E.on(u,"tick",release);E.on(u,"damaged",release)}
 if(u.champ==="DA_Briar19"){u.replaceAttack=(v,crit)=>{if(!u.briarShots)return false;const amount=ad(E,u,[80,120,190])*(crit?E.stat(u,"critMultiplier"):1),delay=.12+E.distance(u,v)*.065;s.shots.push({from:u.id,to:v.id,r:u.r,c:u.c,tr:v.r,tc:v.c,start:s.time,at:s.time+delay,amount,crit,style:"slash"});u.briarShots--;u.traitStacks.Slashes=u.briarShots;if(!u.briarShots){u.effects=u.effects.filter(e=>e.key!=="briar:as");u.manaLockedUntil=s.time+delay}return true}}
 if(u.champ==="DA_Camille19"){for(const v of s.units.filter(v=>v.side!==u.side))E.on(v,"death",()=>{if(u.hp<=0||u.target!==v.id||u.camilleHookPending)return;u.camilleHookPending=true;u.actionLockedUntil=Math.max(u.actionLockedUntil||0,s.time+.32);E.schedule(s,u,.05,()=>{u.camilleHookPending=false;const next=nearest(s,u,E,1)[0];if(!next)return;u.target=next.id;if(E.distance(u,next)>1)jump(s,u,E,next,.22);E.schedule(s,u,.22,()=>{if(E.distance(u,next)<=1)E.spell(s,u,next,ad(E,u,[90,135,210]),"physical")})})})}

 if(u.champ==="DA_Annie19"){const release=()=>{if(u.annieShield&&(!u.shields.includes(u.annieShield)||u.annieShield.amount<=1e-8)){u.annieShield=null;u.manaLockedUntil=s.time}};E.on(u,"tick",release);E.on(u,"damaged",release)}
 if(u.champ==="DA_Aphelios19"){addChakrams(u,u.heartsteelBias?5:0);E.on(u,"attack",()=>{if(u.attacks%4===0)addChakrams(u,1)});E.on(u,"attackHit",({target})=>{if(u.chakrams&&target.hp>0)E.hit(s,u,target,ad(E,u,[8,12,200])*u.chakrams,"physical",false,{kind:"chakram"})})}
 if(u.champ==="DA_Ashe19"){u.replaceAttack=(v,crit)=>{if(!u.asheShots)return false;const amount=ad(E,u,[35,53,80])*(crit?E.stat(u,"critMultiplier"):1);for(let i=0;i<3;i++)s.shots.push({from:u.id,to:v.id,r:u.r,c:u.c,tr:v.r,tc:v.c,start:s.time,at:s.time+.12+E.distance(u,v)*.065+i*.055,amount,crit,flurry:true,lastArrow:i===2});u.asheShots--;u.traitStacks.Flurry=u.asheShots;if(!u.asheShots){u.effects=u.effects.filter(e=>e.key!=="ashe:as");u.manaLockedUntil=s.time+.12+E.distance(u,v)*.065+.11}return true}}
}
for(const u of s.units){if(u.champ==="DA_19_Ahri"){u.foxFires=6;u.traitStacks??={};u.traitStacks.FoxFire=6}if(u.champ==="DA_AkaliKDA19")E.on(u,"tick",()=>{for(const v of enemies(s,u,E)){const painted=u.paintedEnemies?.has(v.id)||u.paintedHexes?.has(v.r*E.W+v.c);E.effect(s,v,{kind:"stat",stat:"vulnerable",value:painted?.1:0,duration:.1,key:"akali:paint:"+u.id})}})}for(const u of s.units)if(u.champ==="DA_Locke19"){u.marks={};E.on(u,"attackHit",({target})=>E.spell(s,u,target,ap(E,u,[50,75,500]),"magic",{canCrit:false}))}}
root.TFTSkills=skills;root.TFTSkillKit={timings,base,setup,zone,jump,line,area,target,akaliRoute};
})(globalThis);