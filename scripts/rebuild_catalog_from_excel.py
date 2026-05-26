#!/usr/bin/env python3
import base64
import json
import sys
import urllib.error
import urllib.parse
import urllib.request


BASE = "https://dpt-chel.ru/wp-json/wc/v3"
USER = "codex"
PASS = "bbsv7PzOO3ZzUuryJbv5Dd60"
AUTH = base64.b64encode(f"{USER}:{PASS}".encode()).decode()


def api_request(method: str, path: str, data=None):
    url = BASE + path
    headers = {
        "Authorization": f"Basic {AUTH}",
        "Content-Type": "application/json",
    }
    payload = None if data is None else json.dumps(data).encode()
    req = urllib.request.Request(url, data=payload, method=method, headers=headers)
    with urllib.request.urlopen(req, timeout=60) as resp:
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


class CatalogTree:
    def __init__(self, categories):
        self.categories = {int(cat["id"]): cat for cat in categories}

    def refresh(self):
        self.categories = {int(cat["id"]): cat for cat in get_all_categories()}

    def find_child(self, parent_id, name):
        parent_id = int(parent_id)
        for cat in self.categories.values():
            if int(cat["parent"]) == parent_id and cat["name"] == name:
                return cat
        return None

    def find_by_name(self, name):
        return [cat for cat in self.categories.values() if cat["name"] == name]

    def update_category(self, category_id, **fields):
        current = self.categories[int(category_id)]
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

    def delete_category(self, category_id):
        api_request("DELETE", f"/products/categories/{category_id}?force=true")
        self.categories.pop(int(category_id), None)
        print(f"DELETED {category_id}")

    def ensure_child(self, parent_id, name, slug=None):
        existing = self.find_child(parent_id, name)
        if existing:
            return existing
        payload = {"name": name, "parent": int(parent_id)}
        if slug:
            payload["slug"] = slug
        created = api_request("POST", "/products/categories", payload)
        self.categories[int(created["id"])] = created
        print(f"CREATED {created['id']}: name={name!r}, parent={parent_id}")
        return created


