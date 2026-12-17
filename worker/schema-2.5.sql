-- Additive migration. Existing club_content and its rows are untouched.
CREATE TABLE IF NOT EXISTS match_player_stats (
 match_id INTEGER NOT NULL, player_id INTEGER NOT NULL,
 player_name TEXT NOT NULL, match_label TEXT NOT NULL,
 goals INTEGER NOT NULL CHECK(goals BETWEEN 0 AND 99),
 assists INTEGER NOT NULL CHECK(assists BETWEEN 0 AND 99),
 yellow INTEGER NOT NULL CHECK(yellow BETWEEN 0 AND 2),
 red INTEGER NOT NULL CHECK(red BETWEEN 0 AND 1),
 revision INTEGER NOT NULL DEFAULT 1,
 PRIMARY KEY(match_id,player_id)
);
CREATE TABLE IF NOT EXISTS club_polls (
 id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('match','golden')),
 label TEXT NOT NULL, subject TEXT NOT NULL, candidates TEXT NOT NULL,
 opened_at INTEGER NOT NULL, ends_at INTEGER NOT NULL, closed_at INTEGER,
 UNIQUE(kind,subject)
);
CREATE TABLE IF NOT EXISTS club_votes (
 poll_id TEXT NOT NULL REFERENCES club_polls(id), voter TEXT NOT NULL,
 candidate_id INTEGER NOT NULL, PRIMARY KEY(poll_id,voter)
);
CREATE INDEX IF NOT EXISTS club_votes_count ON club_votes(poll_id,candidate_id);
