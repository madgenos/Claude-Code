// GET /api/admin/export.csv  (header x-admin-key required)

import { LABELS, requireAdmin, rowToManifest } from "../../../lib/shared.js";

// Quote every cell and neutralise spreadsheet formulas (=, +, -, @ at the start).
const cell = (v) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
};
const iso = (ms) => (ms ? new Date(ms).toISOString() : "");

export async function onRequestGet({ request, env }) {
  const denied = await requireAdmin(env, request);
  if (denied) return denied;

  const { results } = await env.DB.prepare("SELECT * FROM manifests ORDER BY name COLLATE NOCASE").all();
  const header = ["Name", "Attending", "Dates", "Destination", "Karaoke", "Dietary", "Comments", "First filed (UTC)", "Last updated (UTC)"];
  const lines = results.map(rowToManifest).map((r) =>
    [
      r.name,
      LABELS.attend[r.attend] || r.attend,
      r.dates.map((d) => LABELS.dates[d]).join("; "),
      r.dest ? LABELS.dest[r.dest] : "",
      r.karaoke ? LABELS.karaoke[r.karaoke] : "",
      r.diet,
      r.notes,
      iso(r.createdAt),
      iso(r.updatedAt),
    ]
      .map(cell)
      .join(",")
  );
  const csv = "﻿" + [header.map(cell).join(","), ...lines].join("\r\n") + "\r\n";
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="ldc-final-feast-manifests.csv"',
      "cache-control": "no-store",
    },
  });
}

export const onRequest = () => new Response("Method not allowed.", { status: 405, headers: { allow: "GET" } });
