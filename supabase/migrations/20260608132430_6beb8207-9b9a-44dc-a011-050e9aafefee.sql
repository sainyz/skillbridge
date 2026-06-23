
-- 1) Restrict student_profiles SELECT to authenticated users only
DROP POLICY IF EXISTS "student profiles readable" ON public.student_profiles;
CREATE POLICY "student profiles readable to authenticated"
  ON public.student_profiles FOR SELECT
  TO authenticated
  USING (true);
REVOKE SELECT ON public.student_profiles FROM anon;

-- 2) Restrict company update on applications: only status can change
DROP POLICY IF EXISTS "company updates applications status" ON public.applications;
CREATE POLICY "company updates applications status"
  ON public.applications FOR UPDATE
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.projects p
    JOIN public.companies c ON c.id = p.company_id
    WHERE p.id = applications.project_id AND c.owner_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.projects p
    JOIN public.companies c ON c.id = p.company_id
    WHERE p.id = applications.project_id AND c.owner_id = auth.uid()
  ));

-- Trigger that prevents company-owners from changing protected fields
CREATE OR REPLACE FUNCTION public.applications_guard_company_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  -- Skip checks for admins and the student themselves
  IF public.has_role(auth.uid(), 'admin') OR auth.uid() = OLD.student_id THEN
    RETURN NEW;
  END IF;
  IF NEW.student_id IS DISTINCT FROM OLD.student_id
     OR NEW.project_id IS DISTINCT FROM OLD.project_id
     OR NEW.message IS DISTINCT FROM OLD.message
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Company owners may only update the status field';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS applications_guard_company_update ON public.applications;
CREATE TRIGGER applications_guard_company_update
  BEFORE UPDATE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.applications_guard_company_update();

-- 3) Lock down has_role so it can't be invoked directly by clients.
-- RLS policy evaluation uses the table owner's privileges, so RLS still works.
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon, authenticated;
