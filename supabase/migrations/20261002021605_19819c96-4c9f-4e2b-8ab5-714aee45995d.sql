ALTER TABLE public.tasks ADD COLUMN reminder_at TIMESTAMPTZ;

DROP POLICY "own spaces" ON public.spaces;
CREATE POLICY "own spaces read" ON public.spaces FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "free home or premium spaces create" ON public.spaces FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND (type = 'hogar' OR private.is_premium(auth.uid())));
CREATE POLICY "free home or premium spaces update" ON public.spaces FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id AND (type = 'hogar' OR private.is_premium(auth.uid())));
CREATE POLICY "own spaces delete" ON public.spaces FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY "own redemptions" ON public.redemptions;
CREATE POLICY "premium redemptions" ON public.redemptions FOR ALL TO authenticated USING (auth.uid() = user_id AND private.is_premium(auth.uid())) WITH CHECK (auth.uid() = user_id AND private.is_premium(auth.uid()));