import json
import urllib.parse
import urllib.request
from pathlib import Path


BASE = "https://dpt-chel.ru/wp-json/wc/v3"
AUTH = {
    "consumer_key": "ck_53039b809a0d09824374736706e0421eb8069ba1",
    "consumer_secret": "cs_c3aa538282d146418f23b6bb355a61d41b13d8a9",
}

PAYLOAD_PATH = Path("/home/garik/my-project/my-project/hld-products.json")
RESULT_PATH = Path("/home/garik/my-project/my-project/hld-created-products-remaining.json")

INLINE_IMAGE_BLOCK = (
    '<p><img class="alignnone size-medium wp-image-4176 aligncenter" '
    'src="https://dpt-chel.ru/wp-content/uploads/2026/04/'
    '%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-'
    '%D0%BE%D1%82-2026-04-26-01-41-29-300x108.png" alt="" width="300" height="108" /></p>'
)
GALLERY_IMAGES = [{"id": 4175}, {"id": 4176}, {"id": 4177}, {"id": 4174}]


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


def get_existing_hld_skus():
    products = request_json("GET", "/products?category=27&per_page=100&orderby=date&order=desc")
    return {p.get("sku") for p in products if "HLD" in p.get("name", "") or "HLD" in (p.get("sku") or "")}


def russify_product(product):
    sku = product["sku"]
    desc = product["description"]
    short = product["short_description"]

    desc = desc.replace(f"{sku} Crown Drill —", f"{sku} —")
    desc = desc.replace("по всему диапазону Insert", "по всему диапазону пластин")
    desc = desc.replace("Диапазон Insert", "Диапазон пластины")
    desc = desc.replace(">Interface<", ">Исполнение<")
    desc = desc.replace(">Совместимые пластины<", ">Совместимые пластины<")
    desc = desc.replace("<h2>Совместимые пластины</h2>", INLINE_IMAGE_BLOCK + "<h2>Совместимые пластины</h2>", 1)

    short = short.replace(f"{sku} Crown Drill —", f"{sku} —")

    product["name"] = f"{sku} Корончатое сверло"
    product["description"] = desc
    product["short_description"] = short
    product["images"] = GALLERY_IMAGES
    return product


def russify_variation(variation):
    desc = variation.get("description", "")
    desc = desc.replace("Cat.No:", "Артикул:")
    desc = desc.replace("Depth:", "Глубина сверления:")
    desc = desc.replace("Insert:", "Пластина:")
    desc = desc.replace("d:", "Хвостовик:")
    desc = desc.replace("Interface:", "Исполнение:")
    desc = desc.replace("Compatible inserts:", "Совместимые пластины:")
    variation["description"] = desc
    return variation


def main():
    existing_skus = get_existing_hld_skus()
    payload = json.loads(PAYLOAD_PATH.read_text(encoding="utf-8"))

    created = []
    for item in payload["products"]:
        product = item["product"]
        if product["sku"] in existing_skus:
            continue

        product = russify_product(product)
        variations = [russify_variation(v) for v in item["variations"]]

        created_product = request_json("POST", "/products", product)
        variation_batch = request_json(
            "POST",
            f"/products/{created_product['id']}/variations/batch",
            {"create": variations},
        )

        created.append(
            {
                "id": created_product["id"],
                "sku": created_product["sku"],
                "name": created_product["name"],
                "permalink": created_product["permalink"],
                "variations": [
                    {"id": v["id"], "sku": v["sku"]} for v in variation_batch.get("create", [])
                ],
            }
        )
        print(f"created {created_product['id']} {created_product['name']}")

    RESULT_PATH.write_text(json.dumps(created, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"created": len(created)}, ensure_ascii=False))


if __name__ == "__main__":
    main()
