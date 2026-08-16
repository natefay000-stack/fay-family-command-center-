-- Health Data Table (run this in Supabase SQL Editor)
-- Stores Apple Health + Hume Body Pod data per person per day

CREATE TABLE IF NOT EXISTS health_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  -- Apple Watch activity rings
  move_calories NUMERIC DEFAULT 0,
  move_goal NUMERIC DEFAULT 600,
  exercise_minutes NUMERIC DEFAULT 0,
  exercise_goal NUMERIC DEFAULT 30,
  stand_hours NUMERIC DEFAULT 0,
  stand_goal NUMERIC DEFAULT 12,
  steps NUMERIC DEFAULT 0,
  distance_miles NUMERIC DEFAULT 0,
  -- Hume Body Pod / body composition
  weight NUMERIC,
  body_fat_pct NUMERIC,
  muscle_mass NUMERIC,
  bmi NUMERIC,
  bmr NUMERIC,
  hydration_pct NUMERIC,
  visceral_fat NUMERIC,
  bone_mass NUMERIC,
  metabolic_age NUMERIC,
  health_score NUMERIC,
  -- Timestamps
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  -- One row per person per day
  UNIQUE(user_id, date)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_health_data_user_id ON health_data(user_id);
CREATE INDEX IF NOT EXISTS idx_health_data_date ON health_data(date);
CREATE INDEX IF NOT EXISTS idx_health_data_user_date ON health_data(user_id, date);

-- RLS
ALTER TABLE health_data ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all operations on health_data" ON health_data FOR ALL USING (true) WITH CHECK (true);
GRANT ALL ON health_data TO anon, authenticated;
