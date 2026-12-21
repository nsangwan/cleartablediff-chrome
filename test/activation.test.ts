// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { validateLicense } from "../src/core/license";

vi.mock("../src/core/license", () => ({
  validateLicense: vi.fn(async () => true),
}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  vi.resetModules();
});

async function clickValidate(firefox: boolean) {
  HTMLElement.prototype.scrollIntoView = vi.fn();
  document.body.innerHTML = readFileSync("src/popup/popup.html", "utf8");
  const request = vi.fn();
  const set = vi.fn(async () => {});
  const api = {
    permissions: { request },
    storage: { local: { get: async () => ({}), set } },
  };
  vi.stubGlobal("__FIREFOX__", firefox);
  vi.stubGlobal(firefox ? "browser" : "chrome", api);
  await import("../src/popup/popup");
  document.getElementById("activate")!.click();
  document.querySelector<HTMLInputElement>("#license")!.value = "CTDF-test";
  expect(request).not.toHaveBeenCalled();
  document.getElementById("validate")!.click();
  return { request, set };
}
it.each([true, false])(
  "stores the verified key without a permission request (Firefox %s)",
  async (firefox) => {
    const { request, set } = await clickValidate(firefox);
    await vi.waitFor(() =>
      expect(set).toHaveBeenCalledWith({ license: "CTDF-test" }),
    );
    expect(request).not.toHaveBeenCalled();
    expect(validateLicense).toHaveBeenCalledWith("CTDF-test");
    vi.mocked(validateLicense).mockResolvedValueOnce(false);
    document.getElementById("export")!.click();
    await vi.waitFor(() =>
      expect(document.getElementById("badge")!.textContent).toBe("Free"),
    );
    expect(document.getElementById("unlock")!.hidden).toBe(false);
  },
);
