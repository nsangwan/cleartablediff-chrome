import { extractTables, type Capture, type Table } from "../core/extractTables";
import { diffTables, suggestKeys, type Diff } from "../core/diffEngine";
import { readSnapshot, snapshotCSV, diffCSV } from "../core/csv";
import { validateLicense } from "../core/license";
import { extension, requestActivationConsent } from "./browser";
const el = (id: string) => document.getElementById(id)!;
const input = (id: string) => el(id) as HTMLInputElement;
const tables = el("tables") as HTMLSelectElement,
  key = el("key") as HTMLSelectElement;
let captures: Capture[] = [],
  current: Capture,
  base: Table | undefined,
  diff: Diff | undefined,
  slot = "",
  uploaded = "",
  licensed = false;
function show(id: string, on = true) {
  el(id).hidden = !on;
}
function message(id: string, value: string) {
  el(id).textContent = value;
}
function guard(action: () => unknown) {
  return async () => {
    message("error", "");
    try {
      await action();
    } catch (e) {
      message("error", e instanceof Error ? e.message : String(e));
      el("error").scrollIntoView();
    }
  };
}
function grid(id: string, headers: string[], rows: string[][]) {
  const table = document.createElement("table");
  for (const [i, row] of [headers, ...rows].entries()) {
    const tr = table.insertRow();
    for (const value of row) {
      const cell = document.createElement(i ? "td" : "th");
      cell.textContent = value;
      tr.append(cell);
    }
  }
  el(id).replaceChildren(table);
}
function reset() {
  diff = undefined;
  show("results", false);
  show("unlock", false);
  message("error", "");
}
function setBase(t?: Table, label = "No baseline selected.") {
  reset();
  base = t;
  show("compare", !!base);
  message("source", label);
  if (!t) return;
  const ranked = suggestKeys(current);
  key.replaceChildren(
    ...ranked.map(
      ({ column, unique }, i) =>
        new Option(column + (i === 0 && unique ? " · suggested" : ""), column),
    ),
  );
  updateKey();
}
function updateKey() {
  reset();
  message("run", "Confirm “" + key.value + "” and compare");
}
async function load() {
  const selected = current;
  const saved = (await extension.storage.local.get(slot))[slot] as
    { table: Table; date: string } | undefined;
  if (current !== selected) return;
  show("remove", !!saved);
  if (saved)
    setBase(
      saved.table,
      "Saved locally · " +
        saved.date +
        " · " +
        saved.table.rows.length +
        " rows",
    );
}
async function select() {
  current = captures[tables.selectedIndex];
  slot =
    "baseline:" +
    JSON.stringify([current.origin, current.index, current.caption]);
  setBase();
  show("restore", false);
  input("file").value = "";
  grid("sample", current.headers, current.preview);
  message(
    "warning",
    current.truncated
      ? "Truncated to 10,000 rows. Comparisons use only these rows."
      : "",
  );
  show("current");
  show("baseline");
  await load();
}
el("scan").onclick = guard(async () => {
  setBase();
  show("current", false);
  show("baseline", false);
  const [tab] = await extension.tabs.query({
    active: true,
    currentWindow: true,
  });
  if (!tab?.id) throw Error("Open a web page first.");
  const [result] = await extension.scripting.executeScript({
    target: { tabId: tab.id },
    func: extractTables,
  });
  captures = result?.result ?? [];
  if (!captures.length)
    throw Error("No visible HTML tables found on this page.");
  show("intro", false);
  message("scan", "Scan again");
  tables.replaceChildren(
    ...captures.map(
      (t) =>
        new Option(
          t.caption +
            " · " +
            t.rowCount +
            (t.truncated ? "+" : "") +
            " rows × " +
            t.colCount +
            " cols",
        ),
    ),
  );
  await select();
});
tables.onchange = guard(select);
el("save").onclick = guard(async () => {
  const { headers, rows } = current;
  if (!el("remove").hidden && !confirm("Replace the saved baseline?")) return;
  await extension.storage.local.set({
    [slot]: { table: { headers, rows }, date: new Date().toLocaleString() },
  });
  show("restore", false);
  await load();
});
el("remove").onclick = guard(async () => {
  await extension.storage.local.remove(slot);
  show("remove", false);
  show("restore", false);
  setBase();
});
el("upload").onclick = () => {
  input("file").value = "";
  input("file").click();
};
function useUpload() {
  setBase();
  const t = readSnapshot(uploaded, input("own").checked);
  setBase(t, input("file").files![0].name + " · " + t.rows.length + " rows");
}
input("file").onchange = guard(async () => {
  const file = input("file").files?.[0];
  if (!file) return;
  const selected = current;
  setBase();
  const text = await file.text();
  if (selected !== current) return;
  uploaded = text;
  input("own").checked = false;
  show("restore");
  useUpload();
});
input("own").onchange = guard(useUpload);
key.onchange = updateKey;
input("spaces").onchange = input("fold").onchange = reset;
el("run").onclick = guard(() => {
  reset();
  if (!base) return;
  const d = (diff = diffTables(base, current, key.value, {
    ignoreWhitespace: input("spaces").checked,
    ignoreCase: input("fold").checked,
  }));
  el("counts").replaceChildren(
    ...["Added", "Removed", "Changed", "Unchanged"].map((label, i) => {
      const div = document.createElement("div"),
        value = document.createElement("strong");
      value.textContent =
        "+−~="[i] +
        [d.addedCount, d.removedCount, d.changedCount, d.unchangedCount][i];
      div.append(value, label);
      return div;
    }),
  );
  const s = d.schemaDrift;
  message(
    "drift",
    [
      s.addedColumns.length ? "New columns · " + s.addedColumns.join(", ") : "",
      s.removedColumns.length
        ? "Removed columns · " + s.removedColumns.join(", ")
        : "",
      s.reordered ? "Column order changed" : "",
    ]
      .filter(Boolean)
      .join(" / "),
  );
  el("preview").replaceChildren();
  if (d.preview.length)
    grid(
      "preview",
      [key.value, "Changes · first 5 rows"],
      d.preview.map((r) => [
        r.key,
        r.changes
          .map((c) => c.column + "  " + c.oldValue + " → " + c.newValue)
          .join(" • "),
      ]),
    );
  show("results");
  el("results").scrollIntoView();
});
function download(kind: string, data: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([data], { type: "text/csv;charset=utf-8" }),
  );
  a.download =
    "table-" + kind + "-" + new Date().toISOString().slice(0, 10) + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
el("snapshot").onclick = guard(() =>
  download("snapshot", snapshotCSV(current)),
);
function unlock() {
  show("unlock");
  input("license").focus();
  el("unlock").scrollIntoView();
}
el("activate").onclick = unlock;
el("export").onclick = guard(() => {
  if (!licensed) return unlock();
  if (diff) download("diff", diffCSV(diff));
});
function activate() {
  licensed = true;
  message("badge", "Pro");
  show("activate", false);
  show("unlock", false);
  input("license").value = "";
}
el("validate").onclick = (e) => {
  e.preventDefault();
  if (!input("license").reportValidity()) return;
  void guard(async () => {
    const license = input("license").value;
    if (!(await requestActivationConsent())) {
      message(
        "error",
        "Activation canceled. You can still scan tables, compare snapshots and export current tables as CSV for free, all locally.",
      );
      return;
    }
    if (!(await validateLicense(license)))
      throw Error("License invalid or expired.");
    await extension.storage.local.set({ unlocked: true });
    activate();
  })();
};
void guard(async () => {
  if ((await extension.storage.local.get("unlocked")).unlocked === true)
    activate();
})();
