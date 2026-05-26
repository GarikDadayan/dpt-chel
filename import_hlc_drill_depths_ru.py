import json
import urllib.parse
import urllib.request
from pathlib import Path


BASE = "https://dpt-chel.ru/wp-json/wc/v3"
AUTH = {
    "consumer_key": "ck_53039b809a0d09824374736706e0421eb8069ba1",
    "consumer_secret": "cs_c3aa538282d146418f23b6bb355a61d41b13d8a9",
}

PRICE = "1680"
CATEGORY_ID = 45
RESULT_PATH = Path("/home/garik/my-project/my-project/hlc-drill-depths-created.json")

# Reuse the same gallery setup as the HLC series the user configured.
IMAGES = [{"id": 4440}, {"id": 4437}, {"id": 4438}, {"id": 4439}]
INLINE_IMAGE_BLOCK = (
    '<p><img class="size-medium wp-image-4437 aligncenter" '
    'src="https://dpt-chel.ru/wp-content/uploads/2026/04/'
    '%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-'
    '%D0%BE%D1%82-2026-04-27-21-21-59-300x86.png" alt="" width="300" height="86" /></p>'
)

GROUPS = {
    "3xD": [
        ("DS28", "32", "128", "71", "58"),
        ("DS32", "32", "146", "85", "58"),
        ("DS36", "32", "166", "97", "58"),
        ("DS40", "50", "183", "107", "68"),
        ("DS45", "50", "206", "122", "68"),
        ("DS50", "50", "228", "135", "68"),
        ("DS56", "50", "259", "156", "68"),
        ("DS63", "50", "289", "174", "68"),
    ],
    "5xD": [
        ("DS28", "32", "190", "133", "58"),
        ("DS32", "32", "216", "155", "58"),
        ("DS36", "32", "244", "175", "58"),
        ("DS40", "50", "271", "195", "68"),
        ("DS45", "50", "304", "220", "68"),
        ("DS50", "50", "338", "245", "68"),
        ("DS56", "50", "383", "280", "68"),
        ("DS63", "50", "429", "314", "68"),
    ],
    "8xD": [
        ("DS28", "32", "283", "226", "58"),
        ("DS32", "32", "321", "260", "58"),
        ("DS36", "32", "361", "292", "58"),
        ("DS40", "50", "403", "327", "68"),
        ("DS45", "50", "451", "367", "68"),
        ("DS50", "50", "503", "410", "68"),
        ("DS56", "50", "569", "466", "68"),
        ("DS63", "50", "639", "524", "68"),
    ],
    "10xD": [
        ("DS28", "32", "345", "288", "58"),
        ("DS32", "32", "391", "330", "58"),
        ("DS36", "32", "439", "370", "58"),
        ("DS40", "50", "491", "415", "68"),
        ("DS45", "50", "549", "465", "68"),
        ("DS50", "50", "613", "520", "68"),
        ("DS56", "50", "693", "590", "68"),
        ("DS63", "50", "779", "664", "68"),
    ],
}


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


def existing_skus():
    products = request_json("GET", f"/products?category={CATEGORY_ID}&per_page=100&orderby=date&order=desc")
    return {product["sku"] for product in products if product.get("sku")}


def table_html(rows):
    body = []
    for sku, d, l1, l2, ls in rows:
        body.append(
            "<tr>"
            f"<td>{sku}</td><td>{d}</td><td>{l1}</td><td>{l2}</td><td>{ls}</td>"
            "</tr>"
        )
    return (
        INLINE_IMAGE_BLOCK
        + '<h2>Размеры и варианты</h2>'
        + '<table class="spec-table"><thead><tr>'
        + '<th>Артикул</th><th>D</th><th>L1</th><th>L2</th><th>Ls</th>'
        + '</tr></thead><tbody>'
        + "".join(body)
        + "</tbody></table>"
    )


