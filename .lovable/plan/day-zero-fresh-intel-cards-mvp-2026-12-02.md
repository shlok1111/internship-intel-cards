# Day Zero – Fresh Intel Cards (MVP)

## Pages
1. **Home (/)** – one-line intro, list of cards (company + role, "Written <Month Year>", red OLD if old), newest first. Button: "Finished your SIP? Add to Senior Pulse".
2. **Card page (/card/:id)** – one Fresh Intel Card in full.
3. **Senior Pulse form (/pulse)** – pick/type company + role, then 3 questions.

## Build order (mapped to the 5 stories)
1. **Story 5 – Senior Pulse form** (first, because cards need data). Company + role, then: judged on (pick/add, up to 5), first 2 weeks tasks (short list, up to 5), prep items each marked Needed / Not needed. Empty answer = form refused, message names the question. On submit, go straight to the card showing the new answer dated today. Notice: "Don't write names, emails, roll numbers or anything confidential."
2. **Story 1 – Judged on** – top 3 items with counts, e.g. "Project delivery – 2 of 2".
3. **Story 2 – First 2 weeks** – all tasks from all answers (3+ when 2 answers), each with its date, no names anywhere.
4. **Story 3 – Used vs Not Used** – two columns, "Needed" and "Not needed", each item with its count, e.g. "Excel (1)".
5. **Story 4 – Date + OLD** – "Written <Month Year>" from the newest answer; over 12 months adds red "OLD".
6. Home list, then footer note: "Based on what past interns shared. Not a prediction of a PPO."

## Design
Mobile-first single column, white cards on soft sand background, slate text, muted teal accent. Red only for OLD. Plain English.

## Technical details
- One table `pulse_responses`: company, role, card_key (normalised company+role), judged_on text[], first_two_weeks text[], prep_needed text[], prep_not_needed text[], created_at. No identity columns. Cards are computed by grouping on card_key (counts = tallies, written date = newest created_at).
- Public read (anon select). Inserts only via a server function with zod (required fields, lengths, max items) plus a block on email/roll-number-like text. No direct anon writes.
- Seed 3 sample cards marked as sample (one older than 12 months).
- Tests, one per story "Then": top-3 counts "x of n"; first-2-weeks aggregation; needed/not-needed counts; OLD rule and "Written Month Year" label; validation refuses empty answers and names the field.
