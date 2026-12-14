-- App roles: regular volunteers vs admins (reset map, SMS alert settings).
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS app_role text NOT NULL DEFAULT 'user';

ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_app_role_check;

ALTER TABLE public.users
  ADD CONSTRAINT users_app_role_check CHECK (app_role IN ('user', 'admin'));

-- Existing accounts keep full access; new sign-ups default to user.
UPDATE public.users
SET app_role = 'admin'
WHERE app_role = 'user';

COMMENT ON COLUMN public.users.app_role IS 'user = map/vehicles/violations only; admin = reset lots + notification settings';