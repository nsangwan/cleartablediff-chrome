import issuer from "./issuer.json";

function decode(text: string) {
  const raw = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
  if (
    btoa(raw).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "") !==
    text
  )
    throw Error("Noncanonical base64url");
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export async function validateLicense(input: string): Promise<boolean> {
  const key = input.trim();
  if (key.length > 2048) return false;
  const parts = /^CTDF-([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{86})$/.exec(key);
  if (!parts) return false;
  try {
    const payload = decode(parts[1]);
    const publicKey = await crypto.subtle.importKey(
      "spki",
      decode(issuer.spki),
      "Ed25519",
      false,
      ["verify"],
    );
    if (
      !(await crypto.subtle.verify(
        "Ed25519",
        publicKey,
        decode(parts[2]),
        payload,
      ))
    )
      return false;
    const { product, id, issuedAt, expiresAt, buyer } = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(payload),
    );
    const now = Date.now();
    return (
      product === "cleartablediff" &&
      typeof id === "string" &&
      /^[A-Za-z0-9_-]{1,64}$/.test(id) &&
      Number.isSafeInteger(issuedAt) &&
      issuedAt > 0 &&
      issuedAt <= now &&
      (expiresAt === undefined ||
        (Number.isSafeInteger(expiresAt) && expiresAt > now)) &&
      (buyer === undefined ||
        (typeof buyer === "string" && buyer.length <= 128))
    );
  } catch {
    return false;
  }
}
