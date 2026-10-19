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

## Journal app rules
- Dated journal sections (yapping, planner, mood, swot, checklist) store one row per user/section/date in `entries` (jsonb `data` + `search_text`) via `useEntry` in src/lib/journal.ts — why: one auto-save path and one table powers Past Entries + search.
- Goals, affirmations and habits are undated and live in their own tables — why: they persist across days.
- All data access is from the browser client under RLS (owner = auth.uid()) — why: no server-side privileged logic is needed.
