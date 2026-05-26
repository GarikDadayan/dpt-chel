import json


PRICE = "1680"
CATEGORY_ID = 44

DEPTHS = ["1.5D", "3D", "5D"]

GROUPS = [
    ("HLD125-135-16A-C", "12.5~13.5", "16", "C"),
    ("HLD136-145-16A-B", "13.6~14.5", "16", "B"),
    ("HLD146-156-16A-A", "14.6~15.6", "16", "A"),
    ("HLD159-180-20A-1", "15.9~18.0", "20", "1"),
    ("HLD183-198-25A-2", "18.3~19.8", "25", "2"),
    ("HLD200-220-25A-3", "20.0~22.0", "25", "3"),
    ("HLD222-240-25A-4", "22.2~24.0", "25", "4"),
    ("HLD245-260-32A-5", "24.5~26.0", "32", "5"),
    ("HLD262-280-32A-6", "26.2~28.0", "32", "6"),
    ("HLD281-300-32A-7", "28.1~30.0", "32", "7"),
    ("HLD302-320-32A-8", "30.2~32.0", "32", "8"),
    ("HLD325-360-40A-9", "32.5~36.0", "40", "9"),
    ("HLD370-400-40A-10", "37.0~40.0", "40", "10"),
]

INSERTS = [
    ("HLD1250", 12.50),
    ("HLD1270", 12.70),
    ("HLD1300", 13.00),
    ("HLD1310", 13.10),
    ("HLD1349", 13.49),
    ("HLD1350", 13.50),
    ("HLD1389", 13.89),
    ("HLD1400", 14.00),
    ("HLD1429", 14.29),
    ("HLD1450", 14.50),
    ("HLD1468", 14.68),
    ("HLD1500", 15.00),
    ("HLD1508", 15.08),
    ("HLD1548", 15.48),
    ("HLD1550", 15.50),
    ("HLD1588", 15.88),
    ("HLD1600", 16.00),
    ("HLD1627", 16.27),
    ("HLD1650", 16.50),
    ("HLD1667", 16.67),
    ("HLD1700", 17.00),
    ("HLD1707", 17.07),
    ("HLD1746", 17.46),
    ("HLD1750", 17.50),
    ("HLD1786", 17.86),
    ("HLD1800", 18.00),
    ("HLD1826", 18.26),
    ("HLD1850", 18.50),
    ("HLD1865", 18.65),
    ("HLD1900", 19.00),
    ("HLD1905", 19.05),
    ("HLD1945", 19.45),
    ("HLD1950", 19.50),
    ("HLD1984", 19.84),
    ("HLD2000", 20.00),
    ("HLD2024", 20.24),
    ("HLD2050", 20.50),
    ("HLD2064", 20.64),
    ("HLD2100", 21.00),
    ("HLD2143", 21.43),
    ("HLD2183", 21.83),
    ("HLD2200", 22.00),
    ("HLD2223", 22.23),
    ("HLD2262", 22.62),
    ("HLD2300", 23.00),
    ("HLD2302", 23.02),
    ("HLD2342", 23.42),
    ("HLD2381", 23.81),
    ("HLD2400", 24.00),
    ("HLD2410", 24.10),
    ("HLD2461", 24.61),
    ("HLD2500", 25.00),
    ("HLD2540", 25.40),
    ("HLD2580", 25.80),
    ("HLD2600", 26.00),
    ("HLD2619", 26.19),
    ("HLD2659", 26.59),
    ("HLD2699", 26.99),
    ("HLD2700", 27.00),
    ("HLD2778", 27.78),
    ("HLD2800", 28.00),
    ("HLD2818", 28.18),
    ("HLD2858", 28.58),
    ("HLD2900", 29.00),
    ("HLD2937", 29.37),
    ("HLD3000", 30.00),
    ("HLD3016", 30.16),
    ("HLD3096", 30.96),
    ("HLD3100", 31.00),
    ("HLD3175", 31.75),
    ("HLD3200", 32.00),
    ("HLD3254", 32.54),
    ("HLD3300", 33.00),
    ("HLD3334", 33.34),
    ("HLD3400", 34.00),
    ("HLD3413", 34.13),
    ("HLD3493", 34.93),
    ("HLD3500", 35.00),
    ("HLD3572", 35.72),
    ("HLD3600", 36.00),
    ("HLD3651", 36.51),
    ("HLD3700", 37.00),
    ("HLD3731", 37.31),
    ("HLD3800", 38.00),
    ("HLD3810", 38.10),
    ("HLD3889", 38.89),
    ("HLD3900", 39.00),
    ("HLD3969", 39.69),
    ("HLD4000", 40.00),
]


def range_limits(value):
    low, high = value.split("~")
    return float(low), float(high)


def compatible_inserts(insert_range):
    low, high = range_limits(insert_range)
    return [(code, diameter) for code, diameter in INSERTS if low <= diameter <= high]


def sku_for_depth(base_sku, depth):
    prefix, suffix = base_sku.rsplit("-", 1)
    return f"{prefix}-{depth}-{suffix}"


