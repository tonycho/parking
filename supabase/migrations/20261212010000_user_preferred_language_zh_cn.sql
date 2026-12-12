-- Allow Simplified Chinese in users.preferred_language
ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_preferred_language_check;

ALTER TABLE public.users
  ADD CONSTRAINT users_preferred_language_check
  CHECK (preferred_language IN ('en', 'zh-CN', 'zh-TW'));