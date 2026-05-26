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
CATEGORY_ID = 44
RESULT_PATH = Path("/home/garik/my-project/my-project/hld-7d-10d-created.json")

GROUPS = [
    ("HLD125-135-16A-7D-C", "12.5~13.5", "16", "C", "7D"),
    ("HLD136-145-16A-7D-B", "13.6~14.5", "16", "B", "7D"),
    ("HLD146-156-16A-7D-A", "14.6~15.6", "16", "A", "7D"),
    ("HLD159-180-20A-7D-1", "15.9~18.0", "20", "1", "7D"),
    ("HLD183-198-25A-7D-2", "18.3~19.8", "25", "2", "7D"),
    ("HLD200-220-25A-7D-3", "20.0~22.0", "25", "3", "7D"),
    ("HLD222-240-25A-7D-4", "22.2~24.0", "25", "4", "7D"),
    ("HLD245-260-32A-7D-5", "24.5~26.0", "32", "5", "7D"),
    ("HLD262-280-32A-7D-6", "26.2~28.0", "32", "6", "7D"),
    ("HLD281-300-32A-7D-7", "28.1~30.0", "32", "7", "7D"),
    ("HLD302-320-32A-7D-8", "30.2~32.0", "32", "8", "7D"),
    ("HLD325-360-40A-7D-9", "32.5~36.0", "40", "9", "7D"),
    ("HLD370-400-40A-7D-10", "37.0~40.0", "40", "10", "7D"),
    ("HLD125-135-16A-10D-C", "12.5~13.5", "16", "C", "10D"),
    ("HLD136-145-16A-10D-B", "13.6~14.5", "16", "B", "10D"),
    ("HLD146-156-16A-10D-A", "14.6~15.6", "16", "A", "10D"),
    ("HLD159-180-20A-10D-1", "15.9~18.0", "20", "1", "10D"),
    ("HLD183-198-25A-10D-2", "18.3~19.8", "25", "2", "10D"),
    ("HLD200-220-25A-10D-3", "20.0~22.0", "25", "3", "10D"),
    ("HLD222-240-25A-10D-4", "22.2~24.0", "25", "4", "10D"),
    ("HLD245-260-32A-10D-5", "24.5~26.0", "32", "5", "10D"),
    ("HLD262-280-32A-10D-6", "26.2~28.0", "32", "6", "10D"),
    ("HLD281-300-32A-10D-7", "28.1~30.0", "32", "7", "10D"),
    ("HLD302-320-32A-10D-8", "30.2~32.0", "32", "8", "10D"),
    ("HLD325-360-40A-10D-9", "32.5~36.0", "40", "9", "10D"),
    ("HLD370-400-40A-10D-10", "37.0~40.0", "40", "10", "10D"),
]

INSERTS = [
    ("HLD1250", 12.50), ("HLD1270", 12.70), ("HLD1300", 13.00), ("HLD1310", 13.10), ("HLD1349", 13.49), ("HLD1350", 13.50),
    ("HLD1389", 13.89), ("HLD1400", 14.00), ("HLD1429", 14.29), ("HLD1450", 14.50),
    ("HLD1468", 14.68), ("HLD1500", 15.00), ("HLD1508", 15.08), ("HLD1548", 15.48), ("HLD1550", 15.50),
    ("HLD1588", 15.88), ("HLD1600", 16.00), ("HLD1627", 16.27), ("HLD1650", 16.50), ("HLD1667", 16.67),
    ("HLD1700", 17.00), ("HLD1707", 17.07), ("HLD1746", 17.46), ("HLD1750", 17.50), ("HLD1786", 17.86), ("HLD1800", 18.00),
    ("HLD1826", 18.26), ("HLD1850", 18.50), ("HLD1865", 18.65), ("HLD1900", 19.00), ("HLD1905", 19.05), ("HLD1945", 19.45), ("HLD1950", 19.50), ("HLD1984", 19.84),
    ("HLD2000", 20.00), ("HLD2024", 20.24), ("HLD2050", 20.50), ("HLD2064", 20.64), ("HLD2100", 21.00), ("HLD2143", 21.43), ("HLD2183", 21.83), ("HLD2200", 22.00),
    ("HLD2223", 22.23), ("HLD2262", 22.62), ("HLD2300", 23.00), ("HLD2302", 23.02), ("HLD2342", 23.42), ("HLD2381", 23.81), ("HLD2400", 24.00),
    ("HLD2410", 24.10), ("HLD2461", 24.61), ("HLD2500", 25.00), ("HLD2540", 25.40), ("HLD2580", 25.80), ("HLD2600", 26.00),
    ("HLD2619", 26.19), ("HLD2659", 26.59), ("HLD2699", 26.99), ("HLD2700", 27.00), ("HLD2778", 27.78), ("HLD2800", 28.00),
    ("HLD2818", 28.18), ("HLD2858", 28.58), ("HLD2900", 29.00), ("HLD2937", 29.37), ("HLD3000", 30.00), ("HLD3016", 30.16), ("HLD3096", 30.96), ("HLD3100", 31.00), ("HLD3175", 31.75), ("HLD3200", 32.00),
    ("HLD3254", 32.54), ("HLD3300", 33.00), ("HLD3334", 33.34), ("HLD3400", 34.00), ("HLD3413", 34.13), ("HLD3493", 34.93), ("HLD3500", 35.00), ("HLD3572", 35.72), ("HLD3600", 36.00), ("HLD3651", 36.51),
    ("HLD3700", 37.00), ("HLD3731", 37.31), ("HLD3800", 38.00), ("HLD3810", 38.10), ("HLD3889", 38.89), ("HLD3900", 39.00), ("HLD3969", 39.69), ("HLD4000", 40.00),
]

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


