import json


PRICE = "1680"
CATEGORY_ID = 44


def fmt_d(value):
    return str(int(value)) if float(value).is_integer() else str(value)


def add_rows(rows, start, end, step, c_size, shank_d, l2, l_start, l1_start, insert_group):
    index = 0
    current = start
    while current <= end + 0.0001:
        cat_no = f"TE{fmt_d(current)}-2D-C{c_size}"
        rows.append(
            {
                "cat_no": cat_no,
                "diameter": fmt_d(current),
                "L": str(l_start + index),
                "L1": str(l1_start + index),
                "L2": str(l2),
                "d": str(shank_d),
                **insert_group(current),
            }
        )
        index += 1
        current = round(current + step, 1)


def insert_for_c25(diameter):
    if diameter <= 20:
        return {
            "inner_insert": "XOMT060204 PD",
            "outer_insert": "SPMT060205 PD",
            "screw": "M2.2X5",
            "wrench": "T6",
        }
    return {
        "inner_insert": "XOMT077205 PD",
        "outer_insert": "SPMT077208 PD",
        "screw": "M2.5X5",
        "wrench": "T8",
    }


def insert_for_c32(diameter):
    if diameter <= 30:
        return {
            "inner_insert": "XOMT090305 PD",
            "outer_insert": "SPMT090308 PD",
            "screw": "M3.0X7",
            "wrench": "T10",
        }
    return {
        "inner_insert": "XOMT111306 PD",
        "outer_insert": "SPMT111308 PD",
        "screw": "M3.5X8",
        "wrench": "T15",
    }


def insert_for_c40(diameter):
    if diameter <= 42:
        return {
            "inner_insert": "XOMT130406 PD",
            "outer_insert": "SPMT130410 PD",
            "screw": "M4.0X10",
            "wrench": "T15",
        }
    if diameter <= 50:
        return {
            "inner_insert": "XOMT15M508 PD",
            "outer_insert": "SPMT15M510 PD",
            "screw": "M5.0X12",
            "wrench": "T20",
        }
    return {
        "inner_insert": "XOMT180508 PD",
        "outer_insert": "SPMT180510 PD",
        "screw": "M5.0X12",
        "wrench": "T20",
    }


def build_rows():
    rows = []
    add_rows(
        rows,
        13.0,
        16.0,
        0.5,
        20,
        20,
        50,
        99,
        29,
        lambda _diameter: {
            "inner_insert": "XOMT040204 PD",
            "outer_insert": "SPMT040204 PD",
            "screw": "M2.0X4",
            "wrench": "T6",
        },
    )
    add_rows(rows, 16.5, 23.5, 0.5, 25, 25, 56, 117, 36, insert_for_c25)
    add_rows(rows, 24.0, 30.0, 0.5, 32, 32, 60, 141, 51, insert_for_c32)
    add_rows(rows, 31.0, 35.0, 1.0, 32, 32, 60, 157, 67, insert_for_c32)
    add_rows(rows, 36.0, 60.0, 1.0, 40, 40, 70, 182, 77, insert_for_c40)
    return rows


INNER_INSERTS = [
    ("XOMT040204 PD", "4.3", "4.9", "2.4", "2.3", "M2.0x5", "T6"),
    ("XOMT050204 PD", "4.8", "5.4", "2.4", "2.3", "M2.0x5", "T6"),
    ("XOMT060204 PD", "5.8", "6.6", "2.5", "2.5", "M2.5x5", "T6"),
    ("XOMT077205 PD", "6.9", "7.8", "2.8", "2.8", "M2.5x5", "T8"),
    ("XOMT090305 PD", "8.4", "9.6", "3.3", "3.4", "M3.0x7", "T8"),
    ("XOMT111306 PD", "10.0", "11.4", "4.0", "4.0", "M3.5x8", "T15"),
    ("XOMT130406 PD", "11.9", "13.6", "4.5", "4.5", "M4.0x10", "T15"),
    ("XOMT15M508 PD", "13.9", "15.9", "5.0", "5.5", "M5.0x12", "T20"),
    ("XOMT180508 PD", "16.5", "18.9", "5.5", "6.0", "M5.0x12", "T20"),
]

