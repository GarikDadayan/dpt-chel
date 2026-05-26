import json
import re
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET


SOURCE = Path("/home/garik/Загрузки/Чайн прайс с НДС корпуса.xlsx")
OUTPUT = Path("chain-price-map.json")

NS = {
    "a": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
}


def normalize_sku(value):
    return re.sub(r"[^A-Z0-9]", "", str(value).upper())


def as_price(value):
    if value in (None, ""):
        return None
    try:
        return int(round(float(value)))
    except ValueError:
        return None


def read_workbook(path):
    with ZipFile(path) as archive:
        shared = []
        if "xl/sharedStrings.xml" in archive.namelist():
            root = ET.fromstring(archive.read("xl/sharedStrings.xml"))
            for item in root.findall("a:si", NS):
                shared.append("".join(text.text or "" for text in item.findall(".//a:t", NS)))

        workbook = ET.fromstring(archive.read("xl/workbook.xml"))
        rels = ET.fromstring(archive.read("xl/_rels/workbook.xml.rels"))
        rel_targets = {rel.attrib["Id"]: rel.attrib["Target"] for rel in rels}
        sheets = []
        for sheet in workbook.findall(".//a:sheet", NS):
            rid = sheet.attrib["{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"]
            target = rel_targets[rid]
            if not target.startswith("xl/"):
                target = "xl/" + target
            sheets.append((sheet.attrib["name"], target))

        def cell_value(cell):
            cell_type = cell.attrib.get("t")
            if cell_type == "inlineStr":
                return "".join(text.text or "" for text in cell.findall(".//a:t", NS))
            value = cell.find("a:v", NS)
            if value is None:
                return None
            if cell_type == "s":
                index = int(value.text)
                return shared[index] if index < len(shared) else value.text
            return value.text

        workbook_rows = {}
        for sheet_name, target in sheets:
            root = ET.fromstring(archive.read(target))
            rows = []
            for row in root.findall(".//a:sheetData/a:row", NS):
                values = {}
                for cell in row.findall("a:c", NS):
                    ref = cell.attrib.get("r", "")
                    column = re.match(r"([A-Z]+)", ref).group(1)
                    values[column] = cell_value(cell)
                rows.append(values)
            workbook_rows[sheet_name] = rows
        return workbook_rows


def main():
    rows_by_sheet = read_workbook(SOURCE)
    prices = []
    seen = {}

    for sheet_name, rows in rows_by_sheet.items():
        for row in rows[1:]:
            sku = row.get("C")
            if not sku:
                continue
            price_column = "F" if sheet_name == "U-Drill корпус" else "E"
            price_rub = as_price(row.get(price_column))
            if price_rub is None:
                continue
            record = {
                "sheet": sheet_name,
                "sku": str(sku).strip(),
                "normalized_sku": normalize_sku(sku),
                "price_rub": price_rub,
                "price_cny": round(price_rub / 12, 2),
            }
            prices.append(record)
            seen[record["normalized_sku"]] = record

    OUTPUT.write_text(
        json.dumps({"source": str(SOURCE), "count": len(prices), "prices": prices}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(json.dumps({"count": len(prices), "unique": len(seen)}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
