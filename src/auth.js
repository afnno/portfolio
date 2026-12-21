// Auth: signed HttpOnly session cookie, CSRF tokens, login lockout.
const COOKIE = "pf_admin";
const SESSION_TTL = 60 * 60 * 24 * 7; // 7 days
const MAX_FAILS = 5;
const LOCK_WINDOW = 15 * 60; // 15 minutes

const enc = new TextEncoder();

function b64url(buf) {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlDecode(str) {
  const pad = str.length % 4 ? "=".repeat(4 - (str.length % 4)) : "";
  const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/") + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

async function sha256(str) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(str)));
}

export function timingSafeEqual(a, b) {
  const x = typeof a === "string" ? enc.encode(a) : a;
  const y = typeof b === "string" ? enc.encode(b) : b;
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export async function checkPassword(env, password) {
  if (!env.ADMIN_PASSWORD) return false;
  const [a, b] = await Promise.all([sha256(password || ""), sha256(env.ADMIN_PASSWORD)]);
  return timingSafeEqual(a, b);
}

export function parseCookies(request) {
  const out = {};
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}

export async function createSessionCookie(env, secure = true) {
  const nonce = b64url(crypto.getRandomValues(new Uint8Array(16)));
  const payload = b64url(enc.encode(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + SESSION_TTL, nonce })));
  const sig = b64url(await hmac(env.SESSION_SECRET, payload));
  const s = secure ? "; Secure" : "";
  return `${COOKIE}=${payload}.${sig}; HttpOnly${s}; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL}`;
}

export function clearSessionCookie() {
  return `${COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`;
}

export async function getSession(request, env) {
  const raw = parseCookies(request)[COOKIE];
  if (!raw || !env.SESSION_SECRET) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;
  const expected = b64url(await hmac(env.SESSION_SECRET, payload));
  if (!timingSafeEqual(sig, expected)) return null;
  try {
    const data = JSON.parse(new TextDecoder().decode(b64urlDecode(payload)));
    if (!data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch {
    return null;
  }
}

export async function csrfFor(env, session) {
  return b64url(await hmac(env.SESSION_SECRET, "csrf:" + session.nonce));
}

export async function checkCsrf(request, env, session) {
  const header = request.headers.get("X-CSRF-Token") || "";
  const expected = await csrfFor(env, session);
  return timingSafeEqual(header, expected);
}

// Same-origin check as defense in depth.
export function checkOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true; // non-browser clients / same-origin GET
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export async function isLockedOut(env, ip) {
  const row = await env.DB.prepare("SELECT count, last_ts FROM login_fails WHERE ip = ?").bind(ip).first();
  if (!row) return false;
  const now = Math.floor(Date.now() / 1000);
  if (now - row.last_ts > LOCK_WINDOW) return false;
  return row.count >= MAX_FAILS;
}

export async function recordFail(env, ip) {
  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare(
    `INSERT INTO login_fails (ip, count, last_ts) VALUES (?, 1, ?)
     ON CONFLICT(ip) DO UPDATE SET
       count = CASE WHEN ? - last_ts > ? THEN 1 ELSE count + 1 END,
       last_ts = ?`
  ).bind(ip, now, now, LOCK_WINDOW, now).run();
}

export async function clearFails(env, ip) {
  await env.DB.prepare("DELETE FROM login_fails WHERE ip = ?").bind(ip).run();
}