def product_payload(depth, rows):
    parent_sku = f"HLC-DRILL-{depth}"
    name = f"HLC drill {depth} Корпус сверла"
    desc = (
        f"<p>{name} — корпус сверла со сменными головками серии HLC drill с глубиной {depth}. "
        "В одном товаре собраны варианты по артикулу DS, а нужный размер выбирается из списка ниже.</p>"
        '<ul class="product-advantages">'
        f"<li>Глубина сверления: {depth}</li>"
        "<li>Корпус сверла со сменными головками для станков с ЧПУ</li>"
        "<li>Подбор по артикулу DS и габаритам</li>"
        "<li>Вариации только по корпусу, без выбора пластины</li>"
        "</ul>"
        '<div class="stock-info"><div class="stock-title">Под заказ</div>'
        '<div class="stock-item">Срок поставки: 21-28 дней</div>'
        '<div class="stock-item">Прямые поставки от производителя</div></div>'
        "<h2>Характеристики</h2>"
        '<table class="spec-table"><tbody>'
        "<tr><td>Тип товара</td><td>Корпус сверла со сменными головками</td></tr>"
        "<tr><td>Серия</td><td>HLC drill</td></tr>"
        f"<tr><td>Глубина сверления</td><td>{depth}</td></tr>"
        f"<tr><td>Количество вариантов</td><td>{len(rows)}</td></tr>"
        "</tbody></table>"
        + table_html(rows)
        + "<h2>Доставка и оплата</h2>"
        + '<div class="delivery-box"><p><strong>Доставка:</strong> по России транспортными компаниями.<br>'
        + "<strong>Срок поставки:</strong> 21-28 дней.<br>"
        + "<strong>Оплата:</strong> безналичный расчет.<br>"
        + "<strong>Подбор:</strong> поможем подобрать подходящий вариант по длине и артикулу.</p></div>"
    )
    return {
        "name": name,
        "type": "variable",
        "status": "publish",
        "sku": parent_sku,
        "regular_price": PRICE,
        "description": desc,
        "short_description": f"<p>{name} — выбор варианта корпуса по артикулу DS.</p>",
        "categories": [{"id": CATEGORY_ID}],
        "images": IMAGES,
        "attributes": [
            {
                "name": "Артикул DS",
                "visible": True,
                "variation": True,
                "options": [row[0] for row in rows],
            }
        ],
        "meta_data": [
            {"key": "series", "value": "HLC drill"},
            {"key": "drilling_depth", "value": depth},
        ],
    }


def variations_payload(depth, rows):
    items = []
    for sku, d, l1, l2, ls in rows:
        items.append(
            {
                "regular_price": PRICE,
                "sku": f"HLC-DRILL-{depth}-{sku}",
                "attributes": [{"name": "Артикул DS", "option": sku}],
                "description": (
        f"Артикул: {sku}; Тип: корпус сверла; Глубина сверления: {depth}; D: {d}; "
        f"L1: {l1}; L2: {l2}; Ls: {ls}"
                ),
                "meta_data": [
                    {"key": "cat_no", "value": sku},
                    {"key": "drilling_depth", "value": depth},
                    {"key": "D", "value": d},
                    {"key": "L1", "value": l1},
                    {"key": "L2", "value": l2},
                    {"key": "Ls", "value": ls},
                ],
            }
        )
    return {"create": items}


def main():
    skus = existing_skus()
    created = []
    for depth, rows in GROUPS.items():
        parent_sku = f"HLC-DRILL-{depth}"
        if parent_sku in skus:
            continue
        product = request_json("POST", "/products", product_payload(depth, rows))
        variations = request_json(
            "POST",
            f"/products/{product['id']}/variations/batch",
            variations_payload(depth, rows),
        )
        created.append(
            {
                "id": product["id"],
                "sku": product["sku"],
                "name": product["name"],
                "permalink": product["permalink"],
                "variations": [{"id": v["id"], "sku": v["sku"]} for v in variations.get("create", [])],
            }
        )
        print(f"created {product['id']} {product['name']}")

    RESULT_PATH.write_text(json.dumps(created, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"created": len(created)}, ensure_ascii=False))


if __name__ == "__main__":
    main()
