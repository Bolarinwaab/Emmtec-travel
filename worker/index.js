const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff"
};

const ALLOWED_CATEGORIES = new Set(["study", "flight", "hotel", "visa", "general"]);
const ALLOWED_STATUSES = new Set(["new", "in_progress", "awaiting_customer", "resolved", "closed"]);

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function clean(value, max = 4000) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

async function getJwks(issuer) {
  const url = issuer.replace(/\/$/, "") + "/cdn-cgi/access/certs";
  const response = await fetch(url, { cf: { cacheTtl: 300, cacheEverything: true } });
  if (!response.ok) throw new Error("Could not load Access signing keys");
  return response.json();
}

function decodeBase64Url(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

async function verifyAccessJwt(token, env) {
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) throw new Error("Access is not configured");
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Malformed Access token");

  const header = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[0])));
  const claims = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[1])));
  if (header.alg !== "RS256" || !header.kid) throw new Error("Unsupported token");

  const issuer = "https://" + env.ACCESS_TEAM_DOMAIN;
  if (claims.iss !== issuer || !Array.isArray(claims.aud) || !claims.aud.includes(env.ACCESS_AUD)) {
    throw new Error("Invalid token issuer or audience");
  }
  const now = Math.floor(Date.now() / 1000);
  if (!claims.exp || claims.exp <= now || (claims.nbf && claims.nbf > now + 60)) {
    throw new Error("Expired or not-yet-valid token");
  }

  const jwks = await getJwks(issuer);
  const key = (jwks.keys || []).find(item => item.kid === header.kid && item.kty === "RSA");
  if (!key) throw new Error("Signing key not found");
  const publicKey = await crypto.subtle.importKey(
    "jwk", key, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]
  );
  const signed = new TextEncoder().encode(parts[0] + "." + parts[1]);
  const signature = decodeBase64Url(parts[2]);
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", publicKey, signature, signed);
  if (!valid) throw new Error("Invalid token signature");

  const email = clean(claims.email, 254).toLowerCase();
  const allowlist = (env.ADMIN_EMAILS || "").split(",").map(item => item.trim().toLowerCase()).filter(Boolean);
  if (!email || !allowlist.includes(email)) throw new Error("Administrator is not authorised");
  return { email };
}

async function requireAdmin(request, env) {
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return null;
  try {
    return await verifyAccessJwt(token, env);
  } catch {
    return null;
  }
}

async function handleCreateEnquiry(request, env) {
  if (!env.DB) return json({ error: "Enquiry service is not configured yet." }, 503);
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 12000) return json({ error: "Request is too large." }, 413);

  let body;
  try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400); }
  if (clean(body.website, 200)) return json({ ok: true }); // Honeypot field.

  const name = clean(body.name, 120);
  const email = clean(body.email, 254).toLowerCase();
  const category = clean(body.category, 30).toLowerCase();
  const destination = clean(body.destination, 180);
  const details = clean(body.details, 5000);
  if (!name || !validEmail(email) || !ALLOWED_CATEGORIES.has(category) || !details) {
    return json({ error: "Please provide a valid name, email, enquiry category and message." }, 400);
  }

  const id = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO enquiries (id, customer_name, customer_email, category, destination, details, source_page) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(id, name, email, category, destination || null, details, clean(body.sourcePage, 120) || null).run();

  return json({ ok: true, enquiryId: id, message: "Your enquiry has been received." }, 201);
}

async function handleAdmin(request, env, url, admin) {
  if (!env.DB) return json({ error: "Database binding DB is not configured." }, 503);
  if (url.pathname === "/api/admin/summary" && request.method === "GET") {
    const [enquiries, newItems, bookings] = await Promise.all([
      env.DB.prepare("SELECT COUNT(*) AS total FROM enquiries").first(),
      env.DB.prepare("SELECT COUNT(*) AS total FROM enquiries WHERE status = 'new'").first(),
      env.DB.prepare("SELECT COUNT(*) AS total FROM booking_records").first()
    ]);
    return json({ enquiries: enquiries.total, newEnquiries: newItems.total, bookings: bookings.total, administrator: admin.email });
  }

  if (url.pathname === "/api/admin/enquiries" && request.method === "GET") {
    const status = clean(url.searchParams.get("status"), 30);
    const category = clean(url.searchParams.get("category"), 30);
    const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 50), 1), 100);
    let sql = "SELECT id, created_at, customer_name, customer_email, category, destination, details, status, source_page, updated_at FROM enquiries WHERE 1=1";
    const args = [];
    if (ALLOWED_STATUSES.has(status)) { sql += " AND status = ?"; args.push(status); }
    if (ALLOWED_CATEGORIES.has(category)) { sql += " AND category = ?"; args.push(category); }
    sql += " ORDER BY created_at DESC LIMIT ?";
    args.push(limit);
    const result = await env.DB.prepare(sql).bind(...args).all();
    return json({ items: result.results || [] });
  }

  const match = url.pathname.match(/^\/api\/admin\/enquiries\/([0-9a-f-]{36})\/status$/i);
  if (match && request.method === "PATCH") {
    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400); }
    const status = clean(body.status, 30);
    if (!ALLOWED_STATUSES.has(status)) return json({ error: "Invalid enquiry status." }, 400);
    const result = await env.DB.prepare(
      "UPDATE enquiries SET status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?"
    ).bind(status, match[1]).run();
    if (!result.meta?.changes) return json({ error: "Enquiry not found." }, 404);
    return json({ ok: true });
  }

  return json({ error: "Not found." }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const headers = { ...JSON_HEADERS, "access-control-allow-origin": env.PUBLIC_SITE_ORIGIN || url.origin, "access-control-allow-methods": "GET, POST, PATCH, OPTIONS", "access-control-allow-headers": "Content-Type" };

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({ status: "ok", service: "emmtec-api", paymentsEnabled: false, liveFlightBookingEnabled: false });
    }
    if (url.pathname === "/api/enquiries" && request.method === "POST") {
      return handleCreateEnquiry(request, env);
    }
    if (url.pathname.startsWith("/api/admin/")) {
      const admin = await requireAdmin(request, env);
      if (!admin) return json({ error: "Administrator authentication required." }, 401);
      return handleAdmin(request, env, url, admin);
    }
    return json({ error: "Not found." }, 404);
  }
};
