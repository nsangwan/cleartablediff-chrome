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

async function clickValidate(firefox: boolean, granted: boolean) {
  HTMLElement.prototype.scrollIntoView = vi.fn();
  document.body.innerHTML = readFileSync("src/popup/popup.html", "utf8");
  const request = vi.fn(async () => granted);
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
  if (firefox) {
    expect(request).toHaveBeenCalledExactlyOnceWith({
      data_collection: ["authenticationInfo"],
    });
    expect(validateLicense).not.toHaveBeenCalled();
  }
  return { request, set };
}

it("validates after Firefox grants consent", async () => {
  const { set } = await clickValidate(true, true);
  await vi.waitFor(() => expect(set).toHaveBeenCalledWith({ unlocked: true }));
  expect(validateLicense).toHaveBeenCalledWith("CTDF-test");
});
it("keeps free features available without validating when Firefox denies consent", async () => {
  const { set } = await clickValidate(true, false);
  expect(document.getElementById("error")!.textContent).toContain("for free");
  expect(validateLicense).not.toHaveBeenCalled();
  expect(set).not.toHaveBeenCalled();
});
it("skips data collection permissions on Chrome", async () => {
  const { request, set } = await clickValidate(false, false);
  await vi.waitFor(() => expect(set).toHaveBeenCalledWith({ unlocked: true }));
  expect(request).not.toHaveBeenCalled();
});
