# Day Zero – Fresh Intel Cards (MVP)

## Pages
1. **Home (/)** – short intro ("Know what your company will judge you on"), then a list of Fresh Intel Cards (company + role), newest first. Button: "Finished your SIP? Add to Senior Pulse".
2. **Card page (/card/:id)** – one Fresh Intel Card in full.
3. **Senior Pulse form (/pulse)** – 3 questions for second-years.

## Fresh Intel Card shows
- Company and role.
- **Judged on** – each item with a count (e.g. "Excel modelling · 4 interns").
- **First 2 weeks** – what interns actually did, each answer with its date.
- **Used vs Not Used** – prep items in two columns, each with "needed" / "not needed" counts.
- **Last updated** date; if older than 12 months, a red "OLD" label.
- Footer note: "Based on what past interns shared. Not a prediction of a PPO."

## Senior Pulse form (3 questions)
Company and role are picked/typed first (needed to file the answer), then:
1. What were you judged on? (pick from common options + add your own, up to 5)
2. What did you do in your first 2 weeks? (short text, max 500 chars)
3. Which prep did you need, and which not? (list of prep items, mark each Needed / Not needed, add your own)

Plain notice above the form: "Don't write names, emails, roll numbers, or anything confidential." No PPO question. Submitting creates the card if new, or updates the existing company + role card and its date.

## Design
Mobile-first single column, white cards on a soft sand background, slate text, muted teal accent. Red used only for the "OLD" label. Plain English throughout.

## Technical details
- Enable Lovable Cloud. Tables: `cards` (company, role, normalised key unique, updated_at), `pulse_responses` (card_id, judged_on text[], first_two_weeks text, prep jsonb of {item, needed}, created_at). No identity columns.
- Counts computed by aggregating responses per card; last updated = latest response date.
- Public read; inserts only through a server function with zod validation (lengths, max items) and a simple block on email/roll-number-like patterns. No anon direct writes.
- Seed 3 sample cards (one older than 12 months to show OLD), clearly marked as sample data.
- Small tests: OLD rule (>12 months) and count aggregation.
