import { it, expect } from "vitest";
import {
  parseCSV,
  safeCell,
  snapshotCSV,
  readSnapshot,
  diffCSV,
} from "../src/core/csv";
import { diffTables } from "../src/core/diffEngine";
it("parses BOM, quotes, comma, CRLF and embedded line breaks", () => {
  expect(parseCSV('\uFEFF"a,b","c""d"\r\n"x\r\ny",\r\n')).toEqual([
    ["a,b", 'c"d'],
    ["x\r\ny", ""],
  ]);
});
it("keeps empty fields and final record", () => {
  expect(parseCSV(',\n""\r1,2,')).toEqual([["", ""], [""], ["1", "2", ""]]);
  expect(parseCSV("")).toEqual([]);
});
it.each(['"x', '"a"b', 'a"b', "a,b\n1", "a,a", "a,", ""])(
  "rejects invalid snapshot %j",
  (s) => expect(() => readSnapshot(s)).toThrow(),
);
it.each([
  "=2+2",
  "+42",
  "-cmd",
  "@sum",
  "\t123",
  "\rabc",
  "\nabc",
  "  =1",
  "-1e9999",
  "-2+3",
  "＝1",
])("guards %j", (s) => expect(safeCell(s)).toBe("'" + s));
it.each(["-12.50", "-2e5", "12", "A-1"])("preserves %s", (s) =>
  expect(safeCell(s)).toBe(s),
);
it("round trips dangerous headers, leading apostrophes, delimiters and quotes", () => {
  const t = {
    headers: ["@sku", "b"],
    rows: [
      ["'=1", "=2"],
      ["a", '"",\n+3'],
    ],
  };
  const csv = snapshotCSV(t);
  expect(readSnapshot(csv, true)).toEqual(t);
  expect(readSnapshot(csv).rows[0][1]).toBe("'=2");
});
it("exports only differences with aligned pairs and neutralized cells", () => {
  const d = diffTables(
    readSnapshot("ID,a,b\n1,X,Y\n2,A,B\n3,x,y"),
    readSnapshot("a,ID,c\n=1,1,K\nX,4,J\nx,3,z"),
    "ID",
  );
  expect(parseCSV(diffCSV(d))).toEqual([
    [
      "diff_status",
      "ID",
      "changed_columns",
      "ID_old",
      "ID_new",
      "a_old",
      "a_new",
      "b_old",
      "b_new",
      "c_old",
      "c_new",
    ],
    ["CHANGED", "1", "a", "1", "1", "X", "'=1", "Y", "", "", "K"],
    ["ADDED", "4", "", "", "4", "", "X", "", "", "", "J"],
    ["REMOVED", "2", "", "2", "", "A", "", "B", "", "", ""],
  ]);
});
