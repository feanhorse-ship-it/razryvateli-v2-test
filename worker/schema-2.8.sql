-- Repeatable migration: only creates history, preserves all existing records.
CREATE TABLE IF NOT EXISTS club_content_history (
 revision INTEGER PRIMARY KEY CHECK(revision>=1),
 saved_at INTEGER NOT NULL,
 content TEXT NOT NULL
);
INSERT OR IGNORE INTO club_content_history(revision,saved_at,content)
 SELECT revision, CAST(strftime('%s','now') AS INTEGER)*1000, content FROM club_content WHERE id=1;
CREATE TRIGGER IF NOT EXISTS club_history_insert AFTER INSERT ON club_content
BEGIN
 INSERT INTO club_content_history(revision,saved_at,content) VALUES (NEW.revision,CAST(strftime('%s','now') AS INTEGER)*1000,NEW.content);
 DELETE FROM club_content_history WHERE revision NOT IN (SELECT revision FROM club_content_history ORDER BY revision DESC LIMIT 30);
END;
CREATE TRIGGER IF NOT EXISTS club_history_update AFTER UPDATE OF revision,content ON club_content
BEGIN
 INSERT INTO club_content_history(revision,saved_at,content) VALUES (NEW.revision,CAST(strftime('%s','now') AS INTEGER)*1000,NEW.content);
 DELETE FROM club_content_history WHERE revision NOT IN (SELECT revision FROM club_content_history ORDER BY revision DESC LIMIT 30);
END;
