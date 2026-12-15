// @vitest-environment jsdom
import { it, expect } from "vitest";
import { extractTables } from "../src/core/extractTables";
it("ignores hidden tables and rows, preserves positions and deduplicates headers", () => {
  document.body.innerHTML =
    '<h2>Inventory</h2><table></table><div hidden><table><tr><td>X</table></div><table><thead><tr><th colspan="2">SKU<th>SKU<th></thead><tr hidden><td>ignore<tr><td> A <td colspan="2">B<td>C</table>';
  expect(extractTables()).toMatchObject([
    {
      index: 2,
      caption: "Inventory",
      rowCount: 1,
      colCount: 4,
      headers: ["SKU", "Column 2", "SKU (2)", "Column 4"],
      preview: [["A", "B", "", "C"]],
      truncated: false,
    },
  ]);
});
it("uses caption and first row and accounts for row spans", () => {
  document.body.innerHTML =
    '<table><caption>Parts</caption><tr><td>ID<td>price<tr><td rowspan="2">A<td>10<tr><td>20</table>';
  expect(extractTables()[0]).toMatchObject({
    caption: "Parts",
    headers: ["ID", "price"],
    rows: [
      ["A", "10"],
      ["", "20"],
    ],
  });
});
it("caps at 10000 and marks only overflow", () => {
  document.body.innerHTML =
    "<table><tr><th>ID" + "<tr><td>x".repeat(10000) + "</table>";
  expect(extractTables()[0].truncated).toBe(false);
  document.querySelector("table")!.insertRow().insertCell();
  expect(extractTables()[0]).toMatchObject({
    rowCount: 10000,
    truncated: true,
  });
}, 30000);