def insert_table_html(inserts):
    rows = "".join(
        f"<tr><td>{code}</td><td>{diameter:.2f} мм</td></tr>"
        for code, diameter in inserts
    )
    return (
        '<h2>Совместимые пластины</h2>'
        '<table class="spec-table"><thead><tr>'
        '<th>Пластина</th><th>Диаметр</th>'
        '</tr></thead><tbody>'
        + rows
        + "</tbody></table>"
    )


def product_payload(base_sku, insert_range, shank_d, interface):
    inserts = compatible_inserts(insert_range)
    insert_codes = ", ".join(code for code, _ in inserts)
    low, high = range_limits(insert_range)
    description = (
        f"<p>{base_sku} Crown Drill — корпусное сверло HLD со сменной корончатой пластиной. "
        "Один товар объединяет варианты по глубине сверления, а совместимые пластины "
        "подбираются по диапазону размера.</p>"
        '<ul class="product-advantages">'
        "<li>Сменная корончатая пластина HLD</li>"
        "<li>Варианты глубины сверления: 1.5D, 3D и 5D</li>"
        "<li>Пластины включены по всему диапазону Insert</li>"
        "<li>Подходит для станков с ЧПУ и серийной обработки</li>"
        "</ul>"
        '<div class="stock-info">'
        '<div class="stock-title">Под заказ</div>'
        '<div class="stock-item">Срок поставки: 21-28 дней</div>'
        '<div class="stock-item">Прямые поставки от производителя</div>'
        "</div>"
        "<h2>Характеристики</h2>"
        '<table class="spec-table"><tbody>'
        "<tr><td>Тип товара</td><td>Сверло со сменной корончатой пластиной</td></tr>"
        "<tr><td>Серия</td><td>HLD Crown Drill</td></tr>"
        f"<tr><td>Базовая модель</td><td>{base_sku}</td></tr>"
        f"<tr><td>Диапазон Insert</td><td>{low:g}-{high:g} мм</td></tr>"
        f"<tr><td>Хвостовик d</td><td>{shank_d} мм</td></tr>"
        f"<tr><td>Interface</td><td>{interface}</td></tr>"
        f"<tr><td>Совместимые пластины</td><td>{insert_codes}</td></tr>"
        "</tbody></table>"
        + insert_table_html(inserts)
        + "<h2>Доставка и оплата</h2>"
        '<div class="delivery-box"><p><strong>Доставка:</strong> по России транспортными компаниями.<br>'
        "<strong>Срок поставки:</strong> 21-28 дней.<br>"
        "<strong>Оплата:</strong> безналичный расчет.<br>"
        "<strong>Подбор:</strong> поможем подобрать совместимую пластину и размер.</p></div>"
    )
    return {
        "name": f"{base_sku} Crown Drill",
        "type": "variable",
        "status": "publish",
        "sku": base_sku,
        "regular_price": PRICE,
        "description": description,
        "short_description": (
            f"<p>{base_sku} Crown Drill — HLD сверло со сменной корончатой пластиной. "
            "Выбор варианта по глубине сверления.</p>"
        ),
        "categories": [{"id": CATEGORY_ID}],
        "attributes": [
            {
                "name": "Глубина сверления",
                "visible": True,
                "variation": True,
                "options": DEPTHS,
            }
        ],
        "meta_data": [
            {"key": "cat_no", "value": base_sku},
            {"key": "insert_range", "value": insert_range},
            {"key": "compatible_inserts", "value": insert_codes},
            {"key": "shank_d", "value": shank_d},
            {"key": "interface", "value": interface},
        ],
    }


def variations_payload(base_sku, insert_range, shank_d, interface):
    inserts = compatible_inserts(insert_range)
    insert_codes = ", ".join(code for code, _ in inserts)
    return {
        "create": [
            {
                "regular_price": PRICE,
                "sku": sku_for_depth(base_sku, depth),
                "attributes": [{"name": "Глубина сверления", "option": depth}],
                "description": (
                    f"Cat.No: {sku_for_depth(base_sku, depth)}; Depth: {depth}; "
                    f"Insert: {insert_range}; d: {shank_d}; Interface: {interface}; "
                    f"Compatible inserts: {insert_codes}"
                ),
                "meta_data": [
                    {"key": "cat_no", "value": sku_for_depth(base_sku, depth)},
                    {"key": "base_cat_no", "value": base_sku},
                    {"key": "drilling_depth", "value": depth},
                    {"key": "insert_range", "value": insert_range},
                    {"key": "compatible_inserts", "value": insert_codes},
                    {"key": "shank_d", "value": shank_d},
                    {"key": "interface", "value": interface},
                ],
            }
            for depth in DEPTHS
        ]
    }


def main():
    products = []
    summary = []
    for base_sku, insert_range, shank_d, interface in GROUPS:
        product = product_payload(base_sku, insert_range, shank_d, interface)
        variations = variations_payload(base_sku, insert_range, shank_d, interface)
        products.append({"product": product, "variations": variations["create"]})
        summary.append(
            {
                "product": product["name"],
                "variations": len(variations["create"]),
                "inserts": product["meta_data"][2]["value"],
            }
        )

    with open("hld-products.json", "w", encoding="utf-8") as file:
        json.dump({"products": products}, file, ensure_ascii=False, indent=2)

    with open("hld-summary.json", "w", encoding="utf-8") as file:
        json.dump(summary, file, ensure_ascii=False, indent=2)

    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
