#!/usr/bin/env python3
import base64
import json
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path


BASE = "https://dpt-chel.ru/wp-json/wc/v3"
USER = "codex"
PASS = "bbsv7PzOO3ZzUuryJbv5Dd60"
AUTH = base64.b64encode(f"{USER}:{PASS}".encode()).decode()

BACKUP_CATS = Path("/home/garik/my-project/my-project/tmp/product-cat-backup-20260518-before-mobile-cleanup.json")
BACKUP_PRODUCTS = Path("/home/garik/my-project/my-project/tmp/product-category-relations-backup-20260518-before-mobile-cleanup.json")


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
        BACKUP_CATS.write_text(json.dumps(list(self.categories.values()), ensure_ascii=False, indent=2), encoding="utf-8")
        print("BACKUP categories ->", BACKUP_CATS)

    def get(self, cid):
        return self.categories[int(cid)]

    def by_parent(self, parent_id):
        return [c for c in self.categories.values() if int(c["parent"]) == int(parent_id)]

    def find_child(self, parent_id, name):
        for cat in self.by_parent(parent_id):
            if cat["name"] == name:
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
        for key, value in fields.items():
            if value is not None and current.get(key) != value:
                payload[key] = value
        if not payload:
            return current
        updated = api_request("PUT", f"/products/categories/{cid}", payload)
        self.categories[int(cid)] = updated
        print("UPDATED", cid, payload)
        return updated

    def delete_if_empty(self, cid):
        cat = self.categories.get(int(cid))
        if not cat:
            return
        has_children = any(int(x["parent"]) == int(cid) for x in self.categories.values())
        if int(cat.get("count", 0)) == 0 and not has_children:
            api_request("DELETE", f"/products/categories/{cid}?force=true")
            self.categories.pop(int(cid), None)
            print("DELETED", cid)


def product_text(product):
    return f"{product.get('name', '')} {product.get('sku', '')}".upper()


def move_product_to_category(product, old_cat_id, new_cat_id):
    cat_ids = [int(c["id"]) for c in product["categories"] if int(c["id"]) != int(old_cat_id)]
    if int(new_cat_id) not in cat_ids:
        cat_ids.append(int(new_cat_id))
    payload = {"categories": [{"id": cid} for cid in sorted(set(cat_ids))]}
    api_request("PUT", f"/products/{product['id']}", payload)
    print("MOVED PRODUCT", product["id"], "from", old_cat_id, "to", new_cat_id)


def move_products_by_rules(source_cat_id, rules):
    products = get_products_in_category(source_cat_id)
    for product in products:
        text = product_text(product)
        for pattern, target_cat_id in rules:
            if re.search(pattern, text):
                move_product_to_category(product, source_cat_id, target_cat_id)
                break


def backup_product_relations(category_ids):
    snapshot = []
    for cid in category_ids:
        for product in get_products_in_category(cid):
            snapshot.append(
                {
                    "product_id": product["id"],
                    "name": product.get("name"),
                    "sku": product.get("sku"),
                    "source_category": cid,
                    "categories_before": product.get("categories", []),
                }
            )
    BACKUP_PRODUCTS.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2), encoding="utf-8")
    print("BACKUP products ->", BACKUP_PRODUCTS)


def ensure_size_children(tree, parent_id, names):
    ids = {}
    for name in names:
        ids[name] = tree.ensure_child(parent_id, name)["id"]
    return ids


