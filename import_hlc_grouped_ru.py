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
INSERT_PRICE = "1111"
CATEGORY_ID = 45
RESULT_PATH = Path("/home/garik/my-project/my-project/hlc-created-products.json")


GROUPS = {
    "DS28": {
        "parent_sku": "HLC-DS28",
        "name": "HLC DS28 Насадная головка",
        "insert": "880-040305-H-P",
        "insert_interface": "DS28",
        "wrench": "T7",
        "rows": [
            ("HLC28.0", "28.0", "14", "B", "M3>M2.5", "24.9", "22", "M2.2X5"),
            ("HLC28.5", "28.5", "14.5", "B", "M3>M2.5", "25", "22", "M2.2X5"),
            ("HLC29.0", "29.0", "15", "A", "M3>M2.5", "25", "22", "M2.2X5"),
            ("HLC29.5", "29.5", "15.5", "A", "M3>M2.5", "25.2", "22", "M2.2X5"),
            ("HLC30.0", "30.0", "16", "1", "M3.5>M2.5", "25.2", "22", "M2.2X5"),
            ("HLC30.5", "30.5", "16.5", "1", "M3.5>M2.5", "25.2", "22", "M2.2X5"),
            ("HLC31.0", "31.0", "17", "1", "M3.5>M2.5", "25.4", "22", "M2.2X5"),
            ("HLC31.5", "31.5", "17.5", "1", "M3.5>M2.5", "25.4", "22", "M2.2X5"),
        ],
    },
    "DS32": {
        "parent_sku": "HLC-DS32",
        "name": "HLC DS32 Насадная головка",
        "insert": "880-050305-H-P",
        "insert_interface": "DS32",
        "wrench": "T8",
        "rows": [
            ("HLC32.0", "32.0", "15.5", "A", "M3.5>M2.5", "23", "20", "M2.5X6"),
            ("HLC32.5", "32.5", "16", "1", "M3.5>M2.5", "23", "20", "M2.5X6"),
            ("HLC33.0", "33.0", "16.5", "1", "M3.5>M2.5", "23", "20", "M2.5X6"),
            ("HLC33.5", "33.5", "17", "1", "M3.5>M2.5", "23", "20", "M2.5X6"),
            ("HLC34.0", "34.0", "17.5", "1", "M3.5>M2.5", "24", "20", "M2.5X6"),
            ("HLC34.5", "34.5", "18", "1", "M3.5>M2.5", "24", "20", "M2.5X6"),
            ("HLC35.0", "35.0", "18.5", "2", "M4>M3", "24", "20", "M2.5X6"),
            ("HLC35.5", "35.5", "19", "2", "M4>M3", "24", "20", "M2.5X6"),
        ],
    },
    "DS36": {
        "parent_sku": "HLC-DS36",
        "name": "HLC DS36 Насадная головка",
        "insert": "880-060406-H-P",
        "insert_interface": "DS36",
        "wrench": "T15",
        "rows": [
            ("HLC36.0", "36.0", "17", "1", "M3.5>M2.5", "25", "25", "M3.5X8"),
            ("HLC36.5", "36.5", "17", "1", "M3.5>M2.5", "25", "25", "M3.5X8"),
            ("HLC37.0", "37.0", "18", "1", "M3.5>M2.5", "25", "25", "M3.5X8"),
            ("HLC37.5", "37.5", "18", "1", "M3.5>M2.5", "25", "25", "M3.5X8"),
            ("HLC38.0", "38.0", "19", "2", "M4>M3", "25", "25", "M3.5X8"),
            ("HLC38.5", "38.5", "19", "2", "M4>M3", "25", "25", "M3.5X8"),
            ("HLC39.0", "39.0", "20", "3", "M4>M3", "25", "25", "M3.5X8"),
            ("HLC39.5", "39.5", "20", "3", "M4>M3", "25", "25", "M3.5X8"),
        ],
    },
    "DS40": {
        "parent_sku": "HLC-DS40",
        "name": "HLC DS40 Насадная головка",
        "insert": "880-070406-H-P",
        "insert_interface": "DS40",
        "wrench": "T20",
        "rows": [
            ("HLC40.0", "40.0", "16", "1", "M3>M2.5", "29", "25", "M5.0X11"),
            ("HLC40.5", "40.5", "16", "1", "M3>M2.5", "29", "25", "M5.0X11"),
            ("HLC41.0", "41.0", "17", "1", "M3.5>M2.5", "29", "25", "M5.0X11"),
            ("HLC41.5", "41.5", "17", "1", "M3.5>M2.5", "29", "25", "M5.0X11"),
            ("HLC42.0", "42.0", "18", "1", "M3.5>M2.5", "29", "25", "M5.0X11"),
            ("HLC42.5", "42.5", "18", "1", "M3.5>M2.5", "29", "25", "M5.0X11"),
            ("HLC43.0", "43.0", "19", "2", "M4>M3", "29", "25", "M5.0X11"),
            ("HLC43.5", "43.5", "19", "2", "M4>M3", "29", "25", "M5.0X11"),
            ("HLC44.0", "44.0", "20", "3", "M4>M3", "29", "25", "M5.0X11"),
            ("HLC44.5", "44.5", "20", "3", "M4>M3", "29", "25", "M5.0X11"),
        ],
    },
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
    skus = set()
    for product in products:
        if product.get("sku"):
            skus.add(product["sku"])
    return skus


def table_html(rows, insert_interface):
    body = []
    for sku, d, d1, interface, screw, l, l1, side_screw in rows:
        body.append(
            "<tr>"
            f"<td>{sku}</td><td>{d}</td><td>{d1}</td><td>{interface}</td><td>{screw}</td>"
            f"<td>{insert_interface}</td><td>{l}</td><td>{l1}</td><td>{side_screw}</td>"
            "</tr>"
        )
    return (
        '<h2>Размеры и варианты</h2>'
        '<table class="spec-table"><thead><tr>'
        '<th>Артикул</th><th>Диаметр D</th><th>D1</th><th>Исполнение</th><th>Центральный винт</th>'
        '<th>Посадка пластины</th><th>L</th><th>L1</th><th>Боковой винт</th>'
        '</tr></thead><tbody>'
        + "".join(body)
        + "</tbody></table>"
    )


def product_payload(group_key, group):
    rows = group["rows"]
    min_d = rows[0][1]
    max_d = rows[-1][1]
    desc = (
        f"<p>{group['name']} — насадная головка для корпусов HLC drill. "
        "В одном товаре собраны размеры этой группы, а нужный вариант выбирается по диаметру D.</p>"
        '<ul class="product-advantages">'
        "<li>Насадная головка для промышленного сверления</li>"
        f"<li>Посадка пластины: {group['insert_interface']}</li>"
        f"<li>Подходящая пластина: {group['insert']}</li>"
        "<li>Подходит для корпусов HLC drill</li>"
        f"<li>Если цена пластины пока не задана, временно используется {INSERT_PRICE} руб.</li>"
        "</ul>"
        '<div class="stock-info"><div class="stock-title">Под заказ</div>'
        '<div class="stock-item">Срок поставки: 21-28 дней</div>'
        '<div class="stock-item">Прямые поставки от производителя</div></div>'
        "<h2>Характеристики</h2>"
        '<table class="spec-table"><tbody>'
        "<tr><td>Тип товара</td><td>Насадная головка</td></tr>"
        f"<tr><td>Серия</td><td>HLC {group_key}</td></tr>"
        f"<tr><td>Диапазон D</td><td>{min_d}-{max_d} мм</td></tr>"
        f"<tr><td>Посадка пластины</td><td>{group['insert_interface']}</td></tr>"
        f"<tr><td>Пластина</td><td>{group['insert']}</td></tr>"
        f"<tr><td>Временная цена пластины</td><td>{INSERT_PRICE} руб.</td></tr>"
        f"<tr><td>Ключ</td><td>{group['wrench']}</td></tr>"
        "</tbody></table>"
        + table_html(rows, group["insert_interface"])
        + "<h2>Доставка и оплата</h2>"
        + '<div class="delivery-box"><p><strong>Доставка:</strong> по России транспортными компаниями.<br>'
        + "<strong>Срок поставки:</strong> 21-28 дней.<br>"
        + "<strong>Оплата:</strong> безналичный расчет.<br>"
        + "<strong>Подбор:</strong> поможем подобрать совместимую пластину и размер.</p></div>"
    )
    return {
        "name": group["name"],
        "type": "variable",
        "status": "publish",
        "sku": group["parent_sku"],
        "description": desc,
        "short_description": f"<p>{group['name']} — сначала выберите диаметр D, затем комплектацию пластиной.</p>",
        "categories": [{"id": CATEGORY_ID}],
        "attributes": [
            {
                "name": "Диаметр D",
                "visible": True,
                "variation": True,
                "options": [row[1] for row in rows],
            },
            {
                "name": "Пластина",
                "visible": True,
                "variation": True,
                "options": ["Без пластины", f"1 шт - {group['insert']}"],
            },
        ],
        "meta_data": [
            {"key": "insert_interface", "value": group["insert_interface"]},
            {"key": "insert", "value": group["insert"]},
            {"key": "wrench", "value": group["wrench"]},
        ],
    }


def variations_payload(group):
    items = []
    for sku, d, d1, interface, screw, l, l1, side_screw in group["rows"]:
        items.append(
            {
                "regular_price": PRICE,
                "sku": sku,
                "attributes": [
                    {"name": "Диаметр D", "option": d},
                    {"name": "Пластина", "option": "Без пластины"},
                ],
                "description": (
                    f"Артикул: {sku}; Тип: насадная головка; Диаметр: {d}; D1: {d1}; Исполнение: {interface}; "
                    f"Центральный винт: {screw}; Посадка пластины: {group['insert_interface']}; "
                    f"Пластина: без пластины; L: {l}; L1: {l1}; Боковой винт: {side_screw}; Ключ: {group['wrench']}"
                ),
                "meta_data": [
                    {"key": "cat_no", "value": sku},
                    {"key": "diameter_d", "value": d},
                    {"key": "d1", "value": d1},
                    {"key": "interface", "value": interface},
                    {"key": "center_screw", "value": screw},
                    {"key": "insert_interface", "value": group["insert_interface"]},
                    {"key": "insert", "value": group["insert"]},
                    {"key": "L", "value": l},
                    {"key": "L1", "value": l1},
                    {"key": "side_screw", "value": side_screw},
                    {"key": "wrench", "value": group["wrench"]},
                    {"key": "body_price", "value": PRICE},
                    {"key": "insert_price", "value": INSERT_PRICE},
                    {"key": "insert_qty", "value": "0"},
                ],
            }
        )
        items.append(
            {
                "regular_price": str(int(PRICE) + int(INSERT_PRICE)),
                "sku": f"{sku}-PLATE",
                "attributes": [
                    {"name": "Диаметр D", "option": d},
                    {"name": "Пластина", "option": f"1 шт - {group['insert']}"},
                ],
                "description": (
                    f"Артикул: {sku}; Тип: насадная головка; Диаметр: {d}; D1: {d1}; Исполнение: {interface}; "
                    f"Центральный винт: {screw}; Посадка пластины: {group['insert_interface']}; "
                    f"Пластина: {group['insert']}; Количество пластин: 1 шт; L: {l}; L1: {l1}; "
                    f"Боковой винт: {side_screw}; Ключ: {group['wrench']}; Цена пластины: {INSERT_PRICE} руб."
                ),
                "meta_data": [
                    {"key": "cat_no", "value": sku},
                    {"key": "diameter_d", "value": d},
                    {"key": "d1", "value": d1},
                    {"key": "interface", "value": interface},
                    {"key": "center_screw", "value": screw},
                    {"key": "insert_interface", "value": group["insert_interface"]},
                    {"key": "insert", "value": group["insert"]},
                    {"key": "L", "value": l},
                    {"key": "L1", "value": l1},
                    {"key": "side_screw", "value": side_screw},
                    {"key": "wrench", "value": group["wrench"]},
                    {"key": "body_price", "value": PRICE},
                    {"key": "insert_price", "value": INSERT_PRICE},
                    {"key": "insert_qty", "value": "1"},
                ],
            }
        )
    return {"create": items}


def main():
    skus = existing_skus()
    created = []
    for key, group in GROUPS.items():
        if group["parent_sku"] in skus:
            continue
        product = request_json("POST", "/products", product_payload(key, group))
        variations = request_json(
            "POST",
            f"/products/{product['id']}/variations/batch",
            variations_payload(group),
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
