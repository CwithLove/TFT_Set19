(function(root){"use strict";
// Provisional calibration values: not a verified 19.1c item snapshot.
const definitions={
DA_WarmogsArmor:{hp:600,hpPct:.12},
DA_GargoyleStoneplate:{armor:30,mr:30,gargoyle:10},
DA_GuinsoosRageblade:{ap:10,asPct:.10,timeStack:.07},
DA_Deathblade:{adPct:.55,damageAmp:.08},
DA_RabadonsDeathcap:{ap:50,damageAmp:.15},
DA_InfinityEdge:{adPct:.35,crit:.35,precision:true},
DA_JeweledGauntlet:{ap:35,crit:.35,precision:true},
DA_SpearOfShojin:{adPct:.15,ap:15,mana:15,attackMana:5},
DA_Bloodthirster:{adPct:.15,ap:15,mr:20,omnivamp:.20,lowShield:.25},
DA_TitansResolve:{armor:20,asPct:.10,titan:true},
DA_SpiritVisage:{hp:300,mr:20,healAmp:.25,shieldAmp:.25},
DA_Component_BFSword:{adPct:.10},DA_Component_RecurveBow:{asPct:.10},
DA_Component_NeedlesslyLargeRod:{ap:10},DA_Component_TearOfTheGoddess:{mana:15},
DA_Component_ChainVest:{armor:20},DA_Component_NegatronCloak:{mr:20},
DA_Component_GiantsBelt:{hp:150},DA_Component_SparringGloves:{crit:.20}
};
function apply(s,E){for(const u of s.units){u.itemStacks=u.items.map(id=>{const d=definitions[id];return d?.titan?{count:0,max:25}:d?.timeStack?{count:0,max:null}:null});let hp=0,hpPct=0,ad=0,as=0;for(const [i,id] of u.items.entries()){const d=definitions[id];if(!d)continue;hp+=d.hp||0;hpPct+=d.hpPct||0;ad+=d.adPct||0;as+=d.asPct||0;for(const k of ["ap","armor","mr","mana","crit","damageAmp","omnivamp","healAmp","shieldAmp","attackMana"])u[k]+=(d[k]||0);if(d.precision){if(u.precision)u.critMultiplier+=.10;u.precision=true}
if(d.timeStack)E.on(u,"tick",()=>{const n=Math.floor(s.time+1e-8),stack=u.itemStacks[i],delta=n-stack.count;if(delta>0){stack.count=n;u.as+=u.baseAs*d.timeStack*delta}});
if(d.gargoyle)E.on(u,"tick",()=>{const n=E.living(s).filter(v=>v.side!==u.side&&v.target===u.id).length;for(const k of ["armor","mr"])E.effect(s,u,{kind:"stat",stat:k,value:n*d.gargoyle,duration:.15,key:id+i+k})});
if(d.lowShield){let used=false;E.on(u,"damaged",()=>{if(!used&&u.hp>0&&u.hp/u.maxHp<=.4){used=true;E.shield(s,u,u,u.maxHp*d.lowShield,5)}})}
if(d.titan){let stacks=0;const stack=()=>{if(stacks>=25||u.hp<=0)return;stacks++;u.itemStacks[i].count=stacks;u.ad+=u.baseAd*.02;u.ap+=2;if(stacks===25){u.armor+=20;u.mr+=20}};E.on(u,"attack",stack);E.on(u,"damaged",stack)}
}u.maxHp=(u.baseHp+hp)*(1+hpPct);u.ad+=u.baseAd*ad;u.as+=u.baseAs*as;}}
root.TFTItems={definitions,apply,provisional:true};
})(globalThis);