def main():
    tree = Tree()
    tree.backup()
    backup_product_relations([35, 82, 83, 84, 85, 90, 91, 93, 94, 95, 96, 97, 98, 99, 102, 103, 107, 141])

    # 1. Drill bodies with replaceable inserts: fix visible direct children.
    tree.update(35, parent=44, name="Пластины", slug="plastiны-korpusa-sverl")
    tree.update(243, parent=44)
    tree.update(244, parent=44)
    tree.update(245, parent=44)

    # Move products from legacy depth buckets into shared depth buckets.
    merge_depths = [
        (490, 243),
        (497, 243),
        (491, 244),
        (498, 244),
        (492, 245),
        (499, 245),
        (493, 246),
        (500, 246),
        (494, 247),
        (501, 247),
    ]
    for old_id, new_id in merge_depths:
        if old_id in tree.categories and new_id in tree.categories:
            move_products_by_rules(old_id, [(r".*", new_id)])

    tree.refresh()
    for cid in [490, 491, 492, 493, 494, 497, 498, 499, 500, 501]:
        tree.delete_if_empty(cid)

    # 2. Pull VDI out of turning holders.
    if 151 in tree.categories:
        tree.update(151, parent=29)
    tree.ensure_child(277, "Внутренние", slug="tokarnye-opravki-vnutrennie")
    tree.ensure_child(277, "Запчасти", slug="tokarnye-opravki-zapchasti")

    # 3. Clean names for tooling branches that still mismatch Excel.
    if 143 in tree.categories:
        tree.update(143, name="SK-GSK")
    if 174 in tree.categories:
        tree.update(174, name="CAT-HY")

    # 4. Add missing HSK-A / SK / CAT series and size subcategories.
    # HSK-A missing GT.
    hska_gt = tree.ensure_child(79, "HSK-A GT", slug="hsk-a-gt")

    hska_size_sets = {
        80: ["HSK50A-PHC", "HSK63A-PHC", "HSK100A-PHC"],
        82: ["HSK32A-SF", "HSK40A-SF", "HSK50A-SF", "HSK63A-SF", "HSK100A-SF"],
        83: ["HSK32A-SF", "HSK40A-SF", "HSK50A-SF", "HSK63A-SF", "HSK100A-SF"],
        84: ["HSK32A-ER", "HSK40A-ER", "HSK50A-ER", "HSK63A-ER", "HSK100A-ER"],
        85: ["HSK32A-ER-M", "HSK40A-ER-M", "HSK50A-ER-M", "HSK63A-ER-M", "HSK100A-ER-M"],
        86: ["HSK32A-GER", "HSK40A-GER", "HSK50A-GER", "HSK63A-GER", "HSK100A-GER"],
        87: ["HSK40A-GSK", "HSK50A-GSK", "HSK63A-GSK", "HSK100A-GSK"],
        88: ["HSK50A-SDC", "HSK63A-SDC", "HSK100A-SDC"],
        90: ["HSK50A-MC", "HSK63A-MC", "HSK100A-MC"],
        91: ["HSK32A-FMB", "HSK40A-FMB", "HSK50A-FMB", "HSK63A-FMB", "HSK100A-FMB"],
        92: ["HSK50A-FMA", "HSK63A-FMA", "HSK100A-FMA"],
        93: ["HSK32A-SEMC", "HSK40A-SEMC", "HSK50A-SEMC", "HSK63A-SEMC", "HSK100A-SEMC"],
        94: ["HSK32A-SLA", "HSK40A-SLA", "HSK50A-SLA", "HSK63A-SLA", "HSK100A-SLA"],
        95: ["HSK50A-APU", "HSK63A-APU", "HSK100A-APU"],
        96: ["HSK50A-CPU", "HSK63A-CPU", "HSK100A-CPU"],
        97: ["HSK50A-MTA", "HSK63A-MTA", "HSK100A-MTA"],
        98: ["HSK50A-MTB", "HSK63A-MTB", "HSK100A-MTB"],
        99: ["HSK50A-TC", "HSK63A-TC", "HSK100A-TC"],
        100: ["HSK63A-TER", "HSK100A-TER"],
        101: ["HSK63A-VER", "HSK100A-VER"],
        102: ["HSK63A-BOM", "HSK100A-BOM"],
        103: ["HSK50A-M", "HSK63A-M", "HSK100A-M"],
        107: ["HSK63A-SLK", "HSK100A-SLK"],
        hska_gt["id"]: ["HSK50A-GT", "HSK63A-GT", "HSK100A-GT"],
    }
    hska_rules = {}
    for parent_id, names in hska_size_sets.items():
        created = ensure_size_children(tree, parent_id, names)
        rules = []
        for name, cid in created.items():
            size_token = name.split("-")[0]
            rules.append((re.escape(size_token), cid))
        hska_rules[parent_id] = rules

    for source_cat_id, rules in hska_rules.items():
        if source_cat_id in tree.categories and int(tree.get(source_cat_id).get("count", 0)) > 0:
            move_products_by_rules(source_cat_id, rules)

    # SK: missing series + sizes.
    sk_series = {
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
    sk_series_ids = {}
    for series_name, sizes in sk_series.items():
        series = tree.ensure_child(135, series_name, slug=series_name.lower().replace(" ", "-").replace("°", "deg"))
        sk_series_ids[series["id"]] = ensure_size_children(tree, series["id"], sizes)
    if 141 in tree.categories and int(tree.get(141).get("count", 0)) > 0:
        move_products_by_rules(141, [
            (r"SK[\s-]*30", sk_series_ids[141]["SK30-ER"]),
            (r"SK[\s-]*40", sk_series_ids[141]["SK40-ER"]),
            (r"SK[\s-]*50", sk_series_ids[141]["SK50-ER"]),
        ])

    # CAT: add size categories under all series present in Excel.
    cat_series = {
        174: ["CAT40-HY", "CAT50-HY"],
        175: ["CAT40-SF", "CAT50-SF"],
        176: ["CAT40-ER", "CAT50-ER"],
        177: ["CAT40-MC", "CAT50-MC"],
        178: ["CAT40-OZ", "CAT50-OZ"],
        179: ["CAT40-GSK", "CAT50-GSK"],
        180: ["CAT50-SLA"],
        181: ["CAT40-JT", "CAT50-JT"],
        182: ["CAT40-APU", "CAT50-APU"],
        183: ["CAT40-M", "CAT50-M"],
        184: ["CAT40-BOM", "CAT50-BOM"],
        185: ["CAT40-D", "CAT50-D"],
    }
    for parent_id, sizes in cat_series.items():
        if parent_id in tree.categories:
            ensure_size_children(tree, parent_id, sizes)

    tree.refresh()
    for cid in [249]:
        # Keep legacy Korloy branch in DB if it still has products,
        # but do not surface it in the curated front-end order map.
        tree.delete_if_empty(cid)

    print("Final 2026-05-18 cleanup complete.")


if __name__ == "__main__":
    try:
        main()
    except urllib.error.HTTPError as exc:
        print("HTTP ERROR", exc.code, exc.reason)
        print(exc.read().decode("utf-8", "replace"))
        sys.exit(1)
