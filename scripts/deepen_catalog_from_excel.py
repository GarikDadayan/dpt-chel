#!/usr/bin/env python3
import base64
import json
import sys
import urllib.error
import urllib.request

BASE = "https://dpt-chel.ru/wp-json/wc/v3"
USER = "codex"
PASS = "bbsv7PzOO3ZzUuryJbv5Dd60"
AUTH = base64.b64encode(f"{USER}:{PASS}".encode()).decode()


def api_request(method: str, path: str, data=None):
    url = BASE + path
    headers = {"Authorization": f"Basic {AUTH}", "Content-Type": "application/json"}
    payload = None if data is None else json.dumps(data).encode()
    req = urllib.request.Request(url, data=payload, method=method, headers=headers)
    with urllib.request.urlopen(req, timeout=60) as resp:
        raw = resp.read().decode()
        return json.loads(raw) if raw else None


def get_all_categories():
    out = []
    page = 1
    while True:
        batch = api_request("GET", f"/products/categories?per_page=100&page={page}&orderby=id&order=asc")
        if not batch:
            break
        out.extend(batch)
        if len(batch) < 100:
            break
        page += 1
    return out


class Tree:
    def __init__(self):
        self.refresh()

    def refresh(self):
        self.categories = {int(c["id"]): c for c in get_all_categories()}

    def by_name(self, name):
        return [c for c in self.categories.values() if c["name"] == name]

    def find_child(self, parent_id, name):
        parent_id = int(parent_id)
        for c in self.categories.values():
            if int(c["parent"]) == parent_id and c["name"] == name:
                return c
        return None

    def ensure_child(self, parent_id, name, slug=None):
        term = self.find_child(parent_id, name)
        if term:
            return term
        payload = {"name": name, "parent": int(parent_id)}
        if slug:
            payload["slug"] = slug
        created = api_request("POST", "/products/categories", payload)
        self.categories[int(created["id"])] = created
        print("CREATED", created["id"], name, "parent", parent_id)
        return created

    def update(self, term_id, **fields):
        current = self.categories[int(term_id)]
        payload = {}
        for k, v in fields.items():
            if v is not None and current.get(k) != v:
                payload[k] = v
        if not payload:
            return current
        updated = api_request("PUT", f"/products/categories/{term_id}", payload)
        self.categories[int(term_id)] = updated
        print("UPDATED", term_id, payload)
        return updated


def main():
    tree = Tree()

    # Точение
    iso = tree.categories[251]
    outer = tree.categories[252]
    inner = tree.ensure_child(251, "Внутреннее точение", slug="vnutrennee-tochenie")
    tree.update(38, name="Державки", parent=outer["id"])
    outer_plate = tree.find_child(outer["id"], "Пластины") or tree.ensure_child(outer["id"], "Пластины", slug="iso-outer-plates")
    inner_holder = tree.categories[39]
    tree.update(inner_holder["id"], name="Державки", parent=inner["id"])
    inner_plate = tree.find_child(inner["id"], "Пластины") or tree.ensure_child(inner["id"], "Пластины", slug="iso-inner-plates")

    grooving = tree.categories[254]
    outer_groove = tree.categories[36]
    inner_groove = tree.categories[40]
    face_groove = tree.find_child(grooving["id"], "Торцевые канавки") or tree.ensure_child(grooving["id"], "Торцевые канавки", slug="torcevye-kanavki")
    tree.update(293, name="Державки", parent=outer_groove["id"])
    tree.update(32, name="Пластины", parent=outer_groove["id"])
    tree.update(294, name="Державки", parent=inner_groove["id"])
    tree.ensure_child(inner_groove["id"], "Пластины", slug="inner-groove-plates")
    tree.ensure_child(face_groove["id"], "Державки", slug="face-groove-holders")
    tree.ensure_child(face_groove["id"], "Пластины", slug="face-groove-plates")

    # Обработка отверстий
    tree.update(35, parent=44)
    tree.ensure_child(44, "Запчасти", slug="insert-drill-parts")

    for depth in ["2D", "3D", "5D", "8D", "10D", "12D", "Пластины", "Запчасти"]:
        tree.ensure_child(45, depth, slug=f"replaceable-head-{depth.lower().replace(' ','-')}")

    for depth in ["3D", "5D", "8D", "10D", "12D", "Пластины", "Запчасти"]:
        tree.ensure_child(259, depth, slug=f"cartridge-drill-{depth.lower().replace(' ','-')}")

    dry = tree.find_child(50, "Сверла без СОЖ") or tree.ensure_child(50, "Сверла без СОЖ", slug="sverla-bez-sozh")
    wet = tree.find_child(50, "Сверла с СОЖ") or tree.ensure_child(50, "Сверла с СОЖ", slug="sverla-s-sozh")
    for parent in [dry["id"], wet["id"]]:
        for depth in ["2D", "3D", "5D", "8D", "10D", "12D"]:
            tree.ensure_child(parent, depth, slug=f"{parent}-{depth.lower()}")

    tree.update(51, parent=27)
    for parent_id, prefix in [(262, "ruzheynye"), (263, "pushechnye"), (28, "rastochnye")]:
        tree.ensure_child(parent_id, "Пластины", slug=f"{prefix}-plates")
        tree.ensure_child(parent_id, "Запчасти", slug=f"{prefix}-parts")

    # Фрезерование
    flat = tree.categories[266]
    step = tree.categories[267]
    profile = tree.categories[268]
    chamfer = tree.categories[269]
    thread = tree.categories[270]
    worm = tree.categories[271]

    tree.update(54, name="Корпуса фрез", parent=flat["id"])
    common_groups = [
        ("Монолитные фрезы", "monolitnye-frezy"),
        ("Корпуса фрез", "korpusa-frez"),
        ("Пластины", "plastiny"),
        ("Запчасти", "zapchasti"),
        ("Оправки для фрез", "opravki-dlya-frez"),
    ]
    for parent in [flat["id"], step["id"], profile["id"]]:
        for name, slug in common_groups:
            tree.ensure_child(parent, name, slug=f"{parent}-{slug}")
    for parent in [chamfer["id"]]:
        for name, slug in common_groups[:-1]:
            tree.ensure_child(parent, name, slug=f"{parent}-{slug}")

    inner_proc = tree.ensure_child(thread["id"], "Внутренняя обработка", slug="vnutrennyaya-obrabotka")
    for name, slug in [("Пластины", "plates"), ("Корпуса", "bodies"), ("Запчасти", "parts")]:
        tree.ensure_child(inner_proc["id"], name, slug=f"thread-inner-{slug}")

    worm_bodies = tree.ensure_child(worm["id"], "Корпуса червячно-модульных фрез", slug="worm-bodies")
    for name, slug in [("Пластины", "plates"), ("Запчасти", "parts")]:
        tree.ensure_child(worm_bodies["id"], name, slug=f"worm-bodies-{slug}")
    tree.ensure_child(worm["id"], "Монолитные червячно-модульные фрезы", slug="worm-monolith")
    dolbyaki = tree.ensure_child(worm["id"], "Долбяки", slug="dolbyaki")
    for name, slug in [("Пластины", "plates"), ("Запчасти", "parts")]:
        tree.ensure_child(dolbyaki["id"], name, slug=f"dolbyaki-{slug}")

    tree.refresh()
    print("DONE")


if __name__ == "__main__":
    try:
        main()
    except urllib.error.HTTPError as exc:
        print("HTTP ERROR", exc.code, exc.reason)
        print(exc.read().decode("utf-8", "replace"))
        sys.exit(1)
