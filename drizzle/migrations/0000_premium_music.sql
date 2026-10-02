CREATE TABLE public.music_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  service text not null check (service in ('spotify','youtube')),
  url text not null,
  title text not null default '',
  created_at timestamptz not null default now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.music_links TO authenticated;
GRANT ALL ON public.music_links TO service_role;
ALTER TABLE public.music_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY "premium music links" ON public.music_links FOR ALL TO authenticated
USING (auth.uid() = user_id AND private.is_premium(auth.uid()))
WITH CHECK (auth.uid() = user_id AND private.is_premium(auth.uid()));

CREATE POLICY "premium music read" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'musica' AND (storage.foldername(name))[1] = auth.uid()::text AND private.is_premium(auth.uid()));
CREATE POLICY "premium music upload" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'musica' AND (storage.foldername(name))[1] = auth.uid()::text AND private.is_premium(auth.uid()));
CREATE POLICY "premium music delete" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'musica' AND (storage.foldername(name))[1] = auth.uid()::text AND private.is_premium(auth.uid()));