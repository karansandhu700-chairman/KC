-- KC agent while KC is closed: the jobs a signed-in person asked to repeat, and what came out. The words (goal, notes, result)
-- are locked with the server's own secret, so a copy of these tables says nothing. Results are deleted after 14 days.
CREATE TABLE IF NOT EXISTS agent_jobs (user_id TEXT NOT NULL, id TEXT NOT NULL, email TEXT NOT NULL, body TEXT NOT NULL, tz TEXT, every INTEGER NOT NULL, next_at INTEGER NOT NULL, wait_until INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, PRIMARY KEY (user_id, id));
CREATE INDEX IF NOT EXISTS agent_jobs_next ON agent_jobs(next_at);
CREATE TABLE IF NOT EXISTS agent_results (user_id TEXT NOT NULL, job TEXT NOT NULL, at INTEGER NOT NULL, ok INTEGER NOT NULL, body TEXT NOT NULL, PRIMARY KEY (user_id, job, at));
