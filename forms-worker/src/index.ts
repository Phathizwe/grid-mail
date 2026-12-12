/**
 * Grid Mail forms Worker. The static site at gridmail.app posts its four forms here
 * (demo booking, newsletter, contact, feature request). Each entry is saved in D1 first,
 * then the team is emailed. Replies to the person go from the company address.
 */
export interface Env {
  DB: D1Database;
  ALLOWED_ORIGINS: string;
  NOTIFY_EMAIL: string;
  BRAINER_MAIL_URL?: string;
  BRAINER_MAIL_KEY?: string;
}

const KINDS = ["demo", "newsletter", "contact", "feature"] as const;
type Kind = (typeof KINDS)[number];
const RATE_LIMIT = 10; // entries per IP per hour
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function corsHeaders(req: Request, env: Env): Record<string, string> {
  const origin = req.headers.get("origin") ?? "";
  const allowed = env.ALLOWED_ORIGINS.split(",").map((s) => s.trim());
  // Local development of the site is allowed from localhost only.
  const ok = allowed.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin);
  return ok
    ? { "access-control-allow-origin": origin, vary: "Origin", "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "content-type", "access-control-max-age": "86400" }
    : { vary: "Origin" };
}

function json(body: unknown, status: number, cors: Record<string, string>) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...cors } });
}

async function sha(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

async function mail(env: Env, to: string, subject: string, text: string, replyTo?: string): Promise<boolean> {
  if (!env.BRAINER_MAIL_URL || !env.BRAINER_MAIL_KEY) return false;
  try {
    const r = await fetch(env.BRAINER_MAIL_URL, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${env.BRAINER_MAIL_KEY}` },
      body: JSON.stringify({ to, subject, text, html: `<pre style="font-family:inherit;white-space:pre-wrap">${esc(text)}</pre>`, ...(replyTo ? { replyTo } : {}) }),
    });
    return r.ok;
  } catch {
    return false;
  }
}

const SUBJECTS: Record<Kind, string> = {
  demo: "New demo request",
  newsletter: "New newsletter signup",
  contact: "New contact message",
  feature: "New feature request",
};

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const cors = corsHeaders(req, env);
    const url = new URL(req.url);

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (url.pathname === "/health") return json({ ok: true }, 200, cors);
    if (req.method !== "POST" || url.pathname !== "/submit") return json({ error: "Not found" }, 404, cors);

    const origin = req.headers.get("origin");
    if (origin && !cors["access-control-allow-origin"]) return json({ error: "Origin not allowed" }, 403, cors);

    let body: Record<string, unknown>;
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      return json({ error: "Invalid request" }, 400, cors);
    }

    const kind = body.kind as Kind;
    if (!KINDS.includes(kind)) return json({ error: "Unknown form" }, 400, cors);

    // Honeypot: bots fill the hidden "website" field. Pretend it worked.
    if (clip(body.website, 200)) return json({ ok: true }, 200, cors);

    const email = clip(body.email, 254);
    const name = clip(body.name, 200);
    const message = clip(body.message, 5000);
    const page = clip(body.page, 300);
    const fields: Record<string, string> = {};
    if (body.fields && typeof body.fields === "object") {
      for (const [k, v] of Object.entries(body.fields as Record<string, unknown>).slice(0, 10)) fields[clip(k, 100)] = clip(v, 3000);
    }

    if (!EMAIL_RE.test(email)) return json({ error: "Please enter a valid email address." }, 400, cors);
    if ((kind === "demo" || kind === "contact") && !name) return json({ error: "Please enter your name." }, 400, cors);
    if ((kind === "contact" || kind === "feature") && !message) return json({ error: "Please add a message." }, 400, cors);
    if (kind === "demo" && !fields["Company"]) return json({ error: "Please enter your company." }, 400, cors);

    const ipHash = await sha(req.headers.get("cf-connecting-ip") ?? "unknown");
    const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM form_entries WHERE ip_hash = ? AND created_at > datetime('now','-1 hour')").bind(ipHash).first<{ n: number }>();
    if ((recent?.n ?? 0) >= RATE_LIMIT) return json({ error: "Too many requests. Please try again later." }, 429, cors);

    const res = await env.DB.prepare(
      "INSERT INTO form_entries (kind, name, email, message, fields, page, origin, ip_hash) VALUES (?,?,?,?,?,?,?,?)",
    ).bind(kind, name || null, email, message || null, JSON.stringify(fields), page || null, origin, ipHash).run();
    const id = res.meta.last_row_id;

    const lines = [`${SUBJECTS[kind]} (#${id})`, "", name && `Name: ${name}`, `Email: ${email}`, message && `Message: ${message}`, ...Object.entries(fields).map(([k, v]) => `${k}: ${v}`), page && `Page: ${page}`].filter(Boolean) as string[];
    ctx.waitUntil(
      (async () => {
        const sent = await mail(env, env.NOTIFY_EMAIL, `${SUBJECTS[kind]}: ${name || email}`, lines.join("\n"), email);
        if (sent) await env.DB.prepare("UPDATE form_entries SET notified = 1 WHERE id = ?").bind(id).run();
        if (kind === "demo") {
          await mail(env, email, "We got your Grid Mail demo request", `Hi ${name || "there"},\n\nThanks for asking for a Grid Mail demo. We will reply from this address to set up a time.\n\nGrid Mail`);
        }
      })(),
    );

    return json({ ok: true }, 200, cors);
  },
} satisfies ExportedHandler<Env>;
