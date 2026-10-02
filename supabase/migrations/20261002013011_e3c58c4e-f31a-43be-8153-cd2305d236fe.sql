CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

CREATE OR REPLACE FUNCTION private.is_team_member(_team_id UUID, _user_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE team_id = _team_id AND user_id = _user_id)
$$;
CREATE OR REPLACE FUNCTION private.is_team_admin(_team_id UUID, _user_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE team_id = _team_id AND user_id = _user_id AND role = 'administrador')
$$;
CREATE OR REPLACE FUNCTION private.is_premium(_user_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = _user_id AND plan = 'premium')
$$;
REVOKE ALL ON FUNCTION private.is_team_member(UUID, UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.is_team_admin(UUID, UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.is_premium(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.is_team_member(UUID, UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_team_admin(UUID, UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_premium(UUID) TO authenticated, service_role;

DROP POLICY "members see team roles" ON public.user_roles;
DROP POLICY "premium admins add team roles" ON public.user_roles;
DROP POLICY "premium admins update team roles" ON public.user_roles;
DROP POLICY "premium admins delete team roles" ON public.user_roles;
CREATE POLICY "members see team roles" ON public.user_roles FOR SELECT TO authenticated USING (private.is_team_member(team_id, auth.uid()));
CREATE POLICY "premium admins add team roles" ON public.user_roles FOR INSERT TO authenticated WITH CHECK (private.is_team_admin(team_id, auth.uid()) AND private.is_premium(auth.uid()));
CREATE POLICY "premium admins update team roles" ON public.user_roles FOR UPDATE TO authenticated USING (private.is_team_admin(team_id, auth.uid()) AND private.is_premium(auth.uid())) WITH CHECK (private.is_team_admin(team_id, auth.uid()) AND private.is_premium(auth.uid()));
CREATE POLICY "premium admins delete team roles" ON public.user_roles FOR DELETE TO authenticated USING (private.is_team_admin(team_id, auth.uid()) AND private.is_premium(auth.uid()));

DROP POLICY "personal or team tasks read" ON public.tasks;
DROP POLICY "personal or admin tasks create" ON public.tasks;
DROP POLICY "personal or assigned tasks update" ON public.tasks;
DROP POLICY "personal or admin tasks delete" ON public.tasks;
CREATE POLICY "personal or team tasks read" ON public.tasks FOR SELECT TO authenticated USING (auth.uid() = user_id OR (team_id IS NOT NULL AND private.is_team_member(team_id, auth.uid())));
CREATE POLICY "personal or admin tasks create" ON public.tasks FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND (team_id IS NULL OR (private.is_team_admin(team_id, auth.uid()) AND private.is_premium(auth.uid()))));
CREATE POLICY "personal or assigned tasks update" ON public.tasks FOR UPDATE TO authenticated USING (auth.uid() = user_id OR (team_id IS NOT NULL AND assignee_id = auth.uid() AND private.is_team_member(team_id, auth.uid()))) WITH CHECK (auth.uid() = user_id OR (team_id IS NOT NULL AND assignee_id = auth.uid() AND private.is_team_member(team_id, auth.uid())));
CREATE POLICY "personal or admin tasks delete" ON public.tasks FOR DELETE TO authenticated USING (auth.uid() = user_id OR (team_id IS NOT NULL AND private.is_team_admin(team_id, auth.uid()) AND private.is_premium(auth.uid())));

DROP POLICY "premium rewards create" ON public.rewards;
CREATE POLICY "premium rewards create" ON public.rewards FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND private.is_premium(auth.uid()));

DROP FUNCTION public.is_team_member(UUID, UUID);
DROP FUNCTION public.is_team_admin(UUID, UUID);
DROP FUNCTION public.is_premium(UUID);