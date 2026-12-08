(function(root){"use strict";
// Passive parameters: Mobalytics Set 19, checked 2026-12-08. Flat stats inherited from prototype remain provisional.
const definitions={
DA_WarmogsArmor:{hp:600,hpPct:.18},
DA_GargoyleStoneplate:{armor:30,mr:30,gargoyle:10},
DA_GuinsoosRageblade:{ap:10,asPct:.10,timeStack:.07},
DA_Deathblade:{adPct:.60,adAmp:.15},
DA_RabadonsDeathcap:{ap:50,apAmp:.15},
DA_InfinityEdge:{adPct:.35,crit:.35,precision:true},
DA_JeweledGauntlet:{ap:35,crit:.35,precision:true},
DA_SpearOfShojin:{adPct:.15,ap:15,attackMana:5},
DA_Bloodthirster:{adPct:.15,ap:15,mr:20,omnivamp:.20,lowShield:.25,threshold:.5,triggerVamp:.15},
DA_TitansResolve:{armor:20,asPct:.10,titan:true},
DA_SpiritVisage:{hp:300,mr:20,missingHeal:.02},
DA_Component_BFSword:{adPct:.10},DA_Component_RecurveBow:{asPct:.10},
DA_Component_NeedlesslyLargeRod:{ap:10},DA_Component_TearOfTheGoddess:{manaRegen:1},
DA_Component_ChainVest:{armor:20},DA_Component_NegatronCloak:{mr:20},
DA_Component_GiantsBelt:{hp:150},DA_Component_SparringGloves:{crit:.20},
DA_AdaptiveHelm:{"manaGainAmp":0.15,"roleBonus":[30,0.1]},
DA_AdaptiveHelm_Radiant:{"manaGainAmp":0.3,"roleBonus":[80,0.35]},
DA_ArchangelsStaff:{"apInterval":5,"apStack":20},
DA_ArchangelsStaffRadiant:{"apInterval":5,"apStack":40},
DA_GuinsoosRagebladeRadiant:{"timeStack":0.16},
DA_Quicksilver:{"timeStack":0.03,"unstoppable":18},
DA_QuicksilverRadiant:{"timeStack":0.06,"unstoppable":45},
DA_KrakensFury:{"kraken":0.035,"krakenAS":0.15},
DA_KrakensFury_Radiant:{"kraken":0.07,"krakenAS":0.3},
DA_WarmogsArmorRadiant:{"hpPct":0.36},
DA_SpiritVisage_Radiant:{"missingHeal":0.04},
DA_TitansResolve_Radiant:{"titan":true,"titanPower":0.04,"titanHP":0.3},
DA_BloodthirsterRadiant:{"lowShield":0.5,"threshold":0.5,"triggerVamp":0.3},
DA_GargoyleStoneplate_Radiant:{"gargoyle":20},
DA_DeathbladeRadiant:{"adAmp":0.3},
DA_RabadonsDeathcap_Radiant:{"apAmp":0.3},
DA_GiantSlayer:{"tankAmp":0.15},
DA_GiantSlayer_Radiant:{"tankAmp":0.3},
DA_SpearOfShojinRadiant:{"attackMana":10},
DA_BlueBuff:{"mana":10},
DA_BlueBuffRadiant:{"mana":20},
DA_DragonsClaw:{"hpPct":0.06,"maxHeal":0.025},
DA_DragonsClawRadiant:{"hpPct":0.28,"maxHeal":0.05},
DA_Crownguard:{"healAmp":0.2,"shieldAmp":0.2,"startShield":0.2},
DA_CrownguardRadiant:{"healAmp":0.5,"shieldAmp":0.5,"startShield":0.3},
DA_JeweledGauntletRadiant:{"precision":true},
DA_InfinityEdgeRadiant:{"precision":true},
DA_NashorsTooth:{"nashor":2},
DA_NashorsToothRadiant:{"nashor":4},
DA_SteadfastHeart:{"heart":[0.05,0.15]},
DA_SteadfastHeartRadiant:{"heart":[0.1,0.3]},
DA_LastWhisper:{"sunder":3},
DA_LastWhisperRadiant:{"sunder":60},
DA_VoidStaff:{"shred":5},
DA_VoidStaffRadiant:{"shred":60},
DA_HextechGunblade:{"allyHeal":0.2},
DA_HextechGunbladeRadiant:{"allyHeal":0.4},
DA_Artifact_NavoriFlickerblade:{"flicker":true},
DA_Artifact_SilvermereDawn:{"asLock":0.5,"stunAttack":0.8,"unstoppable":60},
DA_Artifact_StatikkShiv:{"shiv":true},
DA_Artifact_MogulsMail:{"mogul":true},
DA_Artifact_RapidFireCannon:{"range":1,"rangeKill":1},
DA_Artifact_SeekersArmguard:{"seeker":20},
DA_Artifact_Hullcrusher:{"hull":true},
DA_Artifact_LightshieldCrest:{"lightshield":true},
DA_Item_Artifact_TalismanOfAscension:{"ascension":true},
DA_Artifact_TitanicHydra:{"hydra":true},
DA_BrambleVest:{"hpPct":0.06,"bramble":[0.05,100]},
DA_BrambleVestRadiant:{"hpPct":0.12,"bramble":[0.1,200]},
DA_EdgeOfNight:{"escape":0.15},
DA_EdgeOfNightRadiant:{"escape":1},
DA_Evenshroud:{"aura":["sunder",2],"earlyResist":[15,15]},
DA_EvenshroudRadiant:{"aura":["sunder",3],"earlyResist":[50,20]},
DA_IonicSpark:{"aura":["shred",2],"zap":1.5},
DA_IonicSparkRadiant:{"aura":["shred",2],"zap":3},
DA_Morellonomicon:{"burn":[0.01,10]},
DA_MorellonomiconRadiant:{"burn":[0.02,10]},
DA_RedBuff:{"burn":[0.01,5]},
DA_RedBuffRadiant:{"burn":[0.02,5]},
DA_ProtectorsVow:{"mana":20,"vow":[15,0.2]},
DA_ProtectorsVowRadiant:{"mana":40,"vow":[30,0.5]},
DA_SteraksGage:{"sterak":[0.4,4]},
DA_SteraksGageRadiant:{"sterak":[0.8,6]},
DA_StrikersFlail:{"flail":0.05},
DA_StrikersFlailRadiant:{"flail":0.1},
DA_SunfireCape:{"hpPct":0.08,"sunfire":0.01},
DA_SunfireCape_Radiant:{"hpPct":0.16,"sunfire":0.02},
DA_HandOfJusticeRadiant:{"justice":[0.35,0.25]},
DA_Artifact_BlightingJewel:{"jewel":true},
DA_Artifact_CappaJuice:{"hat":true},
DA_Artifact_Dawncore:{"dawncore":true},
DA_Artifact_DeathsDefiance:{"delayDamage":0.5},
DA_Artifact_Fishbones:{"range":2,"randomTarget":true},
DA_Artifact_ForbiddenIdol:{"shieldConversion":0.4},
DA_Artifact_GoldCollector:{"executeThreshold":0.12},
DA_Artifact_HellfireHatchet:{"hatchet":true},
DA_Artifact_HorizonFocus:{"horizon":true},
DA_Artifact_LudensTempest:{"luden":true},
DA_Artifact_Manazane:{"manazane":true},
DA_Artifact_Mittens:{"mittens":true},
DA_Artifact_VoidGauntlet:{"voidGauntlet":true},
DA_Artifact_ZhonyasParadox:{"zhonya":true},
DA_HandOfJustice:{justice:[.18,.12]},
DA_Artifact_AegisOfDawn:{aegis:"armor"},
DA_Artifact_AegisOfDusk:{aegis:"mr"},
DA_Artifact_WitsEnd:{wits:true},
DA_Artifact_EternalPact:{pact:true},
DA_Artifact_GamblersBlade:{gamble:true,asPct:.55},
DA_Artifact_InfinityForce:{hp:300,adPct:.30,ap:30,armor:30,mr:30,asPct:.30},
DA_Artifact_LichBane:{lich:true},
DA_Artifact_TheIndomitable:{hp:500,armor:20,mr:20,hpPct:.15,unstoppable:60,indomitable:true},
DA_ChaliceOfPower:{hp:150,chalice:true},
DA_RanduinsOmen:{hp:150,randuin:true},
DA_ZekesHerald:{hp:150,zeke:true}
};
// Flat stat assignments cross-checked against TFT Tools; unlabeled stat icons require visual confirmation.
const statOverrides={"DA_Deathblade":{"adPct":0.6},"DA_RabadonsDeathcap":{"ap":60},"DA_WarmogsArmor":{"hp":550},"DA_GargoyleStoneplate":{"hp":100,"armor":25,"mr":25},"DA_SpearOfShojin":{"adPct":0.18,"ap":18,"manaRegen":1},"DA_GiantSlayer":{"adPct":0.15,"ap":15,"asPct":0.15,"damageAmp":0.15},"DA_HextechGunblade":{"adPct":0.2,"ap":20,"omnivamp":0.15,"manaRegen":1},"DA_EdgeOfNight":{"adPct":0.1,"ap":10,"armor":20,"asPct":0.15},"DA_SteraksGage":{"hp":300,"adPct":0.45},"DA_RedBuff":{"asPct":0.45,"damageAmp":0.03},"DA_VoidStaff":{"ap":35,"asPct":0.15,"manaRegen":1},"DA_KrakensFury":{"adPct":0.1,"mr":20,"asPct":0.1},"DA_NashorsTooth":{"hp":150,"ap":15,"asPct":0.1,"crit":0.2},"DA_LastWhisper":{"adPct":0.15,"asPct":0.2,"crit":0.2},"DA_ArchangelsStaff":{"ap":30,"manaRegen":1},"DA_Crownguard":{"hp":150,"ap":10,"armor":20},"DA_IonicSpark":{"hp":350,"ap":15,"mr":35},"DA_Morellonomicon":{"hp":150,"ap":20,"manaRegen":1},"DA_BlueBuff":{"adPct":0.15,"ap":15,"manaRegen":6},"DA_ProtectorsVow":{"armor":25,"mr":25,"manaRegen":1},"DA_AdaptiveHelm":{"mr":20,"manaRegen":3},"DA_HandOfJustice":{"crit":0.2,"manaRegen":1},"DA_BrambleVest":{"armor":50},"DA_SunfireCape":{"hp":150,"armor":20},"DA_SteadfastHeart":{"hp":250,"armor":20,"crit":0.2},"DA_DragonsClaw":{"mr":60},"DA_Evenshroud":{"hp":250,"mr":20},"DA_Quicksilver":{"mr":20,"asPct":0.15,"crit":0.2},"DA_StrikersFlail":{"hp":150,"asPct":0.1,"crit":0.2,"damageAmp":0.1},"DA_AdaptiveHelm_Radiant":{"mr":40,"manaRegen":6},"DA_ArchangelsStaffRadiant":{"ap":60,"manaRegen":2},"DA_BloodthirsterRadiant":{"adPct":0.3,"ap":30,"mr":40,"omnivamp":0.4},"DA_BlueBuffRadiant":{"adPct":0.4,"ap":40,"manaRegen":12},"DA_BrambleVestRadiant":{"armor":100},"DA_DeathbladeRadiant":{"adPct":1},"DA_DragonsClawRadiant":{"mr":120},"DA_EdgeOfNightRadiant":{"adPct":0.3,"ap":30,"armor":40,"asPct":0.3},"DA_EvenshroudRadiant":{"hp":500,"mr":40},"DA_GargoyleStoneplate_Radiant":{"hp":400,"armor":50,"mr":50},"DA_GiantSlayer_Radiant":{"adPct":0.3,"ap":30,"asPct":0.3,"damageAmp":0.3},"DA_GuinsoosRagebladeRadiant":{"ap":20,"asPct":0.25},"DA_HandOfJusticeRadiant":{"crit":0.4,"manaRegen":2},"DA_HextechGunbladeRadiant":{"adPct":0.4,"ap":40,"omnivamp":0.3,"manaRegen":2},"DA_InfinityEdgeRadiant":{"adPct":0.75,"crit":0.75},"DA_IonicSparkRadiant":{"hp":700,"ap":30,"mr":70},"DA_JeweledGauntletRadiant":{"ap":75,"crit":0.75},"DA_KrakensFury_Radiant":{"adPct":0.2,"mr":40,"asPct":0.2},"DA_LastWhisperRadiant":{"adPct":0.45,"asPct":0.4,"crit":0.4},"DA_MorellonomiconRadiant":{"hp":300,"ap":35,"manaRegen":2},"DA_ProtectorsVowRadiant":{"armor":50,"mr":50,"manaRegen":2},"DA_QuicksilverRadiant":{"mr":40,"asPct":0.4,"crit":0.4},"DA_RabadonsDeathcap_Radiant":{"ap":115},"DA_RedBuffRadiant":{"asPct":0.8,"damageAmp":0.06},"DA_SpearOfShojinRadiant":{"adPct":0.35,"ap":35,"manaRegen":2},"DA_SpiritVisage_Radiant":{"hp":700,"durability":0.18,"manaRegen":4},"DA_SteadfastHeartRadiant":{"hp":500,"armor":40,"crit":0.4},"DA_SteraksGageRadiant":{"hp":600,"adPct":0.9},"DA_StrikersFlailRadiant":{"hp":300,"asPct":0.2,"crit":0.4,"damageAmp":0.2},"DA_SunfireCape_Radiant":{"hp":300,"armor":40},"DA_TitansResolve_Radiant":{"armor":40,"asPct":0.2},"DA_VoidStaffRadiant":{"ap":75,"asPct":0.3,"manaRegen":2},"DA_WarmogsArmorRadiant":{"hp":1300},"DA_Artifact_AegisOfDawn":{"hp":400,"armor":50},"DA_Artifact_AegisOfDusk":{"hp":400,"mr":70},"DA_Artifact_EternalPact":{"ap":35,"manaRegen":1},"DA_Artifact_Dawncore":{"adPct":0.2,"ap":20,"manaRegen":1},"DA_Artifact_ForbiddenIdol":{"hp":500,"manaRegen":2},"DA_Artifact_Hullcrusher":{"armor":60,"mr":60},"DA_Artifact_LichBane":{"ap":55,"asPct":0.1},"DA_Artifact_LightshieldCrest":{"armor":55,"mr":55},"DA_Artifact_LudensTempest":{"adPct":0.55,"ap":55},"DA_Artifact_Manazane":{"adPct":0.15,"ap":15,"manaRegen":1},"DA_Artifact_MogulsMail":{"hp":300},"DA_Artifact_SilvermereDawn":{"adPct":1.5,"armor":30,"mr":30,"durability":0.3},"DA_Artifact_TitanicHydra":{"hp":300,"adPct":0.2,"asPct":0.2},"DA_Artifact_WitsEnd":{"hp":300,"armor":20,"mr":20,"asPct":0.25},"DA_Artifact_ZhonyasParadox":{"ap":25,"armor":25,"mr":25},"DA_Artifact_HorizonFocus":{"hp":250,"armor":20,"mr":20,"manaRegen":2}};
for(const [id,values] of Object.entries(statOverrides))Object.assign(definitions[id],values);
const gloves=id=>id==="DA_ThiefsGloves"||id==="DA_ThiefsGlovesRadiant";
const normalPool=Object.keys(definitions).filter(id=>!(/Artifact|Radiant|Component|Chalice|Randuin|Zeke/.test(id)));
const radiantPool=Object.keys(definitions).filter(id=>id.includes("Radiant"));
definitions.DA_ThiefsGloves={hp:150,crit:.2};definitions.DA_ThiefsGlovesRadiant={hp:150,crit:.2};
const unique=new Set(["DA_Artifact_DeathsDefiance","DA_Artifact_GamblersBlade","DA_Artifact_GoldCollector","DA_Artifact_MogulsMail","DA_Artifact_VoidGauntlet","DA_Artifact_ZhonyasParadox"]);
function apply(s,E){const after=[];for(const u of s.units){const g=u.items.find(gloves);if(g){const pool=[...(g.includes("Radiant")?radiantPool:normalPool)];u.items=[g];for(let j=0;j<2;j++)u.items.push(pool.splice(Math.floor(s.random()*pool.length),1)[0])}}const gainGold=u=>{s.gold[u.side]++;s.goldEarned[u.side]++};for(const u of s.units){u.itemStacks=u.items.map(id=>{const d=definitions[id];return d?.titan?{count:0,max:25}:d?.kraken?{count:0,max:15}:d?.mogul?{count:0,max:35}:d?.flail?{count:0,max:4}:(d?.timeStack||d?.apStack||d?.flicker||d?.seeker||d?.rangeKill||d?.hat||d?.dawncore||d?.voidGauntlet)?{count:0,max:null}:null});let hp=0,hpPct=0,ad=0,as=0;const start=[];for(const [i,id] of u.items.entries()){const d=definitions[id];if(!d)continue;hp+=d.hp||0;hpPct+=d.hpPct||0;ad+=d.adPct||0;as+=d.asPct||0;for(const k of ["ap","armor","mr","mana","crit","damageAmp","omnivamp","healAmp","shieldAmp","attackMana","manaRegen","range","adAmp","apAmp","tankAmp","manaGainAmp","durability"])u[k]=(u[k]||0)+(d[k]||0);if(d.precision){if(u.precision)u.critMultiplier+=.10;u.precision=true}
if(d.timeStack)E.on(u,"tick",()=>{const n=Math.floor(s.time+1e-8),stack=u.itemStacks[i],delta=n-stack.count;if(delta>0){stack.count=n;u.as+=u.baseAs*d.timeStack*delta}});
if(d.gargoyle)E.on(u,"tick",()=>{const n=E.living(s).filter(v=>v.side!==u.side&&v.target===u.id).length;for(const k of ["armor","mr"])E.effect(s,u,{kind:"stat",stat:k,value:n*d.gargoyle,duration:.15,key:id+i+k})});
if(d.lowShield){let used=false;E.on(u,"damaged",()=>{if(!used&&u.hp>0&&u.hp/u.maxHp<=(d.threshold??.4)){used=true;E.shield(s,u,u,u.maxHp*d.lowShield,5);u.omnivamp+=d.triggerVamp||0}})}
if(d.titan){let stacks=0;const stack=()=>{if(stacks>=25||u.hp<=0)return;stacks++;u.itemStacks[i].count=stacks;u.ad+=u.baseAd*(d.titanPower||.02);u.ap+=100*(d.titanPower||.02);if(stacks===25){const n=u.maxHp*(d.titanHP||.15);u.maxHp+=n;u.hp+=n;E.effect(s,u,{kind:'unstoppable',duration:60});u.stunUntil=s.time}};E.on(u,"attack",stack);E.on(u,"damaged",stack)}
const stack=u.itemStacks[i],foes=()=>E.living(s).filter(v=>v.side!==u.side),allies=()=>E.living(s).filter(v=>v.side===u.side);
const periodic=(seconds,fn)=>{let last=0;E.on(u,"tick",()=>{const n=Math.floor((s.time+1e-8)/seconds);while(last<n){last++;fn()}})};
if(d.apStack)periodic(d.apInterval,()=>{stack.count++;u.ap+=d.apStack});
if(d.missingHeal)periodic(1,()=>E.heal(s,u,u,(u.maxHp-u.hp)*d.missingHeal));
if(d.maxHeal)periodic(2,()=>E.heal(s,u,u,u.maxHp*d.maxHeal));
if(d.kraken)E.on(u,"attack",()=>{if(stack.count<15){stack.count++;u.ad+=u.baseAd*d.kraken;if(stack.count===15)u.as+=u.baseAs*d.krakenAS}});
if(d.unstoppable)start.push(()=>E.effect(s,u,{kind:"unstoppable",duration:d.unstoppable}));
if(d.asLock)u.asLock=d.asLock;
if(d.roleBonus){if(/Tank|Fighter/.test(u.role)){u.armor+=d.roleBonus[0];u.mr+=d.roleBonus[0]}else{ad+=d.roleBonus[1];u.ap+=100*d.roleBonus[1]}}
if(d.startShield)start.push(()=>E.shield(s,u,u,u.maxHp*d.startShield,8));
if(d.nashor)E.on(u,"attack",({crit})=>E.mana(s,u,d.nashor+(crit?2:0)));
if(d.heart)E.on(u,"tick",()=>E.effect(s,u,{kind:"stat",stat:"durability",value:u.hp/u.maxHp>.5?d.heart[1]:d.heart[0],duration:.15,key:id+i}));
if(d.sunder||d.shred)E.on(u,"damage",({target,kind})=>{if(kind!=="attack"&&kind!=="spell")return;const stat=d.sunder?"sunder":"shred";E.effect(s,target,{kind:"stat",stat,value:.3,duration:d[stat],key:"item-"+stat})});
if(d.allyHeal)E.on(u,"damage",({amount})=>{const target=allies().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];if(target)E.heal(s,u,target,amount*d.allyHeal)});
if(d.flicker)E.on(u,"attack",()=>{stack.count++;u.as+=u.baseAs*.04;if(stack.count%3===0){u.ad+=u.baseAd*.02;u.ap+=2}});
if(d.mogul)E.on(u,"damaged",()=>{if(stack.count<35&&u.hp>0){stack.count++;u.armor++;u.mr++;u.maxHp+=3;u.hp+=3;if(stack.count===35){gainGold(u);u.counters["mogul"+i]=s.time+11}}});
if(d.mogul)E.on(u,"tick",()=>{const k="mogul"+i;if(u.counters[k]&&s.time>=u.counters[k]){gainGold(u);u.counters[k]+=11}});
if(d.rangeKill)E.on(u,"kill",()=>{stack.count++;u.range+=d.rangeKill});
if(d.seeker)E.on(u,"kill",()=>{stack.count++;u.armor+=d.seeker;u.mr+=d.seeker;u.ap+=d.seeker});
if(d.stunAttack)E.on(u,"attackHit",({target})=>E.stun(s,target,d.stunAttack,u));
if(d.shiv){let n=0;E.on(u,"attackHit",({target})=>{if(++n%3!==0)return;for(const v of foes().sort((a,b)=>E.distance(a,target)-E.distance(b,target)).slice(0,6))E.hit(s,u,v,15+.35*E.stat(u,"ap"),"magic",false,{kind:"item"})})}
if(d.hull&&allies().every(v=>v===u||E.distance(u,v)>1)){hp+=500;ad+=.15;u.ap+=15}
if(d.lightshield){const cast=v=>E.shield(s,u,v,.7*(E.stat(u,"armor")+E.stat(u,"mr")),5);periodic(3,()=>{const v=allies().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];if(v)cast(v)});E.on(u,"death",()=>allies().forEach(cast))}
if(d.ascension){let used=false;E.on(u,"tick",()=>{if(!used&&s.time>=22){used=true;u.hp+=u.maxHp;u.maxHp*=2;u.manaRegen+=12;u.damageAmp+=1.2}})}
if(d.hydra)E.on(u,"attackHit",({target})=>{for(const v of foes().filter(v=>E.distance(target,v)<=1))E.hit(s,u,v,.02*u.maxHp+.04*E.stat(u,"ad"),"physical",false,{kind:"item"})});
if(d.bramble){u.attackReduction=(u.attackReduction||0)+d.bramble[0];let ready=0;E.on(u,"damaged",({kind})=>{if(kind!=="attack"||s.time<ready||u.hp<=0)return;ready=s.time+2;for(const v of foes().filter(v=>E.distance(u,v)<=1))E.hit(s,u,v,d.bramble[1],"magic",false,{kind:"item"})})}
const onceBelow=(threshold,fn)=>{let used=false;E.on(u,"damaged",()=>{if(!used&&u.hp>0&&u.hp/u.maxHp<=threshold){used=true;fn()}})};
if(d.escape)onceBelow(.4,()=>{u.effects=u.effects.filter(e=>e.kind!=="burn"&&!(e.kind==="stat"&&["wound","sunder","shred","weaken","vulnerable","slow"].includes(e.stat)));u.stunUntil=s.time;E.effect(s,u,{kind:"untargetable",duration:.5});E.heal(s,u,u,(u.maxHp-u.hp)*d.escape)});
if(d.earlyResist)start.push(()=>{for(const k of ["armor","mr"])E.effect(s,u,{kind:"stat",stat:k,value:d.earlyResist[0],duration:d.earlyResist[1],key:id+i+k})});
if(d.aura)E.on(u,"tick",()=>{for(const v of foes().filter(v=>E.distance(u,v)<=d.aura[1]))E.effect(s,v,{kind:"stat",stat:d.aura[0],value:.3,duration:.1,key:"aura-"+d.aura[0]})});
if(d.zap)E.on(u,"enemyCast",({unit,manaSpent})=>{if(E.distance(u,unit)<=2)E.hit(s,u,unit,manaSpent*d.zap,"magic",false,{kind:"item"})});
const burn=(v,pct,duration)=>{if(v.statusImmune)return;const old=v.effects.find(e=>e.kind==="burn");if(old&&old.value>pct)return;E.effect(s,v,{kind:"burn",value:pct,source:u,next:old?.next??s.time+1,duration,key:"burn"});E.effect(s,v,{kind:"stat",stat:"wound",value:.33,duration,key:"wound"})};
if(d.burn)E.on(u,"damage",({target,kind})=>{if(kind==="attack"||kind==="spell")burn(target,...d.burn)});
if(d.sunfire)periodic(2,()=>{const v=foes().filter(v=>E.distance(u,v)<=2).sort((a,b)=>Number(E.has(a,"burn"))-Number(E.has(b,"burn"))||a.id-b.id)[0];if(v)burn(v,d.sunfire,10)});
if(d.vow)onceBelow(.4,()=>{E.mana(s,u,d.vow[0]);E.shield(s,u,u,u.maxHp*d.vow[1],5)});
if(d.sterak)onceBelow(.6,()=>{E.shield(s,u,u,u.maxHp*d.sterak[0],d.sterak[1]);const sh=u.shields.at(-1);if(sh)sh.decay=sh.amount/d.sterak[1]});
if(d.flail){const times=[];E.on(u,"damage",({crit})=>{if(!crit)return;while(times.length&&times[0]<=s.time)times.shift();if(times.length===4)times.shift();times.push(s.time+5)});E.on(u,"tick",()=>{while(times.length&&times[0]<=s.time)times.shift();stack.count=times.length;E.effect(s,u,{kind:"stat",stat:"damageAmp",value:times.length*d.flail,duration:.1,key:id+i})})}
if(d.justice)E.on(u,"tick",()=>{const high=u.hp/u.maxHp>.5;for(const [k,value] of [["ad",u.baseAd*d.justice[0]*(high?2:1)],["ap",100*d.justice[0]*(high?2:1)],["omnivamp",d.justice[1]*(high?1:2)]])E.effect(s,u,{kind:"stat",stat:k,value,duration:.1,key:id+i+k})});
if(d.jewel)E.on(u,"damage",({target,type})=>{if(type==="magic"){if(target.mr<=0)E.mana(s,u,2);else target.mr=Math.max(0,target.mr-3)}});
if(d.hat){E.on(u,"kill",()=>{stack.count++;u.ad+=u.baseAd*.01;u.ap+=1});E.on(u,"death",()=>{stack.count=Math.floor(stack.count*.8)})}
if(d.dawncore){u.maxMana=Math.max(15,u.maxMana-10);E.on(u,"cast",()=>{stack.count++;u.maxMana=Math.max(15,u.maxMana*.95)})}
for(const k of ["delayDamage","shieldConversion","executeThreshold"])if(d[k])u[k]=(u[k]||0)+d[k];
if(d.randomTarget)u.randomTarget=true;
if(d.hatchet){E.on(u,"attackHit",({target})=>E.hit(s,u,target,u.maxHp*.03,"physical",false,{kind:"item"}));E.on(u,"tick",()=>E.effect(s,u,{kind:"stat",stat:"as",value:u.baseAs*1.5*(1-u.hp/u.maxHp),duration:.1,key:id+i}))}
if(d.horizon)E.on(u,"stunned",({target})=>E.hit(s,u,target,target.maxHp*.3,"magic",false,{kind:"item"}));
if(d.luden)E.on(u,"kill",({target,overkill})=>{for(const v of foes().sort((a,b)=>E.distance(a,target)-E.distance(b,target)).slice(0,2))E.hit(s,u,v,130+overkill,"magic",false,{kind:"item",noHooks:true})});
if(d.manazane){let until=0,used=false;E.on(u,"cast",()=>{if(!used){used=true;until=s.time+5}});E.on(u,"tick",({dt})=>{if(s.time<=until&&used)E.mana(s,u,22*dt,{ignoreLock:true})})}
if(d.mittens){u.statusImmune=true;u.moveSpeed=1.5}
if(d.voidGauntlet){periodic(1,()=>stack.count++);E.on(u,"death",()=>{const targets=foes().filter(v=>E.distance(u,v)<=4);for(const v of targets)E.hit(s,u,v,u.maxHp*(.3+.025*stack.count)/targets.length,"magic",false,{kind:"item"})})}
if(d.aegis)periodic(u.items.includes("DA_Artifact_AegisOfDawn")&&u.items.includes("DA_Artifact_AegisOfDusk")?1.25:2.5,()=>{for(const v of foes().filter(v=>E.distance(u,v)<=1)){v[d.aegis]-=3;u[d.aegis]+=3;if(d.aegis==="mr")E.hit(s,u,v,E.stat(u,"mr")*.18,"magic",false,{kind:"item"})}});
if(d.aegis==="armor")periodic(u.items.includes("DA_Artifact_AegisOfDusk")?1.25:2.5,()=>E.heal(s,u,u,.2*E.stat(u,"armor")));
if(d.wits){E.on(u,"damage",({amount,type})=>{if(type==="magic")E.heal(s,u,u,amount*.25)});E.on(u,"attackHit",({target})=>E.hit(s,u,target,[25,45,65,85,100,100][s.stage-2],"magic",false,{kind:"item"}))}
if(d.lich){let ready=false;E.on(u,"cast",()=>ready=true);E.on(u,"attackHit",({target})=>{if(ready){ready=false;E.hit(s,u,target,[200,300,400,500,600,600][s.stage-2],"magic",false,{kind:"item"})}})}
if(d.gamble){E.on(u,"tick",()=>E.effect(s,u,{kind:"stat",stat:"as",value:u.baseAs*.01*Math.min(30,s.gold[u.side]),duration:.1,key:id+i}));E.on(u,"attack",()=>{if(s.random()<.06)gainGold(u)})}
if(d.executeThreshold)E.on(u,"kill",({executed})=>{if(executed&&s.random()<.33)gainGold(u)});
if(d.indomitable){u.pullTarget=true;u.moveSpeed=.25}
if(d.pact)after.push(()=>{const v=allies().filter(x=>x!==u).sort((a,b)=>b.maxHp-a.maxHp||a.id-b.id)[0];if(!v)return;E.on(v,"cast",()=>E.mana(s,u,10));E.on(v,"death",()=>{u.manaRegen+=10;u.ap+=40});periodic(6,()=>E.shield(s,u,v,2*E.stat(u,"ap"),4))});
if(d.randuin)after.push(()=>{for(const v of allies().filter(v=>E.distance(u,v)<=1)){v.armor+=33;v.mr+=33}});
if(d.zeke)after.push(()=>{for(const v of allies().filter(v=>v.r===u.r&&E.distance(u,v)<=2))v.as+=v.baseAs*.33});
if(d.chalice)after.push(()=>{for(const v of allies().filter(v=>v.r===u.r&&E.distance(u,v)<=2)){v.ap+=25;v.manaRegen++}});
if(d.zhonya)onceBelow(.4,()=>{for(const k of ["invulnerable","untargetable","unstoppable"])E.effect(s,u,{kind:k,duration:3});u.stunUntil=s.time});
}u.maxHp=(u.baseHp+hp)*(1+hpPct);u.bonusADPct=(u.bonusADPct||0)+ad;u.ad+=u.baseAd*ad;u.as+=u.baseAs*as;for(const fn of start)fn();}for(const fn of after)fn();}
root.TFTItems={definitions,apply,gloves,unique,normalPool,radiantPool,provisional:true,source:'https://mobalytics.gg/tft/items/combined',hasStacks:id=>{const d=definitions[id];return !!(d&&(d.titan||d.kraken||d.mogul||d.timeStack||d.apStack||d.flicker||d.seeker||d.rangeKill||d.flail||d.hat||d.dawncore||d.voidGauntlet))}};
})(globalThis);