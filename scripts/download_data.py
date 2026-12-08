import json
from pathlib import Path
from urllib.request import urlopen
ROOT = Path(__file__).resolve().parents[1]
BASE = "https://ddragon.leagueoflegends.com/cdn/16.23.1/data/"
for locale in ("en_US", "vi_VN"):
    for kind in ("champion", "item", "trait", "augments"):
        with urlopen(f"{BASE}{locale}/tft-{kind}.json", timeout=60) as response:
            data = json.load(response)
        if not isinstance(data.get("data"), dict) or not data["data"]:
            raise ValueError(f"Empty {locale} {kind}")
        target = ROOT / "data" / f"{kind}.{locale}.json"
        target.parent.mkdir(exist_ok=True)
        target.write_text(json.dumps(data, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
        print(locale, kind, len(data["data"]), "entries", "sample fields:", list(next(iter(data["data"].values())).keys()))
