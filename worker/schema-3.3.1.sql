-- Install after schema-3.3.sql. Older names may repeat with different card numbers.
CREATE TABLE IF NOT EXISTS fan331_profiles (
 member_id INTEGER PRIMARY KEY REFERENCES fan33_members(id) ON DELETE CASCADE,
 nick_key TEXT NOT NULL,
 version INTEGER NOT NULL DEFAULT 1,
 badge TEXT CHECK(badge IN ('player','staff')),
 request_role TEXT CHECK(request_role IN ('player','staff')),
 request_code TEXT,
 request_until INTEGER NOT NULL DEFAULT 0,
 decision TEXT CHECK(decision IN ('rejected','revoked')),
 blocked_until INTEGER NOT NULL DEFAULT 0,
 reason TEXT,
 CHECK((request_role IS NULL)=(request_code IS NULL)),
 CHECK(badge IS NULL OR request_role IS NULL)
);
CREATE INDEX IF NOT EXISTS fan331_names ON fan331_profiles(nick_key);
CREATE INDEX IF NOT EXISTS fan331_pending ON fan331_profiles(request_until);
CREATE INDEX IF NOT EXISTS fan331_suspended ON fan331_profiles(blocked_until);

-- SQLite lower() is ASCII-only. Version 3.3 offered exactly these eight labels.
INSERT OR IGNORE INTO fan331_profiles(member_id,nick_key)
 SELECT id,CASE alias
   WHEN 'Петроградец' THEN 'петроградец'
   WHEN 'Синий лис' THEN 'синий лис'
   WHEN 'Золотой мост' THEN 'золотой мост'
   WHEN 'Белая ночь' THEN 'белая ночь'
   WHEN 'Кричалкин' THEN 'кричалкин'
   WHEN 'Двенадцатый' THEN 'двенадцатый'
   WHEN 'Форвард с Невы' THEN 'форвард с невы'
   WHEN 'Тренер с трибуны' THEN 'тренер с трибуны'
   ELSE lower(alias) END FROM fan33_members;

-- One atomic write ends every existing fan session and hides the member.
CREATE TRIGGER IF NOT EXISTS fan331_suspend AFTER UPDATE OF blocked_until ON fan331_profiles
WHEN NEW.blocked_until>0
BEGIN
 UPDATE fan33_members SET session_hash=NULL,expires=0,listed=0 WHERE id=NEW.member_id;
END;
