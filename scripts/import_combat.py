import json,re
from pathlib import Path
from urllib.request import urlopen
from urllib.error import HTTPError
root=Path(__file__).resolve().parents[1]
manifest=json.loads((root/"assets/manifest.json").read_text())["data"]
def norm(x): return re.sub(r"[^a-z0-9]","",str(x).lower())
def load(url):
    with urlopen(url,timeout=90) as r: return json.load(r)
def key(x): return norm(x).replace("tft19","").replace("19","").removeprefix("da")
def match(entries, rows):
    result={}
    for id,v in entries.items():
        candidates=[x for x in rows if key(x.get("apiName",x.get("id","")))==key(id)]
        if len(candidates)!=1:
            candidates=[x for x in rows if norm(x.get("name"))==norm(v["name"])]
        if len(candidates)==1: result[id]=candidates[0]
    return result
for locale in ("en_us","vi_vn"):
    url=f"https://raw.communitydragon.org/latest/cdragon/tft/{locale}.json"
    doc=load(url)
    sets=[s for s in doc.get("setData",[]) if str(s.get("number"))=="19"]
    if not sets:
        s=doc.get("sets",{}).get("19")
        sets=[s] if s else []
    if not sets: raise ValueError("Set 19 not found")
    candidates=[match(manifest["tft-champion"],s.get("champions",[])) for s in sets]
    champs=max(candidates,key=len)
    if locale=="vi_vn":
        # Localized names may differ: IDs remain the primary join.
        pass
    if len(champs)!=94: raise ValueError(f"{locale}: matched {len(champs)}/94; missing {set(manifest['tft-champion'])-set(champs)}")
    if any(not c.get("stats") or not c.get("ability") for c in champs.values()): raise ValueError("Missing combat stats or ability")
    chosen=max(sets,key=lambda s:len(match(manifest["tft-champion"],s.get("champions",[]))))
    result={"source":url,"set":19,"champions":champs,"items":match(manifest["tft-item"],doc.get("items",[])),"traits":match(manifest["tft-trait"],chosen.get("traits",[]))}
    (root/"data"/f"combat.{locale}.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(locale,{k:len(result[k]) for k in ("champions","items","traits")})
