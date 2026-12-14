-- Table Editor / SQL editor / migrations run without auth.uid(); do not block those updates.
-- App clients (authenticated JWT) still enforced below.

CREATE OR REPLACE FUNCTION public.enforce_users_update_permissions()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  actor_is_admin boolean;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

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