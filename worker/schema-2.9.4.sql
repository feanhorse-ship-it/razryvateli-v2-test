-- Additive, repeatable migration; no published rows are changed.
CREATE TABLE IF NOT EXISTS club_poll_access (
 poll_id TEXT PRIMARY KEY REFERENCES club_polls(id), hashes TEXT NOT NULL CHECK(json_valid(hashes))
);
CREATE TRIGGER IF NOT EXISTS rc294_content_insert BEFORE INSERT ON club_content
BEGIN
 SELECT RAISE(ABORT,'RC294_LINKED_MATCH') WHERE EXISTS (
 SELECT 1 FROM match_player_stats s WHERE NOT EXISTS (SELECT 1 FROM json_each(NEW.content,'$.matches') m WHERE json_extract(m.value,'$.id')=s.match_id AND json_extract(m.value,'$.played')=1)
 OR NOT EXISTS (SELECT 1 FROM json_each(NEW.content,'$.players') p WHERE json_extract(p.value,'$.id')=s.player_id));
 SELECT RAISE(ABORT,'RC294_LINKED_MATCH') WHERE EXISTS (SELECT 1 FROM club_polls p WHERE p.kind='match' AND NOT EXISTS (SELECT 1 FROM json_each(NEW.content,'$.matches') m WHERE CAST(json_extract(m.value,'$.id') AS TEXT)=p.subject AND json_extract(m.value,'$.played')=1));
 SELECT RAISE(ABORT,'RC294_SCORE') WHERE EXISTS (SELECT 1 FROM json_each(NEW.content,'$.matches') m JOIN match_player_stats s ON s.match_id=json_extract(m.value,'$.id') GROUP BY s.match_id HAVING SUM(s.goals)>CAST(substr(json_extract(m.value,'$.score'),1,instr(json_extract(m.value,'$.score'),':')-1) AS INTEGER) OR SUM(s.assists)>CAST(substr(json_extract(m.value,'$.score'),1,instr(json_extract(m.value,'$.score'),':')-1) AS INTEGER));
END;
CREATE TRIGGER IF NOT EXISTS rc294_content_update BEFORE UPDATE ON club_content WHEN json_extract(NEW.content,'$.matches') IS NOT json_extract(OLD.content,'$.matches') OR json_extract(NEW.content,'$.players') IS NOT json_extract(OLD.content,'$.players')
BEGIN
 SELECT RAISE(ABORT,'RC294_LINKED_MATCH') WHERE EXISTS (
 SELECT 1 FROM match_player_stats s WHERE NOT EXISTS (SELECT 1 FROM json_each(NEW.content,'$.matches') m WHERE json_extract(m.value,'$.id')=s.match_id AND json_extract(m.value,'$.played')=1)
 OR NOT EXISTS (SELECT 1 FROM json_each(NEW.content,'$.players') p WHERE json_extract(p.value,'$.id')=s.player_id));
 SELECT RAISE(ABORT,'RC294_LINKED_MATCH') WHERE EXISTS (SELECT 1 FROM club_polls p WHERE p.kind='match' AND NOT EXISTS (SELECT 1 FROM json_each(NEW.content,'$.matches') m WHERE CAST(json_extract(m.value,'$.id') AS TEXT)=p.subject AND json_extract(m.value,'$.played')=1));
 SELECT RAISE(ABORT,'RC294_SCORE') WHERE EXISTS (SELECT 1 FROM json_each(NEW.content,'$.matches') m JOIN match_player_stats s ON s.match_id=json_extract(m.value,'$.id') GROUP BY s.match_id HAVING SUM(s.goals)>CAST(substr(json_extract(m.value,'$.score'),1,instr(json_extract(m.value,'$.score'),':')-1) AS INTEGER) OR SUM(s.assists)>CAST(substr(json_extract(m.value,'$.score'),1,instr(json_extract(m.value,'$.score'),':')-1) AS INTEGER));
