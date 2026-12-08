"""Download official TFT Set 19 icon assets. Standard library only."""
import json
import pathlib
import urllib.request
import urllib.parse
import concurrent.futures
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
BASE = "https://ddragon.leagueoflegends.com/cdn/16.23.1/"
SOURCES = {"tft-champion":"champions","tft-item":"items","tft-augments":"augments","tft-trait":"traits"}
def get(url):
    with urllib.request.urlopen(url, timeout=45) as response:
        return response.read()
def fetch(job):
    url, path = job
    data = get(url)
    if not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError(f"Not PNG: {url}")
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(data)
    return path
def main():
    jobs = {}
    manifest = {}
    for kind, folder in SOURCES.items():
        doc = json.loads(get(BASE+"data/en_US/"+kind+".json"))
        if doc.get("version") not in {"16.23.1", "19.1.0"}:
            raise ValueError(f"Unexpected {kind} version: {doc.get('version')}")
        manifest[kind] = {}
        for key, entry in doc["data"].items():
            image = entry.get("image") or {}
            filename = image.get("icon" if kind=="tft-champion" else "full")
            group = image.get("group")
            if not filename or not group:
                continue
            if pathlib.Path(filename).name != filename or pathlib.Path(group).name != group:
                raise ValueError("Unsafe asset path")
            target = folder
            if kind == "tft-item":
                # Only classify explicitly named variants; retain all others.
                label = (key+" "+entry.get("name","")+" "+filename).lower()
                if "radiant" in label: target="radiant"
                elif "artifact" in label: target="artifacts"
            relative = pathlib.Path("assets")/target/filename
            jobs[relative] = (BASE+"img/"+urllib.parse.quote(group)+"/"+urllib.parse.quote(filename), ROOT/relative)
            manifest[kind][key] = {"name":entry.get("name"),"path":relative.as_posix()}
    if not jobs:
        raise ValueError("Empty asset list")
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        for path in pool.map(fetch,jobs.values()):
            print(path.relative_to(ROOT))
    (ROOT/"assets"/"manifest.json").write_text(json.dumps({"version":"19.1.0","source":BASE,"data":manifest},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(f"Downloaded {len(jobs)} unique images.")
if __name__=="__main__":
    main()
