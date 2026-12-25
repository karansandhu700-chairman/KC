-- Repeated jobs: how often a run was started without finishing, and when the person last opened KC.
-- Run before the new worker is published (the publish workflow does it in this order).
ALTER TABLE agent_jobs ADD COLUMN tries INTEGER NOT NULL DEFAULT 0;
ALTER TABLE agent_jobs ADD COLUMN seen_at INTEGER NOT NULL DEFAULT 0;
