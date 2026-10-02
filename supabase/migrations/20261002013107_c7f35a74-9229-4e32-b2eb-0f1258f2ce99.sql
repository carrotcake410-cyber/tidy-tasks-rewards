CREATE OR REPLACE FUNCTION private.bootstrap_team_owner()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.user_roles (team_id, user_id, role, display_name)
  SELECT NEW.id, NEW.owner_id, 'administrador', COALESCE(NULLIF(p.full_name, ''), 'Administrador')
  FROM public.profiles p WHERE p.id = NEW.owner_id;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION private.bootstrap_team_owner() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.bootstrap_team_owner() TO service_role;
CREATE TRIGGER bootstrap_team_owner AFTER INSERT ON public.teams FOR EACH ROW EXECUTE FUNCTION private.bootstrap_team_owner();

DROP POLICY "team owner access" ON public.teams;
CREATE POLICY "premium owners create teams" ON public.teams FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id AND private.is_premium(auth.uid()));
CREATE POLICY "members see teams" ON public.teams FOR SELECT TO authenticated USING (auth.uid() = owner_id OR private.is_team_member(id, auth.uid()));
CREATE POLICY "owners update teams" ON public.teams FOR UPDATE TO authenticated USING (auth.uid() = owner_id AND private.is_premium(auth.uid())) WITH CHECK (auth.uid() = owner_id AND private.is_premium(auth.uid()));
CREATE POLICY "owners delete teams" ON public.teams FOR DELETE TO authenticated USING (auth.uid() = owner_id AND private.is_premium(auth.uid()));

ALTER TABLE public.budgets ADD COLUMN supply_cost NUMERIC NOT NULL DEFAULT 0;

DROP POLICY "premium certificate" ON public.certificates;
CREATE POLICY "premium competency certificate read" ON public.certificates FOR SELECT TO authenticated USING (auth.uid() = user_id AND private.is_premium(auth.uid()));
CREATE POLICY "premium competency certificate create" ON public.certificates FOR INSERT TO authenticated WITH CHECK (
  auth.uid() = user_id AND private.is_premium(auth.uid())
  AND (SELECT count(*) FROM public.course_progress cp WHERE cp.user_id = auth.uid() AND cp.completed AND cp.module_number BETWEEN 1 AND 5) = 5
  AND (SELECT COALESCE(sum(t.actual_minutes), 0) FROM public.tasks t WHERE t.user_id = auth.uid() AND t.completed) >= 300
  AND practical_hours >= 5
);
CREATE POLICY "premium competency certificate update" ON public.certificates FOR UPDATE TO authenticated USING (auth.uid() = user_id AND private.is_premium(auth.uid())) WITH CHECK (
  auth.uid() = user_id AND private.is_premium(auth.uid())
  AND (SELECT count(*) FROM public.course_progress cp WHERE cp.user_id = auth.uid() AND cp.completed AND cp.module_number BETWEEN 1 AND 5) = 5
  AND (SELECT COALESCE(sum(t.actual_minutes), 0) FROM public.tasks t WHERE t.user_id = auth.uid() AND t.completed) >= 300
  AND practical_hours >= 5
);
CREATE POLICY "premium competency certificate delete" ON public.certificates FOR DELETE TO authenticated USING (auth.uid() = user_id AND private.is_premium(auth.uid()));