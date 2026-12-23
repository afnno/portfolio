// Portfolio Worker: public site + admin API on one deployment.
import { DEFAULT_DOC, mergeDefaults } from "./defaults.js";
import { renderPublic, renderPost, renderError, renderSocial } from "./public.js";
import { getGithub } from "./github.js";
import {
  checkPassword, createSessionCookie, clearSessionCookie, getSession, csrfFor, checkCsrf,
  checkOrigin, isLockedOut, recordFail, clearFails
} from "./auth.js";
import { adminPage } from "./admin-ui.js";
import { contactEmail } from "./email.js";

const MAX_DOC_BYTES = 500 * 1024;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname;
    const isAdminHost = host.startsWith("admin.") || url.pathname === "/admin" || url.pathname.startsWith("/admin/") || url.pathname === "/preview";
    // Enforce HTTPS everywhere.
    if (url.protocol === "http:") {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }
    let res;
    try {
      res = await route(request, env, url, isAdminHost);
    } catch (err) {
      console.error(err);
      res = url.pathname.startsWith("/api/")
        ? json({ error: "Internal error" }, 500)
        : await errorResponse(env, 500);
    }
    // Security headers on every response.
    const out = new Response(res.body, res);
    out.headers.set("X-Content-Type-Options", "nosniff");
    out.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    out.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    out.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    out.headers.set("Content-Security-Policy",
      "default-src 'self'; " +
      "script-src 'self' 'unsafe-inline'; " +
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
      "font-src https://fonts.gstatic.com; " +
      "img-src 'self' data: blob:; " +
      "connect-src 'self'; " +
      "frame-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
    );
    if (isAdminHost) out.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return await maybeGzip(request, out);
  }
};

// Gzip text responses - Workers do not compress automatically.
const COMPRESSIBLE = /^(text\/|application\/json|application\/javascript|application\/xml)/;
async function maybeGzip(request, response) {
  const type = response.headers.get("Content-Type") || "";
  if (!COMPRESSIBLE.test(type)) return response;
  if (!/gzip/.test(request.headers.get("Accept-Encoding") || "")) return response;
  if (!response.body) return response;
  const body = await response.arrayBuffer();
  if (body.byteLength < 1024) return new Response(body, response);
  const stream = new Blob([body]).stream().pipeThrough(new CompressionStream("gzip"));
  const headers = new Headers(response.headers);
  headers.set("Content-Encoding", "gzip");
  headers.append("Vary", "Accept-Encoding");
  headers.delete("Content-Length");
  return new Response(stream, { status: response.status, headers });
}

async function route(request, env, url, isAdminHost) {
  const path = url.pathname;
  const method = request.method;
  const host = url.hostname;

  // ---------- images from KV ----------
  if (path.startsWith("/img/") && method === "GET") {
    const id = path.slice(5);
    const { value, metadata } = await env.KV.getWithMetadata(`img:${id}`, "arrayBuffer");
    if (!value) return new Response("Not found", { status: 404 });
    return new Response(value, {
      headers: {
        "Content-Type": metadata?.type || "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable"
      }
    });
  }

  // ---------- API ----------
  if (path.startsWith("/api/")) return api(request, env, url);

  // ---------- admin UI ----------
  if (isAdminHost) {
    if (path === "/robots.txt") {
      return new Response("User-agent: *\nDisallow: /\n", { headers: { "Content-Type": "text/plain" } });
    }
    if (path === "/preview" && method === "GET") {
      const session = await getSession(request, env);
      if (!session) return redirect("/");
      const doc = await readDoc(env, "draft");
      const github = await getGithub(env);
      return html(renderPublic(doc, github, { preview: true }));
    }
    if (path === "/" || path === "/admin" || path === "/admin/") {
      return new Response(adminPage(), {
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Frame-Options": "DENY" }
      });
    }
    return errorResponse(env, 404);
  }

  // ---------- social links page ----------
  if (host.startsWith("social.")) {
    if (method !== "GET") return errorResponse(env, 405);
    const doc = await readDoc(env, "published");
    return html(renderSocial(doc));
  }

  // ---------- public site ----------
  if (path === "/robots.txt") {
    return new Response(`User-agent: *\nAllow: /\nSitemap: https://afnano.com/sitemap.xml\n`, { headers: { "Content-Type": "text/plain" } });
  }
  if (path === "/sitemap.xml") {
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://afnano.com/</loc></url></urlset>`, { headers: { "Content-Type": "application/xml" } });
  }
  if (path === "/" && method !== "GET") return errorResponse(env, 405);
  if ((path === "/" || path === "/index.html") && method === "GET") {
    const session = url.searchParams.get("preview") === "1" ? await getSession(request, env) : null;
    // Read content and GitHub data in parallel to cut time-to-first-byte.
    const [doc, githubRaw] = await Promise.all([
      readDoc(env, session ? "draft" : "published"),
      getGithub(env)
    ]);
    const ghSection = doc.sections.find((s) => s.id === "github");
    const github = ghSection?.visible && doc.github?.show !== false ? githubRaw : null;
    return html(renderPublic(doc, github, { preview: !!session }));
  }

  if (path.startsWith("/blog/") && method === "GET") {
    const slug = decodeURIComponent(path.slice(6).replace(/\/$/, ""));
    const doc = await readDoc(env, "published");
    const post = (doc.blog || []).find((b) => b.slug === slug || b.id === slug);
    if (!post) return new Response("Not found", { status: 404 });
    return html(renderPost(doc, post));
  }

  return errorResponse(env, 404);
}

