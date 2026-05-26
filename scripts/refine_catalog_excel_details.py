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
BACKUP = Path("/home/garik/my-project/my-project/tmp/product-cat-backup-20260516-before-detail-refine.json")


def api_request(method: str, path: str, data=None):
    url = BASE + path
    headers = {
        "Authorization": f"Basic {AUTH}",
        "Content-Type": "application/json",
    }
    payload = None if data is None else json.dumps(data).encode()
    request = urllib.request.Request(url, data=payload, method=method, headers=headers)
    with urllib.request.urlopen(request, timeout=60) as response:
        raw = response.read().decode()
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


class CatalogTree:
    def __init__(self):
        self.categories = {int(cat["id"]): cat for cat in get_all_categories()}

    def refresh(self):
        self.categories = {int(cat["id"]): cat for cat in get_all_categories()}

    def save_backup(self):
        BACKUP.write_text(json.dumps(list(self.categories.values()), ensure_ascii=False, indent=2), encoding="utf-8")
        print("Backup saved to", BACKUP)

    def get(self, category_id):
        return self.categories[int(category_id)]

    def find_child(self, parent_id, name):
        parent_id = int(parent_id)
        for cat in self.categories.values():
            if int(cat["parent"]) == parent_id and cat["name"] == name:
                return cat
        return None

    def ensure_child(self, parent_id, name, slug=None):
        existing = self.find_child(parent_id, name)
        if existing:
            return existing
        payload = {"name": name, "parent": int(parent_id)}
        if slug:
            payload["slug"] = slug
        created = api_request("POST", "/products/categories", payload)
        self.categories[int(created["id"])] = created
        print(f"CREATED {created['id']}: {name!r} under {parent_id}")
        return created

    def update_category(self, category_id, **fields):
        current = self.get(category_id)
        payload = {}
        for key, value in fields.items():
            if value is not None and current.get(key) != value:
                payload[key] = value
        if not payload:
            return current
        updated = api_request("PUT", f"/products/categories/{category_id}", payload)
        self.categories[int(category_id)] = updated
        print(f"UPDATED {category_id}: {payload}")
        return updated


def simple_slug(text):
    mapping = {
        " ": "-",
        "/": "-",
        "(": "",
        ")": "",
        ",": "",
        "—": "-",
        "ё": "e",
        "й": "y",
        "ц": "c",
        "у": "u",
        "к": "k",
        "е": "e",
        "н": "n",
        "г": "g",
        "ш": "sh",
        "щ": "sch",
        "з": "z",
        "х": "h",
        "ъ": "",
        "ф": "f",
        "ы": "y",
        "в": "v",
        "а": "a",
        "п": "p",
        "р": "r",
        "о": "o",
        "л": "l",
        "д": "d",
        "ж": "zh",
        "э": "e",
        "я": "ya",
        "ч": "ch",
        "с": "s",
        "м": "m",
        "и": "i",
        "т": "t",
        "ь": "",
        "б": "b",
        "ю": "yu",
    }
    value = text.strip().lower()
    for src, dst in mapping.items():
        value = value.replace(src, dst)
    return "-".join(part for part in value.split("-") if part)


def ensure_depth_children(tree, parent_id, names, slug_prefix=None):
    created = {}
    for name in names:
        slug = None
        if slug_prefix:
            slug = f"{slug_prefix}-{simple_slug(name)}"
        created[name] = tree.ensure_child(parent_id, name, slug=slug)
    return created


