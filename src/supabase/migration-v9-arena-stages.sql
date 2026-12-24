-- =====================================================
-- Scholars Arena: v9 Migration — Arena Stages
-- =====================================================
-- Adds a stage to each lesson stack so the drill page can promote
-- students through a gamified ladder. A student promotes when every
-- stack in their current stage holds a best score of 90% or better.
--
-- Safe to run more than once.
-- =====================================================

ALTER TABLE lesson_stacks
  ADD COLUMN IF NOT EXISTS stage INTEGER NOT NULL DEFAULT 1;

CREATE INDEX IF NOT EXISTS idx_lesson_stacks_stage ON lesson_stacks (stage);

-- Initial ladder for the existing stacks. A stack stays on its current
-- stage if an admin has already moved it.
UPDATE lesson_stacks
SET stage = CASE
  WHEN id IN (4, 5, 10) THEN 2
  WHEN id IN (16, 17, 19) THEN 3
  WHEN id IN (18, 20, 6) THEN 4
  WHEN id IN (7, 9, 21) THEN 5
  ELSE stage
END
WHERE stage = 1
  AND id IN (4, 5, 10, 16, 17, 19, 18, 20, 6, 7, 9, 21);
