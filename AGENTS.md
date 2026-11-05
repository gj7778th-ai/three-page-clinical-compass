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
- Presentation sheets live as JSON in src/data/<system>/NNN.json; the full catalogue (src/data/catalogue.json) is grouped into book chapters in src/lib/chapters.ts — why: content is generated in batches and the home page shows unbuilt items as placeholders. Textbook-sourced topics use s="@<Chapter name>" plus src=<book> so they join a chapter directly.
