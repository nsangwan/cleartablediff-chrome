import {
  createPrivateKey,
  createPublicKey,
  randomUUID,
  sign,
} from "node:crypto";
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import issuer from "../src/core/issuer.json" with { type: "json" };

const {
  values: {
    key = process.env.CTDF_KEY_FILE,
    id = randomUUID(),
    buyer,
    expires,
  },
} = parseArgs({
  options: {
    key: { type: "string" },
    id: { type: "string" },
    buyer: { type: "string" },
    expires: { type: "string" },
  },
});
if (!key)
  throw Error("Set CTDF_KEY_FILE or pass --key /external/path/issuer.pem");
if (
  realpathSync(key).startsWith(
    realpathSync(fileURLToPath(new URL("..", import.meta.url))) + "/",
  )
)
  throw Error("Keep the signing key outside this repository.");
const privateKey = createPrivateKey(readFileSync(key));
if (
  privateKey.asymmetricKeyType !== "ed25519" ||
  createPublicKey(privateKey)
    .export({ type: "spki", format: "der" })
    .toString("base64url") !== issuer.spki
)
  throw Error("Signing key does not match the bundled issuer.");
const issuedAt = Date.now();
const expiresAt = expires === undefined ? undefined : Date.parse(expires);
if (expiresAt !== undefined && !(expiresAt > issuedAt))
  throw Error("Use a future ISO expiry.");
if (!/^[A-Za-z0-9_-]{1,64}$/.test(id) || buyer?.length > 128)
  throw Error("Invalid ID or buyer label.");
const payload = Buffer.from(
  JSON.stringify({ product: "cleartablediff", id, issuedAt, buyer, expiresAt }),
);
const signature = sign(null, payload, privateKey);
console.log(
  "CTDF-" +
    payload.toString("base64url") +
    "." +
    signature.toString("base64url"),
);
