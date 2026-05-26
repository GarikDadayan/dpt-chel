import json

from build_te_dx2_payload import PRICE, CATEGORY_ID, build_rows, INNER_INSERTS, OUTER_INSERTS


def group_key(row):
    return (
        row["inner_insert"],
        row["outer_insert"],
        row["screw"],
        row["wrench"],
        row["d"],
    )


def rows_table(rows):
    body = "".join(
        "<tr>"
        f"<td>{row['cat_no']}</td><td>{row['diameter']}</td><td>{row['L']}</td>"
        f"<td>{row['L1']}</td><td>{row['L2']}</td><td>{row['d']}</td>"
        f"<td>{row['inner_insert']}</td><td>{row['outer_insert']}</td>"
        f"<td>{row['screw']}</td><td>{row['wrench']}</td>"
        "</tr>"
        for row in rows
    )
    return (
        '<h2>Размеры и варианты</h2>'
        '<table class="spec-table"><thead><tr>'
        '<th>Cat.No</th><th>D</th><th>L</th><th>L1</th><th>L2</th><th>d</th>'
        '<th>Внутренняя пластина</th><th>Наружная пластина</th><th>Винт</th><th>Ключ</th>'
        '</tr></thead><tbody>'
        + body
        + "</tbody></table>"
    )


def insert_table(title, rows, columns, used_codes):
    filtered_rows = [row for row in rows if row[0] in used_codes]
    header = "".join(f"<th>{column}</th>" for column in columns)
    body = "".join(
        "<tr>" + "".join(f"<td>{cell}</td>" for cell in row) + "</tr>"
        for row in filtered_rows
    )
    return (
        f"<h2>{title}</h2>"
        '<table class="spec-table"><thead><tr>'
        + header
        + "</tr></thead><tbody>"
        + body
        + "</tbody></table>"
    )


def product_sku(rows):
    first = rows[0]
    last = rows[-1]
    return f"TE{first['diameter']}-{last['diameter']}-2D-C{first['d']}"


def product_name(rows):
    first = rows[0]
    last = rows[-1]
    return f"TE {first['diameter']}-{last['diameter']} Dx2 Fast Drill Bit"


