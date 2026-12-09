(()=>{"use strict";
const mobile=matchMedia("(max-width:1050px)"),small=matchMedia("(max-width:760px)");
function jump(id){document.getElementById(id)?.scrollIntoView({block:"start",behavior:"auto"})}
document.querySelectorAll(".lab-mobile-links [data-jump]").forEach(b=>b.addEventListener("click",()=>jump(b.dataset.jump)));
const status=document.getElementById("labStatus"),copy=document.getElementById("labMobileStatus");
if(status&&copy){const sync=()=>{copy.textContent=status.textContent};sync();new MutationObserver(sync).observe(status,{childList:true,characterData:true,subtree:true})}
for(const [id,selector] of [["labRoster",".lab-roster-unit"],["labItems",".lab-item"]]){
 document.getElementById(id)?.addEventListener("click",e=>{const b=e.target.closest(selector);if(mobile.matches&&b?.classList.contains("active"))jump("labBoardSection")})
}
document.getElementById("lookupList")?.addEventListener("click",e=>{if(small.matches&&e.target.closest("button"))jump("lookupDetail")});
for(const table of document.querySelectorAll(".wrap table")){
 const labels=Array.from(table.querySelectorAll("thead th"),th=>th.textContent.trim());
 for(const body of table.tBodies){const annotate=()=>{for(const row of body.rows){if(row.cells.length!==labels.length)continue;Array.from(row.cells).forEach((td,i)=>{if(td.dataset.mobileLabel!==labels[i])td.dataset.mobileLabel=labels[i]})}};annotate();new MutationObserver(annotate).observe(body,{childList:true,subtree:true})}
}
})();