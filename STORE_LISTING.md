# ClearTableDiff

Save web tables as CSV, compare snapshots by SKU or ID, and export changed rows with old and new values.

## Store description

Which products changed price? Which orders disappeared? Scan a web table, choose the column that identifies each row, and see what changed since your last snapshot.

- Export the current table for free, up to 10,000 data rows per table.
- Save a baseline on this device or upload a previous CSV. Confirm a unique key such as SKU, product ID or invoice number.
- Get free counts for added, removed, changed and unchanged rows. Preview the first five changed rows. See column changes and fix duplicate or missing keys before comparing.
- Unlock changed-row CSV downloads for **$29 once** through Polar. Each export includes status, key, changed columns and paired old and new values. Spreadsheet formula prefixes are escaped.

ClearTableDiff reads HTML tables in the main page when you scan. It cannot load additional pages of results, see unloaded virtual rows or read a canvas. A warning appears if more than 10,000 data rows are present. Comparing a partial table may show absent rows as removed.

## Privacy policy

ClearTableDiff processes website content and uploaded CSVs on your device. It does not transmit table content, CSV files, page addresses or browsing history. It uses no analytics, advertising, background page scanning or remote code.

Saving a baseline stores the table, save time, site origin, table position and caption or heading in this browser's local extension storage. Pages on the same origin with matching table positions and labels share a baseline. Verify the baseline before comparing. Delete it with **Delete saved baseline** on that table or remove the extension to clear all extension storage. Uploaded files are read in popup memory. Downloaded files remain wherever you save them.

Firefox asks for permission to share authentication information when you select **Validate**. If you decline, scanning, comparisons and current-table CSV exports still work locally.

For activation, the extension sends your license key and the fixed organization ID over HTTPS to Polar (`api.polar.sh`), which also receives standard connection information such as your IP address. The extension stores only the successful unlock flag in local extension storage for licensing. After reinstalling or switching browsers, re-enter the same `CTDF-` key from your Polar receipt. Checkout opens Polar separately. See [Polar's privacy policy](https://polar.sh/legal/privacy).

No data is sold, used for advertising, credit decisions or unrelated purposes. Use and transfer of user data adheres to the Chrome Web Store User Data Policy, including Limited Use requirements.

## Developer dashboard notes

Single purpose — compare user-selected web tables with snapshots and export the results.

- **activeTab** grants temporary access to the tab the user invokes the extension on.
- **scripting** runs the bundled table reader in the active main frame when Scan is clicked.
- **storage** saves user-requested local baselines and the unlock flag. Chrome also restricts storage to trusted extension contexts.
- `https://api.polar.sh/*` permits only the Polar API host for user-initiated license validation. Checkout is an ordinary link.
- Disclose license key transmission as authentication information. Website content and imported data are processed locally. Payments are handled on Polar's site.

Before submitting, host the privacy policy at a public URL, provide support contact details, capture store screenshots and supply a working reviewer key privately.
