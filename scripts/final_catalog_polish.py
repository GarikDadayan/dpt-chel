#!/usr/bin/env python3
import base64
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path


BASE = "https://dpt-chel.ru/wp-json/wc/v3"
USER = "codex"
PASS = "bbsv7PzOO3ZzUuryJbv5Dd60"
AUTH = base64.b64encode(f"{USER}:{PASS}".encode()).decode()
BACKUP = Path("/home/garik/my-project/my-project/tmp/product-cat-backup-20260517-before-final-polish.json")


def api_request(method: str, path: str, data=None):
    headers = {
        "Authorization": f"Basic {AUTH}",
        "Content-Type": "application/json",
    }
    payload = None if data is None else json.dumps(data).encode()
    req = urllib.request.Request(BASE + path, data=payload, method=method, headers=headers)
    with urllib.request.urlopen(req, timeout=90) as resp:
        raw = resp.read().decode()
        return json.loads(raw) if raw else None


def get_all_categories():
    page = 1
    items = []
    while True:
        batch = api_request("GET", f"/products/categories?per_page=100&page={page}&orderby=id&order=asc")
        if not batch:
            break
        items.extend(batch)
        if len(batch) < 100:
            break
        page += 1
    return items


class Tree:
    def __init__(self):
        self.refresh()

    def refresh(self):
        self.categories = {int(c["id"]): c for c in get_all_categories()}

    def backup(self):
        BACKUP.write_text(json.dumps(list(self.categories.values()), ensure_ascii=False, indent=2), encoding="utf-8")
        print("Backup saved:", BACKUP)

    def get(self, cid):
        return self.categories[int(cid)]

    def update(self, cid, **fields):
        current = self.get(cid)
        payload = {}
        for k, v in fields.items():
            if v is not None and current.get(k) != v:
                payload[k] = v
        if not payload:
            return current
        updated = api_request("PUT", f"/products/categories/{cid}", payload)
        self.categories[int(cid)] = updated
        print("UPDATED", cid, payload)
        return updated

    def delete(self, cid):
        api_request("DELETE", f"/products/categories/{cid}?force=true")
        self.categories.pop(int(cid), None)
        print("DELETED", cid)


def main():
    tree = Tree()
    tree.backup()

    # Flatten insert drill plate/spare wrappers.
    if 303 in tree.categories:
        tree.update(303, name="__old-44-spares-wrapper")
    if 302 in tree.categories:
        tree.update(302, name="__old-44-plates-wrapper")
    if 31 in tree.categories:
        tree.update(31, parent=44)
    if 35 in tree.categories:
        tree.update(35, parent=44)

    tree.refresh()
    for cid in [302, 303]:
        cat = tree.categories.get(cid)
        if cat and int(cat.get("count", 0)) == 0 and not any(int(x["parent"]) == cid for x in tree.categories.values()):
            tree.delete(cid)

    # Short names for tooling categories.
    rename_map = {
        122: "BT-ATC",
        129: "BT-BASIC",
        108: "BT-EM",
        72: "BT-ER",
        77: "BT-FMB",
        73: "BT-GER",
        74: "BT-GSK",
        69: "BT-HCS",
        132: "BT-LBK",
        120: "BT-M",
        76: "BT-MC",
        126: "BT-MTA",
        127: "BT-MTB",
        123: "BT-OZ",
        68: "BT-PHC",
        130: "BT-SCA",
        75: "BT-SDC",
        124: "BT-SEMC",
        71: "BT-SF 3°",
        70: "BT-SF 4.5°",
        125: "BT-SLA",
        131: "BT-SLK",
        116: "BT-TC",
        118: "BT-TER",
        128: "BT-TEST BAR",
        119: "BT-VER",
        114: "BT-APU",
        121: "BT-BOM",
        115: "BT-CPU",
        112: "BT-FMA",
        113: "BT-FMC",
        117: "BT-GT",
        81: "HSK-A HY SLIM",
        105: "HSK-A TEST BAR",
        95: "HSK-A APU",
        104: "HSK-A ATC",
        102: "HSK-A BOM",
        96: "HSK-A CPU",
        106: "HSK-A D",
        84: "HSK-A ER",
        85: "HSK-A ER-M",
        92: "HSK-A FMA",
        91: "HSK-A FMB",
        86: "HSK-A GER",
        87: "HSK-A GSK",
        103: "HSK-A M",
        90: "HSK-A MC",
        97: "HSK-A MTA",
        98: "HSK-A MTB",
        89: "HSK-A OZ",
        80: "HSK-A PHC",
        88: "HSK-A SDC",
        93: "HSK-A SEMC",
        83: "HSK-A SF 3°",
        82: "HSK-A SF 4.5°",
        94: "HSK-A SLA",
        99: "HSK-A TC",
        100: "HSK-A TER",
        101: "HSK-A VER",
        197: "HSK-T",
        107: "HSK-A SLK",
        141: "SK-ER",
        142: "SK-GER",
        137: "SK-HCS",
        138: "SK-HY",
        145: "SK-MC",
        136: "SK-PHC",
        139: "SK-SF",
        140: "SK-SF 3°",
        143: "SK-SK",
        144: "SK-SDC",
        150: "ISO-APU",
        165: "ISO-ER",
        149: "ISO-FMB",
        147: "ISO-GER",
        148: "ISO-GSK",
        163: "NT-APU",
        155: "NT-ER",
        157: "NT-FMB",
        160: "NT-MC",
        161: "NT-MTA",
        162: "NT-MTB",
        156: "NT-OZ",
        159: "NT-SEMC",
        158: "NT-SLA",
        164: "NT-TC",
        182: "CAT-APU",
        184: "CAT-BOM",
        176: "CAT-ER",
        179: "CAT-GSK",
        174: "CAT-HC",
        181: "CAT-JT",
        183: "CAT-M",
        177: "CAT-MC",
        178: "CAT-OZ",
        175: "CAT-SF",
        180: "CAT-SLA",
        185: "CAT-TEST BAR",
        196: "HSK-F APU",
        190: "HSK-F ER",
        194: "HSK-F FMB",
        191: "HSK-F GER",
        192: "HSK-F GSK",
        193: "HSK-F MC",
        195: "HSK-F OZ",
        187: "HSK-F PHC",
        188: "HSK-F SF 4.5°",
        189: "HSK-F SF 3°",
    }
    for cid, new_name in rename_map.items():
        if cid in tree.categories:
            tree.update(cid, name=new_name)

    tree.refresh()
    print("Final catalog polish finished.")


if __name__ == "__main__":
    try:
        main()
    except urllib.error.HTTPError as exc:
        print("HTTP ERROR", exc.code, exc.reason)
        print(exc.read().decode("utf-8", "replace"))
        sys.exit(1)
