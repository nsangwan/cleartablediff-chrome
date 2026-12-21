# ClearTableDiff

Save web tables as CSV, compare snapshots by SKU or ID, and export changed rows with old and new values.

## Store description

Which products changed price? Which orders disappeared? Scan a web table, choose the column that identifies each row, and see what changed since your last snapshot.

- Export the current table for free, up to 10,000 data rows per table.
- Save a baseline on this device or open a previous CSV. Confirm a unique key such as SKU, product ID or invoice number.
- Get free counts for added, removed, changed and unchanged rows. Preview the first five changed rows. See column changes and fix duplicate or missing keys before comparing.
- Unlock changed-row CSV downloads for **$29 once** through Polar. Each export includes status, key, changed columns and paired old and new values. Spreadsheet formula prefixes are escaped.

ClearTableDiff reads HTML tables in the main page when you scan. It cannot load additional pages of results, see unloaded virtual rows or read a canvas. A warning appears if more than 10,000 data rows are present. Comparing a partial table may show absent rows as removed.

## Privacy policy

ClearTableDiff processes website content and imported CSVs on your device. It does not transmit table content, CSV files, page addresses or browsing history. It uses no analytics, advertising, background page scanning or remote code.

Saving a baseline stores the table, save time, site origin, table position and caption or heading in this browser's local extension storage. Pages on the same origin with matching table positions and labels share a baseline. Verify the baseline before comparing. Delete it with **Delete saved baseline** on that table or remove the extension to clear all extension storage. Imported files are read in popup memory. Downloaded files remain wherever you save them.

License verification is 100% offline. It makes no network requests and transmits no data. The signed key is saved in local extension storage and checked again when opening the popup and exporting changes. Removing the extension clears the saved key. Keep your copy to reactivate. The purchase link opens an external Polar checkout only when selected. Polar handles payment and receives ordinary web connection information. See [Polar’s privacy policy](https://polar.sh/legal/privacy).

No data is sold, used for advertising, credit decisions or unrelated purposes. Use and transfer of user data adheres to the Chrome Web Store User Data Policy, including Limited Use requirements.

## Developer dashboard notes

Single purpose — compare user-selected web tables with snapshots and export the results.

- **activeTab** grants temporary access to the tab where the user invokes the extension.
- **scripting** runs the bundled table reader in the active main frame on Scan. It does not read extension storage.
- **storage** saves user-requested local baselines and the signed license. Chrome and Edge restrict storage to trusted extension contexts. Firefox lacks that restriction. There are no persistent content scripts.
- **Chrome Web Store** — declare the permissions above, no host permissions, no remote code and no collection or transmission by the extension. Disclose paid exports and publish the privacy policy.
- **Microsoft Edge Add-ons** — use the same ZIP and permission justifications. No license or table data goes to a third party. Provide an Edge-specific public privacy URL, disclose the external payment flow, price and terms, and review handling of sensitive local snapshots.
- **Firefox AMO** — select desktop only and payment required for full functionality. The stable ID is `cleartablediff@pistacks.com`. [Mozilla’s no-data declaration](https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/) uses `required: ["none"]` with no optional data types. No activation permission prompt is needed. The Android 142 compatibility warning from web-ext does not apply to this desktop-only package. Attach reviewer source and the README build steps.

## Release checklist

Before publishing, confirm the seller and sale terms in checkout, UI and metadata, publish support and privacy links, supply screenshots and verify delivery of a signed key after payment. The existing checkout link alone cannot issue one. Arrange replacements for earlier purchases. Test each installed build with a separate time-limited key supplied only in private reviewer notes.

For review, open a page with a two-column HTML table headed SKU and Price containing row A,12. Scan and export the free current CSV. Import a UTF-8 CSV containing `SKU,Price` and `A,10` on separate lines, choose SKU and compare. Expect one changed row. Select diff export, enter the private review key, validate and export again. Check the old and new price in the download. Save a baseline, reopen the popup, scan again and delete the baseline.
