# Sunrise Assessment App

Digital version of the "Bewertungsformular Assessment KV/IT/FKD" paper form,
for evaluators to fill out on iPad during Sunrise apprenticeship assessment
days.

## How data storage works

There is no backend. Every finished assessment is saved directly in the
browser's local storage (IndexedDB) on whichever device fills it out —
nothing is sent anywhere. Records are automatically deleted **30 hours**
after they're saved (checked on load and every 5 minutes while the app is
open). Because a candidate's family-situation answers are sensitive and the
candidates are often minors, this was a deliberate choice: no server ever
holds that data, only the evaluator's own iPad, and only briefly.

That also means:
- Data lives in one specific browser, on one specific device. If the app is
  opened in a different browser, in Private Browsing, or the site data gets
  cleared, that data is gone.
- **Export before the day is over.** The overview screen lists every saved
  assessment with a live "expires in ..." countdown and export buttons —
  don't rely on the 30h window as your only copy.

## Exporting

- Per-candidate **Export** button → downloads a single JSON file with every
  field, including the two handwritten ink drawings (performance curve +
  remarks) as embedded PNGs.
- **Alle als JSON** → one JSON file with every currently saved assessment
  (same full detail, useful as a full backup before the 30h wipe).
- **Alle als CSV** → one spreadsheet-friendly CSV row per candidate, all
  rating/text fields included. The two ink drawings aren't representable in
  a CSV cell, so those two columns are just "ja"/"nein" (has a drawing or
  not) — use the JSON export to get the actual drawings.

## Local setup

```
npm install
npm run dev
```

No environment variables or accounts needed.

## Deploy (Vercel)

```
npm install -g vercel   # if you don't have it
vercel --prod
```

That's it — it's a static site, no env vars to configure. Open the resulting
URL on the iPad in Safari. Optionally use Safari's "Add to Home Screen" for
an app-like icon — no App Store involved.

## Notes / known limitations (MVP scope)

- No review/comparison dashboard beyond the simple overview list — good
  enough for "what did I save today, and did I export it."
- No auth/login — anyone with physical access to the device (or its URL, if
  they know it) can use it. There's no sensitive data at rest beyond the
  30h window, and no server-side data to protect, so this was judged an
  acceptable trade for a single-day, single-device tool.
- No draft auto-save mid-form — if the tab closes mid-assessment, that one
  in-progress candidate's answers are lost (already-submitted assessments
  are safe in IndexedDB regardless).