def range_limits(value):
    low, high = value.split("~")
    return float(low), float(high)


def compatible_inserts(insert_range):
    low, high = range_limits(insert_range)
    return [(code, diameter) for code, diameter in INSERTS if low <= diameter <= high]


def get_existing_skus():
    products = request_json("GET", f"/products?category={CATEGORY_ID}&per_page=100&orderby=date&order=desc")
    skus = set()
    for product in products:
        if product.get("sku"):
            skus.add(product["sku"])
    return skus


def insert_table_html(inserts):
    rows = "".join(
        f"<tr><td>{code}</td><td>{diameter:.2f} мм</td></tr>"
        for code, diameter in inserts
    )
    return (
        INLINE_IMAGE_BLOCK
        + '<h2>Совместимые пластины</h2>'
        + '<table class="spec-table"><thead><tr><th>Пластина</th><th>Диаметр</th></tr></thead><tbody>'
        + rows
        + "</tbody></table>"
    )


def build_product(sku, insert_range, shank_d, interface, depth):
    low, high = range_limits(insert_range)
    inserts = compatible_inserts(insert_range)
    insert_codes = ", ".join(code for code, _ in inserts)
    description = (
        f"<p>{sku} — корпусное сверло HLD со сменной корончатой пластиной для глубины сверления {depth}. "
        "Товар оформлен как отдельная позиция с фиксированной глубиной, а совместимые пластины "
        "подбираются по диапазону размера.</p>"
        '<ul class="product-advantages">'
        "<li>Сменная корончатая пластина HLD</li>"
        f"<li>Глубина сверления: {depth}</li>"
        "<li>Подходит для станков с ЧПУ и серийной обработки</li>"
        "<li>Прямой подбор по артикулу корпуса</li>"
        "</ul>"
        '<div class="stock-info"><div class="stock-title">Под заказ</div>'
        '<div class="stock-item">Срок поставки: 21-28 дней</div>'
        '<div class="stock-item">Прямые поставки от производителя</div></div>'
        "<h2>Характеристики</h2>"
        '<table class="spec-table"><tbody>'
        "<tr><td>Тип товара</td><td>Сверло со сменной корончатой пластиной</td></tr>"
        "<tr><td>Серия</td><td>HLD</td></tr>"
        f"<tr><td>Артикул</td><td>{sku}</td></tr>"
        f"<tr><td>Глубина сверления</td><td>{depth}</td></tr>"
        f"<tr><td>Диапазон пластины</td><td>{low:g}-{high:g} мм</td></tr>"
        f"<tr><td>Хвостовик d</td><td>{shank_d} мм</td></tr>"
        f"<tr><td>Исполнение</td><td>{interface}</td></tr>"
        f"<tr><td>Совместимые пластины</td><td>{insert_codes}</td></tr>"
        "</tbody></table>"
        + insert_table_html(inserts)
        + "<h2>Доставка и оплата</h2>"
        + '<div class="delivery-box"><p><strong>Доставка:</strong> по России транспортными компаниями.<br>'
        + "<strong>Срок поставки:</strong> 21-28 дней.<br>"
        + "<strong>Оплата:</strong> безналичный расчет.<br>"
        + "<strong>Подбор:</strong> поможем подобрать совместимую пластину и размер.</p></div>"
    )
    return {
        "name": f"{sku} Корончатое сверло",
        "type": "simple",
        "status": "publish",
        "sku": sku,
        "regular_price": PRICE,
        "description": description,
        "short_description": f"<p>{sku} — HLD сверло со сменной корончатой пластиной. Глубина сверления {depth}.</p>",
        "categories": [{"id": CATEGORY_ID}],
        "images": GALLERY_IMAGES,
        "meta_data": [
            {"key": "cat_no", "value": sku},
            {"key": "insert_range", "value": insert_range},
            {"key": "compatible_inserts", "value": insert_codes},
            {"key": "shank_d", "value": shank_d},
            {"key": "interface", "value": interface},
            {"key": "drilling_depth", "value": depth},
        ],
    }


def main():
    existing_skus = get_existing_skus()
    created = []
    for sku, insert_range, shank_d, interface, depth in GROUPS:
        if sku in existing_skus:
            continue
        product = build_product(sku, insert_range, shank_d, interface, depth)
        created_product = request_json("POST", "/products", product)
        created.append(
            {
                "id": created_product["id"],
                "sku": created_product["sku"],
                "name": created_product["name"],
                "permalink": created_product["permalink"],
            }
        )
        print(f"created {created_product['id']} {created_product['name']}")

    RESULT_PATH.write_text(json.dumps(created, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"created": len(created)}, ensure_ascii=False))


if __name__ == "__main__":
    main()
