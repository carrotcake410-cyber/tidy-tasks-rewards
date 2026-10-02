DROP POLICY IF EXISTS "personal or team tasks read" ON public.tasks;
DROP POLICY IF EXISTS "personal or admin tasks create" ON public.tasks;
DROP POLICY IF EXISTS "personal or assigned tasks update" ON public.tasks;
DROP POLICY IF EXISTS "personal or admin tasks delete" ON public.tasks;
CREATE POLICY "own tasks" ON public.tasks FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "premium competency certificate read" ON public.certificates;
DROP POLICY IF EXISTS "premium competency certificate create" ON public.certificates;
DROP POLICY IF EXISTS "premium competency certificate update" ON public.certificates;
DROP POLICY IF EXISTS "premium competency certificate delete" ON public.certificates;
CREATE POLICY "premium certificate" ON public.certificates FOR ALL TO authenticated USING (auth.uid() = user_id AND private.is_premium(auth.uid())) WITH CHECK (auth.uid() = user_id AND private.is_premium(auth.uid()));

ALTER TABLE public.tasks DROP COLUMN team_id, DROP COLUMN assignee_id, DROP COLUMN due_at, DROP COLUMN status;
ALTER TABLE public.certificates DROP COLUMN practical_hours, DROP COLUMN competencies;
ALTER TABLE public.budgets DROP COLUMN supply_cost;

DROP TABLE public.user_roles;
DROP TABLE public.teams;
DROP FUNCTION private.bootstrap_team_owner();
DROP FUNCTION private.is_team_member(UUID, UUID);
DROP FUNCTION private.is_team_admin(UUID, UUID);
DROP TYPE public.team_role;
DROP TYPE public.task_status;