import json
import random
import re
import subprocess
import sys
from datetime import datetime

LISTINGS_PATH = "listings.js"
DEFAULT_COUNT = 5
MAX_COUNT = 100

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

# Otaq sayına görə uyğunlaşdırılmış şəkil hovuzları
ROOM_IMAGES = {
    1: [
        "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=900&q=80",
    ],
    2: [
        "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?auto=format&fit=crop&w=900&q=80",
    ],
    3: [
        "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
    ],
    4: [
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80",
    ],
    5: [
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=900&q=80",
    ],
}

# Təmir tipinə görə şəkil hovuzları
CONDITION_IMAGES = {
    "Designer renovation": [
        "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80",
    ],
    "Newly renovated": [
        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
    ],
    "Renovated": [
        "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?auto=format&fit=crop&w=900&q=80",
    ],
    "Medium renovation": [
        "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=900&q=80",
    ],
}

FALLBACK_IMAGE = "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80"


def parse_listing_count(argv: list[str]) -> int:
    if len(argv) < 2:
        return DEFAULT_COUNT
    raw_value = argv[1].strip()
    try:
        parsed = int(raw_value)
    except ValueError:
        print(f"Invalid listing count '{raw_value}'. Falling back to {DEFAULT_COUNT}.")
        return DEFAULT_COUNT
    if parsed <= 0:
        print(f"Listing count '{parsed}' must be positive. Falling back to {DEFAULT_COUNT}.")
        return DEFAULT_COUNT
    return min(parsed, MAX_COUNT)


def pick_listing_image(
    rng: random.Random,
    rooms: int,
    condition: str,
    used_images: set[str],
) -> str:
    room_pool = ROOM_IMAGES.get(rooms, ROOM_IMAGES[2])
    cond_pool = CONDITION_IMAGES.get(condition, [])

    # Əvvəlcə həm təmirə, həm otaq sayına uyğun ortaq şəkillərə üstünlük ver
    matched = [url for url in cond_pool if url in room_pool]
    candidates = matched or cond_pool or room_pool

    if not candidates:
        return FALLBACK_IMAGE

    unused = [img for img in candidates if img not in used_images]
    if not unused:
        unused = [img for img in room_pool if img not in used_images] or candidates

    chosen = rng.choice(unused)
    used_images.add(chosen)
    return chosen


def load_existing_ids(js_text: str) -> set[str]:
    return set(re.findall(r'"id"\s*:\s*"([^"]+)"', js_text))


def generate_sale_listings(existing_ids: set[str], count: int = DEFAULT_COUNT) -> list[dict]:
    rng = random.Random()
    added = []
    ts = int(datetime.now().strftime("%Y%m%d%H%M%S"))
    used_combos = set()
    used_images: set[str] = set()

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
        image = pick_listing_image(rng, rooms, condition, used_images)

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


def main() -> None:
    with open(LISTINGS_PATH, "r", encoding="utf-8") as f:
        content = f.read()
    existing_ids = load_existing_ids(content)
    count = parse_listing_count(sys.argv)
    new_items = generate_sale_listings(existing_ids, count=count)
    added_count = append_to_listings_js(new_items)
    print(f"Added {added_count} new sale listings to {LISTINGS_PATH}.")
    subprocess.run(["python3", "build_db.py"], check=True)


if __name__ == "__main__":
    main()