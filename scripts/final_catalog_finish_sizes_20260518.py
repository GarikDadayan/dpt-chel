#!/usr/bin/env python3
import base64
import json
import re
import sys
import urllib.error
import urllib.request

BASE = "https://dpt-chel.ru/wp-json/wc/v3"
USER = "codex"
PASS = "bbsv7PzOO3ZzUuryJbv5Dd60"
AUTH = base64.b64encode(f"{USER}:{PASS}".encode()).decode()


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

    def by_parent(self, parent_id):
        return [c for c in self.categories.values() if int(c["parent"]) == int(parent_id)]

    def find_child(self, parent_id, name):
        for cat in self.by_parent(parent_id):
            if cat["name"] == name:
                return cat
        return None

    def ensure_child(self, parent_id, name):
        found = self.find_child(parent_id, name)
        if found:
            return found
        created = api_request("POST", "/products/categories", {"name": name, "parent": int(parent_id)})
        self.categories[int(created["id"])] = created
        print("CREATED", created["id"], name, "under", parent_id)
        return created


def move_product_to_category(product, old_cat_id, new_cat_id):
    cat_ids = [int(c["id"]) for c in product["categories"] if int(c["id"]) != int(old_cat_id)]
    if int(new_cat_id) not in cat_ids:
        cat_ids.append(int(new_cat_id))
    payload = {"categories": [{"id": cid} for cid in sorted(set(cat_ids))]}
    api_request("PUT", f"/products/{product['id']}", payload)
    print("MOVED", product["id"], "from", old_cat_id, "to", new_cat_id)


def move_products_by_sizes(source_cat_id, size_id_pairs):
    products = get_products_in_category(source_cat_id)
    for product in products:
        text = f"{product.get('name','')} {product.get('sku','')}".upper()
        for token, target_id in size_id_pairs:
            if token in text:
                move_product_to_category(product, source_cat_id, target_id)
                break


def ensure_size_series(tree, parent_id, names):
    out = {}
    for name in names:
        out[name] = tree.ensure_child(parent_id, name)["id"]
    return out


def main():
    tree = Tree()

    # Remaining HSK-A branches
    hska_remaining = {
        80: ["HSK50A-PHC", "HSK63A-PHC", "HSK100A-PHC"],
        86: ["HSK32A-GER", "HSK40A-GER", "HSK50A-GER", "HSK63A-GER", "HSK100A-GER"],
        87: ["HSK40A-GSK", "HSK50A-GSK", "HSK63A-GSK", "HSK100A-GSK"],
        88: ["HSK50A-SDC", "HSK63A-SDC", "HSK100A-SDC"],
        92: ["HSK50A-FMA", "HSK63A-FMA", "HSK100A-FMA"],
        100: ["HSK63A-TER", "HSK100A-TER"],
        101: ["HSK63A-VER", "HSK100A-VER"],
        505: ["HSK50A-GT", "HSK63A-GT", "HSK100A-GT"],
    }
    for parent_id, names in hska_remaining.items():
        if parent_id in tree.categories:
            created = ensure_size_series(tree, parent_id, names)
            if int(tree.categories[parent_id].get("count", 0)) > 0:
                move_products_by_sizes(parent_id, [(name.split("-")[0], cid) for name, cid in created.items()])

    # SK series and sizes
    sk_map = {
        "SK-PHC": ["SK30-PHC", "SK40-PHC", "SK50-PHC"],
        "SK-HCS": ["SK30-HCS", "SK40-HCS", "SK50-HCS"],
        "SK-SF": ["SK30-SF", "SK40-SF", "SK50-SF"],
        "SK-SF 3°": ["SK30-SF", "SK40-SF", "SK50-SF"],
        "SK-ER": ["SK30-ER", "SK40-ER", "SK50-ER"],
        "SK-GER": ["SK30-GER", "SK40-GER", "SK50-GER"],
        "SK-GSK": ["SK30-GSK", "SK40-GSK", "SK50-GSK"],
        "SK-SDC": ["SK30-SDC", "SK40-SDC", "SK50-SDC"],
        "SK-MC": ["SK30-MC", "SK40-MC", "SK50-MC"],
        "SK-TC": ["SK30-TC", "SK40-TC", "SK50-TC"],
        "SK-GT": ["SK30-GT", "SK40-GT", "SK50-GT"],
        "SK-TER": ["SK30-TER", "SK40-TER", "SK50-TER"],
        "SK-VER": ["SK30-VER", "SK40-VER", "SK50-VER"],
        "SK-OZ": ["SK30-OZ", "SK40-OZ", "SK50-OZ"],
        "SK-FMB": ["SK30-FMB", "SK40-FMB", "SK50-FMB"],
        "SK-SEMC": ["SK30-SEMC", "SK40-SEMC", "SK50-SEMC"],
        "SK-CPU": ["SK30-CPU", "SK40-CPU", "SK50-CPU"],
        "SK-MTA": ["SK30-MTA", "SK40-MTA", "SK50-MTA"],
        "SK-D": ["SK30-D", "SK40-D", "SK50-D"],
        "SK-MTB": ["SK30-MTB", "SK40-MTB", "SK50-MTB"],
    }
    for series_name, sizes in sk_map.items():
        series = tree.ensure_child(135, series_name)
        created = ensure_size_series(tree, series["id"], sizes)
        if int(series.get("count", 0)) > 0:
            move_products_by_sizes(series["id"], [(name.split("-")[0], cid) for name, cid in created.items()])

    # CAT series and sizes
    cat_map = {
        "CAT-HY": ["CAT40-HY", "CAT50-HY"],
        "CAT-SF": ["CAT40-SF", "CAT50-SF"],
        "CAT-ER": ["CAT40-ER", "CAT50-ER"],
        "CAT-MC": ["CAT40-MC", "CAT50-MC"],
        "CAT-OZ": ["CAT40-OZ", "CAT50-OZ"],
        "CAT-GSK": ["CAT40-GSK", "CAT50-GSK"],
        "CAT-SLA": ["CAT50-SLA"],
        "CAT-JT": ["CAT40-JT", "CAT50-JT"],
        "CAT-APU": ["CAT40-APU", "CAT50-APU"],
        "CAT-M": ["CAT40-M", "CAT50-M"],
        "CAT-BOM": ["CAT40-BOM", "CAT50-BOM"],
        "CAT-D": ["CAT40-D", "CAT50-D"],
    }
    for series_name, sizes in cat_map.items():
        series = tree.ensure_child(173, series_name)
        created = ensure_size_series(tree, series["id"], sizes)
        if int(series.get("count", 0)) > 0:
            move_products_by_sizes(series["id"], [(name.split("-")[0], cid) for name, cid in created.items()])

    print("Remaining size categories finished.")


if __name__ == "__main__":
    try:
        main()
    except urllib.error.HTTPError as exc:
        print("HTTP ERROR", exc.code, exc.reason)
        print(exc.read().decode("utf-8", "replace"))
        sys.exit(1)
