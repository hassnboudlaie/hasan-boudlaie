# Ideas bank publishing contract
- Add a new reviewed article to the world archive first, with factual sources.
- Append one unique idea object to `ideas.json` only after editorial review. Use plain Persian, a customer scenario, actual business logic, local starting conditions, one concrete customer benefit, an existing local article and an official source.
- Run `python3 render.py` from any working directory; commit the JSON and regenerated index together. Update hero narrative/count if the number of ideas changes. Neither financial guarantees nor unsupported local transaction-data claims are allowed.
- Verify every article URL; check rendering on 320/390/1366 widths, keyboard focus, reduced-motion, form validation and no duplicate/sensitive content.
- The existing private Supabase project stores opt-in requests in `abedi_intelligence.idea_requests`; this is deliberately not published. Only read requests with an authorized owner-side session, no public status/lookup. Review new requests before any communication; do not put lead information in repository files, logs, screenshots or public reports.
