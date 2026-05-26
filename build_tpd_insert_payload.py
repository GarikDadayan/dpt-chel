import json


CATEGORY_ID = 44
IMAGE_IDS = [4034, 4035, 4036]

ROWS = [
    ("TPD100B~109B", "10.0~10.9", "5.5", "3.5", "10.0~12.9", "FTNB0209", "TW06P", "0.4", "TPDB 100-16-3"),
    ("TPD110B~119B", "11.0~11.9", "5.8", "3.5", "10.0~12.9", "FTNB0209", "TW06P", "0.4", "TPDB 110-16-3"),
    ("TPD120B~129B", "12.0~12.9", "6.3", "3.5", "10.0~12.9", "FTNB0209", "TW06P", "0.4", "TPDB 120-16-3"),
    ("TPD130B~139B", "13.0~13.9", "6.5", "4.0", "13.0~14.9", "FTNB02512", "TW07S", "0.8", "TPDB 130-16-3"),
    ("TPD140B~149B", "14.0~14.9", "6.8", "4.0", "13.0~14.9", "FTNB02512", "TW07S", "0.8", "TPDB 140-16-3"),
    ("TPD150B~159B", "15.0~15.9", "7.0", "4.0", "15.0~17.9", "FTNB02514", "TW07S", "0.8", "TPDB 150-20-3"),
    ("TPD160B~169B", "16.0~16.9", "7.7", "5.5", "15.0~17.9", "FTNB02514", "TW07S", "0.8", "TPDB 160-20-3"),
    ("TPD170B~179B", "17.0~17.9", "7.9", "5.5", "15.0~17.9", "FTNB02514", "TW07S", "0.8", "TPDB 170-20-3"),
    ("TPD180B~189B", "18.0~18.9", "8.1", "6.0", "18.0~19.9", "FTNB0316", "TW09S", "1.2", "TPDB 180-25-3"),
    ("TPD190B~199B", "19.0~19.9", "8.3", "6.0", "18.0~19.9", "FTNB0316", "TW09S", "1.2", "TPDB 190-25-3"),
    ("TPD200B~209B", "20.0~20.9", "9.7", "6.5", "20.0~23.9", "FTNB0319", "TW09S", "1.2", "TPDB 200-25-3"),
    ("TPD210B~219B", "21.0~21.9", "9.4", "6.5", "20.0~23.9", "FTNB0319", "TW09S", "1.2", "TPDB 210-25-3"),
    ("TPD220B~229B", "22.0~22.9", "9.6", "7.0", "20.0~23.9", "FTNB0319", "TW09S", "1.2", "TPDB 220-25-3"),
    ("TPD230B~239B", "23.0~23.9", "9.8", "7.0", "20.0~23.9", "FTNB0319", "TW09S", "1.2", "TPDB 230-25-3"),
    ("TPD240B~249B", "24.0~24.9", "10.7", "7.5", "24.0~25.9", "FTNB03522", "TW15S", "3", "TPDB 240-32-3"),
    ("TPD250B~259B", "25.0~25.9", "10.9", "7.5", "24.0~25.9", "FTNB03522", "TW15S", "3", "TPDB 250-32-3"),
    ("TPD260B~269B", "26.0~26.9", "11.0", "8.5", "26.0~27.9", "FTNB03524", "TW15S", "3", "TPDB 260-32-3"),
    ("TPD270B~279B", "27.0~27.9", "11.8", "8.5", "26.0~27.9", "FTNB03524", "TW15S", "3", "TPDB 270-32-3"),
    ("TPD280B~289B", "28.0~28.9", "12.6", "9.5", "28.0~29.9", "FTNB0426", "TW15S", "3", "TPDB 280-32-3"),
    ("TPD290B~299B", "29.0~29.9", "12.9", "9.5", "28.0~29.9", "FTNB0426", "TW15S", "3", "TPDB 290-32-3"),
    ("TPD300B~309B", "30.0~30.9", "13.0", "10", "30.0~32.9", "FTNB0528", "TW20~100", "4", "TPDB 300-32-3"),
    ("TPD310B~319B", "31.0~31.9", "13.3", "10", "30.0~32.9", "FTNB0528", "TW20~100", "4", "TPDB 310-32-3"),
    ("TPD320B~329B", "32.0~32.9", "13.5", "10", "30.0~32.9", "FTNB0528", "TW20~100", "4", "TPDB 320-32-3"),
]


def load_tpdb_prices():
    with open("chain-price-updated-products.json", "r", encoding="utf-8") as file:
        data = json.load(file)
    return {item["sku"]: item for item in data if item["sku"].startswith("TPDB ")}


def table_html(rows):
    body = []
    for row in rows:
        body.append(
            "<tr>"
            f"<td>{row['cat_no']}</td>"
            f"<td>{row['diameter_d']}</td>"
            f"<td>{row['length_l']}</td>"
            f"<td>{row['thickness_t']}</td>"
            f"<td>{row['drill_diameter']}</td>"
            f"<td>{row['screw']}</td>"
            f"<td>{row['wrench']}</td>"
            f"<td>{row['torque']}</td>"
            "</tr>"
        )
    return (
        '<h2>Размеры и варианты</h2>'
        '<table class="spec-table"><thead><tr>'
        '<th>Cat.No</th><th>D</th><th>L</th><th>t</th><th>Диаметр сверла</th>'
        '<th>Винт</th><th>Ключ</th><th>Момент</th>'
        '</tr></thead><tbody>'
        + "".join(body)
        + "</tbody></table>"
    )


