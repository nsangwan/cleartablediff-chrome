import { generateKeyPairSync, sign } from "node:crypto";
import { it, expect, vi, afterEach, beforeEach } from "vitest";
import issuer from "../src/core/issuer.json";
import { validateLicense } from "../src/core/license";

const { privateKey, publicKey } = generateKeyPairSync("ed25519");
const fetchSpy = vi.fn();
beforeEach(() => {
  vi.stubGlobal("fetch", fetchSpy);
  issuer.spki = publicKey
    .export({ type: "spki", format: "der" })
    .toString("base64url");
});
afterEach(() => {
  vi.unstubAllGlobals();
  expect(fetchSpy).not.toHaveBeenCalled();
});
const claims = {
  product: "cleartablediff",
  id: "test",
  issuedAt: Date.now() - 10000,
};
function signed(fields = {}, key = privateKey) {
  const bytes = Buffer.from(JSON.stringify({ ...claims, ...fields }));
  return (
    "CTDF-" +
    bytes.toString("base64url") +
    "." +
    sign(null, bytes, key).toString("base64url")
  );
}
it("accepts lifetime and temporary keys offline", async () => {
  expect(await validateLicense(" " + signed() + " ")).toBe(true);
  expect(
    await validateLicense(
      signed({ buyer: "review", expiresAt: Date.now() + 60000 }),
    ),
  ).toBe(true);
});
it.each([
  { product: "other" },
  { id: "" },
  { issuedAt: Date.now() + 60000 },
  { expiresAt: Date.now() - 1 },
  { expiresAt: null },
  { issuedAt: "yesterday" },
])("rejects signed invalid claims %j", async (fields) => {
  expect(await validateLicense(signed(fields))).toBe(false);
});
it("rejects tampering and other issuers", async () => {
  const [body, sig] = signed().split(".");
  expect(
    await validateLicense(signed({ id: "other" }).split(".")[0] + "." + sig),
  ).toBe(false);
  expect(
    await validateLicense(
      body + "." + (sig[0] === "a" ? "b" : "a") + sig.slice(1),
    ),
  ).toBe(false);
  expect(
    await validateLicense(
      signed({}, generateKeyPairSync("ed25519").privateKey),
    ),
  ).toBe(false);
});
it.each([
  "",
  "CTDF-old",
  "CTDF-!.bad",
  "CTDF-A." + "A".repeat(86),
  signed() + ".extra",
])("rejects malformed input", async (key) => {
  expect(await validateLicense(key)).toBe(false);
});
