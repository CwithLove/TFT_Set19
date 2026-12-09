(function(root){
"use strict";
const W=7,H=8;
const cube=(r,c)=>{const x=c-(r-(r&1))/2,z=r;return [x,-x-z,z]};
const distance=(a,b)=>{const x=cube(a.r,a.c),y=cube(b.r,b.c);return Math.max(...x.map((v,i)=>Math.abs(v-y[i])))};
const neighbors=p=>[[0,-1],[0,1],[-1,(p.r&1)-1],[-1,p.r&1],[1,(p.r&1)-1],[1,p.r&1]].map(([dr,dc])=>({r:p.r+dr,c:p.c+dc})).filter(x=>x.r>=0&&x.r<H&&x.c>=0&&x.c<W);
const key=p=>p.r*W+p.c;
const pairDistance=(a,b)=>{const dx=a.c+(a.r&1)*.5-b.c-(b.r&1)*.5,dy=(a.r-b.r)*Math.sqrt(3)/2;return Math.hypot(dx,dy)};
const compareTargets=(u,a,b)=>distance(u,a)-distance(u,b)||pairDistance(u,a)-pairDistance(u,b)||key(a)-key(b)||a.id-b.id;
const occupiedCells=(s,u)=>new Set(living(s).filter(v=>v!==u).flatMap(v=>[key(v),...(v.returnCell?[key(v.returnCell)]:[])]));
// Search reachable attack positions once, rather than choosing an enemy by straight-line distance.
function plan(u,targets,occupied){
 const xy=p=>({x:p.c+(p.r&1)*.5,y:p.r*Math.sqrt(3)/2}),origin=xy(u);
 const compare=(a,b)=>{for(let i=0;i<a.length;i++){if(Math.abs(a[i]-b[i])>1e-9)return a[i]-b[i]}return 0};
 let best=null;
 for(const v of targets){
 const dest=xy(v),dx=dest.x-origin.x,dy=dest.y-origin.y,len=Math.hypot(dx,dy)||1;
 const deviation=p=>{const q=xy(p);return Math.abs((q.x-origin.x)*dy-(q.y-origin.y)*dx)/len};
 const heading=p=>{const q=xy(p),x=q.x-origin.x,y=q.y-origin.y;return 1-(x*dx+y*dy)/(len*(Math.hypot(x,y)||1))};
 // Compute minimum remaining steps from every reachable attack cell.
 const dist=new Map(),queue=[];
 for(let r=0;r<H;r++)for(let c=0;c<W;c++){const p={r,c},k=key(p);if(!occupied.has(k)&&distance(p,v)<=u.range){dist.set(k,0);queue.push(p)}}
 for(let i=0;i<queue.length;i++){const p=queue[i];for(const n of neighbors(p)){const k=key(n);if(occupied.has(k)||dist.has(k))continue;dist.set(k,dist.get(key(p))+1);queue.push(n)}}
 const shortest=dist.get(key(u));if(shortest===undefined)continue;
 let first=null;
 if(shortest>0){
 const candidates=neighbors(u).filter(n=>!occupied.has(key(n))&&dist.get(key(n))===shortest-1);
 candidates.sort((a,b)=>compare([heading(a),deviation(a),distance(a,v),pairDistance(a,v),key(a)],[heading(b),deviation(b),distance(b,v),pairDistance(b,v),key(b)]));
 first=candidates[0];if(!first)continue;
 }
 // Preserve target selection by reachability; the first step follows the direct heading.
 const rank=[shortest,distance(u,v),pairDistance(u,v),first?heading(first):0,key(v),v.id];
 if(!best||compare(rank,best.rank)<0)best={p:first||{r:u.r,c:u.c},first,steps:shortest,target:v,rank};
 }return best;
}
function path(u,target,occupied){return plan(u,[target],occupied)?.first||null}
function mitigation(value){return value>=0?100/(100+value):2-100/(100-value)}
// V0.2: shared effect API. Numerical defaults are provisional, not Riot's engine.
const DEFAULTS=Object.freeze({attackMana:10,damageManaRate:.03,damageManaCap:10,castLock:1,critChance:.25,critMultiplier:1.4});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const living=s=>s.units.filter(u=>u.hp>0);
const ordinaryMana=u=>u.maxMana>4;
function emit(s,kind,u,extra={}){s.events.push({kind,id:u.id,t:s.time,...extra})}
function create(placements,champions,seed=12345,options={}){
 let rng=seed>>>0;const random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296};
 const makeUnit=(p,i)=>{const c=p.champ==='__dummy'?{name:'Training Dummy',traits:[],role:'ADTank',stats:{hp:Math.max(1,p.dummyHp||100000),ad:0,as:1,armor:p.dummyArmor??0,mr:p.dummyMR??0,range:1},mana:{start:0,max:0}}:champions[p.champ],st=c.stats,m=c.mana||{},hp=st.hpStars?.[p.star-1]??st.hp,ad=st.adStars?.[p.star-1]??st.ad;
 return {...p,items:[...p.items],traits:[...(c.traits||[])],role:c.role,id:i,name:c.name,
 hp,maxHp:hp,baseHp:hp,ad,baseAd:ad,as:st.as||.65,baseAs:st.as||.65,armor:st.armor??0,mr:st.mr??0,range:st.hexRange??st.range??1,
 mana:m.start??0,maxMana:m.max??0,manaRegen:0,attackMana:DEFAULTS.attackMana,manaLockedUntil:0,castLock:DEFAULTS.castLock,
 ap:100,crit:DEFAULTS.critChance,critMultiplier:DEFAULTS.critMultiplier,precision:false,damageAmp:0,durability:0,omnivamp:0,healAmp:0,shieldAmp:0,
 attackAt:0,moveAt:0,damage:0,taken:0,shield:0,shields:[],heal:0,shieldGranted:0,shieldAbsorbed:0,stunUntil:0,casts:0,attacks:0,target:null,
 effects:[],counters:{},hooks:{}}};const units=placements.map(makeUnit);
 const s={units,random,champions,stage:Math.max(2,Math.min(7,Number(options.stage)||4)),gold:[...(options.gold||[0,0])],goldEarned:[0,0],levels:options.levels||[8,8],traitConfig:options.traitConfig||[{},{}],time:0,shots:[],jobs:[],zones:[],events:[],winner:null,skills:{...(root.TFTSkills||{}),...(options.skills||{})},rules:{...DEFAULTS,...(options.rules||{})},modifiers:options.modifiers||[]};
 if(options.prepare)options.prepare(s,api,makeUnit);if(root.TFTSkillKit)root.TFTSkillKit.base(s,api);for(const fn of s.modifiers)fn(s,api);if(root.TFTSkillKit)root.TFTSkillKit.setup(s,api);
 for(const u of units){u.hp=u.maxHp;u.mana=clamp(u.mana,0,u.maxMana)}
 return s;
}
function stat(u,k){const mods=u.effects.filter(e=>e.kind==="stat"&&e.stat===k).map(e=>e.value);const value=(Number(u[k])||0)+(["shred","sunder","wound"].includes(k)?Math.max(0,...mods):mods.reduce((a,b)=>a+b,0));if(u.jhinConvert){if(k==="as")return u.baseAs;if(k==="ad"){const rawAS=u.as+u.effects.filter(e=>e.kind==="stat"&&e.stat==="as").reduce((n,e)=>n+e.value,0);return (value+u.baseAd*.8*Math.max(0,rawAS/u.baseAs-1))*(1+(u.adAmp||0))}}if(k==="as"&&Number.isFinite(u.asLock))return u.asLock;if(u.convertBonusToAP){if(k==="ad")return u.baseAd;if(k==="as")return u.baseAs;if(k==="ap"){const ad=(u.ad-u.baseAd)+u.effects.filter(e=>e.kind==="stat"&&e.stat==="ad").reduce((n,e)=>n+e.value,0),as=(u.as-u.baseAs)+u.effects.filter(e=>e.kind==="stat"&&e.stat==="as").reduce((n,e)=>n+e.value,0);return (value+100*Math.max(0,u.baseAd>0?ad/u.baseAd:(u.bonusADPct||0))+100*Math.max(0,as/u.baseAs))*(1+(u.apAmp||0))}}if(k==="ad"||k==="ap")return value*(1+(u[k+"Amp"]||0));return value}
function has(u,kind){return u.effects.some(e=>e.kind===kind)}
function mana(s,u,n,{ignoreLock=false}={}){if(u.hp<=0||!ordinaryMana(u)||(!ignoreLock&&s.time<u.manaLockedUntil))return 0;const before=u.mana;u.mana=clamp(u.mana+n*(1+(u.manaGainAmp||0)),0,u.maxMana);return u.mana-before}
function heal(s,source,u,amount){if(u.hp<=0)return 0;const reduction=clamp(stat(u,"wound"),0,1);const n=Math.min(u.maxHp-u.hp,Math.max(0,amount*(1+stat(u,"healAmp"))*(1-reduction)));u.hp+=n;u.healReceived=(u.healReceived||0)+n;if(source)source.heal+=n;if(n>0)emit(s,"heal",u,{amount:Math.round(n)});return n}
function syncShield(u){u.shield=u.shields.reduce((n,x)=>n+x.amount,0)}
function shield(s,source,u,amount,duration=4){if(u.hp<=0)return 0;let n=Math.max(0,amount*(1+stat(u,"shieldAmp")));if(u.shieldConversion){const hp=n*Math.min(1,u.shieldConversion);u.maxHp+=hp;u.hp+=hp;n-=hp;}if(n<=0)return 0;u.shields.push({amount:n,expires:s.time+Math.max(0,duration)});syncShield(u);u.shieldReceived=(u.shieldReceived||0)+n;if(source)source.shieldGranted+=n;emit(s,"shield",u,{amount:Math.round(n)});return n}
function effect(s,u,e){if(u.hp<=0)return false;if(u.statusImmune&&((e.kind==="burn")||(e.kind==="stat"&&["wound","slow"].includes(e.stat))))return false;const entry={...e,expires:s.time+Math.max(0,e.duration??0)};if(e.key)u.effects=u.effects.filter(x=>x.key!==e.key);u.effects.push(entry);return true}
function stun(s,u,duration,source=null,kind='stun'){if(u.hp<=0||has(u,"unstoppable")||has(u,"ccImmune"))return false;u.stunUntil=Math.max(u.stunUntil,s.time+Math.max(0,duration));if(kind==="knockup"){u.knockupStart=s.time;u.knockupEnd=s.time+Math.max(0,duration)}emit(s,"stun",u,{amount:kind==="knockup"?"Knock-up":"Stun"});if(source)hook(s,source,"stunned",{target:u});return true}
function hook(s,u,name,payload){const fn=u.hooks[name];if(typeof fn==="function")fn(payload,s,api);else if(Array.isArray(fn))for(const f of fn)f(payload,s,api)}
function on(u,name,fn){if(!u.hooks[name])u.hooks[name]=[];u.hooks[name].push(fn)}
function hit(s,u,v,amount,type="physical",critical=false,opts={}){
 if(v.hp<=0||(opts.kind==='attack'&&has(v,'attackUntargetable'))||has(v,'invulnerable')||!Number.isFinite(amount)||amount<=0)return 0;
 const crit=opts.canCrit? s.random()<clamp(stat(u,"crit"),0,1):critical;
 const raw=amount*(opts.canCrit&&crit?stat(u,"critMultiplier"):1)*(u.damageScale??1)*(opts.fixed?1:1+.15*(u.marks?.[v.id]||0));
 const resist=type==="magic"?stat(v,"mr")*(1-clamp(stat(v,"shred"),0,1)):stat(v,"armor")*(1-clamp(stat(v,"sunder"),0,1));
 const mult=type==="true"?1:mitigation(resist*(1-clamp(opts.penetration||0,0,1)));
 let dmg=Math.max(0,raw*(1+stat(u,"damageAmp")+(String(v.role).endsWith("Tank")?(u.tankAmp||0):0))*(1-clamp(stat(u,"weaken"),0,1))*(1+stat(v,"vulnerable"))*mult*(type==="true"?1:1-clamp(stat(v,"durability"),0,.95)));
 if(opts.fixed)dmg=raw;if(opts.kind==="spell"&&!opts.fixed)dmg*=1-clamp(v.abilityReduction||0,0,.95);if(v.redirectTo?.hp>0&&!opts.redirected){const redirected=dmg*clamp(v.redirectPct||0,0,1);dmg-=redirected;hit(s,u,v.redirectTo,redirected,type,false,{kind:"redirect",fixed:true,redirected:true,noHooks:true})}if(opts.kind==="attack")dmg*=1-clamp(v.attackReduction||0,0,.95);const execute=u.executeThreshold&&(opts.kind==="attack"||opts.kind==="spell")&&(v.hp-Math.max(0,dmg-v.shield))/v.maxHp<u.executeThreshold;if(execute)dmg=Math.max(dmg,v.hp+v.shield);let remaining=dmg;v.shields.sort((a,b)=>a.expires-b.expires);for(const sh of v.shields){const blocked=Math.min(sh.amount,remaining);sh.amount-=blocked;remaining-=blocked;v.shieldAbsorbed+=blocked;if(remaining<=0)break}v.shields=v.shields.filter(x=>x.amount>1e-8);syncShield(v);
 const absorbed=dmg-remaining;if(v.delayDamage&&!opts.delayed){const delayed=remaining*v.delayDamage;remaining-=delayed;(v.deferred??=[]).push({source:u,amount:delayed,remaining:4});}const loss=Math.min(v.hp,opts.nonlethal?Math.min(remaining,Math.max(0,v.hp-1)):remaining),total=loss+absorbed;v.hp=Math.max(0,v.hp-loss);u.damage+=total;v.taken+=total;if(loss>0)v.rewindDamage?.(loss);
 if(absorbed>0)emit(s,"shieldHit",v,{amount:Math.round(absorbed),crit,type,split:loss>0});
 if(loss>0)emit(s,"hit",v,{amount:Math.round(loss),crit,type});
 if(loss>0)mana(s,v,Math.min(s.rules.damageManaCap,loss*s.rules.damageManaRate));
 if(total>0&&u.hp>0&&stat(u,"omnivamp")>0)heal(s,u,u,total*stat(u,"omnivamp"));
 const payload={source:u,target:v,amount:total,hpDamage:loss,absorbed,executed:!!execute,overkill:Math.max(0,remaining-loss),type,crit,kind:opts.kind||"damage"};
 if(!opts.noHooks){hook(s,u,"damage",payload);hook(s,v,"damaged",payload)}if(v.hp<=0&&!v.deathNotified){v.deathNotified=true;hook(s,u,"kill",payload);hook(s,v,"death",payload)}
 return total;
}
function spell(s,u,v,amount,type="magic",options={}){return hit(s,u,v,amount,type,false,{...options,kind:"spell",canCrit:options.canCrit??!!u.precision})}
function tick(s,u,dt){for(const x of u.deferred||[]){const elapsed=Math.min(dt,x.remaining),n=x.amount*elapsed/Math.max(x.remaining,1e-8);x.remaining-=elapsed;x.amount-=n;hit(s,x.source,u,n,"true",false,{kind:"delayed",delayed:true,nonlethal:true,noHooks:true});}u.deferred=(u.deferred||[]).filter(x=>x.remaining>1e-8);u.effects=u.effects.filter(e=>e.expires>s.time||e.kind==="burn"&&e.next<=e.expires+1e-8&&e.next<=s.time);for(const sh of u.shields)if(sh.decay)sh.amount=Math.max(0,sh.amount-sh.decay*dt);u.shields=u.shields.filter(x=>x.expires>s.time&&x.amount>1e-8);syncShield(u);if(stat(u,"manaRegen"))mana(s,u,stat(u,"manaRegen")*dt);for(const b of u.effects.filter(e=>e.kind==="burn")){if(s.time+1e-8>=b.next&&b.next<=b.expires+1e-8){b.next+=1;hit(s,b.source,u,u.maxHp*b.value,"true",false,{kind:"burn",noHooks:true})}}hook(s,u,"tick",{unit:u,dt})}
function launch(s,u,v,amount,crit){s.shots.push({from:u.id,to:v.id,r:u.r,c:u.c,tr:v.r,tc:v.c,start:s.time,at:s.time+.12+distance(u,v)*.065,amount,crit})}
function schedule(s,u,delay,fn,{persist=false}={}){s.jobs.push({at:s.time+Math.max(0,delay),u,fn,persist});}
function projectile(s,u,v,delay,fn,style='magic'){s.shots.push({from:u.id,to:v.id,r:u.r,c:u.c,tr:v.r,tc:v.c,start:s.time,at:s.time+Math.max(.025,delay),skill:true,fn,style});}
function step(s,dt){
 if(s.winner!==null||!Number.isFinite(dt)||dt<=0)return;s.time+=dt;
 for(const u of living(s))tick(s,u,dt);const due=s.jobs.filter(j=>j.at<=s.time+1e-8).sort((a,b)=>a.at-b.at);s.jobs=s.jobs.filter(j=>j.at>s.time+1e-8);for(const j of due)if(j.persist||j.u.hp>0)j.fn();s.zones=s.zones.filter(z=>z.end>s.time);
 for(const shot of s.shots){if(shot.done||shot.at>s.time)continue;shot.done=true;const u=s.units[shot.from],v=s.units[shot.to];if(shot.skill){shot.fn(v);continue;}if(v.hp>0&&!has(v,"attackUntargetable")){const n=hit(s,u,v,shot.amount,"physical",shot.crit,{kind:"attack"});if(!shot.flurry||shot.lastArrow)hook(s,u,"attackHit",{source:u,target:v,amount:n,crit:shot.crit})}}s.shots=s.shots.filter(x=>!x.done);
 for(const u of living(s)){if(u.champ==='__dummy'||u.hp<=0||u.stunUntil>s.time||u.actionLockedUntil>s.time||u.motion&&s.time<u.motion.end)continue;
 const foes=living(s).filter(v=>v.side!==u.side&&!has(v,"untargetable")).sort((a,b)=>compareTargets(u,a,b));if(!foes.length)continue;
 const skill=s.skills[u.skillKey||u.champ],canCast=typeof skill==="function"&&ordinaryMana(u)&&u.mana>=u.maxMana&&s.time>=u.manaLockedUntil;
 if(canCast){u.mana=0;u.casts++;const timing=root.TFTSkillKit?.timings[u.champ];u.manaLockedUntil=s.time+(timing?.manaLock??u.castLock);u.actionLockedUntil=s.time+(timing?.cast??0);emit(s,"cast",u,{amount:"CAST"});const context={manaSpent:u.maxMana,state:s,unit:u,enemies:foes,allies:living(s).filter(v=>v.side===u.side),api,hit:(v,n,t,o)=>spell(s,u,v,n,t,o)};hook(s,u,"cast",context);for(const v of living(s).filter(v=>v.side!==u.side))hook(s,v,"enemyCast",context);if(u.hp>0)skill(context);continue}
 let attackable=foes.filter(v=>!has(v,"attackUntargetable"));if(!attackable.length)continue;const taunt=u.effects.filter(e=>e.kind==="taunt"&&e.expires>s.time).at(-1),forced=taunt&&attackable.find(v=>v.id===taunt.source);if(forced)attackable=[forced];
 let v=attackable.find(v=>v.id===u.target&&distance(u,v)<=u.range)||attackable.find(v=>distance(u,v)<=u.range);
 if(!v){if(s.time<u.moveAt)continue;const occupied=occupiedCells(s,u);const route=plan(u,attackable,occupied);if(!route)continue;v=route.target;u.target=v.id;if(u.pullTarget&&distance(u,v)>1){const p=neighbors(u).filter(n=>!occupied.has(key(n))).sort((a,b)=>distance(a,v)-distance(b,v)||key(a)-key(b))[0];if(p){v.r=p.r;v.c=p.c;v.motion=null}}if(distance(u,v)>u.range){if(route.first){const duration=.55/(u.moveSpeed||1);u.motion={r:u.r,c:u.c,start:s.time,end:s.time+duration};u.r=route.first.r;u.c=route.first.c;u.moveAt=s.time+duration}continue}}
 u.target=v.id;
 if(u.champ==="DA_Sona19"||s.time<u.attackAt)continue;
 if(u.randomTarget){const targets=attackable.filter(x=>distance(u,x)<=u.range);if(targets.length)v=targets[Math.floor(s.random()*targets.length)]}u.attackAt=s.time+1/Math.max(.1,stat(u,"as"));u.target=v.id;u.attacks++;
 const crit=s.random()<clamp(stat(u,"crit"),0,1),amount=stat(u,"ad")*(crit?stat(u,"critMultiplier"):1);
 mana(s,u,u.attackMana);hook(s,u,"attack",{source:u,target:v,amount,crit});if(!u.replaceAttack?.(v,crit))launch(s,u,v,amount,crit);
 }
 const sides=[0,1].map(side=>living(s).some(u=>u.side===side));if(!sides[0]||!sides[1]||s.time>=60)s.winner=sides[0]&&!sides[1]?0:sides[1]&&!sides[0]?1:-1;s.events=s.events.filter(e=>s.time-e.t<.8);
}
function spawn(s,source,p,stats){const occupied=occupiedCells(s,null);const candidates=[];for(let r=0;r<H;r++)for(let c=0;c<W;c++)if(!occupied.has(key({r,c})))candidates.push({r,c});const pos=candidates.sort((a,b)=>distance(a,p)-distance(b,p)||key(a)-key(b))[0];if(!pos)return null;const u={...source,...stats,...pos,id:s.units.length,uid:'summon-'+s.units.length,side:source.side,summon:true,traits:[],items:[],effects:[],hooks:{},counters:{},traitStacks:{},itemStacks:[],shields:[],shield:0,shieldGranted:0,shieldAbsorbed:0,shieldReceived:0,healReceived:0,heal:0,damage:0,taken:0,casts:0,attacks:0,target:null,deathNotified:false,motion:null,stunUntil:0,attackAt:s.time,moveAt:s.time,manaLockedUntil:0,redirectTo:null,redirectPct:0,delayDamage:0,deferred:[],executeThreshold:0,omnivamp:0,healAmp:0,shieldAmp:0,precision:false,damageAmp:0,durability:0,crit:.25,critMultiplier:1.4,attackMana:10,manaRegen:0,ap:100,mana:0,maxMana:0,role:'ADTank',range:1,baseAs:stats.as,baseAd:stats.ad,baseHp:stats.maxHp,hp:stats.maxHp};for(const k of ['asLock','convertBonusToAP','pullTarget','randomTarget','statusImmune','adAmp','apAmp','tankAmp','attackReduction','shieldConversion','abilityReduction','moveSpeed','manaGainAmp','mounted','encoreFactor'])delete u[k];delete u.marks;delete u.foxFires;delete u.foxVisible;delete u.actionLockedUntil;delete u.damageScale;delete u.cloneOf;delete u.band;delete u.skillKey;delete u.replaceAttack;delete u.annieShield;delete u.asheShots;delete u.chakrams;delete u.returnCell;delete u.rewindDamage;delete u.rewinds;delete u.mundoPumped;delete u.mundoAuraUntil;delete u.eliseSpider;delete u.eveShrouded;delete u.gragasToken;delete u.gragasUntil;delete u.gravesShots;delete u.gravesPending;delete u.gwenLastTarget;delete u.illaoiFame;delete u.illaoiPlatinum;delete u.fame;delete u.jhinConvert;delete u.jannaStorm;delete u.ksanteShield;s.units.push(u);return u}
const api={schedule,projectile,spawn,notifyAttackHit:(s,u,payload)=>hook(s,u,"attackHit",payload),has,W,H,distance,pairDistance,compareTargets,occupiedCells,neighbors,path,plan,create,step,hit,spell,mitigation,stat,mana,heal,shield,effect,stun,on,living,DEFAULTS};
root.TFTCombat=api;
})(typeof globalThis!=="undefined"?globalThis:window);