END;
CREATE TRIGGER IF NOT EXISTS rc294_stat_insert BEFORE INSERT ON match_player_stats WHEN EXISTS(SELECT 1 FROM club_content WHERE id=1)
BEGIN
 SELECT RAISE(ABORT,'RC294_LINKED_MATCH') WHERE NOT EXISTS (SELECT 1 FROM club_content c,json_each(c.content,'$.matches') m WHERE json_extract(m.value,'$.id')=NEW.match_id AND json_extract(m.value,'$.played')=1) OR NOT EXISTS (SELECT 1 FROM club_content c,json_each(c.content,'$.players') p WHERE json_extract(p.value,'$.id')=NEW.player_id);
 SELECT RAISE(ABORT,'RC294_SCORE') WHERE EXISTS(SELECT 1 FROM club_content c,json_each(c.content,'$.matches') m WHERE json_extract(m.value,'$.id')=NEW.match_id AND (NEW.goals+COALESCE((SELECT SUM(goals) FROM match_player_stats WHERE match_id=NEW.match_id AND player_id<>NEW.player_id),0)>CAST(substr(json_extract(m.value,'$.score'),1,instr(json_extract(m.value,'$.score'),':')-1) AS INTEGER) OR NEW.assists+COALESCE((SELECT SUM(assists) FROM match_player_stats WHERE match_id=NEW.match_id AND player_id<>NEW.player_id),0)>CAST(substr(json_extract(m.value,'$.score'),1,instr(json_extract(m.value,'$.score'),':')-1) AS INTEGER)));
END;
CREATE TRIGGER IF NOT EXISTS rc294_stat_update BEFORE UPDATE ON match_player_stats WHEN EXISTS(SELECT 1 FROM club_content WHERE id=1)
BEGIN
 SELECT RAISE(ABORT,'RC294_LINKED_MATCH') WHERE NOT EXISTS (SELECT 1 FROM club_content c,json_each(c.content,'$.matches') m WHERE json_extract(m.value,'$.id')=NEW.match_id AND json_extract(m.value,'$.played')=1) OR NOT EXISTS (SELECT 1 FROM club_content c,json_each(c.content,'$.players') p WHERE json_extract(p.value,'$.id')=NEW.player_id);
 SELECT RAISE(ABORT,'RC294_SCORE') WHERE EXISTS(SELECT 1 FROM club_content c,json_each(c.content,'$.matches') m WHERE json_extract(m.value,'$.id')=NEW.match_id AND (NEW.goals+COALESCE((SELECT SUM(goals) FROM match_player_stats WHERE match_id=NEW.match_id AND player_id<>NEW.player_id),0)>CAST(substr(json_extract(m.value,'$.score'),1,instr(json_extract(m.value,'$.score'),':')-1) AS INTEGER) OR NEW.assists+COALESCE((SELECT SUM(assists) FROM match_player_stats WHERE match_id=NEW.match_id AND player_id<>NEW.player_id),0)>CAST(substr(json_extract(m.value,'$.score'),1,instr(json_extract(m.value,'$.score'),':')-1) AS INTEGER)));
END;
CREATE TRIGGER IF NOT EXISTS rc294_poll_insert BEFORE INSERT ON club_polls WHEN NEW.kind='match' AND EXISTS(SELECT 1 FROM club_content WHERE id=1)
BEGIN
 SELECT RAISE(ABORT,'RC294_LINKED_MATCH') WHERE NOT EXISTS (SELECT 1 FROM club_content c,json_each(c.content,'$.matches') m WHERE CAST(json_extract(m.value,'$.id') AS TEXT)=NEW.subject AND json_extract(m.value,'$.played')=1);
END;
CREATE TRIGGER IF NOT EXISTS rc294_media_insert BEFORE INSERT ON club_content
BEGIN
 SELECT RAISE(ABORT,'RC294_MEDIA') WHERE EXISTS (SELECT 1 FROM (SELECT json_extract(value,'$.cover') AS path FROM json_each(NEW.content,'$.news') UNION ALL SELECT json_extract(value,'$.photo') FROM json_each(NEW.content,'$.players') UNION ALL SELECT json_extract(value,'$.poster') FROM json_each(NEW.content,'$.matches')) r WHERE r.path LIKE '/api/media/%' AND NOT EXISTS (SELECT 1 FROM club_media m WHERE r.path='/api/media/'||m.id||'.jpg'));
END;
CREATE TRIGGER IF NOT EXISTS rc294_media_update BEFORE UPDATE ON club_content
BEGIN
 SELECT RAISE(ABORT,'RC294_MEDIA') WHERE EXISTS (SELECT 1 FROM (SELECT json_extract(value,'$.cover') AS path FROM json_each(NEW.content,'$.news') UNION ALL SELECT json_extract(value,'$.photo') FROM json_each(NEW.content,'$.players') UNION ALL SELECT json_extract(value,'$.poster') FROM json_each(NEW.content,'$.matches')) r WHERE r.path LIKE '/api/media/%' AND NOT EXISTS (SELECT 1 FROM club_media m WHERE r.path='/api/media/'||m.id||'.jpg'));
END;
