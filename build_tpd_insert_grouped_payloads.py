import json


CATEGORY_ID = 44
IMAGE_IDS = [4034, 4035, 4036]
INLINE_IMAGE_HTML = (
    '<p><img class="alignnone size-medium wp-image-4687 aligncenter" '
    'src="https://dpt-chel.ru/wp-content/uploads/2026/04/'
    '%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-'
    '%D0%BE%D1%82-2026-04-29-01-28-50-300x124.png" alt="" width="300" height="124" /></p>'
)
DEPTHS = ["3D", "5D", "8D"]

ROWS = [
    ("TPD100B~109B", "10.0~10.9", "5.5", "3.5", "10.0~12.9", "FTNB0209", "TW06P", "0.4", [100, 105]),
    ("TPD110B~119B", "11.0~11.9", "5.8", "3.5", "10.0~12.9", "FTNB0209", "TW06P", "0.4", [110, 115]),
    ("TPD120B~129B", "12.0~12.9", "6.3", "3.5", "10.0~12.9", "FTNB0209", "TW06P", "0.4", [120, 125]),
    ("TPD130B~139B", "13.0~13.9", "6.5", "4.0", "13.0~14.9", "FTNB02512", "TW07S", "0.8", [130, 135]),
    ("TPD140B~149B", "14.0~14.9", "6.8", "4.0", "13.0~14.9", "FTNB02512", "TW07S", "0.8", [140, 145]),
    ("TPD150B~159B", "15.0~15.9", "7.0", "4.0", "15.0~17.9", "FTNB02514", "TW07S", "0.8", [150, 155]),
    ("TPD160B~169B", "16.0~16.9", "7.7", "5.5", "15.0~17.9", "FTNB02514", "TW07S", "0.8", [160, 165]),
    ("TPD170B~179B", "17.0~17.9", "7.9", "5.5", "15.0~17.9", "FTNB02514", "TW07S", "0.8", [170, 175]),
    ("TPD180B~189B", "18.0~18.9", "8.1", "6.0", "18.0~19.9", "FTNB0316", "TW09S", "1.2", [180, 185]),
    ("TPD190B~199B", "19.0~19.9", "8.3", "6.0", "18.0~19.9", "FTNB0316", "TW09S", "1.2", [190, 195]),
    ("TPD200B~209B", "20.0~20.9", "9.7", "6.5", "20.0~23.9", "FTNB0319", "TW09S", "1.2", [200, 205]),
    ("TPD210B~219B", "21.0~21.9", "9.4", "6.5", "20.0~23.9", "FTNB0319", "TW09S", "1.2", [210, 215]),
    ("TPD220B~229B", "22.0~22.9", "9.6", "7.0", "20.0~23.9", "FTNB0319", "TW09S", "1.2", [220, 225]),
    ("TPD230B~239B", "23.0~23.9", "9.8", "7.0", "20.0~23.9", "FTNB0319", "TW09S", "1.2", [230, 235]),
    ("TPD240B~249B", "24.0~24.9", "10.7", "7.5", "24.0~25.9", "FTNB03522", "TW15S", "3", [240, 245]),
    ("TPD250B~259B", "25.0~25.9", "10.9", "7.5", "24.0~25.9", "FTNB03522", "TW15S", "3", [250, 255]),
    ("TPD260B~269B", "26.0~26.9", "11.0", "8.5", "26.0~27.9", "FTNB03524", "TW15S", "3", [260]),
    ("TPD270B~279B", "27.0~27.9", "11.8", "8.5", "26.0~27.9", "FTNB03524", "TW15S", "3", [270]),
    ("TPD280B~289B", "28.0~28.9", "12.6", "9.5", "28.0~29.9", "FTNB0426", "TW15S", "3", [280]),
    ("TPD290B~299B", "29.0~29.9", "12.9", "9.5", "28.0~29.9", "FTNB0426", "TW15S", "3", [290]),
    ("TPD300B~309B", "30.0~30.9", "13.0", "10", "30.0~32.9", "FTNB0528", "TW20~100", "4", [300]),
    ("TPD310B~319B", "31.0~31.9", "13.3", "10", "30.0~32.9", "FTNB0528", "TW20~100", "4", [310]),
    ("TPD320B~329B", "32.0~32.9", "13.5", "10", "30.0~32.9", "FTNB0528", "TW20~100", "4", [320]),
]


