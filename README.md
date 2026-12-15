# ClearTableDiff

Use Node 22 and the system zip utility. Run `npm ci`, `npm run typecheck`, `npm test`, and `npm run build`. In Chrome, open chrome://extensions, enable Developer mode, choose Load unpacked and select dist/. The versioned ZIP at the repo root contains the same extension.

Open a page containing an HTML table, click the extension, and scan. Save a baseline, change the page, and scan again. Alternatively upload a UTF-8 CSV with a unique header row. For an unmodified ClearTableDiff snapshot, check the restore option to reverse spreadsheet protection. Confirm the match column each time. CSV row numbers count logical records starting with header row 1.

Matching uses trimmed, case-sensitive keys. Comparison options apply only to values. Added and removed columns are reported separately and only common columns determine changed rows. Current rows keep their page order, followed by removed rows in baseline order. The export includes all columns, including the key pair. Dates in filenames use UTC.

Saved snapshots share Chrome's local storage quota. If saving fails, download a CSV and upload it next time. For pages with similarly titled tables on the same site, use separate CSV files. Closing the popup discards unsaved work. License validation is one-time per install. No key is retained or rechecked after activation, so a later revocation will not deactivate that installation.

See [store copy and privacy disclosures](STORE_LISTING.md).
