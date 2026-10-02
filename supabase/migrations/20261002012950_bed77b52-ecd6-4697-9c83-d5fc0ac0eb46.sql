CREATE TYPE public.team_role AS ENUM ('administrador', 'ejecutor');
CREATE TYPE public.task_status AS ENUM ('pendiente', 'en_proceso', 'completada', 'aprobada');

CREATE TABLE public.teams (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.teams TO authenticated;
GRANT ALL ON public.teams TO service_role;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
CREATE POLICY "team owner access" ON public.teams FOR ALL TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE TRIGGER teams_updated BEFORE UPDATE ON public.teams FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  role public.team_role NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (team_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_team_member(_team_id UUID, _user_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE team_id = _team_id AND user_id = _user_id)
$$;
CREATE OR REPLACE FUNCTION public.is_team_admin(_team_id UUID, _user_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE team_id = _team_id AND user_id = _user_id AND role = 'administrador')
$$;
CREATE OR REPLACE FUNCTION public.is_premium(_user_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = _user_id AND plan = 'premium')
$$;
REVOKE ALL ON FUNCTION public.is_team_member(UUID, UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_team_admin(UUID, UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_premium(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_team_member(UUID, UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_team_admin(UUID, UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_premium(UUID) TO authenticated, service_role;

CREATE POLICY "members see team roles" ON public.user_roles FOR SELECT TO authenticated USING (public.is_team_member(team_id, auth.uid()));
CREATE POLICY "premium admins add team roles" ON public.user_roles FOR INSERT TO authenticated WITH CHECK (public.is_team_admin(team_id, auth.uid()) AND public.is_premium(auth.uid()));
CREATE POLICY "premium admins update team roles" ON public.user_roles FOR UPDATE TO authenticated USING (public.is_team_admin(team_id, auth.uid()) AND public.is_premium(auth.uid())) WITH CHECK (public.is_team_admin(team_id, auth.uid()) AND public.is_premium(auth.uid()));
CREATE POLICY "premium admins delete team roles" ON public.user_roles FOR DELETE TO authenticated USING (public.is_team_admin(team_id, auth.uid()) AND public.is_premium(auth.uid()));

ALTER TABLE public.tasks
  ADD COLUMN team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE,
  ADD COLUMN assignee_id UUID,
  ADD COLUMN due_at TIMESTAMPTZ,
  ADD COLUMN status public.task_status NOT NULL DEFAULT 'pendiente';

DROP POLICY "own tasks" ON public.tasks;
CREATE POLICY "personal or team tasks read" ON public.tasks FOR SELECT TO authenticated
USING (auth.uid() = user_id OR (team_id IS NOT NULL AND public.is_team_member(team_id, auth.uid())));
CREATE POLICY "personal or admin tasks create" ON public.tasks FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id AND (team_id IS NULL OR (public.is_team_admin(team_id, auth.uid()) AND public.is_premium(auth.uid()))));
CREATE POLICY "personal or assigned tasks update" ON public.tasks FOR UPDATE TO authenticated
USING (auth.uid() = user_id OR (team_id IS NOT NULL AND assignee_id = auth.uid() AND public.is_team_member(team_id, auth.uid())))
WITH CHECK (auth.uid() = user_id OR (team_id IS NOT NULL AND assignee_id = auth.uid() AND public.is_team_member(team_id, auth.uid())));
CREATE POLICY "personal or admin tasks delete" ON public.tasks FOR DELETE TO authenticated
USING (auth.uid() = user_id OR (team_id IS NOT NULL AND public.is_team_admin(team_id, auth.uid()) AND public.is_premium(auth.uid())));

ALTER TABLE public.certificates
  ADD COLUMN practical_hours NUMERIC NOT NULL DEFAULT 0,
  ADD COLUMN competencies TEXT[] NOT NULL DEFAULT '{}';

DROP POLICY "own rewards create" ON public.rewards;
CREATE POLICY "premium rewards create" ON public.rewards FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id AND public.is_premium(auth.uid()));