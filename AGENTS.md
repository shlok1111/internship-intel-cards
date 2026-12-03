<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Day Zero rules
- Cards are computed from `pulse_answers` grouped by its generated `card_key` (lower(trim(company))|lower(trim(role)); `cardKey()` must match). `pulse_responses` is deprecated; no separate cards table. Why: card always matches its answers and date.
- Answers and reports are written only through validated `submitPulse` and `submitReport` server functions; clients have no table access; server functions use the admin client with explicit safe columns. Why: anonymous participation does not expose private reports or direct data access.
- Public card reads use `visible_pulse_answers`; card pages check pending privacy reports before returning any answer content. Why: review filtering happens before data reaches visitors, and clearing every blocking report restores the card.
- Card rules live in src/lib/cards.ts with tests in src/test/cards.test.ts. Why: each story's "Then" is a test.
- Card server responses strip per-answer PPO outcomes and return only aggregate counts. Why: outcomes must never be linked to individual answers in public data.
- Home company grouping operates only on visible card summaries; missing-card and home guidance share `NoCardPrompt`. Why: grouping preserves privacy filtering and the same senior-form destination everywhere.
