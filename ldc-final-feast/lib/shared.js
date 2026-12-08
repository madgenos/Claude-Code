// Shared helpers for the Pages Functions under functions/api.

export const OPTIONS = {
  attend: ["yes", "maybe", "no"],
  dates: ["14", "15", "16"],
  karaoke: ["no", "yes", "acap", "food"],
  dest: ["copa", "tori", "hotpot"],
};

export const LABELS = {
  attend: { yes: "Coming", maybe: "Not sure yet", no: "Can't make it" },
  dates: { "14": "Mon 14 Dec", "15": "Tue 15 Dec", "16": "Wed 16 Dec" },
  karaoke: {
    no: "Let's not encourage Stephen",
    yes: "Backing Stephen 🎤",
    acap: "A cappella will do",
    food: "Just here for the food",
  },
  dest: { copa: "Copa – ASHTA District 8", tori: "Tori Hachi – Blok M", hotpot: "Chongqing Hotpot – Hang Tuah" },
};

export const MAX_BODY_BYTES = 4096;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const isUuid = (s) => typeof s === "string" && UUID_RE.test(s);

export function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      ...extra,
    },
  });
}

export const fail = (status, error, extra) => json({ ok: false, error }, status, extra);

// Collapse whitespace, strip control characters, trim and cap length.
export function clean(value, max) {
  if (value == null) return "";
  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n?/g, "\n")
    .trim()
    .slice(0, max);
}

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return new Uint8Array(buf);
}

const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");

// Constant-time comparison: hash both sides so lengths always match.
export async function safeEqual(a, b) {
  const [x, y] = await Promise.all([sha256(String(a)), sha256(String(b))]);
  if (crypto.subtle.timingSafeEqual) return crypto.subtle.timingSafeEqual(x, y);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

/**
 * Fixed-window rate limit stored in D1. Returns true when the request is allowed.
 * The IP is hashed so no raw addresses are stored.
 */
export async function rateLimit(env, request, bucket, limit, windowSec) {
  try {
    const ip = request.headers.get("cf-connecting-ip") || "local";
    const now = Math.floor(Date.now() / 1000);
    const win = Math.floor(now / windowSec);
    const key = `${bucket}:${hex(await sha256(ip)).slice(0, 32)}:${win}`;
    const row = await env.DB.prepare(
      `INSERT INTO rate_limits (key, count, expires_at) VALUES (?1, 1, ?2)
       ON CONFLICT(key) DO UPDATE SET count = count + 1
       RETURNING count`
    )
      .bind(key, (win + 1) * windowSec)
      .first();
    // Occasionally sweep expired windows.
    if (Math.random() < 0.05) {
      await env.DB.prepare("DELETE FROM rate_limits WHERE expires_at < ?1").bind(now).run();
    }
    return !row || row.count <= limit;
  } catch (e) {
    // Never block guests because the limiter itself failed.
    console.error("rate limit error", e);
    return true;
  }
}

/** Checks the x-admin-key header against the ADMIN_KEY secret. Returns a Response on failure. */
export async function requireAdmin(env, request) {
  if (!env.ADMIN_KEY) return fail(500, "Admin passcode is not configured on the server.");
  const key = request.headers.get("x-admin-key") || "";
  if (key && (await safeEqual(key, env.ADMIN_KEY))) return null;
  // Slow down passcode guessing: 30 failed attempts per IP per 10 minutes.
  const allowed = await rateLimit(env, request, "admin-fail", 30, 600);
  if (!allowed) return fail(429, "Too many attempts. Try again in a few minutes.", { "retry-after": "600" });
  return fail(401, "That passcode doesn't match.");
}

export function parseDates(raw) {
  try {
    const v = JSON.parse(raw || "[]");
    return Array.isArray(v) ? v.map(String).filter((d) => OPTIONS.dates.includes(d)) : [];
  } catch {
    return [];
  }
}

export function rowToManifest(r) {
  return {
    name: r.name,
    attend: r.attend,
    dates: parseDates(r.dates),
    karaoke: r.karaoke || null,
    dest: r.dest || null,
    diet: r.diet || "",
    notes: r.notes || "",
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}
