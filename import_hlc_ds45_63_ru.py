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
RESULT_PATH = Path("/home/garik/my-project/my-project/hlc-ds45-63-created.json")

IMAGES = [{"id": 4440}, {"id": 4437}, {"id": 4438}, {"id": 4439}]
INLINE_IMAGE_BLOCK = (
    '<p><img class="size-medium wp-image-4437 aligncenter" '
    'src="https://dpt-chel.ru/wp-content/uploads/2026/04/'
    '%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-'
    '%D0%BE%D1%82-2026-04-27-21-21-59-300x86.png" alt="" width="300" height="86" /></p>'
)

GROUPS = {
    "DS45": {
        "parent_sku": "HLC-DS45",
        "name": "HLC DS45 Насадная головка",
        "insert": "880-070406-H-P",
        "insert_interface": "DS45",
        "wrench": "T20",
        "rows": [
            ("HLC45.0", "45.0", "21", "3", "M4>M3", "30", "25", "M5.0X11"),
            ("HLC45.5", "45.5", "21", "3", "M4>M3", "30", "25", "M5.0X11"),
            ("HLC46.0", "46.0", "22", "3", "M4>M3", "30", "25", "M5.0X11"),
            ("HLC46.5", "46.5", "22", "3", "M4>M3", "30", "25", "M5.0X11"),
            ("HLC47.0", "47.0", "23", "4", "M4>M3", "30", "25", "M5.0X11"),
            ("HLC47.5", "47.5", "23", "4", "M4>M3", "30", "25", "M5.0X11"),
            ("HLC48.0", "48.0", "24", "4", "M4>M3", "30", "25", "M5.0X11"),
            ("HLC48.5", "48.5", "24", "4", "M4>M3", "30", "25", "M5.0X11"),
            ("HLC49.0", "49.0", "25", "5", "M5>M4", "30", "25", "M5.0X11"),
            ("HLC49.5", "49.5", "25", "5", "M5>M4", "30", "25", "M5.0X11"),
        ],
    },
    "DS50": {
        "parent_sku": "HLC-DS50",
        "name": "HLC DS50 Насадная головка",
        "insert": "880-080508-H-P",
        "insert_interface": "DS50",
        "wrench": "T25",
        "rows": [
            ("HLC50.0", "50.0", "21", "3", "M4>M3", "35", "30", "M6.0X14"),
            ("HLC50.5", "50.5", "21", "3", "M4>M3", "35", "30", "M6.0X14"),
            ("HLC51.0", "51.0", "22", "3", "M4>M3", "35", "30", "M6.0X14"),
            ("HLC51.5", "51.5", "22", "3", "M4>M3", "35", "30", "M6.0X14"),
            ("HLC52.0", "52.0", "23", "4", "M4>M3", "35", "30", "M6.0X14"),
            ("HLC52.5", "52.5", "23", "4", "M4>M3", "35", "30", "M6.0X14"),
            ("HLC53.0", "53.0", "24", "4", "M4>M3", "35", "30", "M6.0X14"),
            ("HLC53.5", "53.5", "24", "4", "M4>M3", "35", "30", "M6.0X14"),
            ("HLC54.0", "54.0", "25", "5", "M5>M4", "35", "30", "M6.0X14"),
            ("HLC54.5", "54.5", "25", "5", "M5>M4", "35", "30", "M6.0X14"),
            ("HLC55.0", "55.0", "26", "5", "M5>M4", "35", "30", "M6.0X14"),
            ("HLC55.5", "55.5", "26", "5", "M5>M4", "35", "30", "M6.0X14"),
        ],
    },
    "DS56": {
        "parent_sku": "HLC-DS56",
        "name": "HLC DS56 Насадная головка",
        "insert": "880-090608-H-P",
        "insert_interface": "DS56",
        "wrench": "T25",
        "rows": [
            ("HLC56.0", "56.0", "21", "3", "M4>M3", "42", "36", "M6.0X14"),
            ("HLC57.0", "57.0", "22", "3", "M4>M3", "42", "36", "M6.0X14"),
            ("HLC58.0", "58.0", "23", "4", "M4>M3", "42", "36", "M6.0X14"),
            ("HLC59.0", "59.0", "24", "4", "M4>M3", "42", "36", "M6.0X14"),
            ("HLC60.0", "60.0", "25", "5", "M5>M4", "42", "36", "M6.0X14"),
            ("HLC61.0", "61.0", "26", "5", "M5>M4", "42", "36", "M6.0X14"),
            ("HLC62.0", "62.0", "27", "6", "M5>M4", "42", "36", "M6.0X14"),
            ("HLC63.0", "63.0", "28", "6", "M6>M5", "42", "36", "M6.0X14"),
        ],
    },
    "DS63": {
        "parent_sku": "HLC-DS63",
        "name": "HLC DS63 Насадная головка",
        "insert": "880-090608-H-P",
        "insert_interface": "DS63",
        "wrench": "T25",
        "rows": [
            ("HLC64.0", "64.0", "29", "7", "M6>M5", "42", "36", "M6.0X14"),
            ("HLC65.0", "65.0", "30", "7", "M6>M5", "42", "36", "M6.0X14"),
            ("HLC66.0", "66.0", "31", "8", "M6>M5", "42", "36", "M6.0X14"),
            ("HLC67.0", "67.0", "32", "8", "M6>M5", "42", "36", "M6.0X14"),
            ("HLC68.0", "68.0", "33", "9", "M6>M6", "42", "36", "M6.0X14"),
            ("HLC69.0", "69.0", "34", "9", "M6>M6", "42", "36", "M6.0X14"),
            ("HLC70.0", "70.0", "35", "9", "M6>M6", "42", "36", "M6.0X14"),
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
        INLINE_IMAGE_BLOCK
        + '<h2>Размеры и варианты</h2>'
        + '<table class="spec-table"><thead><tr>'
        + '<th>Артикул</th><th>Диаметр D</th><th>D1</th><th>Исполнение</th><th>Центральный винт</th>'
        + '<th>Посадка пластины</th><th>L</th><th>L1</th><th>Боковой винт</th>'
        + '</tr></thead><tbody>'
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
        "images": IMAGES,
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
