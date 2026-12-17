CREATE TABLE IF NOT EXISTS club_content (
 id INTEGER PRIMARY KEY CHECK(id=1),
 revision INTEGER NOT NULL CHECK(revision>=1),
 content TEXT NOT NULL
);
