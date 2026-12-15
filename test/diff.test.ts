import { it, expect } from "vitest";
import { diffTables, suggestKeys } from "../src/core/diffEngine";
import { readSnapshot as csv } from "../src/core/csv";
const a = csv("ID,Price,Name\na,10,Green tea\nb,20,Milk");
it("boosts unique SKU over ordinary unique columns and duplicate ID", () => {
  expect(
    suggestKeys(csv("Name,ID,SKU,upc\na,x,1,\nb,x,2,3")).map((k) => k.column),
  ).toEqual(["SKU", "Name", "ID", "upc"]);
});
it.each(["BASELINE", "CURRENT"])("rejects repeated keys in %s", (side) => {
  const bad = csv("ID\n A \nb\nA");
  expect(() =>
    diffTables(
      side === "BASELINE" ? bad : a,
      side === "CURRENT" ? bad : a,
      "ID",
    ),
  ).toThrow("CTDF_DUPLICATE_KEY_" + side + ' • "A" • rows 2 and 4');
});
it.each([true, false])("rejects blank keys on either side %s", (first) => {
  const t = csv("ID,b\n ,2");
  expect(() => diffTables(first ? t : a, first ? a : t, "ID")).toThrow(
    /CTDF_BLANK_KEY.*row 2/,
  );
});
it.each([true, false])("requires key on both sides %s", (first) => {
  const t = csv("sku\n1");
  expect(() => diffTables(first ? t : a, first ? a : t, "ID")).toThrow(
    "CTDF_KEY_COLUMN_MISSING",
  );
});
it("aligns by header and reports schema changes separately", () => {
  const d = diffTables(a, csv("New,Name,ID\nX,Milk,b\nY,Green tea,a"), "ID");
  expect(d.schemaDrift).toEqual({
    commonColumns: ["ID", "Name"],
    addedColumns: ["New"],
    removedColumns: ["Price"],
    reordered: true,
  });
  expect(d.unchangedCount).toBe(2);
});
it("compares strictly and records all changed values", () => {
  const b = csv("ID,Price,Name\na,10.0,green  TEA");
  expect(diffTables(a, b, "ID").preview[0].changes).toEqual([
    { column: "Price", oldValue: "10", newValue: "10.0" },
    { column: "Name", oldValue: "Green tea", newValue: "green  TEA" },
  ]);
  expect(
    diffTables(a, b, "ID", { ignoreCase: true, ignoreWhitespace: true })
      .preview[0].changes,
  ).toHaveLength(1);
});
it("classifies 10000 rows with stable preview", () => {
  const make = (start: number) => ({
    headers: ["ID", "v"],
    rows: Array.from({ length: 10000 }, (_, i) => [
      String(i + start),
      i < 10 ? String(start) : "ok",
    ]),
  });
  const d = diffTables(make(0), make(1), "ID");
  expect(d).toMatchObject({
    baselineRows: 10000,
    currentRows: 10000,
    addedCount: 1,
    removedCount: 1,
    changedCount: 10,
    unchangedCount: 9989,
  });
  expect(d.preview.map((r) => r.key)).toEqual(["1", "2", "3", "4", "5"]);
});
