DROP POLICY "own budgets" ON public.budgets;
CREATE POLICY "premium budgets" ON public.budgets FOR ALL TO authenticated
USING (auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.plan = 'premium'))
WITH CHECK (auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.plan = 'premium'));

DROP POLICY "own income entries" ON public.income_entries;
CREATE POLICY "premium income entries" ON public.income_entries FOR ALL TO authenticated
USING (auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.plan = 'premium'))
WITH CHECK (auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.plan = 'premium'));

DROP POLICY "own certificate" ON public.certificates;
CREATE POLICY "premium certificate" ON public.certificates FOR ALL TO authenticated
USING (auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.plan = 'premium'))
WITH CHECK (auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.plan = 'premium'));

DROP POLICY "own progress" ON public.course_progress;
CREATE POLICY "own entitled progress" ON public.course_progress FOR ALL TO authenticated
USING (auth.uid() = user_id AND (module_number <= 2 OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.plan = 'premium')))
WITH CHECK (auth.uid() = user_id AND module_number BETWEEN 1 AND 5 AND (module_number <= 2 OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.plan = 'premium')));

DROP POLICY "own rewards" ON public.rewards;
CREATE POLICY "own rewards read" ON public.rewards FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own rewards create" ON public.rewards FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "premium rewards update" ON public.rewards FOR UPDATE TO authenticated
USING (auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.plan = 'premium'))
WITH CHECK (auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.plan = 'premium'));
CREATE POLICY "premium rewards delete" ON public.rewards FOR DELETE TO authenticated
USING (auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.plan = 'premium'));