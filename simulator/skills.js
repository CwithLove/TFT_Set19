(function(root){"use strict";
const timings={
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
const enemies=(s,u,E)=>E.living(s).filter(v=>v.side!==u.side&&!E.has(v,"untargetable")),target=(s,u,E)=>enemies(s,u,E).sort((a,b)=>(b.id===u.target)-(a.id===u.target)||E.distance(u,a)-E.distance(u,b)||a.id-b.id)[0];
const area=(s,u,E,p,r)=>enemies(s,u,E).filter(v=>E.distance(p,v)<=r);
function jump(s,u,E,v,duration){const occupied=new Set(E.living(s).filter(x=>x!==u).map(x=>x.r*E.W+x.c));const p=E.neighbors(v).filter(p=>!occupied.has(p.r*E.W+p.c)).sort((a,b)=>E.distance(u,a)-E.distance(u,b)||a.r-b.r||a.c-b.c)[0];if(!p)return false;u.motion={r:u.r,c:u.c,start:s.time,end:s.time+duration,jump:true};u.r=p.r;u.c=p.c;return true}
function line(s,u,E,start,end){const xy=p=>({x:p.c+(p.r&1)*.5,y:p.r*.8660254}),a=xy(start),b=xy(end),dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;return enemies(s,u,E).filter(v=>{const p=xy(v),t=len?((p.x-a.x)*dx+(p.y-a.y)*dy)/len:0;return t>=0&&t<=1&&Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)<=.48})}
function zone(s,u,E,p,r,seconds,interval,fn){s.zones.push({r:p.r,c:p.c,radius:r,start:s.time,end:s.time+seconds,side:u.side});for(let t=interval;t<=seconds+1e-8;t+=interval)E.schedule(s,u,t,()=>fn(area(s,u,E,p,r)),{persist:true})}
// Akali: search straight hex rays originating no further than one hex away.
function akaliRoute(s,u,E){
 const vs=enemies(s,u,E),origin={r:u.r,c:u.c},key=p=>p.r*E.W+p.c;
 const byCell=new Map(vs.map(v=>[key(v),v])),occupied=new Set(E.living(s).filter(v=>v!==u).map(key));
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
const skills={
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
function base(s,E){for(const u of s.units){const t=timings[u.champ];if(!t)continue;u.attackMana=t.attackMana;u.manaRegen+=t.regen||0}}
function setup(s,E){for(const u of s.units){if(u.champ==="DA_19_Ahri"){u.foxFires=6;u.traitStacks??={};u.traitStacks.FoxFire=6}if(u.champ==="DA_AkaliKDA19")E.on(u,"tick",()=>{for(const v of enemies(s,u,E)){const painted=u.paintedEnemies?.has(v.id)||u.paintedHexes?.has(v.r*E.W+v.c);E.effect(s,v,{kind:"stat",stat:"vulnerable",value:painted?.1:0,duration:.1,key:"akali:paint:"+u.id})}})}for(const u of s.units)if(u.champ==="DA_Locke19"){u.marks={};E.on(u,"attackHit",({target})=>E.spell(s,u,target,ap(E,u,[50,75,500]),"magic",{canCrit:false}))}}
root.TFTSkills=skills;root.TFTSkillKit={timings,base,setup,zone,jump,line,area,target,akaliRoute};
})(globalThis);