const organization_id = "2ac2e0b7-0186-4cc8-bf1c-108d1e3171ab";
export async function validateLicense(input: string) {
  const key = input.trim();
  if (!/^CTDF-\S+$/.test(key)) throw Error("Enter a CTDF- license key.");
  const response = await fetch(
    "https://api.polar.sh/v1/customer-portal/license-keys/validate",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, organization_id }),
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    },
  );
  if (response.status === 404 || response.status === 422) return false;
  if (!response.ok) throw Error("Polar unavailable. Try again later.");
  const result = await response.json();
  return (
    result?.status === "granted" &&
    result.organization_id === organization_id &&
    (result.expires_at === null || Date.parse(result.expires_at) > Date.now())
  );
}