def load_prices():
    with open("chain-price-map.json", "r", encoding="utf-8") as file:
        prices = json.load(file)["prices"]
    return {row["sku"]: row for row in prices}


def variants_table(rows):
    body = []
    for row in rows:
        body.append(
            "<tr>"
            f"<td>{row['variation_label']}</td>"
            f"<td>{row['body_display']}</td>"
            f"<td>{row['depth']}</td>"
            "</tr>"
        )
    return (
        '<h2>Доступные варианты</h2>'
        '<table class="spec-table"><thead><tr>'
        '<th>Вариация</th><th>Корпус TPDB</th><th>Глубина</th>'
        '</tr></thead><tbody>'
        + "".join(body)
        + "</tbody></table>"
    )


def body_display_from_sku(source_sku):
    prefix, holder_part, depth = source_sku.split("-")
    size = prefix.replace("TPDB", "")
    holder = holder_part.replace("A", "")
    depth_number = depth.replace("D", "")
    return f"TPDB {size}-{holder}-{depth_number}"


def product_payload(base, diameter_d, length_l, thickness_t, drill_diameter, screw, wrench, torque, source_rows):
    description = (
        f"<p>{base} Корпус сверла — корпус сверла под пластину {base}. "
        "В этой карточке собраны все подходящие корпуса TPDB по размерам и глубине сверления.</p>"
        '<ul class="product-advantages">'
        "<li>Корпус сверла серии TPDB</li>"
        "<li>В одной карточке собраны все подходящие корпуса TPDB</li>"
        f"<li>Подходящая пластина: {base}</li>"
        "<li>Подходит для станков с ЧПУ и серийной обработки</li>"
        "</ul>"
        '<div class="stock-info">'
        '<div class="stock-title">Под заказ</div>'
        '<div class="stock-item">Срок поставки: 21-28 дней</div>'
        '<div class="stock-item">Прямые поставки от производителя</div>'
        "</div>"
        "<h2>Характеристики</h2>"
        '<table class="spec-table"><tbody>'
        "<tr><td>Тип товара</td><td>Корпус сверла для сменной пластины</td></tr>"
        f"<tr><td>Подходящая пластина</td><td>{base}</td></tr>"
        f"<tr><td>D</td><td>{diameter_d}</td></tr>"
        f"<tr><td>L</td><td>{length_l}</td></tr>"
        f"<tr><td>t</td><td>{thickness_t}</td></tr>"
        f"<tr><td>Диаметр сверла</td><td>{drill_diameter}</td></tr>"
        f"<tr><td>Винт</td><td>{screw}</td></tr>"
        f"<tr><td>Ключ</td><td>{wrench}</td></tr>"
        f"<tr><td>Момент</td><td>{torque}</td></tr>"
        "</tbody></table>"
        + INLINE_IMAGE_HTML
        + variants_table(source_rows)
        + '<p><img class="alignnone size-full wp-image-4035 aligncenter" '
        'src="https://dpt-chel.ru/wp-content/uploads/2026/04/'
        '%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-'
        '%D0%BE%D1%82-2026-04-23-01-57-20.png" alt="" width="282" height="152" /></p>'
        + "<h2>Доставка и оплата</h2>"
        '<div class="delivery-box"><p><strong>Доставка:</strong> по России транспортными компаниями.<br>'
        "<strong>Срок поставки:</strong> 21-28 дней.<br>"
        "<strong>Оплата:</strong> безналичный расчет.<br>"
        "<strong>Подбор:</strong> поможем подобрать подходящую пластину и глубину.</p></div>"
    )
    return {
        "name": f"{base} Корпус сверла",
        "type": "variable",
        "status": "publish",
        "sku": base,
        "description": description,
        "short_description": f"<p>{base} Корпус сверла — подходящая пластина {base}, внутри собраны все подходящие корпуса TPDB.</p>",
        "categories": [{"id": CATEGORY_ID}],
        "images": [{"id": image_id} for image_id in IMAGE_IDS],
        "attributes": [
            {
                "name": "Вариация",
                "visible": True,
                "variation": True,
                "options": [row["variation_label"] for row in source_rows],
            },
        ],
    }


