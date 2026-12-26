// Protect every /api/admin/* endpoint with a verified Cloudflare Access JWT.
// Configure CF_ACCESS_TEAM_DOMAIN and CF_ACCESS_AUD only after the Access app is created.
let cachedKeys = null;
let cachedKeysAt = 0;

const ADMIN_EMAIL = "nurdinsuginooo@gmail.com";
const json = (data, status=200) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});

function decodePart(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  return Uint8Array.from(atob(padded), c => c.charCodeAt(0));
}

async function getKeys(teamDomain) {
  if (cachedKeys && Date.now() - cachedKeysAt < 10 * 60 * 1000) return cachedKeys;
  const response = await fetch(teamDomain + "/cdn-cgi/access/certs", {
    headers: { "Accept": "application/json" },
    cf: { cacheTtl: 300, cacheEverything: true }
  });
  if (!response.ok) throw new Error("Unable to retrieve Access signing keys");
  const data = await response.json();
  if (!Array.isArray(data.keys) || data.keys.length === 0) throw new Error("No Access signing keys");
  cachedKeys = data.keys;
  cachedKeysAt = Date.now();
  return cachedKeys;
}

async function verifyAccess(request, env) {
  if (!env.CF_ACCESS_TEAM_DOMAIN || !env.CF_ACCESS_AUD) return null;
  let team;
  try {
    team = new URL(env.CF_ACCESS_TEAM_DOMAIN);
    if (team.protocol !== "https:" || !team.hostname.endsWith(".cloudflareaccess.com") || team.pathname !== "/" || team.search || team.hash) return null;
  } catch { return null; }

  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const header = JSON.parse(new TextDecoder().decode(decodePart(parts[0])));
    const claims = JSON.parse(new TextDecoder().decode(decodePart(parts[1])));
    if (header.alg !== "RS256" || !header.kid) return null;
    const now = Math.floor(Date.now() / 1000);
    if (typeof claims.exp !== "number" || claims.exp <= now) return null;
    if (typeof claims.nbf === "number" && claims.nbf > now) return null;
    if (claims.iss !== team.origin) return null;
    const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (!audiences.includes(env.CF_ACCESS_AUD)) return null;
    if (String(claims.email || "").toLowerCase() !== ADMIN_EMAIL) return null;

    const keys = await getKeys(team.origin);
    const jwk = keys.find(key => key.kid === header.kid && key.kty === "RSA" && key.use !== "enc");
    if (!jwk) return null;
    const publicKey = await crypto.subtle.importKey(
      "jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]
    );
    const signature = decodePart(parts[2]);
    const signed = new TextEncoder().encode(parts[0] + "." + parts[1]);
    const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", publicKey, signature, signed);
    return valid ? claims : null;
  } catch {
    return null;
  }
}

export async function onRequest({ request, env, next, data }) {
  const identity = await verifyAccess(request, env);
  if (!identity) return json({ ok: false, error: "Admin authentication required. Cloudflare Access is not configured or the session is invalid." }, 403);
  data.adminEmail = ADMIN_EMAIL;
  return next();
}
