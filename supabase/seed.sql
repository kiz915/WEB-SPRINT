-- SkillSwap starter skills catalog (no fake students).
insert into public.skills (name, category) values
  -- Programming
  ('Python', 'Programming'),
  ('JavaScript', 'Programming'),
  ('React', 'Programming'),
  ('SQL', 'Programming'),
  ('Java', 'Programming'),
  -- Design
  ('Figma', 'Design'),
  ('UI/UX Design', 'Design'),
  ('Canva', 'Design'),
  ('Video Editing', 'Design'),
  ('Graphic Design', 'Design'),
  -- Music
  ('Guitar', 'Music'),
  ('Piano', 'Music'),
  ('Vocals', 'Music'),
  ('Music Production', 'Music'),
  ('Drums', 'Music'),
  -- Languages
  ('English', 'Languages'),
  ('Tamil', 'Languages'),
  ('Hindi', 'Languages'),
  ('Japanese', 'Languages'),
  ('French', 'Languages'),
  -- Communication
  ('Public Speaking', 'Communication'),
  ('Resume Writing', 'Communication'),
  ('Interview Prep', 'Communication'),
  ('Storytelling', 'Communication'),
  ('Debate', 'Communication')
on conflict (name) do nothing;