async function errorResponse(env, status) {
  let doc;
  try { doc = await readDoc(env, "published"); } catch { doc = mergeDefaults(DEFAULT_DOC); }
  return new Response(renderError(doc, status), {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
  });
}

async function api(request, env, url) {
  const path = url.pathname;
  const method = request.method;

  if (path === "/api/login" && method === "POST") {
    if (!checkOrigin(request)) return json({ error: "Bad origin" }, 403);
    const ip = request.headers.get("CF-Connecting-IP") || "local";
    if (await isLockedOut(env, ip)) return json({ error: "Too many attempts" }, 429);
    let password = "";
    try { password = (await request.json()).password || ""; } catch {}
    if (!(await checkPassword(env, password))) {
      await recordFail(env, ip);
      return json({ error: "Wrong password" }, 401);
    }
    await clearFails(env, ip);
    const cookie = await createSessionCookie(env, url.protocol === "https:");
    return json({ ok: true }, 200, { "Set-Cookie": cookie });
  }

  if (path === "/api/session" && method === "GET") {
    const session = await getSession(request, env);
    if (!session) return json({ authed: false });
    return json({ authed: true, csrf: await csrfFor(env, session) });
  }

  if (path === "/api/logout" && method === "POST") {
    return json({ ok: true }, 200, { "Set-Cookie": clearSessionCookie() });
  }

  // Contact form: public, honeypot + per-IP rate limit, stored in D1 and emailed via Resend.
  if (path === "/api/contact" && method === "POST") {
    if (!checkOrigin(request)) return json({ error: "Bad origin" }, 403);
    const text = await request.text();
    if (text.length > 10 * 1024) return json({ error: "Message too large" }, 413);
    let data;
    try { data = JSON.parse(text); } catch { return json({ error: "Invalid JSON" }, 400); }
    if (data.website) return json({ ok: true }); // honeypot: pretend success
    const name = String(data.name || "").trim().slice(0, 100);
    const email = String(data.email || "").trim().slice(0, 200);
    const subject = String(data.subject || "").trim().slice(0, 200);
    const message = String(data.message || "").trim().slice(0, 5000);
    if (!name || !message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return json({ error: "Please fill in your name, a valid email and a message." }, 400);
    }
    const ip = request.headers.get("CF-Connecting-IP") || "local";
    const now = Date.now();
    const recent = await env.DB.prepare("SELECT COUNT(*) AS c FROM messages WHERE ip = ? AND created_at > ?")
      .bind(ip, now - 10 * 60 * 1000).first();
    if ((recent?.c || 0) >= 3) return json({ error: "Too many messages - try again in a few minutes." }, 429);
    await env.DB.prepare("INSERT INTO messages (name, email, subject, message, ip, created_at) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(name, email, subject, message, ip, now).run();
    if (env.RESEND_API_KEY) {
      const mail = contactEmail({ name, email, subject, message, date: new Date(now).toUTCString() });
      try {
        const r = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            from: env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
            to: [env.CONTACT_TO || "mail@afnano.com"],
            subject: mail.subject,
            html: mail.html,
            text: mail.text,
            reply_to: email
          })
        });
        if (!r.ok) console.error("resend failed", r.status, await r.text());
      } catch (e) { console.error("resend error", e); }
    }
    return json({ ok: true });
  }

  // Everything below requires a session.
  const session = await getSession(request, env);
  if (!session) return json({ error: "Unauthorized" }, 401);

  if (method !== "GET" && !(await checkCsrf(request, env, session))) {
    return json({ error: "Bad CSRF token" }, 403);
  }
  if (method !== "GET" && !checkOrigin(request)) {
    return json({ error: "Bad origin" }, 403);
  }

  if (path.startsWith("/api/messages/") && method === "DELETE") {
    const id = Number(path.split("/")[3]);
    if (!Number.isFinite(id)) return json({ error: "Bad id" }, 400);
    await env.DB.prepare("DELETE FROM messages WHERE id = ?").bind(id).run();
    return json({ ok: true });
  }

  switch (`${method} ${path}`) {
    case "GET /api/content": {
      const draft = await readDoc(env, "draft");
      const pub = await env.DB.prepare("SELECT updated_at FROM documents WHERE name = 'published'").first();
      const last = await env.DB.prepare("SELECT updated_at FROM documents WHERE name = 'last_published'").first();
      return json({ draft, publishedAt: pub?.updated_at || null, lastPublishedAt: last?.updated_at || null });
    }
    case "PUT /api/draft": {
      const text = await request.text();
      if (text.length > MAX_DOC_BYTES) return json({ error: "Document too large" }, 413);
      let data;
      try { data = JSON.parse(text); } catch { return json({ error: "Invalid JSON" }, 400); }
      if (!data || typeof data.doc !== "object") return json({ error: "Missing doc" }, 400);
      await writeDoc(env, "draft", data.doc);
      return json({ ok: true });
    }
    case "POST /api/publish": {
      const draft = await readDoc(env, "draft");
      const old = await readDoc(env, "published");
      await writeDoc(env, "last_published", old);
      await writeDoc(env, "published", draft);
      return json({ ok: true });
    }
    case "POST /api/undo": {
      const lastRow = await env.DB.prepare("SELECT json FROM documents WHERE name = 'last_published'").first();
      if (!lastRow) return json({ error: "Nothing to undo" }, 400);
      const last = JSON.parse(lastRow.json);
      const old = await readDoc(env, "published");
      await writeDoc(env, "published", last);
      await writeDoc(env, "draft", last);
      await writeDoc(env, "last_published", old);
      return json({ ok: true });
    }
    case "POST /api/upload": {
      const type = request.headers.get("Content-Type") || "";
      if (!type.startsWith("image/")) return json({ error: "Images only" }, 400);
      const buf = await request.arrayBuffer();
      if (buf.byteLength > MAX_IMAGE_BYTES) return json({ error: "Image too large" }, 413);
      const id = crypto.randomUUID().replace(/-/g, "");
      await env.KV.put(`img:${id}`, buf, { metadata: { type } });
      return json({ url: `/img/${id}` });
    }
    case "GET /api/github": {
      return json(await getGithub(env));
    }
    case "GET /api/messages": {
      const rows = await env.DB.prepare(
        "SELECT id, name, email, subject, message, created_at FROM messages ORDER BY id DESC LIMIT 100"
      ).all();
      return json(rows.results);
    }
  }

  return json({ error: "Not found" }, 404);
}

// ---------- helpers ----------
async function readDoc(env, name) {
  const row = await env.DB.prepare("SELECT json FROM documents WHERE name = ?").bind(name).first();
  if (!row) {
    if (name !== "published" && name !== "last_published" && name !== "draft") return mergeDefaults({});
    return mergeDefaults(DEFAULT_DOC);
  }
  try { return mergeDefaults(JSON.parse(row.json)); } catch { return mergeDefaults(DEFAULT_DOC); }
}

async function writeDoc(env, name, doc) {
  await env.DB.prepare(
    `INSERT INTO documents (name, json, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(name) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at`
  ).bind(name, JSON.stringify(doc), Date.now()).run();
}

function json(obj, status = 200, headers = {}) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers }
  });
}

function html(body, extra = {}) {
  return new Response(body, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=60", ...extra }
  });
}

function redirect(location) {
  return new Response(null, { status: 302, headers: { Location: location } });
}