def main():
    tree = CatalogTree()
    tree.save_backup()

    # Stable root IDs from current catalog.
    ROOT_TURNING = 16
    ROOT_HOLES = 27
    ROOT_MILLING = 26
    ROOT_TOOLING = 29
    ROOT_SPECIAL = 30

    # Turning
    iso = tree.find_child(ROOT_TURNING, "ISO Точение") or tree.ensure_child(ROOT_TURNING, "ISO Точение")
    outside_turn = tree.find_child(iso["id"], "Наружное точение") or tree.ensure_child(iso["id"], "Наружное точение")
    inside_turn = tree.find_child(iso["id"], "Внутреннее точение") or tree.ensure_child(iso["id"], "Внутреннее точение")
    tree.update_category(37, parent=int(iso["id"]))
    tree.update_category(38, name="Державки", parent=int(outside_turn["id"]))
    tree.update_category(253, name="Пластины", parent=int(outside_turn["id"]))
    tree.update_category(39, name="Державки", parent=int(inside_turn["id"]))
    tree.update_category(292, name="Пластины", parent=int(inside_turn["id"]))

    grooving = tree.find_child(ROOT_TURNING, "Обработка канавок") or tree.ensure_child(ROOT_TURNING, "Обработка канавок")
    outside_groove = tree.find_child(grooving["id"], "Наружное точение канавок") or tree.ensure_child(grooving["id"], "Наружное точение канавок")
    inside_groove = tree.find_child(grooving["id"], "Внутреннее точение канавок") or tree.ensure_child(grooving["id"], "Внутреннее точение канавок")
    face_groove = tree.find_child(grooving["id"], "Торцевые канавки") or tree.ensure_child(grooving["id"], "Торцевые канавки")
    tree.update_category(293, name="Державки", parent=int(outside_groove["id"]))
    tree.update_category(32, name="Пластины", parent=int(outside_groove["id"]))
    tree.update_category(294, name="Державки", parent=int(inside_groove["id"]))
    tree.ensure_child(inside_groove["id"], "Пластины")
    ensure_depth_children(tree, face_groove["id"], ["Державки", "Пластины"], "turn-face-groove")

    threads = tree.find_child(ROOT_TURNING, "Нарезание резьб") or tree.ensure_child(ROOT_TURNING, "Нарезание резьб")
    tree.update_category(41, name="Резьбовые державки", parent=int(threads["id"]))
    tree.update_category(34, name="Резьбовые пластины", parent=int(threads["id"]))

    # Holemaking
    insert_bodies = tree.find_child(ROOT_HOLES, "Корпуса сверл со сменными пластинами") or tree.ensure_child(ROOT_HOLES, "Корпуса сверл со сменными пластинами")
    ensure_depth_children(tree, insert_bodies["id"], ["2D", "3D", "4D", "5D", "6D", "Пластины", "Запчасти"], "insert-body")

    head_bodies = tree.find_child(ROOT_HOLES, "Корпуса сверл со сменными головками") or tree.ensure_child(ROOT_HOLES, "Корпуса сверл со сменными головками")
    ensure_depth_children(tree, head_bodies["id"], ["2D", "3D", "5D", "8D", "10D", "12D", "Пластины", "Запчасти"], "head-body")

    cartridge_bodies = tree.find_child(ROOT_HOLES, "Корпуса сверл с картриджами") or tree.ensure_child(ROOT_HOLES, "Корпуса сверл с картриджами")
    ensure_depth_children(tree, cartridge_bodies["id"], ["3D", "5D", "8D", "10D", "12D", "Пластины", "Запчасти"], "cartridge-body")

    monolithic = tree.find_child(ROOT_HOLES, "Сверла монолитные твердосплавные") or tree.ensure_child(ROOT_HOLES, "Сверла монолитные твердосплавные")
    dry = tree.find_child(monolithic["id"], "Сверла без СОЖ") or tree.ensure_child(monolithic["id"], "Сверла без СОЖ")
    coolant = tree.find_child(monolithic["id"], "Сверла с СОЖ") or tree.ensure_child(monolithic["id"], "Сверла с СОЖ")
    ensure_depth_children(tree, dry["id"], ["2D", "3D", "5D", "8D", "10D", "12D"], "dry-drills")
    ensure_depth_children(tree, coolant["id"], ["2D", "3D", "5D", "8D", "10D", "12D"], "coolant-drills")

    tree.update_category(51, name="Центровки", parent=ROOT_HOLES)

    gun = tree.find_child(ROOT_HOLES, "Ружейные сверла") or tree.ensure_child(ROOT_HOLES, "Ружейные сверла")
    ensure_depth_children(tree, gun["id"], ["Пластины", "Запчасти"], "gundrill")

    deep = tree.find_child(ROOT_HOLES, "Пушечные сверла") or tree.ensure_child(ROOT_HOLES, "Пушечные сверла")
    ensure_depth_children(tree, deep["id"], ["Пластины", "Запчасти"], "deepdrill")

    boring = tree.find_child(ROOT_HOLES, "Расточные системы") or tree.ensure_child(ROOT_HOLES, "Расточные системы")
    ensure_depth_children(tree, boring["id"], ["Расточные системы для черновой обработки", "Расточные системы для чистовой обработки", "Пластины", "Запчасти"], "boring")

    # Move existing hole plates/spares under local wrappers to avoid visible duplicate root items.
    hole_insert_plates = tree.find_child(insert_bodies["id"], "Пластины")
    hole_insert_parts = tree.find_child(insert_bodies["id"], "Запчасти")
    if hole_insert_plates:
        tree.update_category(35, parent=int(hole_insert_plates["id"]))
    if hole_insert_parts:
        tree.update_category(31, parent=int(hole_insert_parts["id"]))

    # Milling
    planes = tree.find_child(ROOT_MILLING, "Обработка плоскостей") or tree.ensure_child(ROOT_MILLING, "Обработка плоскостей")
    tree.update_category(54, name="Корпуса фрез", parent=int(planes["id"]))
    ensure_depth_children(tree, planes["id"], ["Монолитные фрезы", "Пластины", "Запчасти", "Оправки для фрез"], "milling-planes")

    for parent_name in ["Обработка уступов", "Профильная обработка"]:
        parent = tree.find_child(ROOT_MILLING, parent_name) or tree.ensure_child(ROOT_MILLING, parent_name)
        ensure_depth_children(tree, parent["id"], ["Монолитные фрезы", "Корпуса фрез", "Пластины", "Запчасти", "Оправки для фрез"], f"milling-{simple_slug(parent_name)}")

    chamfers = tree.find_child(ROOT_MILLING, "Обработка фасок") or tree.ensure_child(ROOT_MILLING, "Обработка фасок")
    ensure_depth_children(tree, chamfers["id"], ["Монолитные фрезы", "Корпуса фрез", "Пластины", "Запчасти"], "milling-chamfers")

    thread_milling = tree.find_child(ROOT_MILLING, "Обработка резьб") or tree.ensure_child(ROOT_MILLING, "Обработка резьб")
    inner_thread = tree.find_child(thread_milling["id"], "Внутренняя обработка") or tree.ensure_child(thread_milling["id"], "Внутренняя обработка")
    ensure_depth_children(tree, inner_thread["id"], ["Пластины", "Корпуса", "Запчасти"], "milling-thread-inner")

    worm = tree.find_child(ROOT_MILLING, "Червячно-модульные фрезы") or tree.ensure_child(ROOT_MILLING, "Червячно-модульные фрезы")
    worm_bodies = tree.find_child(worm["id"], "Корпуса червячно-модульных фрез") or tree.ensure_child(worm["id"], "Корпуса червячно-модульных фрез")
    ensure_depth_children(tree, worm_bodies["id"], ["Пластины", "Запчасти"], "worm-bodies")
    tree.find_child(worm["id"], "Монолитные червячно-модульные фрезы") or tree.ensure_child(worm["id"], "Монолитные червячно-модульные фрезы")
    dolbyaki = tree.find_child(worm["id"], "Долбяки") or tree.ensure_child(worm["id"], "Долбяки")
    ensure_depth_children(tree, dolbyaki["id"], ["Пластины", "Запчасти"], "worm-dolbyaki")

    # Tooling exact order items should exist
    tooling_names = [
        "Токарные оправки",
        "Фрезерные оправки",
        "Антивибрационные оправки",
        "Прижимы для фрезерных станков",
        "Тиски",
        "Цанги",
        "Ключи",
        "Фрезерные патроны",
    ]
    for name in tooling_names:
        tree.find_child(ROOT_TOOLING, name) or tree.ensure_child(ROOT_TOOLING, name)

    # Special instrument exact set
    special_names = [
        "Корпуса сверл",
        "Резьбовые пластины",
        "Сверла монолитные",
        "Токарные оправки",
        "Фрезерные оправки",
        "Фрезы монолитные",
    ]
    for name in special_names:
        tree.find_child(ROOT_SPECIAL, name) or tree.ensure_child(ROOT_SPECIAL, name)

    tree.refresh()
    print("Detail refine finished.")


if __name__ == "__main__":
    try:
        main()
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", "replace")
        print("HTTP ERROR", exc.code, exc.reason)
        print(body)
        sys.exit(1)
