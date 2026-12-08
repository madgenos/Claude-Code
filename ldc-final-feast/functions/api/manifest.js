// /api/manifest
//   GET  ?voter=<uuid>  -> that guest's own manifest (for prefill), or 404
//   POST {voter_id,...} -> create or update that guest's manifest

import { OPTIONS, MAX_BODY_BYTES, isUuid, json, fail, clean, rateLimit, rowToManifest } from "../../lib/shared.js";

export async function onRequestGet({ request, env }) {
  const voter = new URL(request.url).searchParams.get("voter");
  if (!isUuid(voter)) return fail(400, "Missing or invalid voter id.");
  const row = await env.DB.prepare("SELECT * FROM manifests WHERE voter_id = ?1").bind(voter.toLowerCase()).first();
  if (!row) return fail(404, "No manifest on file.");
  return json({ ok: true, manifest: rowToManifest(row) });
}

export async function onRequestPost({ request, env }) {
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_BODY_BYTES) return fail(413, "That manifest is too heavy to ship.");
  if (!(request.headers.get("content-type") || "").includes("application/json")) {
    return fail(415, "Send the manifest as JSON.");
  }

  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return fail(413, "That manifest is too heavy to ship.");

  if (!(await rateLimit(env, request, "post", 20, 600))) {
    return fail(429, "Easy, captain. Too many submissions from this connection. Try again in a few minutes.", {
      "retry-after": "600",
    });
  }

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, "That manifest couldn't be read.");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return fail(400, "That manifest couldn't be read.");

  const voterId = typeof body.voter_id === "string" ? body.voter_id.toLowerCase() : "";
  if (!isUuid(voterId)) return fail(400, "Missing or invalid voter id.");

  const name = clean(body.name, 200).replace(/\s+/g, " ");
  if (!name) return fail(400, "Every cargo needs a name.");
  if (name.length > 60) return fail(400, "Please keep your name under 60 characters.");

  const attend = body.attend;
  if (!OPTIONS.attend.includes(attend)) return fail(400, "Let us know if you're coming.");

  if (body.dates != null && !Array.isArray(body.dates)) return fail(400, "Dates must be a list.");
  const dates = [...new Set((body.dates || []).map(String))].sort();
  if (dates.some((d) => !OPTIONS.dates.includes(d))) return fail(400, "Unknown date.");

  const karaoke = body.karaoke == null || body.karaoke === "" ? null : body.karaoke;
  if (karaoke !== null && !OPTIONS.karaoke.includes(karaoke)) return fail(400, "Unknown karaoke stance.");

  const dest = body.dest == null || body.dest === "" ? null : body.dest;
  if (dest !== null && !OPTIONS.dest.includes(dest)) return fail(400, "Unknown destination.");

  if (attend !== "no" && (!dates.length || !dest)) {
    return fail(400, "Pick at least one date and a destination so we can book.");
  }

  const diet = clean(body.diet, 200);
  const notes = clean(body.notes, 500);
  const now = Date.now();

  await env.DB.prepare(
    `INSERT INTO manifests (voter_id, name, attend, dates, karaoke, dest, diet, notes, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?9)
     ON CONFLICT(voter_id) DO UPDATE SET
       name = excluded.name, attend = excluded.attend, dates = excluded.dates,
       karaoke = excluded.karaoke, dest = excluded.dest, diet = excluded.diet,
       notes = excluded.notes, updated_at = excluded.updated_at`
  )
    .bind(voterId, name, attend, JSON.stringify(dates), karaoke, dest, diet, notes, now)
    .run();

  return json({ ok: true });
}

export const onRequest = () => fail(405, "Method not allowed.", { allow: "GET, POST" });
