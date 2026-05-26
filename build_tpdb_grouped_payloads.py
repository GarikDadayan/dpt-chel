import json
from collections import defaultdict


PRICE = "1680"
CATEGORY_ID = 44

rows = [
    ("TPDB 100-16-3", "10.0~10.4", "16", "20", "30.0", "48", "95", "TPD100B-104B"),
    ("TPDB 105-16-3", "10.5~10.9", "16", "20", "31.5", "48", "96", "TPD105B-109B"),
    ("TPDB 110-16-3", "11.0~11.4", "16", "20", "33.0", "48", "98", "TPD110B-114B"),
    ("TPDB 115-16-3", "11.5~11.9", "16", "20", "34.5", "48", "99", "TPD115B-119B"),
    ("TPDB 120-16-3", "12.0~12.4", "16", "20", "36.0", "48", "102", "TPD120B-124B"),
    ("TPDB 125-16-3", "12.5~12.9", "16", "20", "37.5", "48", "104", "TPD125B-129B"),
    ("TPDB 130-16-3", "13.0~13.4", "16", "20", "39.0", "48", "107", "TPD130B-134B"),
    ("TPDB 135-16-3", "13.5~13.9", "16", "20", "40.5", "48", "109", "TPD135B-139B"),
    ("TPDB 140-16-3", "14.0~14.4", "16", "20", "42.0", "48", "111", "TPD140B-144B"),
    ("TPDB 145-16-3", "14.5~14.9", "16", "20", "43.5", "48", "114", "TPD145B-149B"),
    ("TPDB 150-20-3", "15.0~15.4", "20", "25", "45.0", "50", "118", "TPD150B-154B"),
    ("TPDB 155-20-3", "15.5~15.9", "20", "25", "46.5", "50", "120", "TPD155B-159B"),
    ("TPDB 160-20-3", "16.0~16.4", "20", "25", "48.0", "50", "122", "TPD160B-164B"),
    ("TPDB 165-20-3", "16.5~16.9", "20", "25", "49.5", "50", "124", "TPD165B-169B"),
    ("TPDB 170-20-3", "17.0~17.4", "20", "25", "51.0", "50", "127", "TPD170B-174B"),
    ("TPDB 175-20-3", "17.5~17.9", "20", "25", "52.5", "50", "129", "TPD175B-179B"),
    ("TPDB 180-25-3", "18.0~18.4", "25", "33", "54.0", "56", "137", "TPD180B-184B"),
    ("TPDB 185-25-3", "18.5~18.9", "25", "33", "56.5", "56", "139", "TPD185B-189B"),
    ("TPDB 190-25-3", "19.0~19.4", "25", "33", "57.0", "56", "142", "TPD190B-194B"),
    ("TPDB 195-25-3", "19.5~19.9", "25", "33", "58.5", "56", "144", "TPD195B-199B"),
    ("TPDB 200-25-3", "20.0~20.4", "25", "33", "60.0", "56", "146", "TPD200B-204B"),
    ("TPDB 205-25-3", "20.5~20.9", "25", "33", "61.5", "56", "148", "TPD205B-209B"),
    ("TPDB 210-25-3", "21.0~21.4", "25", "33", "63.0", "60", "151", "TPD210B-214B"),
    ("TPDB 215-25-3", "21.5~21.9", "25", "33", "64.5", "60", "153", "TPD215B-219B"),
    ("TPDB 220-25-3", "22.0~22.4", "25", "33", "66.0", "60", "155", "TPD220B-224B"),
    ("TPDB 225-25-3", "22.5~22.9", "25", "33", "67.5", "60", "157", "TPD225B-229B"),
    ("TPDB 230-25-3", "23.0~23.4", "25", "33", "69.0", "60", "160", "TPD230B-234B"),
    ("TPDB 235-25-3", "23.5~23.9", "25", "33", "70.5", "60", "162", "TPD235B-239B"),
    ("TPDB 240-32-3", "24.0~24.4", "32", "43", "72.0", "60", "168", "TPD240B-244B"),
    ("TPDB 245-32-3", "24.5~24.9", "32", "43", "73.5", "60", "170", "TPD245B-249B"),
    ("TPDB 250-32-3", "25.0~25.4", "32", "43", "75.0", "60", "173", "TPD250B-254B"),
    ("TPDB 255-32-3", "25.5~25.9", "32", "43", "76.5", "60", "175", "TPD255B-259B"),
    ("TPDB 260-32-3", "26.0~26.9", "32", "43", "78.0", "60", "177", "TPD260B-269B"),
    ("TPDB 270-32-3", "27.0~27.9", "32", "43", "81.0", "60", "182", "TPD270B-279B"),
    ("TPDB 280-32-3", "28.0~28.9", "32", "43", "84.0", "60", "186", "TPD280B-289B"),
    ("TPDB 290-32-3", "29.0~29.9", "32", "43", "87.0", "60", "191", "TPD290B-299B"),
    ("TPDB 300-32-3", "30.0~30.9", "32", "43", "90.0", "60", "194", "TPD300B-309B"),
    ("TPDB 310-32-3", "31.0~31.9", "32", "43", "93.0", "60", "199", "TPD310B-319B"),
    ("TPDB 320-32-3", "32.0~32.9", "32", "43", "96.0", "60", "201", "TPD320B-329B"),
]