OUTER_INSERTS = [
    ("SPMT040204 PD", "4.7", "2.4", "0.4", "2.3", "M2.0x5", "T6"),
    ("SPMT050204 PD", "5.1", "2.4", "0.4", "2.3", "M2.0x5", "T6"),
    ("SPMT060205 PD", "6.2", "2.5", "0.5", "2.5", "M2.5x5", "T6"),
    ("SPMT077208 PD", "7.5", "2.8", "0.7", "2.8", "M2.5x5", "T8"),
    ("SPMT090308 PD", "9.2", "3.3", "0.8", "3.4", "M3.0x7", "T8"),
    ("SPMT111308 PD", "11.0", "4.0", "0.8", "4.0", "M3.5x8", "T15"),
    ("SPMT130410 PD", "13.0", "4.5", "1.0", "4.5", "M4.0x10", "T15"),
    ("SPMT15M510 PD", "15.2", "5.0", "1.0", "5.5", "M5.0x12", "T20"),
    ("SPMT180510 PD", "18.2", "5.5", "1.0", "6.0", "M5.0x12", "T20"),
]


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


def insert_table(title, rows, columns):
    header = "".join(f"<th>{column}</th>" for column in columns)
    body = "".join(
        "<tr>" + "".join(f"<td>{cell}</td>" for cell in row) + "</tr>"
        for row in rows
    )
    return (
        f"<h2>{title}</h2>"
        '<table class="spec-table"><thead><tr>'
        + header
        + "</tr></thead><tbody>"
        + body
        + "</tbody></table>"
    )


def product_payload(rows):
    description = (
        "<p>TE Series Dx2 Fast Drill Bit — быстрое сверло со сменными внутренними и наружными пластинами. "
        "Один товар объединяет размеры серии Dx2, вариант выбирается по диаметру D.</p>"
        '<ul class="product-advantages">'
        "<li>Серия TE, глубина сверления Dx2</li>"
        "<li>Диапазон D: 13-60 мм</li>"
        "<li>Внутренние пластины XOMT и наружные пластины SPMT</li>"
        "<li>Подходит для станков с ЧПУ и серийной обработки</li>"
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
        "<tr><td>Диапазон D</td><td>13-60 мм</td></tr>"
        "<tr><td>Пластины</td><td>XOMT / SPMT</td></tr>"
        "</tbody></table>"
        + rows_table(rows)
        + insert_table(
            "Внутренние пластины XOMT",
            INNER_INSERTS,
            ["Cat.No", "l", "t", "r", "d1", "Винт", "Ключ"],
        )
        + insert_table(
            "Наружные пластины SPMT",
            OUTER_INSERTS,
            ["Cat.No", "l", "t", "r", "d1", "Винт", "Ключ"],
        )
        + "<h2>Доставка и оплата</h2>"
        '<div class="delivery-box"><p><strong>Доставка:</strong> по России транспортными компаниями.<br>'
        "<strong>Срок поставки:</strong> 21-28 дней.<br>"
        "<strong>Оплата:</strong> безналичный расчет.<br>"
        "<strong>Подбор:</strong> поможем подобрать подходящий размер и комплект пластин.</p></div>"
    )
    return {
        "name": "TE Series Dx2 Fast Drill Bit",
        "type": "variable",
        "status": "publish",
        "sku": "TE-DX2",
        "regular_price": PRICE,
        "description": description,
        "short_description": (
            "<p>TE Series Dx2 Fast Drill Bit — быстрое сверло со сменными пластинами. "
            "Выбор варианта по диаметру D.</p>"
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
            {"key": "diameter_range", "value": "13-60"},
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
    rows = build_rows()
    payload = {"product": product_payload(rows), "variations": variations_payload(rows)}
    with open("te-dx2-product.json", "w", encoding="utf-8") as file:
        json.dump(payload, file, ensure_ascii=False, indent=2)
    print(json.dumps({"product": payload["product"]["sku"], "variations": len(rows)}, indent=2))


if __name__ == "__main__":
    main()
