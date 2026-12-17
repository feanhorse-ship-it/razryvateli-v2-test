-- Additive, rerunnable after 3.3.1. The primary key also serializes competing claims.
CREATE TABLE IF NOT EXISTS fan34_presidency (
 seat INTEGER NOT NULL PRIMARY KEY CHECK(seat=1),
 member_id INTEGER NOT NULL UNIQUE REFERENCES fan331_profiles(member_id) ON DELETE CASCADE
);

CREATE VIEW IF NOT EXISTS fan34_directory AS
 SELECT p.member_id,p.nick_key,p.version,p.request_role,p.request_code,p.request_until,
        p.decision,p.blocked_until,p.reason,
        CASE WHEN c.seat=1 THEN 'president' ELSE p.badge END AS badge
 FROM fan331_profiles AS p LEFT JOIN fan34_presidency AS c ON c.member_id=p.member_id;

CREATE TRIGGER IF NOT EXISTS fan34_claim AFTER INSERT ON fan34_presidency
BEGIN
 UPDATE fan331_profiles SET badge=NULL,request_role=NULL,request_code=NULL,request_until=0,
   decision=NULL,version=version+1 WHERE member_id=NEW.member_id;
END;

-- Even a change of spelling with the same case-folded key drops the sign.
CREATE TRIGGER IF NOT EXISTS fan34_release AFTER UPDATE OF nick_key,decision,blocked_until ON fan331_profiles
WHEN NEW.decision='revoked' OR NEW.blocked_until>0 OR NEW.nick_key<>OLD.nick_key
BEGIN
 DELETE FROM fan34_presidency WHERE member_id=NEW.member_id;
END;

CREATE TRIGGER IF NOT EXISTS fan34_rename AFTER UPDATE OF alias ON fan33_members
WHEN NEW.alias<>OLD.alias
BEGIN
 DELETE FROM fan34_presidency WHERE member_id=NEW.id;
END;
