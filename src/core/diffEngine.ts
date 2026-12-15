import type { Table } from "./extractTables";
const synonyms =
  "sku id item_id product_id part_number code asin ean gtin upc order_id invoice_number".split(
    " ",
  );
export function suggestKeys(t: Table) {
  return t.headers
    .map((column, i) => {
      const values = new Set(t.rows.map((r) => r[i]?.trim() || ""));
      const unique =
        t.rows.length > 0 && !values.has("") && values.size === t.rows.length;
      const boost = synonyms.includes(
        column.toLowerCase().replace(/[ -]+/g, "_"),
      );
      return { column, unique, score: Number(unique) * 2 + Number(boost) };
    })
    .sort((a, b) => b.score - a.score);
}
function indexRows(t: Table, key: string, side: "CURRENT" | "BASELINE") {
  const k = t.headers.indexOf(key);
  if (k < 0) throw Error("CTDF_KEY_COLUMN_MISSING " + side + " • " + key);
  const map = new Map<string, { row: string[]; number: number }>();
  t.rows.forEach((row, i) => {
    const value = row[k]?.trim(),
      number = i + 2;
    if (!value) throw Error("CTDF_BLANK_KEY " + side + " • row " + number);
    const first = map.get(value);
    if (first)
      throw Error(
        "CTDF_DUPLICATE_KEY_" +
          side +
          " • " +
          JSON.stringify(value) +
          " • rows " +
          first.number +
          " and " +
          number,
      );
    map.set(value, { row, number });
  });
  return map;
}
export type DiffRow = {
  key: string;
  status: "added" | "removed" | "changed" | "unchanged";
  old?: string[];
  new?: string[];
  changes: { column: string; oldValue: string; newValue: string }[];
};
export function diffTables(
  baseline: Table,
  current: Table,
  key: string,
  options: { ignoreWhitespace?: boolean; ignoreCase?: boolean } = {},
) {
  const before = indexRows(baseline, key, "BASELINE"),
    after = indexRows(current, key, "CURRENT");
  const a = baseline.headers,
    b = current.headers;
  const commonColumns = a.filter((c) => b.includes(c));
  const schemaDrift = {
    commonColumns,
    addedColumns: b.filter((c) => !a.includes(c)),
    removedColumns: a.filter((c) => !b.includes(c)),
    reordered: b
      .filter((c) => a.includes(c))
      .some((c, i) => c !== commonColumns[i]),
  };
  const pairs = commonColumns.map((column) => ({
    column,
    x: a.indexOf(column),
    y: b.indexOf(column),
  }));
  const norm = (s: string) => {
    let value = s.trim();
    if (options.ignoreWhitespace) value = value.replace(/\s+/g, "");
    return options.ignoreCase ? value.toLowerCase() : value;
  };
  const rows: DiffRow[] = [];
  for (const [id, { row }] of after) {
    const old = before.get(id)?.row,
      changes: DiffRow["changes"] = [];
    if (old)
      for (const { column, x, y } of pairs) {
        const oldValue = old[x].trim(),
          newValue = row[y].trim();
        if (norm(oldValue) !== norm(newValue))
          changes.push({ column, oldValue, newValue });
      }
    rows.push({
      key: id,
      status: !old ? "added" : changes.length ? "changed" : "unchanged",
      old,
      new: row,
      changes,
    });
  }
  for (const [id, { row }] of before)
    if (!after.has(id))
      rows.push({ key: id, old: row, status: "removed", changes: [] });
  const by = (status: DiffRow["status"]) =>
    rows.filter((r) => r.status === status);
  const changed = by("changed");
  return {
    key,
    oldHeaders: a,
    newHeaders: b,
    schemaDrift,
    rows,
    preview: changed.slice(0, 5),
    baselineRows: before.size,
    currentRows: after.size,
    addedCount: by("added").length,
    removedCount: by("removed").length,
    changedCount: changed.length,
    unchangedCount: by("unchanged").length,
  };
}
export type Diff = ReturnType<typeof diffTables>;
