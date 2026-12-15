export interface Table {
  headers: string[];
  rows: string[][];
}
export interface Capture extends Table {
  origin: string;
  index: number;
  caption: string;
  rowCount: number;
  colCount: number;
  preview: string[][];
  truncated: boolean;
}

// Chrome serializes this function alone into an isolated world.
export function extractTables(): Capture[] {
  const found: Capture[] = [];
  const visibility = new WeakMap<Element, boolean>();
  function visible(el: Element): boolean {
    const cached = visibility.get(el);
    if (cached !== undefined) return cached;
    const style = getComputedStyle(el);
    const rendered =
      !el.hasAttribute("hidden") &&
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      style.visibility !== "collapse" &&
      style.opacity !== "0" &&
      (!el.parentElement || visible(el.parentElement));
    visibility.set(el, rendered);
    return rendered;
  }
  const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")];
  for (const [index, table] of [
    ...document.querySelectorAll("table"),
  ].entries()) {
    if (
      !visible(table) ||
      table.getAttribute("role") === "presentation" ||
      (document.documentElement.clientWidth && !table.getClientRects().length)
    )
      continue;
    const rows: string[][] = [];
    let header: string[] | undefined,
      truncated = false,
      width = 0;
    const spans: number[] = [];
    let section: Element | null = null;
    for (const row of table.rows) {
      if (!row.cells.length || !visible(row)) continue;
      if (section !== row.parentElement) {
        spans.length = 0;
        section = row.parentElement;
      }
      const values: string[] = [];
      let col = 0;
      const skip = () => {
        while (spans[col] > 0) {
          spans[col]--;
          values[col++] = "";
        }
      };
      for (const cell of row.cells) {
        const style = getComputedStyle(cell);
        if (cell.hidden || style.display === "none") continue;
        skip();
        const value =
          style.visibility === "hidden" || style.opacity === "0"
            ? ""
            : (cell.innerText ?? cell.textContent ?? "").trim();
        for (let i = 0; i < cell.colSpan; i++) {
          values[col] = i ? "" : value;
          spans[col++] = (cell.rowSpan || Infinity) - 1;
        }
      }
      skip();
      if (!values.length) continue;
      if (
        header &&
        row.parentElement !== table.tHead &&
        rows.length === 10000
      ) {
        truncated = true;
        break;
      }
      width = Math.max(width, values.length);
      if (!header || row.parentElement === table.tHead)
        header = values.map((v, i) => v || header?.[i] || "");
      else rows.push(values);
    }
    if (!header) continue;
    const seen = new Set<string>();
    const headers = Array.from({ length: width }, (_, i) => {
      const base = header![i] || "Column " + (i + 1);
      let name = base,
        n = 2;
      while (seen.has(name)) name = base + " (" + n++ + ")";
      seen.add(name);
      return name;
    });
    for (const row of rows) while (row.length < width) row.push("");
    const heading = headings
      .filter(
        (h) =>
          h.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING &&
          visible(h),
      )
      .pop();
    const caption =
      table.caption?.textContent?.trim() ||
      heading?.textContent?.trim() ||
      "Table " + (index + 1);
    found.push({
      origin: location.origin,
      index,
      caption,
      headers,
      rows,
      rowCount: rows.length,
      colCount: width,
      preview: rows.slice(0, 3),
      truncated,
    });
  }
  return found;
}
