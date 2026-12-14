-- Only admins may edit user profiles; anyone signed in may still update own preferred_language.

DROP POLICY IF EXISTS "Authenticated users can update users" ON users;

CREATE POLICY "Admins can update users"
  ON users FOR UPDATE TO authenticated
  USING (
    (SELECT app_role FROM public.users AS actor WHERE actor.id = auth.uid()) = 'admin'
  )
  WITH CHECK (
    (SELECT app_role FROM public.users AS actor WHERE actor.id = auth.uid()) = 'admin'
  );

CREATE POLICY "Users can update own preferred language"
  ON users FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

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

  IF to_jsonb(NEW) - 'preferred_language' - 'updated_at'
     IS DISTINCT FROM to_jsonb(OLD) - 'preferred_language' - 'updated_at' THEN
    RAISE EXCEPTION 'Only admins can edit profile fields';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS users_update_permissions ON public.users;

CREATE TRIGGER users_update_permissions
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_users_update_permissions();