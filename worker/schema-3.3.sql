-- Additive, repeatable migration for the supporters' prediction league.
-- No data from the editorial accounts or the honours list is imported.
CREATE TABLE IF NOT EXISTS fan33_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  alias TEXT NOT NULL,
  login_hash TEXT NOT NULL UNIQUE,
  session_hash TEXT UNIQUE,
  expires INTEGER NOT NULL,
  listed INTEGER NOT NULL DEFAULT 0 CHECK(listed IN (0,1))
);
CREATE TABLE IF NOT EXISTS fan33_picks (
  member_id INTEGER NOT NULL REFERENCES fan33_members(id) ON DELETE CASCADE,
  match_id INTEGER NOT NULL,
  club INTEGER NOT NULL CHECK(club BETWEEN 0 AND 99),
  rival INTEGER NOT NULL CHECK(rival BETWEEN 0 AND 99),
  version INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (member_id,match_id)
);
CREATE INDEX IF NOT EXISTS fan33_match ON fan33_picks(match_id);
CREATE TABLE IF NOT EXISTS fan33_limits (
  bucket INTEGER NOT NULL, subject TEXT NOT NULL, attempts INTEGER NOT NULL,
  PRIMARY KEY (bucket,subject)
);

-- Scores are derived, never incremented. Correcting a result recalculates both views.
CREATE VIEW IF NOT EXISTS fan33_points AS
WITH results AS MATERIALIZED (
  SELECT json_extract(m.value,'$.id') AS mid,
    CAST(substr(m.value ->> '$.score',1,instr(m.value ->> '$.score',':')-1) AS INTEGER) AS a,
    CAST(substr(m.value ->> '$.score',instr(m.value ->> '$.score',':')+1) AS INTEGER) AS b
  FROM club_content c, json_each(c.content,'$.matches') m
  WHERE c.id=1 AND json_extract(m.value,'$.played')=1
)
SELECT p.member_id,p.match_id,p.club,p.rival,p.version,
  CASE WHEN r.mid IS NULL THEN NULL
       WHEN p.club=r.a AND p.rival=r.b THEN 3
       WHEN (p.club>p.rival AND r.a>r.b) OR (p.club<p.rival AND r.a<r.b)
         OR (p.club=p.rival AND r.a=r.b) THEN 1 ELSE 0 END AS points
FROM fan33_picks p LEFT JOIN results r ON r.mid=p.match_id;

-- If a fixture is actually removed, its ID may be reused. Archiving preserves picks.
CREATE TRIGGER IF NOT EXISTS fan33_removed_fixture AFTER UPDATE OF content ON club_content
WHEN json_extract(OLD.content,'$.matches') IS NOT json_extract(NEW.content,'$.matches')
BEGIN
  DELETE FROM fan33_picks WHERE match_id NOT IN
    (SELECT json_extract(m.value,'$.id') FROM json_each(NEW.content,'$.matches') m);
END;