def build_payload():
    prices = load_tpdb_prices()
    rows = []
    for cat_no, diameter_d, length_l, thickness_t, drill_diameter, screw, wrench, torque, source_sku in ROWS:
        price = prices.get(source_sku)
        if not price:
            continue
        rows.append(
            {
                "cat_no": cat_no,
                "diameter_d": diameter_d,
                "length_l": length_l,
                "thickness_t": thickness_t,
                "drill_diameter": drill_diameter,
                "screw": screw,
                "wrench": wrench,
                "torque": torque,
                "source_sku": source_sku,
                "price_rub": price["price_rub"],
                "price_cny": price["price_cny"],
            }
        )

    description = (
        "<p>TPD Сменная пластина Crown Drill — сменные пластины для корончатых сверл серии TPDB. "
        "Все доступные размеры собраны в одной карточке, а нужный вариант выбирается по модели пластины.</p>"
        '<ul class="product-advantages">'
        "<li>Сменная пластина для сверл TPDB</li>"
        "<li>Выбор варианта по модели пластины</li>"
        "<li>Размеры добавлены только для позиций с актуальной ценой</li>"
        "<li>Подходит для станков с ЧПУ и серийной обработки</li>"
        "</ul>"
        '<div class="stock-info">'
        '<div class="stock-title">Под заказ</div>'
        '<div class="stock-item">Срок поставки: 21-28 дней</div>'
        '<div class="stock-item">Прямые поставки от производителя</div>'
        "</div>"
        "<h2>Характеристики</h2>"
        '<table class="spec-table"><tbody>'
        "<tr><td>Тип товара</td><td>Сменная пластина для сверла</td></tr>"
        "<tr><td>Серия</td><td>TPD Crown Drill Insert</td></tr>"
        "<tr><td>Совместимость</td><td>TPDB Crown Drill</td></tr>"
        "<tr><td>Диапазон размеров</td><td>10.0-32.9 мм</td></tr>"
        "</tbody></table>"
        + table_html(rows)
        + "<h2>Доставка и оплата</h2>"
        '<div class="delivery-box"><p><strong>Доставка:</strong> по России транспортными компаниями.<br>'
        "<strong>Срок поставки:</strong> 21-28 дней.<br>"
        "<strong>Оплата:</strong> безналичный расчет.<br>"
        "<strong>Подбор:</strong> поможем подобрать подходящую пластину и корпус.</p></div>"
    )

    product = {
        "name": "TPD Сменная пластина для Crown Drill",
        "type": "variable",
        "status": "publish",
        "sku": "TPD-INSERT",
        "description": description,
        "short_description": (
            "<p>TPD Сменная пластина для Crown Drill — выбор размера по модели пластины.</p>"
        ),
        "categories": [{"id": CATEGORY_ID}],
        "images": [{"id": image_id} for image_id in IMAGE_IDS],
        "attributes": [
            {
                "name": "Модель пластины",
                "visible": True,
                "variation": True,
                "options": [row["cat_no"] for row in rows],
            }
        ],
    }

    variations = []
    for row in rows:
        variations.append(
            {
                "regular_price": row["price_rub"],
                "sku": row["cat_no"],
                "attributes": [{"name": "Модель пластины", "option": row["cat_no"]}],
                "description": (
                    f"Cat.No: {row['cat_no']}; D: {row['diameter_d']}; L: {row['length_l']}; "
                    f"t: {row['thickness_t']}; Drill diameter: {row['drill_diameter']}; "
                    f"Screw: {row['screw']}; Wrench: {row['wrench']}; Torque: {row['torque']}"
                ),
                "meta_data": [
                    {"key": "cat_no", "value": row["cat_no"]},
                    {"key": "diameter_d", "value": row["diameter_d"]},
                    {"key": "length_l", "value": row["length_l"]},
                    {"key": "thickness_t", "value": row["thickness_t"]},
                    {"key": "drill_diameter", "value": row["drill_diameter"]},
                    {"key": "screw", "value": row["screw"]},
                    {"key": "wrench", "value": row["wrench"]},
                    {"key": "torque", "value": row["torque"]},
                    {"key": "_price_cny", "value": row["price_cny"]},
                    {"key": "source_tpdb_sku", "value": row["source_sku"]},
                ],
            }
        )

    return {"product": product, "variations": variations}


def main():
    payload = build_payload()
    with open("tpd-insert-product.json", "w", encoding="utf-8") as file:
        json.dump(payload, file, ensure_ascii=False, indent=2)
    print(
        json.dumps(
            {
                "sku": payload["product"]["sku"],
                "variations": len(payload["variations"]),
                "first": payload["variations"][0]["sku"] if payload["variations"] else None,
                "last": payload["variations"][-1]["sku"] if payload["variations"] else None,
            },
            ensure_ascii=False,
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
