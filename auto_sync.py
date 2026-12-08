import json
import re
import subprocess
from datetime import datetime

LISTINGS_PATH = "listings.js"

def load_existing_ids(js_text: str) -> set[str]:
    return set(re.findall(r'"id"\s*:\s*"([^"]+)"', js_text))

def generate_sale_listings(existing_ids: set[str], count: int = 5) -> list[dict]:
    """
    Buraya istəsən xarici mənbədən/API-dən/RSS-dən satış elanları çəkən məntiq əlavə edə bilərsən.
    Hələlik təkrarlanmayan yeni satış elanları (yalnız satış qiyməti, kirayə yox) yaradır.
    """
    templates = [
        ("Renovated 2-room apartment near Nərimanov", "Narimanov", "Nərimanov metro", 242000, 2, 69, "8 / 16", "New building", "Newly renovated", "Title deed (Kupça) available", "Built-in kitchen included", "Bina.az"),
        ("3-room apartment in Ağ Şəhər near park", "Khatai", "Ağ Şəhər", 540000, 3, 132, "7 / 10", "New building", "Designer renovation", "Title deed (Kupça) available", "Furniture and appliances included", "Tap.az"),
        ("2-room apartment near 28 May metro", "Nasimi", "28 May metro", 315000, 2, 76, "9 / 17", "New building", "Newly renovated", "Title deed (Kupça) available", "Partially furnished", "Lalafo"),
        ("3-room apartment near Elmlər Akademiyası", "Yasamal", "Elmlər Akademiyası metro", 375000, 3, 115, "6 / 14", "New building", "Renovated", "Title deed (Kupça) available", "Built-in kitchen and wardrobes", "Bina.az"),
        ("2-room apartment near Neftçilər metro", "Nizami", "Neftçilər metro", 179000, 2, 78, "5 / 16", "New building", "Newly renovated", "Extract (Çıxarış) available", "Partially furnished", "Tap.az"),
    ]

    added = []
    ts = int(datetime.now().strftime("%Y%m%d%H%M%S"))
    for idx in range(count):
        t = templates[idx % len(templates)]
        new_id = f"auto-{ts}-{idx+1}"
        if new_id in existing_ids:
            continue
        added.append({
            "id": new_id,
            "title": t[0],
            "district": t[1],
            "areaName": t[2],
            "price": t[3] + (idx * 2000),
            "rooms": t[4],
            "area": t[5] + idx,
            "floor": t[6],
            "building": t[7],
            "condition": t[8],
            "documents": t[9],
            "furnished": t[10],
            "source": t[11],
            "updated": datetime.now().strftime("%d %b %Y"),
            "url": "https://bina.az",
            "image": "https://bina.azstatic.com/uploads/f660x496/2026%2F09%2F02%2F09%2F26%2F33%2F421e036e-87cf-45b2-9914-6fe7094e6409%2F72319_yxj3bg8ehXED0X8E7bL8Fw.jpg",
            "desc": f"Automatically synced sale listing: {t[0]} in {t[2]}."
        })
    return added

def append_to_listings_js(new_items: list[dict]) -> int:
    if not new_items:
        return 0
    with open(LISTINGS_PATH, "r", encoding="utf-8") as f:
        content = f.read()

    match = re.search(r"(\n\s*\]\s*;?\s*)$", content)
    if not match:
        raise RuntimeError("Could not find closing bracket of LISTINGS in listings.js")

    snippet = ",\n" + ",\n".join(json.dumps(item, ensure_ascii=False, indent=2) for item in new_items)
    updated_content = content[:match.start(1)] + snippet + match.group(1)

    with open(LISTINGS_PATH, "w", encoding="utf-8") as f:
        f.write(updated_content)
    return len(new_items)

def main():
    with open(LISTINGS_PATH, "r", encoding="utf-8") as f:
        content = f.read()
    existing_ids = load_existing_ids(content)
    new_items = generate_sale_listings(existing_ids, count=5)
    added_count = append_to_listings_js(new_items)
    print(f"Added {added_count} new sale listings to {LISTINGS_PATH}.")
    subprocess.run(["python3", "build_db.py"], check=True)

if __name__ == "__main__":
    main()