def build_payload():
    prices = load_prices()
    products = []
    summary = []
    for base, diameter_d, length_l, thickness_t, drill_diameter, screw, wrench, torque, source_sizes in ROWS:
        source_rows = []
        for depth in DEPTHS:
            for source_size in source_sizes:
                holder = "16A" if source_size < 150 else "20A" if source_size < 180 else "25A" if source_size < 240 else "32A"
                source_sku = f"TPDB{source_size}-{holder}-{depth}"
                price = prices.get(source_sku)
                if not price:
                    continue
                body_display = body_display_from_sku(source_sku)
                source_rows.append(
                    {
                        "depth": depth,
                        "source_sku": source_sku,
                        "body_display": body_display,
                        "variation_label": f"{body_display} {depth}",
                        "price_rub": str(price["price_rub"]),
                        "price_cny": str(price["price_cny"]).rstrip("0").rstrip(".") if "." in str(price["price_cny"]) else str(price["price_cny"]),
                    }
                )
        if not source_rows:
            continue

        product = product_payload(base, diameter_d, length_l, thickness_t, drill_diameter, screw, wrench, torque, source_rows)
        variations = []
        for source in source_rows:
            variations.append(
                {
                    "regular_price": source["price_rub"],
                    "sku": f"{base}-{source['body_display'].replace(' ', '').replace('TPDB', 'TPDB-')}-{source['depth']}",
                    "attributes": [{"name": "Вариация", "option": source["variation_label"]}],
                    "description": (
                        f"Cat.No: {base}; Type: drill body; Variation: {source['variation_label']}; Suitable insert: {base}; "
                        f"D: {diameter_d}; L: {length_l}; t: {thickness_t}; Drill diameter: {drill_diameter}; "
                        f"Screw: {screw}; Wrench: {wrench}; Torque: {torque}; TPDB body: {source['source_sku']}"
                    ),
                    "meta_data": [
                        {"key": "cat_no", "value": base},
                        {"key": "variation_label", "value": source["variation_label"]},
                        {"key": "drilling_depth", "value": source["depth"]},
                        {"key": "diameter_d", "value": diameter_d},
                        {"key": "length_l", "value": length_l},
                        {"key": "thickness_t", "value": thickness_t},
                        {"key": "drill_diameter", "value": drill_diameter},
                        {"key": "screw", "value": screw},
                        {"key": "wrench", "value": wrench},
                        {"key": "torque", "value": torque},
                        {"key": "_price_cny", "value": source["price_cny"]},
                        {"key": "source_tpdb_sku", "value": source["source_sku"]},
                    ],
                }
            )
        products.append({"product": product, "variations": variations})
        summary.append(
            {
                "sku": base,
                "variations": len(variations),
                "variation_labels": [row["variation_label"] for row in source_rows],
            }
        )
    return {"products": products, "summary": summary}


def main():
    payload = build_payload()
    with open("tpd-insert-grouped-products.json", "w", encoding="utf-8") as file:
        json.dump({"products": payload["products"]}, file, ensure_ascii=False, indent=2)
    with open("tpd-insert-grouped-summary.json", "w", encoding="utf-8") as file:
        json.dump(payload["summary"], file, ensure_ascii=False, indent=2)
    print(json.dumps({"products": len(payload["products"]), "sample": payload["summary"][:5]}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
