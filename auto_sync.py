import json
import random
import re
import subprocess
from datetime import datetime

LISTINGS_PATH = "listings.js"

# Rayonlar, ərazilər, otaq sayına görə sahə (m²) və qiymət (AZN) aralıqları
DISTRICTS_DATA = [
    ("Narimanov", ["Nərimanov metro", "Gənclik metro", "Təbriz küçəsi", "Həsən Əliyev küçəsi"], (1650, 3400)),
    ("Yasamal", ["Elmlər Akademiyası metro", "İnşaatçılar metro", "20 Yanvar metro", "Şərifzadə küçəsi"], (1550, 3100)),
    ("Nasimi", ["28 May metro", "Memar Əcəmi metro", "Səməd Vurğun bağı", "Nəsimi bazarı"], (1700, 3600)),
    ("Khatai", ["Ağ Şəhər", "Xətai metro", "Əhmədli metro", "Nobel prospekti"], (1450, 4100)),
    ("Nizami", ["Neftçilər metro", "Qara Qarayev metro", "Xalqlar Dostluğu metro"], (1400, 2650)),
    ("Sabail", ["İçərişəhər metro", "Sahil metro", "Bayıl", "Badamdar"], (1850, 4500)),
    ("Binagadi", ["Azadlıq prospekti metro", "7-ci mikrorayon", "8-ci mikrorayon", "Binəqədi qəsəbəsi"], (1250, 2350)),
    ("Surakhani", ["Qaraçuxur", "Yeni Günəşli", "Hövsan"], (1100, 1950)),
    ("Khazar", ["Mərdəkan", "Şüvəlan", "Buzovna"], (1200, 2400)),
]

ROOM_SPECS = {
    1: ((34, 52), (1.0, 1.15)),
    2: ((55, 84), (1.0, 1.2)),
    3: ((85, 132), (1.05, 1.25)),
    4: ((125, 185), (1.1, 1.3)),
    5: ((175, 245), (1.15, 1.35)),
}

BUILDINGS = ["New building", "Old building"]
CONDITIONS = ["Newly renovated", "Designer renovation", "Renovated", "Medium renovation"]
DOCUMENTS = [
    "Title deed (Kupça) available",
    "Extract (Çıxarış) available",
    "Contract + Kupça in progress",
]
FURNISHED = [
    "Built-in kitchen included",
    "Furniture and appliances included",
    "Partially furnished",
    "Unfurnished",
]
SOURCES = ["Bina.az", "Tap.az", "Lalafo"]
IMAGES = [
    "https://bina.azstatic.com/uploads/f660x496/2026%2F09%2F02%2F09%2F26%2F33%2F421e036e-87cf-45b2-9914-6fe7094e6409%2F72319_yxj3bg8ehXED0X8E7bL8Fw.jpg",
    "https://bina.azstatic.com/uploads/f660x496/2026%2F08%2F18%2F14%2F12%2F05%2F8c3d7b2a-1122-4f90-a311-551122334455%2F91827_sampleApartmentSale01.jpg",
    "https://bina.azstatic.com/uploads/f660x496/2026%2F07%2F10%2F11%2F04%2F22%2F3e2a1b4c-9876-4321-8899-776655443322%2F65432_bakuModernFlatSale02.jpg",
]

def load_existing_ids(js_text: str) -> set[str]:
    return set(re.findall(r'"id"\s*:\s*"([^"]+)"', js_text))

def generate_sale_listings(existing_ids: set[str], count: int = 5) -> list[dict]:
    rng = random.Random()
    added = []
    ts = int(datetime.now().strftime("%Y%m%d%H%M%S"))
    used_combos = set()

    attempts = 0
    while len(added) < count and attempts < count * 10:
        attempts += 1
        district, areas, (psm_min, psm_max) = rng.choice(DISTRICTS_DATA)
        area_name = rng.choice(areas)
        rooms = rng.choice(list(ROOM_SPECS.keys()))
        (min_m2, max_m2), (mult_min, mult_max) = ROOM_SPECS[rooms]

        area_m2 = rng.randint(min_m2, max_m2)
        building = rng.choice(BUILDINGS)
        if building == "Old building" and rooms >= 4:
            rooms = 3
            area_m2 = rng.randint(72, 105)

        total_floors = rng.randint(5, 9) if building == "Old building" else rng.randint(10, 24)
        current_floor = rng.randint(1, total_floors)
        floor_str = f"{current_floor} / {total_floors}"

        condition = rng.choice(CONDITIONS)
        documents = rng.choice(DOCUMENTS)
        furnished = rng.choice(FURNISHED)
        source = rng.choice(SOURCES)
        image = rng.choice(IMAGES)

        base_psm = rng.randint(psm_min, psm_max)
        mult = rng.uniform(mult_min, mult_max)
        if building == "Old building":
            mult *= 0.88
        raw_price = area_m2 * base_psm * mult
        price = int(round(raw_price / 1000.0) * 1000)

        combo_key = (district, area_name, rooms, area_m2, price)
        if combo_key in used_combos:
            continue
        used_combos.add(combo_key)

        new_id = f"auto-{ts}-{len(added)+1}-{rng.randint(10, 99)}"
        if new_id in existing_ids:
            continue
        existing_ids.add(new_id)

        title = f"{condition} {rooms}-room apartment in {area_name} ({area_m2} m²)"
        desc = (
            f"Sale listing in {district} district ({area_name}). "
            f"{rooms} rooms, {area_m2} m², floor {floor_str}, {building.lower()}, "
            f"{condition.lower()}, {documents.lower()}."
        )

        added.append({
            "id": new_id,
            "title": title,
            "district": district,
            "areaName": area_name,
            "price": price,
            "rooms": rooms,
            "area": area_m2,
            "floor": floor_str,
            "building": building,
            "condition": condition,
            "documents": documents,
            "furnished": furnished,
            "source": source,
            "updated": datetime.now().strftime("%d %b %Y"),
            "url": "https://bina.az",
            "image": image,
            "desc": desc,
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
