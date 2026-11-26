-- Table of the leaderboard. Run this once in the SQL Editor of Neon.
-- The CHECK rules repeat the validation of the API: even if a bad value
-- got through the code, the database would refuse it.
CREATE TABLE IF NOT EXISTS scores (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(12) NOT NULL,
  stars      SMALLINT    NOT NULL CHECK (stars BETWEEN 1 AND 3),
  level      SMALLINT    NOT NULL CHECK (level BETWEEN 1 AND 3),
  moves      INTEGER     NOT NULL CHECK (moves BETWEEN 1 AND 500),
  score      SMALLINT    NOT NULL CHECK (score BETWEEN 1 AND 9),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Makes the "best scores first" query fast.
CREATE INDEX IF NOT EXISTS scores_ranking ON scores (score DESC, moves ASC);