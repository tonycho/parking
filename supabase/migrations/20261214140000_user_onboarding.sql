-- First-time onboarding completion timestamp.

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS onboarding_completed_at timestamptz;

COMMENT ON COLUMN public.users.onboarding_completed_at IS
  'Set when the user finishes or skips in-app onboarding.';

-- Existing accounts skip onboarding; new sign-ups have NULL until they complete it.
-- Migration runs without auth.uid(); disable row trigger for this bulk backfill.
ALTER TABLE public.users DISABLE TRIGGER users_update_permissions;
UPDATE public.users
SET onboarding_completed_at = timezone('utc', now())
WHERE onboarding_completed_at IS NULL;
ALTER TABLE public.users ENABLE TRIGGER users_update_permissions;

CREATE OR REPLACE FUNCTION public.enforce_users_update_permissions()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  actor_is_admin boolean;
BEGIN
  SELECT (app_role = 'admin') INTO actor_is_admin FROM public.users WHERE id = auth.uid();

  IF actor_is_admin THEN
    RETURN NEW;
  END IF;

  IF auth.uid() IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION 'Only admins can edit other users';
  END IF;

  IF to_jsonb(NEW) - 'preferred_language' - 'onboarding_completed_at' - 'updated_at'
     IS DISTINCT FROM to_jsonb(OLD) - 'preferred_language' - 'onboarding_completed_at' - 'updated_at' THEN
    RAISE EXCEPTION 'Only admins can edit profile fields';
  END IF;

  RETURN NEW;
END;
$$;