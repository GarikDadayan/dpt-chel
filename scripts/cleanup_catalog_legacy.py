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
BACKUP = Path("/home/garik/my-project/my-project/tmp/product-cat-backup-20260517-before-legacy-cleanup.json")
PRODUCT_BACKUP = Path("/home/garik/my-project/my-project/tmp/product-cat-product-backup-20260517.json")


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


def get_products_in_category(cat_id):
    page = 1
    items = []
    while True:
        batch = api_request("GET", f"/products?category={int(cat_id)}&per_page=100&page={page}&orderby=id&order=asc")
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

    def find_child(self, parent_id, name):
        for cat in self.categories.values():
            if int(cat["parent"]) == int(parent_id) and cat["name"] == name:
                return cat
        return None

    def ensure_child(self, parent_id, name, slug=None):
        found = self.find_child(parent_id, name)
        if found:
            return found
        payload = {"name": name, "parent": int(parent_id)}
        if slug:
            payload["slug"] = slug
        created = api_request("POST", "/products/categories", payload)
        self.categories[int(created["id"])] = created
        print("CREATED", created["id"], name, "under", parent_id)
        return created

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


def migrate_products(old_cat, new_cat):
    products = get_products_in_category(old_cat)
    if not products:
        print("NO PRODUCTS TO MOVE", old_cat, "->", new_cat)
        return
    snapshot = []
    for product in products:
        snapshot.append({
            "id": product["id"],
            "name": product["name"],
            "old_category": old_cat,
            "categories_before": product["categories"],
        })
        cat_ids = [int(c["id"]) for c in product["categories"] if int(c["id"]) != int(old_cat)]
        if int(new_cat) not in cat_ids:
            cat_ids.append(int(new_cat))
        payload = {"categories": [{"id": cid} for cid in sorted(set(cat_ids))]}
        api_request("PUT", f"/products/{product['id']}", payload)
        print("MOVED PRODUCT", product["id"], "from", old_cat, "to", new_cat)
    existing = []
    if PRODUCT_BACKUP.exists():
        existing = json.loads(PRODUCT_BACKUP.read_text(encoding="utf-8"))
    existing.extend(snapshot)
    PRODUCT_BACKUP.write_text(json.dumps(existing, ensure_ascii=False, indent=2), encoding="utf-8")


def main():
    tree = Tree()
    tree.backup()

    # Turning extra branch
    turning = 16
    medium_small = tree.ensure_child(turning, "Обработка отверстий средних и малых размеров", slug="tochenie-srednie-i-malye-razmery")
    branch_names = [
        "Расточка мини резцами",
        "Обработка торцевых канавок",
        "Подготовка к отрезке",
        "Нарезание резьб",
        "Обработка фасок",
    ]
    for name in branch_names:
        branch = tree.ensure_child(medium_small["id"], name, slug=f"tochenie-{name.lower().replace(' ', '-').replace('ё','e')}")
        tree.ensure_child(branch["id"], "Резцы")
        tree.ensure_child(branch["id"], "Оправки")

    # Migrate products out of legacy holemaking categories.
    migrate_products(248, 44)   # Корпуса сверл под пластины ISO -> parent insert bodies
    migrate_products(48, 45)    # side-screw heads -> general heads
    migrate_products(111, 146)  # Патроны ISO -> Фрезерные патроны ISO

    tree.refresh()

    # Delete or hide legacy categories after migration / if empty
    legacy_delete = [
        46,   # Расточные сверла
        47,   # головы (изнутри)
        48,   # головы (винт сбоку)
        49,   # модульные регулируемые
        111,  # Патроны ISO
        248,  # Корпуса сверл под пластины ISO
        256,  # old root turning holders
        264,  # old holemaking plates
        265,  # old holemaking parts
        273,  # old milling bodies root
        274,  # old milling monolithic root
        275,  # old milling plates root
        276,  # old milling spares root
        295,  # Торцевые державки под окружность
    ]

    for cid in legacy_delete:
        cat = tree.categories.get(cid)
        if not cat:
            continue
        if int(cat.get("count", 0)) == 0:
            # Safe delete only if empty and has no child categories.
            has_children = any(int(x["parent"]) == int(cid) for x in tree.categories.values())
            if not has_children:
                tree.delete(cid)
            else:
                print("SKIP DELETE", cid, "has children")
        else:
            print("SKIP DELETE", cid, "has products", cat["count"])

    tree.refresh()
    print("Legacy cleanup finished")


if __name__ == "__main__":
    try:
        main()
    except urllib.error.HTTPError as exc:
        print("HTTP ERROR", exc.code, exc.reason)
        print(exc.read().decode("utf-8", "replace"))
        sys.exit(1)