def main():
    tree = CatalogTree(get_all_categories())
    backup_path = "/home/garik/my-project/my-project/tmp/product-cat-backup-20260516-before-excel-rebuild.json"
    with open(backup_path, "w", encoding="utf-8") as fh:
        json.dump(list(tree.categories.values()), fh, ensure_ascii=False, indent=2)
    print("Backup saved to", backup_path)

    # Stable root IDs reused from current catalog.
    roots = {
        "turning": 16,
        "holes": 27,
        "milling": 26,
        "tooling": 29,
        "special": 30,
    }

    tree.update_category(roots["turning"], name="Точение", parent=0)
    tree.update_category(roots["holes"], name="Обработка отверстий", parent=0)
    tree.update_category(roots["milling"], name="Фрезерование", parent=0)
    tree.update_category(roots["tooling"], name="Оснастка для станков", parent=0)
    tree.update_category(roots["special"], name="Специальный инструмент", parent=0)

    # ТОЧЕНИЕ
    turning_grooving = tree.ensure_child(16, "Обработка канавок")
    turning_threads = tree.ensure_child(16, "Нарезание резьб")
    turning_holders = tree.ensure_child(16, "Державки")
    turning_plates = tree.ensure_child(16, "Пластины")
    tree.ensure_child(16, "ISO Точение")

    tree.update_category(25, parent=int(turning_holders["id"]))
    tree.update_category(36, parent=int(turning_grooving["id"]))
    tree.update_category(40, parent=int(turning_grooving["id"]))
    tree.update_category(34, parent=int(turning_threads["id"]))
    tree.update_category(41, parent=int(turning_threads["id"]))
    tree.update_category(32, parent=int(turning_plates["id"]))
    tree.update_category(37, parent=int(turning_plates["id"]))

    # ОБРАБОТКА ОТВЕРСТИЙ
    tree.update_category(44, name="Корпуса сверл со сменными пластинами", parent=27)
    duplicate_insert = tree.categories.get(258)
    if duplicate_insert and int(duplicate_insert["parent"]) == 27 and duplicate_insert["name"] == "Корпуса сверл со сменными пластинами" and int(duplicate_insert.get("count", 0)) == 0:
        tree.delete_category(258)

    holes_insert = tree.find_child(27, "Корпуса сверл со сменными пластинами") or tree.ensure_child(27, "Корпуса сверл со сменными пластинами")
    holes_heads = tree.ensure_child(27, "Корпуса сверл со сменными головками")
    holes_cart = tree.ensure_child(27, "Корпуса сверл с картриджами")
    holes_gost = tree.ensure_child(27, "Сверла ГОСТ")
    holes_ream = tree.ensure_child(27, "Развертки")
    holes_gundrill = tree.ensure_child(27, "Ружейные сверла")
    holes_deep = tree.ensure_child(27, "Пушечные сверла")
    holes_plates = tree.ensure_child(27, "Пластины")
    holes_parts = tree.ensure_child(27, "Запчасти")

    tree.update_category(45, parent=27)
    tree.update_category(49, parent=int(holes_cart["id"]))
    tree.update_category(47, parent=45)
    tree.update_category(48, parent=45)
    tree.update_category(50, name="Сверла монолитные твердосплавные", parent=27)
    tree.update_category(51, parent=int(holes_gost["id"]))
    tree.update_category(28, parent=27)
    tree.update_category(46, parent=28)
    tree.update_category(35, parent=int(holes_plates["id"]))
    tree.update_category(31, parent=int(holes_parts["id"]))
    tree.update_category(248, parent=44)

    # ФРЕЗЕРОВАНИЕ
    mill_planes = tree.ensure_child(26, "Обработка плоскостей")
    tree.ensure_child(26, "Обработка уступов")
    tree.ensure_child(26, "Профильная обработка")
    tree.ensure_child(26, "Обработка фасок")
    tree.ensure_child(26, "Обработка резьб")
    tree.ensure_child(26, "Червячно-модульные фрезы")
    tree.ensure_child(26, "Нарезание зуба")
    tree.ensure_child(26, "Корпуса фрез")
    tree.ensure_child(26, "Монолитные фрезы")
    mill_plates = tree.ensure_child(26, "Пластины")
    tree.ensure_child(26, "Запчасти")

    tree.update_category(54, parent=int(mill_planes["id"]))
    tree.update_category(33, parent=int(mill_plates["id"]))

    # ОСНАСТКА
    tooling_turning_arbors = tree.ensure_child(29, "Токарные оправки")
    tree.ensure_child(29, "Фрезерные оправки")
    tree.ensure_child(29, "Антивибрационные оправки")
    tree.ensure_child(29, "Прижимы для фрезерных станков")
    tree.ensure_child(29, "Тиски")
    tree.ensure_child(29, "Цанги")
    tree.ensure_child(29, "Ключи")

    tree.update_category(66, parent=29)
    tree.update_category(151, parent=int(tooling_turning_arbors["id"]))
    tree.update_category(67, name="Фрезерные патроны BT/BBT", parent=66)
    tree.update_category(79, name="Фрезерные патроны HSK-A", parent=66)
    tree.ensure_child(66, "Фрезерные патроны HSK-E")
    tree.update_category(186, name="Фрезерные патроны HSK-F", parent=66)
    tree.update_category(135, name="Фрезерные патроны SK", parent=66)
    tree.update_category(173, name="Фрезерные патроны CAT", parent=66)
    tree.update_category(146, name="Фрезерные патроны ISO", parent=66)
    tree.update_category(154, name="Фрезерные патроны NT по DIN (2080)", parent=66)

    # СПЕЦИАЛЬНЫЙ ИНСТРУМЕНТ
    special_names = [
        ("Фрезы монолитные", "special-monolitnye-frezy"),
        ("Сверла монолитные", "special-monolitnye-sverla"),
        ("Фрезерные оправки", "special-frezernye-opravki"),
        ("Токарные оправки", "special-tokarnye-opravki"),
        ("Резьбовые пластины", "special-rezbovye-plastiny"),
        ("Корпуса сверл", "special-korpusa-sverl"),
    ]
    for name, slug in special_names:
        tree.ensure_child(30, name, slug=slug)

    tree.refresh()
    roots_now = sorted((cat["id"], cat["name"]) for cat in tree.categories.values() if int(cat["parent"]) == 0)
    print("ROOTS NOW:")
    for item in roots_now:
        print(item)


if __name__ == "__main__":
    try:
        main()
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", "replace")
        print("HTTP ERROR", exc.code, exc.reason)
        print(body)
        sys.exit(1)
