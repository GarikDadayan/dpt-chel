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
CATEGORY_ID = 27
RESULT_PATH = Path("/home/garik/my-project/my-project/hld-spare-wrench-created.json")

ROWS = [
    ("1.5mm", "7"),
    ("1.5mm", "9"),
    ("1.5mm", "12"),
    ("1.5mm", "14"),
    ("2mm", "8"),
    ("2mm", "10"),
    ("2mm", "14"),
    ("2mm", "16"),
    ("2.5mm", "9"),
    ("2.5mm", "12"),
    ("2.5mm", "15"),
    ("2.5mm", "18"),
    ("3mm", "10"),
    ("3mm", "13"),
    ("3mm", "17"),
    ("3mm", "20"),
    ("T5", "6"),
    ("T5", "7"),
    ("T5", "11"),
    ("T6", "6"),
    ("T6", "7"),
    ("T6", "11"),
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


def existing_skus():
    products = request_json("GET", "/products?category=27&per_page=100&orderby=date&order=desc")
    return {product["sku"] for product in products if product.get("sku")}


def table_html(rows):
    body = []
    for drive, length_in in rows:
        body.append(
            "<tr>"
            f"<td>{drive}</td><td>{length_in}</td>"
            "</tr>"
        )
    return (
        '<h2>Размеры и варианты</h2>'
        '<table class="spec-table"><thead><tr>'
        '<th>Размер</th><th>Длина</th>'
        '</tr></thead><tbody>'
        + "".join(body)
        + "</tbody></table>"
    )


def product_payload():
    desc = (
        "<p>HLD Запасной ключ — вспомогательный инструмент для обслуживания оснастки и сверл HLD. "
        "В одном товаре собраны все варианты ключей, а нужный размер выбирается из списка ниже.</p>"
        '<ul class="product-advantages">'
        "<li>Подходит для обслуживания инструмента HLD</li>"
        "<li>Варианты по размеру и длине</li>"
        "<li>Удобный выбор нужного ключа в одной карточке</li>"
        "<li>Подходит для промышленного применения</li>"
        "</ul>"
        '<div class="stock-info"><div class="stock-title">Под заказ</div>'
        '<div class="stock-item">Срок поставки: 21-28 дней</div>'
        '<div class="stock-item">Прямые поставки от производителя</div></div>'
        "<h2>Характеристики</h2>"
        '<table class="spec-table"><tbody>'
        "<tr><td>Тип товара</td><td>Запасной ключ</td></tr>"
        "<tr><td>Серия</td><td>HLD</td></tr>"
        f"<tr><td>Количество вариантов</td><td>{len(ROWS)}</td></tr>"
        "</tbody></table>"
        + table_html(ROWS)
        + "<h2>Доставка и оплата</h2>"
        + '<div class="delivery-box"><p><strong>Доставка:</strong> по России транспортными компаниями.<br>'
        + "<strong>Срок поставки:</strong> 21-28 дней.<br>"
        + "<strong>Оплата:</strong> безналичный расчет.<br>"
        + "<strong>Подбор:</strong> поможем подобрать нужный размер ключа.</p></div>"
    )
    return {
        "name": "HLD Запасной ключ",
        "type": "variable",
        "status": "publish",
        "sku": "HLD-SPARE-WRENCH",
        "regular_price": PRICE,
        "description": desc,
        "short_description": "<p>HLD Запасной ключ — выбор варианта по размеру и длине.</p>",
        "categories": [{"id": CATEGORY_ID}],
        "attributes": [
            {
                "name": "Размер ключа",
                "visible": True,
                "variation": True,
                "options": [f"{drive} / {length_in}" for drive, length_in in ROWS],
            }
        ],
        "meta_data": [
            {"key": "series", "value": "HLD"},
        ],
    }


def variations_payload():
    items = []
    for drive, length_in in ROWS:
        option = f"{drive} / {length_in}"
        sku = f"HLD-SPARE-WRENCH-{drive.replace('.', '_')}-{length_in}".replace("mm", "MM")
        items.append(
            {
                "regular_price": PRICE,
                "sku": sku,
                "attributes": [{"name": "Размер ключа", "option": option}],
                "description": f"Размер: {drive}; Длина: {length_in}",
                "meta_data": [
                    {"key": "drive", "value": drive},
                    {"key": "length", "value": length_in},
                ],
            }
        )
    return {"create": items}


def main():
    skus = existing_skus()
    parent_sku = "HLD-SPARE-WRENCH"
    if parent_sku in skus:
        print(json.dumps({"created": 0, "reason": "exists"}, ensure_ascii=False))
        return

    product = request_json("POST", "/products", product_payload())
    variations = request_json(
        "POST",
        f"/products/{product['id']}/variations/batch",
        variations_payload(),
    )
    created = {
        "id": product["id"],
        "sku": product["sku"],
        "name": product["name"],
        "permalink": product["permalink"],
        "variations": [{"id": v["id"], "sku": v["sku"]} for v in variations.get("create", [])],
    }
    RESULT_PATH.write_text(json.dumps(created, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"created": 1, "id": product["id"], "variations": len(created["variations"])}, ensure_ascii=False))


if __name__ == "__main__":
    main()
