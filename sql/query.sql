-- 1. SQL Viewer üçün username və name sütunları
SELECT username, name
FROM users
ORDER BY id;

-- 2. Bütün elanlar və onlara uyğun şərhlər
SELECT
    l.id AS listing_id,
    l.title,
    l.district,
    l.price,
    u.username,
    u.name,
    c.comment_text
FROM listings l
JOIN users u ON l.user_id = u.id
LEFT JOIN comments c ON l.id = c.listing_id
ORDER BY l.id, c.id;
