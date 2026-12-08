(()=>{
"use strict";
const $=id=>document.getElementById(id);
const panel=$("lookupPanel"),list=$("lookupList"),detail=$("lookupDetail"),query=$("lookupQuery"),kind=$("lookupKind"),status=$("lookupStatus");
let manifest, builds, official={}, loading, selected;
const norm=s=>String(s??"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d");
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const add=(parent,tag,text,cls)=>{const e=node(tag,text,cls);parent.append(e);return e};
const img=(path,cls)=>{const e=node("img",null,cls||"game-icon item-icon");e.src=path;e.alt="";e.loading="lazy";e.onerror=()=>e.hidden=true;return e};
const get=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path+" "+r.status);return r.json()};
const types={"tft-champion":"champion","tft-item":"item","tft-trait":"trait","tft-augments":"augments"};
const canonical=(id,v)=>id==="DA_AkaliKDA19"?"Akali K/DA":id==="DA_Akali_TrueDamage19"?"Akali True Damage":v.name==="Dr. Mundo"?"Mundo":v.name;
const entries=k=>Object.entries(manifest?.data?.[k]||{});
function raw(k,id){return official[k]?.vi?.[id]||official[k]?.en?.[id]||{}}
function label(k,id,v){const n=canonical(id,v);return v.name==="Akali"?n:(raw(k,id).name||n)}
function itemKey(v){return Object.keys(builds?.items||{}).find(k=>builds.items[k].path===v.path)}
function lookupItem(k){return entries("tft-item").find(([id,v])=>v.path===builds.items[k]?.path)}
function lookupChamp(n){return entries("tft-champion").find(([id,v])=>canonical(id,v)===n)}
function link(parent,k,id,v,custom){const b=add(parent,"button",null,"lookup-link");b.type="button";b.append(img(v.path,k==="tft-champion"?"game-icon champ-icon":"game-icon item-icon"),document.createTextNode(custom||label(k,id,v)));b.onclick=()=>choose(k,id);return b}
function choose(k,id){kind.value=k;query.value="";selected=id;renderList();renderDetail(k,id)}
function textValue(v){if(v==null)return "";if(typeof v==="object")return Array.isArray(v)?v.map(textValue).filter(Boolean).join(" / "):JSON.stringify(v);return String(v)}
function clean(v){return String(v??"").replace(/<br\s*\/?\s*>/gi,"\n").replace(/<[^>]*>/g,"").replace(/&nbsp;/g," ").replace(/&amp;/g,"&")}
function description(parent,title,v){if(typeof v==="string"&&v.trim()){add(parent,"h2",title);const p=add(parent,"p",clean(v));p.style.whiteSpace="pre-line"}}
const statLabels={hp:"HP",health:"HP",damage:"AD",attackDamage:"AD",attackSpeed:"AS",armor:"Giáp",magicResist:"Kháng phép",magicResistance:"Kháng phép",mana:"Mana",initialMana:"Mana đầu",startingMana:"Mana đầu",range:"Tầm đánh",critChance:"Tỉ lệ chí mạng",critMultiplier:"Sát thương chí mạng",abilityPower:"AP"};
function showStats(p,o){if(!o||typeof o!=="object")return;const values=Object.entries(o).filter(([k,v])=>v!==null&&typeof v!=="object");if(!values.length)return;add(p,"h2","Chỉ số / thông số nguồn");const g=add(p,"div",null,"lookup-stat");for(const [k,v] of values)add(g,"span",(statLabels[k]||k)+": "+v)}
function ability(p,d){const a=d.ability||d.spell||d.abilities||d.spells;if(!a)return;for(const x of Array.isArray(a)?a:[a]){if(typeof x==="string"){description(p,"Kỹ năng",x);continue}if(!x||typeof x!=="object")continue;add(p,"h2",x.name||"Kỹ năng");description(p,"Mô tả",x.desc||x.description||x.tooltip);const vars=x.variables||x.effects;if(vars)showFields(p,vars)}}
function showFields(p,o){if(!o||typeof o!=="object")return;const g=add(p,"div",null,"lookup-stat");for(const [k,v] of Object.entries(o)){if(v==null)continue;add(g,"span",(v?.name||statLabels[k]||k)+": "+textValue(v?.value??v?.values??v))}}
const special={"Sona":"Không đánh thường; AD và AS cộng thêm chuyển thành AP. Ưu tiên mana thụ động và AP. Không chọn Shojin, Nashor, Guinsoo chỉ để kích hoạt nội tại đánh thường.","Jhin":"Chuyển AS thành AD. Ưu tiên AD/Crit thay vì chỉ xét tốc đánh.","Gnar":"Đòn đánh kích hoạt nội tại; AS giúp tận dụng cơ chế.","Nunu & Willump":"Tự hồi mana; mỗi lần tung chiêu tăng kích thước và sát thương bóng. Có thể ưu tiên giao tranh kéo dài.","Smeech":"Tự tung chiêu theo chu kỳ 4 giây; AS giúp tích Beats. Không dùng đồ mana chỉ nhằm tăng tần suất cast.","Vladimir":"Có hút máu toàn phần sẵn; cân nhắc mana/AP thay vì mặc định Huyết Kiếm.","Yone":"Kỹ năng lấy AD hoặc AP cao hơn theo ghi chú Flex.","Rakan":"Phân thân sao chép đồ ghép, ánh sáng và ấn theo ghi chú Flex."};
function renderBuild(p,b,n){const box=add(p,"div",null,"lookup-build");const stages=b.stages.map((s,i)=>s.some(u=>u[0]===n)?["Early","Mid","Late / đích"][i]:null).filter(Boolean);add(box,"h3",b.category+" · "+b.group+(stages.length?" ("+stages.join(", ")+")":""));for(const k of b.items){const x=builds.items[k],v=lookupItem(k);const line=add(box,"div");if(v)link(line,"tft-item",...v,x.name);else add(line,"b",x.name);add(line,"p",x.reason||"Chưa có phân tích riêng.")}
for(let i=0;i<b.stages.length;i++){if(!b.stages[i].length)continue;const line=add(box,"div");add(line,"span",["Early: ","Mid: ","Late / đích: "][i]);for(const [name] of b.stages[i]){const v=lookupChamp(name);if(v)link(line,"tft-champion",...v,name);else add(line,"span",name+" ")}}}
function renderDetail(k,id){const v=manifest.data[k]?.[id];if(!v)return;const d=raw(k,id),n=canonical(id,v);detail.replaceChildren();const hero=add(detail,"div",null,"lookup-hero");hero.append(img(v.path));const heading=add(hero,"div");add(heading,"h1",label(k,id,v));if(label(k,id,v)!==n)add(heading,"p",n);if(d.cost!=null||d.tier!=null)add(heading,"p",(d.cost??d.tier)+" vàng / cấp theo nguồn");
if(!Object.keys(d).length)add(detail,"p","Chưa tải được bản dữ liệu chính thức. Danh mục và Flex vẫn hoạt động.","muted");else if(!d.stats&&!d.ability&&!d.spell&&!d.abilities&&!d.spells&&!d.description&&!d.desc&&!d.tooltip&&!d.effects)add(detail,"p","Data Dragon hiện chỉ cung cấp tên, giá và icon cho mục này. Chỉ số, kỹ năng hoặc hiệu ứng chi tiết cần nguồn bổ sung.","muted");
if(k==="tft-champion"){
const t=d.traits||d.traitNames;if(Array.isArray(t)&&t.length){add(detail,"h2","Tộc hệ");for(const name of t){const q=entries("tft-trait").find(([id,v])=>id===name||v.name===name);if(q)link(detail,"tft-trait",...q);else add(detail,"span",textValue(name)+" ")}}
showStats(detail,d.stats);ability(detail,d);description(detail,"Mô tả",d.description||d.desc);
const unlock=[...document.querySelectorAll("#unlockRows tr")].find(r=>r.cells[0]?.textContent.trim()===n||n==="Seraphine"&&r.cells[0]?.textContent.includes("Seraphine"));
if(unlock){add(detail,"h2","Điều kiện mở khóa");add(detail,"p",unlock.cells[3].textContent);add(detail,"p",unlock.cells[4].textContent)}
if(special[n]){add(detail,"h2","Lưu ý riêng từ Flex");add(detail,"p",special[n])}
add(detail,"h2","Bộ đồ Flex và lý do");add(detail,"p","Phân loại lý thuyết kế thừa V5.0; Early/Mid có thể là giữ đồ hộ. Chưa phải BiS thống kê hoặc phân tích scaling riêng hoàn chỉnh.","muted");const bs=builds?.builds.filter(b=>b.stages.some(s=>s.some(u=>u[0]===n)))||[];if(!bs.length)add(detail,"p","Chưa có bộ Flex cho tướng này.");for(const b of bs)renderBuild(detail,b,n);
}else{
description(detail,"Hiệu ứng",d.description||d.desc||d.tooltip||d.shortDescription);showStats(detail,d.stats);if(d.effects){add(detail,"h2","Thông số hiệu ứng");showFields(detail,d.effects)}
if(k==="tft-item"){const key=itemKey(v);if(key){add(detail,"h2","Lý do sử dụng");add(detail,"p",builds.items[key].reason);add(detail,"h2","Các nhóm Flex sử dụng trang bị");for(const b of builds.builds.filter(b=>b.items.includes(key)))renderBuild(detail,b,"")}else add(detail,"p","Chưa có phân tích Flex riêng cho trang bị này.","muted");if(Array.isArray(d.composition||d.components)){add(detail,"h2","Công thức");for(const c of d.composition||d.components){const x=entries("tft-item").find(([id,v])=>id===c||v.name===c);if(x)link(detail,"tft-item",...x);else add(detail,"span",textValue(c)+" ")}}}
}
add(detail,"p","Nguồn: Riot Data Dragon 16.23.1 · bảng Flex hiện có. Chưa xác minh BiS MetaTFT 19.1c.","muted");
}
function renderList(){if(!manifest)return;const k=kind.value,q=norm(query.value);list.replaceChildren();const es=entries(k).filter(([id,v])=>norm([canonical(id,v),label(k,id,v),builds?.items[itemKey(v)]?.name,raw(k,id).name,id].join(" ")).includes(q)).sort((a,b)=>label(k,...a).localeCompare(label(k,...b),"vi"));status.textContent=es.length+" / "+entries(k).length+" mục";for(const [id,v] of es){const b=add(list,"button");b.type="button";b.classList.toggle("active",selected===id);b.append(img(v.path,k==="tft-champion"?"game-icon champ-icon":"game-icon item-icon"),document.createTextNode(label(k,id,v)));b.onclick=()=>{selected=id;renderList();renderDetail(k,id)}}}
async function load(){if(loading)return loading;loading=(async()=>{try{[manifest,builds]=await Promise.all([get("assets/manifest.json"),get("data/builds.json")]);renderList();await Promise.all(Object.entries(types).map(async([k,t])=>{const [vi,en]=await Promise.all(["vi_VN","en_US"].map(l=>get("data/"+t+"."+l+".json").then(x=>x.data).catch(()=>null)));official[k]={vi,en}}));renderList();if(selected)renderDetail(kind.value,selected)}catch(e){status.textContent="Không tải được dữ liệu: "+e.message;loading=null}})();return loading}
function tab(which){for(const [id,p] of [["mainItems","itemsArea"],["mainUnlock","unlockPanel"],["mainLookup","lookupPanel"]]){const on=id===which;$(p).hidden=!on;$(id).classList.toggle("active",on);$(id).setAttribute("aria-pressed",String(on))}if(which==="mainLookup")load()}
for(const id of ["mainItems","mainUnlock","mainLookup"])$(id).onclick=()=>tab(id);
kind.onchange=()=>{selected=null;detail.replaceChildren(node("p","Chọn một mục để xem chi tiết."));renderList()};query.oninput=renderList;
})();