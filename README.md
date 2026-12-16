# ClearTableDiff

Use Node 22 and the system zip utility. Run `npm ci`, `npm run typecheck`, `npm test`, and `npm run build`. In Chrome, open chrome://extensions, enable Developer mode, choose Load unpacked and select dist/. The versioned ZIP at the repo root contains the same extension.

For Firefox AMO, use Node 22 and the system zip utility. From the source archive root run `npm ci && npm run build:firefox`. This creates the extension in `output/firefox/` and two versioned ZIPs at the repository root. Submit `cleartablediff-firefox-0.1.0.zip` as the extension and `cleartablediff-firefox-0.1.0-source.zip` as reviewer source. To test temporarily, load the Firefox manifest through `about:debugging`.

Open a page containing an HTML table, click the extension, and scan. Save a baseline, change the page, and scan again. Alternatively upload a UTF-8 CSV with a unique header row. For an unmodified ClearTableDiff snapshot, check the restore option to reverse spreadsheet protection. Confirm the match column each time. CSV row numbers count logical records starting with header row 1.

Matching uses trimmed, case-sensitive keys. Comparison options apply only to values. Added and removed columns are reported separately and only common columns determine changed rows. Current rows keep their page order, followed by removed rows in baseline order. The export includes all columns, including the key pair. Dates in filenames use UTC.

Saved snapshots share the browser's local storage quota. If saving fails, download a CSV and upload it next time. For pages with similarly titled tables on the same site, use separate CSV files. Closing the popup discards unsaved work.

License validation is one-time per install. Firefox requests permission to send authentication information to Polar when you select **Validate**. Declining leaves free features available. The unlock flag is saved in local extension storage. After reinstalling or switching browsers, re-enter the same `CTDF-` key from your Polar receipt. No key is retained or rechecked after activation, so a later revocation will not deactivate that installation.

See [store copy and privacy disclosures](STORE_LISTING.md).
