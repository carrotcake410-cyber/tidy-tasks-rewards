<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Data access
- App data is read/written from components through the browser Supabase client wrapped in TanStack Query hooks in `src/hooks/useSuperlimpi.ts` (RLS scopes every row to the signed-in user), so no server functions are needed for user-owned CRUD.