def group_key(cat_no: str) -> str:
    return cat_no.split("-")[1] + "-3"


def table_html(group_rows):
    body = []
    for cat_no, diameter, d1, d2, l1, l2, length, insert in group_rows:
        body.append(
            "<tr>"
            f"<td>{cat_no}</td><td>{diameter}</td><td>{d1}</td><td>{d2}</td>"
            f"<td>{l1}</td><td>{l2}</td><td>{length}</td><td>{insert}</td>"
            "</tr>"
        )
    return (
        '<h2>Размеры и варианты</h2>'
        '<table class="spec-table"><thead><tr>'
        '<th>Cat.No</th><th>Диаметр (D)</th><th>d1</th><th>d2</th>'
        '<th>L1</th><th>L2</th><th>L</th><th>Insert</th>'
        '</tr></thead><tbody>'
        + "".join(body)
        + "</tbody></table>"
    )


def product_payload(group: str, group_rows):
    name = f"TPDB-{group} Crown Drill"
    min_d = group_rows[0][1].split("~")[0]
    max_d = group_rows[-1][1].split("~")[-1]
    description = (
        f"<p>{name} — корпусное сверло со сменной режущей пластиной для промышленного сверления. "
        "Все размеры этой группы собраны в одной карточке, а нужный вариант выбирается по диаметру D.</p>"
        '<ul class="product-advantages">'
        "<li>Сменная режущая пластина Crown Drill</li>"
        "<li>Выбор размера по диаметру D</li>"
        "<li>Подходит для станков с ЧПУ и серийного производства</li>"
        "</ul>"
        '<div class="stock-info">'
        '<div class="stock-title">Под заказ</div>'
        '<div class="stock-item">Срок поставки: 21-28 дней</div>'
        '<div class="stock-item">Прямые поставки от производителя</div>'
        "</div>"
        "<h2>Характеристики</h2>"
        '<table class="spec-table"><tbody>'
        "<tr><td>Тип товара</td><td>Сверло со сменной пластиной</td></tr>"
        f"<tr><td>Серия</td><td>{name}</td></tr>"
        "<tr><td>Глубина сверления</td><td>3D</td></tr>"
        f"<tr><td>Диапазон D</td><td>{min_d}-{max_d} мм</td></tr>"
        f"<tr><td>Хвостовик / группа</td><td>{group}</td></tr>"
        "</tbody></table>"
        + table_html(group_rows)
        + "<h2>Доставка и оплата</h2>"
        '<div class="delivery-box"><p><strong>Доставка:</strong> по России транспортными компаниями.<br>'
        "<strong>Срок поставки:</strong> 21-28 дней.<br>"
        "<strong>Оплата:</strong> безналичный расчет.<br>"
        "<strong>Подбор:</strong> поможем подобрать совместимую пластину и размер.</p></div>"
    )
    return {
        "name": name,
        "type": "variable",
        "status": "publish",
        "description": description,
        "short_description": f"<p>{name} — сверло со сменной пластиной. Выбор размера по диаметру D.</p>",
        "categories": [{"id": CATEGORY_ID}],
        "attributes": [
            {
                "name": "Диаметр (D)",
                "visible": True,
                "variation": True,
                "options": [row[1] for row in group_rows],
            }
        ],
    }


def variations_payload(group_rows):
    return {
        "create": [
            {
                "regular_price": PRICE,
                "sku": cat_no,
                "attributes": [{"name": "Диаметр (D)", "option": diameter}],
                "description": (
                    f"Cat.No: {cat_no}; D: {diameter}; d1: {d1}; d2: {d2}; "
                    f"L1: {l1}; L2: {l2}; L: {length}; Insert: {insert}"
                ),
                "meta_data": [
                    {"key": "cat_no", "value": cat_no},
                    {"key": "diameter_d", "value": diameter},
                    {"key": "d1", "value": d1},
                    {"key": "d2", "value": d2},
                    {"key": "L1", "value": l1},
                    {"key": "L2", "value": l2},
                    {"key": "L", "value": length},
                    {"key": "insert", "value": insert},
                ],
            }
            for cat_no, diameter, d1, d2, l1, l2, length, insert in group_rows
        ]
    }


groups = defaultdict(list)
for row in rows:
    groups[group_key(row[0])].append(row)

summary = {}
for group in ["16-3", "20-3", "25-3", "32-3"]:
    group_rows = groups[group]
    with open(f"tpdb-{group}-product.json", "w", encoding="utf-8") as file:
        json.dump(product_payload(group, group_rows), file, ensure_ascii=False, indent=2)
    with open(f"tpdb-{group}-variations.json", "w", encoding="utf-8") as file:
        json.dump(variations_payload(group_rows), file, ensure_ascii=False, indent=2)
    summary[group] = len(group_rows)

print(json.dumps(summary, ensure_ascii=False, indent=2))
