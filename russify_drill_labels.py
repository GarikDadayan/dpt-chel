import json
import urllib.parse
import urllib.request


BASE = "https://dpt-chel.ru/wp-json/wc/v3"
AUTH = {
    "consumer_key": "ck_53039b809a0d09824374736706e0421eb8069ba1",
    "consumer_secret": "cs_c3aa538282d146418f23b6bb355a61d41b13d8a9",
}
CATEGORY_ID = 27


PRODUCT_REPLACEMENTS = [
    ("по всему диапазону Insert", "по всему диапазону пластин"),
    ("Диапазон Insert", "Диапазон пластины"),
    ("Compatible inserts", "Совместимые пластины"),
    (">Interface<", ">Исполнение<"),
    (">Insert<", ">Пластина<"),
    (">Cat.No<", ">Артикул<"),
    (">Model<", ">Модель<"),
    ("Cat.No:", "Артикул:"),
    ("Interface:", "Исполнение:"),
    ("Insert:", "Пластина:"),
    ("Depth:", "Глубина сверления:"),
    ("Shank:", "Хвостовик:"),
    ("D:", "Диаметр:"),
    ("d:", "Хвостовик:"),
]


def request_json(method: str, path: str, payload=None):
    url = f"{BASE}{path}"
    if "?" in url:
        url += "&" + urllib.parse.urlencode(AUTH)
    else:
        url += "?" + urllib.parse.urlencode(AUTH)

    data = None
    headers = {}
    if payload is not None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        headers["Content-Type"] = "application/json"

    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req) as response:
        return json.load(response)


def apply_replacements(text: str) -> str:
    updated = text or ""
    for old, new in PRODUCT_REPLACEMENTS:
        updated = updated.replace(old, new)
    return updated


def main():
    products = request_json(
        "GET",
        f"/products?category={CATEGORY_ID}&per_page=100&orderby=date&order=desc",
    )

    changed_products = []
    changed_variations = []

    for product in products:
        new_description = apply_replacements(product.get("description", ""))
        new_short_description = apply_replacements(product.get("short_description", ""))

        payload = {}
        if new_description != product.get("description", ""):
            payload["description"] = new_description
        if new_short_description != product.get("short_description", ""):
            payload["short_description"] = new_short_description

        if payload:
            request_json("PUT", f"/products/{product['id']}", payload)
            changed_products.append((product["id"], product["name"]))

        if product.get("type") != "variable":
            continue

        variations = request_json("GET", f"/products/{product['id']}/variations?per_page=100")
        for variation in variations:
            old_description = variation.get("description", "") or ""
            new_variation_description = apply_replacements(old_description)
            if new_variation_description == old_description:
                continue
            request_json(
                "PUT",
                f"/products/{product['id']}/variations/{variation['id']}",
                {"description": new_variation_description},
            )
            changed_variations.append((product["id"], variation["id"], variation.get("sku", "")))

    print("Products updated:")
    for product_id, name in changed_products:
        print(f"- {product_id}: {name}")

    print("Variations updated:")
    for product_id, variation_id, sku in changed_variations:
        print(f"- product {product_id}, variation {variation_id}, sku {sku}")


if __name__ == "__main__":
    main()
