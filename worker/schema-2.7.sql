-- Additive migration. Never deletes existing content, photos or votes.
CREATE TABLE IF NOT EXISTS club_staff (
 login TEXT PRIMARY KEY, name TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('president','admin','press','coach','statistician','moderator')),
 digest TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)), generation INTEGER NOT NULL DEFAULT 1
);
CREATE UNIQUE INDEX IF NOT EXISTS club_one_president ON club_staff(role) WHERE role='president';
CREATE TABLE IF NOT EXISTS club_sessions (digest TEXT PRIMARY KEY, login TEXT NOT NULL REFERENCES club_staff(login), generation INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS club_session_expiry ON club_sessions(expires);
CREATE TABLE IF NOT EXISTS club_login_limits (bucket INTEGER NOT NULL, subject TEXT NOT NULL, attempts INTEGER NOT NULL, PRIMARY KEY(bucket,subject));
CREATE TABLE IF NOT EXISTS club_staff_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, actor TEXT NOT NULL, action TEXT NOT NULL);
