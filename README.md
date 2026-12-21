# ClearTableDiff

## Reproduce 0.2.0

Tested on macOS with Node 22.24.0, npm 10.9.11 and system Info-ZIP 3.0. Extract the source archive into an empty directory. From its root run

```sh
npm ci
npm run typecheck
npm test
npm run build
npm run build:firefox
```

No signing credentials are needed to build. The Chrome and Edge upload is `cleartablediff-chrome-0.2.0.zip`. Load `dist/` unpacked in developer mode. For desktop AMO submit `cleartablediff-firefox-0.2.0.zip` and attach `cleartablediff-firefox-0.2.0-source.zip` as reviewer source. Load `output/firefox/manifest.json` temporarily via `about:debugging`. Compare archives with `shasum -a 256` using the same tools and OS.

## Compare tables

Open a page containing an HTML table, click the extension, and scan. Save a baseline, change the page, and scan again. Alternatively upload a UTF-8 CSV with a unique header row. For an unmodified ClearTableDiff snapshot, check the restore option to reverse spreadsheet protection. Confirm the match column each time. CSV row numbers count logical records starting with header row 1.

Matching uses trimmed, case-sensitive keys. Comparison options apply only to values. Added and removed columns are reported separately and only common columns determine changed rows. Current rows keep their page order, followed by removed rows in baseline order. The export includes all columns, including the key pair. Dates in filenames use UTC.

Saved snapshots share the browser's local storage quota. If saving fails, download a CSV and upload it next time. For pages with similarly titled tables on the same site, use separate CSV files. Closing the popup discards unsaved work.

## Issue offline licenses

The operator must verify payment separately and deliver the signed result privately. Polar checkout does not run this CLI. Replace old receipt codes for verified buyers. Version 0.2 ignores the old boolean unlock. Re-enter the signed key after reinstalling or switching browsers.

```sh
export CTDF_KEY_FILE="$HOME/.config/cleartablediff/issuer-v1.pem"
node scripts/sign-license.mjs
node scripts/sign-license.mjs --key "$CTDF_KEY_FILE" --id reviewer-01 --buyer review --expires 2030-01-01T00:00:00Z
```

Use a short future expiry for reviews. The default is lifetime with a random UUID. IDs allow 1–64 letters, digits, underscores or hyphens. The optional buyer label or hash is readable, so avoid personal data. Keep the Ed25519 PKCS#8 PEM outside this tree with owner-only permissions and a secure backup. The CLI checks it against the public SPKI in `src/core/issuer.json`. Losing the private key prevents new issuance for these builds. Replacing the public key alone invalidates existing keys.

The format is `CTDF-<payload>.<signature>` with unpadded base64url segments. Ed25519 signs the exact UTF-8 JSON bytes containing product `cleartablediff`, id, issuedAt and optional buyer and expiresAt. Times are Unix milliseconds. Web Crypto checks the stored signed key on popup open and before diff export. Offline checks rely on the local clock and cannot detect refunds, revocations or sharing.

[Native Ed25519 verification](https://caniuse.com/mdn-api_subtlecrypto_verify_ed25519) starts at Chrome/Edge 137 and Firefox 129. We target 140+ for Chromium storage access control and desktop Firefox data declarations. ECDSA P-256 with SHA-256 also supports older browsers but needs agreement on raw versus DER signature encoding. Ed25519 gives fixed 64-byte signatures without conversion or a fallback library.

See [store copy and privacy disclosures](STORE_LISTING.md).
