-- Additive, repeatable migration; no changes to content, polls or votes.
CREATE TABLE IF NOT EXISTS club_media (
 id TEXT PRIMARY KEY,
 data BLOB NOT NULL CHECK(length(data) BETWEEN 1 AND 524288),
 width INTEGER NOT NULL CHECK(width BETWEEN 1 AND 1600),
 height INTEGER NOT NULL CHECK(height BETWEEN 1 AND 1600),
 created_at INTEGER NOT NULL
);
