-- Additive, repeatable. Existing staff, sessions, content and votes are retained.
CREATE TABLE IF NOT EXISTS club_staff_mfa (
 login TEXT PRIMARY KEY REFERENCES club_staff(login),
 sealed TEXT NOT NULL,
 last_step INTEGER NOT NULL
);
CREATE TRIGGER IF NOT EXISTS club_mfa_enabled AFTER INSERT ON club_staff_mfa
BEGIN
 UPDATE club_staff SET generation=generation+1 WHERE login=NEW.login;
END;
CREATE TRIGGER IF NOT EXISTS club_mfa_disabled AFTER DELETE ON club_staff_mfa
BEGIN
 UPDATE club_staff SET generation=generation+1 WHERE login=OLD.login;
END;
CREATE TABLE IF NOT EXISTS club_vote_limits (
 bucket INTEGER NOT NULL, subject TEXT NOT NULL, attempts INTEGER NOT NULL,
 PRIMARY KEY(bucket,subject)
);
