// GET /api/admin/summary  (header x-admin-key required)
// Every manifest plus tallies for the organisers' departures board.

import { OPTIONS, LABELS, json, requireAdmin, rowToManifest } from "../../../lib/shared.js";

export async function onRequestGet({ request, env }) {
  const denied = await requireAdmin(env, request);
  if (denied) return denied;

  const { results } = await env.DB.prepare("SELECT * FROM manifests ORDER BY updated_at DESC").all();
  const rows = results.map(rowToManifest);
  const going = rows.filter((r) => r.attend !== "no");

  const attendance = OPTIONS.attend.map((id) => {
    const people = rows.filter((r) => r.attend === id).map((r) => r.name);
    return { id, label: LABELS.attend[id], count: people.length, names: people };
  });
  const dates = OPTIONS.dates.map((id) => {
    const people = going.filter((r) => r.dates.includes(id)).map((r) => r.name);
    return { id, label: LABELS.dates[id], count: people.length, names: people };
  });
  const destinations = OPTIONS.dest.map((id) => {
    const people = going.filter((r) => r.dest === id).map((r) => r.name);
    return { id, label: LABELS.dest[id], count: people.length, names: people };
  });
  const karaoke = OPTIONS.karaoke.map((id) => {
    const people = going.filter((r) => r.karaoke === id).map((r) => r.name);
    return { id, label: LABELS.karaoke[id], count: people.length, names: people };
  });

  const byName = new Map();
  for (const r of rows) {
    const k = r.name.trim().toLowerCase().replace(/\s+/g, " ");
    byName.set(k, [...(byName.get(k) || []), r.name]);
  }
  const duplicates = [...byName.values()].filter((v) => v.length > 1).map((v) => ({ name: v[0], count: v.length }));

  return json({
    ok: true,
    generatedAt: Date.now(),
    totals: { filed: rows.length, confirmed: attendance[0].count, going: going.length },
    attendance,
    crew: rows.map((r) => ({ name: r.name, attend: r.attend })).sort((a, b) => a.name.localeCompare(b.name)),
    dates,
    destinations,
    karaoke,
    remarks: rows
      .filter((r) => r.diet || r.notes)
      .map((r) => ({ name: r.name, attend: r.attend, diet: r.diet, notes: r.notes }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    duplicates,
    rows,
  });
}

export const onRequest = () => json({ ok: false, error: "Method not allowed." }, 405, { allow: "GET" });
