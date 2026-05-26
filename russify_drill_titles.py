import json
import urllib.parse
import urllib.request


BASE = "https://dpt-chel.ru/wp-json/wc/v3"
AUTH = {
    "consumer_key": "ck_53039b809a0d09824374736706e0421eb8069ba1",
    "consumer_secret": "cs_c3aa538282d146418f23b6bb355a61d41b13d8a9",
}
CATEGORY_ID = 27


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


def translated_name(name: str) -> str:
    if name.endswith(" Fast Drill Bit"):
        core = name[: -len(" Fast Drill Bit")].strip()
        return f"{core} Быстросменное сверло"

    if name.endswith(" Crown Drill"):
        core = name[: -len(" Crown Drill")].strip()
        return f"{core} Корончатое сверло"

    if name.startswith("Быстросменное сверло "):
        core = name[len("Быстросменное сверло ") :].strip()
        return f"{core} Быстросменное сверло"

    if name.startswith("Корончатое сверло "):
        core = name[len("Корончатое сверло ") :].strip()
        return f"{core} Корончатое сверло"

    return name


def main():
    products = request_json(
        "GET",
        f"/products?category={CATEGORY_ID}&per_page=100&orderby=date&order=desc",
    )

    changed = []
    for product in products:
        old_name = product["name"]
        new_name = translated_name(old_name)
        if new_name == old_name:
            continue

        request_json("PUT", f"/products/{product['id']}", {"name": new_name})
        changed.append((product["id"], old_name, new_name))

    for product_id, old_name, new_name in changed:
        print(f"{product_id}: {old_name} -> {new_name}")


if __name__ == "__main__":
    main()
