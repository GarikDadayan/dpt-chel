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
RESULT_PATH = Path("/home/garik/my-project/my-project/hld-special-screws-created.json")

ROWS = [
    ("12.5~13.5", "C", "m2.5", "m3", "7.5", "7.5", "16", "CR2530", "1.5"),
    ("13.6~14.5", "B", "m2.5", "m3", "7.5", "7.5", "16", "CR2530", "1.5"),
    ("14.6~15.8", "A", "m2.5", "m3", "7.5", "7.5", "16", "CR2530", "1.5"),
    ("15.9~18.0", "1", "m2.5", "m3.5", "7.5", "7.5", "16", "CR2535", "1.5"),
    ("18.1~19.9", "2", "m3", "m4", "8.5", "8.5", "19", "CR3040", "2"),
    ("20.0~22.0", "3", "m3", "m4", "8.5", "8.5", "19", "CR3040", "2"),
    ("22.1~24.0", "4", "m3", "m4", "8.5", "8.5", "19", "CR3040", "2"),
    ("24.1~26.0", "5", "m4", "m5", "10", "10", "23", "CR4050", "2.5"),
    ("26.1~28.0", "6", "m4", "m5", "10", "10", "23", "CR4050", "2.5"),
    ("28.1~30.0", "7", "m5", "m6", "13", "13", "28", "CR5060", "3"),
    ("30.1~32.0", "8", "m5", "m6", "13", "13", "28", "CR5060", "3"),
    ("32.5~36.0", "9", "m6", "m6", "15", "15", "32", "CR6060", "3"),
    ("36.5~40.0", "10", "m6", "m6", "15", "15", "32", "CR6060", "3"),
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


def option_label(row):
    drill_range, connector, m2, m1, l2, l1, l, screw, wrench = row
    return f"{drill_range} / {screw}"


def table_html(rows):
    body = []
    for drill_range, connector, m2, m1, l2, l1, l, screw, wrench in rows:
        body.append(
            "<tr>"
            f"<td>{drill_range}</td><td>{connector}</td><td>{m2}</td><td>{m1}</td>"
            f"<td>{l2}</td><td>{l1}</td><td>{l}</td><td>{screw}</td><td>{wrench}</td>"
            "</tr>"
        )
    return (
        '<h2>Размеры и варианты</h2>'
        '<table class="spec-table"><thead><tr>'
        '<th>Диапазон сверления</th><th>Коннектор</th><th>M2</th><th>M1</th>'
        '<th>L2</th><th>L1</th><th>L</th><th>Винт</th><th>Ключ</th>'
        '</tr></thead><tbody>'
        + "".join(body)
        + "</tbody></table>"
    )


def product_payload():
    desc = (
        "<p>HLD Специальные винты с двойной резьбой — расходные комплектующие для оснастки HLD. "
        "В одном товаре собраны все варианты винтов, а нужный размер выбирается по диапазону сверления.</p>"
        '<ul class="product-advantages">'
        "<li>Винты для инструмента HLD</li>"
        "<li>Выбор по диапазону сверления и типу винта</li>"
        "<li>Все варианты собраны в одной карточке</li>"
        "<li>Подходит для промышленного применения</li>"
        "</ul>"
        '<div class="stock-info"><div class="stock-title">Под заказ</div>'
        '<div class="stock-item">Срок поставки: 21-28 дней</div>'
        '<div class="stock-item">Прямые поставки от производителя</div></div>'
        "<h2>Характеристики</h2>"
        '<table class="spec-table"><tbody>'
        "<tr><td>Тип товара</td><td>Специальный винт</td></tr>"
        "<tr><td>Серия</td><td>HLD</td></tr>"
        f"<tr><td>Количество вариантов</td><td>{len(ROWS)}</td></tr>"
        "</tbody></table>"
        + table_html(ROWS)
        + "<h2>Доставка и оплата</h2>"
        + '<div class="delivery-box"><p><strong>Доставка:</strong> по России транспортными компаниями.<br>'
        + "<strong>Срок поставки:</strong> 21-28 дней.<br>"
        + "<strong>Оплата:</strong> безналичный расчет.<br>"
        + "<strong>Подбор:</strong> поможем подобрать нужный винт по диапазону и коннектору.</p></div>"
    )
    return {
        "name": "HLD Специальные винты с двойной резьбой",
        "type": "variable",
        "status": "publish",
        "sku": "HLD-SPECIAL-SCREWS",
        "regular_price": PRICE,
        "description": desc,
        "short_description": "<p>HLD Специальные винты с двойной резьбой — выбор варианта по диапазону сверления.</p>",
        "categories": [{"id": CATEGORY_ID}],
        "attributes": [
            {
                "name": "Размер винта",
                "visible": True,
                "variation": True,
                "options": [option_label(row) for row in ROWS],
            }
        ],
        "meta_data": [
            {"key": "series", "value": "HLD"},
        ],
    }


def variations_payload():
    items = []
    for row in ROWS:
        drill_range, connector, m2, m1, l2, l1, l, screw, wrench = row
        sku = f"HLD-SCREW-{screw}-{connector}".replace(".", "_")
        items.append(
            {
                "regular_price": PRICE,
                "sku": sku,
                "attributes": [{"name": "Размер винта", "option": option_label(row)}],
                "description": (
                    f"Диапазон сверления: {drill_range}; Коннектор: {connector}; M2: {m2}; M1: {m1}; "
                    f"L2: {l2}; L1: {l1}; L: {l}; Винт: {screw}; Ключ: {wrench}"
                ),
                "meta_data": [
                    {"key": "drill_range", "value": drill_range},
                    {"key": "connector", "value": connector},
                    {"key": "M2", "value": m2},
                    {"key": "M1", "value": m1},
                    {"key": "L2", "value": l2},
                    {"key": "L1", "value": l1},
                    {"key": "L", "value": l},
                    {"key": "screw", "value": screw},
                    {"key": "wrench", "value": wrench},
                ],
            }
        )
    return {"create": items}


def main():
    skus = existing_skus()
    parent_sku = "HLD-SPECIAL-SCREWS"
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
