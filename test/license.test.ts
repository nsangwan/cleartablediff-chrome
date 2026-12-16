import { it, expect, vi, afterEach } from "vitest";
import { validateLicense } from "../src/core/license";
const organization_id = "2ac2e0b7-0186-4cc8-bf1c-108d1e3171ab";
const benefit_id = "eb2ef687-a9c2-4fb9-90ed-d6090b4e098e";
const granted = {
  organization_id,
  benefit_id,
  status: "granted",
  expires_at: null,
};
function mock(data: object, status = 200) {
  const fn = vi.fn(async () => Response.json(data, { status }));
  vi.stubGlobal("fetch", fn);
  return fn;
}
afterEach(() => {
  vi.unstubAllGlobals();
});
it("sends only the key and organization to Polar", async () => {
  const fn = mock(granted);
  expect(await validateLicense(" CTDF-abc ")).toBe(true);
  expect(fn).toHaveBeenCalledWith(
    "https://api.polar.sh/v1/customer-portal/license-keys/validate",
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ key: "CTDF-abc", organization_id }),
    }),
  );
});
it("rejects wrong prefix locally", async () => {
  const fn = mock(granted);
  await expect(validateLicense("OTHER-1")).rejects.toThrow();
  expect(fn).not.toHaveBeenCalled();
});
it.each([
  { status: "revoked" },
  { organization_id: "wrong" },
  { benefit_id: "wrong" },
  { benefit_id: undefined },
  { key: "CTDF-other" },
  { expires_at: "2000-01-01" },
  { expires_at: "bad" },
])("fails closed for %j", async (change) => {
  mock({ ...granted, ...change });
  expect(await validateLicense("CTDF-x")).toBe(false);
});
it("accepts a matching echoed key with no expiry field", async () => {
  mock({ ...granted, key: "CTDF-x", expires_at: undefined });
  expect(await validateLicense(" CTDF-x ")).toBe(true);
});
it("handles unknown key", async () => {
  mock({}, 404);
  expect(await validateLicense("CTDF-x")).toBe(false);
});
it("handles outages", async () => {
  mock({}, 503);
  await expect(validateLicense("CTDF-x")).rejects.toThrow();
});
