CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    email TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS listings (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    district TEXT NOT NULL,
    area_name TEXT NOT NULL,
    price INTEGER NOT NULL,
    rooms INTEGER NOT NULL,
    area INTEGER NOT NULL,
    floor TEXT NOT NULL,
    building TEXT NOT NULL,
    condition_text TEXT NOT NULL,
    documents TEXT NOT NULL,
    furnished TEXT NOT NULL,
    source TEXT NOT NULL,
    updated TEXT NOT NULL,
    url TEXT NOT NULL,
    image TEXT NOT NULL,
    description TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    listing_id TEXT NOT NULL,
    user_id INTEGER NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (listing_id) REFERENCES listings(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);
