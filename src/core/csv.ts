import type { Table } from "./extractTables";
import type { Diff } from "./diffEngine";

export function parseCSV(input: string): string[][] {
  const s = input.replace(/^\uFEFF/, "");
  const records: string[][] = [];
  let row: string[] = [],
    field = "",
    quoted = false,
    closed = false;
  const finish = () => {
    row.push(field);
    field = "";
    closed = false;
  };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c !== '"') field += c;
      else if (s[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        quoted = false;
        closed = true;
      }
    } else if (c === ",") finish();
    else if (c === "\r" || c === "\n") {
      finish();
      records.push(row);
      row = [];
      if (c === "\r" && s[i + 1] === "\n") i++;
    } else if (closed) throw Error("Unexpected text after closing quote");
    else if (c === '"') {
      if (field) throw Error("Unexpected quote in CSV");
      quoted = true;
    } else field += c;
  }
  if (quoted) throw Error("Unclosed CSV quote");
  if (row.length || field || closed) {
    finish();
    records.push(row);
  }
  return records;
}

function dangerous(s: string) {
  return (
    /^[\s\u0000-\u001f]*[=+@\-\t\r\n＝＋－＠]/u.test(s) &&
    !(
      /^-(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s) &&
      Number.isFinite(Number(s))
    )
  );
}
export function safeCell(s: string) {
  return dangerous(s) || s.startsWith("'") ? "'" + s : s;
}
export function readSnapshot(input: string, ownExport = false): Table {
  const [headers, ...rows] = parseCSV(input).map((row) =>
    row.map((s) => {
      if (ownExport && s.startsWith("'") && safeCell(s.slice(1)) === s)
        s = s.slice(1);
      return s.trim();
    }),
  );
  if (
    !headers ||
    headers.includes("") ||
    new Set(headers).size !== headers.length
  )
    throw Error("CSV needs unique, non-empty headers.");
  rows.forEach((row, i) => {
    if (row.length !== headers.length)
      throw Error("CSV width mismatch at row " + (i + 2));
  });
  return { headers, rows };
}
function encode(records: string[][]) {
  return (
    "\uFEFF" +
    records
      .map((row) =>
        row.map((s) => '"' + safeCell(s).replaceAll('"', '""') + '"').join(","),
      )
      .join("\r\n") +
    "\r\n"
  );
}
export const snapshotCSV = (t: Table) => encode([t.headers, ...t.rows]);
export function diffCSV(d: Diff) {
  const columns = [...d.oldHeaders, ...d.schemaDrift.addedColumns];
  const indexes = columns.map((c) => [
    d.oldHeaders.indexOf(c),
    d.newHeaders.indexOf(c),
  ]);
  const records = [
    [
      "diff_status",
      d.key,
      "changed_columns",
      ...columns.flatMap((c) => [c + "_old", c + "_new"]),
    ],
  ];
  for (const r of d.rows)
    if (r.status !== "unchanged")
      records.push([
        r.status.toUpperCase(),
        r.key,
        r.changes.map((v) => v.column).join(", "),
        ...indexes.flatMap(([x, y]) => [r.old?.[x] ?? "", r.new?.[y] ?? ""]),
      ]);
  return encode(records);
}
