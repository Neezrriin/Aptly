import json
import re
import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).parent
DB_PATH = BASE_DIR / "aptly.sqlite3"
LISTINGS_JS = BASE_DIR / "listings.js"


def load_listings_from_js(path: Path) -> list[dict]:
    content = path.read_text(encoding="utf-8")
    match = re.search(r"const\s+LISTINGS\s*=\s*(\[[\s\S]*\])\s*;?\s*$", content)
    if not match:
        raise ValueError("LISTINGS massivi listings.js faylında tapılmadı.")
    return json.loads(match.group(1))


def main() -> None:
    if DB_PATH.exists():
        DB_PATH.unlink()

    listings = load_listings_from_js(LISTINGS_JS)
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    cur.executescript((BASE_DIR / "sql" / "schema.sql").read_text(encoding="utf-8"))

    users = [
        (1, "nazrin_i", "Nazrin Ismayilova", "ismayilovanezrin314@gmail.com"),
        (2, "baku_analyst", "Baku Market Analyst", "analyst@aptly.local"),
        (3, "buyer_demo", "Elvin Mammadov", "elvin.m@example.com"),
    ]
    cur.executemany(
        "INSERT INTO users (id, username, name, email) VALUES (?, ?, ?, ?)",
        users,
    )

    for idx, item in enumerate(listings, start=1):
        author_id = 1 if idx % 2 == 1 else 2
        cur.execute(
            """
            INSERT INTO listings (
                id, user_id, title, district, area_name, price, rooms, area,
                floor, building, condition_text, documents, furnished,
                source, updated, url, image, description
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                item["id"],
                author_id,
                item["title"],
                item["district"],
                item["areaName"],
                item["price"],
                item["rooms"],
                item["area"],
                item["floor"],
                item["building"],
                item["condition"],
                item["documents"],
                item["furnished"],
                item["source"],
                item["updated"],
                item["url"],
                item["image"],
                item["desc"],
            ),
        )

        cur.execute(
            "INSERT INTO comments (listing_id, user_id, comment_text) VALUES (?, ?, ?)",
            (
                item["id"],
                3,
                f"{item['areaName']} ərazisində {item['rooms']} otaqlı, {item['area']} m² sahə üçün {item['price']} AZN qiyməti maraqlıdır.",
            ),
        )
        cur.execute(
            "INSERT INTO comments (listing_id, user_id, comment_text) VALUES (?, ?, ?)",
            (
                item["id"],
                2,
                f"Sənəd statusu: {item['documents']}. Mənbə: {item['source']}.",
            ),
        )

    conn.commit()
    conn.close()
    print(f"Hazırdır: {len(listings)} elan və {len(listings) * 2} şərh {DB_PATH.name} bazasına yazıldı.")


if __name__ == "__main__":
    main()
