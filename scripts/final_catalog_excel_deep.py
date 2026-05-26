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
BACKUP = Path("/home/garik/my-project/my-project/tmp/product-cat-backup-20260517-before-deep-excel-final.json")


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
        current = self.categories[int(cid)]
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
    return f"{product.get('name','')} {product.get('sku','')}".upper()


def move_product_to_child(product, old_cat_id, child_id):
    cat_ids = [int(c["id"]) for c in product["categories"] if int(c["id"]) != int(old_cat_id)]
    if int(child_id) not in cat_ids:
        cat_ids.append(int(child_id))
    payload = {"categories": [{"id": cid} for cid in sorted(set(cat_ids))]}
    api_request("PUT", f"/products/{product['id']}", payload)
    print("MOVED PRODUCT", product["id"], "from", old_cat_id, "to", child_id)


def move_products_by_size(parent_cat_id, rules):
    products = get_products_in_category(parent_cat_id)
    for product in products:
        text = product_text(product)
        for pattern, target_id in rules:
            if re.search(pattern, text):
                move_product_to_child(product, parent_cat_id, target_id)
                break


def main():
    tree = Tree()
    tree.backup()

    # 1. Turning -> threading refinement
    threading = 255
    ext = tree.ensure_child(threading, "Наружная резьба", slug="narezanie-rezby-naruzhnaya")
    inn = tree.ensure_child(threading, "Внутренняя резьба", slug="narezanie-rezby-vnutrennyaya")
    micro = tree.ensure_child(threading, "Мелкоразмерная обработка резьбы", slug="narezanie-rezby-melkorazmernaya")
    tree.ensure_child(ext["id"], "Пластины")
    tree.ensure_child(ext["id"], "Державки")
    tree.ensure_child(inn["id"], "Пластины")
    tree.ensure_child(inn["id"], "Державки")
    tree.ensure_child(micro["id"], "Вставки")
    tree.ensure_child(micro["id"], "Державки")

    # old short categories are no longer needed if empty
    tree.refresh()
    tree.delete_if_empty(34)
    tree.delete_if_empty(41)

    # 2. Reamers
    if 261 in tree.categories:
        tree.ensure_child(261, "Оправки для разверток", slug="opravki-dlya-razvertok")

    # 3. Remove extra level under milling plane processing
    if 55 in tree.categories:
        products = get_products_in_category(55)
        for product in products:
            move_product_to_child(product, 55, 54)
        tree.refresh()
        tree.delete_if_empty(55)

    # 4. BT/BBT branch
    bt_bbt = 67
    bbt_er = tree.ensure_child(bt_bbt, "BBT-ER", slug="bbt-er")
    bbt_sf = tree.ensure_child(bt_bbt, "BBT-SF", slug="bbt-sf")

    # 5. HSK-E branch
    hske = 284
    hske_phc = tree.ensure_child(hske, "HSK-E-PHC", slug="hsk-e-phc")
    hske_hcs = tree.ensure_child(hske, "HSK-E-HCS", slug="hsk-e-hcs")
    hske_sf45 = tree.ensure_child(hske, "HSK-E SF 4.5°", slug="hsk-e-sf-45")
    hske_sf3 = tree.ensure_child(hske, "HSK-E SF 3°", slug="hsk-e-sf-3")
    hske_er = tree.ensure_child(hske, "HSK-E ER", slug="hsk-e-er")
    hske_ger = tree.ensure_child(hske, "HSK-E GER", slug="hsk-e-ger")
    hske_gsk = tree.ensure_child(hske, "HSK-E GSK", slug="hsk-e-gsk")
    hske_sdc = tree.ensure_child(hske, "HSK-E SDC", slug="hsk-e-sdc")
    hske_mc = tree.ensure_child(hske, "HSK-E MC", slug="hsk-e-mc")
    hske_oz = tree.ensure_child(hske, "HSK-E OZ", slug="hsk-e-oz")
    hske_fmb = tree.ensure_child(hske, "HSK-E FMB", slug="hsk-e-fmb")
    hske_sla = tree.ensure_child(hske, "HSK-E SLA", slug="hsk-e-sla")
    hske_apu = tree.ensure_child(hske, "HSK-E APU", slug="hsk-e-apu")
    hske_d = tree.ensure_child(hske, "HSK-E D", slug="hsk-e-d")

    # 6. Size categories
    size_sets = {
        72: ["BT30-ER", "BT40-ER", "BT50-ER"],
        bbt_er["id"]: ["BBT30-ER", "BBT40-ER", "BBT50-ER"],
        70: ["BT30-SF", "BT40-SF", "BT50-SF"],
        71: ["BT30-SF", "BT40-SF", "BT50-SF"],
        bbt_sf["id"]: ["BBT30-SF", "BBT40-SF", "BBT50-SF"],
        77: ["BT30-FMB", "BT40-FMB", "BT50-FMB"],
        141: ["SK30-ER", "SK40-ER", "SK50-ER"],
        176: ["CAT40-ER", "CAT50-ER"],
        84: ["HSK32A-ER", "HSK40A-ER", "HSK50A-ER", "HSK63A-ER", "HSK100A-ER"],
        hske_phc["id"]: ["HSK32E-PHC", "HSK40E-PHC", "HSK50E-PHC", "HSK63E-PHC"],
        hske_hcs["id"]: ["HSK50E-HCS", "HSK63E-HCS", "HSK100E-HCS"],
        hske_sf45["id"]: ["HSK32E-SF", "HSK40E-SF", "HSK50E-SF", "HSK63E-SF"],
        hske_sf3["id"]: ["HSK32E-SF", "HSK40E-SF", "HSK50E-SF"],
        hske_er["id"]: ["HSK25E-ER", "HSK32E-ER", "HSK40E-ER", "HSK50E-ER", "HSK63E-ER"],
        hske_ger["id"]: ["HSK25E-GER", "HSK32E-GER", "HSK40E-GER", "HSK50E-GER", "HSK63E-GER"],
        hske_gsk["id"]: ["HSK40E-GSK", "HSK50E-GSK", "HSK63E-GSK"],
        hske_sdc["id"]: ["HSK50E-SDC", "HSK63E-SDC"],
        hske_mc["id"]: ["HSK50E-MC", "HSK63E-MC"],
        hske_oz["id"]: ["HSK63E-OZ"],
        hske_fmb["id"]: ["HSK32E-FMB", "HSK40E-FMB", "HSK50E-FMB", "HSK63E-FMB"],
        hske_sla["id"]: ["HSK32E-SLA", "HSK40E-SLA", "HSK50E-SLA", "HSK63E-SLA"],
        hske_apu["id"]: ["HSK50E-APU", "HSK63E-APU"],
        hske_d["id"]: ["HSK25EA-D", "HSK40E-D", "HSK50E-D", "HSK63E-D"],
    }

    created_sizes = {}
    for parent_id, names in size_sets.items():
        for name in names:
            cat = tree.ensure_child(parent_id, name)
            created_sizes[(parent_id, name)] = cat["id"]

    # 7. Reassign products from series parents into size children where safely recognizable
    move_products_by_size(72, [
        (r"BT[\s-]*30", created_sizes[(72, "BT30-ER")]),
        (r"BT[\s-]*40", created_sizes[(72, "BT40-ER")]),
        (r"BT[\s-]*50", created_sizes[(72, "BT50-ER")]),
    ])
    move_products_by_size(77, [
        (r"BT[\s-]*30", created_sizes[(77, "BT30-FMB")]),
        (r"BT[\s-]*40", created_sizes[(77, "BT40-FMB")]),
        (r"BT[\s-]*50", created_sizes[(77, "BT50-FMB")]),
    ])
    move_products_by_size(71, [
        (r"BT[\s-]*30", created_sizes[(71, "BT30-SF")]),
        (r"BT[\s-]*40", created_sizes[(71, "BT40-SF")]),
        (r"BT[\s-]*50", created_sizes[(71, "BT50-SF")]),
    ])
    move_products_by_size(70, [
        (r"BT[\s-]*30", created_sizes[(70, "BT30-SF")]),
        (r"BT[\s-]*40", created_sizes[(70, "BT40-SF")]),
        (r"BT[\s-]*50", created_sizes[(70, "BT50-SF")]),
    ])
    move_products_by_size(141, [
        (r"SK[\s-]*30", created_sizes[(141, "SK30-ER")]),
        (r"SK[\s-]*40", created_sizes[(141, "SK40-ER")]),
        (r"SK[\s-]*50", created_sizes[(141, "SK50-ER")]),
    ])
    move_products_by_size(176, [
        (r"CAT[\s-]*40", created_sizes[(176, "CAT40-ER")]),
        (r"CAT[\s-]*50", created_sizes[(176, "CAT50-ER")]),
    ])
    move_products_by_size(84, [
        (r"HSK[\s-]*32A", created_sizes[(84, "HSK32A-ER")]),
        (r"HSK[\s-]*40A", created_sizes[(84, "HSK40A-ER")]),
        (r"HSK[\s-]*50A", created_sizes[(84, "HSK50A-ER")]),
        (r"HSK[\s-]*63A", created_sizes[(84, "HSK63A-ER")]),
        (r"HSK[\s-]*100A", created_sizes[(84, "HSK100A-ER")]),
    ])

    print("Deep final Excel cleanup complete.")


if __name__ == "__main__":
    try:
        main()
    except urllib.error.HTTPError as exc:
        print("HTTP ERROR", exc.code, exc.reason)
        print(exc.read().decode("utf-8", "replace"))
        sys.exit(1)