def product_payload(rows):
    first = rows[0]
    last = rows[-1]
    sku = product_sku(rows)
    inner_insert = first["inner_insert"]
    outer_insert = first["outer_insert"]
    screw = first["screw"]
    wrench = first["wrench"]
    diameter_range = f"{first['diameter']}-{last['diameter']}"
    description = (
        f"<p>{product_name(rows)} — быстрое сверло TE Dx2 со сменными пластинами. "
        "В этой карточке собраны только размеры с одинаковыми внутренними и наружными пластинами.</p>"
        '<ul class="product-advantages">'
        "<li>Серия TE, глубина сверления Dx2</li>"
        f"<li>Диапазон D: {diameter_range} мм</li>"
        f"<li>Внутренняя пластина: {inner_insert}</li>"
        f"<li>Наружная пластина: {outer_insert}</li>"
        "</ul>"
        '<div class="stock-info">'
        '<div class="stock-title">Под заказ</div>'
        '<div class="stock-item">Срок поставки: 21-28 дней</div>'
        '<div class="stock-item">Прямые поставки от производителя</div>'
        "</div>"
        "<h2>Характеристики</h2>"
        '<table class="spec-table"><tbody>'
        "<tr><td>Тип товара</td><td>Сверло со сменными пластинами</td></tr>"
        "<tr><td>Серия</td><td>TE Series Fast Drill Bit</td></tr>"
        "<tr><td>Глубина сверления</td><td>Dx2</td></tr>"
        f"<tr><td>Диапазон D</td><td>{diameter_range} мм</td></tr>"
        f"<tr><td>Хвостовик d</td><td>{first['d']} мм</td></tr>"
        f"<tr><td>Внутренняя пластина</td><td>{inner_insert}</td></tr>"
        f"<tr><td>Наружная пластина</td><td>{outer_insert}</td></tr>"
        f"<tr><td>Винт</td><td>{screw}</td></tr>"
        f"<tr><td>Ключ</td><td>{wrench}</td></tr>"
        "</tbody></table>"
        + rows_table(rows)
        + insert_table(
            "Внутренняя пластина XOMT",
            INNER_INSERTS,
            ["Cat.No", "l", "t", "r", "d1", "Винт", "Ключ"],
            {inner_insert},
        )
        + insert_table(
            "Наружная пластина SPMT",
            OUTER_INSERTS,
            ["Cat.No", "l", "t", "r", "d1", "Винт", "Ключ"],
            {outer_insert},
        )
        + "<h2>Доставка и оплата</h2>"
        '<div class="delivery-box"><p><strong>Доставка:</strong> по России транспортными компаниями.<br>'
        "<strong>Срок поставки:</strong> 21-28 дней.<br>"
        "<strong>Оплата:</strong> безналичный расчет.<br>"
        "<strong>Подбор:</strong> поможем подобрать подходящий размер и комплект пластин.</p></div>"
    )
    return {
        "name": product_name(rows),
        "type": "variable",
        "status": "publish",
        "sku": sku,
        "regular_price": PRICE,
        "description": description,
        "short_description": (
            f"<p>{product_name(rows)} — TE Dx2, варианты по диаметру D. "
            f"Пластины: {inner_insert} / {outer_insert}.</p>"
        ),
        "categories": [{"id": CATEGORY_ID}],
        "attributes": [
            {
                "name": "Диаметр D",
                "visible": True,
                "variation": True,
                "options": [f"{row['diameter']} мм" for row in rows],
            }
        ],
        "meta_data": [
            {"key": "series", "value": "TE"},
            {"key": "drilling_depth", "value": "Dx2"},
            {"key": "diameter_range", "value": diameter_range},
            {"key": "inner_insert", "value": inner_insert},
            {"key": "outer_insert", "value": outer_insert},
            {"key": "screw", "value": screw},
            {"key": "wrench", "value": wrench},
        ],
    }


def variations_payload(rows):
    return [
        {
            "regular_price": PRICE,
            "sku": row["cat_no"],
            "attributes": [{"name": "Диаметр D", "option": f"{row['diameter']} мм"}],
            "description": (
                f"Cat.No: {row['cat_no']}; D: {row['diameter']}; L: {row['L']}; "
                f"L1: {row['L1']}; L2: {row['L2']}; d: {row['d']}; "
                f"Inner insert: {row['inner_insert']}; Outer insert: {row['outer_insert']}; "
                f"Screw: {row['screw']}; Wrench: {row['wrench']}"
            ),
            "meta_data": [
                {"key": "cat_no", "value": row["cat_no"]},
                {"key": "diameter_d", "value": row["diameter"]},
                {"key": "L", "value": row["L"]},
                {"key": "L1", "value": row["L1"]},
                {"key": "L2", "value": row["L2"]},
                {"key": "d", "value": row["d"]},
                {"key": "inner_insert", "value": row["inner_insert"]},
                {"key": "outer_insert", "value": row["outer_insert"]},
                {"key": "screw", "value": row["screw"]},
                {"key": "wrench", "value": row["wrench"]},
            ],
        }
        for row in rows
    ]


def main():
    grouped = {}
    for row in build_rows():
        grouped.setdefault(group_key(row), []).append(row)

    products = []
    summary = []
    for rows in grouped.values():
        product = product_payload(rows)
        variations = variations_payload(rows)
        products.append({"product": product, "variations": variations})
        summary.append(
            {
                "sku": product["sku"],
                "name": product["name"],
                "variations": len(variations),
                "diameters": product["meta_data"][2]["value"],
                "inner_insert": product["meta_data"][3]["value"],
                "outer_insert": product["meta_data"][4]["value"],
            }
        )

    with open("te-dx2-grouped-products.json", "w", encoding="utf-8") as file:
        json.dump({"products": products}, file, ensure_ascii=False, indent=2)
    with open("te-dx2-grouped-summary.json", "w", encoding="utf-8") as file:
        json.dump(summary, file, ensure_ascii=False, indent=2)

    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
